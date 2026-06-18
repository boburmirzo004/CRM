from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.core.cache import cache
from django.db.models import Count, Sum, Q
from datetime import timedelta
from decimal import Decimal

from apps.shared.utils.custom_response import CustomResponse

import logging

logger = logging.getLogger(__name__)


class ClinicDashboardView(APIView):
    """Klinika uchun Dashboard statistikasi"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            cache_key = 'report_clinic_dashboard'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.clinic.patients.models import Patient
            from apps.clinic.appointments.models import Appointment
            from apps.core.payments.models import ClinicPayment

            today = timezone.now().date()
            month_start = today.replace(day=1)

            total_patients = Patient.objects.filter(is_deleted=False).count()
            today_appointments = Appointment.objects.filter(
                scheduled_at__date=today, is_deleted=False
            ).count()
            active_treatments = Appointment.objects.filter(
                status='confirmed', is_deleted=False
            ).count()

            monthly_revenue = ClinicPayment.objects.filter(
                status='paid',
                paid_at__date__gte=month_start,
                is_deleted=False
            ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

            recent_patients = list(
                Patient.objects.filter(is_deleted=False)
                .order_by('-created_at')[:5]
                .values('id', 'full_name', 'created_at')
            )

            upcoming = list(
                Appointment.objects.filter(
                    scheduled_at__date=today, is_deleted=False
                ).order_by('scheduled_at')[:5]
                .values('id', 'scheduled_at', 'status', 'patient_id', 'doctor_id')
            )

            data = {
                "total_patients": total_patients,
                "today_appointments": today_appointments,
                "active_treatments": active_treatments,
                "monthly_revenue": str(monthly_revenue),
                "recent_patients": recent_patients,
                "upcoming_appointments": upcoming,
            }

            cache.set(cache_key, data, 60 * 10)  # 10 daqiqa
            return CustomResponse.success(data=data)
        except Exception as e:
            logger.error(f"ClinicDashboardView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class ClinicRevenueView(APIView):
    """Klinika daromad hisoboti"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            period = request.query_params.get('period', 'month')
            cache_key = f'report_clinic_revenue_{period}'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.core.payments.models import ClinicPayment

            today = timezone.now().date()

            if period == 'week':
                start_date = today - timedelta(days=7)
            elif period == 'month':
                start_date = today.replace(day=1)
            elif period == 'year':
                start_date = today.replace(month=1, day=1)
            else:
                start_date = today.replace(day=1)

            payments = ClinicPayment.objects.filter(
                created_at__date__gte=start_date,
                is_deleted=False
            )

            total_revenue = payments.filter(
                status='paid'
            ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

            paid_count = payments.filter(status='paid').count()
            unpaid_count = payments.filter(
                status__in=['pending', 'overdue']
            ).count()

            from django.db.models.functions import TruncDate
            daily = list(
                payments.filter(status='paid')
                .annotate(day=TruncDate('paid_at'))
                .values('day')
                .annotate(total=Sum('amount'), count=Count('id'))
                .order_by('day')
            )

            data = {
                "period": period,
                "total_revenue": str(total_revenue),
                "paid_count": paid_count,
                "unpaid_count": unpaid_count,
                "daily_breakdown": daily,
            }

            cache.set(cache_key, data, 60 * 15)  # 15 daqiqa
            return CustomResponse.success(data=data)
        except Exception as e:
            logger.error(f"ClinicRevenueView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class ClinicDoctorStatsView(APIView):
    """Shifokorlar samaradorligi"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            cache_key = 'report_clinic_doctors_stats'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.clinic.doctors.models import Doctor
            from apps.clinic.appointments.models import Appointment
            from apps.core.payments.models import ClinicPayment

            doctors = Doctor.objects.filter(is_deleted=False)

            stats = []
            for doctor in doctors:
                total_appts = Appointment.objects.filter(
                    doctor=doctor, is_deleted=False
                ).count()
                completed = Appointment.objects.filter(
                    doctor=doctor, status='completed', is_deleted=False
                ).count()
                revenue = ClinicPayment.objects.filter(
                    appointment__doctor=doctor,
                    status='paid',
                    is_deleted=False
                ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

                stats.append({
                    "doctor_id": str(doctor.id),
                    "doctor_name": f"{doctor.user.first_name} {doctor.user.last_name}",
                    "total_appointments": total_appts,
                    "completed_appointments": completed,
                    "total_revenue": str(revenue),
                })

            cache.set(cache_key, stats, 60 * 15)  # 15 daqiqa
            return CustomResponse.success(data=stats)
        except Exception as e:
            logger.error(f"ClinicDoctorStatsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class ClinicPatientStatsView(APIView):
    """Bemorlar statistikasi"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            cache_key = 'report_clinic_patients_stats'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.clinic.patients.models import Patient

            today = timezone.now().date()
            month_start = today.replace(day=1)
            prev_month_start = (month_start - timedelta(days=1)).replace(day=1)

            total = Patient.objects.filter(is_deleted=False).count()
            this_month = Patient.objects.filter(
                created_at__date__gte=month_start,
                is_deleted=False
            ).count()
            prev_month = Patient.objects.filter(
                created_at__date__gte=prev_month_start,
                created_at__date__lt=month_start,
                is_deleted=False
            ).count()

            growth = 0
            if prev_month > 0:
                growth = round(((this_month - prev_month) / prev_month) * 100, 1)

            data = {
                "total_patients": total,
                "new_this_month": this_month,
                "new_prev_month": prev_month,
                "growth_percent": growth,
            }

            cache.set(cache_key, data, 60 * 15)  # 15 daqiqa
            return CustomResponse.success(data=data)
        except Exception as e:
            logger.error(f"ClinicPatientStatsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )
