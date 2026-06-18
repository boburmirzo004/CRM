import logging
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)

def _is_superuser(request):
    return request.user.is_superuser

from apps.core.notifications.models.notification import Notification

class SuperAdminNotificationsView(APIView):
    """
    GET /superadmin/notifications/ - Barcha platform bildirishnomalari
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.shared.utils.custom_pagination import CustomPageNumberPagination

            qs = Notification.objects.select_related('user').order_by('-created_at')

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)

            data = [
                {
                    "id": n.id,
                    "user": {
                        "id": n.user_id,
                        "name": f"{n.user.first_name} {n.user.last_name}".strip() or n.user.phone_number or n.user.email,
                    },
                    "title": n.title,
                    "message": n.body,
                    "body": n.body,
                    "channel": n.channel,
                    "status": n.status,
                    "is_read": n.status == 'read',
                    "sent_at": n.sent_at.isoformat() if n.sent_at else None,
                    "created_at": n.created_at.isoformat() if n.created_at else None,
                }
                for n in page
            ]

            return CustomResponse.success(
                data=paginator.get_paginated_response(data)
            )

        except Exception as e:
            logger.error("SuperAdminNotificationsView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

    def post(self, request):
        """POST /superadmin/notifications/ - Barcha bildirishnomalarni o'qildi qilish"""
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            if request.data.get('mark_all_read'):
                updated = Notification.objects.exclude(status='read').update(status='read')
                return CustomResponse.success(
                    data={"message": f"{updated} ta bildirishnoma o'qildi deb belgilandi."}
                )

            return CustomResponse.error(
                message_key="VALIDATION_ERROR", errors="Invalid action"
            )

        except Exception as e:
            logger.error("SuperAdminNotificationsView POST error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

