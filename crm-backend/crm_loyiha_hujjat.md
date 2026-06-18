# CRM Platform — To'liq Loyiha Hujjati

## Loyiha Haqida

Bu loyiha **klinika** va **ta'lim markazi** uchun mo'ljallangan CRM tizimi.
Bir tizimda ko'p tashkilotlar ishlaydi (multi-tenant), har birining ma'lumotlari to'liq ajratilgan.

---

## Tech Stack

| Qatlam | Texnologiya |
|--------|-------------|
| Backend | Django 5.2, Django REST Framework |
| Multi-tenant | django-tenants (PostgreSQL schema) |
| Auth | JWT (djangorestframework-simplejwt) |
| Real-time | Django Channels + Redis |
| Background tasks | Celery + Redis |
| To'lov | Payme, Click, Uzcard |
| SMS | Eskiz, Playmobile |
| Push | Firebase |
| DB | PostgreSQL |
| Cache | Redis |
| Deploy | Docker, Nginx |
| API docs | drf-spectacular |

---

## Multi-Tenant Arxitekturasi

Tizim `django-tenants` kutubxonasi orqali ishlaydi.
PostgreSQL da har bir tashkilot uchun alohida **schema** yaratiladi.

```
PostgreSQL
├── public schema          ← umumiy ma'lumotlar
│     ├── organizations    ← tashkilotlar ro'yxati
│     ├── domains          ← domenlar (shifa.sayt.uz)
│     └── users            ← barcha foydalanuvchilar
│
├── shifa schema           ← "Shifa" klinikasining ma'lumotlari
│     ├── doctors
│     ├── patients
│     ├── appointments
│     └── ...
│
└── najot schema           ← "Najot" ta'lim markazining ma'lumotlari
      ├── teachers
      ├── students
      ├── groups
      └── ...
```

**Qanday ishlaydi:**
1. Foydalanuvchi `shifa.sayt.uz` ga kiradi
2. Nginx so'rovni Django ga yo'naltiradi
3. `TenantMainMiddleware` domendan tashkilotni aniqlab, PostgreSQL schemani `shifa` ga o'tkazadi
4. Barcha so'rovlar faqat `shifa` schemasi bilan ishlaydi

**SHARED_APPS** — `public` schemada:
- `organizations`, `users`, `notifications` — barcha tenantlar uchun umumiy

**TENANT_APPS** — har bir schemada alohida:
- `clinic.*`, `education.*`, `core.chat`, `core.payments`, `core.reports`

---

## Loyiha Fayl Tuzilmasi

```
crm-backend/
├── apps/
│   ├── organizations/          ← Tenant model (public schema)
│   ├── shared/                 ← Umumiy utility lar
│   │   ├── exceptions/         ← Xato handlerlari
│   │   ├── integrations/       ← Payme, Click, SMS
│   │   ├── messages/           ← Javob xabarlari
│   │   ├── middlewares/        ← Logging middleware
│   │   ├── models/             ← BaseModel
│   │   ├── payments/           ← AbstractPayment, Providers
│   │   ├── utils/              ← Pagination, Response, Decorators
│   │   └── validators/         ← Umumiy validatorlar
│   ├── core/
│   │   ├── users/              ← Foydalanuvchi, Rol, Permission
│   │   ├── chat/               ← WebSocket chat
│   │   ├── notifications/      ← SMS, Push, Email
│   │   ├── payments/           ← Klinika to'lovlari
│   │   └── reports/            ← Hisobotlar
│   ├── clinic/
│   │   ├── doctors/            ← Shifokor
│   │   ├── patients/           ← Bemor
│   │   ├── appointments/       ← Qabullar
│   │   ├── prescriptions/      ← Retseptlar
│   │   └── pharmacies/         ← Dorixona, Dorilar
│   └── education/
│       ├── teachers/           ← O'qituvchi
│       ├── students/           ← O'quvchi
│       ├── groups/             ← Guruhlar
│       ├── schedules/          ← Dars jadvali
│       ├── attendance/         ← Davomat
│       ├── notes/              ← Baholar
│       └── payments/           ← Ta'lim to'lovlari
├── config/
│   ├── settings/
│   │   ├── base.py             ← Asosiy sozlamalar
│   │   ├── dev.py              ← Development
│   │   └── prod.py             ← Production
│   ├── urls.py                 ← Asosiy URL
│   ├── asgi.py                 ← WebSocket uchun
│   └── wsgi.py
└── docker/
    ├── Dockerfile
    ├── docker-compose.yml
    └── nginx/nginx.conf
```

