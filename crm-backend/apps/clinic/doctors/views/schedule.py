from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.clinic.doctors.models.doctor import Doctor
from apps.clinic.doctors.serializers.schedule import WorkScheduleSerializer
import logging

logger = logging.getLogger(__name__)

class DoctorScheduleView(APIView):
    """Shifokor ish jadvali"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('doctor.update'):
                return CustomResponse.forbidden()
            doctor = Doctor.objects.filter(id=id).first()
            if not doctor:
                return CustomResponse.not_found()
            return CustomResponse.success(data=WorkScheduleSerializer(doctor.schedules.all(), many=True).data)
        except Exception as e:
            logger.error(f"DoctorScheduleView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
            
    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('doctor.update'):
                return CustomResponse.forbidden()
            return CustomResponse.success(data={"message": "Jadval yaratildi"})
        except Exception as e:
            logger.error(f"DoctorScheduleView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
