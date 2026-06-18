from rest_framework import serializers

class MedicalHistorySerializer(serializers.Serializer):
    """Serializer for MedicalHistory"""
    id = serializers.IntegerField(read_only=True)
    diagnosis = serializers.CharField(read_only=True)
    icd_code = serializers.CharField(read_only=True)
    treatment = serializers.CharField(read_only=True)
    date = serializers.DateField(read_only=True)
    notes = serializers.CharField(read_only=True)
    doctor_name = serializers.SerializerMethodField()

    def get_doctor_name(self, obj):
        return obj.doctor.user.get_full_name() if obj.doctor and obj.doctor.user else ""

class MedicalHistoryCreateSerializer(serializers.Serializer):
    """Serializer for creating MedicalHistory"""
    diagnosis = serializers.CharField(required=True)
    icd_code = serializers.CharField(required=False, allow_blank=True)
    treatment = serializers.CharField(required=True)
    date = serializers.DateField(required=True)
    notes = serializers.CharField(required=False, allow_blank=True)