---

## Modellar

### BaseModel (`apps/shared/models/models.py`)
Barcha modellar shu modeldan vorislik oladi.

```
BaseModel
├── id          → UUID (primary key)
├── created_at  → yaratilgan vaqt (auto)
├── updated_at  → yangilangan vaqt (auto)
└── is_deleted  → soft delete (default: False)
```

---

### Organization (`apps/organizations/models/__init__.py`)
Tenant model — har bir klinika yoki ta'lim markazi.

```
Organization (TenantMixin)
├── name        → tashkilot nomi
├── schema_name → PostgreSQL schema nomi (unique)
├── org_type    → clinic / education / both
├── phone       → telefon
├── address     → manzil
├── is_active   → faolmi
└── created_on  → yaratilgan sana

Domain (DomainMixin)
├── domain      → shifa.sayt.uz
├── tenant      → FK → Organization
└── is_primary  → asosiy domenmi
```

---

### User (`apps/core/users/models/users.py`)
Barcha foydalanuvchilar uchun bitta model. `public` schemada.

```
User (AbstractBaseUser, PermissionsMixin, BaseModel)
├── phone_number  → login uchun (unique)
├── email         → optional
├── username      → optional
├── first_name
├── last_name
├── middle_name
├── user_type     → super_admin / admin / doctor / doctor_assistant /
│                   patient / teacher / student
├── roles         → M2M → Role
├── language      → uz / ru / en
├── is_active     → default: False (SMS tasdiqlashdan keyin True)
└── is_staff

UserManager
├── create_user(phone_number, password)
└── create_superuser(phone_number, password)
```

**Login jarayoni:**
```
1. Telefon raqam kiritiladi
2. SMS kod yuboriladi (Eskiz yoki Playmobile)
3. Kod tasdiqlanadi
4. JWT access + refresh token qaytariladi
5. Token da: user_id, user_type, phone_number
```

---

### Role va Permission (`apps/core/users/models/permissions.py`)
Maxsus rol tizimi — adminpanel orqali boshqariladi.

```
Permission
├── codename    → unique (masalan: appointment.create)
├── name        → "Qabul yaratish"
└── module      → clinic / education / core

Role
├── name        → "Bosh shifokor"
├── role_type   → clinic / education / both
├── parent      → FK → Role (katta rol)
├── permissions → M2M → Permission
└── is_active

UserPermission (qo'shimcha direct permission)
├── user        → FK → User
├── permission  → FK → Permission
└── granted_by  → FK → User (kim berdi)
```

**Rol logikasi:**
- Har bir lavozim uchun rol yaratiladi (adminpanel orqali)
- Rol iyerarxiyasi: Bosh shifokor → Shifokor → Shifokor yordamchisi
- Kichik rol katta rolning barcha permissionlarini meros oladi
- Qo'shimcha yoki kamaytirilgan permissionlar `UserPermission` orqali

**Permission kodlari namunasi:**
```
appointment.view       → qabullarni ko'rish
appointment.create     → qabul yaratish
appointment.update     → qabulni tahrirlash
appointment.delete     → qabulni o'chirish
patient.view_all       → barcha bemorlarni ko'rish
patient.view_own       → faqat o'z bemorlarini ko'rish
prescription.create    → retsept yozish
report.clinic.view     → klinika hisobotlarini ko'rish
```

---

### VerificationCode (`apps/core/users/models/users.py`)
SMS tasdiqlash kodlari.

```
VerificationCode (BaseModel)
├── user                → FK → User
├── code                → 6 raqamli
├── expiration_seconds  → 120 soniya
├── verification_type   → sms / email
└── is_used             → ishlatildimi
```

---

### Device (`apps/core/users/models/device.py`)
Push notification uchun qurilma tokenları.

```
Device (BaseModel)
├── user         → FK → User
├── token        → Firebase device token
├── device_type  → android / ios / web
└── is_active
```

---

## Klinika Modullari

### Doctor (`apps/clinic/doctors/models/__init__.py`)

