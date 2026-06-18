import logging
from decimal import Decimal

from django.db.models import Q, Sum
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from apps.education.payments.models import EduPayment
from apps.education.payments.serializers import (
    EduPaymentListSerializer,
    EduPaymentDetailSerializer,
    EduPaymentCreateSerializer,
    EduPaymentUpdateSerializer,
    EduPaymentStatusUpdateSerializer,
    EduStudentPaymentSummarySerializer,
    EduGroupPaymentSummarySerializer,
)
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────
# LIST
# ─────────────────────────────────────────────────────────────
class EduPaymentListView(APIView):
    """
    GET /education/payments/
    Query params:
      - status: pending | processing | paid | failed | cancelled | refunded
      - provider: payme | click | uzcard | cash | manual | transfer
      - group_id: int
      - student_id: int
      - month: YYYY-MM-DD  (oyning 1-kuni)
      - is_overdue: true | false
      - search: talaba ismi
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            qs = EduPayment.objects.select_related(
                'student__user', 'group'
            ).order_by('-created_at')

            # Filterlar
            status = request.query_params.get('status')
            provider = request.query_params.get('provider')
            group_id = request.query_params.get('group_id')
            student_id = request.query_params.get('student_id')
            month = request.query_params.get('month')
            is_overdue = request.query_params.get('is_overdue')
            search = request.query_params.get('search')

            if status:
                qs = qs.filter(status=status)
            if provider:
                qs = qs.filter(provider=provider)
            if group_id:
                qs = qs.filter(group_id=group_id)
            if student_id:
                qs = qs.filter(student_id=student_id)
            if month:
                qs = qs.filter(month=month)
            if is_overdue is not None:
                qs = qs.filter(is_overdue=(is_overdue.lower() == 'true'))
            if search:
                qs = qs.filter(
                    Q(student__user__first_name__icontains=search) |
                    Q(student__user__last_name__icontains=search)
                )

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            serializer = EduPaymentListSerializer(page, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))

        except Exception as e:
            logger.error(f"EduPaymentListView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# CREATE
# ─────────────────────────────────────────────────────────────
class EduPaymentCreateView(APIView):
    """POST /education/payments/create/"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not request.user.has_permission('payment.create'):
                return CustomResponse.forbidden()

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
                description=data.get('description', ''),
                status='pending',
            )

            return CustomResponse.success(
                data=EduPaymentDetailSerializer(payment).data,
                status_code=201
            )

        except Exception as e:
            logger.error(f"EduPaymentCreateView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# DETAIL
# ─────────────────────────────────────────────────────────────
class EduPaymentDetailView(APIView):
    """GET /education/payments/<id>/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            payment = EduPayment.objects.select_related(
                'student__user', 'group'
            ).filter(id=id).first()

            if not payment:
                return CustomResponse.not_found()

            return CustomResponse.success(
                data=EduPaymentDetailSerializer(payment).data
            )

        except Exception as e:
            logger.error(f"EduPaymentDetailView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# UPDATE
# ─────────────────────────────────────────────────────────────
class EduPaymentUpdateView(APIView):
    """PUT /education/payments/<id>/update/"""
    permission_classes = [IsAuthenticated]

    def put(self, request, id):
        try:
            if not request.user.has_permission('payment.update'):
                return CustomResponse.forbidden()

            payment = EduPayment.objects.filter(id=id).first()
            if not payment:
                return CustomResponse.not_found()

            if payment.status == 'paid':
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="To'langan to'lovni tahrirlash mumkin emas",
                    status_code=400
                )

            serializer = EduPaymentUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            update_fields = []

            if 'amount' in data:
                payment.amount = data['amount']
                update_fields.append('amount')
            if 'provider' in data:
                payment.provider = data['provider']
                update_fields.append('provider')
            if 'description' in data:
                payment.description = data['description']
                update_fields.append('description')

            if update_fields:
                update_fields.append('updated_at')
                payment.save(update_fields=update_fields)

            return CustomResponse.success(
                data=EduPaymentDetailSerializer(
                    EduPayment.objects.select_related('student__user', 'group').get(id=id)
                ).data
            )

        except Exception as e:
            logger.error(f"EduPaymentUpdateView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# DELETE
# ─────────────────────────────────────────────────────────────
class EduPaymentDeleteView(APIView):
    """DELETE /education/payments/<id>/delete/"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            if not request.user.has_permission('payment.delete'):
                return CustomResponse.forbidden()

            payment = EduPayment.objects.filter(id=id).first()
            if not payment:
                return CustomResponse.not_found()

            if payment.status == 'paid':
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="To'langan to'lovni o'chirish mumkin emas",
                    status_code=400
                )

            payment.delete()
            return CustomResponse.success(data={"id": id})

        except Exception as e:
            logger.error(f"EduPaymentDeleteView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# STATUS UPDATE
# ─────────────────────────────────────────────────────────────
class EduPaymentStatusUpdateView(APIView):
    """PATCH /education/payments/<id>/status/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            if not request.user.has_permission('payment.update'):
                return CustomResponse.forbidden()

            payment = EduPayment.objects.select_related(
                'student__user', 'group'
            ).filter(id=id).first()

            if not payment:
                return CustomResponse.not_found()

            serializer = EduPaymentStatusUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            new_status = data['status']

            # Naqd/qo'lda to'lov → to'g'ridan paid
            if payment.provider in ('cash', 'manual'):
                new_status = 'paid'

            payment.status = new_status
            update_fields = ['status']

            if new_status == 'paid':
                if not payment.paid_at:
                    payment.paid_at = timezone.now()
                    update_fields.append('paid_at')
                # Muddati o'tgan belgisini olib tashlash
                if payment.is_overdue:
                    payment.is_overdue = False
                    update_fields.append('is_overdue')

            if data.get('transaction_id'):
                payment.transaction_id = data['transaction_id']
                update_fields.append('transaction_id')

            if data.get('notes'):
                meta = payment.meta or {}
                meta['notes'] = data['notes']
                payment.meta = meta
                update_fields.append('meta')

            update_fields.append('updated_at')
            payment.save(update_fields=update_fields)

            # To'lov tasdiqlash SMSi yuborish
            if new_status == 'paid':
                try:
                    from apps.education.payments.tasks import send_payment_confirmation
                    send_payment_confirmation.delay(
                        payment_id=payment.id,
                        payment_type='education'
                    )
                except Exception as sms_err:
                    logger.warning(f"SMS yuborishda xato: {sms_err}")

            return CustomResponse.success(
                data=EduPaymentDetailSerializer(payment).data
            )

        except Exception as e:
            logger.error(f"EduPaymentStatusUpdateView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# STUDENT PAYMENTS
# ─────────────────────────────────────────────────────────────
class EduStudentPaymentsView(APIView):
    """
    GET /education/payments/student/<student_id>/
    Bitta talabaning barcha to'lovlari
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, student_id):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            from apps.education.students.models.student import Student
            student = Student.objects.filter(id=student_id).first()
            if not student:
                return CustomResponse.not_found()

            qs = EduPayment.objects.filter(student_id=student_id).select_related(
                'student__user', 'group'
            ).order_by('-month')

            status = request.query_params.get('status')
            group_id = request.query_params.get('group_id')

            if status:
                qs = qs.filter(status=status)
            if group_id:
                qs = qs.filter(group_id=group_id)

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            serializer = EduPaymentListSerializer(page, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))

        except Exception as e:
            logger.error(f"EduStudentPaymentsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# STUDENT PAYMENT SUMMARY
# ─────────────────────────────────────────────────────────────
class EduStudentPaymentSummaryView(APIView):
    """
    GET /education/payments/student/<student_id>/summary/
    Talabaning to'lov xulosasi (umumiy statistika)
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, student_id):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            from apps.education.students.models.student import Student
            student = Student.objects.select_related('user').filter(id=student_id).first()
            if not student:
                return CustomResponse.not_found()

            qs = EduPayment.objects.filter(student_id=student_id)

            data = {
                'student_id': student_id,
                'student_name': student.user.get_full_name() if student.user else '',
                'total_amount': qs.aggregate(s=Sum('amount'))['s'] or Decimal('0'),
                'paid_amount': qs.filter(status='paid').aggregate(s=Sum('amount'))['s'] or Decimal('0'),
                'pending_amount': qs.filter(status='pending').aggregate(s=Sum('amount'))['s'] or Decimal('0'),
                'overdue_count': qs.filter(is_overdue=True).count(),
                'paid_count': qs.filter(status='paid').count(),
                'pending_count': qs.filter(status='pending').count(),
            }

            return CustomResponse.success(
                data=EduStudentPaymentSummarySerializer(data).data
            )

        except Exception as e:
            logger.error(f"EduStudentPaymentSummaryView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# GROUP PAYMENTS
# ─────────────────────────────────────────────────────────────
class EduGroupPaymentsView(APIView):
    """
    GET /education/payments/group/<group_id>/
    Bitta guruhning to'lovlari
    Query params: month=YYYY-MM-DD, status
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, group_id):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            from apps.education.groups.models.group import Group
            group = Group.objects.filter(id=group_id).first()
            if not group:
                return CustomResponse.not_found()

            qs = EduPayment.objects.filter(group_id=group_id).select_related(
                'student__user', 'group'
            ).order_by('-month', 'student__user__first_name')

            month = request.query_params.get('month')
            status = request.query_params.get('status')

            if month:
                qs = qs.filter(month=month)
            if status:
                qs = qs.filter(status=status)

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            serializer = EduPaymentListSerializer(page, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))

        except Exception as e:
            logger.error(f"EduGroupPaymentsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# GROUP PAYMENT SUMMARY (by month)
# ─────────────────────────────────────────────────────────────
class EduGroupPaymentSummaryView(APIView):
    """
    GET /education/payments/group/<group_id>/summary/
    Guruhning oy bo'yicha to'lov statistikasi
    Query param: month=YYYY-MM-DD
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, group_id):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            from apps.education.groups.models.group import Group
            group = Group.objects.filter(id=group_id).first()
            if not group:
                return CustomResponse.not_found()

            month_param = request.query_params.get('month')
            if month_param:
                month = month_param
            else:
                today = timezone.now().date()
                month = today.replace(day=1)

            qs = EduPayment.objects.filter(group_id=group_id, month=month)
            total = qs.count()
            paid = qs.filter(status='paid').count()
            pending = qs.filter(status='pending').count()
            overdue = qs.filter(is_overdue=True).count()
            total_amount = qs.aggregate(s=Sum('amount'))['s'] or Decimal('0')
            paid_amount = qs.filter(status='paid').aggregate(s=Sum('amount'))['s'] or Decimal('0')
            collection_rate = (paid / total * 100) if total > 0 else 0.0

            data = {
                'group_id': group.id,
                'group_name': group.name,
                'month': month,
                'total_students': total,
                'paid_count': paid,
                'pending_count': pending,
                'overdue_count': overdue,
                'total_amount': total_amount,
                'paid_amount': paid_amount,
                'collection_rate': round(collection_rate, 2),
            }

            return CustomResponse.success(
                data=EduGroupPaymentSummarySerializer(data).data
            )

        except Exception as e:
            logger.error(f"EduGroupPaymentSummaryView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# OVERDUE PAYMENTS
# ─────────────────────────────────────────────────────────────
class EduOverduePaymentsView(APIView):
    """
    GET /education/payments/overdue/
    Muddati o'tgan barcha to'lovlar
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('payment.view'):
                return CustomResponse.forbidden()

            qs = EduPayment.objects.filter(
                is_overdue=True
            ).select_related('student__user', 'group').order_by('-month')

            group_id = request.query_params.get('group_id')
            student_id = request.query_params.get('student_id')
            month_from = request.query_params.get('month_from')
            month_to = request.query_params.get('month_to')

            if group_id:
                qs = qs.filter(group_id=group_id)
            if student_id:
                qs = qs.filter(student_id=student_id)
            if month_from:
                qs = qs.filter(month__gte=month_from)
            if month_to:
                qs = qs.filter(month__lte=month_to)

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            serializer = EduPaymentListSerializer(page, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))

        except Exception as e:
            logger.error(f"EduOverduePaymentsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# PAYMENT STATS
# ─────────────────────────────────────────────────────────────
class EduPaymentStatsView(APIView):
    """
    GET /education/payments/stats/
    Umumiy statistika
    Query params: group_id, month_from, month_to
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.has_permission('payment.stats'):
                return CustomResponse.forbidden()

            qs = EduPayment.objects.all()

            group_id = request.query_params.get('group_id')
            month_from = request.query_params.get('month_from')
            month_to = request.query_params.get('month_to')

            if group_id:
                qs = qs.filter(group_id=group_id)
            if month_from:
                qs = qs.filter(month__gte=month_from)
            if month_to:
                qs = qs.filter(month__lte=month_to)

            total_amount = qs.aggregate(s=Sum('amount'))['s'] or Decimal('0')
            paid_amount = qs.filter(status='paid').aggregate(s=Sum('amount'))['s'] or Decimal('0')
            pending_amount = qs.filter(status='pending').aggregate(s=Sum('amount'))['s'] or Decimal('0')

            by_provider = {}
            for provider in ['payme', 'click', 'uzcard', 'cash', 'manual', 'transfer']:
                amt = qs.filter(provider=provider, status='paid').aggregate(
                    s=Sum('amount')
                )['s'] or Decimal('0')
                by_provider[provider] = str(amt)

            total_count = qs.count()
            paid_count = qs.filter(status='paid').count()
            collection_rate = (paid_count / total_count * 100) if total_count > 0 else 0.0

            return CustomResponse.success(data={
                'total_amount': str(total_amount),
                'paid_amount': str(paid_amount),
                'pending_amount': str(pending_amount),
                'overdue_amount': str(
                    qs.filter(is_overdue=True).aggregate(s=Sum('amount'))['s'] or Decimal('0')
                ),
                'by_provider': by_provider,
                'count': {
                    'total': total_count,
                    'paid': paid_count,
                    'pending': qs.filter(status='pending').count(),
                    'overdue': qs.filter(is_overdue=True).count(),
                    'cancelled': qs.filter(status='cancelled').count(),
                },
                'collection_rate': round(collection_rate, 2),
            })

        except Exception as e:
            logger.error(f"EduPaymentStatsView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )


# ─────────────────────────────────────────────────────────────
# BULK CREATE (guruh uchun bir oyda barcha to'lovlar)
# ─────────────────────────────────────────────────────────────
class EduBulkPaymentCreateView(APIView):
    """
    POST /education/payments/bulk-create/
    Guruhning barcha faol talabalari uchun bir oyda to'lov yaratish.
    Body: { group_id, month, amount, provider }
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not request.user.has_permission('payment.create'):
                return CustomResponse.forbidden()

            group_id = request.data.get('group_id')
            month_raw = request.data.get('month')
            amount = request.data.get('amount')
            provider = request.data.get('provider', 'cash')

            if not all([group_id, month_raw, amount]):
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="group_id, month, amount majburiy",
                    status_code=400
                )

            from apps.education.groups.models.group_student import GroupStudent
            from datetime import date

            # Month normallashtirish
            try:
                if isinstance(month_raw, str):
                    from datetime import datetime
                    month = datetime.strptime(month_raw[:10], '%Y-%m-%d').date().replace(day=1)
                else:
                    month = month_raw
            except (ValueError, AttributeError):
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="month formati YYYY-MM-DD bo'lishi kerak",
                    status_code=400
                )

            # Faol talabalar
            active_memberships = GroupStudent.objects.filter(
                group_id=group_id, is_active=True
            ).select_related('student')

            if not active_memberships.exists():
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    errors="Guruhda faol talabalar topilmadi",
                    status_code=400
                )

            created = []
            skipped = []

            for membership in active_memberships:
                student = membership.student
                # Duplikat tekshirish
                exists = EduPayment.objects.filter(
                    student=student,
                    group_id=group_id,
                    month=month
                ).exists()

                if exists:
                    skipped.append(student.id)
                    continue

                payment = EduPayment.objects.create(
                    student=student,
                    group_id=group_id,
                    month=month,
                    amount=amount,
                    provider=provider,
                    status='pending',
                )
                created.append(payment.id)

            return CustomResponse.success(
                data={
                    'created_count': len(created),
                    'skipped_count': len(skipped),
                    'created_payment_ids': created,
                    'skipped_student_ids': skipped,
                },
                status_code=201
            )

        except Exception as e:
            logger.error(f"EduBulkPaymentCreateView error: {e}")
            return CustomResponse.error(
                message_key="INTERNAL_ERROR",
                context={"error": str(e)},
                status_code=500
            )
