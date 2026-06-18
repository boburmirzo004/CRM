import requests
from django.core.wsgi import get_wsgi_application
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
application = get_wsgi_application()

from django.test import Client
from apps.core.users.models.users import User
from django.db import connection

connection.set_schema('localhost')
u = User.objects.filter(first_name__icontains='Jasur').first()
if not u:
    print("User Jasur not found in localhost tenant")
else:
    c = Client(HTTP_HOST='localhost:8000')
    c.force_login(u)
    res = c.get('/api/v1/auth/me/permissions/')
    print(res.json())
