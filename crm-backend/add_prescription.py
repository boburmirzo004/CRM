import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django_tenants.utils import schema_context
from apps.clinic.prescriptions.models import Prescription
from apps.clinic.patients.models import Patient
from apps.clinic.doctors.models import Doctor

with schema_context('test'):
    patient = Patient.objects.first()
    doctor = Doctor.objects.first()
    
    if patient and doctor:
        if not Prescription.objects.filter(patient=patient).exists():
            Prescription.objects.create(
                patient=patient,
                doctor=doctor,
                medication="Amoxicillin 500mg",
                dosage="Kuniga 3 marta",
                duration="7 kun",
                instructions="Ovqatdan so'ng suv bilan ichilsin.",
                status="active"
            )
            print("Prescription created.")
        else:
            print("Prescription already exists.")
    else:
        print("Need patient and doctor first.")
