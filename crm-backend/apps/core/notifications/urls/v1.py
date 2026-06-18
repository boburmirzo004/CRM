from django.urls import path
from apps.core.notifications.views import (
    NotificationListView,
    NotificationMarkReadView,
    NotificationMarkAllReadView,
    NotificationUnreadCountView,
    NotificationDeleteView,
)

app_name = 'notifications'

urlpatterns = [
    path('', NotificationListView.as_view()),
    path('<uuid:id>/read/', NotificationMarkReadView.as_view()),
    path('mark-all-read/', NotificationMarkAllReadView.as_view()),
    path('unread-count/', NotificationUnreadCountView.as_view()),
    path('<uuid:id>/delete/', NotificationDeleteView.as_view()),
]