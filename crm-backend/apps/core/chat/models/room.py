from django.db import models

from apps.shared.models.models import BaseModel


class ChatRoom(BaseModel):
    """
    Chat xonasi — ikki yoki undan ko'p foydalanuvchi o'rtasidagi suhbat.
    Frontend da chap panel ro'yxatida ko'rsatiladi.
    """

    class RoomType(models.TextChoices):
        DIRECT = 'direct', 'Shaxsiy'           # 2 kishi o'rtasida
        GROUP = 'group', 'Guruh'                # Ko'p kishilik
        CLINIC = 'clinic', 'Klinika'            # Klinika ichki chati
        EDUCATION = 'education', "Ta'lim"       # Ta'lim ichki chati
        SUPPORT = 'support', 'Yordam'           # Texnik yordam

    name = models.CharField(max_length=200, blank=True, verbose_name="Xona nomi")
    room_type = models.CharField(
        max_length=20,
        choices=RoomType.choices,
        default=RoomType.DIRECT,
        db_index=True,
        verbose_name="Turi"
    )
    participants = models.ManyToManyField(
        'users.User',
        related_name='chat_rooms',
        blank=True,
        verbose_name="Ishtirokchilar"
    )
    # Guruh chat uchun avatar
    avatar = models.ForeignKey(
        'shared.Media',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='room_avatars',
        verbose_name="Avatar"
    )
    # Guruhni boshqaruvchi
    created_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_rooms',
        verbose_name="Yaratuvchi"
    )
    is_active = models.BooleanField(default=True, verbose_name="Faol")

    class Meta:
        db_table = 'chat_rooms'
        verbose_name = "Chat xonasi"
        verbose_name_plural = "Chat xonalari"
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['room_type', 'is_active'], name='room_type_active_idx'),
        ]

    def __str__(self):
        return self.name or f"Room #{self.id} ({self.get_room_type_display()})"

    @property
    def last_message(self):
        return self.messages.filter(is_deleted=False).first()
