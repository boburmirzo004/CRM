from django.urls import path
from apps.education.payments.views import (
    EduPaymentListView,
    EduPaymentCreateView,
    EduPaymentDetailView,
    EduPaymentUpdateView,
    EduPaymentDeleteView,
    EduPaymentStatusUpdateView,
    EduStudentPaymentsView,
    EduStudentPaymentSummaryView,
    EduGroupPaymentsView,
    EduGroupPaymentSummaryView,
    EduOverduePaymentsView,
    EduPaymentStatsView,
    EduBulkPaymentCreateView,
)

app_name = 'edu_payments'

urlpatterns = [
    # Umumiy ro'yxat va yaratish
    path('', EduPaymentListView.as_view(), name='payment-list'),
    path('create/', EduPaymentCreateView.as_view(), name='payment-create'),
    path('bulk-create/', EduBulkPaymentCreateView.as_view(), name='payment-bulk-create'),

    # Statistika va muddati o'tganlar
    path('stats/', EduPaymentStatsView.as_view(), name='payment-stats'),
    path('overdue/', EduOverduePaymentsView.as_view(), name='payment-overdue'),

    # Talaba bo'yicha
    path('student/<int:student_id>/', EduStudentPaymentsView.as_view(), name='student-payments'),
    path('student/<int:student_id>/summary/', EduStudentPaymentSummaryView.as_view(), name='student-payment-summary'),

    # Guruh bo'yicha
    path('group/<int:group_id>/', EduGroupPaymentsView.as_view(), name='group-payments'),
    path('group/<int:group_id>/summary/', EduGroupPaymentSummaryView.as_view(), name='group-payment-summary'),

    # To'lov detali, yangilash, o'chirish
    path('<int:id>/', EduPaymentDetailView.as_view(), name='payment-detail'),
    path('<int:id>/update/', EduPaymentUpdateView.as_view(), name='payment-update'),
    path('<int:id>/delete/', EduPaymentDeleteView.as_view(), name='payment-delete'),
    path('<int:id>/status/', EduPaymentStatusUpdateView.as_view(), name='payment-status'),
]