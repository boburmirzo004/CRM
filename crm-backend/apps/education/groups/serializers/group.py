from rest_framework import serializers

class GroupStudentSerializer(serializers.Serializer):
    """Serializer for GroupStudent"""
    id = serializers.IntegerField(read_only=True)
    student_name = serializers.SerializerMethodField()
    student_phone = serializers.SerializerMethodField()
    joined_at = serializers.DateField(read_only=True)
    left_at = serializers.DateField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)

    def get_student_name(self, obj):
        return obj.student.user.get_full_name() if obj.student and obj.student.user else ""

    def get_student_phone(self, obj):
        return obj.student.user.phone_number if obj.student and obj.student.user else ""

class GroupListSerializer(serializers.Serializer):
    """Lightweight serializer for Group list"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    monthly_fee = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    subject_name = serializers.SerializerMethodField()
    teacher_name = serializers.SerializerMethodField()
    students_count = serializers.SerializerMethodField()
    start_date = serializers.DateField(read_only=True)
    end_date = serializers.DateField(read_only=True)

    def get_subject_name(self, obj):
        return obj.subject.name if obj.subject else ""

    def get_teacher_name(self, obj):
        return obj.teacher.user.get_full_name() if obj.teacher and obj.teacher.user else ""

    def get_students_count(self, obj):
        from apps.education.groups.models.group_student import GroupStudent
        return GroupStudent.objects.filter(group=obj, is_active=True).count()

class GroupDetailSerializer(GroupListSerializer):
    """Detailed serializer for Group"""
    capacity = serializers.IntegerField(read_only=True)
    description = serializers.CharField(read_only=True)
    students = serializers.SerializerMethodField()

    def get_students(self, obj):
        from apps.education.groups.models.group_student import GroupStudent
        students = GroupStudent.objects.filter(group=obj, is_active=True)
        return GroupStudentSerializer(students, many=True).data

class GroupCreateSerializer(serializers.Serializer):
    """Serializer for creating Group"""
    name = serializers.CharField(required=True)
    subject_id = serializers.IntegerField(required=True)
    teacher_id = serializers.IntegerField(required=True)
    capacity = serializers.IntegerField(required=True)
    start_date = serializers.DateField(required=True)
    monthly_fee = serializers.DecimalField(max_digits=10, decimal_places=2, required=True)
    end_date = serializers.DateField(required=False, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True)

    def validate_subject_id(self, value):
        from apps.education.teachers.models.subject import Subject
        if not Subject.objects.filter(id=value).exists():
            raise serializers.ValidationError("Fan topilmadi")
        return value

    def validate_teacher_id(self, value):
        from apps.education.teachers.models.teacher import Teacher
        if not Teacher.objects.filter(id=value).exists():
            raise serializers.ValidationError("O'qituvchi topilmadi")
        return value

class GroupUpdateSerializer(serializers.Serializer):
    """Serializer for updating Group"""
    name = serializers.CharField(required=False)
    capacity = serializers.IntegerField(required=False)
    monthly_fee = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    status = serializers.ChoiceField(choices=['active', 'completed', 'cancelled'], required=False)
    end_date = serializers.DateField(required=False, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True)

class AddStudentSerializer(serializers.Serializer):
    """Serializer for adding student to a group"""
    student_id = serializers.IntegerField(required=True)
    joined_at = serializers.DateField(required=False)
    discount_percent = serializers.IntegerField(required=False, default=0)

    def validate_student_id(self, value):
        from apps.education.students.models.student import Student
        if not Student.objects.filter(id=value).exists():
            raise serializers.ValidationError("O'quvchi topilmadi")
        return value
