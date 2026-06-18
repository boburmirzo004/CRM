from django.urls import path, include

app_name = "v1"

urlpatterns = [
    path('auth/', include('apps.core.users.urls.v1')),
    path('chat/', include('apps.core.chat.urls.v1')),
    
    # Clinic
    path('clinic/doctors/', include('apps.clinic.doctors.urls.v1')),
    path('clinic/patients/', include('apps.clinic.patients.urls.v1')),
    path('clinic/appointments/', include('apps.clinic.appointments.urls.v1')),
    path('clinic/prescriptions/', include('apps.clinic.prescriptions.urls.v1')),
    path('clinic/pharmacies/', include('apps.clinic.pharmacies.urls.v1')),

    # Education
    path('education/teachers/', include('apps.education.teachers.urls.v1')),
    path('education/students/', include('apps.education.students.urls.v1')),
    path('education/groups/', include('apps.education.groups.urls.v1')),
    path('education/schedules/', include('apps.education.schedules.urls.v1')),
    path('education/attendance/', include('apps.education.attendance.urls.v1')),
    path('education/notes/', include('apps.education.notes.urls.v1')),
    path('education/payments/', include('apps.education.payments.urls.v1')),

    # Payments (universal)
    path('payments/', include('apps.core.payments.urls.v1')),

    # Notifications
    path('notifications/', include('apps.core.notifications.urls.v1')),

    # Reports
    path('reports/', include('apps.core.reports.urls.v1')),

    # Organizations (superuser)
    path('organizations/', include('apps.organizations.urls.v1')),

    # SuperAdmin panel endpointlari (faqat superuser)
    path('superadmin/', include('apps.superadmin.urls.v1')),
]