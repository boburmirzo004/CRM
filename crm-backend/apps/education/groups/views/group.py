from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.education.groups.models.group import Group
from apps.education.groups.models.group_student import GroupStudent
from apps.education.groups.serializers.group import (
    GroupListSerializer, GroupDetailSerializer, GroupCreateSerializer, 
    GroupUpdateSerializer, AddStudentSerializer, GroupStudentSerializer
)
import logging
from django.utils import timezone

logger = logging.getLogger(__name__)

class GroupListView(APIView):
    """Barcha guruhlar ro'yxati"""
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('group.view'):
                return CustomResponse.forbidden()

            from django.core.cache import cache

            status_param = request.query_params.get('status', 'all')
            teacher_id_param = request.query_params.get('teacher_id', 'all')
            subject_id_param = request.query_params.get('subject_id', 'all')
            page_param = request.query_params.get('page', 1)
            search_param = request.query_params.get('search', '')
            cache_key = f'group_list_{status_param}_{teacher_id_param}_{subject_id_param}_{page_param}_{search_param}'

            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            groups = Group.objects.select_related('subject', 'teacher__user').all()

            status = request.query_params.get('status')
            teacher_id = request.query_params.get('teacher_id')
            subject_id = request.query_params.get('subject_id')
            search = request.query_params.get('search')

            if status:
                groups = groups.filter(status=status)
            if teacher_id:
                groups = groups.filter(teacher_id=teacher_id)
            if subject_id:
                groups = groups.filter(subject_id=subject_id)
            if search:
                groups = groups.filter(name__icontains=search)

            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(groups, request)
            serializer = GroupListSerializer(paginated_data, many=True)
            response_data = paginator.get_paginated_response(serializer.data)
            
            cache.set(cache_key, response_data, timeout=600)
            return CustomResponse.success(data=response_data)
        except Exception as e:
            logger.error(f"GroupListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupCreateView(APIView):
    """Yangi guruh yaratish"""
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('group.create'):
                return CustomResponse.forbidden()

            serializer = GroupCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            group = Group.objects.create(**serializer.validated_data)
            
            from django.core.cache import cache
            cache.delete_pattern('group_list_*')
            
            return CustomResponse.success(data=GroupDetailSerializer(group).data, status_code=201)
        except Exception as e:
            logger.error(f"GroupCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupDetailView(APIView):
    """Guruh to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('group.view'):
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            return CustomResponse.success(data=GroupDetailSerializer(group).data)
        except Exception as e:
            logger.error(f"GroupDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupUpdateView(APIView):
    """Guruhni tahrirlash"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('group.update'):
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            serializer = GroupUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            for attr, value in serializer.validated_data.items():
                setattr(group, attr, value)
            group.save()
            
            from django.core.cache import cache
            cache.delete_pattern('group_list_*')

            return CustomResponse.success(data=GroupDetailSerializer(group).data)
        except Exception as e:
            logger.error(f"GroupUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupDeleteView(APIView):
    """Guruhni o'chirish"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('group.delete'):
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            # Instead of physical delete, maybe mark as cancelled/deleted
            group.status = 'cancelled'
            group.save()
            
            from django.core.cache import cache
            cache.delete_pattern('group_list_*')
            
            return CustomResponse.success(data={"message": "Guruh bekor qilindi"})
        except Exception as e:
            logger.error(f"GroupDeleteView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupAddStudentView(APIView):
    """Guruhga o'quvchi qo'shish"""
    permission_classes = [IsAuthenticated]

    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('group.update'):
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            serializer = AddStudentSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            student_id = serializer.validated_data['student_id']
            if GroupStudent.objects.filter(group=group, student_id=student_id, is_active=True).exists():
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="O'quvchi allaqachon guruhda", status_code=400)

            joined_at = serializer.validated_data.get('joined_at', timezone.now().date())
            discount_percent = serializer.validated_data.get('discount_percent', 0)

            GroupStudent.objects.create(
                group=group,
                student_id=student_id,
                joined_at=joined_at,
                discount_percent=discount_percent,
                is_active=True
            )
            return CustomResponse.success(data={"message": "O'quvchi qo'shildi"})
        except Exception as e:
            logger.error(f"GroupAddStudentView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupRemoveStudentView(APIView):
    """Guruhdan o'quvchini chiqarish"""
    permission_classes = [IsAuthenticated]

    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('group.update'):
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            student_id = request.data.get('student_id')
            if not student_id:
                return CustomResponse.validation_error(errors={"student_id": "Majburiy maydon"})

            membership = GroupStudent.objects.filter(group=group, student_id=student_id, is_active=True).first()
            if not membership:
                return CustomResponse.not_found(message_key="NOT_FOUND", context={"error": "O'quvchi bu guruhda emas"})

            membership.is_active = False
            membership.left_at = timezone.now().date()
            membership.save()

            return CustomResponse.success(data={"message": "O'quvchi guruhdan chiqarildi"})
        except Exception as e:
            logger.error(f"GroupRemoveStudentView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupStudentsView(APIView):
    """Guruh o'quvchilari ro'yxati"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('group.view'):
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            is_active = request.query_params.get('is_active')
            students = GroupStudent.objects.filter(group=group).select_related('student__user')
            
            if is_active is not None:
                is_active = str(is_active).lower() == 'true'
                students = students.filter(is_active=is_active)

            serializer = GroupStudentSerializer(students, many=True)
            return CustomResponse.success(data=serializer.data)
        except Exception as e:
            logger.error(f"GroupStudentsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
