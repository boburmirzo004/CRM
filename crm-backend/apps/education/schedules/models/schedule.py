from django.db import models

from apps.shared.models.models import BaseModel


class Schedule(BaseModel):
    """
    Guruhning haftalik dars jadvali.
    Qaysi kuni, qaysi vaqtda dars bo'lishi.
    """
    DAYS = [
        (0, 'Dushanba'),
        (1, 'Seshanba'),
        (2, 'Chorshanba'),
        (3, 'Payshanba'),
        (4, 'Juma'),
        (5, 'Shanba'),
        (6, 'Yakshanba'),
    ]

    group = models.ForeignKey(
        'edu_groups.Group',
        on_delete=models.CASCADE,
        related_name='schedules',
        verbose_name="Guruh"
    )
    day = models.PositiveSmallIntegerField(choices=DAYS, verbose_name="Kun")
    start_time = models.TimeField(verbose_name="Boshlanish")
    end_time = models.TimeField(verbose_name="Tugash")
    room = models.CharField(max_length=50, blank=True, verbose_name="Xona/Sinf")
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'edu_schedules'
        verbose_name = "Dars jadvali"
        verbose_name_plural = "Dars jadvallari"
        unique_together = ['group', 'day', 'start_time']
        ordering = ['day', 'start_time']
        indexes = [
            models.Index(fields=['group', 'day'], name='sch_group_day_idx'),
        ]

    def __str__(self):
        return f"{self.group.name} — {self.get_day_display()}: {self.start_time}-{self.end_time}"
