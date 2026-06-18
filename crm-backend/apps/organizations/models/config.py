from django.db import models

from apps.shared.models.models import BaseModel


class PlatformConfig(BaseModel):
    """
    Global platforma sozlamalari — branding, feature toggles, lokalizatsiya.
    Admin panel: ClientCustomizer → "Deploy Changes Globally" tugmasi shu modelga yozadi.
    PUBLIC schemada saqlanadi. Bitta yozuv bo'lishi kutiladi (singleton pattern).
    """

    # === Branding ===
    platform_name = models.CharField(
        max_length=200,
        default='CRM Platform',
        verbose_name="Platforma nomi"
    )
    logo_url = models.URLField(
        blank=True,
        verbose_name="Logo URL"
    )
    favicon_url = models.URLField(
        blank=True,
        verbose_name="Favicon URL"
    )
    primary_color = models.CharField(
        max_length=20,
        default='#e11d48',
        verbose_name="Asosiy rang (HEX)"
    )
    font_family = models.CharField(
        max_length=100,
        default='Inter',
        verbose_name="Shrift"
    )

    # === Feature Toggles (JSON) ===
    # Misol: {"ai_diagnostics": true, "chat": true, "payments": true, "mobile_sync": false}
    features = models.JSONField(
        default=dict,
        verbose_name="Funksiya sozlamalari"
    )

    # === Lokalizatsiya ===
    default_language = models.CharField(
        max_length=5,
        default='uz',
        verbose_name="Standart til"
    )
    supported_languages = models.JSONField(
        default=list,
        verbose_name="Qo'llab-quvvatlanadigan tillar",
        help_text='Masalan: ["uz", "ru", "en"]'
    )
    currency = models.CharField(
        max_length=10,
        default='UZS',
        verbose_name="Valyuta"
    )
    timezone = models.CharField(
        max_length=50,
        default='Asia/Tashkent',
        verbose_name="Vaqt mintaqasi"
    )

    # === Security Config ===
    session_timeout_minutes = models.PositiveSmallIntegerField(
        default=60,
        verbose_name="Sessiya muddati (daqiqa)"
    )
    max_login_attempts = models.PositiveSmallIntegerField(
        default=5,
        verbose_name="Maksimal login urinishlari"
    )
    require_2fa = models.BooleanField(
        default=False,
        verbose_name="2FA majburiy"
    )
    password_min_length = models.PositiveSmallIntegerField(
        default=8,
        verbose_name="Parol minimal uzunligi"
    )

    # === Meta ===
    deployed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="Oxirgi deploy vaqti"
    )
    deployed_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='deployments',
        verbose_name="Kim deploy qildi"
    )

    class Meta:
        db_table = 'platform_config'
        verbose_name = "Platforma sozlamasi"
        verbose_name_plural = "Platforma sozlamalari"

    def __str__(self):
        return f"PlatformConfig (deployed: {self.deployed_at})"

    @classmethod
    def get_config(cls):
        """Singleton — yagona sozlamani qaytaradi, yo'q bo'lsa yaratadi."""
        config, _ = cls.objects.get_or_create(pk=1)
        return config

    def deploy(self, user=None):
        """Deploy changes — vaqt va kimligini yozadi."""
        from django.utils import timezone
        self.deployed_at = timezone.now()
        if user:
            self.deployed_by = user
        self.save()
