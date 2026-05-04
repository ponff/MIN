from rest_framework import serializers
from .models import Message, Attachment, MessageStatus
from chats.models import Chat
from accounts.models import User
from accounts.serializers import UserProfileSerializer


class AttachmentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Attachment
        fields = ['id', 'file', 'file_url', 'file_name', 'file_size', 'mime_type', 'encrypted', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.file.url)
        return None


class MessageStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageStatus
        fields = ['user', 'status', 'updated_at']


class MessageSerializer(serializers.ModelSerializer):
    sender = UserProfileSerializer(read_only=True)
    attachments = AttachmentSerializer(many=True, read_only=True)
    is_own = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = [
            'id', 'chat', 'sender', 'encrypted_content', 'encryption_nonce',
            'created_at', 'updated_at', 'is_edited', 'is_deleted', 'attachments',
            'is_own', 'status'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'is_edited', 'is_deleted', 'sender']

    def get_is_own(self, obj):
        request = self.context.get('request')
        if request:
            return obj.sender_id == request.user.id
        return False

    def get_status(self, obj):
        request = self.context.get('request')
        if request:
            status = MessageStatus.objects.filter(
                message=obj,
                user=request.user
            ).first()
            if status:
                return status.status
        return 'sent'


class MessageCreateSerializer(serializers.ModelSerializer):
    attachments = serializers.ListField(
        child=serializers.FileField(),
        write_only=True,
        required=False
    )

    class Meta:
        model = Message
        fields = ['chat', 'encrypted_content', 'encryption_nonce', 'attachments']

    def create(self, validated_data):
        attachments_data = validated_data.pop('attachments', [])
        message = Message.objects.create(**validated_data)

        for file in attachments_data:
            Attachment.objects.create(
                message=message,
                file=file,
                file_name=file.name,
                file_size=file.size,
                mime_type=file.content_type,
                encrypted=False
            )

        return message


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
                'sender_id': last_msg.sender.id,
                'content': 'File' if last_msg.attachments.exists() else last_msg.encrypted_content[:100] + '...' if len(last_msg.encrypted_content) > 100 else last_msg.encrypted_content,
                'created_at': last_msg.created_at,
            }
        return None

    def get_unread_count(self, obj):
        user = self.context['request'].user
        return MessageStatus.objects.filter(
            message__chat=obj,
            user=user,
            status__in=['sent', 'delivered']
        ).count()