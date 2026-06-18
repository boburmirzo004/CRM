from rest_framework import serializers

class ParentSerializer(serializers.Serializer):
    """Serializer for Parent"""
    id = serializers.IntegerField(read_only=True)
    full_name = serializers.CharField(read_only=True)
    phone = serializers.CharField(read_only=True)
    relation = serializers.CharField(read_only=True)
    is_primary = serializers.BooleanField(read_only=True)

class ParentCreateSerializer(serializers.Serializer):
    """Serializer for creating Parent"""
    full_name = serializers.CharField(required=True)
    phone = serializers.CharField(required=True)
    relation = serializers.CharField(required=True)
    is_primary = serializers.BooleanField(required=False, default=False)
