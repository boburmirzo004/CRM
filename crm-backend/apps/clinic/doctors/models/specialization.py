from django.db import models

from apps.shared.models.models import BaseModel


class Specialization(BaseModel):
    """
    Shifokor mutaxassisligi.
    Masalan: Kardiolog, Nevrolog, Terapevt...
    """
    name = models.CharField(
        max_length=150,
        unique=True,
        db_index=True,
        verbose_name="Mutaxassislik nomi"
    )
    code = models.CharField(
        max_length=30,
        unique=True,
        db_index=True,
        verbose_name="Kod"
    )
    description = models.TextField(
        blank=True,
        verbose_name="Tavsif"
    )
    icon = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Icon nomi (frontend uchun)"
    )
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'specializations'
        verbose_name = "Mutaxassislik"
        verbose_name_plural = "Mutaxassisliklar"
        ordering = ['name']

    def __str__(self):
        return self.name