```
Specialization (BaseModel)
├── name   → "Kardiolog"
└── code   → unique kod

Doctor (BaseModel)
├── user            → OneToOne → User
├── specialization  → FK → Specialization
├── experience      → yillar
├── license_number  → litsenziya raqami
├── bio             → qisqa ma'lumot
└── is_available    → qabul qilyaptimi

WorkSchedule (BaseModel)
├── doctor     → FK → Doctor
├── day        → 0-6 (Dushanba-Yakshanba)
├── start_time → ish boshlanish vaqti
└── end_time   → ish tugash vaqti
```

---

### Patient (`apps/clinic/patients/models/__init__.py`)

```
Patient (BaseModel)
├── user         → OneToOne → User (optional, agar hisobsiz bemor bo'lsa)
├── full_name    → to'liq ism (hisobsiz bemorlar uchun)
├── birth_date   → tug'ilgan sana
├── phone        → telefon
├── gender       → male / female
├── blood_type   → A+ / A- / B+ / B- / AB+ / AB- / O+ / O-
└── address      → manzil

MedicalHistory (BaseModel)
├── patient     → FK → Patient
├── diagnosis   → tashxis
├── doctor      → FK → Doctor
├── date        → sana
└── notes       → izohlar

Allergy (BaseModel)
├── patient       → FK → Patient
├── allergen      → allergiya sababi
└── severity      → mild / moderate / severe
```

---

### Appointment (`apps/clinic/appointments/models/__init__.py`)

```
Appointment (BaseModel)
├── patient        → FK → Patient
├── doctor         → FK → Doctor
├── scheduled_at   → qabul vaqti
├── duration       → davomiyligi (daqiqa, default: 30)
├── status         → pending / confirmed / cancelled / done / no_show
├── type           → first_visit / follow_up / consultation
├── complaint      → shikoyat
├── notes          → shifokor izohi
└── payment        → FK → ClinicPayment (optional)
```

**Logika:**
- Qabul yaratilganda shifokorning `WorkSchedule` tekshiriladi
- O'sha vaqtda boshqa `confirmed` qabul bormi tekshiriladi
- Qabul kuniga soat 08:00 da SMS eslatma yuboriladi (Celery)

---

### Prescription (`apps/clinic/prescriptions/models/__init__.py`)

```
Prescription (BaseModel)
├── appointment  → FK → Appointment
├── doctor       → FK → Doctor
├── patient      → FK → Patient
├── diagnosis    → tashxis
├── notes        → izohlar
└── issued_at    → berilgan sana

PrescriptionItem (BaseModel)
├── prescription → FK → Prescription
├── medicine     → FK → Medicine
├── dosage       → doza (masalan: "1 ta kuniga 3 marta")
├── duration     → davomiyligi (masalan: "7 kun")
└── notes        → izohlar
```

---

### Pharmacy (`apps/clinic/pharmacies/models/__init__.py`)

```
Medicine (BaseModel)
├── name         → dori nomi
├── generic_name → generik nomi
├── unit         → tablet / capsule / ml / mg
└── description

MedicineStock (BaseModel)
├── medicine     → FK → Medicine
├── quantity     → miqdor
├── price        → narx
├── expires_at   → yaroqlilik muddati
└── updated_at
```

---

## Ta'lim Modullari

### Teacher (`apps/education/teachers/models/__init__.py`)

```
Subject (BaseModel)
├── name  → fan nomi ("Matematika")
└── code  → unique

Teacher (BaseModel)
├── user         → OneToOne → User
├── subjects     → M2M → Subject
├── experience   → yillar
└── is_head      → kafedra mudirimidirmi
```

---

### Student (`apps/education/students/models/__init__.py`)

```
Student (BaseModel)
├── user        → OneToOne → User
├── birth_date  → tug'ilgan sana
├── phone       → telefon (o'zi)
└── address     → manzil

Parent (BaseModel)
├── student     → FK → Student
├── full_name   → ota-ona ismi
├── phone       → telefon
└── relation    → father / mother / guardian
```

---

### Group (`apps/education/groups/models/__init__.py`)

```
Group (BaseModel)
├── name         → guruh nomi ("English A1 - Kechki")
├── subject      → FK → Subject
├── teacher      → FK → Teacher
├── capacity     → max o'quvchilar soni
├── start_date   → boshlanish sanasi
├── end_date     → tugash sanasi
├── monthly_fee  → oylik to'lov (so'm)
└── is_active

GroupStudent (BaseModel)
├── group      → FK → Group
├── student    → FK → Student
├── joined_at  → qo'shilgan sana
└── is_active
```

