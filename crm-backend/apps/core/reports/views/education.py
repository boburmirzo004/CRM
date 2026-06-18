from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.core.cache import cache
from django.db.models import Count, Sum, Avg, Q
from datetime import timedelta
from decimal import Decimal

from apps.shared.utils.custom_response import CustomResponse

import logging

logger = logging.getLogger(__name__)


class EduDashboardView(APIView):
    """Ta'lim uchun Dashboard statistikasi"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            cache_key = 'report_edu_dashboard'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.education.students.models import Student
            from apps.education.groups.models import Group
            from apps.education.attendance.models import Attendance
            from apps.core.payments.models import Payment

            today = timezone.now().date()
            month_start = today.replace(day=1)

            total_students = Student.objects.filter(is_deleted=False).count()
            active_groups = Group.objects.filter(
                is_active=True, is_deleted=False
            ).count()

            # O'rtacha davomat foizi
            total_att = Attendance.objects.filter(is_deleted=False).count()
            present_att = Attendance.objects.filter(
                status='present', is_deleted=False
            ).count()
            avg_attendance = round(
                (present_att / total_att * 100) if total_att > 0 else 0, 1
            )

            # Oylik daromad
            monthly_revenue = Payment.objects.filter(
                status='paid',
                paid_at__date__gte=month_start,
                is_deleted=False
            ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

            data = {
                "total_students": total_students,
                "active_groups": active_groups,
                "avg_attendance_rate": avg_attendance,
                "monthly_revenue": str(monthly_revenue),
                "top_students": [],
                "upcoming_lessons": [],
            }
            cache.set(cache_key, data, 60 * 10)  # 10 daqiqa
            return CustomResponse.success(data=data)
        except Exception as e:
            logger.error(f"EduDashboardView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class EduAttendanceStatsView(APIView):
    """Ta'lim davomat statistikasi"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            period = request.query_params.get('period', 'month')
            cache_key = f'report_edu_attendance_{period}'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.education.attendance.models import Attendance
            from apps.education.groups.models import Group

            today = timezone.now().date()

            if period == 'week':
                start_date = today - timedelta(days=7)
            elif period == 'month':
                start_date = today.replace(day=1)
            else:
                start_date = today.replace(day=1)

            attendances = Attendance.objects.filter(
                date__gte=start_date, is_deleted=False
            )

            total_lessons = attendances.values('date', 'group').distinct().count()
            total_records = attendances.count()
            present_records = attendances.filter(status='present').count()
            avg_rate = round(
                (present_records / total_records * 100) if total_records > 0 else 0, 1
            )

            # Guruhlar bo'yicha taqsimot
            groups = Group.objects.filter(is_active=True, is_deleted=False)
            breakdown = []
            for group in groups:
                g_total = attendances.filter(group=group).count()
                g_present = attendances.filter(group=group, status='present').count()
                rate = round((g_present / g_total * 100) if g_total > 0 else 0, 1)
                breakdown.append({
                    "group_id": str(group.id),
                    "group_name": group.name,
                    "attendance_rate": rate,
                    "total_records": g_total,
                })

            data = {
                "total_lessons": total_lessons,
                "avg_attendance_rate": avg_rate,
                "group_breakdown": breakdown,
            }
            cache.set(cache_key, data, 60 * 15)  # 15 daqiqa
            return CustomResponse.success(data=data)
        except Exception as e:
            logger.error(f"EduAttendanceStatsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )


class EduPaymentStatsView(APIView):
    """Ta'lim to'lovlar statistikasi"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            cache_key = 'report_edu_payment_stats'
            cached = cache.get(cache_key)
            if cached:
                return CustomResponse.success(data=cached)

            from apps.core.payments.models import Payment

            payments = Payment.objects.filter(is_deleted=False)

            total_expected = payments.aggregate(
                total=Sum('amount')
            )['total'] or Decimal('0.00')

            total_paid = payments.filter(
                status='paid'
            ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

            total_overdue = payments.filter(
                status='overdue'
            ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

            overdue_count = payments.filter(status='overdue').count()
            paid_count = payments.filter(status='paid').count()

            data = {
                "total_expected": str(total_expected),
                "total_paid": str(total_paid),
                "total_overdue": str(total_overdue),
                "overdue_count": overdue_count,
                "paid_count": paid_count,
            }
            cache.set(cache_key, data, 60 * 15)  # 15 daqiqa
            return CustomResponse.success(data=data)
        except Exception as e:
            logger.error(f"EduPaymentStatsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                request=request,
                status_code=500
            )
