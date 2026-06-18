from config import config
from config.log_config import get_logging_config
from .base import *

# -------------------------------------------------------------------
# CORE
# -------------------------------------------------------------------
DEBUG = True
SECRET_KEY = config.SECRET_KEY
ALLOWED_HOSTS = ['127.0.0.1', 'localhost', '*']

# -------------------------------------------------------------------
# DATABASE
# -------------------------------------------------------------------
DATABASES = {
    'default': {
        'ENGINE': 'django_tenants.postgresql_backend',
        'NAME': config.DB_NAME,
        'USER': config.DB_USER,
        'PASSWORD': config.DB_PASSWORD,
        'HOST': config.DB_HOST,
        'PORT': config.DB_PORT,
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
# CELERY (development)
# -------------------------------------------------------------------
CELERY_BROKER_URL = config.CELERY_BROKER_URL
CELERY_RESULT_BACKEND = config.CELERY_RESULT_BACKEND

# -------------------------------------------------------------------
# CHANNELS (WebSocket)
# -------------------------------------------------------------------
# CHANNEL_LAYERS = {
#     'default': {
#         'BACKEND': 'channels_redis.core.RedisChannelLayer',
#         'CONFIG': {
#             'hosts': [config.REDIS_URL],
#         },
#     },
# }

# -------------------------------------------------------------------
# CORS (dev da hammaga ruxsat)
# -------------------------------------------------------------------
CORS_ALLOW_ALL_ORIGINS = True

# -------------------------------------------------------------------
# LOGGING
# -------------------------------------------------------------------
LOGGING = get_logging_config(environment='development')
LOGGING['loggers']['django.db.backends'] = {
    'handlers': ['console'],
    'level': 'DEBUG',   # SQL querylarni ko'rish uchun
    'propagate': False,
}

# -------------------------------------------------------------------
# OPTIONAL APPS (dev uchun)
# -------------------------------------------------------------------
INSTALLED_APPS += [
    # 'debug_toolbar',
]