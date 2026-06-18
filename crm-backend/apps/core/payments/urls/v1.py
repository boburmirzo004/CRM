from django.urls import path
from apps.core.payments.views.payment import (
    PaymentListView,
    PaymentCreateView,
    PaymentDetailView,
    PaymentStatusUpdateView,
    PaymentStatsView,
    OverduePaymentsView,
)
from apps.core.payments.views.callback import PaymeCallbackView, ClickCallbackView

app_name = 'payments'

urlpatterns = [
    path('', PaymentListView.as_view(), name='payment-list'),
    path('create/', PaymentCreateView.as_view(), name='payment-create'),
    path('stats/', PaymentStatsView.as_view(), name='payment-stats'),
    path('overdue/', OverduePaymentsView.as_view(), name='payment-overdue'),
    path('payme/callback/', PaymeCallbackView.as_view(), name='payme-callback'),
    path('click/callback/', ClickCallbackView.as_view(), name='click-callback'),
    path('<str:payment_type>/<int:id>/', PaymentDetailView.as_view(), name='payment-detail'),
    path('<str:payment_type>/<int:id>/status/', PaymentStatusUpdateView.as_view(), name='payment-status'),
]
