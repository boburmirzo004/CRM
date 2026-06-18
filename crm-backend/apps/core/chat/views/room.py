from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.core.chat.models.room import ChatRoom
from apps.core.chat.serializers.room import (
    ChatRoomListSerializer, ChatRoomDetailSerializer,
    ChatRoomCreateSerializer
)
import logging

logger = logging.getLogger(__name__)

class ChatRoomListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            rooms = ChatRoom.objects.filter(participants=request.user)
            room_type = request.query_params.get('room_type')
            is_active = request.query_params.get('is_active')
            name = request.query_params.get('name')

            if room_type:
                rooms = rooms.filter(room_type=room_type)
            if is_active is not None:
                is_active = str(is_active).lower() == 'true'
                rooms = rooms.filter(is_active=is_active)
            if name:
                rooms = rooms.filter(name__icontains=name)

            paginator = CustomPageNumberPagination()
            paginated_rooms = paginator.paginate_queryset(rooms, request)
            serializer = ChatRoomListSerializer(paginated_rooms, many=True, context={'request': request})
            return paginator.get_paginated_response(serializer.data)
        except Exception as e:
            logger.error(f"ChatRoomListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class ChatRoomCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            serializer = ChatRoomCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            room = ChatRoom.objects.create(
                name=data['name'],
                room_type=data['room_type']
            )
            
            participants = set(data['participant_ids'])
            participants.add(request.user.id)
            room.participants.add(*list(participants))

            return CustomResponse.success(data=ChatRoomDetailSerializer(room, context={'request': request}).data, status_code=201)
        except Exception as e:
            logger.error(f"ChatRoomCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class ChatRoomDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            room = ChatRoom.objects.filter(id=id, participants=request.user).first()
            if not room:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            return CustomResponse.success(data=ChatRoomDetailSerializer(room, context={'request': request}).data)
        except Exception as e:
            logger.error(f"ChatRoomDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class ChatRoomDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            room = ChatRoom.objects.filter(id=id).first()
            if not room:
                return CustomResponse.not_found(message_key="NOT_FOUND")
            
            if hasattr(room, 'created_by') and room.created_by != request.user:
                return CustomResponse.forbidden()
            elif not hasattr(room, 'created_by') and not room.participants.filter(id=request.user.id).exists():
                return CustomResponse.forbidden()

            room.is_active = False
            room.save()
            return CustomResponse.success(data={"message": "Xona o'chirildi"})
        except Exception as e:
            logger.error(f"ChatRoomDeleteView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class ChatRoomAddParticipantView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        try:
            room = ChatRoom.objects.filter(id=id, participants=request.user).first()
            if not room:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            participant_id = request.data.get('participant_id')
            if not participant_id:
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="participant_id required", status_code=400)

            room.participants.add(participant_id)
            return CustomResponse.success(data={"message": "Ishtirokchi qo'shildi"})
        except Exception as e:
            logger.error(f"ChatRoomAddParticipantView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class ChatRoomRemoveParticipantView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        try:
            room = ChatRoom.objects.filter(id=id).first()
            if not room:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            if hasattr(room, 'created_by') and room.created_by != request.user:
                return CustomResponse.forbidden()
            elif not hasattr(room, 'created_by') and not room.participants.filter(id=request.user.id).exists():
                return CustomResponse.forbidden()

            participant_id = request.data.get('participant_id')
            if not participant_id:
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="participant_id required", status_code=400)

            room.participants.remove(participant_id)
            return CustomResponse.success(data={"message": "Ishtirokchi olib tashlandi"})
        except Exception as e:
            logger.error(f"ChatRoomRemoveParticipantView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
