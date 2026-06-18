"""
Base Django settings for CRM project.

Environment-specific overrides live in:
- config/settings/dev.py
- config/settings/prod.py
"""
from datetime import timedelta
from pathlib import Path

from celery.schedules import crontab
from config.config import (
    DEBUG,
    DB_NAME,
    DB_USER,
    DB_PASSWORD,
    DB_HOST,
    DB_PORT,
    CELERY_BROKER_URL,
    PAYME_ID,
    PAYME_KEY,
    PAYME_URL,
    CLICK_SERVICE_ID,
    CLICK_MERCHANT_ID,
    CLICK_SECRET_KEY,
)

# -------------------------------------------------------------------
# PATHS
# -------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# -------------------------------------------------------------------
# APPLICATIONS
# -------------------------------------------------------------------
SHARED_APPS = [
    'django_tenants',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third party
    'rest_framework',
    'drf_spectacular',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'channels',
    'django_celery_beat',
    'django_celery_results',

    # Shared apps — public schemada ishlaydi
    'apps.shared',
    'apps.organizations',
    'apps.core.users',
    'apps.core.notifications',
    'apps.superadmin',
]

TENANT_APPS = [
    # Tenant apps — har bir schemada alohida ishlaydi
    'apps.core.chat',
    'apps.core.payments',
    'apps.core.reports',

    # Clinic
    'apps.clinic.doctors',
    'apps.clinic.patients',
    'apps.clinic.appointments',
    'apps.clinic.prescriptions',
    'apps.clinic.pharmacies',

    # Education
    'apps.education.teachers',
    'apps.education.students',
    'apps.education.groups',
    'apps.education.schedules',
    'apps.education.attendance',
    'apps.education.notes',
    'apps.education.payments',
]

INSTALLED_APPS = list(dict.fromkeys(SHARED_APPS + TENANT_APPS))

# -------------------------------------------------------------------
# MIDDLEWARE
# -------------------------------------------------------------------
MIDDLEWARE = [
    'django_tenants.middleware.main.TenantMainMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# -------------------------------------------------------------------
# URLS / WSGI / ASGI
# -------------------------------------------------------------------
ROOT_URLCONF = 'config.urls'
WSGI_APPLICATION = 'config.wsgi.application'
ASGI_APPLICATION = 'config.asgi.application'

# -------------------------------------------------------------------
# TEMPLATES
# -------------------------------------------------------------------
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

# -------------------------------------------------------------------
# DATABASE
# -------------------------------------------------------------------
DATABASES = {
    'default': {
        'ENGINE': 'django_tenants.postgresql_backend',
        'NAME': DB_NAME,
        'USER': DB_USER,
        'PASSWORD': DB_PASSWORD,
        'HOST': DB_HOST,
        'PORT': DB_PORT,
    }
}

DATABASE_ROUTERS = ['django_tenants.routers.TenantSyncRouter']

# -------------------------------------------------------------------
# TENANT
# -------------------------------------------------------------------
TENANT_MODEL = 'organizations.Organization'
TENANT_DOMAIN_MODEL = 'organizations.Domain'

# -------------------------------------------------------------------
# AUTH / PASSWORDS
# -------------------------------------------------------------------
AUTH_USER_MODEL = 'users.User'

AUTHENTICATION_BACKENDS = [
    'django.contrib.auth.backends.ModelBackend',
]

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# -------------------------------------------------------------------
# INTERNATIONALIZATION
# -------------------------------------------------------------------
LANGUAGE_CODE = 'uz'
LANGUAGES = (
    ('uz', 'Uzbek'),
    ('ru', 'Russian'),
    ('en', 'English'),
)
LOCALE_PATHS = (BASE_DIR / 'locale',)
TIME_ZONE = 'Asia/Tashkent'
USE_I18N = True
USE_TZ = True

# -------------------------------------------------------------------
# STATIC & MEDIA
# -------------------------------------------------------------------
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR.parent / 'static'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR.parent / 'media'

# -------------------------------------------------------------------
# DEFAULT PRIMARY KEY
# -------------------------------------------------------------------
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# -------------------------------------------------------------------
# REST FRAMEWORK
# -------------------------------------------------------------------
REST_FRAMEWORK = {
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'PAGE_SIZE': 20,
    'EXCEPTION_HANDLER': 'apps.shared.exceptions.handler.custom_exception_handler',
    'DEFAULT_PAGINATION_CLASS': 'apps.shared.utils.custom_pagination.CustomPageNumberPagination',
}

# -------------------------------------------------------------------
# DRF SPECTACULAR
# -------------------------------------------------------------------
SPECTACULAR_SETTINGS = {
    'TITLE': 'CRM Platform API',
    'DESCRIPTION': 'Klinika va Ta\'lim markazi uchun CRM tizimi',
    'VERSION': '1.0.0',
}

# -------------------------------------------------------------------
# SIMPLE JWT
# -------------------------------------------------------------------
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(days=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=30),
    'ROTATE_REFRESH_TOKENS': True,
}

# -------------------------------------------------------------------
# CORS
# -------------------------------------------------------------------
CORS_ALLOW_ALL_ORIGINS = DEBUG
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]

# -------------------------------------------------------------------
# CHANNELS
# -------------------------------------------------------------------
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [('127.0.0.1', 6379)],
            'capacity': 1500,
            'expiry': 10,
        },
    },
}

# -------------------------------------------------------------------
# CELERY
# -------------------------------------------------------------------
CELERY_BROKER_URL = CELERY_BROKER_URL
CELERY_RESULT_BACKEND = 'django-db'
CELERY_BEAT_SCHEDULER = 'django_celery_beat.schedulers:DatabaseScheduler'
CELERY_TIMEZONE = 'Asia/Tashkent'

CELERY_BEAT_SCHEDULE = {
    'check-overdue-payments': {
        'task': 'apps.education.payments.tasks.check_overdue_payments',
        'schedule': crontab(hour=9, minute=0),
    },
    'send-overdue-notifications': {
        'task': 'apps.education.payments.tasks.send_overdue_payment_notifications',
        'schedule': crontab(hour=9, minute=30),  # Har kuni 09:30
    },
    'send-appointment-reminders': {
        'task': 'apps.clinic.appointments.tasks.send_appointment_reminders',
        'schedule': crontab(hour=8, minute=0),
    },
    'cancel-no-show-appointments': {
        'task': 'apps.clinic.appointments.tasks.cancel_no_show_appointments',
        'schedule': crontab(minute=0),  # Har soat
    },
    'cleanup-verification-codes': {
        'task': 'apps.core.users.tasks.cleanup_expired_verification_codes',
        'schedule': crontab(hour=3, minute=0),  # Har kuni 03:00
    },
    'cleanup-expired-devices': {
        'task': 'apps.core.users.tasks.cleanup_expired_devices',
        'schedule': crontab(hour=2, minute=0),  # Har kuni 02:00
    },
    'cleanup-token-blocklist': {
        'task': 'apps.core.users.tasks.cleanup_expired_token_blocklist',
        'schedule': crontab(minute=0),  # Har soat
    },
}

# -------------------------------------------------------------------
# PAYMENT PROVIDERS
# -------------------------------------------------------------------
PAYME_ID = PAYME_ID
PAYME_KEY = PAYME_KEY
PAYME_URL = PAYME_URL

CLICK_SERVICE_ID = CLICK_SERVICE_ID
CLICK_MERCHANT_ID = CLICK_MERCHANT_ID
CLICK_SECRET_KEY = CLICK_SECRET_KEY