from django.contrib import admin
from .models import Message, Attachment, MessageStatus

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'chat', 'sender', 'created_at', 'is_edited', 'is_deleted')
    list_filter = ('is_edited', 'is_deleted', 'created_at')
    search_fields = ('chat__title', 'sender__username')
    readonly_fields = ('created_at', 'updated_at')

@admin.register(Attachment)
class AttachmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'message', 'file_name', 'file_size', 'mime_type', 'encrypted', 'created_at')
    list_filter = ('encrypted', 'mime_type')
    search_fields = ('file_name',)

@admin.register(MessageStatus)
class MessageStatusAdmin(admin.ModelAdmin):
    list_display = ('message', 'user', 'status', 'updated_at')
    list_filter = ('status',)
    search_fields = ('message__id', 'user__username')