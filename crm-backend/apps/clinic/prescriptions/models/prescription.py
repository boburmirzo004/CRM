from django.db import models

from apps.shared.models.models import BaseModel


class Prescription(BaseModel):
    """
    Retsept — shifokor tomonidan bemorga berilgan dorilar ro'yxati.
    Bir Appointment uchun bitta Prescription bo'lishi mumkin.
    """
    appointment = models.OneToOneField(
        'clinic_appointments.Appointment',
        on_delete=models.CASCADE,
        related_name='prescription',
        verbose_name="Qabul"
    )
    doctor = models.ForeignKey(
        'clinic_doctors.Doctor',
        on_delete=models.PROTECT,
        related_name='prescriptions',
        verbose_name="Shifokor"
    )
    patient = models.ForeignKey(
        'clinic_patients.Patient',
        on_delete=models.PROTECT,
        related_name='prescriptions',
        verbose_name="Bemor"
    )
    diagnosis = models.CharField(max_length=500, verbose_name="Tashxis")
    notes = models.TextField(blank=True, verbose_name="Umumiy izohlar")
    issued_at = models.DateField(auto_now_add=True, verbose_name="Berilgan sana")
    valid_until = models.DateField(null=True, blank=True, verbose_name="Amal qilish muddati")

    class Meta:
        db_table = 'prescriptions'
        verbose_name = "Retsept"
        verbose_name_plural = "Retseptlar"
        ordering = ['-issued_at', '-created_at']
        indexes = [
            models.Index(fields=['patient', 'issued_at'], name='rx_patient_date_idx'),
            models.Index(fields=['doctor'], name='rx_doctor_idx'),
        ]

    def __str__(self):
        return f"Retsept #{self.id} — {self.patient.full_name} ({self.issued_at})"
