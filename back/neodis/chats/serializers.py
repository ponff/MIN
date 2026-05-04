from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Chat, ChatMember
from accounts.serializers import UserProfileSerializer

User = get_user_model()


class ChatMemberSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)

    class Meta:
        model = ChatMember
        fields = ['user', 'joined_at', 'last_read_at', 'is_muted']


class ChatListSerializer(serializers.ModelSerializer):
    members_count = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Chat
        fields = ['id', 'chat_type', 'title', 'created_at', 'members_count', 'last_message', 'unread_count']

    def get_members_count(self, obj):
        return obj.members.count()

    def get_last_message(self, obj):
        last_msg = obj.messages.exclude(is_deleted=True).order_by('-created_at').first()
        if last_msg:
            return {
                'id': last_msg.id,
                'sender': last_msg.sender.username,
                'content': 'File' if last_msg.attachments.exists() else last_msg.encrypted_content[:50],
                'created_at': last_msg.created_at,
            }
        return None

    def get_unread_count(self, obj):
        user = self.context['request'].user
        from chat_messages.models import MessageStatus
        return MessageStatus.objects.filter(
            message__chat=obj,
            user=user,
            status__in=['sent', 'delivered']
        ).count()


class ChatDetailSerializer(serializers.ModelSerializer):
    members = UserProfileSerializer(many=True, read_only=True)
    members_detail = ChatMemberSerializer(source='chatmember_set', many=True, read_only=True)

    class Meta:
        model = Chat
        fields = ['id', 'chat_type', 'title', 'created_at', 'is_active', 'members', 'members_detail']


class ChatCreateSerializer(serializers.ModelSerializer):
    members = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        write_only=True,
        many=True,
        required=False
    )

    class Meta:
        model = Chat
        fields = ['chat_type', 'title', 'members']

    def create(self, validated_data):
        members = validated_data.pop('members', [])
        chat = Chat.objects.create(**validated_data)
        if members:
            chat.members.set(members)
        return chat
