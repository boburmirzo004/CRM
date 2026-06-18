from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.clinic.doctors.models.doctor import Doctor
from apps.clinic.doctors.models.rating import DoctorRating
from apps.clinic.doctors.serializers.rating import DoctorRatingSerializer
import logging

logger = logging.getLogger(__name__)

class DoctorRatingView(APIView):
    """Reytinglar"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            doctor = Doctor.objects.filter(id=id).first()
            if not doctor:
                return CustomResponse.not_found()
            ratings = DoctorRating.objects.filter(doctor=doctor)
            return CustomResponse.success(data=DoctorRatingSerializer(ratings, many=True).data)
        except Exception as e:
            logger.error(f"DoctorRatingView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
            
    def post(self, request, id, *args, **kwargs):
        try:
            return CustomResponse.success(data={"message": "Reyting qo'shildi"})
        except Exception as e:
            logger.error(f"DoctorRatingView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
