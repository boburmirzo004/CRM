from django.urls import path
from apps.education.teachers.views.teacher import (
    TeacherListView, TeacherCreateView, TeacherDetailView, 
    TeacherUpdateView, TeacherDeleteView
)
from apps.education.teachers.views.subject import SubjectListView, SubjectCreateView

app_name = 'teachers'

urlpatterns = [
    path('', TeacherListView.as_view(), name='teacher-list'),
    path('create/', TeacherCreateView.as_view(), name='teacher-create'),
    path('subjects/', SubjectListView.as_view(), name='subject-list'),
    path('subjects/create/', SubjectCreateView.as_view(), name='subject-create'),
    path('<int:id>/', TeacherDetailView.as_view(), name='teacher-detail'),
    path('<int:id>/update/', TeacherUpdateView.as_view(), name='teacher-update'),
    path('<int:id>/delete/', TeacherDeleteView.as_view(), name='teacher-delete'),
]