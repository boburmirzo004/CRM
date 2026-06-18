# CRM Frontend — To'liq Agent Prompti
# Antigravity 2 uchun tayyorlangan

---

## 🎯 LOYIHA HAQIDA

Sen **CRM tizimi**ning frontend qismini yozasan. Bu tizim **ikki moduldan** iborat:
1. **Clinic (Klinika)** — bemorlar, shifokorlar, uchrashuvlar, retseptlar
2. **Education (Ta'lim)** — o'quvchilar, o'qituvchilar, darslar, davomat, to'lovlar

Loyiha foydalanuvchilari: klinika administratorlari, shifokorlar, ta'lim muassasasi xodimlari.

---

## 🛠 TEXNIK TALABLAR

### Tech Stack
- **React 18** + **TypeScript** (strict mode)
- **Tailwind CSS** — styling uchun
- **React Router v6** — routing uchun
- **Axios** — API so'rovlari uchun
- **React Query (TanStack Query v5)** — server state management
- **Zustand** — client state management
- **React Hook Form + Zod** — form validation
- **i18next** — ko'p tillik (O'zbek, Rus, Ingliz)

### Authentication
- **JWT + Refresh Token** strategiyasi
- Access token: `localStorage` yoki `memory`-da saqlash
- Refresh token: `httpOnly cookie`
- Axios interceptor orqali avtomatik token yangilash
- Route guard: `ProtectedRoute` komponenti

---

## 📁 FAYL STRUKTURASI

Quyidagi strukturani **to'liq** yarat:

```
crm-frontend/src/
├── api/
│   ├── axios.ts                  # Axios instance, interceptors
│   ├── endpoints.ts              # Barcha API URL konstantalari
│   └── hooks/                   # React Query hooks
│       ├── clinic/
│       │   ├── usePatients.ts
│       │   ├── useAppointments.ts
│       │   ├── useDoctors.ts
│       │   └── usePrescriptions.ts
│       ├── education/
│       │   ├── useStudents.ts
│       │   ├── useTeachers.ts
│       │   ├── useAttendance.ts
│       │   ├── useGroups.ts
│       │   └── useSchedules.ts
│       └── shared/
│           ├── useAuth.ts
│           ├── useNotifications.ts
│           └── usePayments.ts
├── components/
│   ├── UI.tsx                    # Umumiy UI komponentlar (Button, Input, Modal, Table, Badge, Card)
│   ├── layouts/
│   │   ├── AppLayout.tsx         # Asosiy layout (sidebar + header + content)
│   │   ├── AuthLayout.tsx        # Login/Signup layout
│   │   └── ProtectedRoute.tsx    # Auth guard
│   └── shared/
│       ├── Sidebar.tsx
│       ├── Header.tsx
│       ├── Breadcrumb.tsx
│       ├── DataTable.tsx         # Universal jadval komponenti
│       ├── StatCard.tsx          # Dashboard statistika kartasi
│       ├── ConfirmModal.tsx
│       └── LanguageSwitcher.tsx
├── store/
│   ├── authStore.ts              # Zustand: user, tokens
│   ├── uiStore.ts                # Zustand: sidebar, theme, language
│   └── notificationStore.ts
├── i18n/
│   ├── index.ts                  # i18next konfiguratsiya
│   └── locales/
│       ├── uz/
│       │   ├── common.json
│       │   ├── clinic.json
│       │   └── education.json
│       ├── ru/
│       │   ├── common.json
│       │   ├── clinic.json
│       │   └── education.json
│       └── en/
│           ├── common.json
│           ├── clinic.json
│           └── education.json
├── types/
│   ├── auth.types.ts
│   ├── clinic.types.ts
│   ├── education.types.ts
│   ├── shared.types.ts
│   └── api.types.ts
├── utils/
│   ├── formatters.ts             # Sana, pul, telefon formatlash
│   ├── validators.ts             # Zod schemalar
│   └── constants.ts
├── pages/
│   ├── auth/
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   ├── clinic/
│   │   ├── Dashboard.tsx
│   │   ├── Patients.tsx
│   │   ├── Appointments.tsx
│   │   ├── MedicalRecords.tsx
│   │   ├── Prescriptions.tsx
│   │   └── Analytics.tsx
│   ├── education/
│   │   ├── Dashboard.tsx
│   │   ├── Students.tsx
│   │   ├── Courses.tsx
│   │   ├── Attendance.tsx
│   │   ├── Grades.tsx
│   │   └── Timetable.tsx
│   └── shared/
│       ├── Landing.tsx
│       ├── Profile.tsx
│       ├── Settings.tsx
│       ├── Notifications.tsx
│       ├── Chat.tsx
│       ├── Billing.tsx
│       ├── Payment.tsx
│       └── Wallet.tsx
├── App.tsx                       # Router konfiguratsiya
└── main.tsx
```

