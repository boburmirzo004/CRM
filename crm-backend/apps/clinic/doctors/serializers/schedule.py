from rest_framework import serializers

class WorkScheduleSerializer(serializers.Serializer):
    """Serializer for WorkSchedule"""
    id = serializers.IntegerField(read_only=True)
    day = serializers.CharField(read_only=True)
    start_time = serializers.TimeField(read_only=True)
    end_time = serializers.TimeField(read_only=True)
    slot_duration = serializers.IntegerField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
