from django.urls import path
from apps.education.notes.views.note import (
    LessonNotesView, StudentNotesView, StudentGradeStatsView
)

app_name = 'notes'

urlpatterns = [
    path('lesson/<int:id>/', LessonNotesView.as_view(), name='lesson-notes'),
    path('student/<int:id>/', StudentNotesView.as_view(), name='student-notes'),
    path('stats/student/<int:id>/', StudentGradeStatsView.as_view(), name='student-grade-stats'),
]