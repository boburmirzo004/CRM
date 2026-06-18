import { useState, useEffect } from 'react';
import {
  User, Shield, Bell, Palette, Globe, Smartphone, Camera, Check,
  ArrowRight, ShieldCheck, Mail, Phone, Info, Eye, EyeOff, Lock,
  Languages, Laptop, Monitor, Key, AlertTriangle, AlertCircle
} from 'lucide-react';
import { Button, Input, Card, Badge, Modal, cn } from '../../components/UI';
import { useApp } from '../../hooks/useApp';

const TABS = [
  { id: 'profile', label: 'Profil Ma\'lumotlari', icon: User, desc: 'Ism, familiya va kontaktlar' },
  { id: 'security', label: 'Xavfsizlik', icon: Shield, desc: 'Parol va 2FA sozlamalari' },
  { id: 'notifications', label: 'Xabarnomalar', icon: Bell, desc: 'Bildirishnomalar boshqaruvi' },
  { id: 'appearance', label: 'Mavzu va Ko\'rinish', icon: Palette, desc: 'Ranglar va interfeys turi' },
  { id: 'language', label: 'Til va Hudud', icon: Globe, desc: 'Interfeys tilini tanlash' },
  { id: 'sessions', label: 'Faol Sessiyalar', icon: Smartphone, desc: 'Tizimga kirilgan qurilmalar' },
  { id: 'kyc', label: 'Verifikatsiya (KYC)', icon: ShieldCheck, desc: 'Shaxs va litsenziyani tasdiqlash' },
];

