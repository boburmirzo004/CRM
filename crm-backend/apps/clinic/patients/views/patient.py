from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.clinic.patients.models.patient import Patient
from apps.clinic.appointments.models.appointment import Appointment
from apps.clinic.patients.serializers.patient import (
    PatientListSerializer, PatientDetailSerializer, PatientCreateSerializer, 
    PatientUpdateSerializer
)
from django.db.models import Q
import logging

logger = logging.getLogger(__name__)

@extend_schema(responses={200: PatientListSerializer})
class PatientListView(APIView):
    """Barcha bemorlar ro'yxati"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.view'):
                return CustomResponse.forbidden()
                
            patients = Patient.objects.all()
            
            gender = request.query_params.get('gender')
            blood_type = request.query_params.get('blood_type')
            status = request.query_params.get('status')
            search = request.query_params.get('search')
            
            if gender:
                patients = patients.filter(gender=gender)
            if blood_type:
                patients = patients.filter(blood_type=blood_type)
            if status:
                patients = patients.filter(status=status)
            if search:
                patients = patients.filter(
                    Q(full_name__icontains=search) | 
                    Q(phone__icontains=search)
                )
                
            paginator = CustomPageNumberPagination()
            paginated_patients = paginator.paginate_queryset(patients, request)
            serializer = PatientListSerializer(paginated_patients, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"PatientListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

@extend_schema(request=PatientCreateSerializer, responses={201: PatientDetailSerializer})
class PatientCreateView(APIView):
    """Yangi bemor yaratish"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.create'):
                return CustomResponse.forbidden()
                
            serializer = PatientCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            patient = Patient.objects.create(**serializer.validated_data)
            return CustomResponse.success(data=PatientDetailSerializer(patient).data, status_code=201)
        except Exception as e:
            logger.error(f"PatientCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class PatientDetailView(APIView):
    """Bemor to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.view'):
                return CustomResponse.forbidden()
                
            patient = Patient.objects.filter(id=id).first()
            if not patient:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            return CustomResponse.success(data=PatientDetailSerializer(patient).data)
        except Exception as e:
            logger.error(f"PatientDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

@extend_schema(request=PatientUpdateSerializer, responses={200: PatientDetailSerializer})
class PatientUpdateView(APIView):
    """Bemorni tahrirlash"""
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.update'):
                return CustomResponse.forbidden()
                
            patient = Patient.objects.filter(id=id).first()
            if not patient:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            serializer = PatientUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            for attr, value in serializer.validated_data.items():
                setattr(patient, attr, value)
            patient.save()
            return CustomResponse.success(data=PatientDetailSerializer(patient).data)
        except Exception as e:
            logger.error(f"PatientUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class PatientDeleteView(APIView):
    """Soft delete"""
    permission_classes = [IsAuthenticated]
    
    def delete(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.delete'):
                return CustomResponse.forbidden()
                
            patient = Patient.objects.filter(id=id).first()
            if not patient:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            patient.delete()
            return CustomResponse.success(data={"message": "Bemor o'chirildi"})
        except Exception as e:
            logger.error(f"PatientDeleteView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class PatientAppointmentsView(APIView):
    """Bemor qabullar tarixi"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('patient.view'):
                return CustomResponse.forbidden()
            patient = Patient.objects.filter(id=id).first()
            if not patient:
                return CustomResponse.not_found()
            appointments = Appointment.objects.filter(patient=patient)
            from apps.clinic.appointments.serializers.appointment import AppointmentListSerializer
            return CustomResponse.success(data=AppointmentListSerializer(appointments, many=True).data)
        except Exception as e:
            logger.error(f"PatientAppointmentsView GET error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
