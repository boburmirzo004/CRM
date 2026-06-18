from rest_framework import serializers


PROVIDER_CHOICES = ['payme', 'click', 'uzcard', 'cash', 'manual', 'transfer']
STATUS_CHOICES = ['paid', 'cancelled', 'refunded', 'pending', 'processing', 'failed']


class PaymentListSerializer(serializers.Serializer):
    """Yengil ko'rsatish — ro'yxat uchun (ham ClinicPayment, ham EduPayment)"""
    id = serializers.IntegerField(read_only=True)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, read_only=True)
    status = serializers.CharField(read_only=True)
    provider = serializers.CharField(read_only=True)
    paid_at = serializers.DateTimeField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)
    payment_type = serializers.SerializerMethodField()
    payer_name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()

    def get_payment_type(self, obj):
        from apps.core.payments.models import ClinicPayment
        return 'clinic' if isinstance(obj, ClinicPayment) else 'education'

    def get_payer_name(self, obj):
        from apps.core.payments.models import ClinicPayment
        if isinstance(obj, ClinicPayment):
            try:
                return obj.appointment.patient.full_name
            except Exception:
                return ""
        else:
            try:
                return obj.student.user.get_full_name()
            except Exception:
                return ""

    def get_description(self, obj):
        from apps.core.payments.models import ClinicPayment
        if isinstance(obj, ClinicPayment):
            try:
                appt = obj.appointment
                doctor_name = appt.doctor.user.get_full_name()
                return f"Dr. {doctor_name} - {appt.scheduled_at.strftime('%d.%m.%Y %H:%M')}"
            except Exception:
                return ""
        else:
            try:
                return f"{obj.group.name} - {obj.month.strftime('%Y-%m')}"
            except Exception:
                return ""


class PaymentDetailSerializer(PaymentListSerializer):
    """To'liq ma'lumot — detail uchun"""
    transaction_id = serializers.CharField(read_only=True)
    meta = serializers.DictField(read_only=True)
    related_info = serializers.SerializerMethodField()

    def get_related_info(self, obj):
        from apps.core.payments.models import ClinicPayment
        if isinstance(obj, ClinicPayment):
            try:
                appt = obj.appointment
                return {
                    "appointment_id": appt.id,
                    "doctor": appt.doctor.user.get_full_name(),
                    "patient": appt.patient.full_name,
                    "scheduled_at": appt.scheduled_at.isoformat(),
                }
            except Exception:
                return {}
        else:
            try:
                return {
                    "student_id": obj.student.id,
                    "group_id": obj.group.id,
                    "group_name": obj.group.name,
                    "month": obj.month.strftime('%Y-%m'),
                }
            except Exception:
                return {}


class ClinicPaymentCreateSerializer(serializers.Serializer):
    """Klinika to'lovini yaratish"""
    appointment_id = serializers.IntegerField(required=True)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, required=True)
    provider = serializers.ChoiceField(choices=PROVIDER_CHOICES, required=True)

    def validate_appointment_id(self, value):
        from apps.clinic.appointments.models.appointment import Appointment
        if not Appointment.objects.filter(id=value).exists():
            raise serializers.ValidationError("Qabul topilmadi")
        return value

    def validate(self, data):
        from apps.clinic.appointments.models.appointment import Appointment
        from apps.core.payments.models import ClinicPayment
        appt = Appointment.objects.filter(id=data['appointment_id']).first()
        if appt and appt.payment and appt.payment.status == 'paid':
            raise serializers.ValidationError("Bu qabul uchun to'lov allaqachon amalga oshirilgan")
        return data


class EduPaymentCreateSerializer(serializers.Serializer):
    """Ta'lim to'lovini yaratish"""
    student_id = serializers.IntegerField(required=True)
    group_id = serializers.IntegerField(required=True)
    month = serializers.DateField(required=True)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, required=True)
    provider = serializers.ChoiceField(choices=PROVIDER_CHOICES, required=True)

    def validate(self, data):
        from apps.education.groups.models.group_student import GroupStudent
        from apps.education.payments.models import EduPayment

        if not GroupStudent.objects.filter(
            student_id=data['student_id'],
            group_id=data['group_id'],
            is_active=True
        ).exists():
            raise serializers.ValidationError("O'quvchi bu guruhda faol emas")

        # month ni har doim 1-kunga normalize qilish
        month = data['month'].replace(day=1)
        data['month'] = month

        if EduPayment.objects.filter(
            student_id=data['student_id'],
            group_id=data['group_id'],
            month=month,
            status='paid'
        ).exists():
            raise serializers.ValidationError("Bu oy uchun to'lov allaqachon amalga oshirilgan")

        return data


class PaymentStatusUpdateSerializer(serializers.Serializer):
    """To'lov holatini yangilash"""
    status = serializers.ChoiceField(choices=['paid', 'cancelled', 'refunded'], required=True)
    transaction_id = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)


class PaymeCallbackSerializer(serializers.Serializer):
    """Payme webhook/callback uchun"""
    method = serializers.CharField(required=True)
    params = serializers.DictField(required=True)
    id = serializers.IntegerField(required=True)


class ClickCallbackSerializer(serializers.Serializer):
    """Click webhook/callback uchun"""
    click_trans_id = serializers.CharField(required=True)
    service_id = serializers.CharField(required=True)
    merchant_trans_id = serializers.CharField(required=True)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, required=True)
    action = serializers.IntegerField(required=True)   # 0=prepare, 1=complete
    sign_time = serializers.CharField(required=True)
    sign_string = serializers.CharField(required=True)
