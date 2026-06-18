from rest_framework import serializers

class DoctorRatingSerializer(serializers.Serializer):
    """Serializer for DoctorRating"""
    id = serializers.IntegerField(read_only=True)
    rating = serializers.IntegerField(read_only=True)
    comment = serializers.CharField(read_only=True)
    is_anonymous = serializers.BooleanField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)
    patient_name = serializers.SerializerMethodField()

    def get_patient_name(self, obj):
        if obj.is_anonymous:
            return "Anonim"
        return obj.patient.user.get_full_name() if obj.patient and obj.patient.user else "Noma'lum"
