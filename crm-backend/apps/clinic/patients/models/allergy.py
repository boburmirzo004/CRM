from django.db import models

from apps.shared.models.models import BaseModel
from .patient import Patient


class Allergy(BaseModel):
    """
    Bemorning allergilari.
    Retsept yozishda dori allergiyasi borligini ogohlantirish uchun ishlatiladi.
    """

    class Severity(models.TextChoices):
        MILD = 'mild', 'Yengil'
        MODERATE = 'moderate', "O'rtacha"
        SEVERE = 'severe', "Og'ir"
        LIFE_THREATENING = 'life_threatening', "Hayot uchun xavfli"

    class AllergyType(models.TextChoices):
        DRUG = 'drug', 'Dori'
        FOOD = 'food', 'Oziq-ovqat'
        ENVIRONMENTAL = 'environmental', "Atrof-muhit"
        CONTACT = 'contact', 'Kontakt'
        OTHER = 'other', 'Boshqa'

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name='allergies',
        verbose_name="Bemor"
    )
    allergen = models.CharField(max_length=200, verbose_name="Allergiya sababi")
    allergy_type = models.CharField(
        max_length=20,
        choices=AllergyType.choices,
        default=AllergyType.OTHER,
        verbose_name="Turi"
    )
    severity = models.CharField(
        max_length=20,
        choices=Severity.choices,
        default=Severity.MILD,
        db_index=True,
        verbose_name="Darajasi"
    )
    reaction = models.TextField(blank=True, verbose_name="Reaktsiya tavsifi")
    is_active = models.BooleanField(default=True, verbose_name="Hozir ham faolmi")

    class Meta:
        db_table = 'allergies'
        verbose_name = "Allergiya"
        verbose_name_plural = "Allergiyalar"
        ordering = ['-severity', '-created_at']
        indexes = [
            models.Index(fields=['patient', 'is_active'], name='allergy_patient_idx'),
            models.Index(fields=['severity'], name='allergy_severity_idx'),
        ]

    def __str__(self):
        return f"{self.patient.full_name} — {self.allergen} ({self.get_severity_display()})"
