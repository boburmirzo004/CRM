from django.db import models

from apps.shared.models.models import BaseModel
from .prescription import Prescription


class PrescriptionItem(BaseModel):
    """
    Retseptdagi har bir dori — qanday dozada, necha kun ichish kerakligi.
    Har bir Prescription uchun bir nechta PrescriptionItem bo'lishi mumkin.
    """
    prescription = models.ForeignKey(
        Prescription,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name="Retsept"
    )
    medicine = models.ForeignKey(
        'clinic_pharmacies.Medicine',
        on_delete=models.PROTECT,
        related_name='prescription_items',
        verbose_name="Dori"
    )
    dosage = models.CharField(
        max_length=200,
        verbose_name="Doza",
        help_text="Masalan: '1 ta kuniga 3 marta ovqatdan keyin'"
    )
    duration = models.CharField(
        max_length=100,
        verbose_name="Davomiyligi",
        help_text="Masalan: '7 kun' yoki '1 oy'"
    )
    quantity = models.PositiveSmallIntegerField(
        default=1,
        verbose_name="Umumiy miqdor (dona/ml)"
    )
    notes = models.TextField(blank=True, verbose_name="Qo'shimcha izoh")

    class Meta:
        db_table = 'prescription_items'
        verbose_name = "Retsept elementi"
        verbose_name_plural = "Retsept elementlari"
        ordering = ['created_at']

    def __str__(self):
        return f"{self.medicine.name} — {self.dosage}"
