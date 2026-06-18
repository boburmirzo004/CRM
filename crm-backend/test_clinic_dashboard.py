import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.test import RequestFactory
from apps.core.reports.views.clinic import ClinicDashboardView
from django.contrib.auth import get_user_model

User = get_user_model()
factory = RequestFactory()
request = factory.get('/api/v1/reports/clinic/dashboard/')

# Try with a user that exists
from django.db import connection
try:
    connection.set_schema('localhost')
    u = User.objects.first()
    if u:
        request.user = u
        request.tenant = connection.tenant
        view = ClinicDashboardView.as_view()
        response = view(request)
        print(response.status_code)
        print(response.data)
    else:
        print("No users in localhost")
except Exception as e:
    import traceback
    traceback.print_exc()
