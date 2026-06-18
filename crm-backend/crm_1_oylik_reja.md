# CRM Loyiha — 1 Oylik Reja
> **Stack:** Django 5.2, DRF, django-tenants, PostgreSQL, Redis, Channels, Celery  
> **Maqsad:** Klinika + Ta'lim CRM ni 1 oyda ishga tushirish

---

## Yangi Conversation Ochish Shabloni
Har yangi conversation boshida quyidagini yuboring:
```
Loyiha: Django CRM (clinic + education), django-tenants
Stack: Django 5.2, DRF, PostgreSQL, Redis, Channels
Bugun: [hafta va kun] — [nima qilmoqchiman]
Fayl: [qaysi fayl]
```

---

## Kunlik Tartib (Har Kuni Shu Tartibda)
```
1. Model yoz
2. Migration qil
3. Serializer yoz
4. ViewSet yoz
5. URL qo'sh
6. Postman da test qil
```
> ⚠️ Bir modulni boshidan oxirigacha tugatib, keyingisiga o'ting. Yarim qoldirmang.

---

## 1-HAFTA: Poydevor (Foundation)

### 1-kun — Shared BaseModel + Migrations
**Maqsad:** Hamma model foydalanadigan asosiy BaseModel va birinchi migration

| Fayl | Nima qilish |
|------|-------------|
| `apps/shared/models/models.py` | BaseModel (UUID id, created_at, updated_at, is_deleted) |
| `apps/organizations/models/__init__.py` | Allaqachon yozilgan — migration qil |
| `apps/core/users/models/users.py` | Allaqachon yozilgan — migration qil |

```bash
poetry run python manage.py makemigrations organizations
poetry run python manage.py makemigrations users
poetry run python manage.py migrate_schemas --shared
```

---

### 2-kun — Role/Permission Tizimi
**Maqsad:** Adminpanel orqali foydalanuvchilarga rol berish imkoniyati

| Fayl | Nima qilish |
|------|-------------|
| `apps/core/users/models/permissions.py` | Role, Permission modellari |
| `apps/core/users/models/user_permissions.py` | UserPermission (direct permission) |
| `apps/core/users/admin.py` | Admin panelda rol berish |

**Role modeli tuzilmasi:**
```
Role
├── name
├── role_type (clinic / education / both)
├── parent (Role) ← katta rol kichik rolga permission beradi
├── permissions (M2M → Permission)
└── is_active

Permission
├── codename (unique)  ← masalan: appointment.create
├── name
└── module (clinic / education / core)
```

---

### 3-kun — Auth API
**Maqsad:** SMS orqali login/logout tizimi

| Fayl | Nima qilish |
|------|-------------|
| `apps/shared/integrations/sms/eskiz.py` | SMS yuborish |
| `apps/core/users/views/__init__.py` | SendCode, VerifyCode, Login, Logout, RefreshToken |
| `apps/core/users/urls/v1.py` | URL lar |

**API endpointlar:**
```
POST /api/v1/auth/send-code/     ← telefon raqamga SMS yuborish
POST /api/v1/auth/verify-code/   ← kodni tekshirish + token qaytarish
POST /api/v1/auth/logout/        ← token blacklist
POST /api/v1/auth/refresh/       ← yangi access token
```

---

### 4-kun — Organizations API
**Maqsad:** Yangi tenant (klinika/maktab) qo'shish va subdomain bog'lash

| Fayl | Nima qilish |
|------|-------------|
| `apps/organizations/views/__init__.py` | OrganizationViewSet |
| `apps/organizations/urls/v1.py` | URL lar |

**Asosiy logika:**
```
Superadmin → yangi Organization yaratadi
           → Domain bog'laydi (shifa.sayt.uz)
           → Schema avtomatik yaratiladi
           → Admin user yaratiladi
```

---

### 5-kun — Shared Payments Arxitekturasi
**Maqsad:** Universal to'lov tizimi (Payme, Click, Uzcard)

