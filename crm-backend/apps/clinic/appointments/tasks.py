from celery import shared_task
import logging

logger = logging.getLogger(__name__)


@shared_task
def send_appointment_reminders():
    """
    Ertangi qabullar uchun SMS eslatma yuborish.
    Har kuni soat 08:00 da ishga tushadi.
    """
    from django.utils import timezone
    from datetime import timedelta
    from apps.clinic.appointments.models.appointment import Appointment
    from apps.core.users.tasks import send_sms_task

    tomorrow = timezone.now().date() + timedelta(days=1)
    appointments = Appointment.objects.filter(
        scheduled_at__date=tomorrow,
        status='confirmed',
        reminder_sent=False
    ).select_related('patient', 'doctor__user')

    count = 0
    for appointment in appointments:
        try:
            patient_phone = appointment.patient.phone
            doctor_name = appointment.doctor.user.get_full_name()
            time_str = appointment.scheduled_at.strftime('%H:%M')
            date_str = appointment.scheduled_at.strftime('%d.%m.%Y')

            message = (
                f"Eslatma: {date_str} kuni soat {time_str} da "
                f"Dr. {doctor_name} bilan qabulingiz bor."
            )

            send_sms_task.delay(
                phone_number=patient_phone,
                code=message
            )

            appointment.reminder_sent = True
            appointment.save(update_fields=['reminder_sent'])
            count += 1

        except Exception as e:
            logger.error(f"Reminder xato {appointment.id}: {e}")

    logger.info(f"Reminder yuborildi: {count} ta")
    return count


@shared_task
def cancel_no_show_appointments():
    """
    Vaqti o'tib ketgan va hali confirmed turgan
    qabullarni no_show ga o'tkazish.
    Har soat ishga tushadi.
    """
    from django.utils import timezone
    from datetime import timedelta
    from apps.clinic.appointments.models.appointment import Appointment

    threshold = timezone.now() - timedelta(hours=1)
    updated = Appointment.objects.filter(
        scheduled_at__lt=threshold,
        status='confirmed'
    ).update(status='no_show')

    logger.info(f"No-show qilingan qabullar: {updated} ta")
    return updated


@shared_task
def send_appointment_confirmation(appointment_id: int):
    """
    Qabul yaratilganda darhol SMS tasdiqlash yuborish.
    AppointmentCreateView dan chaqiriladi.
    """
    try:
        from apps.clinic.appointments.models.appointment import Appointment
        from apps.core.users.tasks import send_sms_task

        appointment = Appointment.objects.select_related(
            'patient', 'doctor__user'
        ).get(id=appointment_id)

        patient_phone = appointment.patient.phone
        doctor_name = appointment.doctor.user.get_full_name()
        time_str = appointment.scheduled_at.strftime('%H:%M')
        date_str = appointment.scheduled_at.strftime('%d.%m.%Y')

        message = (
            f"Qabul tasdiqlandi: {date_str} soat {time_str} da "
            f"Dr. {doctor_name} bilan. "
            f"Bekor qilish uchun administratorga murojaat qiling."
        )

        send_sms_task.delay(
            phone_number=patient_phone,
            code=message
        )

    except Exception as e:
        logger.error(f"Confirmation SMS xato {appointment_id}: {e}")


@shared_task
def send_appointment_cancellation(appointment_id: int):
    """
    Qabul bekor qilinganda SMS yuborish.
    AppointmentCancelView dan chaqiriladi.
    """
    try:
        from apps.clinic.appointments.models.appointment import Appointment
        from apps.core.users.tasks import send_sms_task

        appointment = Appointment.objects.select_related(
            'patient', 'doctor__user'
        ).get(id=appointment_id)

        patient_phone = appointment.patient.phone
        doctor_name = appointment.doctor.user.get_full_name()
        time_str = appointment.scheduled_at.strftime('%H:%M')
        date_str = appointment.scheduled_at.strftime('%d.%m.%Y')

        message = (
            f"Qabulingiz bekor qilindi: {date_str} soat {time_str} da "
            f"Dr. {doctor_name} bilan bo'lishi kerak edi."
        )

        send_sms_task.delay(
            phone_number=patient_phone,
            code=message
        )

    except Exception as e:
        logger.error(f"Cancellation SMS xato {appointment_id}: {e}")
