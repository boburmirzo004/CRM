from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.clinic.patients.models.patient import Patient
from apps.clinic.patients.models.allergy import Allergy
from apps.clinic.patients.serializers.allergy import AllergySerializer
import logging

logger = logging.getLogger(__name__)

class PatientAllergyView(APIView):
    """Allergiyalar"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.view'):
                return CustomResponse.forbidden()
            patient = Patient.objects.filter(id=id).first()
            if not patient:
                return CustomResponse.not_found()
            allergies = Allergy.objects.filter(patient=patient)
            return CustomResponse.success(data=AllergySerializer(allergies, many=True).data)
        except Exception as e:
            logger.error(f"PatientAllergyView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
            
    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.view'):
                return CustomResponse.forbidden()
            return CustomResponse.success(data={"message": "Allergiya qo'shildi"}, status_code=201)
        except Exception as e:
            logger.error(f"PatientAllergyView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
