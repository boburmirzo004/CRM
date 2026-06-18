from django.db import models

from apps.shared.payments.models import AbstractPayment


class EduPayment(AbstractPayment):
    """
    Ta'lim markazi to'lovi — o'quvchining oylik to'lovi.
    Guruh va oy bo'yicha kuzatiladi.
    Celery task orqali muddati o'tgan to'lovlar aniqlanadi.
    """
    student = models.ForeignKey(
        'edu_students.Student',
        on_delete=models.PROTECT,
        related_name='payments',
        verbose_name="O'quvchi"
    )
    group = models.ForeignKey(
        'edu_groups.Group',
        on_delete=models.PROTECT,
        related_name='payments',
        verbose_name="Guruh"
    )
    # To'lov qaysi oy uchun (YYYY-MM-01 formatida)
    month = models.DateField(db_index=True, verbose_name="To'lov oyi")
    is_overdue = models.BooleanField(
        default=False,
        db_index=True,
        verbose_name="Muddati o'tganmi"
    )
    description = models.TextField(blank=True, verbose_name="Izoh")

    class Meta:
        db_table = 'edu_payments'
        verbose_name = "Ta'lim to'lovi"
        verbose_name_plural = "Ta'lim to'lovlari"
        unique_together = ['student', 'group', 'month']
        ordering = ['-month', '-created_at']
        indexes = [
            models.Index(fields=['student', 'month'], name='edu_pay_student_month_idx'),
            models.Index(fields=['status', 'is_overdue'], name='edu_pay_status_overdue_idx'),
            models.Index(fields=['group', 'month'], name='edu_pay_group_month_idx'),
        ]

    def __str__(self):
        return (
            f"{self.student} | {self.group.name} | "
            f"{self.month:%Y-%m} | {self.amount:,.0f} so'm [{self.get_status_display()}]"
        )
