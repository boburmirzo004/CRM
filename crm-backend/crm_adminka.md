CRM SaaS Admin Arxitekturasi — Tavsiya

Maqsad

Bu hujjat CRM SaaS platforma uchun admin panel arxitekturasini belgilaydi.
Loyiha:

* klinika CRM
* ta’lim markazi CRM
* multi-tenant SaaS

ko‘rinishida ishlaydi.

Platforma:

* bitta tashkilot uchun ham ishlashi kerak
* bir nechta hamkorlarga sotish uchun ham tayyor bo‘lishi kerak

⸻

Tavsiya Qilinadigan Arxitektura

Final Qaror

Tizimda:

1. Super Admin Panel
2. Tenant Admin Panel

bo‘lishi kerak.

Lekin:

* backend bitta bo‘ladi
* frontend project bitta bo‘ladi
* database bitta PostgreSQL bo‘ladi
* tenantlar schema orqali ajratiladi

⸻

Nima uchun 2 xil admin kerak?

Super Admin

Platforma egasi.

Bu panel orqali:

* tenant yaratish
* tenant o‘chirish
* tenant block qilish
* subscription boshqarish
* billing boshqarish
* domain ulash
* schema yaratish
* payment provider sozlash
* monitoring
* analytics

qilinadi.

Bu panel faqat platform owner uchun.

⸻

Tenant Admin

Har bir klinika yoki ta’lim markazi uchun alohida admin panel.

Tenant admin:

* faqat o‘z tenantini ko‘radi
* boshqa tenantlarni ko‘ra olmaydi

Masalan:

* o‘z doctorlari
* o‘z patientlari
* o‘z studentlari
* o‘z payments
* o‘z reports

⸻

Domain Arxitekturasi

Super Admin Domain

admin.crm.uz

Bu domain:

* public schema bilan ishlaydi
* barcha tenantlarni boshqaradi

⸻

Tenant Domain

shifa.crm.uz
najot.crm.uz
academy.crm.uz

Har bir subdomain:

* alohida tenant schema bilan ishlaydi
* ma’lumotlar to‘liq izolatsiya qilinadi

⸻

django-tenants Ishlash Logikasi

admin.crm.uz

→ public schema

shifa.crm.uz

→ shifa schema

najot.crm.uz

→ najot schema

Tenant middleware domain orqali schemani avtomatik almashtiradi.

⸻

Tavsiya Qilinadigan Frontend Structure

Frontend project bitta bo‘ladi.

Lekin:

* alohida layout
* alohida dashboard
* alohida navigation

bo‘ladi.

Tavsiya Strukturasi

frontend/
├── super-admin/
├── tenant-dashboard/
├── shared/
└── auth/

Yoki:

layouts/
├── SuperAdminLayout
└── TenantLayout

⸻

Nima uchun hammasini bitta admin qilmaslik kerak?

Quyidagi variant tavsiya qilinmaydi:

crm.uz/admin

ichida:

* super admin
* tenant admin
* doctor
* teacher
* operator

hammasi bir joyda bo‘lishi.

Sabablari:

* permission complexity oshadi
* security risk oshadi
* UI chalkashadi
* support qiyinlashadi
* scale qilish qiyin bo‘ladi
* SaaS ko‘rinishi yo‘qoladi

Bu architecture kichik loyiha uchun ishlaydi.
Lekin enterprise SaaS CRM uchun tavsiya qilinmaydi.

⸻

Django Admin Ishlatiladimi?

Tavsiya

Django Admin faqat:

* internal management
* debugging
* emergency fixes
* monitoring

uchun ishlatiladi.

⸻

Asosiy CRM UI

Asosiy CRM panel:

* custom frontend
* custom dashboard
* custom RBAC

orqali ishlashi kerak.

Django Admin:

* multi-tenant SaaS CRM
* realtime dashboard
* complex RBAC
* enterprise UX

uchun yetarli emas.

⸻

Role Hierarchy

1. Super Admin

Platform owner.

Ko‘ra oladi:

* barcha tenantlar
* barcha statistics
* barcha subscriptions
* billing
* platform monitoring

⸻

2. Tenant Admin

Faqat o‘z tenantini boshqaradi.

Ko‘ra oladi:

* doctors
* teachers
* patients
* students
* payments
* reports

Faqat o‘z organization ichida.

⸻

3. Internal Roles

Tenant ichidagi foydalanuvchilar:

Clinic

* doctor
* receptionist
* accountant
* operator

Education

* teacher
* mentor
* administrator
* cashier

⸻

Muhim Qoida

Tenant admin uchun:

is_staff=True

ishlatilmasin.

Barcha access:

user.has_permission(...)

orqali ishlashi kerak.

⸻

Tavsiya Qilinadigan Final Architecture

                 PLATFORM OWNER
                      │
          admin.crm.uz (public)
                      │
      ┌───────────────┼───────────────┐
      │                               │
 shifa.crm.uz                  najot.crm.uz
 (tenant schema)               (tenant schema)

⸻

Backend Architecture

Backend

Bitta backend application.

Frontend

Bitta frontend project.

Database

Bitta PostgreSQL.

Tenant Isolation

PostgreSQL schema orqali.

Auth

JWT shared auth.

Permission

Custom RBAC system.

⸻

Future Scalability

Bu architecture keyinchalik:

* mobile app
* white-label SaaS
* billing system
* subscription plans
* franchise CRM
* analytics
* monitoring
* microservices
* AI integrations

qo‘shishga tayyor bo‘ladi.

⸻

Yakuniy Tavsiya

Eng professional va scalable variant:

✅ Super Admin Panel alohida
✅ Tenant Admin Panel alohida
✅ Domain-based routing
✅ Shared backend
✅ Shared frontend project
✅ PostgreSQL schema isolation
✅ Custom RBAC
✅ Django Admin faqat internal management uchun

Bu architecture enterprise-level SaaS CRM uchun optimal hisoblanadi.