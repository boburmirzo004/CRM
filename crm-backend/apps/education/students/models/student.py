from django.db import models

from apps.shared.models.models import BaseModel


class Student(BaseModel):
    """
    O'quvchi profili.
    User bilan OneToOne bog'langan — User.user_type = 'student' bo'lishi kerak.
    """
    user = models.OneToOneField(
        'users.User',
        on_delete=models.CASCADE,
        related_name='student_profile',
        verbose_name="Foydalanuvchi"
    )
    birth_date = models.DateField(null=True, blank=True, verbose_name="Tug'ilgan sana")
    phone = models.CharField(max_length=20, blank=True, verbose_name="Telefon (o'zi)")
    address = models.TextField(blank=True, verbose_name="Manzil")
    photo = models.ForeignKey(
        'shared.Media',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='student_photos',
        verbose_name="Rasm"
    )
    is_active = models.BooleanField(default=True, db_index=True, verbose_name="Faol")

    class Meta:
        db_table = 'students'
        verbose_name = "O'quvchi"
        verbose_name_plural = "O'quvchilar"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_active'], name='student_active_idx'),
        ]

    def __str__(self):
        return self.user.full_name

    @property
    def age(self):
        if not self.birth_date:
            return None
        from django.utils import timezone
        today = timezone.now().date()
        return (today - self.birth_date).days // 365
