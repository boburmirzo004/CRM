import logging

from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.organizations.models.organization import Organization
from apps.organizations.models.domain import Domain
from apps.organizations.serializers import (
    OrganizationListSerializer, OrganizationDetailSerializer,
    OrganizationCreateSerializer, OrganizationUpdateSerializer,
)
from apps.organizations.models.domain import Domain

logger = logging.getLogger(__name__)


class OrganizationListView(APIView):
    """GET /organizations/ — faqat superuser"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not request.user.is_superuser:
                return CustomResponse.forbidden()

            qs = Organization.objects.prefetch_related('domains').all()

            org_type = request.query_params.get('org_type')
            status   = request.query_params.get('status')
            search   = request.query_params.get('search')

            if org_type:
                qs = qs.filter(org_type=org_type)
            if status:
                qs = qs.filter(status=status)
            if search:
                qs = qs.filter(
                    Q(name__icontains=search) | Q(schema_name__icontains=search)
                )

            paginator = CustomPageNumberPagination()
            page = paginator.paginate_queryset(qs, request)
            return CustomResponse.success(
                data=paginator.get_paginated_response(
                    OrganizationListSerializer(page, many=True).data
                )
            )

        except Exception as e:
            logger.error("OrganizationListView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class OrganizationCreateView(APIView):
    """POST /organizations/create/ — yangi tenant yaratish"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not request.user.is_superuser:
                return CustomResponse.forbidden()

            serializer = OrganizationCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            data = serializer.validated_data
            domain_prefix = data.pop('domain')

            # django-tenants schemani auto yaratadi (auto_create_schema=True)
            org = Organization.objects.create(
                schema_name=data['schema_name'],
                name=data['name'],
                org_type=data['org_type'],
                phone=data.get('phone', ''),
                address=data.get('address', ''),
                region=data.get('region', ''),
                status='Pending',
            )

            # Birlamchi domen qo'shish
            Domain.objects.create(
                domain=f"{domain_prefix}.localhost",
                tenant=org,
                is_primary=True,
            )

            return CustomResponse.success(
                data=OrganizationDetailSerializer(org).data,
                status_code=201,
            )

        except Exception as e:
            logger.error("OrganizationCreateView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class OrganizationDetailView(APIView):
    """GET /organizations/{id}/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            if not request.user.is_superuser:
                return CustomResponse.forbidden()

            org = Organization.objects.filter(id=id).first()
            if not org:
                return CustomResponse.not_found()

            return CustomResponse.success(data=OrganizationDetailSerializer(org).data)

        except Exception as e:
            logger.error("OrganizationDetailView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class OrganizationUpdateView(APIView):
    """PATCH /organizations/{id}/update/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        try:
            if not request.user.is_superuser:
                return CustomResponse.forbidden()

            org = Organization.objects.filter(id=id).first()
            if not org:
                return CustomResponse.not_found()

            serializer = OrganizationUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)

            for attr, value in serializer.validated_data.items():
                setattr(org, attr, value)
            org.save()

            return CustomResponse.success(data=OrganizationDetailSerializer(org).data)

        except Exception as e:
            logger.error("OrganizationUpdateView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class OrganizationActivateView(APIView):
    """POST /organizations/{id}/activate/"""
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        try:
            if not request.user.is_superuser:
                return CustomResponse.forbidden()

            org = Organization.objects.filter(id=id).first()
            if not org:
                return CustomResponse.not_found()

            org.status = 'Active'
            org.save(update_fields=['status'])
            return CustomResponse.success(data={"message": "Tashkilot faollashtirildi"})

        except Exception as e:
            logger.error("OrganizationActivateView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class OrganizationDeactivateView(APIView):
    """POST /organizations/{id}/deactivate/"""
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        try:
            if not request.user.is_superuser:
                return CustomResponse.forbidden()

            org = Organization.objects.filter(id=id).first()
            if not org:
                return CustomResponse.not_found()

            org.status = 'Suspended'
            org.save(update_fields=['status'])
            return CustomResponse.success(data={"message": "Tashkilot to'xtatildi"})

        except Exception as e:
            logger.error("OrganizationDeactivateView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class OrganizationDeleteView(APIView):
    """DELETE /organizations/{id}/delete/ — Tenantni to'liq o'chirish
    
    DIQQAT: Bu amal qaytarib bo'lmaydi! Organization o'chganda uning
    barcha schema va ma'lumotlari ham o'chadi (django-tenants avtomatik).
    Faqat superuser bajarishi mumkin.
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            if not request.user.is_superuser:
                return CustomResponse.forbidden()

            org = Organization.objects.filter(id=id).first()
            if not org:
                return CustomResponse.not_found()

            # Tenant public schemaga ulangan bo'lsa o'chirib bo'lmaydi
            if org.schema_name == 'public':
                return CustomResponse.error(
                    message_key="FORBIDDEN",
                    context={"error": "Public schema o'chirib bo'lmaydi"},
                    status_code=400
                )

            org_name = org.name
            # django-tenants Organization.delete() chaqirilganda
            # PostgreSQL schema ham avtomatik o'chadi (auto_create_schema=True)
            org.delete()

            logger.info(f"Tenant '{org_name}' (id={id}) superadmin tomonidan o'chirildi")
            return CustomResponse.success(
                data={"message": f"'{org_name}' tashkiloti va uning barcha ma'lumotlari o'chirildi"}
            )

        except Exception as e:
            logger.error("OrganizationDeleteView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )
