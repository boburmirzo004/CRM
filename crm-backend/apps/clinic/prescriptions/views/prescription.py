from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.clinic.prescriptions.models.prescription import Prescription
from apps.clinic.prescriptions.models.prescription_item import PrescriptionItem
from apps.clinic.prescriptions.serializers.prescription import (
    PrescriptionListSerializer, PrescriptionDetailSerializer, PrescriptionCreateSerializer
)
import logging
from django.db import transaction

logger = logging.getLogger(__name__)

class PrescriptionListView(APIView):
    """Barcha retseptlar ro'yxati"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('prescription.view'):
                return CustomResponse.forbidden()
                
            prescriptions = Prescription.objects.select_related('doctor__user', 'patient').all()
            
            patient_id = request.query_params.get('patient_id')
            doctor_id = request.query_params.get('doctor_id')
            date = request.query_params.get('date')
            
            if patient_id:
                prescriptions = prescriptions.filter(patient_id=patient_id)
            if doctor_id:
                prescriptions = prescriptions.filter(doctor_id=doctor_id)
            if date:
                prescriptions = prescriptions.filter(issued_at__date=date)
                
            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(prescriptions, request)
            serializer = PrescriptionListSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"PrescriptionListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class PrescriptionCreateView(APIView):
    """Yangi retsept yaratish"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('prescription.create'):
                return CustomResponse.forbidden()
                
            serializer = PrescriptionCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            data = serializer.validated_data
            items_data = data.pop('items')
            
            with transaction.atomic():
                from apps.clinic.doctors.models.doctor import Doctor
                doctor = Doctor.objects.filter(user=request.user).first()
                if doctor:
                    data['doctor_id'] = doctor.id
                prescription = Prescription.objects.create(**data)
                
                for item_data in items_data:
                    PrescriptionItem.objects.create(prescription=prescription, **item_data)
                    
            return CustomResponse.success(data=PrescriptionDetailSerializer(prescription).data, status_code=201)
        except Exception as e:
            logger.error(f"PrescriptionCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class PrescriptionDetailView(APIView):
    """Retsept to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('prescription.view'):
                return CustomResponse.forbidden()
                
            prescription = Prescription.objects.filter(id=id).first()
            if not prescription:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            return CustomResponse.success(data=PrescriptionDetailSerializer(prescription).data)
        except Exception as e:
            logger.error(f"PrescriptionDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class PatientPrescriptionsView(APIView):
    """Bemorning barcha retseptlari"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('prescription.view'):
                return CustomResponse.forbidden()
                
            prescriptions = Prescription.objects.filter(patient_id=id).order_by('-issued_at')
            serializer = PrescriptionListSerializer(prescriptions, many=True)
            return CustomResponse.success(data=serializer.data)
        except Exception as e:
            logger.error(f"PatientPrescriptionsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
