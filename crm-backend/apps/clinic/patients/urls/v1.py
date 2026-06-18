from django.urls import path
from apps.clinic.patients.views.patient import (
    PatientListView, PatientCreateView, PatientDetailView, 
    PatientUpdateView, PatientDeleteView, PatientAppointmentsView
)
from apps.clinic.patients.views.history import PatientMedicalHistoryView
from apps.clinic.patients.views.allergy import PatientAllergyView

app_name = 'patients'

urlpatterns = [
    path('', PatientListView.as_view(), name='patient-list'),
    path('create/', PatientCreateView.as_view(), name='patient-create'),
    path('<int:id>/', PatientDetailView.as_view(), name='patient-detail'),
    path('<int:id>/update/', PatientUpdateView.as_view(), name='patient-update'),
    path('<int:id>/delete/', PatientDeleteView.as_view(), name='patient-delete'),
    path('<int:id>/history/', PatientMedicalHistoryView.as_view(), name='patient-history'),
    path('<int:id>/allergies/', PatientAllergyView.as_view(), name='patient-allergies'),
    path('<int:id>/appointments/', PatientAppointmentsView.as_view(), name='patient-appointments'),
]