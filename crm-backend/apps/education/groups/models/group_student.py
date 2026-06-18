from django.db import models

from apps.shared.models.models import BaseModel
from .group import Group


class GroupStudent(BaseModel):
    """
    O'quvchi va Guruh orasidagi many-to-many oraliq modeli.
    O'quvchi guruhga qo'shilgan sana va faollik holati saqlanadi.
    """
    group = models.ForeignKey(
        Group,
        on_delete=models.CASCADE,
        related_name='group_students',
        verbose_name="Guruh"
    )
    student = models.ForeignKey(
        'edu_students.Student',
        on_delete=models.CASCADE,
        related_name='group_students',
        verbose_name="O'quvchi"
    )
    joined_at = models.DateField(auto_now_add=True, verbose_name="Qo'shilgan sana")
    left_at = models.DateField(null=True, blank=True, verbose_name="Ketgan sana")
    is_active = models.BooleanField(default=True, db_index=True, verbose_name="Faol")
    discount_percent = models.PositiveSmallIntegerField(
        default=0,
        verbose_name="Chegirma (%)"
    )

    class Meta:
        db_table = 'group_students'
        verbose_name = "Guruh a'zosi"
        verbose_name_plural = "Guruh a'zolari"
        unique_together = ['group', 'student']
        ordering = ['-joined_at']
        indexes = [
            models.Index(fields=['group', 'is_active'], name='gs_group_active_idx'),
            models.Index(fields=['student', 'is_active'], name='gs_student_active_idx'),
        ]

    def __str__(self):
        return f"{self.student} → {self.group}"

    @property
    def monthly_fee(self):
        """Chegirma hisobga olingan oylik to'lov"""
        fee = self.group.monthly_fee
        if self.discount_percent:
            fee = fee * (100 - self.discount_percent) / 100
        return fee
