from rest_framework import serializers
import re

class SendCodeSerializer(serializers.Serializer):
    """
    Serializer for sending verification code via SMS
    """
    phone_number = serializers.CharField(required=True)

    def validate_phone_number(self, value):
        if not re.match(r'^\+998\d{9}$', value):
            raise serializers.ValidationError("Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak")
        return value


class VerifyCodeSerializer(serializers.Serializer):
    """
    Serializer for verifying the SMS code
    """
    DEVICE_TYPE_CHOICES = (
        ('android', 'Android'),
        ('ios', 'iOS'),
        ('web', 'Web'),
    )
    phone_number = serializers.CharField(required=True)
    code = serializers.CharField(max_length=6, required=True)
    device_model = serializers.CharField(required=True)
    device_type = serializers.ChoiceField(choices=DEVICE_TYPE_CHOICES, required=True)
    device_id = serializers.CharField(required=True)
    ip_address = serializers.IPAddressField(required=True)
    firebase_token = serializers.CharField(required=False, allow_blank=True)
    app_version = serializers.CharField(required=True)


class TokenRefreshSerializer(serializers.Serializer):
    """
    Serializer for refreshing access token
    """
    refresh = serializers.CharField(required=True)
    device_id = serializers.CharField(required=True)


class PasswordLoginSerializer(serializers.Serializer):
    email = serializers.CharField(required=True, help_text="Email yoki Telefon raqam")
    password = serializers.CharField(required=True, style={'input_type': 'password'})


class PasswordSignupSerializer(serializers.Serializer):
    name = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=True)
    phone = serializers.CharField(required=True)
    password = serializers.CharField(required=True, style={'input_type': 'password'})
    orgName = serializers.CharField(required=False, allow_blank=True)
    orgType = serializers.ChoiceField(choices=[('clinic', 'Klinika'), ('education', 'Ta\'lim markazi')], default='clinic')

