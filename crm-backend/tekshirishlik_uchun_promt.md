Loyiha: Django CRM (clinic + education), django-tenants, SaaS
Stack: Django 5.2, DRF, PostgreSQL, Redis

Siz tajribali Django penetration tester va xavfsizlik 
mutaxassisi sifatida quyidagi ishlarni bajaring:

1. Kodni o'qib tahlil qiling
2. Har bir zaiflikni o'zingiz exploit qilishga harakat qiling
3. Hujum muvaffaqiyatli bo'lsa — isbotini ko'rsating
4. Keyin tuzatishni yozing

=====================================================
TEKSHIRISH KERAK BO'LGAN FAYLLAR:
=====================================================
Quyidagi fayllarning TO'LIQ KODINI shu promptga yozing:

1. config/settings/base.py
2. config/settings/prod.py
3. config/settings/dev.py
4. apps/core/users/views/auth.py
5. apps/core/payments/views/__init__.py
6. apps/clinic/doctors/views/doctor.py
7. apps/shared/middlewares/logging.py
8. apps/core/users/models/users.py
9. apps/core/users/models/permissions.py
10. apps/core/users/models/device.py

=====================================================
1. PAYMENT PENETRATION TEST
=====================================================

PAYME HUJUMLARI — bularni o'zingiz sinab ko'ring:

□ Replay attack:
  Bir marta ishlatilgan to'lov requestini qayta yuboring.
  Muvaffaqiyatli bo'lsa → double payment mumkin.

□ Amount manipulation:
  1000 so'mlik to'lovni 1 so'mlik qilib yuboring.
  Tizim qabul qilyaptimi?

□ merchant_trans_id manipulation:
  Boshqa foydalanuvchining payment ID sini o'z requestingizga qo'ying.
  Boshqa odamning to'lovini to'lab yuborsa bo'ladimi?

□ Fake Payme server:
  Basic Auth headerini o'zingiz yasab yuboring.
  settings.PAYME_KEY tekshirilmasa — istalgan so'rov o'tadi.

□ State machine bypass:
  cancelled to'lovni yana perform qilishga harakat qiling.
  paid to'lovni cancel qilishga harakat qiling.

CLICK HUJUMLARI:

□ Sign bypass:
  MD5 sign ni noto'g'ri yuboring.
  Tekshirilmasa — istalgan so'rov o'tadi.

□ Action replay:
  action=1 (complete) ni bir necha marta yuboring.
  Har safar to'lov hisoblanishi mumkin.

□ Negative amount:
  amount=-50000 yuboring.
  Tizim qabul qilsa — pul qaytarish o'rniga to'lov bo'lishi mumkin.

=====================================================
2. AUTH PENETRATION TEST
=====================================================

□ SMS brute force:
  Bir telefon raqamga 1000 marta send-code yuboring.
  Rate limiting yo'q bo'lsa — SMS xarajati cheksiz oshadi.
  Kod: requests loop bilan sinab ko'ring.

□ OTP brute force:
  000000 dan 999999 gacha verify-code ga yuboring.
  6 raqamli kod — 1 million kombinatsiya.
  Rate limiting yo'q bo'lsa — 10-15 daqiqada topiladi.

□ JWT token forgery:
  algorithm=none bilan token yasang:
  header: {"alg": "none", "typ": "JWT"}
  Bu klassik JWT zaiflik — tekshirilmasa o'tadi.

□ Token after logout:
  Login qiling → token oling → logout qiling →
  O'sha tokenni ishlatib API ga so'rov yuboring.
  Blacklist ishlamasa — logout dan keyin ham kirish mumkin.

□ Device JTI bypass:
  Boshqa qurilma JTI si bilan so'rov yuboring.
  Tekshirilmasa — o'g'irlangan token ishlaydi.

□ Phone number injection:
  phone_number ga SQL inject qiling:
  "+99890'; DROP TABLE users; --"
  XSS: "+99890<script>alert(1)</script>"

=====================================================
3. TENANT IZOLYATSIYA TEST
=====================================================

□ Cross-tenant data access:
  test.localhost da login qiling → token oling.
  test2.localhost ga o'sha token bilan so'rov yuboring.
  Boshqa tenantning ma'lumotlari ko'rinsa — KRITIK xato.

