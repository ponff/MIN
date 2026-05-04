from django.db import models
from accounts.models import User

class Chat(models.Model):
    TYPE_CHOICES = (
        ('private', 'Личный'),
        ('group', 'Групповой'),
    )
    chat_type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    title = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    members = models.ManyToManyField(User, through='ChatMember', related_name='chats')

    class Meta:
        indexes = [
            models.Index(fields=['chat_type']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.get_chat_type_display()} Chat {self.id}"

class ChatMember(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    chat = models.ForeignKey(Chat, on_delete=models.CASCADE)
    joined_at = models.DateTimeField(auto_now_add=True)
    last_read_at = models.DateTimeField(null=True, blank=True)
    is_muted = models.BooleanField(default=False)

    class Meta:
        unique_together = [['user', 'chat']]
        indexes = [
            models.Index(fields=['user', 'chat']),
            models.Index(fields=['last_read_at']),
        ]

    def __str__(self):
        return f"{self.user} in {self.chat}"