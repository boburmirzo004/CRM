from django.db import models

from apps.shared.models.models import BaseModel
from .template import NotificationTemplate


class Notification(BaseModel):
    """
    Yuborilgan yoki yuborilishi kerak bo'lgan bildirishnoma.
    Frontend da bildirishnomalar ro'yxatida ko'rsatiladi.
    """

    class Status(models.TextChoices):
        PENDING = 'pending', 'Yuborilmagan'
        SENT = 'sent', 'Yuborildi'
        FAILED = 'failed', 'Xatolik'
        READ = 'read', "O'qildi"

    class Channel(models.TextChoices):
        SMS = 'sms', 'SMS'
        PUSH = 'push', 'Push'
        EMAIL = 'email', 'Email'
        IN_APP = 'in_app', "Ilova ichida"

    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='notifications',
        verbose_name="Foydalanuvchi"
    )
    template = models.ForeignKey(
        NotificationTemplate,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='sent_notifications',
        verbose_name="Shablon"
    )
    # Agar shablon ishlatilmasa — to'g'ridan-to'g'ri matn
    title = models.CharField(max_length=300, blank=True, verbose_name="Sarlavha")
    body = models.TextField(verbose_name="Matn")
    channel = models.CharField(
        max_length=20,
        choices=Channel.choices,
        db_index=True,
        verbose_name="Kanal"
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
        verbose_name="Holat"
    )
    sent_at = models.DateTimeField(null=True, blank=True, verbose_name="Yuborilgan vaqt")
    read_at = models.DateTimeField(null=True, blank=True, verbose_name="O'qilgan vaqt")
    error_message = models.TextField(blank=True, verbose_name="Xato matni")
    # Qo'shimcha kontekst ma'lumotlari (JSON)
    meta = models.JSONField(default=dict, blank=True, verbose_name="Meta")

    class Meta:
        db_table = 'notifications'
        verbose_name = "Bildirishnoma"
        verbose_name_plural = "Bildirishnomalar"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status'], name='notif_user_status_idx'),
            models.Index(fields=['user', 'channel'], name='notif_user_channel_idx'),
            models.Index(fields=['status', 'sent_at'], name='notif_status_sent_idx'),
        ]

    def __str__(self):
        return f"{self.user} | {self.channel} | {self.get_status_display()}"

    def mark_as_read(self):
        from django.utils import timezone
        self.status = self.Status.READ
        self.read_at = timezone.now()
        self.save(update_fields=['status', 'read_at'])
