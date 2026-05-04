from django.contrib import admin
from .models import Chat, ChatMember

@admin.register(Chat)
class ChatAdmin(admin.ModelAdmin):
    list_display = ('id', 'chat_type', 'title', 'created_at', 'is_active')
    list_filter = ('chat_type', 'is_active')
    search_fields = ('title',)

@admin.register(ChatMember)
class ChatMemberAdmin(admin.ModelAdmin):
    list_display = ('user', 'chat', 'joined_at', 'is_muted')
    list_filter = ('is_muted', 'joined_at')
    search_fields = ('user__username', 'chat__title')