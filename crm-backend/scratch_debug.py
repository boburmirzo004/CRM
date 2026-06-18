import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.core.users.models.users import User

try:
    user = User.objects.get(id=4)
    all_perms = user.get_all_permissions_list()
    perm_codenames = list({p.codename for p in all_perms})
    print("Success:", perm_codenames)
except Exception as e:
    import traceback
    traceback.print_exc()
