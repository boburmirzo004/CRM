from .doctor import (
    DoctorListView, DoctorCreateView, DoctorDetailView, 
    DoctorUpdateView, DoctorDeleteView, DoctorAvailableSlotsView
)
from .schedule import DoctorScheduleView
from .rating import DoctorRatingView

__all__ = [
    'DoctorListView',
    'DoctorCreateView',
    'DoctorDetailView',
    'DoctorUpdateView',
    'DoctorDeleteView',
    'DoctorAvailableSlotsView',
    'DoctorScheduleView',
    'DoctorRatingView'
]
