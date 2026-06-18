from rest_framework import serializers


class EduDashboardSerializer(serializers.Serializer):
    """Ta'lim dashboard statistikasi"""
    total_students = serializers.IntegerField()
    active_groups = serializers.IntegerField()
    avg_attendance_rate = serializers.FloatField()
    monthly_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)
    top_students = serializers.ListField(child=serializers.DictField())
    upcoming_lessons = serializers.ListField(child=serializers.DictField())


class EduAttendanceStatsSerializer(serializers.Serializer):
    """Ta'lim davomat statistikasi"""
    total_lessons = serializers.IntegerField()
    avg_attendance_rate = serializers.FloatField()
    group_breakdown = serializers.ListField(child=serializers.DictField())


class EduPaymentStatsSerializer(serializers.Serializer):
    """Ta'lim to'lovlar statistikasi"""
    total_expected = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_paid = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_overdue = serializers.DecimalField(max_digits=12, decimal_places=2)
    overdue_count = serializers.IntegerField()
    paid_count = serializers.IntegerField()
