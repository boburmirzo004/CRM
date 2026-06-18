from django.db import models

from apps.shared.models.models import BaseModel
from .patient import Patient


class MedicalHistory(BaseModel):
    """
    Bemorning tibbiy tarixi — har bir tashrif/diagnoz uchun alohida yozuv.
    Frontend da bemor kartasida ko'rsatiladi.
    """
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name='medical_history',
        verbose_name="Bemor"
    )
    doctor = models.ForeignKey(
        'clinic_doctors.Doctor',
        on_delete=models.SET_NULL,
        null=True,
        related_name='treated_histories',
        verbose_name="Shifokor"
    )
    diagnosis = models.CharField(max_length=500, verbose_name="Tashxis")
    icd_code = models.CharField(max_length=20, blank=True, verbose_name="ICD-10 kodi")
    treatment = models.TextField(blank=True, verbose_name="Davolash tartibi")
    date = models.DateField(verbose_name="Sana")
    notes = models.TextField(blank=True, verbose_name="Izohlar")

    class Meta:
        db_table = 'medical_history'
        verbose_name = "Tibbiy tarix"
        verbose_name_plural = "Tibbiy tarixlar"
        ordering = ['-date', '-created_at']
        indexes = [
            models.Index(fields=['patient', 'date'], name='history_patient_date_idx'),
            models.Index(fields=['doctor'], name='history_doctor_idx'),
        ]

    def __str__(self):
        return f"{self.patient.full_name} — {self.diagnosis} ({self.date})"
