from rest_framework import serializers

class AttendanceSerializer(serializers.Serializer):
    """Serializer for Attendance"""
    id = serializers.IntegerField(read_only=True)
    status = serializers.CharField(read_only=True)
    note = serializers.CharField(read_only=True)
    student_name = serializers.SerializerMethodField()
    lesson_date = serializers.SerializerMethodField()
    group_name = serializers.SerializerMethodField()

    def get_student_name(self, obj):
        return obj.student.user.get_full_name() if obj.student and obj.student.user else ""

    def get_lesson_date(self, obj):
        return obj.lesson.date if obj.lesson else None

    def get_group_name(self, obj):
        return obj.lesson.schedule.group.name if obj.lesson and obj.lesson.schedule and obj.lesson.schedule.group else ""

class AttendanceItemSerializer(serializers.Serializer):
    student_id = serializers.IntegerField(required=True)
    status = serializers.ChoiceField(choices=['present', 'absent', 'late'], required=True)
    note = serializers.CharField(required=False, allow_blank=True)

class AttendanceBulkSerializer(serializers.Serializer):
    """Serializer for bulk updating/creating Attendance"""
    lesson_id = serializers.IntegerField(required=True)
    attendances = serializers.ListField(child=AttendanceItemSerializer(), required=True)

    def validate_lesson_id(self, value):
        from apps.education.schedules.models.lesson import Lesson
        if not Lesson.objects.filter(id=value).exists():
            raise serializers.ValidationError("Dars topilmadi")
        return value

    def validate(self, data):
        lesson_id = data.get('lesson_id')
        attendances = data.get('attendances')

        from apps.education.schedules.models.lesson import Lesson
        from apps.education.groups.models.group_student import GroupStudent
        
        lesson = Lesson.objects.filter(id=lesson_id).select_related('schedule__group').first()
        if not lesson:
            return data

        group = lesson.schedule.group
        student_ids = [item['student_id'] for item in attendances]
        
        # Check if all students belong to the group
        valid_students = GroupStudent.objects.filter(group=group, student_id__in=student_ids, is_active=True).values_list('student_id', flat=True)
        invalid_students = set(student_ids) - set(valid_students)
        
        if invalid_students:
            raise serializers.ValidationError(f"Quyidagi o'quvchilar guruhga tegishli emas yoki faol emas: {invalid_students}")

        return data

class AttendanceUpdateSerializer(serializers.Serializer):
    """Serializer for updating single Attendance"""
    status = serializers.ChoiceField(choices=['present', 'absent', 'late'], required=False)
    note = serializers.CharField(required=False, allow_blank=True)
