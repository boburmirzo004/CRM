from django.core.validators import MaxValueValidator
from django.db import models

from apps.shared.models.models import BaseModel
from .subject import Subject


class Teacher(BaseModel):
    """
    O'qituvchi profili.
    User bilan OneToOne bog'langan — User.user_type = 'teacher' bo'lishi kerak.
    """
    user = models.OneToOneField(
        'users.User',
        on_delete=models.CASCADE,
        related_name='teacher_profile',
        verbose_name="Foydalanuvchi"
    )
    subjects = models.ManyToManyField(
        Subject,
        related_name='teachers',
        blank=True,
        verbose_name="O'qitadigan fanlar"
    )
    experience_years = models.PositiveSmallIntegerField(
        default=0,
        validators=[MaxValueValidator(60)],
        verbose_name="Tajriba (yil)"
    )
    bio = models.TextField(blank=True, verbose_name="Qisqa ma'lumot")
    photo = models.ForeignKey(
        'shared.Media',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='teacher_photos',
        verbose_name="Rasm"
    )
    salary = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0,
        verbose_name="Oylik maosh (so'm)"
    )
    is_head = models.BooleanField(
        default=False,
        verbose_name="Kafedra mudiri"
    )
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'teachers'
        verbose_name = "O'qituvchi"
        verbose_name_plural = "O'qituvchilar"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_active'], name='teacher_active_idx'),
        ]

    def __str__(self):
        return f"{self.user.full_name}"
