from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.education.teachers.models.teacher import Teacher
from apps.education.teachers.serializers.teacher import (
    TeacherListSerializer, TeacherDetailSerializer, TeacherCreateSerializer, TeacherUpdateSerializer
)
import logging
from django.db.models import Q
from django.db import transaction

logger = logging.getLogger(__name__)

class TeacherListView(APIView):
    """Barcha o'qituvchilar ro'yxati"""
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('teacher.view'):
                return CustomResponse.forbidden()

            teachers = Teacher.objects.select_related('user').prefetch_related('subjects').filter(is_active=True)

            is_active = request.query_params.get('is_active')
            is_head = request.query_params.get('is_head')
            subject_id = request.query_params.get('subject_id')
            search = request.query_params.get('search')

            if is_active is not None:
                is_active = str(is_active).lower() == 'true'
                teachers = teachers.filter(is_active=is_active)
            if is_head is not None:
                is_head = str(is_head).lower() == 'true'
                teachers = teachers.filter(is_head=is_head)
            if subject_id:
                teachers = teachers.filter(subjects__id=subject_id)
            if search:
                teachers = teachers.filter(
                    Q(user__first_name__icontains=search) | 
                    Q(user__last_name__icontains=search) |
                    Q(user__phone_number__icontains=search)
                )

            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(teachers, request)
            serializer = TeacherListSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"TeacherListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class TeacherCreateView(APIView):
    """Yangi o'qituvchi yaratish"""
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('teacher.create'):
                return CustomResponse.forbidden()

            serializer = TeacherCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            subject_ids = data.pop('subject_ids', [])

            with transaction.atomic():
                teacher = Teacher.objects.create(**data)
                if subject_ids:
                    from apps.education.teachers.models.subject import Subject
                    subjects = Subject.objects.filter(id__in=subject_ids)
                    teacher.subjects.set(subjects)

            return CustomResponse.success(data=TeacherDetailSerializer(teacher).data, status_code=201)
        except Exception as e:
            logger.error(f"TeacherCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class TeacherDetailView(APIView):
    """O'qituvchi to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('teacher.view'):
                return CustomResponse.forbidden()

            teacher = Teacher.objects.filter(id=id, is_active=True).first()
            if not teacher:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            return CustomResponse.success(data=TeacherDetailSerializer(teacher).data)
        except Exception as e:
            logger.error(f"TeacherDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class TeacherUpdateView(APIView):
    """O'qituvchini tahrirlash"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('teacher.update'):
                return CustomResponse.forbidden()

            teacher = Teacher.objects.filter(id=id, is_active=True).first()
            if not teacher:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            serializer = TeacherUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            subject_ids = data.pop('subject_ids', None)

            with transaction.atomic():
                for attr, value in data.items():
                    setattr(teacher, attr, value)
                teacher.save()

                if subject_ids is not None:
                    from apps.education.teachers.models.subject import Subject
                    subjects = Subject.objects.filter(id__in=subject_ids)
                    teacher.subjects.set(subjects)

            return CustomResponse.success(data=TeacherDetailSerializer(teacher).data)
        except Exception as e:
            logger.error(f"TeacherUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class TeacherDeleteView(APIView):
    """Soft delete"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('teacher.delete'):
                return CustomResponse.forbidden()

            teacher = Teacher.objects.filter(id=id, is_active=True).first()
            if not teacher:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            teacher.is_deleted = True
            teacher.save()
            return CustomResponse.success(data={"message": "O'qituvchi o'chirildi"})
        except Exception as e:
            logger.error(f"TeacherDeleteView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
