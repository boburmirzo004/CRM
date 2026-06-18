import os
from pathlib import Path

import environ

BASE_DIR = Path(__file__).resolve().parent.parent

# Initialize environment manager
env = environ.Env()

# Try to find .env file in multiple possible locations
env_path = os.path.join(BASE_DIR, '.env')
if not os.path.exists(env_path):
    env_path = os.path.join(BASE_DIR.parent, '.env')

# Read the .env file from the found location
if os.path.exists(env_path):
    environ.Env.read_env(env_path)
elif not os.environ.get('SECRET_KEY') and not os.environ.get('DB_NAME'):
    # Faqat o'zgaruvchilar umuman yo'q bo'lsa ogohlantirish chiqaramiz
    print("⚠️  Warning: .env file not found!")

# ============================================================
# DJANGO CORE
# ============================================================
SECRET_KEY = env.str('SECRET_KEY', default='unsafe-secret-key')
DEBUG = env.bool('DEBUG', default=True)
ALLOWED_HOSTS = env.list('ALLOWED_HOSTS', default=['localhost', '127.0.0.1'])

# ============================================================
# DATABASE
# ============================================================
DB_NAME = env.str('DB_NAME', default='crm_db')
DB_USER = env.str('DB_USER', default='crm_user')
DB_PASSWORD = env.str('DB_PASSWORD', default='crm_password')
DB_HOST = env.str('DB_HOST', default='127.0.0.1')
DB_PORT = env.str('DB_PORT', default='5432')
DB_SSLMODE = env.str('DB_SSLMODE', default='prefer')

# ============================================================
# REDIS
# ============================================================
REDIS_URL = env.str('REDIS_URL', default='redis://localhost:6379/0')
REDIS_PASSWORD = env.str('REDIS_PASSWORD', default='')

# ============================================================
# CELERY
# ============================================================
CELERY_BROKER_URL = env.str('CELERY_BROKER_URL', default='redis://localhost:6379/1')
CELERY_RESULT_BACKEND = env.str('CELERY_RESULT_BACKEND', default='redis://localhost:6379/2')

# ============================================================
# TO'LOV TIZIMLARI
# ============================================================
PAYME_ID = env.str('PAYME_ID', default='')
PAYME_KEY = env.str('PAYME_KEY', default='')
PAYME_URL = env.str('PAYME_URL', default='https://checkout.paycom.uz')

CLICK_SERVICE_ID = env.str('CLICK_SERVICE_ID', default='')
CLICK_MERCHANT_ID = env.str('CLICK_MERCHANT_ID', default='')
CLICK_SECRET_KEY = env.str('CLICK_SECRET_KEY', default='')

UZCARD_ID = env.str('UZCARD_ID', default='')
UZCARD_KEY = env.str('UZCARD_KEY', default='')

# ============================================================
# SMS
# ============================================================
ESKIZ_LOGIN = env.str('ESKIZ_LOGIN', default='')
ESKIZ_PASSWORD = env.str('ESKIZ_PASSWORD', default='')
ESKIZ_FROM = env.str('ESKIZ_FROM', default='4546')

PLAYMOBILE_LOGIN = env.str('PLAYMOBILE_LOGIN', default='')
PLAYMOBILE_PASSWORD = env.str('PLAYMOBILE_PASSWORD', default='')

# ============================================================
# TELEGRAM (xatolar uchun)
# ============================================================
TELEGRAM_BOT_TOKEN = env.str('TELEGRAM_BOT_TOKEN', default='')
TELEGRAM_CHANNEL_ID = env.str('TELEGRAM_CHANNEL_ID', default='')