from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.education.attendance.models.attendance import Attendance
from apps.education.schedules.models.lesson import Lesson
from apps.education.attendance.serializers.attendance import (
    AttendanceSerializer, AttendanceBulkSerializer, AttendanceUpdateSerializer
)
import logging
from django.db import transaction

logger = logging.getLogger(__name__)

class LessonAttendanceView(APIView):
    """Dars davomati ro'yxati va uni saqlash"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('attendance.manage'):
                return CustomResponse.forbidden()

            lesson = Lesson.objects.filter(id=id).first()
            if not lesson:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            attendances = Attendance.objects.filter(lesson=lesson).select_related('student__user', 'lesson__schedule__group')
            return CustomResponse.success(data=AttendanceSerializer(attendances, many=True).data)
        except Exception as e:
            logger.error(f"LessonAttendanceView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('attendance.manage'):
                return CustomResponse.forbidden()

            data = request.data.copy()
            data['lesson_id'] = id
            
            serializer = AttendanceBulkSerializer(data=data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            lesson_id = serializer.validated_data['lesson_id']
            attendances_data = serializer.validated_data['attendances']

            with transaction.atomic():
                lesson = Lesson.objects.get(id=lesson_id)
                for item in attendances_data:
                    Attendance.objects.update_or_create(
                        lesson=lesson,
                        student_id=item['student_id'],
                        defaults={
                            'status': item['status'],
                            'note': item.get('note', '')
                        }
                    )

            # Return updated attendances
            updated_attendances = Attendance.objects.filter(lesson=lesson)
            
            # Cache tozalash
            from django.core.cache import cache
            cache.delete_pattern(f'att_stats_{lesson.schedule.group_id}_*')
            
            return CustomResponse.success(data=AttendanceSerializer(updated_attendances, many=True).data)
        except Exception as e:
            logger.error(f"LessonAttendanceView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentAttendanceView(APIView):
    """O'quvchi davomati tarixi"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('attendance.view'):
                return CustomResponse.forbidden()

            attendances = Attendance.objects.filter(student_id=id).select_related('lesson__schedule__group')

            group_id = request.query_params.get('group_id')
            date_from = request.query_params.get('date_from')
            date_to = request.query_params.get('date_to')

            if group_id:
                attendances = attendances.filter(lesson__schedule__group_id=group_id)
            if date_from:
                attendances = attendances.filter(lesson__date__gte=date_from)
            if date_to:
                attendances = attendances.filter(lesson__date__lte=date_to)

            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(attendances.order_by('-lesson__date'), request)
            serializer = AttendanceSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"StudentAttendanceView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class GroupAttendanceStatsView(APIView):
    """Guruh davomat statistikasi"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('attendance.view'):
                return CustomResponse.forbidden()

            from django.core.cache import cache

            group_id = id
            date_from = request.query_params.get('date_from', 'all')
            date_to = request.query_params.get('date_to', 'all')
            cache_key = f'att_stats_{group_id}_{date_from}_{date_to}'

            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.education.groups.models.group import Group
            group = Group.objects.filter(id=id).first()
            if not group:
                return CustomResponse.not_found()

            attendances = Attendance.objects.filter(lesson__schedule__group=group)

            date_from_filter = request.query_params.get('date_from')
            date_to_filter = request.query_params.get('date_to')
            if date_from_filter:
                attendances = attendances.filter(lesson__date__gte=date_from_filter)
            if date_to_filter:
                attendances = attendances.filter(lesson__date__lte=date_to_filter)

            total_lessons = Lesson.objects.filter(schedule__group=group)
            if date_from_filter:
                total_lessons = total_lessons.filter(date__gte=date_from_filter)
            if date_to_filter:
                total_lessons = total_lessons.filter(date__lte=date_to_filter)
            total_lessons_count = total_lessons.count()

            present_count = attendances.filter(status='present').count()
            absent_count = attendances.filter(status='absent').count()
            late_count = attendances.filter(status='late').count()
            
            total_records = present_count + absent_count + late_count
            attendance_percentage = (present_count / total_records * 100) if total_records > 0 else 0

            stats_data = {
                "total_lessons": total_lessons_count,
                "present_count": present_count,
                "absent_count": absent_count,
                "late_count": late_count,
                "attendance_percentage": round(attendance_percentage, 2)
            }
            
            cache.set(cache_key, stats_data, timeout=900)
            return CustomResponse.success(data=stats_data)
        except Exception as e:
            logger.error(f"GroupAttendanceStatsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
