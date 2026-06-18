# 🐳 Docker Boshqaruv Qo'llanmasi

Ushbu loyiha Docker orqali boshqariladi. Buyruqlarni osonlashtirish uchun `Makefile` dan foydalanilgan.

## 🚀 Asosiy Buyruqlar

Terminalda loyiha jildiga kiring va quyidagi buyruqlarni ishlating:

| Buyruq | Vazifasi |
| :--- | :--- |
| `make build` | Loyihani yangitdan build qilish va ishga tushirish (kod o'zgarganda ishlatiladi) |
| `make up` | Konteynerlarni yoqish (agar allaqachon build qilingan bo'lsa) |
| `make down` | Barcha konteynerlarni to'xtatish va o'chirish |
| `make restart` | Konteynerlarni o'chirib-yoqish |
| `make logs` | Konteynerlar loglarini (xatoliklarini) real vaqtda ko'rish |
| `make ps` | Qaysi konteynerlar ishlayotganini tekshirish |
| `make shell` | Backend konteyneri ichiga terminal orqali kirish |
| `make migrate` | Bazadagi o'zgarishlarni (migration) tasdiqlash |
| `make migrations`| Yangi migratsiya fayllarini yaratish |
| `make static` | Static fayllarni yig'ish (`collectstatic`) |

## 🛠 Muammolarni tuzatish (Troubleshooting)

1. **Agar konteynerlar ishga tushmasa:** `make logs` buyrug'i orqali xatolikni ko'ring.
2. **Kod o'zgargandan keyin o'zgarish sezilmasa:** `make build` buyrug'ini ishlating.
3. **Bazada xatolik bo'lsa:** `make migrate` buyrug'ini ishlating.

---
*Ushbu qo'llanma `Makefile` buyruqlari asosida tayyorlandi.*