---

### Schedule (`apps/education/schedules/models/__init__.py`)

```
Schedule (BaseModel)
├── group      → FK → Group
├── day        → 0-6 (Dushanba-Yakshanba)
├── start_time → boshlanish
└── end_time   → tugash

Lesson (BaseModel)
├── schedule   → FK → Schedule
├── date       → sana
├── topic      → mavzu
├── homework   → uy vazifasi
└── is_done    → o'tildi/o'tilmadi
```

---

### Attendance (`apps/education/attendance/models/__init__.py`)

```
Attendance (BaseModel)
├── lesson   → FK → Lesson
├── student  → FK → Student
├── status   → present / absent / late / excused
└── note     → izoh
```

---

### Note (`apps/education/notes/models/__init__.py`)

```
Note (BaseModel)
├── student  → FK → Student
├── lesson   → FK → Lesson
├── teacher  → FK → Teacher
├── grade    → 1-5 yoki 0-100 (sozlanadi)
├── type     → homework / exam / quiz / class_work
└── comment  → izoh
```

---

## To'lov Tizimi

### Arxitektura

```
apps/shared/payments/          ← umumiy logika
    enums.py                   ← statuslar, provayderlar
    models.py                  ← AbstractPayment
    providers/
        base.py                ← BasePaymentProvider (interface)
        payme.py               ← PaymeProvider
        click.py               ← ClickProvider
    services.py                ← PaymentService

apps/core/payments/            ← klinika to'lovlari
    models.py                  ← ClinicPayment(AbstractPayment)

apps/education/payments/       ← ta'lim to'lovlari
    models.py                  ← EduPayment(AbstractPayment)
```

### AbstractPayment (`apps/shared/payments/models.py`)

```
AbstractPayment (BaseModel, abstract=True)
├── amount          → to'lov summasi (so'm)
├── status          → pending / processing / paid / failed / cancelled / refunded
├── provider        → payme / click / uzcard / cash / manual
├── transaction_id  → to'lov tizimidan kelgan ID
├── paid_at         → to'langan vaqt
└── meta            → JSON (qo'shimcha ma'lumot)
```

### ClinicPayment (`apps/core/payments/models/__init__.py`)

```
ClinicPayment (AbstractPayment)
└── appointment  → FK → Appointment
```

### EduPayment (`apps/education/payments/models/__init__.py`)

```
EduPayment (AbstractPayment)
├── student      → FK → Student
├── group        → FK → Group
├── month        → to'lov oyi
└── is_overdue   → muddati o'tdimi
```

### PaymentService (`apps/shared/payments/services.py`)

```python
# Ishlatish tartibi:
PaymentService.create(
    provider='payme',
    amount=50000,
    order=appointment  # yoki student+group
)

# Hech qachon to'g'ridan-to'g'ri chaqirmang:
# payme_api.create_transaction(...)  ← YOMON
```

### Callback URL lar

```
POST /api/v1/payments/payme/callback/   ← Payme dan keladi
POST /api/v1/payments/click/callback/   ← Click dan keladi
```

---

## Chat Tizimi

### Modellar (`apps/core/chat/models/__init__.py`)

```
ChatRoom (BaseModel)
├── name          → xona nomi
├── room_type     → clinic / education / support
├── participants  → M2M → User
└── is_active

Message (BaseModel)
├── room       → FK → ChatRoom
├── sender     → FK → User
├── content    → xabar matni
├── is_read    → o'qildimi
└── read_at    → o'qilgan vaqt
```

### WebSocket (`apps/core/chat/consumers/__init__.py`)

```
Ulanish URL: ws://sayt.uz/ws/chat/{room_id}/

Jarayon:
1. Foydalanuvchi WebSocket ga ulanadi
2. JWT token tekshiriladi
3. Foydalanuvchi room participants da bormi tekshiriladi
4. Xabar yuboriladi → DB ga saqlanadi → boshqalarga yuboriladi
5. Ulanish uzilsa → avtomatik reconnect (frontend da)
```

---

## Notifications Tizimi

### Modellar (`apps/core/notifications/models/__init__.py`)

