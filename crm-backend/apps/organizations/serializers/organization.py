import re

from rest_framework import serializers

from apps.organizations.models.organization import Organization
from apps.organizations.models.domain import Domain


class DomainSerializer(serializers.Serializer):
    id         = serializers.IntegerField(read_only=True)
    domain     = serializers.CharField(read_only=True)
    is_primary = serializers.BooleanField(read_only=True)


class OrganizationListSerializer(serializers.Serializer):
    """Yengil — ro'yxat va frontend table uchun"""
    id          = serializers.IntegerField(read_only=True)
    name        = serializers.CharField(read_only=True)
    schema_name = serializers.CharField(read_only=True)
    org_type    = serializers.CharField(read_only=True)
    status      = serializers.CharField(read_only=True)
    phone       = serializers.CharField(read_only=True)
    address     = serializers.CharField(read_only=True)
    region      = serializers.CharField(read_only=True)
    created_on  = serializers.DateField(read_only=True)
    domains     = serializers.SerializerMethodField()

    def get_domains(self, obj):
        return DomainSerializer(obj.domains.all(), many=True).data


class OrganizationDetailSerializer(OrganizationListSerializer):
    """To'liq — detail uchun"""
    subscription = serializers.SerializerMethodField()

    def get_subscription(self, obj):
        try:
            sub = obj.subscriptions.order_by('-created_at').first()
            if not sub:
                return None
            return {
                "id":         sub.id,
                "plan":       getattr(sub, 'plan', None),
                "status":     getattr(sub, 'status', None),
                "started_at": getattr(sub, 'started_at', None),
                "expires_at": getattr(sub, 'expires_at', None),
            }
        except Exception:
            return None


class OrganizationCreateSerializer(serializers.Serializer):
    name        = serializers.CharField(required=True, max_length=255)
    schema_name = serializers.CharField(required=True, max_length=63)
    org_type    = serializers.ChoiceField(choices=['clinic', 'education', 'both'], required=True)
    phone       = serializers.CharField(required=False, allow_blank=True, max_length=20)
    address     = serializers.CharField(required=False, allow_blank=True)
    region      = serializers.CharField(required=False, allow_blank=True, max_length=100)
    domain      = serializers.CharField(required=True, max_length=100)

    def validate_schema_name(self, value):
        if not re.match(r'^[a-z0-9_]+$', value):
            raise serializers.ValidationError(
                "schema_name faqat a-z, 0-9 va _ dan iborat bo'lishi kerak"
            )
        if value in ('public', 'information_schema', 'pg_catalog'):
            raise serializers.ValidationError("Bu schema_name tizim tomonidan band qilingan")
        if Organization.objects.filter(schema_name=value).exists():
            raise serializers.ValidationError("Bu schema_name allaqachon mavjud")
        return value

    def validate_domain(self, value):
        # Faqat subdomain qismi (masalan: shifa → shifa.localhost)
        domain_full = f"{value}.localhost"
        if Domain.objects.filter(domain=domain_full).exists():
            raise serializers.ValidationError("Bu domen allaqachon mavjud")
        return value


class OrganizationUpdateSerializer(serializers.Serializer):
    """schema_name va org_type o'zgartirib bo'lmaydi"""
    name    = serializers.CharField(required=False, max_length=255)
    phone   = serializers.CharField(required=False, allow_blank=True, max_length=20)
    address = serializers.CharField(required=False, allow_blank=True)
    region  = serializers.CharField(required=False, allow_blank=True, max_length=100)
    status  = serializers.ChoiceField(
        choices=['Active', 'Pending', 'Suspended', 'Blocked'],
        required=False,
    )
