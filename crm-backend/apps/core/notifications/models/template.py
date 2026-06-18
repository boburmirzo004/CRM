from django.db import models

from apps.shared.models.models import BaseModel


class NotificationTemplate(BaseModel):
    """
    Bildirishnoma shabloni — har xil holat uchun oldindan yozilgan xabar.
    Ko'p tilli: o'zbek, rus, ingliz.
    Masalan: 'appointment_reminder', 'payment_overdue', 'otp_code'
    """

    class Channel(models.TextChoices):
        SMS = 'sms', 'SMS'
        PUSH = 'push', 'Push Notification'
        EMAIL = 'email', 'Email'
        IN_APP = 'in_app', "Ilova ichida"

    code = models.CharField(
        max_length=100,
        unique=True,
        db_index=True,
        verbose_name="Kod",
        help_text="Masalan: appointment_reminder, otp_code"
    )
    # O'zbek tili
    title_uz = models.CharField(max_length=300, verbose_name="Sarlavha (UZ)")
    body_uz = models.TextField(verbose_name="Matn (UZ)")
    # Rus tili
    title_ru = models.CharField(max_length=300, blank=True, verbose_name="Sarlavha (RU)")
    body_ru = models.TextField(blank=True, verbose_name="Matn (RU)")
    # Ingliz tili
    title_en = models.CharField(max_length=300, blank=True, verbose_name="Sarlavha (EN)")
    body_en = models.TextField(blank=True, verbose_name="Matn (EN)")
    # Qaysi kanallar orqali yuborilsin
    channels = models.JSONField(
        default=list,
        verbose_name="Kanallar",
        help_text='Masalan: ["sms", "push"]'
    )
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'notification_templates'
        verbose_name = "Bildirishnoma shabloni"
        verbose_name_plural = "Bildirishnoma shablonlari"
        ordering = ['code']

    def __str__(self):
        return self.code

    def get_title(self, lang='uz'):
        """Tanlangan tilda sarlavha"""
        return getattr(self, f'title_{lang}', None) or self.title_uz

    def get_body(self, lang='uz'):
        """Tanlangan tilda matn"""
        return getattr(self, f'body_{lang}', None) or self.body_uz
