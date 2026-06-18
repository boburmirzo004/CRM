import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.db import connection
from django.contrib.auth import get_user_model
User = get_user_model()

try:
    connection.set_schema('testserver')
    users = User.objects.all()
    for u in users:
        print(f"Name: {u.first_name} {u.last_name}, Role: {getattr(u, 'user_type', 'N/A')}")
except Exception as e:
    print("Error:", e)
