from rest_framework import serializers
from apps.core.users.models.permissions import Role, Permission
from apps.core.users.serializers.permission import PermissionSerializer


class RoleListSerializer(serializers.Serializer):
    """Yengil — ro'yxat uchun"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True)
    role_type = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    permissions_count = serializers.SerializerMethodField()
    users_count = serializers.SerializerMethodField()
    parent_name = serializers.SerializerMethodField()

    def get_permissions_count(self, obj):
        return obj.permissions.count()

    def get_users_count(self, obj):
        return obj.users.count()

    def get_parent_name(self, obj):
        return obj.parent.name if obj.parent else None


class RoleDetailSerializer(RoleListSerializer):
    """To'liq — detail uchun"""
    permissions = serializers.SerializerMethodField()
    parent = serializers.SerializerMethodField()

    def get_permissions(self, obj):
        return PermissionSerializer(obj.permissions.all(), many=True).data

    def get_parent(self, obj):
        if obj.parent:
            return RoleListSerializer(obj.parent).data
        return None


class RoleCreateSerializer(serializers.Serializer):
    name = serializers.CharField(required=True, max_length=100)
    description = serializers.CharField(required=False, allow_blank=True, default='')
    role_type = serializers.ChoiceField(choices=['clinic', 'education', 'both'], required=True)
    parent_id = serializers.IntegerField(required=False, allow_null=True)
    permission_ids = serializers.ListField(child=serializers.IntegerField(), required=False, default=list)

    def validate_name(self, value):
        if Role.objects.filter(name=value).exists():
            raise serializers.ValidationError("Bu nomli rol allaqachon mavjud")
        return value

    def validate_parent_id(self, value):
        if value is None:
            return value
        if not Role.objects.filter(id=value).exists():
            raise serializers.ValidationError("Parent rol topilmadi")
        return value

    def validate(self, data):
        # Circular dependency tekshiruvi
        parent_id = data.get('parent_id')
        if parent_id:
            parent = Role.objects.filter(id=parent_id).first()
            if parent and parent.parent_id:
                raise serializers.ValidationError(
                    {"parent_id": "Uch darajali ierarxiyaga ruxsat berilmaydi"}
                )
        return data


class RoleUpdateSerializer(serializers.Serializer):
    name = serializers.CharField(required=False, max_length=100)
    description = serializers.CharField(required=False, allow_blank=True)
    role_type = serializers.ChoiceField(choices=['clinic', 'education', 'both'], required=False)
    is_active = serializers.BooleanField(required=False)
    parent_id = serializers.IntegerField(required=False, allow_null=True)
    permission_ids = serializers.ListField(child=serializers.IntegerField(), required=False)

    def validate_name(self, value):
        role_id = self.context.get('role_id')
        if Role.objects.filter(name=value).exclude(id=role_id).exists():
            raise serializers.ValidationError("Bu nomli rol allaqachon mavjud")
        return value


class RolePermissionUpdateSerializer(serializers.Serializer):
    permission_ids = serializers.ListField(child=serializers.IntegerField(), required=True)
    action = serializers.ChoiceField(choices=['add', 'remove', 'set'], required=True)
