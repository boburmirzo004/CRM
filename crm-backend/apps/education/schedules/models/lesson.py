from django.db import models

from apps.shared.models.models import BaseModel
from .schedule import Schedule


class Lesson(BaseModel):
    """
    Bitta dars — schedule asosida yaratilgan konkret sana va mavzu.
    Davomat va baholar shu modelga bog'lanadi.
    """
    schedule = models.ForeignKey(
        Schedule,
        on_delete=models.CASCADE,
        related_name='lessons',
        verbose_name="Jadval"
    )
    date = models.DateField(db_index=True, verbose_name="Sana")
    topic = models.CharField(max_length=500, blank=True, verbose_name="Mavzu")
    homework = models.TextField(blank=True, verbose_name="Uy vazifasi")
    materials = models.ForeignKey(
        'shared.Media',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='lesson_materials',
        verbose_name="Dars materiali"
    )
    is_done = models.BooleanField(
        default=False,
        db_index=True,
        verbose_name="O'tildi"
    )
    notes = models.TextField(blank=True, verbose_name="O'qituvchi izohi")

    class Meta:
        db_table = 'lessons'
        verbose_name = "Dars"
        verbose_name_plural = "Darslar"
        unique_together = ['schedule', 'date']
        ordering = ['-date']
        indexes = [
            models.Index(fields=['date', 'is_done'], name='lesson_date_done_idx'),
            models.Index(fields=['schedule', 'date'], name='lesson_schedule_date_idx'),
        ]

    def __str__(self):
        return f"{self.schedule.group.name} — {self.date} | {self.topic or 'Mavzusiz'}"
