from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.clinic.patients.models.patient import Patient
from apps.clinic.patients.models.medical_history import MedicalHistory
from apps.clinic.patients.serializers.history import MedicalHistorySerializer, MedicalHistoryCreateSerializer
import logging

logger = logging.getLogger(__name__)

class PatientMedicalHistoryView(APIView):
    """Tibbiy tarix ro'yxati"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.view'):
                return CustomResponse.forbidden()
            patient = Patient.objects.filter(id=id).first()
            if not patient:
                return CustomResponse.not_found()
            history = MedicalHistory.objects.filter(patient=patient)
            return CustomResponse.success(data=MedicalHistorySerializer(history, many=True).data)
        except Exception as e:
            logger.error(f"PatientMedicalHistoryView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
            
    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.view'):
                return CustomResponse.forbidden()
            serializer = MedicalHistoryCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
            return CustomResponse.success(data={"message": "Tarix qo'shildi"}, status_code=201)
        except Exception as e:
            logger.error(f"PatientMedicalHistoryView POST error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
