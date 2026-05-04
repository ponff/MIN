from rest_framework import serializers
from .models import CallLog
from accounts.serializers import UserProfileSerializer


class CallLogSerializer(serializers.ModelSerializer):
    initiator = UserProfileSerializer(read_only=True)
    participants = UserProfileSerializer(many=True, read_only=True)
    chat_title = serializers.CharField(source='chat.title', read_only=True)

    class Meta:
        model = CallLog
        fields = [
            'id', 'call_id', 'initiator', 'participants', 'chat_title',
            'call_type', 'status', 'started_at', 'ended_at', 'duration',
            'recording_url'
        ]
        read_only_fields = ['id', 'call_id', 'started_at', 'ended_at', 'duration']


class CallInitiateSerializer(serializers.Serializer):
    chat_id = serializers.IntegerField(required=True)
    call_type = serializers.ChoiceField(
        choices=['audio', 'video'],
        default='audio'
    )
    recipient_id = serializers.IntegerField(required=False, allow_null=True)
