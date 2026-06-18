from django.core.validators import MinValueValidator
from django.db import models

from apps.shared.models.models import BaseModel


class Appointment(BaseModel):
    """
    Bemor qabuli — shifokor va bemor o'rtasidagi uchrashuvni ifodalaydi.
    Frontend da: kalendar, navbat ro'yxati, bemor kartasi uchun ishlatiladi.
    """

    class Status(models.TextChoices):
        PENDING = 'pending', 'Kutilmoqda'
        CONFIRMED = 'confirmed', 'Tasdiqlangan'
        CANCELLED = 'cancelled', 'Bekor qilingan'
        DONE = 'done', 'Tugallangan'
        NO_SHOW = 'no_show', "Kelmadi"

    class AppointmentType(models.TextChoices):
        FIRST_VISIT = 'first_visit', 'Birinchi tashrif'
        FOLLOW_UP = 'follow_up', 'Takroriy tashrif'
        CONSULTATION = 'consultation', 'Maslahat'
        EMERGENCY = 'emergency', "Shoshilinch"

    patient = models.ForeignKey(
        'clinic_patients.Patient',
        on_delete=models.PROTECT,
        related_name='appointments',
        verbose_name="Bemor"
    )
    doctor = models.ForeignKey(
        'clinic_doctors.Doctor',
        on_delete=models.PROTECT,
        related_name='appointments',
        verbose_name="Shifokor"
    )
    scheduled_at = models.DateTimeField(db_index=True, verbose_name="Qabul vaqti")
    duration = models.PositiveSmallIntegerField(
        default=30,
        validators=[MinValueValidator(10)],
        verbose_name="Davomiyligi (daqiqa)"
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
        verbose_name="Holat"
    )
    appointment_type = models.CharField(
        max_length=20,
        choices=AppointmentType.choices,
        default=AppointmentType.FIRST_VISIT,
        verbose_name="Turi"
    )
    complaint = models.TextField(blank=True, verbose_name="Shikoyat")
    notes = models.TextField(blank=True, verbose_name="Shifokor izohi")

    # To'lov bilan bog'lash (ixtiyoriy — to'lov keyinroq yaratilishi mumkin)
    payment = models.OneToOneField(
        'core_payments.ClinicPayment',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='appointment',
        verbose_name="To'lov"
    )

    # Bekor qilish sababi
    cancel_reason = models.TextField(blank=True, verbose_name="Bekor qilish sababi")
    cancelled_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='cancelled_appointments',
        verbose_name="Bekor qilgan"
    )

    # SMS eslatma yuborilganmi
    reminder_sent = models.BooleanField(default=False, verbose_name="SMS yuborildi")

    class Meta:
        db_table = 'appointments'
        verbose_name = "Qabul"
        verbose_name_plural = "Qabullar"
        ordering = ['-scheduled_at']
        indexes = [
            models.Index(fields=['doctor', 'scheduled_at'], name='appt_doctor_time_idx'),
            models.Index(fields=['patient', 'status'], name='appt_patient_status_idx'),
            models.Index(fields=['status', 'scheduled_at'], name='appt_status_time_idx'),
            models.Index(fields=['reminder_sent', 'scheduled_at'], name='appt_reminder_idx'),
        ]

    def __str__(self):
        return f"{self.patient} → {self.doctor} | {self.scheduled_at:%d.%m.%Y %H:%M} [{self.get_status_display()}]"

    @property
    def is_upcoming(self):
        from django.utils import timezone
        return self.scheduled_at > timezone.now() and self.status == self.Status.CONFIRMED
