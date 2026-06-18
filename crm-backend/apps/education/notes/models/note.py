from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models

from apps.shared.models.models import BaseModel


class Note(BaseModel):
    """
    O'quvchiga qo'yilgan baho.
    Uy vazifasi, nazorat ishi, sinov uchun alohida yozuv.
    Frontend da baholar jadvali sifatida ko'rsatiladi.
    """

    class NoteType(models.TextChoices):
        HOMEWORK = 'homework', 'Uy vazifasi'
        CLASS_WORK = 'class_work', 'Dars ishi'
        QUIZ = 'quiz', 'Viktorina'
        EXAM = 'exam', 'Imtihon'
        PROJECT = 'project', 'Loyiha'

    student = models.ForeignKey(
        'edu_students.Student',
        on_delete=models.CASCADE,
        related_name='notes',
        verbose_name="O'quvchi"
    )
    lesson = models.ForeignKey(
        'edu_schedules.Lesson',
        on_delete=models.CASCADE,
        related_name='student_notes',
        verbose_name="Dars"
    )
    teacher = models.ForeignKey(
        'edu_teachers.Teacher',
        on_delete=models.SET_NULL,
        null=True,
        related_name='given_notes',
        verbose_name="O'qituvchi"
    )
    note_type = models.CharField(
        max_length=20,
        choices=NoteType.choices,
        default=NoteType.CLASS_WORK,
        db_index=True,
        verbose_name="Turi"
    )
    # Baho tizimi: 1-5 yoki 0-100 (sozlash mumkin)
    grade = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name="Baho (0-100)"
    )
    max_grade = models.PositiveSmallIntegerField(
        default=100,
        verbose_name="Maksimal baho"
    )
    comment = models.TextField(blank=True, verbose_name="Izoh")

    class Meta:
        db_table = 'notes'
        verbose_name = "Baho"
        verbose_name_plural = "Baholar"
        ordering = ['-lesson__date', '-created_at']
        indexes = [
            models.Index(fields=['student', 'note_type'], name='note_student_type_idx'),
            models.Index(fields=['lesson'], name='note_lesson_idx'),
        ]

    def __str__(self):
        return f"{self.student} — {self.get_note_type_display()}: {self.grade}/{self.max_grade}"

    @property
    def percentage(self):
        """Foiz hisobida baho"""
        if self.max_grade == 0:
            return 0
        return round(self.grade / self.max_grade * 100, 1)
