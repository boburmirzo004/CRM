from django_tenants.models import DomainMixin


class Domain(DomainMixin):
    """
    Tenant domeni. Masalan: alhayat.crm.uz
    PUBLIC schemada saqlanadi.
    """
    class Meta:
        verbose_name = "Domen"
        verbose_name_plural = "Domenlar"
