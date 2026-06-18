import logging
from decimal import Decimal

from django.conf import settings
from django.core.cache import cache
from django.db.models import Q, Sum
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView

from apps.core.payments.models import ClinicPayment
from apps.core.payments.serializers.payment import (
    ClinicPaymentCreateSerializer,
    EduPaymentCreateSerializer,
    PaymentDetailSerializer,
    PaymentListSerializer,
    PaymentStatusUpdateSerializer,
    PaymeCallbackSerializer,
    ClickCallbackSerializer,
)
from apps.education.payments.models import EduPayment
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)


def _get_model(payment_type: str):
    """payment_type → tegishli model"""
    if payment_type == 'clinic':
        return ClinicPayment
    elif payment_type == 'education':
        return EduPayment
    return None


# ────────────────────────────────────────────────────────────
# LIST
# ────────────────────────────────────────────────────────────
class PaymentListView(APIView):
    """GET /payments/  — payment_type=clinic|education"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            payment_type = request.query_params.get('payment_type', '').lower()
            model = _get_model(payment_type)
            if not model:
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="payment_type=clinic yoki education bo'lishi shart",
                    status_code=400
                )

            qs = model.objects.all()

            # Filterlar
            status = request.query_params.get('status')
            provider = request.query_params.get('provider')
            date_from = request.query_params.get('date_from')
            date_to = request.query_params.get('date_to')
            search = request.query_params.get('search')

            if status:
                qs = qs.filter(status=status)
            if provider:
                qs = qs.filter(provider=provider)
            if date_from:
                qs = qs.filter(created_at__date__gte=date_from)
            if date_to:
                qs = qs.filter(created_at__date__lte=date_to)
            if search:
                if payment_type == 'clinic':
                    qs = qs.filter(
                        Q(appointment__patient__full_name__icontains=search)
                    )
                else:
                    qs = qs.filter(
                        Q(student__user__first_name__icontains=search) |
                        Q(student__user__last_name__icontains=search)
                    )

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            serializer = PaymentListSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        except Exception as e:
            logger.error(f"PaymentListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


# ────────────────────────────────────────────────────────────
# CREATE
# ────────────────────────────────────────────────────────────
class PaymentCreateView(APIView):
    """POST /payments/create/"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not request.user.has_permission('payment.create'):
                return CustomResponse.forbidden()

            payment_type = request.data.get('payment_type', '').lower()

            if payment_type == 'clinic':
                serializer = ClinicPaymentCreateSerializer(data=request.data)
                if not serializer.is_valid():
                    return CustomResponse.validation_error(errors=serializer.errors)

                data = serializer.validated_data
                from apps.clinic.appointments.models.appointment import Appointment
                appt = Appointment.objects.get(id=data['appointment_id'])

                payment = ClinicPayment.objects.create(
                    amount=data['amount'],
                    provider=data['provider'],
                    status='pending',
                )
                appt.payment = payment
                appt.save(update_fields=['payment'])

                return CustomResponse.success(
                    data=PaymentDetailSerializer(payment).data,
                    status_code=201
                )

            elif payment_type == 'education':
                serializer = EduPaymentCreateSerializer(data=request.data)
                if not serializer.is_valid():
                    return CustomResponse.validation_error(errors=serializer.errors)

                data = serializer.validated_data
                payment = EduPayment.objects.create(
                    student_id=data['student_id'],
                    group_id=data['group_id'],
                    month=data['month'],
                    amount=data['amount'],
                    provider=data['provider'],
                    status='pending',
                )
                return CustomResponse.success(
                    data=PaymentDetailSerializer(payment).data,
                    status_code=201
                )

            else:
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="payment_type=clinic yoki education bo'lishi shart",
                    status_code=400
                )

        except Exception as e:
            logger.error(f"PaymentCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


# ────────────────────────────────────────────────────────────
# DETAIL
# ────────────────────────────────────────────────────────────
class PaymentDetailView(APIView):
    """GET /payments/<payment_type>/<id>/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, payment_type, id):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            model = _get_model(payment_type)
            if not model:
                return CustomResponse.not_found()

            payment = model.objects.filter(id=id).first()
            if not payment:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            return CustomResponse.success(data=PaymentDetailSerializer(payment).data)

        except Exception as e:
            logger.error(f"PaymentDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


# ────────────────────────────────────────────────────────────
# STATUS UPDATE
# ────────────────────────────────────────────────────────────
class PaymentStatusUpdateView(APIView):
    """PATCH /payments/<payment_type>/<id>/status/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, payment_type, id):
        try:
            if not request.user.has_permission('payment.update'):
                return CustomResponse.forbidden()

            model = _get_model(payment_type)
            if not model:
                return CustomResponse.not_found()

            payment = model.objects.filter(id=id).first()
            if not payment:
                return CustomResponse.not_found(message_key="NOT_FOUND")

            serializer = PaymentStatusUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            new_status = data['status']

            # cash/manual — to'g'ridan paid
            if payment.provider in ('cash', 'manual'):
                new_status = 'paid'

            payment.status = new_status
            if new_status == 'paid' and not payment.paid_at:
                payment.paid_at = timezone.now()

            if data.get('transaction_id'):
                payment.transaction_id = data['transaction_id']

            if data.get('notes'):
                meta = payment.meta or {}
                meta['notes'] = data['notes']
                payment.meta = meta

            payment.save()
            
            if new_status == 'paid':
                from apps.education.payments.tasks import send_payment_confirmation
                send_payment_confirmation.delay(
                    payment_id=payment.id,
                    payment_type=payment_type
                )
                
            return CustomResponse.success(data=PaymentDetailSerializer(payment).data)

        except Exception as e:
            logger.error(f"PaymentStatusUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


# ────────────────────────────────────────────────────────────
# STATS
# ────────────────────────────────────────────────────────────
class PaymentStatsView(APIView):
    """GET /payments/stats/"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('payment.stats'):
                return CustomResponse.forbidden()

            payment_type = request.query_params.get('payment_type', '').lower()
            model = _get_model(payment_type)
            if not model:
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="payment_type=clinic yoki education bo'lishi shart",
                    status_code=400
                )

            qs = model.objects.all()
            date_from = request.query_params.get('date_from')
            date_to = request.query_params.get('date_to')

            if date_from:
                qs = qs.filter(created_at__date__gte=date_from)
            if date_to:
                qs = qs.filter(created_at__date__lte=date_to)

            total_amount = qs.aggregate(s=Sum('amount'))['s'] or Decimal('0')
            paid_amount = qs.filter(status='paid').aggregate(s=Sum('amount'))['s'] or Decimal('0')
            pending_amount = qs.filter(status='pending').aggregate(s=Sum('amount'))['s'] or Decimal('0')
            cancelled_amount = qs.filter(status='cancelled').aggregate(s=Sum('amount'))['s'] or Decimal('0')

            by_provider = {}
            for provider in ['payme', 'click', 'uzcard', 'cash', 'manual', 'transfer']:
                amt = qs.filter(provider=provider, status='paid').aggregate(s=Sum('amount'))['s'] or Decimal('0')
                by_provider[provider] = str(amt)

            return CustomResponse.success(data={
                "total_amount": str(total_amount),
                "paid_amount": str(paid_amount),
                "pending_amount": str(pending_amount),
                "cancelled_amount": str(cancelled_amount),
                "by_provider": by_provider,
                "count": {
                    "total": qs.count(),
                    "paid": qs.filter(status='paid').count(),
                    "pending": qs.filter(status='pending').count(),
                    "cancelled": qs.filter(status='cancelled').count(),
                }
            })

        except Exception as e:
            logger.error(f"PaymentStatsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


# ────────────────────────────────────────────────────────────
# OVERDUE
# ────────────────────────────────────────────────────────────
class OverduePaymentsView(APIView):
    """GET /payments/overdue/ — faqat EduPayment"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            qs = EduPayment.objects.filter(is_overdue=True)

            group_id = request.query_params.get('group_id')
            date_from = request.query_params.get('date_from')
            date_to = request.query_params.get('date_to')

            if group_id:
                qs = qs.filter(group_id=group_id)
            if date_from:
                qs = qs.filter(month__gte=date_from)
            if date_to:
                qs = qs.filter(month__lte=date_to)

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            serializer = PaymentListSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        except Exception as e:
            logger.error(f"OverduePaymentsView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
