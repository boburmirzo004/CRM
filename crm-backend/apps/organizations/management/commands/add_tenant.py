"""
Yangi tenant (hamkor) yaratish uchun management command.

Ishlatish:
    python manage.py add_tenant

Yoki argumentlar bilan:
    python manage.py add_tenant \
        --name "Al-Hayat Klinikasi" \
        --schema alhayat \
        --type clinic \
        --domain alhayat.crm.uz \
        --phone "+998901234567"
"""

from django.core.management.base import BaseCommand, CommandError
from apps.organizations.models.organization import Organization
from apps.organizations.models.domain import Domain
import re


class Command(BaseCommand):
    help = 'Yangi tenant (hamkor klinika yoki talim markazi) yaratish'

    def add_arguments(self, parser):
        parser.add_argument('--name',   type=str, help="Tashkilot nomi (masalan: Al-Hayat Klinikasi)")
        parser.add_argument('--schema', type=str, help="Schema nomi, faqat lotin harflar (masalan: alhayat)")
        parser.add_argument('--type',   type=str, choices=['clinic', 'education', 'both'], help="Turi")
        parser.add_argument('--domain', type=str, help="Domen (masalan: alhayat.crm.uz yoki alhayat.localhost)")
        parser.add_argument('--phone',  type=str, default='', help="Telefon raqam")
        parser.add_argument('--status', type=str, default='Active',
                            choices=['Active', 'Pending', 'Suspended'], help="Holat")

    def handle(self, *args, **options):
        self.stdout.write(self.style.HTTP_INFO('\n═══ Yangi Tenant Yaratish ═══\n'))

        # ── Interaktiv kiritish (agar argument berilmagan bo'lsa) ────────────
        name = options['name'] or input('  Tashkilot nomi: ').strip()
        if not name:
            raise CommandError('Tashkilot nomi kiritilishi shart!')

        schema = options['schema']
        if not schema:
            default_schema = re.sub(r'[^a-z0-9]', '', name.lower())[:20]
            schema = input(f'  Schema nomi [{default_schema}]: ').strip() or default_schema
        schema = re.sub(r'[^a-z0-9]', '', schema.lower())
        if not schema:
            raise CommandError("Schema nomi faqat lotin harflar va raqamlardan iborat bo'lishi kerak!")

        org_type = options['type']
        if not org_type:
            self.stdout.write('  Turi:')
            self.stdout.write('    1 → clinic    (Klinika)')
            self.stdout.write("    2 → education (Ta'lim markazi)")
            self.stdout.write('    3 → both      (Ikkalasi)')
            choice = input('  Tanlov [1]: ').strip() or '1'
            org_type = {'1': 'clinic', '2': 'education', '3': 'both'}.get(choice, 'clinic')

        domain = options['domain']
        if not domain:
            default_domain = f"{schema}.localhost"
            domain = input(f'  Domen [{default_domain}]: ').strip() or default_domain

        phone  = options['phone'] or input('  Telefon (ixtiyoriy): ').strip()
        status = options['status']

        # ── Mavjudligini tekshirish ───────────────────────────────────────────
        if Organization.objects.filter(schema_name=schema).exists():
            raise CommandError(f'"{schema}" schema_name allaqachon mavjud!')

        if Domain.objects.filter(domain=domain).exists():
            raise CommandError(f'"{domain}" domeni allaqachon mavjud!')

        # ── Yaratish ─────────────────────────────────────────────────────────
        self.stdout.write(self.style.WARNING('\n  Yaratilmoqda...'))

        org = Organization.objects.create(
            schema_name=schema,
            name=name,
            org_type=org_type,
            phone=phone,
            status=status,
        )
        Domain.objects.create(
            domain=domain,
            tenant=org,
            is_primary=True,
        )

        # ── Natija ───────────────────────────────────────────────────────────
        line = '═' * 42
        self.stdout.write(self.style.SUCCESS(f"""
{line}
  Tenant muvaffaqiyatli yaratildi!
{line}
  ID:      {org.id}
  Nomi:    {org.name}
  Schema:  {org.schema_name}
  Turi:    {org.org_type}
  Domen:   {domain}
  Holat:   {org.status}
{line}

  Endi bu domendan signup qilish mumkin:
  → http://{domain}:8000/api/v1/auth/signup/
"""))
