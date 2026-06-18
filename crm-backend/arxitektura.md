# Fayllar Arxitekturasi
 
```
crm_platform/
│
├── config/                          # Loyiha konfiguratsiyasi
│   ├── __init__.py
│   ├── settings/
│   │   ├── __init__.py
│   │   ├── base.py                  # Asosiy sozlamalar (barchaga umumiy)
│   │   ├── development.py           # Development sozlamalari
│   │   └── production.py            # Production sozlamalari
│   ├── urls.py                      # Asosiy URL router
│   ├── wsgi.py
│   └── asgi.py                      # WebSocket (Django Channels) uchun
│
├── apps/
│   │
│   ├── core/                        # Umumiy, barcha modullar uchun kerakli
│   │   ├── __init__.py
│   │   │
│   │   ├── organizations/           # Tashkilotlar (multi-tenant asosi)
│   │   │   ├── models.py            # Organization, AdminPanelSettings, Tariff, Subscription
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   ├── permissions.py       # Tashkilotga tegishli ruxsatlar
│   │   │   └── admin.py
│   │   │
│   │   ├── users/                   # Foydalanuvchilar va autentifikatsiya
│   │   │   ├── models.py            # User (UUID, role, organization_id)
│   │   │   ├── serializers.py
│   │   │   ├── views.py             # Login, register, profil
│   │   │   ├── urls.py
│   │   │   ├── permissions.py       # Role asosida ruxsatlar
│   │   │   ├── jwt.py               # JWT token sozlamalari
│   │   │   └── admin.py
│   │   │
│   │   ├── chat/                    # Real-time chat tizimi
│   │   │   ├── models.py            # ChatRoom, ChatMember, ChatMessage
│   │   │   ├── serializers.py
│   │   │   ├── views.py             # REST API (tarix, xonalar)
│   │   │   ├── urls.py
│   │   │   ├── consumers.py         # WebSocket consumer (real-time)
│   │   │   ├── routing.py           # WebSocket URL routing
│   │   │   └── admin.py
│   │   │
│   │   ├── notifications/           # SMS, Push, In-app bildirishnomalar
│   │   │   ├── models.py            # Notification, NotificationSettings
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   ├── services/
│   │   │   │   ├── sms.py           # Eskiz / Playmobile integratsiyasi
│   │   │   │   └── push.py          # Push notification servisi
│   │   │   └── admin.py
│   │   │
│   │   ├── payments/                # To'lov integratsiyalari (Payme, Click)
│   │   │   ├── models.py            # PaymentTransaction
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   ├── services/
│   │   │   │   ├── payme.py         # Payme integratsiyasi
│   │   │   │   ├── click.py         # Click integratsiyasi
│   │   │   │   └── uzcard.py        # Uzcard integratsiyasi
│   │   │   └── admin.py
│   │   │
│   │   └── reports/                 # Umumiy hisobotlar
│   │       ├── models.py            # ReportTemplate, SavedReport
│   │       ├── serializers.py
│   │       ├── views.py
│   │       ├── urls.py
│   │       ├── generators/
│   │       │   ├── excel.py         # Excel hisobot generatori
│   │       │   └── pdf.py           # PDF hisobot generatori
│   │       └── admin.py
│   │
│   ├── clinic/                      # Klinika moduli
│   │   ├── __init__.py
│   │   │
│   │   ├── doctors/                 # Shifokorlar
│   │   │   ├── models.py            # Doctor, DoctorWorkingHours, DoctorDayOff
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── admin.py
│   │   │
│   │   ├── patients/                # Bemorlar
│   │   │   ├── models.py            # Patient, MedicalRecord
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── admin.py
│   │   │
│   │   ├── appointments/            # Navbat tizimi
│   │   │   ├── models.py            # Appointment
│   │   │   ├── serializers.py
│   │   │   ├── views.py             # Navbat olish, bekor qilish, holat
│   │   │   ├── urls.py
│   │   │   ├── services.py          # Navbat logikasi (vaqt tekshirish)
│   │   │   └── admin.py
│   │   │
│   │   ├── prescriptions/           # Retsept tizimi
│   │   │   ├── models.py            # Prescription, PrescriptionItem
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── admin.py
│   │   │
│   │   └── pharmacies/              # Dorixonalar integratsiyasi
│   │       ├── models.py            # Pharmacy, PharmacyMedicine
│   │       ├── serializers.py
│   │       ├── views.py             # Dori qidirish, narx ko'rish
│   │       ├── urls.py
│   │       └── admin.py
│   │
│   └── education/                   # Ta'lim moduli
│       ├── __init__.py
│       │
│       ├── teachers/                # O'qituvchilar
│       │   ├── models.py            # Teacher
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── admin.py
│       │
│       ├── students/                # Talabalar
│       │   ├── models.py            # Student
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── admin.py
│       │
│       ├── groups/                  # Guruhlar
│       │   ├── models.py            # Group, GroupStudent
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── admin.py
│       │
│       ├── schedules/               # Dars jadvali
│       │   ├── models.py            # Schedule
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── admin.py
│       │
│       ├── attendance/              # Davomad
│       │   ├── models.py            # Attendance
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   ├── services.py          # SMS yuborish logikasi
│       │   └── admin.py
│       │
│       ├── notes/                   # O'qituvchi eslatmalari
│       │   ├── models.py            # StudentNote
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── admin.py
│       │
│       └── payments/                # Talaba to'lovlari va cheklovlar
│           ├── models.py            # StudentPayment
│           ├── serializers.py
│           ├── views.py
│           ├── urls.py
│           ├── services.py          # Cheklov logikasi (bloklash, ogohlantirish)
│           └── admin.py
│
├── common/                          # Qayta ishlatiladigan yordamchi kodlar
│   ├── __init__.py
│   ├── models.py                    # BaseModel (id UUID, created_at, updated_at)
│   ├── permissions.py               # Umumiy permission classlar
│   ├── pagination.py                # Pagination sozlamalari
│   ├── exceptions.py                # Custom exception handler
│   ├── validators.py                # Umumiy validatorlar
│   └── utils.py                     # Yordamchi funksiyalar
│
├── middleware/                      # Custom middleware lar
│   ├── __init__.py
│   ├── tenant.py                    # Multi-tenant middleware (organization aniqlash)
│   └── logging.py                   # Request/response logging
│
├── tests/                           # Testlar
│   ├── core/
│   │   ├── test_auth.py
│   │   ├── test_chat.py
│   │   └── test_payments.py
│   ├── clinic/
│   │   ├── test_appointments.py
│   │   └── test_prescriptions.py
│   └── education/
│       ├── test_attendance.py
│       └── test_student_payments.py
│
├── requirements/                    # Kutubxonalar
│   ├── base.txt                     # Umumiy
│   ├── development.txt              # Dev uchun
│   └── production.txt               # Prod uchun
│
├── docker/                          # Docker konfiguratsiyasi
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── nginx/
│       └── nginx.conf
│
├── .env.example                     # Environment o'zgaruvchilar namunasi
├── manage.py
└── README.md
```
 
