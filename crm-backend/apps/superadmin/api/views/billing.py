import logging
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)

def _is_superuser(request):
    return request.user.is_superuser

from apps.organizations.models.subscription import TenantSubscription, SubscriptionPlan

class SuperAdminSubscriptionsView(APIView):
    """
    GET /superadmin/subscriptions/ - Barcha obunalar (payments audit log)
    GET /superadmin/subscriptions/plans/ - Subscription planlar
    PATCH /superadmin/subscriptions/plans/{id}/ - Plan narxini yangilash
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from apps.shared.utils.custom_pagination import CustomPageNumberPagination

            search = request.query_params.get('search', '')
            status = request.query_params.get('status', '')

            qs = TenantSubscription.objects.select_related(
                'organization', 'plan'
            ).order_by('-started_at')

            if search:
                from django.db.models import Q
                qs = qs.filter(Q(organization__name__icontains=search))
            if status:
                qs = qs.filter(status=status)

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)

            data = [
                {
                    "id": s.id,
                    "transaction_id": s.transaction_id or f"TX-{s.id:04d}",
                    "organization": {
                        "id": s.organization_id,
                        "name": s.organization.name,
                        "org_type": s.organization.org_type,
                    },
                    "plan": {
                        "id": s.plan_id,
                        "name": s.plan.name,
                        "tier": s.plan.tier,
                    },
                    "status": s.status,
                    "amount_paid_usd": float(s.amount_paid_usd),
                    "payment_provider": s.payment_provider or "manual",
                    "started_at": s.started_at.isoformat() if s.started_at else None,
                    "expires_at": s.expires_at.isoformat() if s.expires_at else None,
                }
                for s in page
            ]

            return CustomResponse.success(
                data=paginator.get_paginated_response(data)
            )

        except Exception as e:
            logger.error("SuperAdminSubscriptionsView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

class SuperAdminPlansView(APIView):
    """
    GET /superadmin/plans/  - Barcha subscription planlar
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            plans = SubscriptionPlan.objects.filter(is_active=True).order_by('price_usd')
            data = [
                {
                    "id": p.id,
                    "name": p.name,
                    "tier": p.tier,
                    "price_usd": float(p.price_usd),
                    "max_users": p.max_users,
                    "max_storage_gb": p.max_storage_gb,
                    "features": p.features,
                    "is_popular": p.is_popular,
                    "subscriber_count": p.subscriptions.filter(status='active').count(),
                }
                for p in plans
            ]
            return CustomResponse.success(data=data)

        except Exception as e:
            logger.error("SuperAdminPlansView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

    def patch(self, request, plan_id):
        """Tarif narxini yangilash"""
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            plan = SubscriptionPlan.objects.filter(id=plan_id).first()
            if not plan:
                return CustomResponse.not_found()

            price_usd = request.data.get('price_usd')
            if price_usd is not None:
                plan.price_usd = float(price_usd)

            name = request.data.get('name')
            if name:
                plan.name = name

            is_popular = request.data.get('is_popular')
            if is_popular is not None:
                plan.is_popular = bool(is_popular)

            plan.save()
            logger.info(f"Plan '{plan.name}' updated by superadmin: price_usd={plan.price_usd}")

            return CustomResponse.success(data={
                "id": plan.id,
                "name": plan.name,
                "tier": plan.tier,
                "price_usd": float(plan.price_usd),
                "is_popular": plan.is_popular,
            })

        except Exception as e:
            logger.error("SuperAdminPlansView PATCH error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