```
NotificationTemplate (BaseModel)
├── code     → unique ("appointment_reminder")
├── title_uz → sarlavha (o'zbek)
├── title_ru → sarlavha (rus)
├── body_uz  → matn (o'zbek)
├── body_ru  → matn (rus)
└── channels → JSON ["sms", "push", "email"]

Notification (BaseModel)
├── user      → FK → User
├── template  → FK → NotificationTemplate
├── status    → pending / sent / failed
├── channel   → sms / push / email
├── sent_at   → yuborilgan vaqt
└── meta      → JSON (qo'shimcha ma'lumot)
```

### NotificationService (`apps/core/notifications/services/__init__.py`)

```python
# Ishlatish tartibi:
NotificationService.send(
    user=user,
    template='appointment_reminder',
    context={'doctor_name': 'Dr. Karimov', 'time': '14:00'},
    channels=['sms', 'push']  # ko'rsatilmasa template dan oladi
)
```

### Celery Tasks (`apps/core/notifications/tasks.py`)

```
appointment_reminder_task  → har kuni 08:00 da bugungi qabullar uchun SMS
overdue_payment_task       → har kuni 09:00 da muddati o'tgan to'lovlar uchun SMS
```

---

## Reports Tizimi

### Klinika Hisobotlari (`apps/core/reports/clinic/`)

```
- Kunlik/oylik daromad
- Shifokor bo'yicha qabullar soni
- Bemorlar statistikasi (yangi/qaytgan)
- To'lov holati (to'langan/qarzli)
```

### Ta'lim Hisobotlari (`apps/core/reports/education/`)

```
- Guruh bo'yicha davomat (%)
- O'quvchi baholari o'rtacha
- Oylik to'lovlar holati
- Muddati o'tgan to'lovlar ro'yxati
```

### Permission asosida filter

```
super_admin    → barcha hisobotlar
admin          → o'z tashkiloti hisobotlari
doctor         → o'z qabullari va bemorlari
teacher        → o'z guruhlari va o'quvchilari
```

---

## API Tuzilmasi

### Auth

```
POST   /api/v1/auth/send-code/        → SMS kod yuborish
POST   /api/v1/auth/verify-code/      → Kodni tasdiqlash + token
POST   /api/v1/auth/logout/           → Token blacklist
POST   /api/v1/auth/refresh/          → Yangi access token
GET    /api/v1/auth/me/               → O'z profili
PATCH  /api/v1/auth/me/               → Profilni tahrirlash
```

### Klinika

```
GET    /api/v1/clinic/doctors/                    → Shifokorlar ro'yxati
GET    /api/v1/clinic/doctors/{id}/               → Shifokor detail
GET    /api/v1/clinic/doctors/{id}/schedule/      → Ish jadvali
GET    /api/v1/clinic/doctors/{id}/available-slots/ → Bo'sh vaqtlar

GET    /api/v1/clinic/patients/                   → Bemorlar ro'yxati
POST   /api/v1/clinic/patients/                   → Yangi bemor
GET    /api/v1/clinic/patients/{id}/              → Bemor detail
GET    /api/v1/clinic/patients/{id}/history/      → Tibbiy tarix

GET    /api/v1/clinic/appointments/               → Qabullar ro'yxati
POST   /api/v1/clinic/appointments/               → Yangi qabul
PATCH  /api/v1/clinic/appointments/{id}/          → Qabulni tahrirlash
POST   /api/v1/clinic/appointments/{id}/cancel/   → Bekor qilish
POST   /api/v1/clinic/appointments/{id}/done/     → Tugatish

POST   /api/v1/clinic/prescriptions/              → Retsept yozish
GET    /api/v1/clinic/prescriptions/{id}/         → Retsept detail
```

### Ta'lim

```
GET    /api/v1/education/teachers/                → O'qituvchilar
GET    /api/v1/education/students/                → O'quvchilar
POST   /api/v1/education/students/                → Yangi o'quvchi

GET    /api/v1/education/groups/                  → Guruhlar
POST   /api/v1/education/groups/                  → Yangi guruh
POST   /api/v1/education/groups/{id}/add-student/ → O'quvchi qo'shish

GET    /api/v1/education/attendance/              → Davomat
POST   /api/v1/education/attendance/              → Davomat qo'shish

GET    /api/v1/education/notes/                   → Baholar
POST   /api/v1/education/notes/                   → Baho qo'yish
```

### To'lov

```
GET    /api/v1/payments/                          → To'lovlar ro'yxati
POST   /api/v1/payments/create/                   → To'lov yaratish
GET    /api/v1/payments/{id}/                     → To'lov detail
POST   /api/v1/payments/payme/callback/           → Payme webhook
POST   /api/v1/payments/click/callback/           → Click webhook
```