---
 
## Har bir faylda nima bo'ladi
 
### `common/models.py` — Asosiy model (eng muhim)
Barcha modellar shu classdan meros oladi:
```python
# Har bir jadvalda avtomatik bo'ladi:
# - id (UUID)
# - created_at
# - updated_at
```
 
### `middleware/tenant.py` — Multi-tenant (juda muhim)
Har bir so'rov kelganda qaysi tashkilotga tegishli ekanini aniqlaydi.
Shuning uchun har bir model `organization_id` ga ega bo'lishi shart.
 
### `config/settings/base.py` — Asosiy sozlamalar
```
- Database (PostgreSQL)
- Redis (WebSocket + Cache)
- Django Channels (WebSocket)
- JWT sozlamalari
- INSTALLED_APPS (barcha applar ro'yxati)
```
 
### `apps/core/chat/consumers.py` — WebSocket (real-time chat)
Eng murakkab fayl. Django Channels orqali real-time xabarlar shu yerda ishlaydi.
 
### `apps/*/services.py` — Biznes logika
- `appointments/services.py` → shifokor band yoki yo'qligini tekshiradi
- `education/payments/services.py` → talabani bloklash/ochish logikasi
- `education/attendance/services.py` → ota-onaga SMS yuborish
### `common/permissions.py` — Ruxsatlar
```
- IsSuperAdmin
- IsOrgAdmin
- IsDoctor
- IsPatient
- IsTeacher
- IsStudent
```
 
---
 
## Muhim e'tiborlar
 
### 1. Boshlash tartibi (qat'iy)
```
1. common/models.py          ← Birinchi shu
2. core/organizations/       ← Multi-tenant asosi
3. core/users/               ← Auth tizimi
4. middleware/tenant.py      ← Organization aniqlash
5. core/chat/                ← WebSocket
6. core/notifications/       ← SMS/Push
7. core/payments/            ← Payme/Click
8. clinic/ moduli            ← Klinika
9. education/ moduli         ← Ta'lim
```
 
### 2. Har bir yangi app uchun tekshiring
- [ ] `organization_id` barcha modellarda bormi?
- [ ] Permission classlar yozilganmi?
- [ ] URLs `config/urls.py` ga qo'shilganmi?
- [ ] `INSTALLED_APPS` ga qo'shilganmi?
- [ ] Migration yaratilganmi?
### 3. Environment o'zgaruvchilar (.env)
```
SECRET_KEY
DATABASE_URL
REDIS_URL
PAYME_ID / PAYME_KEY
CLICK_ID / CLICK_KEY
ESKIZ_LOGIN / ESKIZ_PASSWORD
```
 
### 4. WebSocket uchun
`config/asgi.py` to'g'ri sozlanishi shart — aks holda chat ishlamaydi.
Redis Channel Layer o'rnatilishi kerak.
 
### 5. Multi-tenant xavfsizligi
Har bir view da `organization_id` filter MAJBURIY:
```python
# Har doim shunday:
queryset = Patient.objects.filter(organization=request.organization)
 
# Hech qachon bunday emas:
queryset = Patient.objects.all()  # XAVFLI!
```