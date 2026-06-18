from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.clinic.doctors.models.doctor import Doctor
from apps.clinic.doctors.serializers.doctor import (
    DoctorListSerializer, DoctorDetailSerializer, DoctorCreateSerializer, 
    DoctorUpdateSerializer
)
from django.db.models import Q
import logging

logger = logging.getLogger(__name__)

@extend_schema(responses={200: DoctorListSerializer})
class DoctorListView(APIView):
    """Barcha shifokorlar ro'yxati"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('doctor.view'):
                return CustomResponse.forbidden()
                
            from django.core.cache import cache

            # Filter parametrlari cache key ga kirsin
            spec_id = request.query_params.get('specialization_id', 'all')
            is_available = request.query_params.get('is_available', 'all')
            page = request.query_params.get('page', 1)
            search = request.query_params.get('search', 'none')
            
            cache_key = f'doctor_list_{spec_id}_{is_available}_{search}_{page}'

            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)
                
            doctors = Doctor.objects.select_related('user', 'specialization').all()
            
            specialization_id = request.query_params.get('specialization_id')
            is_available = request.query_params.get('is_available')
            search = request.query_params.get('search')
            
            if specialization_id:
                doctors = doctors.filter(specialization_id=specialization_id)
            if is_available is not None:
                is_available = str(is_available).lower() == 'true'
                doctors = doctors.filter(is_available=is_available)
            if search:
                doctors = doctors.filter(
                    Q(user__first_name__icontains=search) | 
                    Q(user__last_name__icontains=search) |
                    Q(user__phone_number__icontains=search)
                )
                
            paginator = CustomPageNumberPagination()
            paginated_doctors = paginator.paginate_queryset(doctors, request)
            serializer = DoctorListSerializer(paginated_doctors, many=True)
            
            response_data = serializer.data
            
            # 10 daqiqa cache
            cache.set(cache_key, response_data, timeout=600)
            
            return paginator.get_paginated_response(response_data)
        except Exception as e:
            logger.error(f"DoctorListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

@extend_schema(request=DoctorCreateSerializer, responses={201: DoctorDetailSerializer})
class DoctorCreateView(APIView):
    """Yangi shifokor yaratish"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('doctor.create'):
                return CustomResponse.forbidden()
                
            serializer = DoctorCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            doctor = Doctor.objects.create(**serializer.validated_data)
            
            from django.core.cache import cache
            cache.delete_pattern('doctor_list_*')
            
            return CustomResponse.success(data=DoctorDetailSerializer(doctor).data, status_code=201)
        except Exception as e:
            logger.error(f"DoctorCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class DoctorDetailView(APIView):
    """Shifokor detail"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('doctor.view'):
                return CustomResponse.forbidden()
                
            doctor = Doctor.objects.filter(id=id).first()
            if not doctor:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            return CustomResponse.success(data=DoctorDetailSerializer(doctor).data)
        except Exception as e:
            logger.error(f"DoctorDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

@extend_schema(request=DoctorUpdateSerializer, responses={200: DoctorDetailSerializer})
class DoctorUpdateView(APIView):
    """Shifokorni tahrirlash"""
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('doctor.update'):
                return CustomResponse.forbidden()
                
            doctor = Doctor.objects.filter(id=id).first()
            if not doctor:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            serializer = DoctorUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            for attr, value in serializer.validated_data.items():
                setattr(doctor, attr, value)
            doctor.save()
            
            from django.core.cache import cache
            cache.delete_pattern('doctor_list_*')
            
            return CustomResponse.success(data=DoctorDetailSerializer(doctor).data)
        except Exception as e:
            logger.error(f"DoctorUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class DoctorDeleteView(APIView):
    """Shifokorni o'chirish"""
    permission_classes = [IsAuthenticated]
    
    def delete(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('doctor.delete'):
                return CustomResponse.forbidden()
                
            doctor = Doctor.objects.filter(id=id).first()
            if not doctor:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            doctor.delete()
            
            from django.core.cache import cache
            cache.delete_pattern('doctor_list_*')
            
            return CustomResponse.success(data={"message": "Shifokor o'chirildi"})
        except Exception as e:
            logger.error(f"DoctorDeleteView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class DoctorAvailableSlotsView(APIView):
    """Bo'sh slotlarni qaytarsin"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            doctor = Doctor.objects.filter(id=id).first()
            if not doctor:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            date = request.query_params.get('date')
            if not date:
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="date parametri majburiy", status_code=400)
                
            from django.core.cache import cache

            # Cache key
            cache_key = f'doctor_slots_{id}_{date}'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)
                
            from datetime import datetime, timedelta
            from apps.clinic.doctors.models.schedule import WorkSchedule
            from apps.clinic.appointments.models.appointment import Appointment

            # 1. O'sha kun uchun WorkSchedule topish
            try:
                date_obj = datetime.strptime(date, '%Y-%m-%d').date()
            except (ValueError, TypeError):
                return CustomResponse.error(
                    message="date parametri YYYY-MM-DD formatida bo'lishi kerak",
                    code="invalid_date",
                    status_code=400
                )

            day_of_week = date_obj.weekday()  # 0=Dushanba, 6=Yakshanba

            schedule = WorkSchedule.objects.filter(
                doctor_id=id,
                day=day_of_week,
                is_active=True
            ).first()

            if not schedule:
                return CustomResponse.success(data=[])

            # 2. Band vaqtlarni olish
            booked_times = set(
                Appointment.objects.filter(
                    doctor_id=id,
                    scheduled_at__date=date_obj,
                    status__in=['pending', 'confirmed']
                ).values_list('scheduled_at__time', flat=True)
            )

            # 3. Slotlarni hisoblash
            slots = []
            current = datetime.combine(date_obj, schedule.start_time)
            end = datetime.combine(date_obj, schedule.end_time)
            slot_duration = timedelta(minutes=schedule.slot_duration)

            while current + slot_duration <= end:
                slot_time = current.time()
                slots.append({
                    "time": slot_time.strftime('%H:%M'),
                    "available": slot_time not in booked_times
                })
                current += slot_duration

            slots_data = slots
            # Natijani 5 daqiqa cache ga saqlash
            cache.set(cache_key, slots_data, timeout=300)
            
            return CustomResponse.success(data=slots_data)
        except Exception as e:
            logger.error(f"DoctorAvailableSlotsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
