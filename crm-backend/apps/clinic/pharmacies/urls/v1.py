from django.urls import path
from apps.clinic.pharmacies.views.pharmacy import (
    MedicineListView, MedicineCreateView, MedicineDetailView,
    MedicineUpdateView, StockUpdateView, LowStockView, ExpiredStockView
)

app_name = 'pharmacies'

urlpatterns = [
    path('medicines/', MedicineListView.as_view(), name='medicine-list'),
    path('medicines/create/', MedicineCreateView.as_view(), name='medicine-create'),
    path('medicines/low-stock/', LowStockView.as_view(), name='medicine-low-stock'),
    path('medicines/expired/', ExpiredStockView.as_view(), name='medicine-expired'),
    path('medicines/<int:id>/', MedicineDetailView.as_view(), name='medicine-detail'),
    path('medicines/<int:id>/update/', MedicineUpdateView.as_view(), name='medicine-update'),
    path('medicines/<int:id>/stock/', StockUpdateView.as_view(), name='medicine-stock'),
]