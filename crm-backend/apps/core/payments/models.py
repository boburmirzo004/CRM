from django.db import models

from apps.shared.payments.models import AbstractPayment


class ClinicPayment(AbstractPayment):
    """
    Klinika to'lovi — qabul (Appointment) uchun to'lov.
    Appointment.payment FK orqali bog'lanadi.
    """
    # Appointment shu modeldagi OneToOne dan bog'lanadi (related_name='payment')
    # Circular import oldini olish uchun bu yerda FK qo'shmaymiz
    description = models.TextField(blank=True, verbose_name="Izoh")

    class Meta:
        db_table = 'clinic_payments'
        verbose_name = "Klinika to'lovi"
        verbose_name_plural = "Klinika to'lovlari"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status'], name='clinic_pay_status_idx'),
            models.Index(fields=['provider'], name='clinic_pay_provider_idx'),
        ]

    def __str__(self):
        return f"Klinika to'lovi #{self.id}: {self.amount:,.0f} so'm [{self.get_status_display()}]"
