from celery import shared_task
import logging

logger = logging.getLogger(__name__)

@shared_task
def check_overdue_payments():
    """
    Muddati o'tgan ta'lim to'lovlarini belgilash.
    Har kuni soat 09:00 da ishga tushadi.
    """
    from django.utils import timezone
    from apps.education.payments.models import EduPayment

    today = timezone.now().date()
    updated = EduPayment.objects.filter(
        status='pending',
        month__lt=today.replace(day=1),
        is_overdue=False
    ).update(is_overdue=True)

    logger.info(f"Overdue belgilandi: {updated} ta")
    return updated

@shared_task
def send_overdue_payment_notifications():
    """
    Muddati o'tgan to'lovlar uchun SMS yuborish.
    Har kuni soat 09:00 da ishga tushadi.
    """
    from django.utils import timezone
    from apps.education.payments.models import EduPayment
    from apps.core.users.tasks import send_sms_task

    today = timezone.now().date()
    overdue_payments = EduPayment.objects.filter(
        status='pending',
        month__lt=today.replace(day=1),
        is_overdue=True
    ).select_related('student__user', 'group')

    count = 0
    for payment in overdue_payments:
        try:
            student_phone = payment.student.phone
            group_name = payment.group.name
            month_str = payment.month.strftime('%B %Y')
            amount = payment.amount

            message = (
                f"Hurmatli {payment.student.user.get_full_name()}, "
                f"{group_name} guruhi uchun {month_str} oylik "
                f"to'lov ({amount:,.0f} so'm) hali amalga oshirilmagan."
            )

            send_sms_task.delay(
                phone_number=student_phone,
                code=message
            )
            count += 1

        except Exception as e:
            logger.error(f"Overdue SMS xato {payment.id}: {e}")

    logger.info(f"Overdue SMS yuborildi: {count} ta")
    return count

@shared_task
def send_payment_confirmation(payment_id: int, payment_type: str):
    """
    To'lov amalga oshirilganda SMS tasdiqlash.
    PaymentStatusUpdateView dan chaqiriladi.
    """
    try:
        from apps.core.users.tasks import send_sms_task

        if payment_type == 'clinic':
            from apps.core.payments.models import ClinicPayment
            payment = ClinicPayment.objects.select_related(
                'appointment__patient',
                'appointment__doctor__user'
            ).get(id=payment_id)
            phone = payment.appointment.patient.phone
            message = (
                f"To'lov qabul qilindi: "
                f"{payment.amount:,.0f} so'm. "
                f"Rahmat!"
            )
        else:
            from apps.education.payments.models import EduPayment
            payment = EduPayment.objects.select_related(
                'student', 'group'
            ).get(id=payment_id)
            phone = payment.student.phone
            month_str = payment.month.strftime('%B %Y')
            message = (
                f"To'lov qabul qilindi: "
                f"{payment.group.name} guruhi, "
                f"{month_str}, "
                f"{payment.amount:,.0f} so'm. "
                f"Rahmat!"
            )

        send_sms_task.delay(phone_number=phone, code=message)

    except Exception as e:
        logger.error(f"Payment confirmation SMS xato {payment_id}: {e}")
