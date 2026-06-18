from django.urls import path
from apps.education.students.views.student import (
    StudentListView, StudentCreateView, StudentDetailView, 
    StudentUpdateView, StudentDeleteView, StudentGroupsView
)
from apps.education.students.views.parent import StudentParentsView

app_name = 'students'

urlpatterns = [
    path('', StudentListView.as_view(), name='student-list'),
    path('create/', StudentCreateView.as_view(), name='student-create'),
    path('<int:id>/', StudentDetailView.as_view(), name='student-detail'),
    path('<int:id>/update/', StudentUpdateView.as_view(), name='student-update'),
    path('<int:id>/delete/', StudentDeleteView.as_view(), name='student-delete'),
    path('<int:id>/parents/', StudentParentsView.as_view(), name='student-parents'),
    path('<int:id>/groups/', StudentGroupsView.as_view(), name='student-groups'),
]