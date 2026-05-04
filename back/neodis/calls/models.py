from django.db import models
from accounts.models import User
from chats.models import Chat

class CallLog(models.Model):
    CALL_TYPES = (
        ('audio', 'Аудио'),
        ('video', 'Видео'),
    )
    STATUSES = (
        ('initiated', 'Инициирован'),
        ('ringing', 'Вызов'),
        ('in_progress', 'В процессе'),
        ('ended', 'Завершён'),
        ('missed', 'Пропущен'),
        ('rejected', 'Отклонён'),
    )

    call_id = models.CharField(max_length=100, unique=True)
    initiator = models.ForeignKey(User, on_delete=models.CASCADE, related_name='initiated_calls')
    participants = models.ManyToManyField(User, related_name='calls')
    chat = models.ForeignKey(Chat, on_delete=models.SET_NULL, null=True, blank=True)
    call_type = models.CharField(max_length=10, choices=CALL_TYPES, default='audio')
    status = models.CharField(max_length=20, choices=STATUSES, default='initiated')
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    duration = models.PositiveIntegerField(default=0)
    recording_url = models.URLField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['initiator']),
            models.Index(fields=['started_at']),
            models.Index(fields=['status']),
            models.Index(fields=['chat']),
        ]

    def __str__(self):
        return f"Call {self.call_id} - {self.get_status_display()}"