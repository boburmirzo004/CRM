from django.core.validators import MaxValueValidator
from django.db import models

from apps.shared.models.models import BaseModel
from .specialization import Specialization


class Doctor(BaseModel):
    """
    Shifokor profili.
    User bilan OneToOne bog'langan — User.user_type = 'doctor' bo'lishi kerak.
    """
    user = models.OneToOneField(
        'users.User',
        on_delete=models.CASCADE,
        related_name='doctor_profile',
        verbose_name="Foydalanuvchi"
    )
    specialization = models.ForeignKey(
        Specialization,
        on_delete=models.PROTECT,
        related_name='doctors',
        verbose_name="Mutaxassislik"
    )
    # Qo'shimcha mutaxassisliklar (masalan: kardiolog + endokrinolog)
    secondary_specializations = models.ManyToManyField(
        Specialization,
        related_name='secondary_doctors',
        blank=True,
        verbose_name="Qo'shimcha mutaxassisliklar"
    )
    experience_years = models.PositiveSmallIntegerField(
        default=0,
        validators=[MaxValueValidator(60)],
        verbose_name="Tajriba (yil)"
    )
    license_number = models.CharField(
        max_length=100,
        unique=True,
        verbose_name="Litsenziya raqami"
    )
    bio = models.TextField(
        blank=True,
        verbose_name="Qisqa ma'lumot"
    )
    photo = models.ForeignKey(
        'shared.Media',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='doctor_photos',
        verbose_name="Rasm"
    )
    consultation_fee = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0,
        verbose_name="Konsultatsiya narxi (so'm)"
    )
    room_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name="Xona raqami"
    )
    is_available = models.BooleanField(
        default=True,
        db_index=True,
        verbose_name="Qabul qilyaptimi"
    )

    class Meta:
        db_table = 'doctors'
        verbose_name = "Shifokor"
        verbose_name_plural = "Shifokorlar"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_available'], name='doctor_available_idx'),
            models.Index(fields=['specialization'], name='doctor_spec_idx'),
        ]

    def __str__(self):
        return f"Dr. {self.user.full_name} ({self.specialization.name})"
