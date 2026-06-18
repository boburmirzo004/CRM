from django.core.validators import MinValueValidator
from django.db import models

from apps.shared.models.models import BaseModel


class SubscriptionPlan(BaseModel):
    """
    SaaS tariflari — Basic, Pro, Enterprise.
    Admin panel: Payments sahifasida boshqariladi.
    PUBLIC schemada saqlanadi.
    """

    class PlanTier(models.TextChoices):
        BASIC = 'basic', 'Basic'
        PRO = 'pro', 'Pro'
        ENTERPRISE = 'enterprise', 'Enterprise'

    name = models.CharField(max_length=100, unique=True, verbose_name="Tarif nomi")
    tier = models.CharField(
        max_length=20,
        choices=PlanTier.choices,
        unique=True,
        db_index=True,
        verbose_name="Daraja"
    )
    # Narx — USD da saqlanadi, frontendda UZS ga o'giriladi
    price_usd = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name="Oylik narxi (USD)"
    )
    # Limitlar
    max_users = models.PositiveIntegerField(
        default=10,
        verbose_name="Maksimal foydalanuvchilar"
    )
    max_storage_gb = models.PositiveSmallIntegerField(
        default=5,
        verbose_name="Saqlash hajmi (GB)"
    )
    # Qaysi funksiyalar yoqilgan
    features = models.JSONField(
        default=list,
        verbose_name="Funksiyalar ro'yxati",
        help_text='Masalan: ["chat", "analytics", "api_access"]'
    )
    is_active = models.BooleanField(default=True, verbose_name="Faol")
    is_popular = models.BooleanField(default=False, verbose_name="Mashhur (badge)")

    class Meta:
        db_table = 'subscription_plans'
        verbose_name = "Obuna tarifi"
        verbose_name_plural = "Obuna tariflari"
        ordering = ['price_usd']

    def __str__(self):
        return f"{self.name} (${self.price_usd}/oy)"


class TenantSubscription(BaseModel):
    """
    Tenant ning joriy va o'tgan obunalari.
    Admin panel: Payments → Transaction Audit Log uchun.
    PUBLIC schemada saqlanadi.
    """

    class Status(models.TextChoices):
        ACTIVE = 'active', 'Faol'
        TRIAL = 'trial', 'Sinov'
        EXPIRED = 'expired', 'Tugagan'
        CANCELLED = 'cancelled', 'Bekor qilingan'
        PAST_DUE = 'past_due', "To'lov kechikmoqda"

    organization = models.ForeignKey(
        'organizations.Organization',
        on_delete=models.CASCADE,
        related_name='subscriptions',
        verbose_name="Tashkilot"
    )
    plan = models.ForeignKey(
        SubscriptionPlan,
        on_delete=models.PROTECT,
        related_name='subscriptions',
        verbose_name="Tarif"
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.TRIAL,
        db_index=True,
        verbose_name="Holat"
    )
    started_at = models.DateField(verbose_name="Boshlangan sana")
    expires_at = models.DateField(verbose_name="Tugash sanasi")
    # To'lov ma'lumotlari
    amount_paid_usd = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        verbose_name="To'langan summa (USD)"
    )
    transaction_id = models.CharField(
        max_length=255,
        blank=True,
        db_index=True,
        verbose_name="Tranzaksiya ID"
    )
    payment_provider = models.CharField(
        max_length=50,
        blank=True,
        verbose_name="To'lov provayderi"
    )
    notes = models.TextField(blank=True, verbose_name="Izohlar")

    class Meta:
        db_table = 'tenant_subscriptions'
        verbose_name = "Tenant obunasi"
        verbose_name_plural = "Tenant obunalari"
        ordering = ['-started_at']
        indexes = [
            models.Index(fields=['organization', 'status'], name='sub_org_status_idx'),
            models.Index(fields=['status', 'expires_at'], name='sub_status_expires_idx'),
        ]

    def __str__(self):
        return f"{self.organization} | {self.plan} | {self.get_status_display()}"

    @property
    def is_expired(self):
        from django.utils import timezone
        return self.expires_at < timezone.now().date()
