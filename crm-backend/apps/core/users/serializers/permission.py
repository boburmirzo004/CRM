from rest_framework import serializers
from apps.core.users.models.permissions import Permission


class PermissionSerializer(serializers.Serializer):
    """Yengil — ro'yxat uchun"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    codename = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True)
    module = serializers.SerializerMethodField()
    children_count = serializers.SerializerMethodField()

    def get_module(self, obj):
        return obj.codename.split('.')[0] if obj.codename and '.' in obj.codename else obj.codename

    def get_children_count(self, obj):
        return obj.children.count()


class PermissionTreeSerializer(serializers.Serializer):
    """2 daraja chuqurlikda daraxt"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    codename = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True)
    children = serializers.SerializerMethodField()

    def get_children(self, obj):
        qs = obj.children.all()
        return PermissionSerializer(qs, many=True).data