| Fayl | Nima qilish |
|------|-------------|
| `apps/shared/payments/enums.py` | PaymentStatus, PaymentProvider, PaymentType |
| `apps/shared/payments/models.py` | AbstractPayment (abstract model) |
| `apps/shared/payments/providers/base.py` | BasePaymentProvider (interface) |
| `apps/shared/payments/providers/payme.py` | PaymeProvider |
| `apps/shared/payments/providers/click.py` | ClickProvider |
| `apps/shared/payments/services.py` | PaymentService |

**Asosiy qoida:**
```python
# Yomon — to'g'ridan-to'g'ri chaqirish
payme_api.create_transaction(...)

# Yaxshi — service orqali
PaymentService.create(provider='payme', amount=50000, order=appointment)
```

---

### 6-7-kun — Test + Bugfix
- Barcha yozilgan API larni Postman da test qilish
- `migrate_schemas` to'liq tekshirish
- Xatolarni to'g'irlash

---

## 2-HAFTA: Klinika Modullari

### 1-kun — Doctors
| Fayl | Nima qilish |
|------|-------------|
| `apps/clinic/doctors/models/__init__.py` | Doctor, Specialization, WorkSchedule |
| `apps/clinic/doctors/views/__init__.py` | DoctorViewSet |
| `apps/clinic/doctors/urls/v1.py` | URL lar |

---

### 2-kun — Patients
| Fayl | Nima qilish |
|------|-------------|
| `apps/clinic/patients/models/__init__.py` | Patient, MedicalHistory, Allergy |
| `apps/clinic/patients/views/__init__.py` | PatientViewSet |
| `apps/clinic/patients/urls/v1.py` | URL lar |

---

### 3-kun — Appointments
| Fayl | Nima qilish |
|------|-------------|
| `apps/clinic/appointments/models/__init__.py` | Appointment, AppointmentStatus |
| `apps/clinic/appointments/views/__init__.py` | AppointmentViewSet |
| `apps/clinic/appointments/urls/v1.py` | URL lar |

**Qo'shimcha:**
- Band vaqtlarni tekshirish logikasi
- Celery task — eslatma yuborish (soat 08:00)

---

### 4-kun — Prescriptions + Pharmacies
| Fayl | Nima qilish |
|------|-------------|
| `apps/clinic/prescriptions/models/__init__.py` | Prescription, PrescriptionItem |
| `apps/clinic/pharmacies/models/__init__.py` | Pharmacy, Medicine, Stock |

---

### 5-kun — Clinic Payments
| Fayl | Nima qilish |
|------|-------------|
| `apps/core/payments/models/__init__.py` | ClinicPayment(AbstractPayment) |
| `apps/core/payments/views/__init__.py` | Payme/Click callback view lar |

---

### 6-7-kun — Test + Bugfix
**To'liq flow tekshirish:**
```
Bemor keladi → Appointment → Prescription → To'lov
```

---

## 3-HAFTA: Ta'lim Modullari

### 1-kun — Teachers + Students
| Fayl | Nima qilish |
|------|-------------|
| `apps/education/teachers/models/__init__.py` | Teacher, Subject, Qualification |
| `apps/education/students/models/__init__.py` | Student, Parent |

---

### 2-kun — Groups + Schedules
| Fayl | Nima qilish |
|------|-------------|
| `apps/education/groups/models/__init__.py` | Group, GroupStudent |
| `apps/education/schedules/models/__init__.py` | Schedule, Lesson |

---

### 3-kun — Attendance + Notes
| Fayl | Nima qilish |
|------|-------------|
| `apps/education/attendance/models/__init__.py` | Attendance, AttendanceStatus |
| `apps/education/notes/models/__init__.py` | Note, Grade |

---

### 4-kun — Education Payments
| Fayl | Nima qilish |
|------|-------------|
| `apps/education/payments/models/__init__.py` | EduPayment(AbstractPayment) |

**Qo'shimcha:**
- Oylik to'lov, guruh to'lovi logikasi
- Muddati o'tgan to'lovlar — Celery task (soat 09:00)

