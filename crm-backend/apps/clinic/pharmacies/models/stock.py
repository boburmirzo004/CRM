from django.core.validators import MinValueValidator
from django.db import models

from apps.shared.models.models import BaseModel
from .medicine import Medicine


class MedicineStock(BaseModel):
    """
    Dorixona ombori — har bir dorining mavjud miqdori va narxi.
    Frontend da dorixona sahifasida ko'rsatiladi.
    """
    medicine = models.ForeignKey(
        Medicine,
        on_delete=models.CASCADE,
        related_name='stocks',
        verbose_name="Dori"
    )
    quantity = models.PositiveIntegerField(
        default=0,
        verbose_name="Miqdor"
    )
    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name="Narxi (so'm)"
    )
    batch_number = models.CharField(max_length=100, blank=True, verbose_name="Partiya raqami")
    expires_at = models.DateField(verbose_name="Yaroqlilik muddati")

    class Meta:
        db_table = 'medicine_stocks'
        verbose_name = "Dori ombori"
        verbose_name_plural = "Dori omborlari"
        ordering = ['expires_at']
        indexes = [
            models.Index(fields=['medicine', 'quantity'], name='stock_medicine_qty_idx'),
            models.Index(fields=['expires_at'], name='stock_expires_idx'),
        ]

    def __str__(self):
        return f"{self.medicine.name} — {self.quantity} dona | {self.price:,.0f} so'm"

    @property
    def is_low_stock(self):
        """Stok kam qolganmi (10 tadan kam)"""
        return self.quantity < 10

    @property
    def is_expired(self):
        from django.utils import timezone
        return self.expires_at < timezone.now().date()
