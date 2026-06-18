import logging
import random
import string
from datetime import timedelta

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.core.cache import cache
from django.db import models
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from apps.shared.models.models import BaseModel, Language
from apps.core.users.models.permissions import Role, Permission

logger = logging.getLogger(__name__)


class UserManager(BaseUserManager):
    def create_user(self, phone_number=None, password=None, **extra_fields):
        if not phone_number:
            raise ValueError('Telefon raqam kiritilishi shart')
        user = self.model(phone_number=phone_number, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone_number=None, password=None, **extra_fields):
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)

        if extra_fields.get('is_staff') is False:
            raise ValueError('Superuser uchun is_staff=True bo\'lishi shart')
        if extra_fields.get('is_superuser') is False:
            raise ValueError('Superuser uchun is_superuser=True bo\'lishi shart')

        return self.create_user(phone_number, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin, BaseModel):
    class UserType(models.TextChoices):
        SUPER_ADMIN = 'super_admin', 'Super Admin'
        ADMIN = 'admin', 'Admin'
        # Klinika
        DOCTOR = 'doctor', 'Shifokor'
        DOCTOR_ASSISTANT = 'doctor_assistant', 'Shifokor yordamchisi'
        PATIENT = 'patient', 'Bemor'
        # Ta'lim
        TEACHER = 'teacher', "O'qituvchi"
        STUDENT = 'student', "O'quvchi"

    # Asosiy maydonlar
    phone_number = models.CharField(
        max_length=20, unique=True, db_index=True,
        verbose_name="Telefon raqam"
    )
    email = models.EmailField(
        max_length=255, unique=True,
        null=True, blank=True, db_index=True,
        verbose_name="Email"
    )
    username = models.CharField(
        max_length=150, unique=True,
        null=True, blank=True, db_index=True,
        verbose_name="Username"
    )

    # Shaxsiy ma'lumotlar
    first_name = models.CharField(max_length=64, blank=True, null=True, verbose_name="Ism")
    last_name = models.CharField(max_length=64, blank=True, null=True, verbose_name="Familiya")
    middle_name = models.CharField(max_length=64, blank=True, null=True, verbose_name="Otasining ismi")

    # Foydalanuvchi turi va rollari
    user_type = models.CharField(
        max_length=20,
        choices=UserType.choices,
        null=True, blank=True,
        verbose_name="Foydalanuvchi turi"
    )
    roles = models.ManyToManyField(
        Role,
        related_name='users',
        blank=True,
        verbose_name="Rollar"
    )

    # Til
    language = models.CharField(
        choices=Language,
        max_length=5,
        default=Language.EN,
        verbose_name="Til"
    )

    # Status
    is_active = models.BooleanField(default=False, verbose_name="Faol")
    is_staff = models.BooleanField(default=False, verbose_name="Xodim")
    is_superuser = models.BooleanField(default=False, verbose_name="Super admin")

    USERNAME_FIELD = 'phone_number'
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        db_table = 'users'
        verbose_name = 'Foydalanuvchi'
        verbose_name_plural = 'Foydalanuvchilar'

    def __str__(self):
        return f"{self.last_name or ''} {self.first_name or ''} ({self.phone_number})".strip()

    @property
    def full_name(self):
        parts = filter(None, [self.last_name, self.first_name, self.middle_name])
        return ' '.join(parts)

    # --- Token ---

    def get_tokens(self, access_lifetime=None, refresh_lifetime=None):
        refresh = RefreshToken.for_user(self)

        if access_lifetime:
            refresh.access_token.set_exp(lifetime=access_lifetime)
        if refresh_lifetime:
            refresh.set_exp(lifetime=refresh_lifetime)

        refresh['user_id'] = self.id
        refresh['user_type'] = self.user_type
        refresh['phone_number'] = self.phone_number

        now = timezone.now()
        return {
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'token_type': 'Bearer',
            'expires_at': (now + refresh.access_token.lifetime).isoformat(),
            'refresh_expires_at': (now + refresh.lifetime).isoformat(),
        }

    # --- Permission ---

    def has_permission(self, permission_codename):
        if self.is_superuser:
            return True

        cache_key = f'user_{self.id}_perms'
        cached_perms = cache.get(cache_key)

        if cached_perms is None:
            cached_perms = self._load_permissions()
            cache.set(cache_key, cached_perms, timeout=300)  # 5 daqiqa cache

        return permission_codename in cached_perms

    def _load_permissions(self):
        perms = set()
        for role in self.roles.filter(is_active=True):
            for perm in role.get_all_permissions():
                perms.add(perm.codename)
        for perm in self.user_permissions_direct.all():
            perms.add(perm.permission.codename)
        return perms

    def get_all_permissions_list(self):
        if self.is_superuser:
            return list(Permission.objects.all())
        all_perms = set()
        for role in self.roles.filter(is_active=True):
            all_perms.update(role.get_all_permissions())
        return list(all_perms)

    def clear_permission_cache(self):
        cache.delete(f'user_{self.id}_perms')

    @staticmethod
    def generate_verification_code(length=6):
        return ''.join(random.choices(string.digits, k=length))


class VerificationCode(BaseModel):
    class ExpirationType(models.TextChoices):
        SMS = 'sms', 'SMS'
        EMAIL = 'email', 'Email'

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='verification_codes',
        verbose_name="Foydalanuvchi"
    )
    code = models.CharField(max_length=6, verbose_name="Kod")
    expiration_seconds = models.PositiveSmallIntegerField(
        default=120,
        verbose_name="Amal qilish vaqti (soniya)"
    )
    verification_type = models.CharField(
        max_length=10,
        choices=ExpirationType.choices,
        default=ExpirationType.SMS,
        verbose_name="Turi"
    )
    is_used = models.BooleanField(default=False, verbose_name="Ishlatilgan")

    class Meta:
        db_table = 'verification_codes'
        verbose_name = 'Tasdiqlash kodi'
        verbose_name_plural = 'Tasdiqlash kodlari'

    def __str__(self):
        return f"{self.user.phone_number} - {self.code}"

    @property
    def is_expired(self):
        from django.utils import timezone
        return timezone.now() > self.created_at + timedelta(seconds=self.expiration_seconds)