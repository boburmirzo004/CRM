import logging
import random
import string
from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.core.users.models.users import User
from apps.core.users.models.permissions import Role, Permission
from apps.core.users.models.user_permissions import UserPermission
from apps.core.users.models.device import Device
from apps.core.users.serializers.admin_user import (
    AdminUserListSerializer, AdminUserDetailSerializer,
    AdminUserCreateSerializer, AdminUserUpdateSerializer,
    UserRoleUpdateSerializer, UserPermissionUpdateSerializer
)

logger = logging.getLogger(__name__)


class AdminUserListView(APIView):
    """GET /auth/admin/users/"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('user.view'):
                return CustomResponse.forbidden()

            qs = User.objects.prefetch_related('roles', 'devices').all()

            user_type = request.query_params.get('user_type')
            is_active = request.query_params.get('is_active')
            role_id = request.query_params.get('role_id')
            search = request.query_params.get('search')

            if user_type:
                qs = qs.filter(user_type=user_type)
            if is_active is not None:
                qs = qs.filter(is_active=str(is_active).lower() == 'true')
            if role_id:
                qs = qs.filter(roles__id=role_id)
            if search:
                qs = qs.filter(
                    Q(phone_number__icontains=search) |
                    Q(first_name__icontains=search) |
                    Q(last_name__icontains=search)
                )

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            return paginator.get_paginated_response(AdminUserListSerializer(page, many=True).data)

        except Exception as e:
            logger.error("AdminUserListView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserCreateView(APIView):
    """POST /auth/admin/users/create/"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not request.user.has_permission('user.create'):
                return CustomResponse.forbidden()

            serializer = AdminUserCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            role_ids = data.pop('role_ids', [])
            password = data.pop('password', None) or ''.join(random.choices(string.ascii_letters + string.digits, k=12))

            user = User(
                is_active=True,          # Admin yaratayotgani uchun
                is_staff=False,           # Mass assignment himoyasi
                is_superuser=False,       # Mass assignment himoyasi
                **data
            )
            user.set_password(password)
            user.save()

            if role_ids:
                roles = Role.objects.filter(id__in=role_ids)
                user.roles.set(roles)

            return CustomResponse.success(
                data=AdminUserDetailSerializer(user, context={'request': request}).data,
                status_code=201
            )

        except Exception as e:
            logger.error("AdminUserCreateView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserDetailView(APIView):
    """GET /auth/admin/users/{id}/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            if not request.user.has_permission('user.view'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            return CustomResponse.success(
                data=AdminUserDetailSerializer(user, context={'request': request}).data
            )

        except Exception as e:
            logger.error("AdminUserDetailView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserUpdateView(APIView):
    """PATCH /auth/admin/users/{id}/update/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            if not request.user.has_permission('user.update'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            serializer = AdminUserUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            for attr, value in serializer.validated_data.items():
                setattr(user, attr, value)
            user.save()

            return CustomResponse.success(
                data=AdminUserDetailSerializer(user, context={'request': request}).data
            )

        except Exception as e:
            logger.error("AdminUserUpdateView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserDeleteView(APIView):
    """DELETE /auth/admin/users/{id}/delete/ — soft delete"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            if not request.user.has_permission('user.delete'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            if request.user.id == user.id:
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="O'zingizni o'chira olmaysiz",
                    status_code=400
                )

            user.is_active = False
            user.save(update_fields=['is_active'])
            return CustomResponse.success(data={"message": "Foydalanuvchi o'chirildi"})

        except Exception as e:
            logger.error("AdminUserDeleteView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserRoleView(APIView):
    """PATCH /auth/admin/users/{id}/roles/ — rol berish/olish"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            if not request.user.has_permission('user.update'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            serializer = UserRoleUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            role_ids = serializer.validated_data['role_ids']
            action = serializer.validated_data['action']
            roles = Role.objects.filter(id__in=role_ids)

            if action == 'add':
                user.roles.add(*roles)
            elif action == 'remove':
                user.roles.remove(*roles)
            elif action == 'set':
                user.roles.set(roles)

            user.clear_permission_cache()
            return CustomResponse.success(
                data=AdminUserDetailSerializer(user, context={'request': request}).data
            )

        except Exception as e:
            logger.error("AdminUserRoleView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserPermissionView(APIView):
    """PATCH /auth/admin/users/{id}/permissions/ — to'g'ridan permission"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            if not request.user.has_permission('user.update'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            serializer = UserPermissionUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            perm_id = serializer.validated_data['permission_id']
            action = serializer.validated_data['action']

            perm = Permission.objects.filter(id=perm_id).first()
            if not perm:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            if action == 'add':
                UserPermission.objects.get_or_create(
                    user=user,
                    permission=perm,
                    defaults={'granted_by': request.user}
                )
            elif action == 'remove':
                UserPermission.objects.filter(user=user, permission=perm).delete()

            user.clear_permission_cache()
            return CustomResponse.success(data={"message": "Permission yangilandi"})

        except Exception as e:
            logger.error("AdminUserPermissionView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserDevicesView(APIView):
    """GET /auth/admin/users/{id}/devices/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            if not request.user.has_permission('user.view'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            devices = Device.objects.filter(user=user).order_by('-last_login')
            data = [
                {
                    "id": d.id,
                    "device_model": d.device_model,
                    "device_type": d.device_type,
                    "device_id": d.device_id,
                    "ip_address": d.ip_address,
                    "is_active": d.is_active,
                    "last_login": d.last_login.isoformat() if d.last_login else None,
                    "first_login": d.first_login.isoformat() if d.first_login else None,
                    "is_logged_in": d.is_logged_in,
                }
                for d in devices
            ]
            return CustomResponse.success(data=data)

        except Exception as e:
            logger.error("AdminUserDevicesView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserDeactivateView(APIView):
    """POST /auth/admin/users/{id}/deactivate/"""
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        try:
            if not request.user.has_permission('user.update'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            user.is_active = False
            user.save(update_fields=['is_active'])
            Device.logout_all_devices(user)
            return CustomResponse.success(data={"message": "Foydalanuvchi bloklandi"})

        except Exception as e:
            logger.error("AdminUserDeactivateView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class AdminUserActivateView(APIView):
    """POST /auth/admin/users/{id}/activate/"""
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        try:
            if not request.user.has_permission('user.update'):
                return CustomResponse.forbidden()

            user = User.objects.filter(id=id).first()
            if not user:
                return CustomResponse.not_found()

            user.is_active = True
            user.save(update_fields=['is_active'])
            return CustomResponse.success(data={"message": "Foydalanuvchi faollashtirildi"})

        except Exception as e:
            logger.error("AdminUserActivateView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
