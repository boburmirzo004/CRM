from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models

from apps.shared.models.models import BaseModel
from .doctor import Doctor


class DoctorRating(BaseModel):
    """
    Bemorlarning shifokorlarga qo'ygan reytinglari.
    Frontend sahifalarda ko'rsatish uchun ishlatiladi.
    """
    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name='ratings',
        verbose_name="Shifokor"
    )
    # Patient modeliga lazy string reference — circular import oldini olish uchun
    patient = models.ForeignKey(
        'clinic_patients.Patient',
        on_delete=models.SET_NULL,
        null=True,
        related_name='doctor_ratings',
        verbose_name="Bemor"
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        verbose_name="Reyting (1-5)"
    )
    comment = models.TextField(blank=True, verbose_name="Izoh")
    is_anonymous = models.BooleanField(
        default=False,
        verbose_name="Anonim"
    )

    class Meta:
        db_table = 'doctor_ratings'
        verbose_name = "Shifokor reytingi"
        verbose_name_plural = "Shifokor reytinglari"
        unique_together = ['doctor', 'patient']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.doctor} — {self.rating}★"
