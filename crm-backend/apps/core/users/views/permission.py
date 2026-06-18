import logging
from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.core.users.models.permissions import Permission
from apps.core.users.serializers.permission import PermissionSerializer, PermissionTreeSerializer
from collections import defaultdict

logger = logging.getLogger(__name__)


class PermissionListView(APIView):
    """GET /auth/admin/permissions/ — barcha permissionlar ro'yxati"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('permission.view'):
                return CustomResponse.forbidden()

            qs = Permission.objects.all()

            module = request.query_params.get('module')
            search = request.query_params.get('search')

            if module:
                qs = qs.filter(codename__startswith=f'{module}.')
            if search:
                qs = qs.filter(
                    Q(name__icontains=search) | Q(codename__icontains=search)
                )

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            return CustomResponse.success(data=paginator.get_paginated_response(PermissionSerializer(page, many=True).data))

        except Exception as e:
            logger.error("PermissionListView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class PermissionTreeView(APIView):
    """GET /auth/admin/permissions/tree/ — modul bo'yicha guruhlangan"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('permission.view'):
                return CustomResponse.forbidden()

            # Faqat root level (parent=None) permissionlarni modul bo'yicha guruhla
            root_perms = Permission.objects.filter(parent=None).prefetch_related('children')

            tree = defaultdict(list)
            for perm in root_perms:
                module = perm.codename.split('.')[0] if '.' in perm.codename else 'core'
                tree[module].append(PermissionTreeSerializer(perm).data)

            return CustomResponse.success(data=dict(tree))

        except Exception as e:
            logger.error("PermissionTreeView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
