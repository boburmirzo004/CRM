from django.urls import path
from apps.core.users.views import (
    SendCodeView, VerifyCodeView, LogoutView, LogoutAllView, RefreshTokenView, MeView,
    MePermissionsView,
    PermissionListView, PermissionTreeView,
    RoleListView, RoleCreateView, RoleDetailView, RoleUpdateView,
    RoleDeleteView, RolePermissionView, RoleUsersView,
    AdminUserListView, AdminUserCreateView, AdminUserDetailView, AdminUserUpdateView,
    AdminUserDeleteView, AdminUserRoleView, AdminUserPermissionView,
    AdminUserDevicesView, AdminUserDeactivateView, AdminUserActivateView,
    PasswordLoginView, PasswordSignupView,
)

urlpatterns = [
    # Auth
    path('login/', PasswordLoginView.as_view(), name='password_login'),
    path('signup/', PasswordSignupView.as_view(), name='password_signup'),
    path('send-code/', SendCodeView.as_view(), name='send_code'),
    path('verify-code/', VerifyCodeView.as_view(), name='verify_code'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('logout-all/', LogoutAllView.as_view(), name='logout_all'),
    path('refresh/', RefreshTokenView.as_view(), name='refresh_token'),

    # Me
    path('me/', MeView.as_view(), name='me'),
    path('me/permissions/', MePermissionsView.as_view(), name='me_permissions'),

    # Admin — Permissions
    path('admin/permissions/', PermissionListView.as_view(), name='permission_list'),
    path('admin/permissions/tree/', PermissionTreeView.as_view(), name='permission_tree'),

    # Admin — Roles
    path('admin/roles/', RoleListView.as_view(), name='role_list'),
    path('admin/roles/create/', RoleCreateView.as_view(), name='role_create'),
    path('admin/roles/<int:id>/', RoleDetailView.as_view(), name='role_detail'),
    path('admin/roles/<int:id>/update/', RoleUpdateView.as_view(), name='role_update'),
    path('admin/roles/<int:id>/delete/', RoleDeleteView.as_view(), name='role_delete'),
    path('admin/roles/<int:id>/permissions/', RolePermissionView.as_view(), name='role_permissions'),
    path('admin/roles/<int:id>/users/', RoleUsersView.as_view(), name='role_users'),

    # Admin — Users
    path('admin/users/', AdminUserListView.as_view(), name='admin_user_list'),
    path('admin/users/create/', AdminUserCreateView.as_view(), name='admin_user_create'),
    path('admin/users/<int:id>/', AdminUserDetailView.as_view(), name='admin_user_detail'),
    path('admin/users/<int:id>/update/', AdminUserUpdateView.as_view(), name='admin_user_update'),
    path('admin/users/<int:id>/delete/', AdminUserDeleteView.as_view(), name='admin_user_delete'),
    path('admin/users/<int:id>/roles/', AdminUserRoleView.as_view(), name='admin_user_roles'),
    path('admin/users/<int:id>/permissions/', AdminUserPermissionView.as_view(), name='admin_user_permissions'),
    path('admin/users/<int:id>/devices/', AdminUserDevicesView.as_view(), name='admin_user_devices'),
    path('admin/users/<int:id>/activate/', AdminUserActivateView.as_view(), name='admin_user_activate'),
    path('admin/users/<int:id>/deactivate/', AdminUserDeactivateView.as_view(), name='admin_user_deactivate'),
]