from django.db import models

from apps.shared.models.models import BaseModel


class Patient(BaseModel):
    """
    Bemor profili.
    Agar bemor tizimda ro'yxatdan o'tgan bo'lsa → user bog'lanadi.
    Aks holda (do'xtur qo'lda qo'shgan) → user=None, to'liq ism saqlanadi.
    """

    class Gender(models.TextChoices):
        MALE = 'male', 'Erkak'
        FEMALE = 'female', 'Ayol'

    class BloodType(models.TextChoices):
        A_POS = 'A+', 'A+'
        A_NEG = 'A-', 'A-'
        B_POS = 'B+', 'B+'
        B_NEG = 'B-', 'B-'
        AB_POS = 'AB+', 'AB+'
        AB_NEG = 'AB-', 'AB-'
        O_POS = 'O+', 'O+'
        O_NEG = 'O-', 'O-'
        UNKNOWN = 'unknown', "Noma'lum"

    class Status(models.TextChoices):
        ACTIVE = 'active', 'Faol'
        INACTIVE = 'inactive', 'Faolsiz'
        BLOCKED = 'blocked', 'Bloklangan'

    # Tizim hisobi bilan bog'lash (ixtiyoriy)
    user = models.OneToOneField(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='patient_profile',
        verbose_name="Foydalanuvchi"
    )

    # Asosiy ma'lumotlar
    full_name = models.CharField(max_length=200, verbose_name="To'liq ism")
    birth_date = models.DateField(null=True, blank=True, verbose_name="Tug'ilgan sana")
    phone = models.CharField(max_length=20, db_index=True, verbose_name="Telefon")
    gender = models.CharField(max_length=10, choices=Gender.choices, verbose_name="Jinsi")
    blood_type = models.CharField(
        max_length=10,
        choices=BloodType.choices,
        default=BloodType.UNKNOWN,
        verbose_name="Qon guruhi"
    )
    address = models.TextField(blank=True, verbose_name="Manzil")
    photo = models.ForeignKey(
        'shared.Media',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='patient_photos',
        verbose_name="Rasm"
    )

    # Favqulodda aloqa
    emergency_contact_name = models.CharField(
        max_length=200, blank=True,
        verbose_name="Favqulodda aloqa — ism"
    )
    emergency_contact_phone = models.CharField(
        max_length=20, blank=True,
        verbose_name="Favqulodda aloqa — telefon"
    )

    # Qo'shimcha
    insurance_number = models.CharField(max_length=100, blank=True, verbose_name="Sug'urta raqami")
    notes = models.TextField(blank=True, verbose_name="Umumiy izohlar")
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True,
        verbose_name="Holat"
    )

    class Meta:
        db_table = 'patients'
        verbose_name = "Bemor"
        verbose_name_plural = "Bemorlar"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['phone'], name='patient_phone_idx'),
            models.Index(fields=['status'], name='patient_status_idx'),
            models.Index(fields=['user'], name='patient_user_idx'),
        ]

    def __str__(self):
        return f"{self.full_name} ({self.phone})"

    @property
    def age(self):
        """Bemorning yoshi"""
        if not self.birth_date:
            return None
        from django.utils import timezone
        today = timezone.now().date()
        return (today - self.birth_date).days // 365