export default function Settings() {
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // States for forms
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [twoFactor, setTwoFactor] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });
  const [accentColor, setAccentColor] = useState('burgundy');
  const [currentLang, setCurrentLang] = useState('uz');

  useEffect(() => {
    localStorage.setItem('theme', selectedTheme);
    document.documentElement.setAttribute('data-theme', selectedTheme);
    if (selectedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [selectedTheme]);

  const [activeSessions, setActiveSessions] = useState([
    { id: 1, device: 'MacBook Air M2', browser: 'Chrome - Toshkent, O\'zbekiston', current: true, date: 'Hozir faol' },
    { id: 2, device: 'iPhone 15 Pro', browser: 'Safari - Toshkent, O\'zbekiston', current: false, date: '2 soat oldin' }
  ]);

  // 2FA Wizard states
  const [show2faModal, setShow2faModal] = useState(false);
  const [twoFactorStep, setTwoFactorStep] = useState(1);
  const [twoFactorPassword, setTwoFactorPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [show2faPassword, setShow2faPassword] = useState(false);

  // Deactivate 2FA states
  const [show2faDisableModal, setShow2faDisableModal] = useState(false);
  const [disable2faPassword, setDisable2faPassword] = useState('');
  const [showDisablePassword, setShowDisablePassword] = useState(false);

  // KYC/Verification States
  const [kycStatus, setKycStatus] = useState('draft'); // 'draft', 'pending', 'approved', 'rejected'
  const [inn, setInn] = useState('');
  const [legalName, setLegalName] = useState('');
  const [licenseNum, setLicenseNum] = useState('');
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [isSubmittingKyc, setIsSubmittingKyc] = useState(false);
  const [rejectionReason] = useState('Klinika STIR (INN) raqami bilan tibbiy litsenziyadagi yuridik STIR mos kelmadi.');

  // OneID states
  const [kycType, setKycType] = useState('legal'); // 'legal' or 'individual'
  const [oneIdVerified, setOneIdVerified] = useState(false);
  const [showOneIdModal, setShowOneIdModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginTab, setLoginTab] = useState<'login' | 'mobile-id' | 'qr'>('login');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginPhone, setLoginPhone] = useState('');

  const [indPinfl, setIndPinfl] = useState('');
  const [indPassport, setIndPassport] = useState('');
  const [indPhone, setIndPhone] = useState('');
  const [isVerifyingOneId, setIsVerifyingOneId] = useState(false);
  const [oneIdUserData, setOneIdUserData] = useState<{
    fullname: string;
    pinfl: string;
    passport: string;
    birthdate: string;
    insurance: string;
  } | null>(null);

  const handleVerifyOneId = () => {
    if (indPinfl.length !== 14) {
      addToast('Xato', 'JShShIR (PINFL) 14 xonali raqam bo\'lishi shart', 'error');
      return;
    }
    if (!indPassport) {
      addToast('Xato', 'Pasport seriyasi va raqamini kiriting', 'error');
      return;
    }
    if (!indPhone || indPhone.length < 9) {
      addToast('Xato', 'Telefon raqamingizni kiriting', 'error');
      return;
    }

    setIsVerifyingOneId(true);
    setTimeout(() => {
      setIsVerifyingOneId(false);
      setShowOneIdModal(false);
      setOneIdVerified(true);
      setOneIdUserData({
        fullname: 'Jasur Karimov',
        pinfl: indPinfl,
        passport: indPassport.toUpperCase(),
        birthdate: '15.09.1993', // Simulated birthdate based on JShShIR extraction
        insurance: 'Tibbiy sug\'urta polis faol (Imtiyozli ro\'yxat)'
      });
      addToast('Muvaffaqiyatli', 'MyGov.uz (OneID) shaxsiy ma\'lumotlaringiz muvaffaqiyatli tasdiqlandi!', 'success');
    }, 2000);
  };

  const handleSubmitKyc = () => {
    if (!legalName || !inn || !licenseNum || !licenseFile || !passportFile) {
      addToast('Xato', 'Iltimos, barcha maydonlarni va hujjatlarni to\'liq yuklang', 'error');
      return;
    }
    if (inn.length !== 9) {
      addToast('Xato', 'STIR / INN raqami 9 xonali bo\'lishi shart', 'error');
      return;
    }

    setIsSubmittingKyc(true);
    setTimeout(() => {
      setIsSubmittingKyc(false);
      setKycStatus('pending');
      addToast('Muvaffaqiyatli', 'Hujjatlaringiz tasdiqlash uchun SuperAdmin paneliga yuborildi!', 'success');
    }, 1500);
  };

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast('Muvaffaqiyatli', 'Barcha o\'zgarishlar saqlandi', 'success');
    }, 1000);
  };

  const terminateSession = (id: number) => {
    setActiveSessions(prev => prev.filter(s => s.id !== id));
    addToast('Muvaffaqiyatli', 'Sessiya muvaffaqiyatli tugatildi', 'success');
  };

  const handle2faToggle = () => {
    if (!twoFactor) {
      setTwoFactorStep(1);
      setTwoFactorPassword('');
      setTwoFactorCode('');
      setShow2faModal(true);
    } else {
      setDisable2faPassword('');
      setShow2faDisableModal(true);
    }
  };

  const confirm2faPassword = () => {
    if (!twoFactorPassword) {
      addToast('Xato', 'Iltimos, parolingizni kiriting', 'error');
      return;
    }
    if (twoFactorPassword.length < 4) {
      addToast('Xato', 'Parol noto\'g\'ri kiritildi', 'error');
      return;
    }
    setTwoFactorStep(2);
  };

  const activate2fa = () => {
    if (!twoFactorCode || twoFactorCode.length !== 6) {
      addToast('Xato', 'Tasdiqlash kodi 6 ta raqamdan iborat bo\'lishi kerak', 'error');
      return;
    }
    setTwoFactor(true);
    setShow2faModal(false);
    addToast('Muvaffaqiyatli', 'Ikki bosqichli autentifikatsiya faollashtirildi!', 'success');
  };

  const deactivate2fa = () => {
    if (!disable2faPassword) {
      addToast('Xato', 'Iltimos, parolingizni kiriting', 'error');
      return;
    }
    setTwoFactor(false);
    setShow2faDisableModal(false);
    addToast('Muvaffaqiyatli', 'Ikki bosqichli autentifikatsiya o\'chirildi', 'success');
  };

  return (
    <>
      <div className="page-container space-y-10 animate-in fade-in duration-700">
      {/* Settings Header */}
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-[2rem] bg-[var(--color-primary-bg)] border border-[var(--border-input)] flex items-center justify-center text-[var(--color-primary)] shadow-sm">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter text-[var(--text-primary)] mb-1.5">Tizim Sozlamalari</h1>
            <p className="text-[var(--text-secondary)] font-bold text-sm uppercase tracking-widest mt-0.5">Hisobingizni to'liq nazorat qiling</p>
          </div>
        </div>
        <Button variant="premium" className="gap-3 px-10 h-16 rounded-2xl shadow-xl shadow-[var(--color-primary-bg)]/20" isLoading={loading} onClick={handleSave}>
          <Check size={20} />
          <span>O'zgarishlarni saqlash</span>
        </Button>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Navigation Sidebar */}
        <div className="xl:col-span-4 space-y-3">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-5 px-6 py-4.5 rounded-2xl text-left transition-all duration-500 group relative overflow-hidden border cursor-pointer",
                activeTab === tab.id
                  ? "bg-[var(--color-primary-bg)] border-[var(--border-input-f)]/40 text-[var(--text-primary)] shadow-md"
                  : "bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)]"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                activeTab === tab.id ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary-bg)]/40" : "bg-[var(--bg-input)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
              )}>
                <tab.icon size={22} />
              </div>
              <div className="flex-1">
                <div className="font-black text-sm tracking-tight mb-0.5">{tab.label}</div>
                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">{tab.desc}</div>
              </div>
              {activeTab === tab.id && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-[var(--color-primary)] rounded-l-full shadow-[0_0_15px_var(--color-primary)]" />}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="xl:col-span-8">
          <Card className="p-10 lg:p-14">
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="space-y-12 animate-in fade-in duration-500">
                <div className="flex flex-col sm:flex-row items-center gap-10 pb-12 border-b border-[var(--border-divider)]">
                  <div className="relative group">
                    <div className="w-40 h-40 rounded-[3rem] bg-[var(--bg-input)] border-2 border-[var(--border-input)] flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:border-[var(--border-input-f)]/50 shadow-md">
                      <div className="text-5xl font-black text-[var(--text-secondary)] group-hover:text-[var(--color-primary)] transition-colors">JK</div>
                    </div>
                    <button className="absolute -bottom-2 -right-2 w-12 h-12 bg-[var(--color-primary)] text-white rounded-2xl flex items-center justify-center shadow-lg hover:opacity-95 transition-all hover:scale-110 active:scale-95 group-hover:animate-bounce cursor-pointer">
                      <Camera size={20} />
                    </button>
                  </div>
                  <div className="text-center sm:text-left space-y-3">
                    <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">Profil Ma'lumotlari</h2>
                    <p className="text-[var(--text-secondary)] text-sm font-medium max-w-md">Shaxsiy ma'lumotlaringizni boshqaring va boshqalarga o'zingiz haqingizda ko'proq ma'lumot bering.</p>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                      <Badge variant="success">Online Holatda</Badge>
                      <Badge variant="primary">Administrator</Badge>
                      <Badge variant="info">Verified Account</Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <Input label="Ism" placeholder="Jasur" icon={<User size={18} />} className="h-14" />
                  <Input label="Familiya" placeholder="Karimov" icon={<User size={18} />} className="h-14" />
                  <div className="md:col-span-2">
                    <Input label="Email Manzil" type="email" placeholder="jasur.karimov@mediclub.uz" icon={<Mail size={18} />} className="h-14" />
                  </div>
                  <Input label="Telefon" type="tel" placeholder="+998 90 123 4567" icon={<Phone size={18} />} className="h-14" />
                  <Input label="Lavozim" placeholder="Bosh administrator" as="select" icon={<Shield size={18} />} className="h-14">
                    <option>Bosh administrator</option>
                    <option>Menejer</option>
                    <option>Operator</option>
                    <option>Doktor</option>
                  </Input>
                  <div className="md:col-span-2">
                    <Input label="Qisqacha Biografiya" as="textarea" rows={5} placeholder="O'zingiz haqida qisqacha ma'lumot..." />
                  </div>
                </div>

                <div className="mt-12 pt-10 flex flex-col sm:flex-row gap-4 justify-between items-center border-t border-[var(--border-divider)]">
                  <div className="flex items-center gap-2 text-[var(--text-muted)] text-[10px] font-black uppercase tracking-widest">
                    <Info size={12} />
                    <span>Oxirgi marta yangilangan: 2 soat oldin</span>
                  </div>
                  <Button variant="premium" className="w-full sm:w-auto px-12 h-14 rounded-2xl gap-3 font-black" isLoading={loading} onClick={handleSave}>
                    <span>MA'LUMOTLARNI YANGILASH</span> <ArrowRight size={18} />
                  </Button>
                </div>
              </div>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <div className="space-y-12 animate-in fade-in duration-500">
                <div>
                  <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight mb-2">Xavfsizlik Sozlamalari</h2>
                  <p className="text-[var(--text-secondary)] text-sm font-medium">Parolingizni yangilang va hisobingiz xavfsizligini ta'minlang.</p>
                </div>

                <div className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="md:col-span-2">
                      <Input
                        label="Joriy Parol"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        icon={<Lock size={18} />}
                        className="h-14"
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mr-1"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        }
                      />
                    </div>
                    <Input
                      label="Yangi Parol"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="••••••••"
                      icon={<Lock size={18} />}
                      className="h-14"
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mr-1"
                        >
                          {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      }
                    />
                    <Input
                      label="Yangi Parolni Tasdiqlang"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      icon={<Lock size={18} />}
                      className="h-14"
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mr-1"
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      }
                    />
                  </div>

                  <div className="divider h-px bg-[var(--border-divider)] my-10" />

                  {/* 2FA Section */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-8 rounded-3xl bg-[var(--bg-input)] border border-[var(--border-input)] gap-6">
                    <div className="space-y-1.5">
                      <div className="font-black text-sm tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                        Ikki Bosqichli Autentifikatsiya (2FA)
                        <Badge variant="success">Tavsiya etiladi</Badge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] max-w-md leading-relaxed">Tizimga kirishda mobil ilova orqali bir martalik kod talab qilinadi.</p>
                    </div>
                    <button
                      onClick={handle2faToggle}
                      className={cn(
                        "w-14 h-8 rounded-full transition-all duration-300 relative border cursor-pointer shrink-0",
                        twoFactor ? "bg-emerald-500 border-emerald-400" : "bg-[var(--bg-input)] border-[var(--border-input)]"
                      )}
                    >
                      <div className={cn(
                        "w-6 h-6 rounded-full bg-white absolute top-0.5 transition-all duration-300 shadow",
                        twoFactor ? "left-7" : "left-0.5"
                      )} />
                    </button>
                  </div>
                </div>

                <div className="mt-12 pt-10 flex justify-end border-t border-[var(--border-divider)]">
                  <Button variant="premium" className="px-12 h-14 rounded-2xl gap-3 font-black shadow-lg" isLoading={loading} onClick={handleSave}>
                    <span>PAROLNI YANGILASH</span> <ArrowRight size={18} />
                  </Button>
                </div>
              </div>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeTab === 'notifications' && (
              <div className="space-y-12 animate-in fade-in duration-500">
                <div>
                  <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight mb-2">Xabarnomalar Boshqaruvi</h2>
                  <p className="text-[var(--text-secondary)] text-sm font-medium">Qaysi kanallar orqali bildirishnomalar olishni xohlayotganingizni belgilang.</p>
                </div>

                <div className="space-y-8">
                  {[
                    { state: emailAlerts, setState: setEmailAlerts, title: 'Email Xabarnomalar', desc: 'Hisob-fakturalar va tizim yangiliklari bo\'yicha email xatlari.' },
                    { state: smsAlerts, setState: setSmsAlerts, title: 'SMS Xabarnomalar', desc: 'Muhim hisob holatlari va faolliklar haqida tezkor SMS xabarlar.' },
                    { state: pushAlerts, setState: setPushAlerts, title: 'Brauzer Push-Xabarnomalari', desc: 'Yangiliklar va chat xabarlari bo\'yicha brauzer xabarnomalari.' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-input-f)]/30 transition-all gap-6 shadow-sm">
                      <div className="space-y-1.5">
                        <div className="font-black text-sm tracking-tight text-[var(--text-primary)]">{item.title}</div>
                        <p className="text-xs text-[var(--text-secondary)] max-w-md leading-relaxed">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => {
                          item.setState(!item.state);
                          addToast('Yangilandi', `${item.title} holati o'zgartirildi`, 'success');
                        }}
                        className={cn(
                          "w-14 h-8 rounded-full transition-all duration-300 relative border cursor-pointer shrink-0",
                          item.state ? "bg-[var(--color-primary)] border-[var(--color-primary)]" : "bg-[var(--bg-input)] border-[var(--border-input)]"
                        )}
                      >
                        <div className={cn(
                          "w-6 h-6 rounded-full bg-white absolute top-0.5 transition-all duration-300 shadow",
                          item.state ? "left-7" : "left-0.5"
                        )} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-12 pt-10 flex justify-end border-t border-[var(--border-divider)]">
                  <Button variant="premium" className="px-12 h-14 rounded-2xl gap-3 font-black" isLoading={loading} onClick={handleSave}>
                    <span>SOZLAMALARNI SAQLASH</span> <ArrowRight size={18} />
                  </Button>
                </div>
              </div>
            )}

            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <div className="space-y-12 animate-in fade-in duration-500">
                <div>
                  <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight mb-2">Mavzu va Ko'rinish</h2>
                  <p className="text-[var(--text-secondary)] text-sm font-medium">Interfeys uslubi va ranglarini xohishingizga qarab sozlang.</p>
                </div>

                <div className="space-y-10">
                  {/* Theme Selector */}
                  <div className="space-y-4">
                    <label className="text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest">Interfeys Mavzusi</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { id: 'dark', label: 'To\'q Mavzu (Dark)', desc: 'Ko\'zlar uchun qulay va premium ko\'rinish', icon: Laptop },
                        { id: 'light', label: 'Yorqin Mavzu (Light)', desc: 'Klassik va yuqori kontrastli ko\'rinish', icon: Monitor }
                      ].map(t => (
                        <div
                          key={t.id}
                          onClick={() => {
                            setSelectedTheme(t.id);
                            addToast('Mavzu Tanlandi', `${t.label} faollashtirildi`, 'info');
                          }}
                          className={cn(
                            "p-8 rounded-3xl border cursor-pointer transition-all duration-500 flex flex-col gap-4 hover:scale-[1.01] hover:bg-[var(--bg-input)]",
                            selectedTheme === t.id
                              ? "bg-[var(--color-primary-bg)] border-[var(--color-primary)] text-[var(--text-primary)] shadow-md"
                              : "bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-secondary)] hover:border-[var(--border-input)]"
                          )}
                        >
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center",
                            selectedTheme === t.id ? "bg-[var(--color-primary)] text-white" : "bg-[var(--bg-input)] text-[var(--text-secondary)]"
                          )}>
                            <t.icon size={20} />
                          </div>
                          <div>
                            <div className="font-black text-sm tracking-tight text-[var(--text-primary)] mb-0.5">{t.label}</div>
                            <div className="text-[10px] text-[var(--text-muted)] font-medium leading-relaxed">{t.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Accent Color Selector */}
                  <div className="space-y-4 pt-4">
                    <label className="text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest">Urg'u Rangi (Accent Color)</label>
                    <div className="flex gap-6">
                      {[
                        { id: 'burgundy', color: 'bg-rose-600 shadow-rose-950/50', label: 'Burgundy' },
                        { id: 'emerald', color: 'bg-emerald-500 shadow-emerald-950/50', label: 'Emerald' },
                        { id: 'blue', color: 'bg-sky-500 shadow-sky-950/50', label: 'Blue' },
                        { id: 'amber', color: 'bg-amber-500 shadow-amber-950/50', label: 'Amber' }
                      ].map(c => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setAccentColor(c.id);
                            addToast('Urg\'u Rangi', `${c.label} rangi tanlandi`, 'info');
                          }}
                          className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer",
                            c.color,
                            accentColor === c.id ? "ring-4 ring-white/20 scale-105" : "opacity-60"
                          )}
                        >
                          {accentColor === c.id && <Check size={18} className="text-white font-bold" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-12 pt-10 flex flex-col sm:flex-row gap-4 justify-end border-t border-[var(--border-divider)]">
                  <Button variant="premium" className="w-full sm:w-auto px-12 h-14 rounded-2xl gap-3 font-black" isLoading={loading} onClick={handleSave}>
                    <span>MAVZUNI SAQLASH</span> <ArrowRight size={18} />
                  </Button>
                </div>
              </div>
            )}

            {/* LANGUAGE & REGION TAB */}
            {activeTab === 'language' && (
              <div className="space-y-12 animate-in fade-in duration-500">
                <div>
                  <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight mb-2">Til va Hududiy Sozlamalar</h2>
                  <p className="text-[var(--text-secondary)] text-sm font-medium">Tizim tili, vaqt mintaqasi va raqamlar formatini tanlang.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <Input
                    label="Tizim Tili (Language)"
                    as="select"
                    value={currentLang}
                    onChange={(e) => {
                      setCurrentLang(e.target.value);
                      addToast('Til o\'zgartirildi', `Tizim tili ${e.target.value.toUpperCase()} ga almashtirildi`, 'info');
                    }}
                    icon={<Languages size={18} />}
                    className="h-14"
                  >
                    <option value="uz">O'zbek tili (UZ)</option>
                    <option value="ru">Русский jezik (RU)</option>
                    <option value="en">English (EN)</option>
                  </Input>

                  <Input label="Vaqt Mintaqasi (Timezone)" as="select" icon={<Globe size={18} />} className="h-14">
                    <option>Asia/Tashkent (GMT+05:00)</option>
                    <option>Asia/Samarkand (GMT+05:00)</option>
                    <option>Europe/Moscow (GMT+03:00)</option>
                    <option>UTC (GMT+00:00)</option>
                  </Input>
                </div>

                <div className="mt-12 pt-10 flex justify-end border-t border-[var(--border-divider)]">
                  <Button variant="premium" className="px-12 h-14 rounded-2xl gap-3 font-black" isLoading={loading} onClick={handleSave}>
                    <span>SOZLAMALARNI SAQLASH</span> <ArrowRight size={18} />
                  </Button>
                </div>
              </div>
            )}

            {/* ACTIVE SESSIONS TAB */}
            {activeTab === 'sessions' && (
              <div className="space-y-12 animate-in fade-in duration-500">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div>
                    <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight mb-2">Faol Sessiyalar</h2>
                    <p className="text-[var(--text-secondary)] text-sm font-medium">Tizimga kirgan barcha faol qurilmalar va sessiyalar ro'yxati.</p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    className="rounded-xl font-bold py-3.5"
                    onClick={() => {
                      setActiveSessions(prev => prev.filter(s => s.current));
                      addToast('Muvaffaqiyatli', 'Barcha boshqa sessiyalar tugatildi', 'success');
                    }}
                  >
                    Boshqa barchasidan chiqish
                  </Button>
                </div>

                <div className="space-y-6">
                  {activeSessions.map((s) => (
                    <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-8 rounded-3xl bg-[var(--bg-input)] border border-[var(--border-input)] hover:border-[var(--border-input-f)]/30 transition-all gap-6">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                          s.current ? "bg-emerald-500/10 text-emerald-500" : "bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-input)]"
                        )}>
                          <Smartphone size={22} />
                        </div>
                        <div>
                          <div className="font-black text-sm tracking-tight text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                            {s.device}
                            {s.current && <Badge variant="success">Hozirgi faol qurilma</Badge>}
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] font-bold uppercase tracking-widest mt-0.5">{s.browser}</p>
                        </div>
                      </div>
                      <div className="text-right flex items-center justify-between sm:justify-end gap-6 shrink-0 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0 border-[var(--border-divider)]">
                        <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest">{s.date}</span>
                        {!s.current && (
                          <button
                            onClick={() => terminateSession(s.id)}
                            className="text-xs font-black text-red-500 hover:text-red-400 uppercase tracking-wider transition-colors active:scale-95 cursor-pointer"
                          >
                            Tugatish
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {activeSessions.length === 1 && (
                    <p className="text-center text-[var(--text-secondary)] text-xs font-black uppercase tracking-wider py-8">
                      Boshqa faol qurilmalar aniqlanmadi.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* KYC VERIFICATION TAB */}
            {activeTab === 'kyc' && (
              <div className="space-y-12 animate-in fade-in duration-500">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[var(--border-divider)]">
                  <div>
                    <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight mb-2">Shaxs va Yuridik Maqomni Tasdiqlash</h2>
                    <p className="text-[var(--text-secondary)] text-sm font-medium">To'lovlar va yuridik funksiyalardan to'liq foydalanish uchun klinika yoki shaxsiy ma'lumotlarni yuklang.</p>
                  </div>
                  <div>
                    {kycType === 'legal' ? (
                      <>
                        {kycStatus === 'draft' && <Badge variant="info">Topshirilmagan</Badge>}
                        {kycStatus === 'pending' && <Badge variant="warning">Ko'rib chiqilmoqda</Badge>}
                        {kycStatus === 'approved' && <Badge variant="success">Tasdiqlangan</Badge>}
                        {kycStatus === 'rejected' && <Badge variant="danger">Rad etilgan</Badge>}
                      </>
                    ) : (
                      <>
                        {oneIdVerified ? <Badge variant="success">Tasdiqlangan (OneID)</Badge> : <Badge variant="info">Tasdiqlanmagan</Badge>}
                      </>
                    )}
                  </div>
                </div>

                {/* Sub-tab switcher inside KYC page */}
                <div className="flex gap-4 p-1.5 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-input)] max-w-md">
                  <button
                    onClick={() => setKycType('legal')}
                    className={cn(
                      "flex-1 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer",
                      kycType === 'legal' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    Yuridik Shaxs (Klinika)
                  </button>
                  <button
                    onClick={() => setKycType('individual')}
                    className={cn(
                      "flex-1 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer",
                      kycType === 'individual' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    Jismoniy Shaxs (OneID / MyGov)
                  </button>
                </div>

                {/* LEGAL KYC VIEW */}
                {kycType === 'legal' && (
                  <div className="space-y-12">
                    {kycStatus === 'approved' && (
                      <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)' }} className="p-8 rounded-3xl flex items-start gap-5 text-emerald-500">
                        <ShieldCheck size={28} className="shrink-0 mt-0.5" />
                        <div className="space-y-1.5">
                          <h4 className="text-sm font-black uppercase tracking-wider">Tabriklaymiz! Klinikangiz Tasdiqlandi</h4>
                          <p className="text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">Klinikangiz yuridik jihatdan to'liq verifikatsiyadan o'tdi. Endi barcha onlayn to'lovlar, Payme/Click merchantlari va bemorlarni ro'yxatga olish cheklovsiz faol.</p>
                        </div>
                      </div>
                    )}

                    {kycStatus === 'rejected' && (
                      <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }} className="p-8 rounded-3xl flex items-start gap-5 text-red-500">
                        <AlertTriangle size={28} className="shrink-0 mt-0.5" />
                        <div className="space-y-1.5">
                          <h4 className="text-sm font-black uppercase tracking-wider">Hujjatlar Rad Etildi</h4>
                          <p className="text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">
                            Yuklangan hujjatlar administrator tomonidan rad etildi. Iltimos, ma'lumotlarni tekshirib qaytadan yuklang.
                          </p>
                          {rejectionReason && (
                            <p className="text-xs font-black text-red-500 uppercase tracking-wide mt-2">
                              Sabab: "{rejectionReason}"
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {kycStatus === 'pending' && (
                      <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)' }} className="p-8 rounded-3xl flex items-start gap-5 text-amber-500">
                        <Info size={28} className="shrink-0 mt-0.5" />
                        <div className="space-y-1.5">
                          <h4 className="text-sm font-black uppercase tracking-wider">Hujjatlar ko'rib chiqilmoqda</h4>
                          <p className="text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">Sizning yuridik ma'lumotlaringiz yuklandi va SuperAdmin tomonidan 24 soat ichida ko'rib chiqiladi. Tasdiqlangandan so'ng onlayn tranzaksiyalar yoqiladi.</p>
                        </div>
                      </div>
                    )}

                    {(kycStatus === 'draft' || kycStatus === 'rejected') && (
                      <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Input
                            label="Yuridik Tashkilot Nomi"
                            placeholder="Masalan, 'MEDICLUB MCHJ'"
                            value={legalName}
                            onChange={(e) => setLegalName(e.target.value)}
                            icon={<User size={18} />}
                            className="h-14"
                          />
                          <Input
                            label="STIR / INN (9 xonali)"
                            placeholder="123456789"
                            maxLength={9}
                            value={inn}
                            onChange={(e) => setInn(e.target.value.replace(/\D/g, ''))}
                            icon={<Info size={18} />}
                            className="h-14"
                          />
                          <div className="md:col-span-2">
                            <Input
                              label="Tibbiy Litsenziya Raqami"
                              placeholder="L-09283-UZ"
                              value={licenseNum}
                              onChange={(e) => setLicenseNum(e.target.value)}
                              icon={<ShieldCheck size={18} />}
                              className="h-14"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-[var(--text-secondary)] uppercase tracking-[0.1em] ml-1">Litsenziya Hujjati (PDF/Image)</label>
                            <div style={{ border: '1.5px dashed var(--border-input)', background: 'var(--bg-input)' }} className="rounded-2xl p-6 flex flex-col items-center justify-center text-center relative group hover:border-[var(--color-primary)] transition-all cursor-pointer">
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                onChange={(e) => setLicenseFile(e.target.files ? e.target.files[0] : null)}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                              />
                              <div className="w-12 h-12 rounded-xl bg-[var(--bg-card)] flex items-center justify-center text-[var(--text-secondary)] mb-3">
                                <Smartphone size={20} />
                              </div>
                              <span className="text-xs font-black text-[var(--text-primary)]">{licenseFile ? licenseFile.name : 'Faylni tanlang yoki sudrab keling'}</span>
                              <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider mt-1">PDF, JPG yoki PNG (Maksimal 10MB)</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-[var(--text-secondary)] uppercase tracking-[0.1em] ml-1">Direktor Pasport Nusxasi (Passport Copy)</label>
                            <div style={{ border: '1.5px dashed var(--border-input)', background: 'var(--bg-input)' }} className="rounded-2xl p-6 flex flex-col items-center justify-center text-center relative group hover:border-[var(--color-primary)] transition-all cursor-pointer">
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                onChange={(e) => setPassportFile(e.target.files ? e.target.files[0] : null)}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                              />
                              <div className="w-12 h-12 rounded-xl bg-[var(--bg-card)] flex items-center justify-center text-[var(--text-secondary)] mb-3">
                                <User size={20} />
                              </div>
                              <span className="text-xs font-black text-[var(--text-primary)]">{passportFile ? passportFile.name : 'Faylni tanlang yoki sudrab keling'}</span>
                              <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider mt-1">PDF, JPG yoki PNG (Maksimal 10MB)</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end pt-6 border-t border-[var(--border-divider)]">
                          <Button
                            variant="premium"
                            className="px-12 h-14 rounded-2xl gap-3 font-black"
                            isLoading={isSubmittingKyc}
                            onClick={handleSubmitKyc}
                          >
                            <span>HUJJATLARNI TOPSHIRISH</span> <ArrowRight size={18} />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* INDIVIDUAL KYC (ONEID) VIEW */}
                {kycType === 'individual' && (
                  <div className="space-y-12 animate-in fade-in duration-500">
                    {!oneIdVerified ? (
                      <div style={{ background: 'linear-gradient(135deg, #00529B 0%, #0076C0 100%)' }} className="p-10 rounded-[2rem] text-white space-y-6 relative overflow-hidden shadow-2xl">
                        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-60 h-60 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                        <div className="flex flex-col md:flex-row items-start justify-between gap-6 relative z-10">
                          <div className="space-y-3">
                            <Badge variant="primary" className="!bg-white/10 !text-white border-white/20 px-3 py-1 font-bold">RASMIY INTEGRATSIYA</Badge>
                            <h3 className="text-2xl font-black tracking-tight text-white">OneID - Yagona Identifikatsiya Tizimi</h3>
                            <p className="text-white/80 text-xs font-medium max-w-xl leading-relaxed">
                              MyGov.uz Yagona interaktiv davlat xizmatlari portali orqali shaxsingizni tasdiqlang. Bu sizga shaxsiy tibbiy kasallik tarixingizni olish, davlat tibbiy sug'urtasidan foydalanish va shifokorlar retseptlarini rasmiylashtirish imkonini beradi.
                            </p>
                          </div>
                          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-white shrink-0 shadow-inner">
                            <Key size={32} />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-4 items-center pt-4 relative z-10">
                          <Button
                            variant="glass"
                            className="px-8 h-14 rounded-2xl font-black gap-3 text-white border-white/20 hover:bg-white/10 active:scale-95"
                            onClick={() => {
                              console.log('OneID verification form opened!');
                              setAuthMode('login');
                              setLoginTab('login');
                              setLoginUsername('');
                              setLoginPassword('');
                              setLoginPhone('');
                              setIndPinfl('');
                              setIndPassport('');
                              setIndPhone('');
                              setShowOneIdModal(true);
                            }}
                          >
                            <ShieldCheck size={20} />
                            <span>OneID orqali tasdiqlash</span>
                          </Button>
                          <span className="text-[10px] text-white/60 font-bold uppercase tracking-wider">Tasdiqlash muddati: ~10 soniya</span>
                        </div>
                      </div>
                    ) : (
                      <div style={{ border: '1.5px solid rgba(16, 185, 129, 0.2)', backgroundColor: 'var(--bg-card)' }} className="p-8 sm:p-10 rounded-[2rem] space-y-8 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[var(--border-divider)]">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                              <ShieldCheck size={28} />
                            </div>
                            <div>
                              <h4 className="text-base font-black text-[var(--text-primary)] tracking-tight">Shaxsingiz Tasdiqlandi (MyGov.uz)</h4>
                              <p className="text-[var(--text-secondary)] text-xs font-semibold mt-0.5">Yagona identifikatsiya tizimi orqali olingan rasmiy ma'lumotlar:</p>
                            </div>
                          </div>
                          <Badge variant="success">ONEID VERIFIED</Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-1">
                            <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-wider">Foydalanuvchi F.I.O (Fullname)</div>
                            <div className="text-sm font-black text-[var(--text-primary)]">{oneIdUserData?.fullname}</div>
                          </div>
                          <div className="space-y-1">
                            <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-wider">JShShIR (PINFL - 14 xonali)</div>
                            <div className="text-sm font-mono font-bold text-[var(--text-primary)] tracking-wider">{oneIdUserData?.pinfl}</div>
                          </div>
                          <div className="space-y-1">
                            <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-wider">Pasport Seriyasi va Raqami</div>
                            <div className="text-sm font-mono font-bold text-[var(--text-primary)] tracking-wider">{oneIdUserData?.passport}</div>
                          </div>
                          <div className="space-y-1">
                            <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-wider">Tug'ilgan Sana (Birthdate)</div>
                            <div className="text-sm font-black text-[var(--text-primary)]">{oneIdUserData?.birthdate}</div>
                          </div>
                          <div className="md:col-span-2 space-y-1 pt-2 border-t border-[var(--border-divider)]">
                            <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-wider">Tibbiy Sug'urta Polis Holati</div>
                            <div className="text-xs font-black text-emerald-500 flex items-center gap-1.5 mt-1">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                              {oneIdUserData?.insurance}
                            </div>
                          </div>
                        </div>

                        <div className="pt-6 border-t border-[var(--border-divider)] flex justify-end">
                          <Button
                            variant="secondary"
                            className="rounded-xl font-bold px-6 py-3"
                            onClick={() => {
                              setOneIdVerified(false);
                              setOneIdUserData(null);
                              addToast('Muvaffaqiyatli', 'OneID verifikatsiyasi o\'chirildi', 'info');
                            }}
                          >
                            Verifikatsiyani bekor qilish
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>

    {/* 2FA SETUP MODAL */}
      <Modal
        open={show2faModal}
        onClose={() => setShow2faModal(false)}
        title="Ikki Bosqichli Autentifikatsiya (2FA)ni Sozlash"
        size="md"
      >
        <div className="space-y-8 animate-in fade-in duration-500">
          {twoFactorStep === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-5 rounded-2xl bg-[var(--color-primary-bg)] border border-[var(--border-input)] text-[var(--color-primary)]">
                <Shield size={24} className="shrink-0" />
                <p className="text-xs font-bold uppercase tracking-wide leading-relaxed">Hisob xavfsizligini ta'minlash uchun, davom etishdan avval amaldagi parolingizni kiritib shaxsingizni tasdiqlang.</p>
              </div>

              <div className="relative">
                <Input
                  label="Joriy parolingiz"
                  type={show2faPassword ? "text" : "password"}
                  value={twoFactorPassword}
                  onChange={(e) => setTwoFactorPassword(e.target.value)}
                  placeholder="Amaldagi parolingizni kiriting..."
                  icon={<Lock size={18} />}
                  className="h-14"
                />
                <button
                  onClick={() => setShow2faPassword(!show2faPassword)}
                  className="absolute right-5 bottom-[18px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors z-20 cursor-pointer"
                >
                  {show2faPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-[var(--border-divider)]">
                <Button variant="secondary" onClick={() => setShow2faModal(false)}>Bekor qilish</Button>
                <Button variant="premium" className="px-8 font-black gap-2" onClick={confirm2faPassword}>
                  <span>Davom etish</span> <ArrowRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {twoFactorStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex gap-1.5 items-center">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold text-xs">1</div>
                  <span className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Ilovada QR-kodni skanerlang</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pl-6">Google Authenticator yoki Microsoft Authenticator ilovangizni oching, "+" tugmasini bosing va quyidagi QR-kodni skanerlang:</p>

                <div className="flex flex-col items-center justify-center p-6 bg-white rounded-3xl w-44 h-44 mx-auto border border-[var(--border-input)] shadow-md">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-zinc-950">
                    <rect width="100" height="100" fill="white" />
                    <rect x="10" y="10" width="20" height="20" fill="currentColor" />
                    <rect x="15" y="15" width="10" height="10" fill="white" />
                    <rect x="70" y="10" width="20" height="20" fill="currentColor" />
                    <rect x="75" y="15" width="10" height="10" fill="white" />
                    <rect x="10" y="70" width="20" height="20" fill="currentColor" />
                    <rect x="15" y="75" width="10" height="10" fill="white" />
                    <path d="M 40 10 h 10 v 10 h -10 z M 55 10 h 5 v 5 h -5 z M 40 25 h 5 v 15 h -5 z M 55 25 h 10 v 5 h -10 z M 40 45 h 15 v 5 h -15 z M 70 40 h 10 v 10 h -10 z M 75 55 h 15 v 15 h -15 z M 10 40 h 15 v 10 h -15 z M 30 50 h 10 v 15 h -10 z M 45 60 h 20 v 10 h -20 z M 10 60 h 5 v 5 h -5 z" fill="currentColor" />
                  </svg>
                </div>

                <div className="text-center">
                  <div className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1.5">Yoki maxfiy kalitni qo'lda kiriting:</div>
                  <Badge variant="primary" className="!bg-[var(--bg-input)] !text-[var(--text-primary)] border-[var(--border-input)] px-4 py-2 select-all font-mono tracking-widest text-xs">JBSW Y3DP EHPK 3PXP</Badge>
                </div>
              </div>

              <div className="divider h-px bg-[var(--border-divider)]" />

              <div className="space-y-4">
                <div className="flex gap-1.5 items-center">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold text-xs">2</div>
                  <span className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Tasdiqlash kodini kiriting</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pl-6">Ilovada hosil bo'lgan 6 xonali bir martalik kodni quyiga kiriting:</p>

                <div className="max-w-xs mx-auto">
                  <Input
                    type="text"
                    maxLength={6}
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="h-14 text-center text-xl font-bold tracking-[0.4em] pr-5"
                    icon={<Key size={18} />}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-[var(--border-divider)]">
                <Button variant="secondary" onClick={() => setTwoFactorStep(1)}>Orqaga</Button>
                <Button variant="premium" className="px-10 font-black" onClick={activate2fa}>
                  Faollashtirish
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* 2FA DISABLE MODAL */}
      <Modal
        open={show2faDisableModal}
        onClose={() => setShow2faDisableModal(false)}
        title="2FA ni O'chirishni Tasdiqlang"
        size="sm"
      >
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500">
            <AlertTriangle size={24} className="shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-black uppercase tracking-wider mb-1">Diqqat! Xavf mavjud!</div>
              <p className="text-[10px] font-bold uppercase tracking-wide leading-relaxed">Ikki bosqichli autentifikatsiyani o'chirish hisobingiz xavfsizligini sezilarli darajada kamaytiradi. Buni tasdiqlash uchun parolingizni kiriting:</p>
            </div>
          </div>

          <div className="relative">
            <Input
              label="Parolingizni kiriting"
              type={showDisablePassword ? "text" : "password"}
              value={disable2faPassword}
              onChange={(e) => setDisable2faPassword(e.target.value)}
              placeholder="Sizning joriy parolingiz..."
              icon={<Lock size={18} />}
              className="h-14"
            />
            <button
              onClick={() => setShowDisablePassword(!showDisablePassword)}
              className="absolute right-5 bottom-[18px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors z-20 cursor-pointer"
            >
              {showDisablePassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-[var(--border-divider)]">
            <Button variant="secondary" onClick={() => setShow2faDisableModal(false)}>Bekor qilish</Button>
            <Button variant="danger" className="px-8 font-black py-3.5" onClick={deactivate2fa}>
              O'chirishni tasdiqlayman
            </Button>
          </div>
        </div>
      </Modal>

      {/* ONEID SECURE PORTAL MODAL */}
      <Modal
        open={showOneIdModal}
        onClose={() => setShowOneIdModal(false)}
        title={authMode === 'login' ? "Tizimga kirish" : "Ro'yxatdan o'tish"}
        size="md"
      >
        {authMode === 'register' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', color: 'var(--text-1)', paddingBottom: '8px' }}>
          {/* Radio Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'default' }}>
              <div style={{ 
                width: '20px', height: '20px', borderRadius: '50%', 
                border: '2px solid #00529B', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s'
              }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#00529B' }} />
              </div>
              <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-2)' }}>Standart ro'yxatdan o'tish</span>
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 2 Column Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 700 }}>JShShIR</label>
                <input
                  className="input"
                  style={{ height: '48px', fontSize: '15px' }}
                  placeholder="Raqamni kiriting"
                  maxLength={14}
                  value={indPinfl}
                  onChange={(e) => setIndPinfl(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 700 }}>Pasport seriyasi va raqami</label>
                <input
                  className="input"
                  style={{ height: '48px', fontSize: '15px' }}
                  placeholder="Raqamni kiriting"
                  maxLength={9}
                  value={indPassport}
                  onChange={(e) => setIndPassport(e.target.value.toUpperCase())}
                />
              </div>
            </div>

            {/* Phone Number Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 700 }}>Telefon raqamingiz</label>
                <AlertCircle size={16} color="var(--text-3)" />
              </div>
              <div style={{ 
                display: 'flex', alignItems: 'center', height: '48px', 
                borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-input)', 
                background: 'var(--bg-input)', overflow: 'hidden'
              }}>
                <div style={{ 
                  display: 'flex', alignItems: 'center', height: '100%', padding: '0 16px', 
                  borderRight: '1.5px solid var(--border-input)', background: 'var(--bg-card)'
                }}>
                  <span style={{ fontSize: '16px', marginRight: '8px' }}>🇺🇿</span>
                  <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-1)' }}>+998</span>
                </div>
                <input
                  style={{ 
                    flex: 1, height: '100%', padding: '0 16px', background: 'transparent', 
                    border: 'none', outline: 'none', fontSize: '15px', color: 'var(--text-1)'
                  }}
                  placeholder="Raqamni kiriting"
                  maxLength={9}
                  value={indPhone}
                  onChange={(e) => setIndPhone(e.target.value.replace(/\D/g, ''))}
                />
              </div>
            </div>
          </div>

          <button
            style={{
              width: '100%', height: '56px', borderRadius: 'var(--radius-md)', 
              fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
              marginTop: '24px', cursor: (indPinfl && indPassport && indPhone) ? 'pointer' : 'not-allowed',
              background: (indPinfl && indPassport && indPhone) ? '#00529B' : 'var(--bg-active)',
              color: (indPinfl && indPassport && indPhone) ? 'white' : 'var(--text-3)',
              border: 'none', transition: 'all 0.2s'
            }}
            disabled={!indPinfl || !indPassport || !indPhone || isVerifyingOneId}
            onClick={handleVerifyOneId}
          >
            {isVerifyingOneId ? 'Yuborilmoqda...' : 'SMS yuborish'}
          </button>

          <div style={{ width: '100%', height: '1px', background: 'var(--border-divider)', margin: '8px 0' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>Tizimda akkauntingiz bormi?</span>
            <button style={{ color: '#00529B', fontSize: '14px', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setAuthMode('login')}>Tizimga kirish</button>
          </div>
        </div>
        )}

        {authMode === 'login' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', color: 'var(--text-1)', paddingBottom: '8px' }}>
            
            {/* TABS */}
            <div style={{ display: 'flex', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', padding: '6px' }}>
              <button 
                style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--radius-sm)', border: 'none', background: loginTab === 'login' ? 'var(--bg-card)' : 'transparent', color: loginTab === 'login' ? '#00529B' : 'var(--text-2)', fontWeight: 700, fontSize: '14px', boxShadow: loginTab === 'login' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none', cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => setLoginTab('login')}
              >Login</button>
              <button 
                style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--radius-sm)', border: 'none', background: loginTab === 'mobile-id' ? 'var(--bg-card)' : 'transparent', color: loginTab === 'mobile-id' ? '#00529B' : 'var(--text-2)', fontWeight: 700, fontSize: '14px', boxShadow: loginTab === 'mobile-id' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none', cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => setLoginTab('mobile-id')}
              >Mobile-ID</button>
              <button 
                style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--radius-sm)', border: 'none', background: loginTab === 'qr' ? 'var(--bg-card)' : 'transparent', color: loginTab === 'qr' ? '#00529B' : 'var(--text-2)', fontWeight: 700, fontSize: '14px', boxShadow: loginTab === 'qr' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none', cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => setLoginTab('qr')}
              >QR-kod</button>
            </div>

            {/* LOGIN TAB CONTENT */}
            {loginTab === 'login' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '14px', fontWeight: 700 }}>Login</label>
                  <input className="input" style={{ height: '48px', fontSize: '15px' }} placeholder="Loginni kiriting" value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '14px', fontWeight: 700 }}>Parol</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input className="input" type={showLoginPassword ? 'text' : 'password'} style={{ height: '48px', fontSize: '15px', paddingRight: '44px' }} placeholder="Parolni kiriting" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                    <button style={{ position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setShowLoginPassword(!showLoginPassword)}>
                       {showLoginPassword ? <EyeOff size={20} color="var(--text-3)" /> : <Eye size={20} color="var(--text-3)" />}
                    </button>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <a href="#" style={{ color: 'var(--text-2)', fontSize: '14px', textDecoration: 'none' }}><span style={{ color: '#00529B' }}>Login yoki parol</span> yodingizdan chiqdimi?</a>
                </div>

                <button
                  style={{ width: '100%', height: '56px', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '8px', cursor: (loginUsername && loginPassword) ? 'pointer' : 'not-allowed', background: (loginUsername && loginPassword) ? '#00529B' : 'var(--bg-active)', color: (loginUsername && loginPassword) ? 'white' : 'var(--text-3)', border: 'none', transition: 'all 0.2s' }}
                  disabled={!loginUsername || !loginPassword}
                >Kirish</button>
              </div>
            )}

            {/* MOBILE-ID TAB CONTENT */}
            {loginTab === 'mobile-id' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '14px', fontWeight: 700 }}>Telefon raqamingiz</label>
                  <div style={{ display: 'flex', alignItems: 'center', height: '48px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-input)', background: 'var(--bg-input)', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', height: '100%', padding: '0 16px', borderRight: '1.5px solid var(--border-input)', background: 'var(--bg-card)' }}>
                      <span style={{ fontSize: '16px', marginRight: '8px' }}>🇺🇿</span>
                      <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-1)' }}>+998</span>
                    </div>
                    <input style={{ flex: 1, height: '100%', padding: '0 16px', background: 'transparent', border: 'none', outline: 'none', fontSize: '15px', color: 'var(--text-1)' }} placeholder="Raqamni kiriting" maxLength={9} value={loginPhone} onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ''))} />
                  </div>
                </div>

                <button
                  style={{ width: '100%', height: '56px', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '8px', cursor: loginPhone.length === 9 ? 'pointer' : 'not-allowed', background: loginPhone.length === 9 ? '#00529B' : 'var(--bg-active)', color: loginPhone.length === 9 ? 'white' : 'var(--text-3)', border: 'none', transition: 'all 0.2s' }}
                  disabled={loginPhone.length !== 9}
                >SMS yuborish</button>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                   <span style={{ fontSize: '14px', fontWeight: 700 }}>Mobile-ID tizimida akkauntingiz yo'qmi?</span>
                   <a href="#" style={{ color: '#00529B', fontSize: '14px', fontWeight: 600, alignSelf: 'flex-end', textDecoration: 'none' }}>Mobile-ID da ro'yxatdan o'tish</a>
                </div>
              </div>
            )}

            {/* QR-KOD TAB CONTENT */}
            {loginTab === 'qr' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', marginTop: '16px' }}>
                <div style={{ width: '220px', height: '220px', background: 'white', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
                   <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=example_qr_code" alt="QR Code" style={{ width: '100%', height: '100%', display: 'block' }} />
                </div>
                <div style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-2)' }}>
                  <p>QR kodni mobil ilovada skanerlang</p>
                  <p style={{ fontWeight: 700, color: 'var(--text-1)', marginTop: '4px' }}>QR Kod 0:27 dan keyin yangilanadi.</p>
                </div>
              </div>
            )}

            <div style={{ width: '100%', height: '1px', background: 'var(--border-divider)', margin: '8px 0' }} />
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)' }}>Tizimda akkauntingiz yo'qmi?</span>
              <button style={{ color: '#00529B', fontSize: '14px', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setAuthMode('register')}>Ro'yxatdan o'tish</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