---

## 🔐 AUTHENTICATION TIZIMI

### `api/axios.ts` fayli:
```typescript
// Axios instance yaratish
// baseURL: import.meta.env.VITE_API_URL
// Request interceptor: Authorization header qo'shish
// Response interceptor: 401 xatolikda refresh token ishlatish
// Refresh muvaffaqiyatsiz bo'lsa: logout + /login ga redirect
```

### `store/authStore.ts` (Zustand):
```typescript
interface AuthStore {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
  refreshToken: () => Promise<void>
}
```

### `components/layouts/ProtectedRoute.tsx`:
- `isAuthenticated` false bo'lsa `/login` ga redirect
- Loading state ko'rsatish
- Role-based access (clinic vs education)

---

## 🏥 CLINIC MODULI — SAHIFALAR

### 1. `pages/clinic/Dashboard.tsx`
**Statistika kartalar:**
- Bugungi uchrashuvlar soni
- Jami bemorlar
- Kutayotgan retseptlar
- Oylik daromad

**Komponentlar:**
- `StatCard` x4
- Uchrashuvlar jadvali (bugungi)
- Oxirgi bemorlar ro'yxati
- Daromad grafigi (so'nggi 7 kun)

### 2. `pages/clinic/Patients.tsx`
**Funksionallik:**
- Bemorlar ro'yxati (pagination, search, filter)
- Yangi bemor qo'shish (modal form)
- Bemor ma'lumotlarini tahrirlash
- Bemor profilini ko'rish (drawer/modal)
- O'chirish (confirm modal)

**TypeScript interfeysi:**
```typescript
interface Patient {
  id: number
  full_name: string
  phone: string
  date_of_birth: string
  gender: 'male' | 'female'
  blood_type: string
  address: string
  created_at: string
}
```

### 3. `pages/clinic/Appointments.tsx`
**Funksionallik:**
- Uchrashuvlar jadvali (list + calendar view toggle)
- Status filter: pending | confirmed | cancelled | completed
- Yangi uchrashuv yaratish
- Statusni o'zgartirish

**TypeScript interfeysi:**
```typescript
interface Appointment {
  id: number
  patient: Patient
  doctor: Doctor
  scheduled_at: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes: string
}
```

### 4. `pages/clinic/Prescriptions.tsx`
- Retseptlar ro'yxati
- Yangi retsept yaratish
- PDF ko'rinishda chiqarish (print)

### 5. `pages/clinic/MedicalRecords.tsx`
- Bemor tibbiy tarixi
- Diagnozlar
- Fayllar/hujjatlar

### 6. `pages/clinic/Analytics.tsx`
- Oylik/haftalik statistika
- Shifokorlar bo'yicha tahlil
- Kasalliklar statistikasi

---

## 🎓 EDUCATION MODULI — SAHIFALAR

### 1. `pages/education/Dashboard.tsx`
**Statistika:**
- Jami o'quvchilar
- Faol guruhlar
- Bugungi darslar
- To'lanmagan to'lovlar

### 2. `pages/education/Students.tsx`
**Funksionallik:**
- O'quvchilar ro'yxati (search, filter by group)
- Yangi o'quvchi qo'shish
- O'quvchi profilini ko'rish
- Guruhga biriktirish

**TypeScript interfeysi:**
```typescript
interface Student {
  id: number
  full_name: string
  phone: string
  parent_phone: string
  date_of_birth: string
  group: Group
  balance: number
  status: 'active' | 'inactive' | 'graduated'
}
```

### 3. `pages/education/Attendance.tsx`
**Funksionallik:**
- Guruh tanlash
- Sana tanlash (DatePicker)
- Davomat belgilash (present/absent/late)
- Statistika ko'rish

### 4. `pages/education/Courses.tsx`
- Kurslar/guruhlar ro'yxati
- Guruh ma'lumotlari
- O'qituvchi biriktirilishi

### 5. `pages/education/Grades.tsx`
- Baholar jadvali
- Guruh bo'yicha filter
- Baho qo'shish/tahrirlash

### 6. `pages/education/Timetable.tsx`
- Haftalik dars jadvali
- Guruh/o'qituvchi bo'yicha ko'rinish

---

## 🔗 UMUMIY SAHIFALAR

### `pages/shared/Chat.tsx`
- Real-time chat (WebSocket — `ws://api/ws/chat/`)
- Kontaktlar ro'yxati
- Xabar yuborish

### `pages/shared/Notifications.tsx`
- Bildirishnomalar ro'yxati
- O'qilgan/O'qilmagan filter
- Hammasini o'qilgan deb belgilash

### `pages/shared/Payment.tsx` va `Wallet.tsx`
- To'lov tarixi
- Click va Payme integratsiyasi (redirect URL)
- Balans ko'rish

### `pages/shared/Profile.tsx`
- Foydalanuvchi ma'lumotlari tahrirlash
- Parol o'zgartirish
- Avatar yuklash

### `pages/shared/Settings.tsx`
- Til tanlash (uz/ru/en)
- Tema (light/dark)
- Bildirishnoma sozlamalari

---

## 🌐 ROUTING (`App.tsx`)

```typescript
// Quyidagi route strukturasini yarat:

/                          → Landing.tsx
/login                     → Login.tsx
/signup                    → Signup.tsx

// Protected routes (ProtectedRoute wrapper ichida):
/clinic/
  dashboard                → clinic/Dashboard.tsx
  patients                 → clinic/Patients.tsx
  appointments             → clinic/Appointments.tsx
  medical-records          → clinic/MedicalRecords.tsx
  prescriptions            → clinic/Prescriptions.tsx
  analytics                → clinic/Analytics.tsx

/education/
  dashboard                → education/Dashboard.tsx
  students                 → education/Students.tsx
  courses                  → education/Courses.tsx
  attendance               → education/Attendance.tsx
  grades                   → education/Grades.tsx
  timetable                → education/Timetable.tsx

/shared/
  profile                  → shared/Profile.tsx
  settings                 → shared/Settings.tsx
  notifications            → shared/Notifications.tsx
  chat                     → shared/Chat.tsx
  billing                  → shared/Billing.tsx
  payment                  → shared/Payment.tsx
  wallet                   → shared/Wallet.tsx
```

---

## 🎨 DESIGN TIZIMI

### Ranglar (Tailwind config ichida aniqlash):
```javascript
// tailwind.config.js
colors: {
  primary: {
    50: '#eff6ff',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
  },
  clinic: {
    DEFAULT: '#0ea5e9',  // Ko'k — klinika uchun
    light: '#e0f2fe',
  },
  education: {
    DEFAULT: '#10b981',  // Yashil — ta'lim uchun
    light: '#d1fae5',
  }
}
```

### UI Komponentlar (`components/UI.tsx`):
Quyidagi komponentlarni **Tailwind CSS** bilan yarat:
- `Button` — variant: primary | secondary | danger | ghost
- `Input` — label, error, prefix/suffix icon
- `Select` — searchable, multi-select
- `Modal` — size: sm | md | lg | xl
- `Drawer` — right sidebar panel
- `Badge` — color variants
- `Card` — shadow, padding variants
- `Spinner` — loading indicator
- `Toast` — success | error | warning | info
- `Avatar` — image yoki initials
- `Pagination` — page navigation
- `Tabs` — tab navigation

---

## 🌍 I18N TUZILMASI

### `i18n/locales/uz/common.json` namuna:
```json
{
  "nav": {
    "dashboard": "Boshqaruv paneli",
    "patients": "Bemorlar",
    "appointments": "Uchrashuvlar",
    "students": "O'quvchilar",
    "attendance": "Davomat",
    "settings": "Sozlamalar",
    "logout": "Chiqish"
  },
  "actions": {
    "add": "Qo'shish",
    "edit": "Tahrirlash",
    "delete": "O'chirish",
    "save": "Saqlash",
    "cancel": "Bekor qilish",
    "search": "Qidirish",
    "filter": "Filter",
    "export": "Eksport"
  },
  "status": {
    "active": "Faol",
    "inactive": "Nofaol",
    "pending": "Kutilmoqda",
    "confirmed": "Tasdiqlangan",
    "cancelled": "Bekor qilingan",
    "completed": "Yakunlangan"
  }
}
```

Xuddi shu strukturani `ru` va `en` uchun ham yarat.

---

## 📡 API ENDPOINTS (`api/endpoints.ts`)

```typescript
export const API = {
  AUTH: {
    LOGIN: '/api/v1/users/login/',
    LOGOUT: '/api/v1/users/logout/',
    REFRESH: '/api/v1/users/token/refresh/',
    ME: '/api/v1/users/me/',
  },
  CLINIC: {
    PATIENTS: '/api/v1/patients/',
    APPOINTMENTS: '/api/v1/appointments/',
    DOCTORS: '/api/v1/doctors/',
    PRESCRIPTIONS: '/api/v1/prescriptions/',
  },
  EDUCATION: {
    STUDENTS: '/api/v1/students/',
    TEACHERS: '/api/v1/teachers/',
    GROUPS: '/api/v1/groups/',
    ATTENDANCE: '/api/v1/attendance/',
    SCHEDULES: '/api/v1/schedules/',
  },
  SHARED: {
    NOTIFICATIONS: '/api/v1/notifications/',
    PAYMENTS: '/api/v1/payments/',
    PROFILE: '/api/v1/users/profile/',
  }
}
```

---

## ✅ SIFAT TALABLARI

1. **TypeScript strict** — `any` ishlatma, barcha typlar aniq bo'lsin
2. **Error handling** — Har bir API call try/catch yoki React Query `onError`
3. **Loading states** — Har bir async operation uchun `Spinner` yoki skeleton
4. **Empty states** — Ma'lumot yo'q bo'lganda chiroyli "bo'sh holat" UI
5. **Responsive** — Mobile (375px) dan Desktop (1440px) gacha
6. **Accessibility** — `aria-label`, keyboard navigation
7. **Form validation** — Zod schema + React Hook Form
8. **Pagination** — Barcha ro'yxatlar uchun
9. **Search & Filter** — Debounce bilan (300ms)
10. **Confirmation** — O'chirish amaliyotlari uchun confirm modal

---

## 🚀 BOSHLASH TARTIBI

Agent quyidagi tartibda ishlashi kerak:

1. `package.json` — kerakli paketlar qo'shish (react-query, zustand, react-hook-form, zod, i18next, axios)
2. `tailwind.config.js` — rang tizimi
3. `types/` — barcha TypeScript interfeyslari
4. `api/axios.ts` — Axios instance va interceptorlar
5. `api/endpoints.ts` — URL konstantalar
6. `store/` — Zustand store'lar
7. `i18n/` — Til fayllari
8. `components/UI.tsx` — Bazaviy UI komponentlar
9. `components/layouts/` — Layout komponentlar
10. `api/hooks/` — React Query hooks
11. `pages/auth/` — Login, Signup
12. `pages/clinic/` — Barcha klinika sahifalari
13. `pages/education/` — Barcha ta'lim sahifalari
14. `pages/shared/` — Umumiy sahifalar
15. `App.tsx` — Router

---

## ⚙️ MUHIT O'ZGARUVCHILARI (`.env`)

```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
VITE_APP_NAME=CRM System
```

---

**MUHIM:** Har bir fayl yaratilgandan so'ng TypeScript xatoliklarini tekshir. Import yo'llari to'g'ri bo'lsin. Komponentlar `export default` bilan eksport qilinsin.