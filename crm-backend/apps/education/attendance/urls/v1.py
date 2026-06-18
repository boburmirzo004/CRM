from django.urls import path
from apps.education.attendance.views.attendance import (
    LessonAttendanceView, StudentAttendanceView, GroupAttendanceStatsView
)

app_name = 'attendance'

urlpatterns = [
    path('lesson/<int:id>/', LessonAttendanceView.as_view(), name='lesson-attendance'),
    path('student/<int:id>/', StudentAttendanceView.as_view(), name='student-attendance'),
    path('stats/group/<int:id>/', GroupAttendanceStatsView.as_view(), name='group-attendance-stats'),
]