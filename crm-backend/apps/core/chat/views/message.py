from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.core.chat.models.room import ChatRoom
from apps.core.chat.models.message import Message
from apps.core.chat.serializers.message import MessageSerializer
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)

class MessageListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            room = ChatRoom.objects.filter(id=id, participants=request.user).first()
            if not room:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            messages = Message.objects.filter(room=room, is_deleted=False).order_by('-created_at')

            # O'qildi qilish
            Message.objects.filter(room_id=id, is_read=False).exclude(sender=request.user).update(
                is_read=True,
                read_at=timezone.now()
            )
            
            # Cache tozalash
            from django.core.cache import cache
            cache.delete(f'unread_{id}_{request.user.id}')

            paginator = CustomPageNumberPagination()
            paginator.page_size = 20
            paginated_messages = paginator.paginate_queryset(messages, request)
            serializer = MessageSerializer(paginated_messages, many=True)

            return paginator.get_paginated_response(serializer.data)
        except Exception as e:
            logger.error(f"MessageListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
