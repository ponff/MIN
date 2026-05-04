from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Chat, ChatMember
from .serializers import ChatDetailSerializer, ChatListSerializer, ChatCreateSerializer


class ChatViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'post', 'put', 'patch', 'delete']

    def get_queryset(self):
        user = self.request.user
        return Chat.objects.filter(members=user, is_active=True).prefetch_related('members')

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ChatDetailSerializer
        elif self.action == 'create':
            return ChatCreateSerializer
        return ChatListSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        chat = serializer.save(created_by=request.user)
        chat.members.add(request.user)
        return Response(
            ChatDetailSerializer(chat).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'])
    def create_private_chat(self, request):
        """Создать приватный чат с пользователем"""
        other_user_id = request.data.get('user_id')
        if not other_user_id:
            return Response(
                {"error": "user_id required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Проверяем есть ли уже чат между пользователями
        existing_chat = Chat.objects.filter(
            chat_type='private',
            members__in=[request.user],
        ).filter(members__id=other_user_id).first()
        
        if existing_chat:
            return Response(ChatDetailSerializer(existing_chat).data)
        
        # Создаём новый приватный чат
        from django.contrib.auth import get_user_model
        User = get_user_model()
        try:
            other_user = User.objects.get(id=other_user_id)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        chat = Chat.objects.create(chat_type='private')
        chat.members.add(request.user, other_user)
        
        return Response(
            ChatDetailSerializer(chat).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    def add_member(self, request, pk=None):
        """Добавить участника в чат"""
        chat = self.get_object()
        user_id = request.data.get('user_id')
        
        if not user_id:
            return Response(
                {"error": "user_id required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.contrib.auth import get_user_model
        User = get_user_model()
        try:
            user = User.objects.get(id=user_id)
            chat.members.add(user)
            ChatMember.objects.update_or_create(user=user, chat=chat)
            return Response(ChatDetailSerializer(chat).data)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=True, methods=['post'])
    def remove_member(self, request, pk=None):
        """Удалить участника из чата"""
        chat = self.get_object()
        user_id = request.data.get('user_id')
        
        if not user_id:
            return Response(
                {"error": "user_id required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = chat.members.get(id=user_id)
            chat.members.remove(user)
            ChatMember.objects.filter(user=user, chat=chat).delete()
            return Response(ChatDetailSerializer(chat).data)
        except Exception:
            return Response(
                {"error": "User not found in chat"},
                status=status.HTTP_404_NOT_FOUND
            )
