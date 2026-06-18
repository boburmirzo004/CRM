from django.core.validators import MinValueValidator
from django.db import models

from apps.shared.models.models import BaseModel


class Group(BaseModel):
    """
    Ta'lim guruhi — o'quvchilar bir fan bo'yicha to'plangan guruh.
    Masalan: 'English A1 — Kechki', 'Python Beginner — Ertalab'
    """

    class Status(models.TextChoices):
        FORMING = 'forming', 'Shakllanmoqda'
        ACTIVE = 'active', 'Faol'
        COMPLETED = 'completed', 'Tugallangan'
        SUSPENDED = 'suspended', 'To\'xtatilgan'

    name = models.CharField(max_length=200, db_index=True, verbose_name="Guruh nomi")
    subject = models.ForeignKey(
        'edu_teachers.Subject',
        on_delete=models.PROTECT,
        related_name='groups',
        verbose_name="Fan"
    )
    teacher = models.ForeignKey(
        'edu_teachers.Teacher',
        on_delete=models.PROTECT,
        related_name='groups',
        verbose_name="O'qituvchi"
    )
    capacity = models.PositiveSmallIntegerField(
        default=15,
        validators=[MinValueValidator(1)],
        verbose_name="Maksimal o'quvchilar soni"
    )
    start_date = models.DateField(verbose_name="Boshlanish sanasi")
    end_date = models.DateField(null=True, blank=True, verbose_name="Tugash sanasi")
    monthly_fee = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0,
        verbose_name="Oylik to'lov (so'm)"
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.FORMING,
        db_index=True,
        verbose_name="Holat"
    )
    description = models.TextField(blank=True, verbose_name="Tavsif")

    class Meta:
        db_table = 'edu_groups'
        verbose_name = "Guruh"
        verbose_name_plural = "Guruhlar"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status'], name='group_status_idx'),
            models.Index(fields=['teacher'], name='group_teacher_idx'),
            models.Index(fields=['subject'], name='group_subject_idx'),
        ]

    def __str__(self):
        return f"{self.name} ({self.teacher})"

    @property
    def current_students_count(self):
        return self.group_students.filter(is_active=True).count()

    @property
    def is_full(self):
        return self.current_students_count >= self.capacity
