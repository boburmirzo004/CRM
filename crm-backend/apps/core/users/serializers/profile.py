from rest_framework import serializers

class UserProfileSerializer(serializers.Serializer):
    """
    Serializer for retrieving user profile
    """
    id = serializers.IntegerField(read_only=True)
    phone_number = serializers.CharField(read_only=True)
    first_name = serializers.CharField(read_only=True)
    last_name = serializers.CharField(read_only=True)
    middle_name = serializers.CharField(read_only=True)
    user_type = serializers.CharField(read_only=True)
    language = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    roles = serializers.SerializerMethodField()

    def get_roles(self, obj):
        return list(obj.roles.values_list('name', flat=True))


class UpdateProfileSerializer(serializers.Serializer):
    """
    Serializer for updating user profile
    """
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    middle_name = serializers.CharField(required=False, allow_blank=True)
    language = serializers.CharField(required=False, allow_blank=True)
