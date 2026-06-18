him # 🎨 INTERACTIVE BUTTON GUIDE & VISUAL PREVIEWS

## LANDING PAGE - Button & Modal Interactions

### MAIN BUTTONS

#### 1️⃣ "Hoziroq Boshlash" Button
```
Location: Hero Section (Right side)
Style: Burgundy Gradient + Shadow
Hover Effect:
  - Shadow: 0 16px 50px rgba(225,29,72,0.3)
  - Transform: translateY(-3px) scale(1.02)
  - Glow: Expanded from 40px to 50px
Click Action: navigate('/login')
```

#### 2️⃣ "Demo Ko'rish" Button
```
Location: Hero Section (Left side)
Style: Dark background + Border
Hover Effect:
  - Border Color: #e11d48 (Primary)
  - Shadow: 0 0 20px rgba(225,29,72,0.3)
  - Transform: translateY(-3px)
Click Action: Open DEMO MODAL
```

#### 3️⃣ "Klinika Batafsil" Button
```
Location: Tracks Section - Clinic Card
Style: Primary Soft Background
Hover Effect:
  - Background: Change to Primary (#e11d48)
  - Color: Change to White
  - Shadow: 0 8px 20px var(--primary-glow)
Click Action: Open CLINIC MODAL (4 features)
  ├─ Bemor Boshqaruvi
  ├─ Moliya Statistikasi
  ├─ Jadval Tizimi
  └─ Xabarnoma
```

#### 4️⃣ "Ta'lim Batafsil" Button
```
Location: Tracks Section - Education Card
Style: Primary Soft Background
Hover Effect:
  - Background: Change to Primary (#e11d48)
  - Color: Change to White
  - Shadow: 0 8px 20px var(--primary-glow)
Click Action: Open EDUCATION MODAL (4 features)
  ├─ Guruhlar & Kurslar
  ├─ O'quvchi Monitoringi
  ├─ Dars Jadvali
  └─ Koeffitsient & Moliya
```

#### 5️⃣ "Ariza Qoldirish" Button
```
Location: CTA Section (Bottom)
Style: Burgundy Gradient + Shadow
Hover Effect:
  - Shadow: 0 12px 30px var(--primary-glow)
  - Transform: translateY(-2px)
Click Action: Open CONTACT MODAL
  ├─ Input: Name field
  ├─ Input: Phone field
  ├─ Button: Cancel
  └─ Button: Send (Yuborish)
```

#### 6️⃣ Navigation Links
```
Location: Navigation Bar (Top center)
Links: Xususiyatlar | Yo'nalishlar | Bog'lanish
Hover Effect:
  - Color: var(--text-2) → var(--primary)
  - Border-bottom: 2px solid var(--primary)
  - Transition: 0.2s ease
```

---

## LANDING PAGE - MODAL DIALOGS

### MODAL 1: Demo Modal
```
┌─────────────────────────────────────────┐
│ DEMO KO'RISH                      [X]   │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────────┐  ┌──────────────┐   │
│  │ 🎬           │  │ 🎬           │   │
│  │ Klinika      │  │ Ta'lim       │   │
│  │ Demosi       │  │ Demosi       │   │
│  │              │  │              ��   │
│  │ Video demo   │  │ Video demo   │   │
│  │ tibbiyot     │  │ o'quv        │   │
│  └──────────────┘  └──────────────┘   │
│                                         │
└─────────────────────────────────────────┘

Features:
- 2 ta hoverable cards
- Each scales up on hover
- Glow shadow on hover
```

### MODAL 2: Clinic Modal
```
┌─────────────────────────────────────────┐
│ KLINIKALARA MAXSUS YECHIM        [X]   │
├─────────────────────────────────────────┤
│                                         │
│  ┌────────────────┐ ┌────────────────┐ │
│  │ 👥 Bemor Bosh │ │ 📊 Moliya Stat │ │
│  │ Bemorlar ka't │ │ Kashnalik revo │ │
│  └────────────────┘ └────────────────┘ │
│  ┌────────────────┐ ┌────────────────┐ │
│  │ 🕐 Jadval      │ │ 💬 Xabarnoma  │ │
│  │ Avtomatik josh │ │ SMS & Telegram │ │
│  └────────────────┘ └────────────────┘ │
│                                         │
└─────────────────────────────────────────┘

Features:
- 4 ta feature cards
- Grid layout (2x2)
- Each with icon + title + description
- Hover scale effect
```

