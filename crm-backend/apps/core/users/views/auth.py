from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken, AccessToken
from drf_spectacular.utils import extend_schema

from apps.core.users.models.users import User, VerificationCode
from apps.core.users.models.device import Device, TokenBlocklist, AppVersion
from apps.shared.utils.custom_response import CustomResponse
from apps.core.users.serializers import (
    SendCodeSerializer, VerifyCodeSerializer, TokenRefreshSerializer,
    PasswordLoginSerializer, PasswordSignupSerializer
)
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)

@extend_schema(request=SendCodeSerializer)
class SendCodeView(APIView):
    """
    Sends a 6-digit SMS verification code to the phone number.
    Creates a new inactive user if not exists.
    """
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = SendCodeSerializer(data=request.data)
        if not serializer.is_valid():
            return CustomResponse.validation_error(errors=serializer.errors)
        
        phone_number = serializer.validated_data['phone_number']
        
        from django.core.cache import cache
        
        # 1. Bir raqamga kuniga max 5 ta SMS
        daily_key = f'sms_daily_{phone_number}'
        daily_count = cache.get(daily_key, 0)
        if daily_count >= 5:
            return CustomResponse.error(
                message="Bugun ushbu raqamga SMS limiti tugadi. Ertaga urinib ko'ring.",
                code="sms_daily_limit",
                status_code=429
            )
            
        # 2. Oxirgi SMSdan keyin 60 soniya kutish
        cooldown_key = f'sms_cooldown_{phone_number}'
        if cache.get(cooldown_key):
            return CustomResponse.error(
                message="Iltimos 60 soniya kuting.",
                code="sms_cooldown",
                status_code=429
            )
        
        try:
            user, created = User.objects.get_or_create(
                phone_number=phone_number,
                defaults={'is_active': False, 'user_type': 'patient'}
            )
            
            if hasattr(User, 'generate_verification_code'):
                code = user.generate_verification_code()
            else:
                import random
                code = str(random.randint(100000, 999999))
            
            VerificationCode.objects.filter(user=user, is_used=False).delete()
            
            VerificationCode.objects.create(
                user=user,
                code=code,
                expires_at=timezone.now() + timezone.timedelta(seconds=120)
            )
            
            from apps.core.users.tasks import send_sms_task
            
            try:
                # delay() o'rniga apply_async() va xatoni tutish
                send_sms_task.apply_async(kwargs={'phone_number': phone_number, 'code': code})
            except Exception as e:
                logger.error(f"Celery apply_async error: {e}")
                return CustomResponse.error(
                    message="SMS yuborishda xato. Keyinroq urinib ko'ring.",
                    code="sms_send_failed",
                    status_code=503
                )
            
            # Limitlarni yangilash faqat muvaffaqiyatli bo'lsa
            cache.set(daily_key, daily_count + 1, timeout=86400)  # 24 soat
            cache.set(cooldown_key, True, timeout=60)  # 60 soniya
            
            return CustomResponse.success(data={"message": "Kod yuborildi", "expires_in": 120})
            
        except Exception as e:
            logger.error(f"SendCode error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


@extend_schema(request=VerifyCodeSerializer)
class VerifyCodeView(APIView):
    """
    Verifies SMS code and returns JWT tokens.
    Activates user and registers device.
    """
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = VerifyCodeSerializer(data=request.data)
        if not serializer.is_valid():
            return CustomResponse.validation_error(errors=serializer.errors)
            
        data = serializer.validated_data
        
        from django.core.cache import cache
        phone_number = data['phone_number']
        
        # Noto'g'ri urinishlar soni
        attempts_key = f'otp_attempts_{phone_number}'
        attempts = cache.get(attempts_key, 0)
        
        if attempts >= 5:
            return CustomResponse.error(
                message="Juda ko'p noto'g'ri urinish. 15 daqiqa kuting.",
                code="too_many_attempts",
                status_code=429
            )
        
        try:
            user = User.objects.get(phone_number=phone_number)
            
            verif_code = VerificationCode.objects.filter(
                user=user, 
                code=data['code'],
                is_used=False,
                expires_at__gt=timezone.now()
            ).first()
            
            if not verif_code:
                cache.set(attempts_key, attempts + 1, timeout=900)  # 15 daqiqa
                return CustomResponse.error(message_key="INVALID_CODE", status_code=400, errors="Xato yoki eskirgan kod")
                
            # Agar kod to'g'ri bo'lsa — attemptlarni tozala:
            cache.delete(attempts_key)
            cache.delete(f'sms_cooldown_{phone_number}')
                
            verif_code.is_used = True
            verif_code.save()
            
            user.is_active = True
            user.save()
            
            app_version, _ = AppVersion.objects.get_or_create(version_number=data['app_version'])
            
            device, created = Device.objects.get_or_create(
                device_id=data['device_id'],
                defaults={
                    'user': user,
                    'device_model': data['device_model'],
                    'device_type': data['device_type'],
                    'ip_address': data['ip_address'],
                    'firebase_token': data.get('firebase_token', ''),
                    'app_version': app_version
                }
            )
            
            # Barchasini bitta save() ga birlashtiramiz
            device.user = user
            device.ip_address = data['ip_address']
            device.last_login = timezone.now()
            device.is_active = True
            
            if data.get('firebase_token'):
                device.firebase_token = data['firebase_token']
                
            device.app_version = app_version
            
            refresh = RefreshToken.for_user(user)
            device.refresh_token_jti = refresh['jti']
            device.refresh_token_expires_at = timezone.now() + refresh.lifetime
            
            # Yagona save
            device.save()
            
            access = refresh.access_token
            
            return CustomResponse.success(data={
                "access": str(access),
                "refresh": str(refresh),
                "token_type": "Bearer",
                "expires_at": int(access['exp']),
                "refresh_expires_at": int(refresh['exp']),
                "user": {
                    "id": user.id,
                    "phone_number": user.phone_number,
                    "user_type": user.user_type,
                    "first_name": user.first_name,
                    "last_name": user.last_name
                }
            })
            
        except User.DoesNotExist:
            return CustomResponse.error(message_key="USER_NOT_FOUND", status_code=404)
        except Exception as e:
            logger.error(f"VerifyCode error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class LogoutView(APIView):
    """
    Logs out the user from current device
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            auth_header = request.headers.get('Authorization', '')
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]
                access = AccessToken(token)
                
                if hasattr(TokenBlocklist, 'block_token'):
                    TokenBlocklist.block_token(token)
                else:
                    from datetime import datetime, timezone as dt_timezone
                    
                    expires_at = datetime.fromtimestamp(
                        access['exp'], tz=dt_timezone.utc
                    )
                    
                    TokenBlocklist.objects.get_or_create(
                        jti=access['jti'],
                        defaults={
                            'user': request.user,
                            'expires_at': expires_at
                        }
                    )
            
            device_id = request.data.get('device_id')
            if device_id:
                device = Device.objects.filter(user=request.user, device_id=device_id).first()
                if device:
                    if hasattr(device, 'logout'):
                        device.logout()
                    else:
                        device.is_active = False
                        device.save()
                        
            return CustomResponse.success(data={"message": "Chiqildi"})
        except Exception as e:
            logger.error(f"Logout error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


class LogoutAllView(APIView):
    """
    Logs out the user from all devices
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            if hasattr(Device, 'logout_all_devices'):
                Device.logout_all_devices(request.user)
            else:
                Device.objects.filter(user=request.user).update(is_active=False)
            
            return CustomResponse.success(data={"message": "Barcha qurilmalardan chiqildi"})
        except Exception as e:
            logger.error(f"LogoutAll error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


@extend_schema(request=TokenRefreshSerializer)
class RefreshTokenView(APIView):
    """
    Refreshes access token for a valid device
    """
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = TokenRefreshSerializer(data=request.data)
        if not serializer.is_valid():
            return CustomResponse.validation_error(errors=serializer.errors)
            
        data = serializer.validated_data
        
        try:
            refresh = RefreshToken(data['refresh'])
            
            device = Device.objects.filter(device_id=data['device_id'], refresh_token_jti=refresh['jti'], is_active=True).first()
            if not device:
                return CustomResponse.error(message_key="INVALID_DEVICE", status_code=401, errors="Qurilma topilmadi yoki token yaroqsiz")
                
            if hasattr(Device, 'is_token_valid') and not Device.is_token_valid(refresh['jti']):
                return CustomResponse.error(message_key="INVALID_TOKEN", status_code=401, errors="Token bloklangan")
                
            new_refresh = RefreshToken.for_user(device.user)
            
            # Barcha o'zgarishlarni bitta save() ga birlashtiramiz
            device.ip_address = request.META.get('REMOTE_ADDR', '')
            device.last_login = timezone.now()
            device.is_active = True
            device.refresh_token_jti = new_refresh['jti']
            device.refresh_token_expires_at = timezone.now() + new_refresh.lifetime
            device.save()
            
            access = new_refresh.access_token
            
            return CustomResponse.success(data={
                "access": str(access),
                "refresh": str(new_refresh),
                "expires_at": int(access['exp'])
            })
            
        except Exception as e:
            logger.error(f"RefreshToken error: {e}")
            return CustomResponse.error(message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500)


@extend_schema(request=PasswordLoginSerializer)
class PasswordLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        email = request.data.get('email')
        password = request.data.get('password')
        if not email or not password:
            return CustomResponse.error(
                message_key="VALIDATION_ERROR",
                request=request,
                errors="Email va parol kiritilishi shart",
                status_code=400
            )
        
        user = User.objects.filter(email=email).first() or User.objects.filter(phone_number=email).first()
        if not user:
            return CustomResponse.error(
                message_key="USER_NOT_FOUND",
                request=request,
                status_code=401
            )
        
        if not user.check_password(password):
            return CustomResponse.error(
                message_key="USER_NOT_FOUND",
                request=request,
                status_code=401
            )
        
        if not user.is_active:
            return CustomResponse.error(
                message_key="USER_IS_NOT_ACTIVE",
                request=request,
                status_code=403
            )
            
        refresh = RefreshToken.for_user(user)
        access = refresh.access_token

        from apps.organizations.models.organization import Organization
        org = Organization.objects.filter(phone=user.phone_number).first()
        org_type = org.org_type if org else "clinic"

        return CustomResponse.success(
            message_key="SUCCESS",
            request=request,
            data={
                "tokens": {
                    "access": str(access),
                    "refresh": str(refresh),
                },
                "user": {
                    "id": user.id,
                    "phone_number": user.phone_number,
                    "email": user.email,
                    "user_type": user.user_type or "admin",
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "org_type": org_type
                }
            }
        )


@extend_schema(request=PasswordSignupSerializer)
class PasswordSignupView(APIView):
    permission_classes = [AllowAny]

    def _get_org_from_request(self, request):
        """Hozirgi subdomain orqali Organization va org_type aniqlash."""
        from apps.organizations.models.organization import Organization
        from apps.organizations.models.domain import Domain

        host = request.get_host().split(':')[0]  # port ni olib tashlash
        domain_obj = Domain.objects.filter(domain=host).select_related('tenant').first()
        if domain_obj and domain_obj.tenant.schema_name != 'public':
            return domain_obj.tenant
        return None

    def _create_tenant_profile(self, user, org):
        """Tenant schemada patient yoki student profil yaratish (agar yo'q bo'lsa)."""
        if not org:
            return

        if org.org_type == 'clinic':
            from apps.clinic.patients.models import Patient
            Patient.objects.get_or_create(
                user=user,
                defaults={
                    'full_name': user.first_name or '',
                    'phone': user.phone_number,
                    'status': 'active',
                    'gender': 'male',  # default, keyinchalik profilda yangilanadi
                }
            )

        elif org.org_type == 'education':
            from apps.education.students.models import Student
            Student.objects.get_or_create(
                user=user,
                defaults={
                    'phone': user.phone_number,
                    'is_active': True,
                }
            )

    def post(self, request, *args, **kwargs):
        name     = request.data.get('name', '')
        email    = request.data.get('email', '').strip()
        phone    = request.data.get('phone', '').strip()
        password = request.data.get('password', '')
        org_name = request.data.get('orgName')
        org_type_param = request.data.get('orgType', 'clinic')

        if not phone or not password:
            return CustomResponse.error(
                message_key="VALIDATION_ERROR",
                request=request,
                errors="Telefon va parol kiritilishi shart",
                status_code=400
            )

        # ── Hozirgi tenant (subdomain)ni aniqlaymiz ─────────────────────────
        org = self._get_org_from_request(request)

        # ── UPSERT: telefon YOKI email orqali mavjud userni qidiramiz ────────
        from django.db.models import Q
        existing_user = None

        if phone:
            existing_user = User.objects.filter(phone_number=phone).first()
        if existing_user is None and email:
            existing_user = User.objects.filter(email=email).first()

        if existing_user:
            # Parolni tekshiramiz — kimligini tasdiqlash uchun
            if not existing_user.check_password(password):
                return CustomResponse.error(
                    message="Parol noto'g'ri. Iltimos to'g'ri parolingizni kiriting.",
                    code="wrong_password",
                    status_code=401
                )

            # Parol to'g'ri → tenant profiliga qo'shamiz (duplikat bo'lmaydi)
            user = existing_user
            logger.info(
                f"Upsert signup: mavjud user "
                f"(phone={existing_user.phone_number}, email={existing_user.email}) "
                f"→ tenant '{org}' ga qo'shildi"
            )

        else:
            # Yangi user — telefon ham, email ham yangi bo'lishi kerak
            if not phone and not email:
                return CustomResponse.error(
                    message_key="VALIDATION_ERROR",
                    request=request,
                    errors="Telefon raqam yoki email kiritilishi shart",
                    status_code=400
                )

            name_parts = name.split(' ', 1)
            first_name = name_parts[0] if len(name_parts) > 0 else ""
            last_name  = name_parts[1] if len(name_parts) > 1 else ""

            # Yangi tashkilot signup'i uchun user_type = 'admin', aks holda org_type ga qarab
            if org_name:
                default_user_type = 'admin'
            elif org and org.org_type == 'education':
                default_user_type = 'student'
            else:
                default_user_type = 'patient'

            user = User.objects.create_user(
                phone_number=phone or None,
                password=password,
                email=email or None,
                first_name=first_name,
                last_name=last_name,
                user_type=default_user_type,
                is_active=True
            )
            logger.info(
                f"Signup: yangi user yaratildi "
                f"(phone={phone or '-'}, email={email or '-'}), "
                f"user_type={default_user_type}"
            )

        # ── Yangi tashkilot yaratish (faqat orgName yuborilsa) ────────────────
        if org_name:
            from apps.organizations.models.organization import Organization
            from apps.organizations.models.domain import Domain
            import re

            schema_prefix = re.sub(r'[^a-z0-9]', '', org_name.lower())
            if not schema_prefix:
                schema_prefix = f"org_{user.id}"
            if Organization.objects.filter(schema_name=schema_prefix).exists():
                schema_prefix = f"{schema_prefix}_{user.id}"

            new_org = Organization.objects.create(
                schema_name=schema_prefix,
                name=org_name,
                org_type=org_type_param,
                phone=phone,
                status='Active'
            )
            Domain.objects.create(
                domain=f"{schema_prefix}.localhost",
                tenant=new_org,
                is_primary=True
            )
            # Yangi tashkilot signup → org ni yangilash
            org = new_org

        # ── Tenant profil yaratish (patient yoki student) ─────────────────────
        self._create_tenant_profile(user, org)

        # ── Token qaytarish ───────────────────────────────────────────────────
        refresh = RefreshToken.for_user(user)
        access  = refresh.access_token

        effective_org_type = org.org_type if org else org_type_param

        return CustomResponse.success(
            message_key="CREATED",
            request=request,
            data={
                "tokens": {
                    "access":  str(access),
                    "refresh": str(refresh),
                },
                "user": {
                    "id":           user.id,
                    "phone_number": user.phone_number,
                    "email":        user.email,
                    "user_type":    user.user_type,
                    "first_name":   user.first_name,
                    "last_name":    user.last_name,
                    "org_type":     effective_org_type,
                }
            },
            status_code=201
        )



