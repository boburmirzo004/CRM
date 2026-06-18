from rest_framework import serializers

from apps.education.payments.models import EduPayment


class EduPaymentListSerializer(serializers.ModelSerializer):
    """Lightweight serializer — to'lovlar ro'yxati uchun"""
    student_name = serializers.SerializerMethodField()
    student_id = serializers.IntegerField(source='student.id', read_only=True)
    group_name = serializers.CharField(source='group.name', read_only=True)
    group_id = serializers.IntegerField(source='group.id', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    provider_display = serializers.CharField(source='get_provider_display', read_only=True)
    month_display = serializers.SerializerMethodField()

    class Meta:
        model = EduPayment
        fields = [
            'id', 'student_id', 'student_name', 'group_id', 'group_name',
            'month', 'month_display', 'amount', 'status', 'status_display',
            'provider', 'provider_display', 'is_overdue', 'paid_at', 'created_at',
        ]

    def get_student_name(self, obj):
        if obj.student and obj.student.user:
            return obj.student.user.get_full_name()
        return ''

    def get_month_display(self, obj):
        if obj.month:
            return obj.month.strftime('%B %Y')
        return ''


class EduPaymentDetailSerializer(EduPaymentListSerializer):
    """To'liq serializer — to'lov detali uchun"""
    description = serializers.CharField(read_only=True)
    transaction_id = serializers.CharField(read_only=True)
    meta = serializers.JSONField(read_only=True)
    is_paid = serializers.BooleanField(read_only=True)

    class Meta(EduPaymentListSerializer.Meta):
        fields = EduPaymentListSerializer.Meta.fields + [
            'description', 'transaction_id', 'meta', 'is_paid', 'updated_at',
        ]


class EduPaymentCreateSerializer(serializers.Serializer):
    """To'lov yaratish uchun serializer"""
    student_id = serializers.IntegerField(required=True)
    group_id = serializers.IntegerField(required=True)
    month = serializers.DateField(required=True)
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, required=True)
    provider = serializers.ChoiceField(
        choices=['payme', 'click', 'uzcard', 'cash', 'manual', 'transfer'],
        required=True
    )
    description = serializers.CharField(required=False, allow_blank=True)

    def validate_student_id(self, value):
        from apps.education.students.models.student import Student
        if not Student.objects.filter(id=value).exists():
            raise serializers.ValidationError("O'quvchi topilmadi")
        return value

    def validate_group_id(self, value):
        from apps.education.groups.models.group import Group
        if not Group.objects.filter(id=value).exists():
            raise serializers.ValidationError("Guruh topilmadi")
        return value

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Summa 0 dan katta bo'lishi shart")
        return value

    def validate_month(self, value):
        # Doim oyning 1-kuniga normallashtirish
        return value.replace(day=1)

    def validate(self, attrs):
        student_id = attrs.get('student_id')
        group_id = attrs.get('group_id')
        month = attrs.get('month')

        if student_id and group_id and month:
            if EduPayment.objects.filter(
                student_id=student_id,
                group_id=group_id,
                month=month
            ).exists():
                raise serializers.ValidationError(
                    "Bu o'quvchi uchun ushbu guruh va oyda to'lov allaqachon mavjud"
                )
        return attrs


class EduPaymentUpdateSerializer(serializers.Serializer):
    """To'lov ma'lumotlarini yangilash uchun"""
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, required=False)
    provider = serializers.ChoiceField(
        choices=['payme', 'click', 'uzcard', 'cash', 'manual', 'transfer'],
        required=False
    )
    description = serializers.CharField(required=False, allow_blank=True)

    def validate_amount(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError("Summa 0 dan katta bo'lishi shart")
        return value


class EduPaymentStatusUpdateSerializer(serializers.Serializer):
    """To'lov holatini yangilash uchun"""
    status = serializers.ChoiceField(
        choices=['pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded'],
        required=True
    )
    transaction_id = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)


class EduStudentPaymentSummarySerializer(serializers.Serializer):
    """Talabaning to'lov xulosasi"""
    student_id = serializers.IntegerField()
    student_name = serializers.CharField()
    total_amount = serializers.DecimalField(max_digits=15, decimal_places=2)
    paid_amount = serializers.DecimalField(max_digits=15, decimal_places=2)
    pending_amount = serializers.DecimalField(max_digits=15, decimal_places=2)
    overdue_count = serializers.IntegerField()
    paid_count = serializers.IntegerField()
    pending_count = serializers.IntegerField()


class EduGroupPaymentSummarySerializer(serializers.Serializer):
    """Guruhning to'lov xulosasi"""
    group_id = serializers.IntegerField()
    group_name = serializers.CharField()
    month = serializers.DateField()
    total_students = serializers.IntegerField()
    paid_count = serializers.IntegerField()
    pending_count = serializers.IntegerField()
    overdue_count = serializers.IntegerField()
    total_amount = serializers.DecimalField(max_digits=15, decimal_places=2)
    paid_amount = serializers.DecimalField(max_digits=15, decimal_places=2)
    collection_rate = serializers.FloatField()
