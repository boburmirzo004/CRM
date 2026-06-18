from rest_framework import serializers

class SubjectSerializer(serializers.Serializer):
    """Serializer for Subject"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    code = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True)
    icon = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)

class SubjectCreateSerializer(serializers.Serializer):
    """Serializer for creating Subject"""
    name = serializers.CharField(required=True)
    code = serializers.CharField(required=False, allow_blank=True)
    description = serializers.CharField(required=False, allow_blank=True)
    icon = serializers.CharField(required=False, allow_blank=True)