---

### 5-kun — Chat (WebSocket)
| Fayl | Nima qilish |
|------|-------------|
| `apps/core/chat/models/__init__.py` | ChatRoom, Message |
| `apps/core/chat/consumers/__init__.py` | WebSocket consumer, JWT auth |
| `apps/core/chat/routing/__init__.py` | WebSocket URLs |
| `config/asgi.py` | Channels sozlash |
| `config/settings/base.py` | CHANNEL_LAYERS yoqish |

---

### 6-7-kun — Test + Bugfix
**To'liq flow tekshirish:**
```
Talaba → Guruh → Dars → Davomat → To'lov
```
- Chat real-time test
- To'lov callback larni test

---

## 4-HAFTA: Notifications, Reports, Deploy

### 1-kun — Notifications
| Fayl | Nima qilish |
|------|-------------|
| `apps/core/notifications/models/__init__.py` | Notification, NotificationTemplate |
| `apps/core/notifications/channels/sms.py` | Eskiz/Playmobile |
| `apps/core/notifications/channels/push.py` | Firebase push |
| `apps/core/notifications/channels/email.py` | SMTP email |
| `apps/core/notifications/tasks.py` | Celery async tasks |
| `apps/core/notifications/services.py` | Universal NotificationService |

**Asosiy qoida:**
```python
# Yagona interface — kanal farqi yo'q
NotificationService.send(
    user=user,
    template='appointment_reminder',
    channels=['sms', 'push']
)
```

---

### 2-kun — Reports
| Fayl | Nima qilish |
|------|-------------|
| `apps/core/reports/clinic/__init__.py` | Daromad, bemorlar statistikasi |
| `apps/core/reports/education/__init__.py` | Davomat, to'lovlar statistikasi |
| `apps/core/reports/services/__init__.py` | Permission asosida filter |

**Qoida:** Har kim faqat o'z vakolat doirasidagi hisobotni ko'radi.

---

### 3-kun — Admin Panel
- Django admin — Organization, User, Role sozlash
- Superadmin — yangi tenant qo'shish UI
- Har bir tenant admini — o'z paneli

---

### 4-kun — Docker + Deploy
| Fayl | Nima qilish |
|------|-------------|
| `docker/Dockerfile` | Production ready |
| `docker/docker-compose.yml` | Django + PostgreSQL + Redis + Nginx + Celery |
| `docker/nginx/nginx.conf` | Subdomain routing (shifa.sayt.uz → tenant) |
| `config/settings/prod.py` | Production sozlamalar |
| `.env` | Environment variables |

---

### 5-kun — CI/CD
- GitHub Actions — avtomatik test + deploy
- Yangi tenant qo'shish script
- SSL sertifikat (Let's Encrypt)

---

### 6-7-kun — Final Test + Bugfix
- Butun tizimni boshidan oxirigacha test
- API dokumentatsiya (drf-spectacular) — to'liq
- Xatolarni to'g'irlash

---

## Muhim Qoidalar

### Multi-tenant qoidasi
```
SHARED_APPS (public schema):
  → Organization, Domain, User, Role, Permission

TENANT_APPS (har bir schemada alohida):
  → Doctor, Patient, Student, Teacher, Appointment...
```

### Permission qoidasi
```python
# Yomon
if request.user.is_staff:
    ...

# Yaxshi
if request.user.has_permission('appointment.create'):
    ...
```

### Payments qoidasi
```python
# Yomon
payme_api.create_transaction(...)

# Yaxshi
PaymentService.create(provider='payme', amount=..., order=...)
```

---

## Haftalik Nazorat Savollari

**Har hafta oxirida o'zingizga savol bering:**
- [ ] Bu hafta rejalashtirilgan hamma narsa tugadimi?
- [ ] Barcha API lar Postman da ishlayaptimi?
- [ ] Migration lar to'g'ri ishlayaptimi?
- [ ] Keyingi hafta uchun muhit tayormi?

---

*Yangi conversation har kuni — eskisini yopib, yangisini oching.*