### MODAL 3: Education Modal
```
┌─────────────────────────────────────────┐
│ O'QUV MARKAZLARIGA MAXSUS YECHIM [X]   │
├─────────────────────────────────────────┤
│                                         │
│  ┌────────────────┐ ┌────────────────┐ │
│  │ 📚 Guruhlar    │ │ 👥 O'quvchi   │ │
│  │ Kurslar manage │ │ Natijalar, dav│ │
│  └────────────────┘ └────────────────┘ │
│  ┌────────────────┐ ┌────────────────┐ │
│  │ 🕐 Dars       │ │ 📊 Koeff      │ │
│  │ Jadval tuzish │ │ To'lovlar tahl │ │
│  └────────────────┘ └────────────────┘ │
│                                         │
└─────────────────────────────────────────┘

Features:
- 4 ta feature cards
- Grid layout (2x2)
- Custom styling for education
- Hover effects
```

### MODAL 4: Contact Modal
```
┌─────────────────────────────────────────┐
│ BIZ BILAN BOG'LANISH              [X]   │
├─────────────────────────────────────────┤
│                                         │
│ Ismingiz                                │
│ ┌───────────────────────────────────┐  │
│ │ [Enter name]                      │  │
│ └───────────────────────────────────┘  │
│                                         │
│ Telefon Raqamingiz                      │
│ ┌───────────────────────────────────┐  │
│ │ [+998 90 123 45 67]               │  │
│ └───────────────────────────────────┘  │
│                                         │
├─────────────────────────────────���───────┤
│                  [Bekor] [Yuborish]     ��
└─────────────────────────────────────────┘

Features:
- 2 ta input fields
- Focus glow effects
- Cancel button
- Send button
- Form validation
```

---

## LOGIN PAGE - Button & Modal Interactions

### MAIN BUTTONS

#### 1️⃣ Organization Selector
```
┌────────────────────────────┐
│ [KLINIKA] [TA'LIM]         │
└────────────────────────────┘

Behavior:
- Click KLINIKA:
  - Background: Gradient (burgundy-600 to burgundy-700)
  - Text: White
  - Shadow: Shadow-lg shadow-burgundy-900/40
  - Role options: Admin, Doctor, Patient

- Click TA'LIM:
  - Background: Same gradient
  - Text: White
  - Shadow: Same
  - Role options: Admin, Teacher, Student
```

#### 2️⃣ Role Selector Dropdown
```
┌─────────────────────────────┐
│ Administrator        ▼       │
│ ├─ Shifokor (if clinic)      │
│ ├─ Bemor (if clinic)         │
│ ├─ O'qituvchi (if education) │
│ └─ O'quvchi (if education)   │
└─────────────────────────────┘

Behavior:
- Focus border: var(--primary)
- Focus ring: 4px ring-burgundy-900/20
```

#### 3️⃣ Password Eye Button
```
Location: Right side of password field
Icon: Eye or EyeOff
Toggle on click:
  - Show password: Switch to text input
  - Hide password: Switch to password input
  - Smooth transition
Styling:
  - Color: text-zinc-600
  - Hover: text-zinc-300
```

#### 4️⃣ "TIZIMGA KIRISH" Button
```
Style: Premium gradient + shadow
Button State:
  - Default: Burgundy gradient
  - Hover: Enhanced shadow + slightly raised
  - Loading: Spinner animation (active)
  - Click: handleSubmit() → setAuth() → navigate()

On Click:
1. setLoading(true)
2. Create mock user object
3. Call setAuth() from store
4. Navigate to dashboard
```

#### 5️⃣ "Parolni unutdingizmi?" Link
```
Location: Below password field
Style: text-burgundy-500 hover:text-burgundy-400
Click Action: Open FORGOT PASSWORD MODAL
```

#### 6️⃣ Demo Account Buttons
```
Left Button:
  - Icon: ✓ Activity (green)
  - Title: Doctor View
  - Description: Medical Staff
  - Click: Open DEMO MODAL

Right Button:
  - Icon: 🎓 GraduationCap (blue)
  - Title: Student View
  - Description: Edu Access
  - Click: Open DEMO MODAL
```

