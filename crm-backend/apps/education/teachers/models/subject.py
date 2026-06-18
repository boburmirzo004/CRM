from django.db import models

from apps.shared.models.models import BaseModel


class Subject(BaseModel):
    """
    Fan / Kurs — o'qituvchi o'qitadigan fan.
    Masalan: Matematika, Ingliz tili, Python...
    """
    name = models.CharField(max_length=200, unique=True, db_index=True, verbose_name="Fan nomi")
    code = models.CharField(max_length=30, unique=True, verbose_name="Kod")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    icon = models.CharField(max_length=100, blank=True, verbose_name="Icon")
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'subjects'
        verbose_name = "Fan"
        verbose_name_plural = "Fanlar"
        ordering = ['name']

    def __str__(self):
        return self.name
