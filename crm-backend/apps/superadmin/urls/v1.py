from django.urls import path
from apps.superadmin.api.views import (
    SuperAdminStatsView,
    SuperAdminUserListView,
    SuperAdminSystemHealthView,
    SuperAdminDBTablesView,
    SuperAdminSubscriptionsView,
    SuperAdminPlansView,
    SuperAdminNotificationsView,
    SuperAdminChatStatsView,
    SuperAdminEndpointHealthView,
    SuperAdminSystemActionsView,
    SuperAdminChatModerateView,
    SuperAdminDBActionsView,
    SuperAdminSecurityView,
    SuperAdminPlatformConfigView,
    SuperAdminRevenueHistoryView,
    SuperAdminAuditLogView,
)

app_name = 'superadmin'

urlpatterns = [
    # Dashboard statistikasi — real tenant/user count
    path('stats/', SuperAdminStatsView.as_view(), name='superadmin-stats'),
    path('security/actions/', SuperAdminSecurityView.as_view(), name='superadmin-security-actions'),

    # Barcha foydalanuvchilar ro'yxati (public schema)
    path('users/', SuperAdminUserListView.as_view(), name='superadmin-users'),

    # System Health
    path('health/', SuperAdminSystemHealthView.as_view(), name='superadmin-health'),
    path('system/actions/', SuperAdminSystemActionsView.as_view(), name='superadmin-system-actions'),

    # Database Tables
    path('db-tables/', SuperAdminDBTablesView.as_view(), name='superadmin-db-tables'),
    path('db-actions/', SuperAdminDBActionsView.as_view(), name='superadmin-db-actions'),

    # Billing & Subscriptions
    path('subscriptions/', SuperAdminSubscriptionsView.as_view(), name='superadmin-subscriptions'),
    path('plans/', SuperAdminPlansView.as_view(), name='superadmin-plans'),
    path('plans/<int:plan_id>/', SuperAdminPlansView.as_view(), name='superadmin-plans-detail'),

    # Notifications
    path('notifications/', SuperAdminNotificationsView.as_view(), name='superadmin-notifs'),

    # Chat Stats
    path('chat-stats/', SuperAdminChatStatsView.as_view(), name='superadmin-chat-stats'),
    path('chat-moderate/', SuperAdminChatModerateView.as_view(), name='superadmin-chat-moderate'),

    # Endpoint Health (API tests)
    path('endpoint-health/', SuperAdminEndpointHealthView.as_view(), name='superadmin-endpoint-health'),

    # Platform Config (branding, features, localization, security)
    path('config/', SuperAdminPlatformConfigView.as_view(), name='superadmin-config'),

    # Revenue History (oylik grafik uchun)
    path('revenue-history/', SuperAdminRevenueHistoryView.as_view(), name='superadmin-revenue-history'),

    # Audit Log (platform hodisalari)
    path('audit-log/', SuperAdminAuditLogView.as_view(), name='superadmin-audit-log'),
]
