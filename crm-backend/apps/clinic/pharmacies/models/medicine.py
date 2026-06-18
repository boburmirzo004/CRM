from django.db import models

from apps.shared.models.models import BaseModel


class Medicine(BaseModel):
    """
    Dori-darmon ro'yxati. Retsept yozishda tanlanadi.
    Pharmacy modulida sotiladigan dorining asosiy modeli.
    """

    class Unit(models.TextChoices):
        TABLET = 'tablet', 'Tabletka'
        CAPSULE = 'capsule', 'Kapsul'
        ML = 'ml', 'ml'
        MG = 'mg', 'mg'
        AMPOULE = 'ampoule', 'Ampula'
        SUPPOSITORY = 'suppository', 'Supp'
        CREAM = 'cream', 'Krem'
        DROPS = 'drops', 'Tomchi'
        SYRUP = 'syrup', 'Sirop'
        OTHER = 'other', 'Boshqa'

    name = models.CharField(max_length=300, db_index=True, verbose_name="Dori nomi")
    generic_name = models.CharField(max_length=300, blank=True, verbose_name="Generik nomi")
    manufacturer = models.CharField(max_length=200, blank=True, verbose_name="Ishlab chiqaruvchi")
    unit = models.CharField(
        max_length=20,
        choices=Unit.choices,
        default=Unit.TABLET,
        verbose_name="O'lchov birligi"
    )
    description = models.TextField(blank=True, verbose_name="Tavsif")
    contraindications = models.TextField(blank=True, verbose_name="Qarshi ko'rsatmalar")
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'medicines'
        verbose_name = "Dori"
        verbose_name_plural = "Dorilar"
        ordering = ['name']
        indexes = [
            models.Index(fields=['name'], name='medicine_name_idx'),
            models.Index(fields=['is_active'], name='medicine_active_idx'),
        ]

    def __str__(self):
        return f"{self.name} ({self.get_unit_display()})"
