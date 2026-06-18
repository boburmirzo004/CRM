from rest_framework import serializers


class ClinicDashboardSerializer(serializers.Serializer):
    """Klinika dashboard statistikasi"""
    total_patients = serializers.IntegerField()
    today_appointments = serializers.IntegerField()
    active_treatments = serializers.IntegerField()
    monthly_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)
    recent_patients = serializers.ListField(child=serializers.DictField())
    upcoming_appointments = serializers.ListField(child=serializers.DictField())


class ClinicRevenueSerializer(serializers.Serializer):
    """Klinika daromad hisoboti"""
    period = serializers.CharField()
    total_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)
    paid_count = serializers.IntegerField()
    unpaid_count = serializers.IntegerField()
    daily_breakdown = serializers.ListField(child=serializers.DictField())


class DoctorStatsSerializer(serializers.Serializer):
    """Shifokor samaradorligi"""
    doctor_id = serializers.UUIDField()
    doctor_name = serializers.CharField()
    total_appointments = serializers.IntegerField()
    completed_appointments = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)
