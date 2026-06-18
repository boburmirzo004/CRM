from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse
from apps.shared.utils.custom_pagination import CustomPageNumberPagination
from apps.clinic.pharmacies.models.stock import Medicine, MedicineStock
from apps.clinic.pharmacies.serializers.pharmacy import (
    MedicineListSerializer, MedicineSerializer, MedicineCreateSerializer,
    MedicineStockSerializer, StockUpdateSerializer
)
import logging
from django.db.models import Q
from django.utils import timezone

logger = logging.getLogger(__name__)

class MedicineListView(APIView):
    """Barcha dorilar ro'yxati"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('medicine.view'):
                return CustomResponse.forbidden()
                
            medicines = Medicine.objects.all()
            
            is_active = request.query_params.get('is_active')
            unit = request.query_params.get('unit')
            search = request.query_params.get('search')
            
            if is_active is not None:
                is_active = str(is_active).lower() == 'true'
                medicines = medicines.filter(is_active=is_active)
            if unit:
                medicines = medicines.filter(unit=unit)
            if search:
                medicines = medicines.filter(
                    Q(name__icontains=search) | 
                    Q(generic_name__icontains=search)
                )
                
            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(medicines, request)
            serializer = MedicineListSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"MedicineListView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class MedicineCreateView(APIView):
    """Yangi dori yaratish"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('medicine.create'):
                return CustomResponse.forbidden()
                
            serializer = MedicineCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            medicine = Medicine.objects.create(**serializer.validated_data)
            return CustomResponse.success(data=MedicineSerializer(medicine).data, status_code=201)
        except Exception as e:
            logger.error(f"MedicineCreateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class MedicineDetailView(APIView):
    """Dori to'liq ma'lumoti"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('medicine.view'):
                return CustomResponse.forbidden()
                
            medicine = Medicine.objects.filter(id=id).first()
            if not medicine:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            data = MedicineSerializer(medicine).data
            stock = MedicineStock.objects.filter(medicine=medicine).order_by('-updated_at').first()
            if stock:
                data['stock'] = MedicineStockSerializer(stock).data
            else:
                data['stock'] = None
                
            return CustomResponse.success(data=data)
        except Exception as e:
            logger.error(f"MedicineDetailView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class MedicineUpdateView(APIView):
    """Dorini tahrirlash"""
    permission_classes = [IsAuthenticated]
    
    def patch(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('medicine.update'):
                return CustomResponse.forbidden()
                
            medicine = Medicine.objects.filter(id=id).first()
            if not medicine:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            serializer = MedicineCreateSerializer(data=request.data, partial=True)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            for attr, value in serializer.validated_data.items():
                setattr(medicine, attr, value)
            medicine.save()
            return CustomResponse.success(data=MedicineSerializer(medicine).data)
        except Exception as e:
            logger.error(f"MedicineUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class StockUpdateView(APIView):
    """Omborni yangilash"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, id, *args, **kwargs):
        try:
            if not request.user.has_permission('medicine.update'):
                return CustomResponse.forbidden()
                
            medicine = Medicine.objects.filter(id=id).first()
            if not medicine:
                return CustomResponse.not_found(message_key="NOT_FOUND")
                
            serializer = StockUpdateSerializer(data=request.data)
            if not serializer.is_valid():
                return CustomResponse.validation_error(errors=serializer.errors)
                
            stock = MedicineStock.objects.create(
                medicine=medicine,
                quantity=serializer.validated_data['quantity'],
                price=serializer.validated_data['price'],
                expires_at=serializer.validated_data['expires_at']
            )
            return CustomResponse.success(data=MedicineStockSerializer(stock).data, status_code=201)
        except Exception as e:
            logger.error(f"StockUpdateView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class LowStockView(APIView):
    """Miqdori kam dorilar"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('medicine.view'):
                return CustomResponse.forbidden()
                
            stocks = MedicineStock.objects.filter(quantity__lt=10).order_by('quantity')
            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(stocks, request)
            serializer = MedicineStockSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"LowStockView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)

class ExpiredStockView(APIView):
    """Muddati o'tgan dorilar"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            if not request.user.has_permission('medicine.view'):
                return CustomResponse.forbidden()
                
            stocks = MedicineStock.objects.filter(expires_at__lt=timezone.now().date()).order_by('expires_at')
            paginator = CustomPageNumberPagination()
            paginated_data = paginator.paginate_queryset(stocks, request)
            serializer = MedicineStockSerializer(paginated_data, many=True)
            return CustomResponse.success(data=paginator.get_paginated_response(serializer.data))
        except Exception as e:
            logger.error(f"ExpiredStockView error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)
