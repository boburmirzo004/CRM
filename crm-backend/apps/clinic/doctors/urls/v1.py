from django.urls import path
from apps.clinic.doctors.views.doctor import (
    DoctorListView, DoctorCreateView, DoctorDetailView, 
    DoctorUpdateView, DoctorDeleteView, DoctorAvailableSlotsView
)
from apps.clinic.doctors.views.schedule import DoctorScheduleView
from apps.clinic.doctors.views.rating import DoctorRatingView

app_name = 'doctors'

urlpatterns = [
    path('', DoctorListView.as_view(), name='doctor-list'),
    path('create/', DoctorCreateView.as_view(), name='doctor-create'),
    path('<int:id>/', DoctorDetailView.as_view(), name='doctor-detail'),
    path('<int:id>/update/', DoctorUpdateView.as_view(), name='doctor-update'),
    path('<int:id>/delete/', DoctorDeleteView.as_view(), name='doctor-delete'),
    path('<int:id>/slots/', DoctorAvailableSlotsView.as_view(), name='doctor-slots'),
    path('<int:id>/schedule/', DoctorScheduleView.as_view(), name='doctor-schedule'),
    path('<int:id>/ratings/', DoctorRatingView.as_view(), name='doctor-ratings'),
]