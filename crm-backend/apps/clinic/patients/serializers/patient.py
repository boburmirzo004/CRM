from rest_framework import serializers

class PatientListSerializer(serializers.Serializer):
    """Lightweight serializer for Patient list"""
    id = serializers.IntegerField(read_only=True)
    full_name = serializers.CharField(read_only=True)
    phone = serializers.CharField(read_only=True)
    gender = serializers.CharField(read_only=True)
    blood_type = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    birth_date = serializers.DateField(read_only=True)
    insurance_number = serializers.CharField(read_only=True)

class PatientDetailSerializer(PatientListSerializer):
    """Detailed serializer for Patient"""
    address = serializers.CharField(read_only=True)
    emergency_contact_name = serializers.CharField(read_only=True)
    emergency_contact_phone = serializers.CharField(read_only=True)
    photo = serializers.FileField(read_only=True)
    allergies = serializers.SerializerMethodField()
    medical_history = serializers.SerializerMethodField()

    def get_allergies(self, obj):
        from apps.clinic.patients.serializers.allergy import AllergySerializer
        return AllergySerializer(obj.allergies.all(), many=True).data

    def get_medical_history(self, obj):
        from apps.clinic.patients.models.medical_history import MedicalHistory
        from apps.clinic.patients.serializers.history import MedicalHistorySerializer
        history = MedicalHistory.objects.filter(patient=obj).order_by('-date')[:5]
        return MedicalHistorySerializer(history, many=True).data

class PatientCreateSerializer(serializers.Serializer):
    """Serializer for creating Patient"""
    full_name = serializers.CharField(required=True)
    phone = serializers.CharField(required=True)
    gender = serializers.CharField(required=True)
    blood_type = serializers.CharField(required=False, default='unknown')
    birth_date = serializers.DateField(required=False, allow_null=True)
    address = serializers.CharField(required=False, allow_blank=True)
    emergency_contact_name = serializers.CharField(required=False, allow_blank=True)
    emergency_contact_phone = serializers.CharField(required=False, allow_blank=True)
    insurance_number = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    user_id = serializers.IntegerField(required=False, allow_null=True)

    def validate_phone(self, value):
        from apps.clinic.patients.models.patient import Patient
        if Patient.objects.filter(phone=value).exists():
            raise serializers.ValidationError("Bu telefon raqamiga ega bemor allaqachon mavjud")
        return value

class PatientUpdateSerializer(serializers.Serializer):
    """Serializer for updating Patient"""
    full_name = serializers.CharField(required=False)
    phone = serializers.CharField(required=False)
    gender = serializers.CharField(required=False)
    blood_type = serializers.CharField(required=False)
    birth_date = serializers.DateField(required=False, allow_null=True)
    address = serializers.CharField(required=False, allow_blank=True)
    emergency_contact_name = serializers.CharField(required=False, allow_blank=True)
    emergency_contact_phone = serializers.CharField(required=False, allow_blank=True)
    insurance_number = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    user_id = serializers.IntegerField(required=False, allow_null=True)