from rest_framework import serializers
from apps.core.users.models.users import User


class AdminUserListSerializer(serializers.Serializer):
    """Yengil — ro'yxat uchun (frontend table view)"""
    id = serializers.IntegerField(read_only=True)
    phone_number = serializers.CharField(read_only=True)
    full_name = serializers.SerializerMethodField()
    user_type = serializers.CharField(read_only=True)
    language = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    roles = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(read_only=True)
    last_login = serializers.SerializerMethodField()

    def get_full_name(self, obj):
        return obj.full_name

    def get_roles(self, obj):
        return [r.name for r in obj.roles.all()]

    def get_last_login(self, obj):
        device = obj.devices.filter(is_active=True).order_by('-last_login').first()
        if device:
            return device.last_login.isoformat()
        return None


class AdminUserDetailSerializer(AdminUserListSerializer):
    """To'liq — detail uchun"""
    email = serializers.EmailField(read_only=True)
    username = serializers.CharField(read_only=True)
    middle_name = serializers.CharField(read_only=True)
    devices_count = serializers.SerializerMethodField()
    permissions_list = serializers.SerializerMethodField()
    is_staff = serializers.SerializerMethodField()

    def get_devices_count(self, obj):
        return obj.devices.filter(is_active=True).count()

    def get_permissions_list(self, obj):
        return [p.codename for p in obj.get_all_permissions_list()]

    def get_is_staff(self, obj):
        # Faqat superuser ko'rsin
        request = self.context.get('request')
        if request and request.user.is_superuser:
            return obj.is_staff
        return None


class AdminUserCreateSerializer(serializers.Serializer):
    """Yangi foydalanuvchi yaratish — mass assignment himoyasi bor"""
    phone_number = serializers.CharField(required=True, max_length=20)
    first_name = serializers.CharField(required=True, max_length=64)
    last_name = serializers.CharField(required=True, max_length=64)
    user_type = serializers.ChoiceField(
        choices=[
            'super_admin', 'admin', 'doctor', 'doctor_assistant',
            'patient', 'teacher', 'student'
        ],
        required=True
    )
    middle_name = serializers.CharField(required=False, allow_blank=True, max_length=64)
    email = serializers.EmailField(required=False, allow_null=True)
    language = serializers.CharField(required=False, max_length=5, default='en')
    role_ids = serializers.ListField(child=serializers.IntegerField(), required=False, default=list)
    password = serializers.CharField(required=False, allow_blank=True, write_only=True)
    # MUHIM: is_staff, is_superuser, is_active — yo'q (mass assignment himoyasi)

    def validate_phone_number(self, value):
        if User.objects.filter(phone_number=value).exists():
            raise serializers.ValidationError("Bu telefon raqam allaqachon ro'yxatdan o'tgan")
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Bu email allaqachon ro'yxatdan o'tgan")
        return value


class AdminUserUpdateSerializer(serializers.Serializer):
    """Foydalanuvchini tahrirlash — mass assignment himoyasi bor"""
    first_name = serializers.CharField(required=False, max_length=64)
    last_name = serializers.CharField(required=False, max_length=64)
    middle_name = serializers.CharField(required=False, allow_blank=True, max_length=64)
    language = serializers.CharField(required=False, max_length=5)
    user_type = serializers.ChoiceField(
        choices=[
            'super_admin', 'admin', 'doctor', 'doctor_assistant',
            'patient', 'teacher', 'student'
        ],
        required=False
    )
    is_active = serializers.BooleanField(required=False)
    # MUHIM: is_staff, is_superuser — yo'q (mass assignment himoyasi)


class UserRoleUpdateSerializer(serializers.Serializer):
    role_ids = serializers.ListField(child=serializers.IntegerField(), required=True)
    action = serializers.ChoiceField(choices=['add', 'remove', 'set'], required=True)


class UserPermissionUpdateSerializer(serializers.Serializer):
    permission_id = serializers.IntegerField(required=True)
    action = serializers.ChoiceField(choices=['add', 'remove'], required=True)
