from .base import *
from config import config
from config.log_config import get_logging_config

# -------------------------------------------------------------------
# CORE
# -------------------------------------------------------------------
DEBUG = False
SECRET_KEY = config.SECRET_KEY
ALLOWED_HOSTS = config.ALLOWED_HOSTS

ADMINS = [('Boburmirzo', 'boburmirzowork@gmail.com')]

# -------------------------------------------------------------------
# -------------------------------------------------------------------
# DATABASE (PgBouncer via 6432)
# -------------------------------------------------------------------
DATABASES = {
    'default': {
        'ENGINE': 'django_tenants.postgresql_backend',
        'NAME': config.DB_NAME,
        'USER': config.DB_USER,
        'PASSWORD': config.DB_PASSWORD,
        'HOST': config.DB_HOST,
        'PORT': config.DB_PORT,
        'CONN_MAX_AGE': 0,
        'OPTIONS': {
            'sslmode': config.DB_SSLMODE,
        },
    }
}

# -------------------------------------------------------------------
# CACHE (Redis)
# -------------------------------------------------------------------
CACHES = {
    'default': {
        'BACKEND': 'django_redis.cache.RedisCache',
        'LOCATION': config.REDIS_URL,
        'OPTIONS': {
            'CLIENT_CLASS': 'django_redis.client.DefaultClient',
        }
    }
}

# -------------------------------------------------------------------
# CELERY (production)
# -------------------------------------------------------------------
CELERY_BROKER_URL = config.CELERY_BROKER_URL
CELERY_RESULT_BACKEND = config.CELERY_RESULT_BACKEND

# -------------------------------------------------------------------
# CHANNELS (WebSocket)
# -------------------------------------------------------------------
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [config.REDIS_URL],
        },
    },
}

# -------------------------------------------------------------------
# CORS (production da faqat o'z domainiga ruxsat)
# -------------------------------------------------------------------
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOWED_ORIGINS = [f"http://{host}" for host in config.ALLOWED_HOSTS] + \
                       [f"https://{host}" for host in config.ALLOWED_HOSTS]

# -------------------------------------------------------------------
# SECURITY
# -------------------------------------------------------------------
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000          # 1 yil
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True

# -------------------------------------------------------------------
# LOGGING
# -------------------------------------------------------------------
LOGGING = get_logging_config(environment='production')