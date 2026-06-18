from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.clinic.appointments.models.appointment import Appointment
from apps.clinic.appointments.serializers.appointment import (
    AppointmentListSerializer, AppointmentDetailSerializer, AppointmentCreateSerializer,
    AppointmentUpdateSerializer, AppointmentCancelSerializer
)
import logging
from django.utils import timezone

logger = logging.getLogger(__name__)

class AppointmentListView(APIView):
    """Barcha qabullar ro'yxati"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('appointment.view'):
                return CustomResponse.forbidden()
                
            appointments = Appointment.objects.select_related('doctor__user', 'patient').all()
            
            status = request.query_params.get('status')
            doctor_id = request.query_params.get('doctor_id')
            patient_id = request.query_params.get('patient_id')
            date = request.query_params.get('date')
            search = request.query_params.get('search')
            
            if status:
                appointments = appointments.filter(status=status)
            if doctor_id:
                appointments = appointments.filter(doctor_id=doctor_id)
            if patient_id:
                appointments = appointments.filter(patient_id=patient_id)
            if date:
                appointments = appointments.filter(scheduled_at__date=date)
            if search:
                from django.db.models import Q
                appointments = appointments.filter(
                    Q(patient__full_name__icontains=search) | 
                    Q(doctor__user__first_name__icontains=search) |
                    Q(doctor__user__last_name__icontains=search)
                )
                
            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(appointments, request)
            serializer = AppointmentListSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"AppointmentListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class AppointmentCreateView(APIView):
    """Yangi qabul yaratish"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('appointment.create'):
                return CustomResponse.forbidden()
                
            serializer = AppointmentCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            appointment = Appointment.objects.create(**serializer.validated_data)
            
            from django.core.cache import cache
            from datetime import datetime
            from apps.clinic.appointments.tasks import send_appointment_confirmation
            
            # O'sha kun va doktor uchun cache tozalash
            date_str = appointment.scheduled_at.strftime('%Y-%m-%d')
            cache.delete(f'doctor_slots_{appointment.doctor_id}_{date_str}')
            
            # Qabul qilinganini tasdiqlash SMS
            send_appointment_confirmation.delay(appointment_id=appointment.id)
            
            return CustomResponse.success(data=AppointmentDetailSerializer(appointment).data, status_code=201)
        except Exception as e:
            logger.error(f"AppointmentCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class AppointmentDetailView(APIView):
    """Qabul to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('appointment.view'):
                return CustomResponse.forbidden()
                
            appointment = Appointment.objects.filter(id=id).first()
            if not appointment:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            return CustomResponse.success(data=AppointmentDetailSerializer(appointment).data)
        except Exception as e:
            logger.error(f"AppointmentDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class AppointmentUpdateView(APIView):
    """Qabulni tahrirlash"""
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('appointment.update'):
                return CustomResponse.forbidden()
                
            appointment = Appointment.objects.filter(id=id).first()
            if not appointment:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            if appointment.status not in ['pending', 'confirmed']:
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="Faqat kutilayotgan qabullarni tahrirlash mumkin", status_code=400)
                
            serializer = AppointmentUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            for attr, value in serializer.validated_data.items():
                setattr(appointment, attr, value)
            appointment.save()
            return CustomResponse.success(data=AppointmentDetailSerializer(appointment).data)
        except Exception as e:
            logger.error(f"AppointmentUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class AppointmentCancelView(APIView):
    """Qabulni bekor qilish"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('appointment.cancel'):
                return CustomResponse.forbidden()
                
            appointment = Appointment.objects.filter(id=id).first()
            if not appointment:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            serializer = AppointmentCancelSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            appointment.status = 'cancelled'
            appointment.cancel_reason = serializer.validated_data['cancel_reason']
            appointment.cancelled_by = request.user
            appointment.save()
            
            from django.core.cache import cache
            from datetime import datetime
            from apps.clinic.appointments.tasks import send_appointment_cancellation
            
            # O'sha kun va doktor uchun cache tozalash
            date_str = appointment.scheduled_at.strftime('%Y-%m-%d')
            cache.delete(f'doctor_slots_{appointment.doctor_id}_{date_str}')
            
            # Qabul bekor qilingani haqida SMS
            send_appointment_cancellation.delay(appointment_id=appointment.id)
            
            return CustomResponse.success(data={"message": "Qabul bekor qilindi"})
        except Exception as e:
            logger.error(f"AppointmentCancelView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class AppointmentDoneView(APIView):
    """Qabulni tugatish"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('appointment.done'):
                return CustomResponse.forbidden()
            appointment = Appointment.objects.filter(id=id).first()
            if not appointment:
                return CustomResponse.not_found()
            appointment.status = 'done'
            appointment.save()
            return CustomResponse.success(data={"message": "Qabul tugatildi"})
        except Exception as e:
            logger.error(f"AppointmentDoneView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class AppointmentConfirmView(APIView):
    """Qabulni tasdiqlash"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('appointment.confirm'):
                return CustomResponse.forbidden()
            appointment = Appointment.objects.filter(id=id).first()
            if not appointment:
                return CustomResponse.not_found()
            appointment.status = 'confirmed'
            appointment.save()
            return CustomResponse.success(data={"message": "Qabul tasdiqlandi"})
        except Exception as e:
            logger.error(f"AppointmentConfirmView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class TodayAppointmentsView(APIView):
    """Bugungi qabullar"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            appointments = Appointment.objects.filter(doctor__user=request.user, scheduled_at__date=timezone.now().date())
            serializer = AppointmentListSerializer(appointments, many=True)
            return CustomResponse.success(data=serializer.data)
        except Exception as e:
            logger.error(f"TodayAppointmentsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
