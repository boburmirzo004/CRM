from django.urls import path
from apps.education.schedules.views.schedule import (
    GroupScheduleView, LessonListView, LessonCreateView, LessonDetailView, LessonUpdateView, TodayLessonsView
)

app_name = 'schedules'

urlpatterns = [
    path('groups/<int:id>/', GroupScheduleView.as_view(), name='group-schedule'),
    path('lessons/', LessonListView.as_view(), name='lesson-list'),
    path('lessons/create/', LessonCreateView.as_view(), name='lesson-create'),
    path('lessons/today/', TodayLessonsView.as_view(), name='lesson-today'),
    path('lessons/<int:id>/', LessonDetailView.as_view(), name='lesson-detail'),
    path('lessons/<int:id>/update/', LessonUpdateView.as_view(), name='lesson-update'),
]