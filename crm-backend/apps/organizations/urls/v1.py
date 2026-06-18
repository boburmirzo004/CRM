from django.urls import path
from apps.organizations.views import (
    OrganizationListView, OrganizationCreateView, OrganizationDetailView,
    OrganizationUpdateView, OrganizationActivateView, OrganizationDeactivateView,
    OrganizationDeleteView,
)

app_name = 'organizations'

urlpatterns = [
    path('', OrganizationListView.as_view(), name='org-list'),
    path('create/', OrganizationCreateView.as_view(), name='org-create'),
    path('<int:id>/', OrganizationDetailView.as_view(), name='org-detail'),
    path('<int:id>/update/', OrganizationUpdateView.as_view(), name='org-update'),
    path('<int:id>/activate/', OrganizationActivateView.as_view(), name='org-activate'),
    path('<int:id>/deactivate/', OrganizationDeactivateView.as_view(), name='org-deactivate'),
    path('<int:id>/delete/', OrganizationDeleteView.as_view(), name='org-delete'),
]