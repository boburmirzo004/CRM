import logging
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)

def _is_superuser(request):
    return request.user.is_superuser

from apps.core.users.models.users import User

class SuperAdminUserListView(APIView):
    """
    GET /superadmin/users/?search=&user_type=&page=
    Barcha foydalanuvchilar ro'yxati (public schema).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.shared.utils.custom_pagination import CustomPageNumberPagination
            from django.db.models import Q

            search = request.query_params.get('search', '')
            user_type = request.query_params.get('user_type', '')
            is_superuser_filter = request.query_params.get('is_superuser', '')

            qs = User.objects.all().order_by('-date_joined')

            if search:
                qs = qs.filter(
                    Q(email__icontains=search) |
                    Q(first_name__icontains=search) |
                    Q(last_name__icontains=search) |
                    Q(phone_number__icontains=search)
                )
            if user_type:
                qs = qs.filter(user_type=user_type)
            if is_superuser_filter == 'true':
                qs = qs.filter(is_superuser=True)

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)

            users_data = [
                {
                    "id": u.id,
                    "email": u.email or '',
                    "phone_number": u.phone_number or '',
                    "first_name": u.first_name or '',
                    "last_name": u.last_name or '',
                    "user_type": u.user_type or 'user',
                    "is_active": u.is_active,
                    "is_superuser": u.is_superuser,
                    "is_staff": u.is_staff,
                    "date_joined": u.date_joined.isoformat() if u.date_joined else None,
                    "last_login": u.last_login.isoformat() if u.last_login else None,
                }
                for u in page
            ]

            return CustomResponse.success(
                data=paginator.get_paginated_response(users_data)
            )

        except Exception as e:
            logger.error("SuperAdminUserListView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

