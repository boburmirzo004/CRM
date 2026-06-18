from django.db import models

from apps.shared.models.models import BaseModel
from .room import ChatRoom


class Message(BaseModel):
    """
    Chat xabar modeli.
    WebSocket orqali real-vaqtda yuboriladi va DB ga saqlanadi.
    """

    class MessageType(models.TextChoices):
        TEXT = 'text', 'Matn'
        IMAGE = 'image', 'Rasm'
        FILE = 'file', 'Fayl'
        AUDIO = 'audio', 'Audio'
        SYSTEM = 'system', 'Tizim xabari'

    room = models.ForeignKey(
        ChatRoom,
        on_delete=models.CASCADE,
        related_name='messages',
        verbose_name="Xona"
    )
    sender = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='sent_messages',
        verbose_name="Yuboruvchi"
    )
    message_type = models.CharField(
        max_length=10,
        choices=MessageType.choices,
        default=MessageType.TEXT,
        verbose_name="Turi"
    )
    content = models.TextField(blank=True, verbose_name="Matn")
    attachment = models.ForeignKey(
        'shared.Media',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='message_attachments',
        verbose_name="Fayl"
    )
    # O'qish holati
    is_read = models.BooleanField(default=False, db_index=True, verbose_name="O'qildi")
    read_at = models.DateTimeField(null=True, blank=True, verbose_name="O'qilgan vaqt")
    # O'chirildi (soft delete)
    is_deleted = models.BooleanField(default=False, db_index=True, verbose_name="O'chirilgan")
    # Javob xabar (reply)
    reply_to = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='replies',
        verbose_name="Javob"
    )

    class Meta:
        db_table = 'messages'
        verbose_name = "Xabar"
        verbose_name_plural = "Xabarlar"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['room', 'is_deleted'], name='msg_room_deleted_idx'),
            models.Index(fields=['room', 'is_read'], name='msg_room_read_idx'),
            models.Index(fields=['sender', '-created_at'], name='msg_sender_time_idx'),
        ]

    def __str__(self):
        return f"{self.sender} → {self.room}: {self.content[:50]}"

    def mark_as_read(self):
        """Xabarni o'qilgan deb belgilash"""
        from django.utils import timezone
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=['is_read', 'read_at'])