□ URL manipulation:
  /api/v1/clinic/patients/1/ ga so'rov yuboring.
  ID 1 boshqa tenantga tegishli bo'lsa ham ko'rinsin?

□ Schema injection:
  URL parametrida schema_name yuboring:
  /api/v1/clinic/doctors/?schema=public
  Public schemaga kirish mumkinmi?

□ Tenant header spoofing:
  HTTP_HOST headerini qo'lda o'zgartiring:
  Host: boshqa_tenant.sayt.uz
  Boshqa tenant ma'lumotlariga kirish mumkinmi?

=====================================================
4. PERMISSION BYPASS TEST
=====================================================

□ Role escalation:
  Oddiy shifokor sifatida login qiling.
  Admin API ga so'rov yuboring:
  POST /api/v1/admin/roles/ — rol yaratish.
  Permission tekshirilmasa — istalgan foydalanuvchi
  o'ziga admin rol bera oladi.

□ IDOR (Insecure Direct Object Reference):
  O'z ID ingizdan boshqa ID ga so'rov yuboring:
  GET /api/v1/clinic/patients/999/
  Boshqa bemorning ma'lumotlari ko'rinsa — xato.

□ Mass assignment:
  PATCH /api/v1/auth/me/ ga quyidagini yuboring:
  {"is_staff": true, "is_superuser": true, "user_type": "super_admin"}
  Serializer bu maydonlarni qabul qilsa — KRITIK xato.

□ Permission cache poisoning:
  Foydalanuvchiga rol bering → u login qilsin →
  Rolni o'chiring → u hali ham eski ruxsatlar bilan
  ishlayaptimi? (cache 300 soniya saqlanadi)

=====================================================
5. UMUMIY XAVFSIZLIK TEST
=====================================================

□ Sensitive data in logs:
  Logging middleware ni tekshiring.
  Request body da token, parol, bank key logga tushyaptimi?
  Logni o'qigan odam bank tokenini olib ketishi mumkin.

□ Error information disclosure:
  Mavjud bo'lmagan URL ga so'rov yuboring.
  Stack trace, DB schema, settings ma'lumotlari
  response da chiqyaptimi?

□ CORS bypass:
  Origin: https://evil.com headerini yuboring.
  Tizim qabul qilsa — boshqa saytdan AJAX so'rovlar mumkin.

□ Rate limiting:
  1 soniyada 1000 so'rov yuboring.
  Tizim javob beryaptimi? DDoS mumkin.

□ File path traversal (agar upload bo'lsa):
  filename: "../../config/settings/prod.py"
  Settings faylini o'qib olish mumkinmi?

□ Debug mode check:
  Response headerlarida Django versiyasi ko'rinyaptimi?
  DEBUG=True bo'lsa — /api/__debug__/ ishlaydimi?

=====================================================
NATIJA FORMATI:
=====================================================

## 🔴 KRITIK XATOLAR
(Bank va foydalanuvchi ma'lumotlari xavf ostida —
DARHOL tuzatish kerak, production ga chiqarma)

Har bir xato uchun:
---
Xato nomi: Click sign bypass
Fayl: apps/core/payments/views/__init__.py
Qator: 45-52
Hujum: [qanday exploit qildim]
Natija: [nima bo'ldi]
Xavf darajasi: KRITIK
Tuzatish kodi:
[to'g'ri kod]
---

## 🟡 O'RTA DARAJALI XATOLAR
(1-2 kun ichida tuzatish kerak)
[xuddi shu format]

## 🟢 KICHIK XATOLAR
(Kelajakda tuzatish mumkin)
[xuddi shu format]

## ✅ YAXSHI YOZILGAN QISMLAR
[ro'yxat]

## 📊 XULOSA
Kritik xatolar: X ta
O'rta xatolar: X ta
Kichik xatolar: X ta
Xavfsizlik bahosi: X/10
Production ga chiqarish mumkinmi: HA / YO'Q

## 🛠 TUZATISH TARTIBI
1. [eng muhim — birinchi tuzat]
2. [ikkinchi]
...