from django.db import models

from apps.shared.models.models import BaseModel


class AbstractPayment(BaseModel):
    """
    Barcha to'lovlar uchun umumiy (abstract) model.
    ClinicPayment va EduPayment shu modeldan vorislik oladi.
    To'g'ridan-to'g'ri ishlatilmaydi — abstract=True.
    """

    class Status(models.TextChoices):
        PENDING = 'pending', 'Kutilmoqda'
        PROCESSING = 'processing', 'Jarayonda'
        PAID = 'paid', "To'landi"
        FAILED = 'failed', 'Muvaffaqiyatsiz'
        CANCELLED = 'cancelled', 'Bekor qilindi'
        REFUNDED = 'refunded', 'Qaytarildi'

    class Provider(models.TextChoices):
        PAYME = 'payme', 'Payme'
        CLICK = 'click', 'Click'
        UZCARD = 'uzcard', 'Uzcard'
        CASH = 'cash', 'Naqd'
        MANUAL = 'manual', 'Qo\'lda'
        TRANSFER = 'transfer', "Bank o'tkazmasi"

    amount = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        verbose_name="Summa (so'm)"
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
        verbose_name="Holat"
    )
    provider = models.CharField(
        max_length=20,
        choices=Provider.choices,
        db_index=True,
        verbose_name="Provayder"
    )
    # To'lov tizimidan kelgan ID
    transaction_id = models.CharField(
        max_length=255,
        blank=True,
        db_index=True,
        verbose_name="Tranzaksiya ID"
    )
    paid_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="To'langan vaqt"
    )
    # Qo'shimcha ma'lumotlar (to'lov tizimidan kelgan response va hokazo)
    meta = models.JSONField(
        default=dict,
        blank=True,
        verbose_name="Meta ma'lumotlar"
    )

    class Meta:
        abstract = True
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_provider_display()} | {self.amount:,.0f} so'm | {self.get_status_display()}"

    @property
    def is_paid(self):
        return self.status == self.Status.PAID
