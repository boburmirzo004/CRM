from rest_framework import serializers

class PrescriptionItemSerializer(serializers.Serializer):
    """Serializer for PrescriptionItem"""
    id = serializers.IntegerField(read_only=True)
    medicine_name = serializers.CharField(source='medicine.name', read_only=True)
    dosage = serializers.CharField(read_only=True)
    duration = serializers.CharField(read_only=True)
    quantity = serializers.IntegerField(read_only=True)
    notes = serializers.CharField(read_only=True)

class PrescriptionListSerializer(serializers.Serializer):
    """Lightweight serializer for Prescription list"""
    id = serializers.IntegerField(read_only=True)
    diagnosis = serializers.CharField(read_only=True)
    issued_at = serializers.DateTimeField(read_only=True)
    valid_until = serializers.DateTimeField(read_only=True)
    doctor_name = serializers.SerializerMethodField()
    patient_name = serializers.SerializerMethodField()

    def get_doctor_name(self, obj):
        return obj.doctor.user.get_full_name() if obj.doctor and obj.doctor.user else ""

    def get_patient_name(self, obj):
        return obj.patient.full_name if obj.patient else ""

class PrescriptionDetailSerializer(PrescriptionListSerializer):
    """Detailed serializer for Prescription"""
    notes = serializers.CharField(read_only=True)
    appointment_id = serializers.IntegerField(source='appointment.id', read_only=True)
    items = serializers.SerializerMethodField()

    def get_items(self, obj):
        from apps.clinic.prescriptions.models.prescription_item import PrescriptionItem
        items = PrescriptionItem.objects.filter(prescription=obj)
        return PrescriptionItemSerializer(items, many=True).data

class PrescriptionItemCreateSerializer(serializers.Serializer):
    """Serializer for creating PrescriptionItem"""
    medicine_id = serializers.IntegerField(required=True)
    dosage = serializers.CharField(required=True)
    duration = serializers.CharField(required=True)
    quantity = serializers.IntegerField(required=True)
    notes = serializers.CharField(required=False, allow_blank=True)

class PrescriptionCreateSerializer(serializers.Serializer):
    """Serializer for creating Prescription"""
    appointment_id = serializers.IntegerField(required=True)
    patient_id = serializers.IntegerField(required=True)
    diagnosis = serializers.CharField(required=True)
    issued_at = serializers.DateTimeField(required=True)
    valid_until = serializers.DateTimeField(required=False, allow_null=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    items = PrescriptionItemCreateSerializer(many=True, required=True)

    def validate_appointment_id(self, value):
        from apps.clinic.appointments.models.appointment import Appointment
        from apps.clinic.prescriptions.models.prescription import Prescription
        if not Appointment.objects.filter(id=value).exists():
            raise serializers.ValidationError("Qabul topilmadi")
        if Prescription.objects.filter(appointment_id=value).exists():
            raise serializers.ValidationError("Bu qabul uchun allaqachon retsept yozilgan")
        return value
