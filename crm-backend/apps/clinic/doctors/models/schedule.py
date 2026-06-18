from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models

from apps.shared.models.models import BaseModel
from .doctor import Doctor


class WorkSchedule(BaseModel):
    """
    Shifokorning haftalik ish jadvali.
    Har bir yozuv — bir haftaning bitta kunini ifodalaydi.
    Appointment yaratishda bo'sh slotlarni hisoblash uchun ishlatiladi.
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

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name='work_schedules',
        verbose_name="Shifokor"
    )
    day = models.PositiveSmallIntegerField(
        choices=DAYS,
        verbose_name="Kun"
    )
    start_time = models.TimeField(verbose_name="Boshlanish vaqti")
    end_time = models.TimeField(verbose_name="Tugash vaqti")
    slot_duration = models.PositiveSmallIntegerField(
        default=30,
        validators=[MinValueValidator(10), MaxValueValidator(120)],
        verbose_name="Bir qabul davomiyligi (daqiqa)"
    )
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'work_schedules'
        verbose_name = "Ish jadvali"
        verbose_name_plural = "Ish jadvallari"
        unique_together = ['doctor', 'day']
        ordering = ['day', 'start_time']
        indexes = [
            models.Index(fields=['doctor', 'day', 'is_active'], name='schedule_doctor_day_idx'),
        ]

    def __str__(self):
        return f"{self.doctor} — {self.get_day_display()}: {self.start_time}-{self.end_time}"

    @property
    def total_slots(self):
        """Bir kunda jami nechta slot bor"""
        from datetime import datetime, date
        start = datetime.combine(date.today(), self.start_time)
        end = datetime.combine(date.today(), self.end_time)
        duration = (end - start).seconds // 60
        return duration // self.slot_duration
