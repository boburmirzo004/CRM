from rest_framework import serializers

class ScheduleSerializer(serializers.Serializer):
    """Serializer for Schedule"""
    id = serializers.IntegerField(read_only=True)
    day = serializers.IntegerField(read_only=True)
    day_name = serializers.SerializerMethodField()
    start_time = serializers.TimeField(read_only=True)
    end_time = serializers.TimeField(read_only=True)
    room = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    group_name = serializers.SerializerMethodField()

    def get_day_name(self, obj):
        days = {
            1: "Dushanba", 2: "Seshanba", 3: "Chorshanba",
            4: "Payshanba", 5: "Juma", 6: "Shanba", 7: "Yakshanba"
        }
        return days.get(obj.day, "")

    def get_group_name(self, obj):
        return obj.group.name if obj.group else ""

class ScheduleCreateSerializer(serializers.Serializer):
    """Serializer for creating Schedule"""
    day = serializers.IntegerField(required=True)
    start_time = serializers.TimeField(required=True)
    end_time = serializers.TimeField(required=True)
    room = serializers.CharField(required=False, allow_blank=True)
    is_active = serializers.BooleanField(required=False, default=True)

class LessonListSerializer(serializers.Serializer):
    """Lightweight serializer for Lesson list"""
    id = serializers.IntegerField(read_only=True)
    date = serializers.DateField(read_only=True)
    topic = serializers.CharField(read_only=True)
    is_done = serializers.BooleanField(read_only=True)
    group_name = serializers.SerializerMethodField()
    teacher_name = serializers.SerializerMethodField()

    def get_group_name(self, obj):
        return obj.schedule.group.name if obj.schedule and obj.schedule.group else ""

    def get_teacher_name(self, obj):
        return obj.schedule.group.teacher.user.get_full_name() if obj.schedule and obj.schedule.group and obj.schedule.group.teacher and obj.schedule.group.teacher.user else ""

class LessonDetailSerializer(LessonListSerializer):
    """Detailed serializer for Lesson"""
    homework = serializers.CharField(read_only=True)
    notes = serializers.CharField(read_only=True)
    attendance_count = serializers.SerializerMethodField()
    absent_count = serializers.SerializerMethodField()

    def get_attendance_count(self, obj):
        from apps.education.attendance.models.attendance import Attendance
        return Attendance.objects.filter(lesson=obj, status='present').count()

    def get_absent_count(self, obj):
        from apps.education.attendance.models.attendance import Attendance
        return Attendance.objects.filter(lesson=obj, status='absent').count()

class LessonCreateSerializer(serializers.Serializer):
    """Serializer for creating Lesson"""
    schedule_id = serializers.IntegerField(required=True)
    date = serializers.DateField(required=True)
    topic = serializers.CharField(required=True)
    homework = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate_schedule_id(self, value):
        from apps.education.schedules.models.schedule import Schedule
        if not Schedule.objects.filter(id=value).exists():
            raise serializers.ValidationError("Jadval topilmadi")
        return value

class LessonUpdateSerializer(serializers.Serializer):
    """Serializer for updating Lesson"""
    topic = serializers.CharField(required=False)
    homework = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    is_done = serializers.BooleanField(required=False)
