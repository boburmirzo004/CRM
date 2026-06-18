from rest_framework import serializers

class TeacherListSerializer(serializers.Serializer):
    """Lightweight serializer for Teacher list"""
    id = serializers.IntegerField(read_only=True)
    full_name = serializers.SerializerMethodField()
    phone_number = serializers.SerializerMethodField()
    subjects = serializers.SerializerMethodField()
    experience_years = serializers.IntegerField(read_only=True)
    is_head = serializers.BooleanField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)

    def get_full_name(self, obj):
        return obj.user.get_full_name() if obj.user else ""

    def get_phone_number(self, obj):
        return obj.user.phone_number if obj.user else ""

    def get_subjects(self, obj):
        return [s.name for s in obj.subjects.all()]

class TeacherDetailSerializer(TeacherListSerializer):
    """Detailed serializer for Teacher"""
    bio = serializers.CharField(read_only=True)
    salary = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    photo = serializers.FileField(read_only=True)
    groups_count = serializers.SerializerMethodField()

    def get_groups_count(self, obj):
        from apps.education.groups.models.group import Group
        return Group.objects.filter(teacher=obj, status='active').count()

class TeacherCreateSerializer(serializers.Serializer):
    """Serializer for creating Teacher"""
    user_id = serializers.IntegerField(required=True)
    subject_ids = serializers.ListField(child=serializers.IntegerField(), required=True)
    experience_years = serializers.IntegerField(required=True)
    bio = serializers.CharField(required=True)
    salary = serializers.DecimalField(max_digits=10, decimal_places=2, required=True)
    is_head = serializers.BooleanField(required=False, default=False)

    def validate_user_id(self, value):
        from apps.core.users.models.users import User
        from apps.education.teachers.models.teacher import Teacher
        if not User.objects.filter(id=value).exists():
            raise serializers.ValidationError("Foydalanuvchi topilmadi")
        if Teacher.objects.filter(user_id=value).exists():
            raise serializers.ValidationError("Bu foydalanuvchi allaqachon o'qituvchi")
        return value

class TeacherUpdateSerializer(serializers.Serializer):
    """Serializer for updating Teacher"""
    experience_years = serializers.IntegerField(required=False)
    bio = serializers.CharField(required=False, allow_blank=True)
    salary = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    is_head = serializers.BooleanField(required=False)
    is_active = serializers.BooleanField(required=False)
    subject_ids = serializers.ListField(child=serializers.IntegerField(), required=False)
