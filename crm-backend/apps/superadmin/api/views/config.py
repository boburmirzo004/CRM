import logging
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)


def _is_superuser(request):
    return request.user.is_superuser


class SuperAdminPlatformConfigView(APIView):
    """
    GET  /superadmin/config/ - Platformaning joriy sozlamalarini olish
    PATCH /superadmin/config/ - Sozlamalarni yangilash
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.organizations.models.config import PlatformConfig
            config = PlatformConfig.get_config()

            return CustomResponse.success(data={
                "branding": {
                    "platform_name": config.platform_name,
                    "logo_url": config.logo_url,
                    "favicon_url": config.favicon_url,
                    "primary_color": config.primary_color,
                    "font_family": config.font_family,
                },
                "features": config.features,
                "localization": {
                    "default_language": config.default_language,
                    "supported_languages": config.supported_languages,
                    "currency": config.currency,
                    "timezone": config.timezone,
                },
                "security": {
                    "session_timeout_minutes": config.session_timeout_minutes,
                    "max_login_attempts": config.max_login_attempts,
                    "require_2fa": config.require_2fa,
                    "password_min_length": config.password_min_length,
                },
                "deployed_at": config.deployed_at.isoformat() if config.deployed_at else None,
                "deployed_by": (
                    f"{config.deployed_by.first_name} {config.deployed_by.last_name}".strip()
                    or config.deployed_by.email
                ) if config.deployed_by else None,
            })

        except Exception as e:
            logger.error("SuperAdminPlatformConfigView GET error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

    def patch(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.organizations.models.config import PlatformConfig
            config = PlatformConfig.get_config()
            data = request.data

            # Branding
            branding = data.get('branding')
            if branding:
                if 'platform_name' in branding:
                    config.platform_name = branding['platform_name']
                if 'logo_url' in branding:
                    config.logo_url = branding['logo_url']
                if 'favicon_url' in branding:
                    config.favicon_url = branding['favicon_url']
                if 'primary_color' in branding:
                    config.primary_color = branding['primary_color']
                if 'font_family' in branding:
                    config.font_family = branding['font_family']

            # Features
            if 'features' in data:
                config.features = data['features']

            # Localization
            localization = data.get('localization')
            if localization:
                if 'default_language' in localization:
                    config.default_language = localization['default_language']
                if 'supported_languages' in localization:
                    config.supported_languages = localization['supported_languages']
                if 'currency' in localization:
                    config.currency = localization['currency']
                if 'timezone' in localization:
                    config.timezone = localization['timezone']

            # Security
            security = data.get('security')
            if security:
                if 'session_timeout_minutes' in security:
                    config.session_timeout_minutes = security['session_timeout_minutes']
                if 'max_login_attempts' in security:
                    config.max_login_attempts = security['max_login_attempts']
                if 'require_2fa' in security:
                    config.require_2fa = security['require_2fa']
                if 'password_min_length' in security:
                    config.password_min_length = security['password_min_length']

            config.save()
            logger.info(f"SuperAdmin {request.user} updated PlatformConfig.")

            return CustomResponse.success(
                data={"message": "Platforma sozlamalari muvaffaqiyatli yangilandi."}
            )

        except Exception as e:
            logger.error("SuperAdminPlatformConfigView PATCH error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

    def post(self, request):
        """POST /superadmin/config/deploy/ — Sozlamalarni deploy qilish"""
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.organizations.models.config import PlatformConfig
            config = PlatformConfig.get_config()
            config.deploy(user=request.user)

            logger.info(f"SuperAdmin {request.user} deployed PlatformConfig.")

            return CustomResponse.success(
                data={"message": "Global konfiguratsiya muvaffaqiyatli deploy qilindi!"}
            )

        except Exception as e:
            logger.error("SuperAdminPlatformConfigView POST error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class SuperAdminRevenueHistoryView(APIView):
    """
    GET /superadmin/revenue-history/ - Oylik revenue tarixi
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.organizations.models.subscription import TenantSubscription
            from apps.organizations.models.organization import Organization
            from django.db.models import Sum, Count
            from django.db.models.functions import TruncMonth
            from django.utils import timezone
            from datetime import timedelta

            # Oxirgi 12 oy
            now = timezone.now()
            twelve_months_ago = now - timedelta(days=365)

            # Oylik revenue
            monthly_revenue = (
                TenantSubscription.objects
                .filter(started_at__gte=twelve_months_ago)
                .annotate(month=TruncMonth('started_at'))
                .values('month')
                .annotate(
                    revenue=Sum('amount_paid_usd'),
                    count=Count('id')
                )
                .order_by('month')
            )

            # Oylik yangi tenantlar
            monthly_tenants = (
                Organization.objects
                .filter(created_on__gte=twelve_months_ago)
                .annotate(month=TruncMonth('created_on'))
                .values('month')
                .annotate(count=Count('id'))
                .order_by('month')
            )

            tenant_map = {
                item['month'].strftime('%b'): item['count']
                for item in monthly_tenants
            }

            chart_data = []
            for item in monthly_revenue:
                month_name = item['month'].strftime('%b')
                chart_data.append({
                    "name": month_name,
                    "revenue": float(item['revenue'] or 0),
                    "tenants": tenant_map.get(month_name, 0),
                })

            return CustomResponse.success(data={
                "chart_data": chart_data,
            })

        except Exception as e:
            logger.error("SuperAdminRevenueHistoryView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class SuperAdminAuditLogView(APIView):
    """
    GET /superadmin/audit-log/ - Platformadagi oxirgi hodisalar
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.organizations.models.organization import Organization
            from django.utils import timezone
            from datetime import timedelta

            events = []

            # Oxirgi yaratilgan tenantlar
            recent_orgs = Organization.objects.order_by('-created_on')[:5]
            for org in recent_orgs:
                time_diff = timezone.now() - org.created_on
                if time_diff.days > 0:
                    time_str = f"{time_diff.days}d ago"
                elif time_diff.seconds >= 3600:
                    time_str = f"{time_diff.seconds // 3600}h ago"
                else:
                    time_str = f"{time_diff.seconds // 60}m ago"

                events.append({
                    "action": "Tenant Provisioned",
                    "target": org.name,
                    "user": "SuperAdmin",
                    "time": time_str,
                    "status": "Success",
                })

            # Oxirgi subscriptionlar
            from apps.organizations.models.subscription import TenantSubscription
            recent_subs = TenantSubscription.objects.select_related(
                'organization', 'plan'
            ).order_by('-started_at')[:3]
            for sub in recent_subs:
                time_diff = timezone.now() - sub.started_at if sub.started_at else timedelta(0)
                if time_diff.days > 0:
                    time_str = f"{time_diff.days}d ago"
                elif time_diff.seconds >= 3600:
                    time_str = f"{time_diff.seconds // 3600}h ago"
                else:
                    time_str = f"{time_diff.seconds // 60}m ago"

                events.append({
                    "action": "Subscription Created",
                    "target": f"{sub.organization.name} - {sub.plan.name if sub.plan else 'N/A'}",
                    "user": "System",
                    "time": time_str,
                    "status": "Success" if sub.status == 'active' else "Warning",
                })

            # Vaqt bo'yicha saralash
            events.sort(key=lambda x: x['time'])

            return CustomResponse.success(data={
                "events": events[:10],
            })

        except Exception as e:
            logger.error("SuperAdminAuditLogView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )
