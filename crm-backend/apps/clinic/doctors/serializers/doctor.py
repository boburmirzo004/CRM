from rest_framework import serializers

class SpecializationSerializer(serializers.Serializer):
    """Serializer for Specialization"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    code = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True)
    icon = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)

class DoctorListSerializer(serializers.Serializer):
    """Lightweight serializer for Doctor list"""
    id = serializers.IntegerField(read_only=True)
    full_name = serializers.SerializerMethodField()
    phone_number = serializers.SerializerMethodField()
    specialization = serializers.CharField(source='specialization.name', read_only=True)
    consultation_fee = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    is_available = serializers.BooleanField(read_only=True)
    experience_years = serializers.IntegerField(read_only=True)
    room_number = serializers.CharField(read_only=True)

    def get_full_name(self, obj):
        return obj.user.get_full_name() if obj.user else ""

    def get_phone_number(self, obj):
        return obj.user.phone_number if obj.user else ""

class DoctorDetailSerializer(DoctorListSerializer):
    """Detailed serializer for Doctor"""
    bio = serializers.CharField(read_only=True)
    license_number = serializers.CharField(read_only=True)
    photo = serializers.FileField(read_only=True)
    schedules = serializers.SerializerMethodField()
    ratings_count = serializers.IntegerField(read_only=True)
    average_rating = serializers.DecimalField(max_digits=3, decimal_places=2, read_only=True)
    
    def get_schedules(self, obj):
        from apps.clinic.doctors.serializers.schedule import WorkScheduleSerializer
        return WorkScheduleSerializer(obj.schedules.all(), many=True).data

class DoctorCreateSerializer(serializers.Serializer):
    """Serializer for creating Doctor"""
    user_id = serializers.IntegerField(required=True)
    specialization_id = serializers.IntegerField(required=True)
    experience_years = serializers.IntegerField(required=True)
    license_number = serializers.CharField(required=True)
    bio = serializers.CharField(required=True)
    consultation_fee = serializers.DecimalField(max_digits=10, decimal_places=2, required=True)
    room_number = serializers.CharField(required=True)

    def validate_user_id(self, value):
        from apps.core.users.models.users import User
        from apps.clinic.doctors.models.doctor import Doctor
        if not User.objects.filter(id=value).exists():
            raise serializers.ValidationError("User topilmadi")
        if Doctor.objects.filter(user_id=value).exists():
            raise serializers.ValidationError("Bu foydalanuvchi allaqachon shifokor")
        return value

class DoctorUpdateSerializer(serializers.Serializer):
    """Serializer for updating Doctor"""
    experience_years = serializers.IntegerField(required=False)
    bio = serializers.CharField(required=False, allow_blank=True)
    consultation_fee = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    room_number = serializers.CharField(required=False, allow_blank=True)
    is_available = serializers.BooleanField(required=False)
