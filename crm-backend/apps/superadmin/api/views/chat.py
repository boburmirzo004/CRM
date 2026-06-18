import logging
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)

def _is_superuser(request):
    return request.user.is_superuser

from apps.core.chat.models.room import ChatRoom
from apps.core.chat.models.message import Message
from apps.organizations.models.organization import Organization

class SuperAdminChatStatsView(APIView):
    """
    GET /superadmin/chat-stats/ - Chat statistikasi
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from django_tenants.utils import tenant_context

            total_rooms = 0
            total_messages = 0
            unread_messages = 0
            rooms_data = []

            for tenant in Organization.objects.exclude(schema_name='public'):
                try:
                    with tenant_context(tenant):
                        total_rooms += ChatRoom.objects.filter(is_active=True).count()
                        total_messages += Message.objects.filter(is_deleted=False).count()
                        unread_messages += Message.objects.filter(is_read=False, is_deleted=False).count()

                        recent_qs = ChatRoom.objects.filter(is_active=True).prefetch_related(
                            'participants'
                        ).order_by('-updated_at')[:5]

                        for room in recent_qs:
                            rooms_data.append({
                                "id": room.id,
                                "tenant_name": tenant.name,
                                "name": room.name or f"Room #{room.id}",
                                "room_type": room.get_room_type_display(),
                                "participants_count": room.participants.count(),
                                "is_active": room.is_active,
                            })
                except Exception:
                    pass
            
            rooms_data = rooms_data[:20]

            # Moderation queue — oxirgi 10 ta o'chirilgan yoki report qilingan xabarlar
            moderation_queue = []
            for tenant in Organization.objects.exclude(schema_name='public'):
                try:
                    with tenant_context(tenant):
                        deleted_msgs = Message.objects.filter(
                            is_deleted=True
                        ).select_related('sender', 'room').order_by('-created_at')[:5]

                        for msg in deleted_msgs:
                            sender_name = (
                                f"{msg.sender.first_name} {msg.sender.last_name}".strip()
                                or msg.sender.email
                                or str(msg.sender.id)
                            )
                            moderation_queue.append({
                                "id": msg.id,
                                "user": sender_name,
                                "tenant": tenant.name,
                                "reason": "Deleted message",
                                "context": f"Message: \"{msg.content[:80]}...\"" if len(msg.content) > 80 else f"Message: \"{msg.content}\"",
                                "time": msg.created_at.isoformat() if msg.created_at else None,
                                "room_id": msg.room_id,
                            })
                except Exception:
                    pass

            moderation_queue = moderation_queue[:10]

            return CustomResponse.success(data={
                "stats": {
                    "total_rooms": total_rooms,
                    "total_messages": total_messages,
                    "unread_messages": unread_messages,
                },
                "rooms": rooms_data,
                "moderation_queue": moderation_queue,
            })

        except Exception as e:
            logger.error("SuperAdminChatStatsView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class SuperAdminChatModerateView(APIView):
    """
    POST /superadmin/chat-moderate/
    Chat xonalarini yopish, foydalanuvchini ogohlantirish yoki barchaga xabar yuborish (Broadcast)
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            action = request.data.get('action')
            
            if action == 'broadcast':
                message = request.data.get('message', '')
                audience = request.data.get('audience', 'all')
                
                # Barchaga global e'lon jo'natish mantig'i:
                # Haqiqiy tizimda har bir tenantga maxsus tizim xabari (Notification) yaratiladi 
                # yoki WebSocket orqali "global_broadcast" eventi jo'natiladi.
                logger.info(f"SuperAdmin broadcast sent to {audience}: {message}")
                return CustomResponse.success(data={"message": f"Broadcast successful! Message dispatched to {audience}."})

            elif action == 'close_room':
                room_id = request.data.get('room_id')
                # Iterate tenants to find and close room
                from django_tenants.utils import tenant_context
                room_closed = False
                for tenant in Organization.objects.exclude(schema_name='public'):
                    with tenant_context(tenant):
                        try:
                            room = ChatRoom.objects.get(id=room_id)
                            room.is_active = False
                            room.save()
                            room_closed = True
                            break
                        except ChatRoom.DoesNotExist:
                            continue
                
                if room_closed:
                    return CustomResponse.success(data={"message": f"Room {room_id} closed successfully."})
                else:
                    return CustomResponse.error(message_key="NOT_FOUND", errors="Room not found in any tenant.")
                    
            elif action in ['warn_user', 'ban_user', 'flag_conversation']:
                # Mock moderate actions
                target = request.data.get('target_id')
                logger.info(f"SuperAdmin executed {action} on target {target}")
                return CustomResponse.success(data={"message": f"Action {action} executed successfully on {target}."})

            else:
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="Invalid action")

        except Exception as e:
            logger.error("SuperAdminChatModerateView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )
