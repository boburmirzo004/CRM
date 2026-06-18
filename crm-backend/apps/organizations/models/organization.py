from django_tenants.models import TenantMixin
from django.db import models


class Organization(TenantMixin):
    """
    Tenant — har bir klinika yoki ta'lim markazi alohida schema.
    PUBLIC schemada saqlanadi. django-tenants boshqaradi.
    Admin panel: Clients sahifasida ko'rsatiladi.
    """

    class OrgType(models.TextChoices):
        CLINIC = 'clinic', 'Klinika'
        EDUCATION = 'education', "Ta'lim markazi"
        BOTH = 'both', 'Ikkalasi'

    class Status(models.TextChoices):
        ACTIVE = 'Active', 'Faol'
        PENDING = 'Pending', 'Kutilmoqda'
        SUSPENDED = 'Suspended', "To'xtatilgan"
        BLOCKED = 'Blocked', 'Bloklangan'

    name = models.CharField(max_length=255, verbose_name="Tashkilot nomi")
    org_type = models.CharField(
        max_length=20,
        choices=OrgType.choices,
        default=OrgType.CLINIC,
        db_index=True,
        verbose_name="Tur"
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
        verbose_name="Holat"
    )
    region = models.CharField(max_length=100, blank=True, verbose_name="Hudud/Mamlakat")
    phone = models.CharField(max_length=20, blank=True, verbose_name="Telefon")
    address = models.TextField(blank=True, verbose_name="Manzil")
    created_on = models.DateField(auto_now_add=True)

    auto_create_schema = True

    class Meta:
        verbose_name = "Tashkilot"
        verbose_name_plural = "Tashkilotlar"

    def __str__(self):
        return self.name
