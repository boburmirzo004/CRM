from rest_framework import serializers
from .parent import ParentSerializer

class StudentListSerializer(serializers.Serializer):
    """Lightweight serializer for Student list"""
    id = serializers.IntegerField(read_only=True)
    full_name = serializers.SerializerMethodField()
    phone_number = serializers.SerializerMethodField()
    birth_date = serializers.DateField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    active_groups_count = serializers.SerializerMethodField()

    def get_full_name(self, obj):
        return obj.user.get_full_name() if obj.user else ""

    def get_phone_number(self, obj):
        return obj.user.phone_number if obj.user else ""

    def get_active_groups_count(self, obj):
        from apps.education.groups.models.group_student import GroupStudent
        return GroupStudent.objects.filter(student=obj, is_active=True).count()

class StudentDetailSerializer(StudentListSerializer):
    """Detailed serializer for Student"""
    address = serializers.CharField(read_only=True)
    photo = serializers.FileField(read_only=True)
    parents = ParentSerializer(many=True, read_only=True)
    active_groups = serializers.SerializerMethodField()

    def get_active_groups(self, obj):
        from apps.education.groups.models.group_student import GroupStudent
        active_memberships = GroupStudent.objects.filter(student=obj, is_active=True).select_related('group')
        return [membership.group.name for membership in active_memberships if membership.group]

class StudentCreateSerializer(serializers.Serializer):
    """Serializer for creating Student"""
    user_id = serializers.IntegerField(required=True)
    birth_date = serializers.DateField(required=True)
    phone = serializers.CharField(required=True)
    address = serializers.CharField(required=False, allow_blank=True)

    def validate_user_id(self, value):
        from apps.core.users.models.users import User
        from apps.education.students.models.student import Student
        if not User.objects.filter(id=value).exists():
            raise serializers.ValidationError("Foydalanuvchi topilmadi")
        if Student.objects.filter(user_id=value).exists():
            raise serializers.ValidationError("Bu foydalanuvchi allaqachon o'quvchi")
        return value

class StudentUpdateSerializer(serializers.Serializer):
    """Serializer for updating Student"""
    birth_date = serializers.DateField(required=False)
    phone = serializers.CharField(required=False)
    address = serializers.CharField(required=False, allow_blank=True)
    is_active = serializers.BooleanField(required=False)
