from .parent import StudentParentsView
from .student import (
    StudentListView, StudentCreateView, StudentDetailView, 
    StudentUpdateView, StudentDeleteView, StudentGroupsView
)

__all__ = [
    'StudentParentsView',
    'StudentListView',
    'StudentCreateView',
    'StudentDetailView',
    'StudentUpdateView',
    'StudentDeleteView',
    'StudentGroupsView'
]
