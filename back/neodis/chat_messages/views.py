from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Q
from .models import Message, Attachment, MessageStatus
from chats.models import Chat, ChatMember
from .serializers import (
    MessageSerializer, MessageCreateSerializer, AttachmentSerializer,
    ChatListSerializer
)


class ChatViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ChatListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Chat.objects.filter(members=user, is_active=True)


class MessageViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    http_method_names = ['get', 'post', 'patch', 'delete']

    def get_serializer_class(self):
        if self.action == 'create':
            return MessageCreateSerializer
        return MessageSerializer

    def get_queryset(self):
        user = self.request.user
        chat_id = self.request.query_params.get('chat_id')
        
        queryset = Message.objects.filter(
            chat__members=user
        ).exclude(is_deleted=True).select_related('sender', 'chat')
        
        if chat_id:
            queryset = queryset.filter(chat_id=chat_id)
        
        return queryset.order_by('-created_at')

    def perform_create(self, serializer):
        message = serializer.save(sender=self.request.user)
        
        # Создаём статусы для всех участников
        chat_members = ChatMember.objects.filter(
            chat=message.chat
        ).exclude(user=self.request.user)
        
        for member in chat_members:
            MessageStatus.objects.create(
                message=message,
                user=member.user,
                status='sent'
            )
        
        # Для отправителя статус 'sent'
        MessageStatus.objects.create(
            message=message,
            user=self.request.user,
            status='sent'
        )

    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        """Отметить сообщение как прочитанное"""
        message = self.get_object()
        message_status = MessageStatus.objects.filter(
            message=message,
            user=request.user
        ).first()
        
        if message_status:
            message_status.status = 'read'
            message_status.save()
            return Response({'status': 'marked as read'})
        
        return Response(
            {'error': 'Message status not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    @action(detail=False, methods=['post'])
    def mark_chat_as_read(self, request):
        """Отметить все сообщения в чате как прочитанные"""
        chat_id = request.data.get('chat_id')
        
        if not chat_id:
            return Response(
                {'error': 'chat_id required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        MessageStatus.objects.filter(
            message__chat_id=chat_id,
            user=request.user,
            status__in=['sent', 'delivered']
        ).update(status='read')
        
        return Response({'status': 'chat marked as read'})

    def update(self, request, *args, **kwargs):
        message = self.get_object()
        
        # Только автор может редактировать
        if message.sender != request.user:
            return Response(
                {'error': 'You can only edit your own messages'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Обновляем только контент
        message.encrypted_content = request.data.get(
            'encrypted_content',
            message.encrypted_content
        )
        message.encryption_nonce = request.data.get(
            'encryption_nonce',
            message.encryption_nonce
        )
        message.is_edited = True
        message.save()
        
        return Response(MessageSerializer(message).data)

    def destroy(self, request, *args, **kwargs):
        message = self.get_object()
        
        # Только автор может удалять
        if message.sender != request.user:
            return Response(
                {'error': 'You can only delete your own messages'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        message.is_deleted = True
        message.save()
        
        return Response(status=status.HTTP_204_NO_CONTENT)


class AttachmentViewSet(viewsets.ModelViewSet):
    serializer_class = AttachmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)
    http_method_names = ['get', 'post', 'delete']

    def get_queryset(self):
        return Attachment.objects.filter(
            message__chat__members=self.request.user
        ).select_related('message')

    def perform_create(self, serializer):
        message_id = self.request.data.get('message')
        
        try:
            message = Message.objects.get(id=message_id)
            
            # Проверяем что это сообщение пользователя
            if message.sender != self.request.user:
                raise PermissionError('You can only add attachments to your messages')
            
            serializer.save(message=message)
        except Message.DoesNotExist:
            raise ValueError('Message not found')

    def destroy(self, request, *args, **kwargs):
        attachment = self.get_object()
        
        # Только автор сообщения может удалять вложение
        if attachment.message.sender != request.user:
            return Response(
                {'error': 'You can only delete attachments from your messages'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        attachment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)