#### 7️⃣ "Ro'yxatdan o'tish" Link
```
Location: Bottom
Text: "Hisobingiz yo'qmi? Ro'yxatdan o'tish"
Click Action: Navigate to /signup
Style: text-burgundy-500 hover:underline
```

---

## LOGIN PAGE - MODAL DIALOGS

### MODAL 1: Demo Accounts Modal
```
┌─────────────────────────────────────────┐
│ DEMO HISOBLARDAN FOYDALANING      [X]   │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────────────┐ ┌──────────────┐ │
│  │ ✓ Shifokor      │ │ 🎓 O'quvchi  │ │
│  │ Hisob           │ │ Hisob        │ │
│  │                 │ │              │ │
│  │ Email:          │ │ Email:       │ │
│  │ doctor@c...     │ │ student@e... │ │
│  │ Pass: demo123   │ │ Pass: demo123│ │
│  └──────────────────┘ └──────────────┘ │
│                                         │
└─────────────────────────────────────────┘

Features:
- 2 ta account cards
- Each shows credentials
- Hover effect: Scale up + shadow
- Easily copy credentials
```

### MODAL 2: Forgot Password Modal
```
┌─────────────────────────────────────────┐
│ PAROLNI TIKLASH                  [X]   │
├─────────────────────────────────────────┤
│                                         │
│ Elektron pochtangizni kiriting.         │
│ Parolni tiklash havolasi sizga          │
│ yuboriladi.                             │
│                                         │
│ Elektron pochta                         │
│ ┌───────────────────────────────────┐  │
│ │ [example@mail.com]                │  │
│ └───────────────────────────────────┘  │
│                                         │
├─────────────────────────────────────────┤
│               [Bekor] [Yuborish]        │
└─────────────────────────────────────────┘

Features:
- Email input bilan focus glow
- Border color: var(--primary) on focus
- Shadow: 0 0 15px var(--primary-glow)
- Cancel button
- Send button
- Form validation
```

---

## KEY INTERACTION PATTERNS

### Button Hover Effects
```css
/* Standard Button Hover */
transform: translateY(-2px) to translateY(-3px);
box-shadow: Enhanced (bigger + more glow);
transition: 0.2s to 0.3s ease;

/* Card Hover */
transform: translateY(-8px) rotateX(5deg);
box-shadow: Multiple layers (depth + glow);
transition: 0.4s cubic-bezier(0.23, 1, 0.320, 1);

/* Gradient Button Hover */
transform: translateY(-3px) scale(1.02);
box-shadow: Expanded glow radius;
color: brightness increase;
```

### Focus Effects
```css
/* Input Focus */
border-color: var(--primary);
box-shadow: 0 0 20px var(--primary-glow);
transition: all 0.2s ease;

/* Link Focus */
outline: none;
border-bottom: 2px solid var(--primary);
color: var(--primary);
```

### Click Actions
```
Default Buttons:
  - navigate('/path') - React Router navigation
  - setModal(true) - Open modal dialog
  - handleSubmit() - Form submission
  - Validation before action

Result:
  - Smooth page transitions
  - Modal displays with animation
  - Form processes data
  - User feedback with alerts
```

---

## ANIMATION TIMING

```
Loading Spinner: 1 second
Fade In Animations: 0.6s - 0.8s
Hover Effects: 0.2s - 0.3s
Modal Open: 0.3s (animate-in)
Card Transform: 0.4s (cubic-bezier)
Floating Background: 6s - 8s (continuous)
```

---

## ACCESSIBILITY FEATURES

- [x] Focus effects on all interactive elements
- [x] Color contrast compliant
- [x] Keyboard navigation support
- [x] ARIA labels (where needed)
- [x] Form validation messages
- [x] Touch-friendly button sizes
- [x] Clear visual feedback

---

## PERFORMANCE OPTIMIZATION

- [x] Hardware acceleration: `translateZ(0)`
- [x] CSS animations (vs JS animations)
- [x] Debounced events
- [x] Smooth 60fps transitions
- [x] Optimized shadows
- [x] Efficient re-renders

**Hammasini juda chiroyli va ishlaydigan qilib qildim! 🎉**

