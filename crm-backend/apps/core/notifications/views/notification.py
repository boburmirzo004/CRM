from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone

from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.core.notifications.models.notification import Notification
from apps.core.notifications.serializers.notification import NotificationSerializer

import logging

logger = logging.getLogger(__name__)


class NotificationListView(APIView):
    """Foydalanuvchining bildirishnomalarini olish"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            notifications = Notification.objects.filter(
                user=request.user,
                is_deleted=False
            )

            status = request.query_params.get('status')
            channel = request.query_params.get('channel')

            if status:
                notifications = notifications.filter(status=status)
            if channel:
                notifications = notifications.filter(channel=channel)

            paginator = CustomPageNumberPagination()
            paginated = paginator.paginate_queryset(notifications, request)
            serializer = NotificationSerializer(paginated, many=True)

            response_data = paginator.get_paginated_response(serializer.data)
            return CustomResponse.success(data=response_data)
        except Exception as e:
            logger.error(f"NotificationListView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class NotificationMarkReadView(APIView):
    """Bitta bildirishnomani o'qildi deb belgilash"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            notification = Notification.objects.filter(
                id=id,
                user=request.user,
                is_deleted=False
            ).first()

            if not notification:
                return CustomResponse.not_found(
                    message_key="NOT_FOUND",
                    request=request
                )

            notification.status = Notification.Status.READ
            notification.read_at = timezone.now()
            notification.save(update_fields=['status', 'read_at'])

            serializer = NotificationSerializer(notification)
            return CustomResponse.success(data=serializer.data)
        except Exception as e:
            logger.error(f"NotificationMarkReadView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class NotificationMarkAllReadView(APIView):
    """Barcha bildirishnomalarni o'qildi deb belgilash"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            updated_count = Notification.objects.filter(
                user=request.user,
                status__in=[
                    Notification.Status.PENDING,
                    Notification.Status.SENT
                ],
                is_deleted=False
            ).update(
                status=Notification.Status.READ,
                read_at=timezone.now()
            )

            return CustomResponse.success(
                data={"updated_count": updated_count}
            )
        except Exception as e:
            logger.error(f"NotificationMarkAllReadView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class NotificationUnreadCountView(APIView):
    """O'qilmagan bildirishnomalar sonini qaytarish"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            unread_count = Notification.objects.filter(
                user=request.user,
                status__in=[
                    Notification.Status.PENDING,
                    Notification.Status.SENT
                ],
                is_deleted=False
            ).count()

            return CustomResponse.success(
                data={"unread_count": unread_count}
            )
        except Exception as e:
            logger.error(f"NotificationUnreadCountView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class NotificationDeleteView(APIView):
    """Bildirishnomani o'chirish (soft delete)"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            notification = Notification.objects.filter(
                id=id,
                user=request.user,
                is_deleted=False
            ).first()

            if not notification:
                return CustomResponse.not_found(
                    message_key="NOT_FOUND",
                    request=request
                )

            notification.is_deleted = True
            notification.save(update_fields=['is_deleted'])

            return CustomResponse.success(
                message_key="SUCCESS_MESSAGE",
                request=request
            )
        except Exception as e:
            logger.error(f"NotificationDeleteView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )
