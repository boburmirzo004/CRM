from celery import shared_task
from django.core.cache import cache
import logging

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=10)
def send_sms_task(self, phone_number: str, code: str):
    """
    SMS yuborish background task.
    Muvaffaqiyatsiz bo'lsa 10 soniyadan keyin qayta urinadi (max 3 marta).
    """
    try:
        from apps.shared.integrations.sms.eskiz import EskizSMS
        sms = EskizSMS()
        message = f"CRM tizimiga kirish kodi: {code}\nKod 2 daqiqa amal qiladi."
        sms.send(phone=phone_number, message=message)
        logger.info(f"SMS yuborildi: {phone_number}")
    except Exception as exc:
        logger.error(f"SMS xato: {phone_number}, {exc}")
        raise self.retry(exc=exc)


@shared_task
def cleanup_expired_verification_codes():
    """
    Muddati o'tgan tasdiqlash kodlarini o'chirish.
    Har kuni soat 03:00 da ishga tushadi.
    """
    from django.utils import timezone
    from datetime import timedelta
    from apps.core.users.models.users import VerificationCode

    threshold = timezone.now() - timedelta(minutes=10)
    deleted_count, _ = VerificationCode.objects.filter(
        created_at__lt=threshold,
        is_used=False
    ).delete()
    logger.info(f"O'chirilgan kodlar: {deleted_count}")
    return deleted_count


@shared_task
def cleanup_expired_devices():
    """
    Muddati o'tgan device sessionlarini o'chirish.
    Har kuni soat 02:00 da ishga tushadi.
    """
    from apps.core.users.models.device import Device
    deleted_count, _ = Device.cleanup_expired_sessions()
    logger.info(f"O'chirilgan devicelar: {deleted_count}")
    return deleted_count


@shared_task
def cleanup_expired_token_blocklist():
    """
    Muddati o'tgan bloklangan tokenlarni o'chirish.
    Har soat ishga tushadi.
    """
    from apps.core.users.models.device import TokenBlocklist
    deleted_count = TokenBlocklist.cleanup_expired()
    logger.info(f"O'chirilgan tokenlar: {deleted_count}")
    return deleted_count
