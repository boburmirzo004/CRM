# Database Jadvallari — To'liq Hujjat

## Arxitektura

```
PostgreSQL
├── public schema     ← Barcha tenantlar uchun umumiy
└── {tenant} schema   ← Har bir tashkilot uchun alohida
                         (test2, shifa, najot, ...)
```

---

## PUBLIC SCHEMA — Umumiy jadvallar

Bu jadvallar barcha tenantlar uchun bir joyda saqlanadi.

### Tashkilotlar

| Jadval | Model | Tavsif |
|--------|-------|--------|
| `organizations_organization` | Organization | Tenant tashkilotlar (klinika/maktab) |
| `organizations_domain` | Domain | Domenlar (shifa.sayt.uz) |
| `platform_config` | PlatformConfig | Tizim sozlamalari |
| `subscription_plans` | SubscriptionPlan | Obuna rejalari |
| `tenant_subscriptions` | TenantSubscription | Tashkilot obunalari |

### Foydalanuvchilar

| Jadval | Model | Tavsif |
|--------|-------|--------|
| `users` | User | Barcha foydalanuvchilar (telefon bilan login) |
| `users_role` | Role | Rollar (Bosh shifokor, O'qituvchi, ...) |
| `users_permission` | Permission | Permissionlar (appointment.create, ...) |
| `users_role_permissions` | Role.permissions (M2M) | Rol-permission bog'liqlik |
| `users_roles` | User.roles (M2M) | Foydalanuvchi-rol bog'liqlik |
| `users_userpermission` | UserPermission | To'g'ridan-to'g'ri permission |
| `users_endpoint` | Endpoint | API endpointlar va ruxsatlar |
| `users_groups` | User.groups (M2M) | Django groups |
| `users_user_permissions` | User.permissions (M2M) | Django permissions |
| `verification_codes` | VerificationCode | SMS tasdiqlash kodlari |

### Qurilmalar va Tokenlar

| Jadval | Model | Tavsif |
|--------|-------|--------|
| `devices` | Device | Foydalanuvchi qurilmalari (push token, JWT JTI) |
| `app_versions` | AppVersion | Mobil ilova versiyalari |
| `token_blocklist` | TokenBlocklist | Bloklangan access tokenlar |
| `token_blacklist_outstandingtoken` | OutstandingToken | SimpleJWT tokenlar |
| `token_blacklist_blacklistedtoken` | BlacklistedToken | SimpleJWT blacklist |

### Media va Bildirishnomalar

| Jadval | Model | Tavsif |
|--------|-------|--------|
| `media` | Media | Fayllar, rasmlar |
| `notification_templates` | NotificationTemplate | Xabar shablonlari |
| `notifications` | Notification | Yuborilgan bildirishnomalar |

---

## TENANT SCHEMA — Har bir tashkilot jadvallari

Bu jadvallar har bir tashkilot uchun alohida schemada yaratiladi.

### 🏥 Klinika modullari

#### Shifokorlar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `specializations` | Specialization | Mutaxassisliklar (Kardiolog, Nevrolog, ...) |
| `doctors` | Doctor | Shifokorlar (user ga bog'liq) |
| `doctors_secondary_specializations` | Doctor.specializations (M2M) | Qo'shimcha mutaxassisliklar |
| `work_schedules` | WorkSchedule | Ish jadvali (kun, vaqt, slot) |
| `doctor_ratings` | DoctorRating | Shifokor reytingi |

#### Bemorlar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `patients` | Patient | Bemorlar |
| `medical_history` | MedicalHistory | Tibbiy tarix |
| `allergies` | Allergy | Allergiyalar |

#### Qabullar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `appointments` | Appointment | Qabullar (doctor + patient + vaqt) |

#### Retsept va Dorixona
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `prescriptions` | Prescription | Retseptlar |
| `prescription_items` | PrescriptionItem | Retsept tarkibi (dori + doza) |
| `medicines` | Medicine | Dorilar ro'yxati |
| `medicine_stocks` | MedicineStock | Dori ombori |

#### To'lovlar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `clinic_payments` | ClinicPayment | Klinika to'lovlari (appointment ga bog'liq) |

---

### 🎓 Ta'lim modullari

#### O'qituvchilar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `subjects` | Subject | Fanlar (Matematika, Ingliz tili, ...) |
| `teachers` | Teacher | O'qituvchilar (user ga bog'liq) |
| `teachers_subjects` | Teacher.subjects (M2M) | O'qituvchi-fan bog'liqlik |

#### O'quvchilar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `students` | Student | O'quvchilar (user ga bog'liq) |
| `parents` | Parent | Ota-onalar |

#### Guruhlar va Jadval
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `edu_groups` | Group | Guruhlar (fan + o'qituvchi + to'lov) |
| `group_students` | GroupStudent | Guruh-o'quvchi bog'liqlik |
| `edu_schedules` | Schedule | Haftalik jadval |
| `lessons` | Lesson | Konkret darslar |

#### Davomat va Baholar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `attendance` | Attendance | Davomat (dars + o'quvchi + status) |
| `notes` | Note | Baholar (o'quvchi + dars + ball) |

#### To'lovlar
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `edu_payments` | EduPayment | Ta'lim to'lovlari (o'quvchi + guruh + oy) |

---

### 💬 Core modullari

#### Chat
| Jadval | Model | Tavsif |
|--------|-------|--------|
| `chat_rooms` | ChatRoom | Chat xonalari |
| `chat_rooms_participants` | ChatRoom.participants (M2M) | Xona ishtirokchilari |
| `messages` | Message | Xabarlar (real-time WebSocket) |

---

## Jadvallar soni

| Schema | Jadvallar soni |
|--------|---------------|
| public | 23 ta |
| tenant (har biri) | 29 ta |
| **Jami** | **52 ta** |

---

## Muhim bog'liqliklar

```
public.users ──────────────────┬──> tenant.doctors
                               ├──> tenant.patients
                               ├──> tenant.teachers
                               └──> tenant.students

public.media ──────────────────┬──> tenant.doctors (photo)
                               ├──> tenant.patients (photo)
                               ├──> tenant.teachers (photo)
                               ├──> tenant.students (photo)
                               ├──> tenant.chat_rooms (avatar)
                               ├──> tenant.messages (attachment)
                               └──> tenant.lessons (materials)

tenant.appointments ───────────┬──> tenant.doctors
                               ├──> tenant.patients
                               └──> tenant.clinic_payments

tenant.edu_payments ───────────┬──> tenant.students
                               └──> tenant.edu_groups
```

---

## Yangi tenant qo'shilganda

Yangi `Organization` yaratilganda `django-tenants` avtomatik:
1. Yangi PostgreSQL schema yaratadi
2. Barcha **29 ta** tenant jadvalni shu schemada yaratadi
3. Migrations ishga tushadi

```python
# Kod orqali:
org = Organization(schema_name='yangi_klinika', name='Yangi Klinika')
org.save()  # ← shu yerda schema va jadvallar avtomatik yaratiladi
```
