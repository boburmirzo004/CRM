from rest_framework import serializers

class AppointmentListSerializer(serializers.Serializer):
    """Lightweight serializer for Appointment list"""
    id = serializers.IntegerField(read_only=True)
    scheduled_at = serializers.DateTimeField(read_only=True)
    duration = serializers.IntegerField(read_only=True)
    status = serializers.CharField(read_only=True)
    appointment_type = serializers.CharField(read_only=True)
    doctor_name = serializers.SerializerMethodField()
    patient_name = serializers.SerializerMethodField()
    reminder_sent = serializers.BooleanField(read_only=True)

    def get_doctor_name(self, obj):
        return obj.doctor.user.get_full_name() if obj.doctor and obj.doctor.user else ""

    def get_patient_name(self, obj):
        return obj.patient.full_name if obj.patient else ""

class AppointmentDetailSerializer(AppointmentListSerializer):
    """Detailed serializer for Appointment"""
    complaint = serializers.CharField(read_only=True)
    notes = serializers.CharField(read_only=True)
    cancel_reason = serializers.CharField(read_only=True)
    doctor = serializers.SerializerMethodField()
    patient = serializers.SerializerMethodField()
    payment_status = serializers.SerializerMethodField()

    def get_doctor(self, obj):
        from apps.clinic.doctors.serializers.doctor import DoctorListSerializer
        return DoctorListSerializer(obj.doctor).data if obj.doctor else None

    def get_patient(self, obj):
        from apps.clinic.patients.serializers.patient import PatientListSerializer
        return PatientListSerializer(obj.patient).data if obj.patient else None

    def get_payment_status(self, obj):
        return obj.payment.status if hasattr(obj, 'payment') and obj.payment else None

class AppointmentCreateSerializer(serializers.Serializer):
    """Serializer for creating Appointment"""
    doctor_id = serializers.IntegerField(required=True)
    patient_id = serializers.IntegerField(required=True)
    scheduled_at = serializers.DateTimeField(required=True)
    appointment_type = serializers.CharField(required=True)
    complaint = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    duration = serializers.IntegerField(required=False, default=30)

    def validate(self, data):
        from django.utils import timezone
        if data.get('scheduled_at') and data['scheduled_at'] < timezone.now():
            raise serializers.ValidationError({"scheduled_at": "Qabul vaqti o'tmishda bo'lishi mumkin emas"})
        return data

class AppointmentUpdateSerializer(serializers.Serializer):
    """Serializer for updating Appointment"""
    scheduled_at = serializers.DateTimeField(required=False)
    complaint = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    duration = serializers.IntegerField(required=False)

class AppointmentCancelSerializer(serializers.Serializer):
    """Serializer for cancelling Appointment"""
    cancel_reason = serializers.CharField(required=True)
