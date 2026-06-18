from rest_framework import serializers


class NotificationSerializer(serializers.Serializer):
    """Bildirishnoma ro'yxati uchun serializer"""
    id = serializers.UUIDField(read_only=True)
    title = serializers.CharField(read_only=True)
    body = serializers.CharField(read_only=True)
    channel = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    sent_at = serializers.DateTimeField(read_only=True)
    read_at = serializers.DateTimeField(read_only=True)
    meta = serializers.JSONField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)


class NotificationCreateSerializer(serializers.Serializer):
    """Admin tomonidan bildirishnoma yaratish uchun"""
    user_id = serializers.UUIDField(required=True)
    title = serializers.CharField(max_length=300, required=True)
    body = serializers.CharField(required=True)
    channel = serializers.ChoiceField(
        choices=['sms', 'push', 'email', 'in_app'],
        default='in_app'
    )
    meta = serializers.JSONField(required=False, default=dict)
