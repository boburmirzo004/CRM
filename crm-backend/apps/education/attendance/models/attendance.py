from django.db import models

from apps.shared.models.models import BaseModel


class Attendance(BaseModel):
    """
    O'quvchining darsga qatnashish holati.
    Har bir dars uchun har bir o'quvchiga bitta yozuv.
    Frontend da davomat jadvali sifatida ko'rsatiladi.
    """

    class Status(models.TextChoices):
        PRESENT = 'present', 'Keldi'
        ABSENT = 'absent', 'Kelmadi'
        LATE = 'late', 'Kech keldi'
        EXCUSED = 'excused', "Sababli kelmadi"

    lesson = models.ForeignKey(
        'edu_schedules.Lesson',
        on_delete=models.CASCADE,
        related_name='attendances',
        verbose_name="Dars"
    )
    student = models.ForeignKey(
        'edu_students.Student',
        on_delete=models.CASCADE,
        related_name='attendances',
        verbose_name="O'quvchi"
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PRESENT,
        db_index=True,
        verbose_name="Holat"
    )
    note = models.TextField(blank=True, verbose_name="Izoh")

    class Meta:
        db_table = 'attendance'
        verbose_name = "Davomat"
        verbose_name_plural = "Davomat"
        unique_together = ['lesson', 'student']
        ordering = ['-lesson__date']
        indexes = [
            models.Index(fields=['student', 'status'], name='att_student_status_idx'),
            models.Index(fields=['lesson', 'status'], name='att_lesson_status_idx'),
        ]

    def __str__(self):
        return f"{self.student} — {self.lesson.date} [{self.get_status_display()}]"
