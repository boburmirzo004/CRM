from rest_framework import serializers

class MedicineSerializer(serializers.Serializer):
    """Serializer for Medicine"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    generic_name = serializers.CharField(read_only=True)
    unit = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)

class MedicineStockSerializer(serializers.Serializer):
    """Serializer for MedicineStock"""
    id = serializers.IntegerField(read_only=True)
    medicine = MedicineSerializer(read_only=True)
    quantity = serializers.IntegerField(read_only=True)
    price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    expires_at = serializers.DateField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

class MedicineListSerializer(serializers.Serializer):
    """Lightweight serializer for Medicine list"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    generic_name = serializers.CharField(read_only=True)
    unit = serializers.CharField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)
    current_stock = serializers.SerializerMethodField()

    def get_current_stock(self, obj):
        from apps.clinic.pharmacies.models.stock import MedicineStock
        stock = MedicineStock.objects.filter(medicine=obj).order_by('-updated_at').first()
        return stock.quantity if stock else 0

class MedicineCreateSerializer(serializers.Serializer):
    """Serializer for creating Medicine"""
    name = serializers.CharField(required=True)
    generic_name = serializers.CharField(required=True)
    unit = serializers.CharField(required=True)
    description = serializers.CharField(required=False, allow_blank=True)

    def validate_name(self, value):
        from apps.clinic.pharmacies.models.stock import Medicine
        if Medicine.objects.filter(name__iexact=value).exists():
            raise serializers.ValidationError("Bu dori allaqachon mavjud")
        return value

class StockUpdateSerializer(serializers.Serializer):
    """Serializer for updating Stock"""
    quantity = serializers.IntegerField(required=True)
    price = serializers.DecimalField(max_digits=10, decimal_places=2, required=True)
    expires_at = serializers.DateField(required=True)
