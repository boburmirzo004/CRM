from django.urls import path
from apps.education.groups.views.group import (
    GroupListView, GroupCreateView, GroupDetailView, GroupUpdateView, GroupDeleteView,
    GroupAddStudentView, GroupRemoveStudentView, GroupStudentsView
)

app_name = 'groups'

urlpatterns = [
    path('', GroupListView.as_view(), name='group-list'),
    path('create/', GroupCreateView.as_view(), name='group-create'),
    path('<int:id>/', GroupDetailView.as_view(), name='group-detail'),
    path('<int:id>/update/', GroupUpdateView.as_view(), name='group-update'),
    path('<int:id>/delete/', GroupDeleteView.as_view(), name='group-delete'),
    path('<int:id>/add-student/', GroupAddStudentView.as_view(), name='group-add-student'),
    path('<int:id>/remove-student/', GroupRemoveStudentView.as_view(), name='group-remove-student'),
    path('<int:id>/students/', GroupStudentsView.as_view(), name='group-students'),
]