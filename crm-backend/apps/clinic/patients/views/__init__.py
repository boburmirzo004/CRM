from .patient import (
    PatientListView, PatientCreateView, PatientDetailView, 
    PatientUpdateView, PatientDeleteView, PatientAppointmentsView
)
from .history import PatientMedicalHistoryView
from .allergy import PatientAllergyView

__all__ = [
    'PatientListView',
    'PatientCreateView',
    'PatientDetailView',
    'PatientUpdateView',
    'PatientDeleteView',
    'PatientAppointmentsView',
    'PatientMedicalHistoryView',
    'PatientAllergyView'
]
