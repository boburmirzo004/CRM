from rest_framework import serializers

class NoteSerializer(serializers.Serializer):
    """Serializer for Note (Baho)"""
    id = serializers.IntegerField(read_only=True)
    note_type = serializers.CharField(read_only=True)
    grade = serializers.DecimalField(max_digits=5, decimal_places=2, read_only=True)
    max_grade = serializers.DecimalField(max_digits=5, decimal_places=2, read_only=True)
    comment = serializers.CharField(read_only=True)
    student_name = serializers.SerializerMethodField()
    lesson_date = serializers.SerializerMethodField()
    group_name = serializers.SerializerMethodField()
    teacher_name = serializers.SerializerMethodField()
    percentage = serializers.SerializerMethodField()

    def get_student_name(self, obj):
        return obj.student.user.get_full_name() if obj.student and obj.student.user else ""

    def get_lesson_date(self, obj):
        return obj.lesson.date if obj.lesson else None

    def get_group_name(self, obj):
        return obj.lesson.schedule.group.name if obj.lesson and obj.lesson.schedule and obj.lesson.schedule.group else ""

    def get_teacher_name(self, obj):
        if obj.lesson and obj.lesson.schedule and obj.lesson.schedule.group and obj.lesson.schedule.group.teacher:
            return obj.lesson.schedule.group.teacher.user.get_full_name()
        return ""

    def get_percentage(self, obj):
        if obj.max_grade and obj.max_grade > 0:
            return round((obj.grade / obj.max_grade) * 100, 2)
        return 0

class NoteCreateSerializer(serializers.Serializer):
    """Serializer for creating Note"""
    lesson_id = serializers.IntegerField(required=True)
    student_id = serializers.IntegerField(required=True)
    note_type = serializers.ChoiceField(choices=['homework', 'classwork', 'exam', 'other'], required=True)
    grade = serializers.DecimalField(max_digits=5, decimal_places=2, required=True)
    max_grade = serializers.DecimalField(max_digits=5, decimal_places=2, required=True)
    comment = serializers.CharField(required=False, allow_blank=True)

    def validate(self, data):
        grade = data.get('grade')
        max_grade = data.get('max_grade')
        
        if grade > max_grade:
            raise serializers.ValidationError("Baho maksimal bahodan oshib ketishi mumkin emas")

        lesson_id = data.get('lesson_id')
        student_id = data.get('student_id')

        from apps.education.schedules.models.lesson import Lesson
        from apps.education.groups.models.group_student import GroupStudent
        
        lesson = Lesson.objects.filter(id=lesson_id).select_related('schedule__group').first()
        if not lesson:
            raise serializers.ValidationError("Dars topilmadi")

        group = lesson.schedule.group
        if not GroupStudent.objects.filter(group=group, student_id=student_id, is_active=True).exists():
            raise serializers.ValidationError("O'quvchi guruhga tegishli emas yoki faol emas")

        return data

class NoteItemSerializer(serializers.Serializer):
    student_id = serializers.IntegerField(required=True)
    note_type = serializers.ChoiceField(choices=['homework', 'classwork', 'exam', 'other'], required=True)
    grade = serializers.DecimalField(max_digits=5, decimal_places=2, required=True)
    max_grade = serializers.DecimalField(max_digits=5, decimal_places=2, required=True)
    comment = serializers.CharField(required=False, allow_blank=True)

class NoteBulkSerializer(serializers.Serializer):
    """Serializer for bulk creating Notes"""
    lesson_id = serializers.IntegerField(required=True)
    notes = serializers.ListField(child=NoteItemSerializer(), required=True)

    def validate_lesson_id(self, value):
        from apps.education.schedules.models.lesson import Lesson
        if not Lesson.objects.filter(id=value).exists():
            raise serializers.ValidationError("Dars topilmadi")
        return value

class NoteUpdateSerializer(serializers.Serializer):
    """Serializer for updating Note"""
    grade = serializers.DecimalField(max_digits=5, decimal_places=2, required=False)
    max_grade = serializers.DecimalField(max_digits=5, decimal_places=2, required=False)
    comment = serializers.CharField(required=False, allow_blank=True)
