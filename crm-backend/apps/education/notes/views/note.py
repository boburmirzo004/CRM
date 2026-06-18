from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.education.notes.models.note import Note
from apps.education.schedules.models.lesson import Lesson
from apps.education.notes.serializers.note import (
    NoteSerializer, NoteBulkSerializer
)
import logging
from django.db import transaction
from django.db.models import Avg, Sum

logger = logging.getLogger(__name__)

class LessonNotesView(APIView):
    """Dars baholari ro'yxati va bulk qo'shish"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('note.manage'):
                return CustomResponse.forbidden()

            lesson = Lesson.objects.filter(id=id).first()
            if not lesson:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            notes = Note.objects.filter(lesson=lesson).select_related('student__user', 'lesson__schedule__group__teacher__user')
            return CustomResponse.success(data=NoteSerializer(notes, many=True).data)
        except Exception as e:
            logger.error(f"LessonNotesView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('note.manage'):
                return CustomResponse.forbidden()

            data = request.data.copy()
            data['lesson_id'] = id
            
            serializer = NoteBulkSerializer(data=data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            lesson_id = serializer.validated_data['lesson_id']
            notes_data = serializer.validated_data['notes']

            with transaction.atomic():
                lesson = Lesson.objects.get(id=lesson_id)
                for item in notes_data:
                    Note.objects.update_or_create(
                        lesson=lesson,
                        student_id=item['student_id'],
                        note_type=item['note_type'],
                        defaults={
                            'grade': item['grade'],
                            'max_grade': item['max_grade'],
                            'comment': item.get('comment', '')
                        }
                    )

            updated_notes = Note.objects.filter(lesson=lesson)
            return CustomResponse.success(data=NoteSerializer(updated_notes, many=True).data)
        except Exception as e:
            logger.error(f"LessonNotesView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentNotesView(APIView):
    """O'quvchi baholari tarixi"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('note.view'):
                return CustomResponse.forbidden()

            notes = Note.objects.filter(student_id=id).select_related('lesson__schedule__group__teacher__user')

            group_id = request.query_params.get('group_id')
            note_type = request.query_params.get('note_type')
            date_from = request.query_params.get('date_from')
            date_to = request.query_params.get('date_to')

            if group_id:
                notes = notes.filter(lesson__schedule__group_id=group_id)
            if note_type:
                notes = notes.filter(note_type=note_type)
            if date_from:
                notes = notes.filter(lesson__date__gte=date_from)
            if date_to:
                notes = notes.filter(lesson__date__lte=date_to)

            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(notes.order_by('-lesson__date'), request)
            serializer = NoteSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"StudentNotesView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StudentGradeStatsView(APIView):
    """O'quvchi baho statistikasi"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('note.view'):
                return CustomResponse.forbidden()

            notes = Note.objects.filter(student_id=id)
            group_id = request.query_params.get('group_id')
            if group_id:
                notes = notes.filter(lesson__schedule__group_id=group_id)

            total_notes = notes.count()
            average_grade = 0
            if total_notes > 0:
                total_grade = sum(n.grade for n in notes)
                total_max = sum(n.max_grade for n in notes)
                average_grade = (total_grade / total_max * 100) if total_max > 0 else 0

            # by_type breakdown
            breakdown = {}
            for note_type in ['homework', 'classwork', 'exam', 'other']:
                type_notes = notes.filter(note_type=note_type)
                type_count = type_notes.count()
                type_avg = 0
                if type_count > 0:
                    tg = sum(n.grade for n in type_notes)
                    tm = sum(n.max_grade for n in type_notes)
                    type_avg = (tg / tm * 100) if tm > 0 else 0
                
                breakdown[note_type] = {
                    "count": type_count,
                    "average": round(type_avg, 2)
                }

            return CustomResponse.success(data={
                "total_notes": total_notes,
                "average_percentage": round(average_grade, 2),
                "breakdown": breakdown
            })
        except Exception as e:
            logger.error(f"StudentGradeStatsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
