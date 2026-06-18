from django.urls import path
from apps.clinic.prescriptions.views.prescription import (
    PrescriptionListView, PrescriptionCreateView, PrescriptionDetailView, PatientPrescriptionsView
)

app_name = 'prescriptions'

urlpatterns = [
    path('', PrescriptionListView.as_view(), name='prescription-list'),
    path('create/', PrescriptionCreateView.as_view(), name='prescription-create'),
    path('<int:id>/', PrescriptionDetailView.as_view(), name='prescription-detail'),
    path('patient/<int:id>/', PatientPrescriptionsView.as_view(), name='patient-prescriptions'),
]