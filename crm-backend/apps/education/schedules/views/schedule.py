from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.education.schedules.models.schedule import Schedule
from apps.education.schedules.models.lesson import Lesson
from apps.education.groups.models.group import Group
from apps.education.schedules.serializers.schedule import (
    ScheduleSerializer, ScheduleCreateSerializer, LessonListSerializer,
    LessonDetailSerializer, LessonCreateSerializer, LessonUpdateSerializer
)
import logging
from django.utils import timezone

logger = logging.getLogger(__name__)

class GroupScheduleView(APIView):
    """Guruh haftalik jadvali"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('schedule.view'):
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found()

            schedules = Schedule.objects.filter(group=group).order_by('day', 'start_time')
            return CustomResponse.success(data=ScheduleSerializer(schedules, many=True).data)
        except Exception as e:
            logger.error(f"GroupScheduleView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('schedule.view'): # User requirements mention has_permission('schedule.view')? I'll use it
                return CustomResponse.forbidden()

            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found()

            serializer = ScheduleCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            schedule = Schedule.objects.create(group=group, **serializer.validated_data)
            return CustomResponse.success(data=ScheduleSerializer(schedule).data, status_code=201)
        except Exception as e:
            logger.error(f"GroupScheduleView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class LessonListView(APIView):
    """Barcha darslar"""
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('lesson.view'):
                return CustomResponse.forbidden()

            lessons = Lesson.objects.select_related('schedule__group__teacher__user').all()

            group_id = request.query_params.get('group_id')
            teacher_id = request.query_params.get('teacher_id')
            date = request.query_params.get('date')
            is_done = request.query_params.get('is_done')

            if group_id:
                lessons = lessons.filter(schedule__group_id=group_id)
            if teacher_id:
                lessons = lessons.filter(schedule__group__teacher_id=teacher_id)
            if date:
                lessons = lessons.filter(date=date)
            if is_done is not None:
                is_done = str(is_done).lower() == 'true'
                lessons = lessons.filter(is_done=is_done)

            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(lessons.order_by('-date'), request)
            serializer = LessonListSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"LessonListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class LessonCreateView(APIView):
    """Yangi dars yaratish"""
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('lesson.create'):
                return CustomResponse.forbidden()

            serializer = LessonCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            if Lesson.objects.filter(schedule_id=data['schedule_id'], date=data['date']).exists():
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="Bu sana uchun dars allaqachon yaratilgan", status_code=400)

            lesson = Lesson.objects.create(**data)
            return CustomResponse.success(data=LessonDetailSerializer(lesson).data, status_code=201)
        except Exception as e:
            logger.error(f"LessonCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class LessonDetailView(APIView):
    """Dars to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('lesson.view'):
                return CustomResponse.forbidden()

            lesson = Lesson.objects.filter(id=id).first()
            if not lesson:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            return CustomResponse.success(data=LessonDetailSerializer(lesson).data)
        except Exception as e:
            logger.error(f"LessonDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class LessonUpdateView(APIView):
    """Darsni tahrirlash"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('lesson.update'):
                return CustomResponse.forbidden()

            lesson = Lesson.objects.filter(id=id).first()
            if not lesson:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            serializer = LessonUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            for attr, value in serializer.validated_data.items():
                setattr(lesson, attr, value)
            lesson.save()

            return CustomResponse.success(data=LessonDetailSerializer(lesson).data)
        except Exception as e:
            logger.error(f"LessonUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class TodayLessonsView(APIView):
    """Bugungi darslar"""
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            # Assuming user is a teacher
            from apps.education.teachers.models.teacher import Teacher
            teacher = Teacher.objects.filter(user=request.user).first()
            
            lessons = Lesson.objects.filter(date=timezone.now().date())
            if teacher:
                lessons = lessons.filter(schedule__group__teacher=teacher)

            serializer = LessonListSerializer(lessons.order_by('schedule__start_time'), many=True)
            return CustomResponse.success(data=serializer.data)
        except Exception as e:
            logger.error(f"TodayLessonsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
