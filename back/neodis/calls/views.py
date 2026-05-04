from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
import uuid
from .models import CallLog
from .serializers import CallLogSerializer, CallInitiateSerializer


class CallViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'post', 'patch']

    def get_queryset(self):
        user = self.request.user
        return CallLog.objects.filter(
            participants=user
        ) | CallLog.objects.filter(initiator=user)

    def get_serializer_class(self):
        if self.action == 'create' or self.action == 'initiate_call':
            return CallInitiateSerializer
        return CallLogSerializer

    @action(detail=False, methods=['post'])
    def initiate_call(self, request):
        """Инициировать звонок"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        chat_id = serializer.validated_data.get('chat_id')
        call_type = serializer.validated_data.get('call_type', 'audio')
        recipient_id = serializer.validated_data.get('recipient_id')
        
        try:
            from chats.models import Chat
            chat = Chat.objects.get(id=chat_id)
            
            # Создаём запись звонка с уникальным call_id
            call_id = str(uuid.uuid4())
            call_log = CallLog.objects.create(
                call_id=call_id,
                initiator=request.user,
                chat=chat,
                call_type=call_type,
                status='initiated'
            )
            call_log.participants.add(request.user)
            
            if recipient_id:
                try:
                    recipient = User.objects.get(id=recipient_id)
                    call_log.participants.add(recipient)
                except User.DoesNotExist:
                    pass
            
            return Response(
                CallLogSerializer(call_log).data,
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['patch'])
    def start_call(self, request, pk=None):
        """Начать звонок"""
        call = self.get_object()
        call.status = 'in_progress'
        import django.utils.timezone as tz
        call.started_at = tz.now()
        call.save()
        return Response(CallLogSerializer(call).data)

    @action(detail=True, methods=['patch'])
    def end_call(self, request, pk=None):
        """Завершить звонок"""
        call = self.get_object()
        call.status = 'ended'
        import django.utils.timezone as tz
        call.ended_at = tz.now()
        
        # Рассчитываем длительность
        if call.started_at:
            duration = (call.ended_at - call.started_at).total_seconds()
            call.duration = int(duration)
        
        call.save()
        return Response(CallLogSerializer(call).data)

    @action(detail=True, methods=['patch'])
    def reject_call(self, request, pk=None):
        """Отклонить звонок"""
        call = self.get_object()
        call.status = 'rejected'
        call.save()
        return Response(CallLogSerializer(call).data)

    @action(detail=True, methods=['patch'])
    def miss_call(self, request, pk=None):
        """Пропустить звонок"""
        call = self.get_object()
        call.status = 'missed'
        call.save()
        return Response(CallLogSerializer(call).data)
