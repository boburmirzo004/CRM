from rest_framework import serializers
from apps.core.chat.models.room import ChatRoom
from apps.core.users.models.users import User

class ChatRoomListSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    room_type = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)
    participants_count = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    def get_participants_count(self, obj):
        return obj.participants.count()

    def get_last_message(self, obj):
        last_msg = obj.messages.filter(is_deleted=False).order_by('-created_at').first()
        if not last_msg:
            return None
        return {
            'id': last_msg.id,
            'content': last_msg.content,
            'sender_name': last_msg.sender.get_full_name() if last_msg.sender else None,
            'created_at': last_msg.created_at
        }

    def get_unread_count(self, obj):
        from django.core.cache import cache
        user = self.context['request'].user
        cache_key = f'unread_{obj.id}_{user.id}'
        cached = cache.get(cache_key)
        if cached is not None:
            return cached
        count = obj.messages.filter(
            is_read=False,
            is_deleted=False
        ).exclude(sender=user).count()
        cache.set(cache_key, count, timeout=60)
        return count


class ChatRoomDetailSerializer(ChatRoomListSerializer):
    participants = serializers.SerializerMethodField()

    def get_participants(self, obj):
        return [
            {
                'id': user.id,
                'full_name': user.get_full_name(),
                'user_type': user.user_type
            } for user in obj.participants.all()
        ]


class ChatRoomCreateSerializer(serializers.Serializer):
    name = serializers.CharField(required=True, max_length=255)
    room_type = serializers.ChoiceField(choices=['clinic', 'education', 'support'], required=True)
    participant_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=True,
        allow_empty=False
    )

    def validate_participant_ids(self, value):
        valid_ids = set(User.objects.filter(id__in=value).values_list('id', flat=True))
        if len(valid_ids) != len(value):
            raise serializers.ValidationError("Some participant IDs are invalid.")
        return list(valid_ids)
