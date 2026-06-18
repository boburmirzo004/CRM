from django.core.management.base import BaseCommand
from django_tenants.utils import get_tenant_model, get_tenant_domain_model

class Command(BaseCommand):
    help = 'Creates the public tenant if it does not exist and adds localhost domains.'

    def handle(self, *args, **options):
        TenantModel = get_tenant_model()
        DomainModel = get_tenant_domain_model()

        # Check if public tenant exists
        tenant = TenantModel.objects.filter(schema_name='public').first()
        if not tenant:
            tenant = TenantModel(
                schema_name='public',
                name='Public Tenant',
                org_type='both',
                status='Active',
                region='System',
            )
            tenant.save()
            self.stdout.write(self.style.SUCCESS('Successfully created public tenant.'))
        else:
            self.stdout.write(self.style.WARNING('Public tenant already exists.'))

        # Check/Create localhost domain
        domain1, created1 = DomainModel.objects.get_or_create(
            domain='localhost',
            defaults={
                'tenant': tenant,
                'is_primary': True
            }
        )
        if created1:
            self.stdout.write(self.style.SUCCESS('Added localhost domain to public tenant.'))
        else:
            self.stdout.write(self.style.WARNING('localhost domain already exists.'))

        # Check/Create 127.0.0.1 domain
        domain2, created2 = DomainModel.objects.get_or_create(
            domain='127.0.0.1',
            defaults={
                'tenant': tenant,
                'is_primary': False
            }
        )
        if created2:
            self.stdout.write(self.style.SUCCESS('Added 127.0.0.1 domain to public tenant.'))
        else:
            self.stdout.write(self.style.WARNING('127.0.0.1 domain already exists.'))
