from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.education.teachers.models.subject import Subject
from apps.education.teachers.serializers.subject import SubjectSerializer, SubjectCreateSerializer
import logging

logger = logging.getLogger(__name__)

class SubjectListView(APIView):
    """Barcha fanlar ro'yxati"""
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        try:
            subjects = Subject.objects.all()
            return CustomResponse.success(data=SubjectSerializer(subjects, many=True).data)
        except Exception as e:
            logger.error(f"SubjectListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class SubjectCreateView(APIView):
    """Yangi fan yaratish"""
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('subject.create'):
                return CustomResponse.forbidden()

            serializer = SubjectCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            subject = Subject.objects.create(**serializer.validated_data)
            return CustomResponse.success(data=SubjectSerializer(subject).data, status_code=201)
        except Exception as e:
            logger.error(f"SubjectCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
