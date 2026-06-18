from django.urls import path
from apps.clinic.appointments.views.appointment import (
    AppointmentListView, AppointmentCreateView, AppointmentDetailView, 
    AppointmentUpdateView, AppointmentCancelView, AppointmentDoneView,
    AppointmentConfirmView, TodayAppointmentsView
)

app_name = 'appointments'

urlpatterns = [
    path('', AppointmentListView.as_view(), name='appointment-list'),
    path('today/', TodayAppointmentsView.as_view(), name='appointment-today'),
    path('create/', AppointmentCreateView.as_view(), name='appointment-create'),
    path('<int:id>/', AppointmentDetailView.as_view(), name='appointment-detail'),
    path('<int:id>/update/', AppointmentUpdateView.as_view(), name='appointment-update'),
    path('<int:id>/cancel/', AppointmentCancelView.as_view(), name='appointment-cancel'),
    path('<int:id>/done/', AppointmentDoneView.as_view(), name='appointment-done'),
    path('<int:id>/confirm/', AppointmentConfirmView.as_view(), name='appointment-confirm'),
]