from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.education.students.models.student import Student
from apps.education.students.serializers.student import (
    StudentListSerializer, StudentDetailSerializer, StudentCreateSerializer, StudentUpdateSerializer
)
import logging
from django.db.models import Q

logger = logging.getLogger(__name__)

class StudentListView(APIView):
    """Barcha o'quvchilar ro'yxati"""
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('student.view'):
                return CustomResponse.forbidden()

            students = Student.objects.select_related('user').filter(is_active=True)

            is_active = request.query_params.get('is_active')
            group_id = request.query_params.get('group_id')
            search = request.query_params.get('search')

            if is_active is not None:
                is_active = str(is_active).lower() == 'true'
                students = students.filter(is_active=is_active)
            if group_id:
                from apps.education.groups.models.group_student import GroupStudent
                student_ids = GroupStudent.objects.filter(group_id=group_id, is_active=True).values_list('student_id', flat=True)
                students = students.filter(id__in=student_ids)
            if search:
                students = students.filter(
                    Q(user__first_name__icontains=search) | 
                    Q(user__last_name__icontains=search) |
                    Q(phone__icontains=search) |
                    Q(user__phone_number__icontains=search)
                )

            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(students, request)
            serializer = StudentListSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"StudentListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentCreateView(APIView):
    """Yangi o'quvchi yaratish"""
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('student.create'):
                return CustomResponse.forbidden()

            serializer = StudentCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            student = Student.objects.create(**serializer.validated_data)
            return CustomResponse.success(data=StudentDetailSerializer(student).data, status_code=201)
        except Exception as e:
            logger.error(f"StudentCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentDetailView(APIView):
    """O'quvchi to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('student.view'):
                return CustomResponse.forbidden()

            student = Student.objects.filter(id=id, is_active=True).first()
            if not student:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            return CustomResponse.success(data=StudentDetailSerializer(student).data)
        except Exception as e:
            logger.error(f"StudentDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentUpdateView(APIView):
    """O'quvchini tahrirlash"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('student.update'):
                return CustomResponse.forbidden()

            student = Student.objects.filter(id=id, is_active=True).first()
            if not student:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            serializer = StudentUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            for attr, value in serializer.validated_data.items():
                setattr(student, attr, value)
            student.save()

            return CustomResponse.success(data=StudentDetailSerializer(student).data)
        except Exception as e:
            logger.error(f"StudentUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentDeleteView(APIView):
    """Soft delete"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('student.delete'):
                return CustomResponse.forbidden()

            student = Student.objects.filter(id=id, is_active=True).first()
            if not student:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            student.is_deleted = True
            student.save()
            return CustomResponse.success(data={"message": "O'quvchi o'chirildi"})
        except Exception as e:
            logger.error(f"StudentDeleteView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentGroupsView(APIView):
    """O'quvchi guruhlari"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('student.view'):
                return CustomResponse.forbidden()

            student = Student.objects.filter(id=id, is_active=True).first()
            if not student:
                return CustomResponse.not_found()

            from apps.education.groups.models.group_student import GroupStudent
            from apps.education.groups.serializers.group import GroupListSerializer
            
            memberships = GroupStudent.objects.filter(student=student, is_active=True).select_related('group')
            groups = [m.group for m in memberships if m.group]
            
            return CustomResponse.success(data=GroupListSerializer(groups, many=True).data)
        except Exception as e:
            logger.error(f"StudentGroupsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
