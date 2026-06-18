from django.urls import path
from apps.core.reports.views.clinic import (
    ClinicDashboardView,
    ClinicRevenueView,
    ClinicDoctorStatsView,
    ClinicPatientStatsView,
)
from apps.core.reports.views.education import (
    EduDashboardView,
    EduAttendanceStatsView,
    EduPaymentStatsView,
)

app_name = 'reports'

urlpatterns = [
    # Clinic Reports
    path('clinic/dashboard/', ClinicDashboardView.as_view()),
    path('clinic/revenue/', ClinicRevenueView.as_view()),
    path('clinic/doctors-stats/', ClinicDoctorStatsView.as_view()),
    path('clinic/patients-stats/', ClinicPatientStatsView.as_view()),

    # Education Reports
    path('education/dashboard/', EduDashboardView.as_view()),
    path('education/attendance-stats/', EduAttendanceStatsView.as_view()),
    path('education/payment-stats/', EduPaymentStatsView.as_view()),
]