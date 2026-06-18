from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from apps.shared.utils.custom_response import CustomResponse
from apps.core.users.serializers import UserProfileSerializer, UpdateProfileSerializer
import logging

logger = logging.getLogger(__name__)

class MeView(APIView):
    """
    Retrieve or update current user's profile
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            serializer = UserProfileSerializer(request.user)
            return CustomResponse.success(data=serializer.data)
        except Exception as e:
            logger.error(f"MeView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

    def patch(self, request, *args, **kwargs):
        try:
            serializer = UpdateProfileSerializer(request.user, data=request.data, partial=True)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            for attr, value in serializer.validated_data.items():
                setattr(request.user, attr, value)
            
            request.user.save()
            
            return CustomResponse.success(data=UserProfileSerializer(request.user).data)
        except Exception as e:
            logger.error(f"MeView PATCH error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class MePermissionsView(APIView):
    """
    GET /auth/me/permissions/
    Frontend login qilgandan keyin qaysi menyu/sahifalarni ko'rsatishni aniqlash uchun.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            user = request.user
            all_perms = user.get_all_permissions_list()
            perm_codenames = list({p.codename for p in all_perms})

            roles_data = [
                {
                    "id": r.id,
                    "name": r.name,
                    "role_type": r.role_type,
                }
                for r in user.roles.filter(is_active=True)
            ]

            return CustomResponse.success(data={
                "permissions": perm_codenames,
                "roles": roles_data,
                "user_type": user.user_type,
            })
        except Exception as e:
            logger.error("MePermissionsView error", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

