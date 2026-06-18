import logging
from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.core.users.models.permissions import Role, Permission
from apps.core.users.models.users import User
from apps.core.users.serializers.role import (
    RoleListSerializer, RoleDetailSerializer,
    RoleCreateSerializer, RoleUpdateSerializer, RolePermissionUpdateSerializer
)
from apps.core.users.serializers.admin_user import AdminUserListSerializer

logger = logging.getLogger(__name__)


class RoleListView(APIView):
    """GET /auth/admin/roles/"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('role.view'):
                return CustomResponse.forbidden()

            qs = Role.objects.prefetch_related('permissions', 'users', 'parent')
            role_type = request.query_params.get('role_type')
            is_active = request.query_params.get('is_active')
            search = request.query_params.get('search')

            if role_type:
                qs = qs.filter(role_type=role_type)
            if is_active is not None:
                qs = qs.filter(is_active=str(is_active).lower() == 'true')
            if search:
                qs = qs.filter(name__icontains=search)

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            return CustomResponse.success(data=paginator.get_paginated_response(RoleListSerializer(page, many=True).data))

        except Exception as e:
            logger.error("RoleListView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class RoleCreateView(APIView):
    """POST /auth/admin/roles/create/"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not request.user.has_permission('role.create'):
                return CustomResponse.forbidden()

            serializer = RoleCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            permission_ids = data.pop('permission_ids', [])
            parent_id = data.pop('parent_id', None)

            role = Role.objects.create(**data)
            if parent_id:
                role.parent_id = parent_id
                role.save(update_fields=['parent_id'])
            if permission_ids:
                perms = Permission.objects.filter(id__in=permission_ids)
                role.permissions.set(perms)

            return CustomResponse.success(data=RoleDetailSerializer(role).data, status_code=201)

        except Exception as e:
            logger.error("RoleCreateView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class RoleDetailView(APIView):
    """GET /auth/admin/roles/{id}/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            if not request.user.has_permission('role.view'):
                return CustomResponse.forbidden()

            role = Role.objects.filter(id=id).first()
            if not role:
                return CustomResponse.not_found()

            return CustomResponse.success(data=RoleDetailSerializer(role).data)

        except Exception as e:
            logger.error("RoleDetailView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class RoleUpdateView(APIView):
    """PATCH /auth/admin/roles/{id}/update/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            if not request.user.has_permission('role.update'):
                return CustomResponse.forbidden()

            role = Role.objects.filter(id=id).first()
            if not role:
                return CustomResponse.not_found()

            serializer = RoleUpdateSerializer(data=request.data, context={'role_id': id})
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            permission_ids = data.pop('permission_ids', None)
            parent_id = data.pop('parent_id', None)

            for attr, value in data.items():
                setattr(role, attr, value)

            if parent_id is not None:
                role.parent_id = parent_id if parent_id else None

            role.save()

            if permission_ids is not None:
                perms = Permission.objects.filter(id__in=permission_ids)
                role.permissions.set(perms)

            return CustomResponse.success(data=RoleDetailSerializer(role).data)

        except Exception as e:
            logger.error("RoleUpdateView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class RoleDeleteView(APIView):
    """DELETE /auth/admin/roles/{id}/delete/"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            if not request.user.has_permission('role.delete'):
                return CustomResponse.forbidden()

            role = Role.objects.filter(id=id).first()
            if not role:
                return CustomResponse.not_found()

            users_count = role.users.count()
            if users_count > 0:
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors=f"Rolda {users_count} ta foydalanuvchi bor",
                    status_code=400
                )

            role.is_active = False
            role.save(update_fields=['is_active'])
            return CustomResponse.success(data={"message": "Rol o'chirildi"})

        except Exception as e:
            logger.error("RoleDeleteView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class RolePermissionView(APIView):
    """PATCH /auth/admin/roles/{id}/permissions/ — add/remove/set"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            if not request.user.has_permission('role.update'):
                return CustomResponse.forbidden()

            role = Role.objects.filter(id=id).first()
            if not role:
                return CustomResponse.not_found()

            serializer = RolePermissionUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            perm_ids = serializer.validated_data['permission_ids']
            action = serializer.validated_data['action']
            perms = Permission.objects.filter(id__in=perm_ids)

            if action == 'add':
                role.permissions.add(*perms)
            elif action == 'remove':
                role.permissions.remove(*perms)
            elif action == 'set':
                role.permissions.set(perms)

            return CustomResponse.success(data=RoleDetailSerializer(role).data)

        except Exception as e:
            logger.error("RolePermissionView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class RoleUsersView(APIView):
    """GET /auth/admin/roles/{id}/users/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            if not request.user.has_permission('role.view'):
                return CustomResponse.forbidden()

            role = Role.objects.filter(id=id).first()
            if not role:
                return CustomResponse.not_found()

            users = User.objects.filter(roles=role)
            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(users, request)
            return CustomResponse.success(data=paginator.get_paginated_response(AdminUserListSerializer(page, many=True).data))

        except Exception as e:
            logger.error("RoleUsersView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
