from rest_framework import serializers
from apps.core.chat.models.message import Message
from apps.core.users.models.users import User

class MessageSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    content = serializers.CharField(read_only=True)
    message_type = serializers.CharField(read_only=True)
    is_read = serializers.BooleanField(read_only=True)
    read_at = serializers.DateTimeField(read_only=True, allow_null=True)
    created_at = serializers.DateTimeField(read_only=True)
    is_deleted = serializers.BooleanField(read_only=True)
    sender_id = serializers.SerializerMethodField()
    sender_name = serializers.SerializerMethodField()
    reply_to = serializers.SerializerMethodField()
    attachment = serializers.SerializerMethodField()

    def get_sender_id(self, obj):
        return obj.sender_id

    def get_sender_name(self, obj):
        return obj.sender.get_full_name() if obj.sender else None

    def get_reply_to(self, obj):
        if not obj.reply_to:
            return None
        return {
            'id': obj.reply_to.id,
            'content': obj.reply_to.content,
            'sender_name': obj.reply_to.sender.get_full_name() if obj.reply_to.sender else None
        }

    def get_attachment(self, obj):
        if not hasattr(obj, 'attachment') or not obj.attachment:
            return None
        
        url = None
        if hasattr(obj.attachment, 'file') and hasattr(obj.attachment.file, 'url'):
            url = obj.attachment.file.url
        elif hasattr(obj.attachment, 'url'):
            url = obj.attachment.url

        return {
            'id': obj.attachment.id,
            'url': url,
            'file_type': getattr(obj.attachment, 'file_type', getattr(obj.attachment, 'type', None))
        }


class MessageCreateSerializer(serializers.Serializer):
    content = serializers.CharField(required=False, allow_blank=True, max_length=5000)
    message_type = serializers.ChoiceField(choices=['text', 'image', 'file'], default='text')
    reply_to_id = serializers.IntegerField(required=False, allow_null=True)
    attachment_id = serializers.IntegerField(required=False, allow_null=True)

    def validate(self, attrs):
        reply_to_id = attrs.get('reply_to_id')
        if reply_to_id:
            room = self.context.get('room')
            if room and not Message.objects.filter(id=reply_to_id, room=room).exists():
                raise serializers.ValidationError({"reply_to_id": "Message does not exist in this room."})
        return attrs
