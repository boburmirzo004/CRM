from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.education.students.models.student import Student
from apps.education.students.models.parent import Parent
from apps.education.students.serializers.parent import ParentSerializer, ParentCreateSerializer
import logging

logger = logging.getLogger(__name__)

class StudentParentsView(APIView):
    """Ota-onalar ro'yxati"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('student.view'):
                return CustomResponse.forbidden()
            student = Student.objects.filter(id=id, is_active=True).first()
            if not student:
                return CustomResponse.not_found()
            parents = student.parents.all()
            return CustomResponse.success(data=ParentSerializer(parents, many=True).data)
        except Exception as e:
            logger.error(f"StudentParentsView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('student.view'):
                return CustomResponse.forbidden()
            student = Student.objects.filter(id=id, is_active=True).first()
            if not student:
                return CustomResponse.not_found()

            serializer = ParentCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            parent = Parent.objects.create(student=student, **serializer.validated_data)
            return CustomResponse.success(data=ParentSerializer(parent).data, status_code=201)
        except Exception as e:
            logger.error(f"StudentParentsView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
