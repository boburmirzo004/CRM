from django.db import models

from apps.shared.models.models import BaseModel
from .student import Student


class Parent(BaseModel):
    """
    O'quvchining ota-onasi / vasiysi.
    SMS bildirishnomalar va to'lov uchun aloqa ma'lumotlari.
    """

    class Relation(models.TextChoices):
        FATHER = 'father', 'Ota'
        MOTHER = 'mother', 'Ona'
        GUARDIAN = 'guardian', 'Vasiy'
        OTHER = 'other', 'Boshqa'

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name='parents',
        verbose_name="O'quvchi"
    )
    full_name = models.CharField(max_length=200, verbose_name="To'liq ism")
    phone = models.CharField(max_length=20, db_index=True, verbose_name="Telefon")
    relation = models.CharField(
        max_length=20,
        choices=Relation.choices,
        default=Relation.FATHER,
        verbose_name="Aloqa turi"
    )
    is_primary = models.BooleanField(
        default=True,
        verbose_name="Asosiy aloqa"
    )

    class Meta:
        db_table = 'parents'
        verbose_name = "Ota-ona"
        verbose_name_plural = "Ota-onalar"
        ordering = ['-is_primary', 'full_name']
        indexes = [
            models.Index(fields=['student', 'is_primary'], name='parent_student_primary_idx'),
        ]

    def __str__(self):
        return f"{self.full_name} ({self.get_relation_display()}) → {self.student}"