### Chat

```
GET    /api/v1/chat/rooms/                        → Xonalar ro'yxati
POST   /api/v1/chat/rooms/                        → Yangi xona
GET    /api/v1/chat/rooms/{id}/messages/          → Xabarlar tarixi

WS     ws://sayt.uz/ws/chat/{room_id}/            → Real-time chat
```

### Hisobotlar

```
GET    /api/v1/reports/clinic/income/             → Daromad
GET    /api/v1/reports/clinic/appointments/       → Qabullar statistikasi
GET    /api/v1/reports/education/attendance/      → Davomat
GET    /api/v1/reports/education/payments/        → To'lovlar
```

---

## Admin Panellar

### Super Admin Panel
- Yangi tashkilot (tenant) qo'shish
- Domain bog'lash
- Barcha tashkilotlarni ko'rish

### Klinika Admin Panel
- Shifokorlarni boshqarish
- Rollarni boshqarish
- Hisobotlarni ko'rish
- To'lov sozlamalari

### Ta'lim Admin Panel
- O'qituvchilarni boshqarish
- Guruhlarni boshqarish
- Rollarni boshqarish
- Hisobotlarni ko'rish

---

## Docker va Deploy

```yaml
# docker-compose.yml xizmatlari:
services:
  django     → Django app (gunicorn)
  celery     → Background tasks
  celery-beat → Scheduled tasks
  postgres   → PostgreSQL
  redis      → Cache + Channel layer
  nginx      → Reverse proxy + subdomain routing
```

### Nginx subdomain routing

```nginx
# shifa.sayt.uz → Django (tenant: shifa)
# najot.sayt.uz → Django (tenant: najot)
server {
    server_name *.sayt.uz;
    location / {
        proxy_pass http://django:8000;
        proxy_set_header Host $host;
    }
}
```

### Yangi tenant qo'shish jarayoni

```
1. Super admin paneldan Organization yaratiladi
2. Domain belgilanadi (shifa.sayt.uz)
3. django-tenants avtomatik PostgreSQL schema yaratadi
4. migrate_schemas ishga tushadi → jadvallar yaratiladi
5. Admin user yaratiladi
6. Tizim tayyor
```

---

## Muhim Qoidalar

### 1. Permission tekshirish
```python
# Har doim shu usulda
if request.user.has_permission('appointment.create'):
    ...
# Hech qachon bunday emas
if request.user.is_staff:
    ...
```

### 2. To'lov chaqirish
```python
# Har doim service orqali
PaymentService.create(provider='payme', amount=50000, order=obj)
# Hech qachon to'g'ridan-to'g'ri
payme_api.create_transaction(...)
```

### 3. Notification yuborish
```python
# Har doim service orqali
NotificationService.send(user=user, template='code', context={...})
# Hech qachon to'g'ridan-to'g'ri
eskiz_api.send_sms(...)
```

### 4. Queryset da tenant filter
```python
# TENANT_APPS da bu avtomatik
# SHARED_APPS da qo'lda filter qilish shart emas
# django-tenants o'zi schema ni almashtiradi
```

### 5. Soft delete
```python
# O'chirish
obj.is_deleted = True
obj.save()
# Ko'rsatish
queryset.filter(is_deleted=False)
```

---

## Environment Variables (`.env`)

```env
# Django
DJANGO_SECRET_KEY=...
DJANGO_SETTINGS_MODULE=config.settings.prod
DEBUG=False

# Database
DB_NAME=crm_db
DB_USER=crm_user
DB_PASSWORD=...
DB_HOST=postgres
DB_PORT=5432

# Redis
REDIS_URL=redis://redis:6379/0

# SMS
ESKIZ_EMAIL=...
ESKIZ_PASSWORD=...
PLAYMOBILE_LOGIN=...
PLAYMOBILE_PASSWORD=...

# Payment
PAYME_ID=...
PAYME_KEY=...
CLICK_SERVICE_ID=...
CLICK_MERCHANT_ID=...
CLICK_SECRET_KEY=...

# Firebase
FIREBASE_CREDENTIALS=...

# Celery
CELERY_BROKER_URL=redis://redis:6379/1
```

---

*Bu hujjat loyihaning to'liq tavsifi. Har yangi conversation da agentga shu faylni yuboring.*
