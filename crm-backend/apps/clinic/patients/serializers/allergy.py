from rest_framework import serializers

class AllergySerializer(serializers.Serializer):
    """Serializer for Allergy"""
    id = serializers.IntegerField(read_only=True)
    allergen = serializers.CharField(read_only=True)
    allergy_type = serializers.CharField(read_only=True)
    severity = serializers.CharField(read_only=True)
    reaction = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
