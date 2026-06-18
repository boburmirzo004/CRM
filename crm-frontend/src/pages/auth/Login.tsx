import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail, Lock, Phone, Eye, EyeOff, ShieldCheck,
  ArrowLeft, RefreshCw, CheckCircle2, LogIn, AtSign,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import { useAuthStore } from '../../store/authStore';
import { usePasswordLogin, useSendCode, useVerifyCode } from '../../api/hooks/auth/useAuth';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatPhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const local = digits.startsWith('998') ? digits.slice(3, 12) : digits.slice(0, 9);
  const base = digits.startsWith('998') ? '+998' : '+998';
  let f = base;
  if (local.length > 0) f += ' ' + local.slice(0, 2);
  if (local.length > 2) f += ' ' + local.slice(2, 5);
  if (local.length > 5) f += ' ' + local.slice(5, 7);
  if (local.length > 7) f += ' ' + local.slice(7, 9);
  return f;
};

const toApiPhone = (formatted: string): string =>
  '+' + formatted.replace(/\D/g, '');

const isValidPhone = (f: string): boolean => {
  const d = f.replace(/\D/g, '');
  return d.startsWith('998') && d.length === 12;
};

// ─── OTP Input ────────────────────────────────────────────────────────────────
function OtpInput({
  value, onChange, disabled, error,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
  error?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (i: number, char: string) => {
    const digit = char.replace(/\D/g, '').slice(-1);
    const next = [...value];
    next[i] = digit;
    onChange(next);
    if (digit && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (value[i]) {
        const next = [...value]; next[i] = ''; onChange(next);
      } else if (i > 0) {
        refs.current[i - 1]?.focus();
        const next = [...value]; next[i - 1] = ''; onChange(next);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = Array(6).fill('');
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    onChange(next);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  };

  return (
    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
      {Array(6).fill(null).map((_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          disabled={disabled}
          autoFocus={i === 0}
          style={{
            width: '46px', height: '54px',
            textAlign: 'center', fontSize: '20px', fontWeight: 700,
            borderRadius: '12px',
            border: error ? '2px solid #ef4444' : value[i] ? '2px solid #be123c' : '2px solid rgba(255,255,255,0.1)',
            background: value[i] ? 'rgba(190,18,60,0.08)' : 'rgba(255,255,255,0.04)',
            color: '#f1f5f9', outline: 'none',
            transition: 'all 0.15s ease',
            opacity: disabled ? 0.5 : 1,
            cursor: disabled ? 'not-allowed' : 'text',
          }}
          onFocus={(e) => { e.target.style.borderColor = '#be123c'; e.target.style.boxShadow = '0 0 0 3px rgba(190,18,60,0.2)'; }}
          onBlur={(e) => { e.target.style.boxShadow = 'none'; if (!value[i]) e.target.style.borderColor = error ? '#ef4444' : 'rgba(255,255,255,0.1)'; }}
        />
      ))}
    </div>
  );
}

// ─── Countdown ────────────────────────────────────────────────────────────────
function useCountdown(seconds: number, active: boolean) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (!active) return;
    setRemaining(seconds);
    const id = setInterval(() => setRemaining((p) => { if (p <= 1) { clearInterval(id); return 0; } return p - 1; }), 1000);
    return () => clearInterval(id);
  }, [active, seconds]);
  return remaining;
}

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// ─── Detect identifier type ────────────────────────────────────────────────────
const detectIdentifierType = (v: string): 'phone' | 'email' | 'username' => {
  if (v.includes('@')) return 'email';
  if (/^[+\d]/.test(v) || v.replace(/\D/g, '').length > 5) return 'phone';
  return 'username';
};

// ─── Animations ───────────────────────────────────────────────────────────────
const slideIn = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -30 },
  transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] as const },
};

const tabSlide = (dir: number) => ({
  initial: { opacity: 0, x: dir * 40 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: dir * -40 },
  transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] as const },
});

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Login() {
  const navigate = useNavigate();
  const loginAction = useAuthStore((state) => state.login);
  
  const [tab, setTab] = useState<'password' | 'sms'>('password');
  const [tabDir, setTabDir] = useState(1);

  // --- Password tab ---
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [isLoginLoading, setIsLoginLoading] = useState(false);

  // --- SMS tab ---
  const [smsStep, setSmsStep] = useState<'phone' | 'otp'>('phone');
  const [smsDir, setSmsDir] = useState(1);
  const [smsPhone, setSmsPhone] = useState('');
  const [smsPhoneErr, setSmsPhoneErr] = useState('');
  const [otp, setOtp] = useState(Array(6).fill(''));
  const [otpErr, setOtpErr] = useState('');
  const [expiresIn, setExpiresIn] = useState(120);
  const [timerActive, setTimerActive] = useState(false);
  const countdown = useCountdown(expiresIn, timerActive);

  // original hooks for SMS tab only
  const sendCode = useSendCode();
  const verifyCode = useVerifyCode();

  const idType = detectIdentifierType(identifier);

  const switchTab = (t: 'password' | 'sms') => {
    setTabDir(t === 'sms' ? 1 : -1);
    setTab(t);
    setPassError('');
    setSmsPhoneErr('');
    setOtpErr('');
  };

  // --- Password submit ---
  const handlePasswordLogin = async () => {
    if (!identifier.trim()) { setPassError('Identifier kiritilmadi'); return; }
    if (!password) { setPassError('Parol kiritilmadi'); return; }
    setPassError('');
    setIsLoginLoading(true);
    
    try {
      // 1. POST /auth/login/
      const loginRes = await api.post('/auth/login/', {
        email: identifier.trim(),
        password: password,
      });
      
      // Backend qaytaradigan struktura: { data: { tokens: { access, refresh }, user: {...} } }
      const { access, refresh } = loginRes.data?.data?.tokens || loginRes.data;

      // Vaqtincha tokenni API headerga o'rnatish
      api.defaults.headers.common['Authorization'] = `Bearer ${access}`;

      // 2. GET /auth/me/ & GET /auth/me/permissions/ parallel ravishda
      const [userRes, permRes] = await Promise.all([
        api.get('/auth/me/'),
        api.get('/auth/me/permissions/'),
      ]);

      const userData = userRes.data?.data || userRes.data;
      const permData = permRes.data?.data || permRes.data;

      const user = {
        ...userData,
        permissions: permData.permissions || [],
        org_type: permData.org_type || userData.org_type || 'clinic',
        role: permData.user_type || userData.user_type || 'admin',
        user_type: permData.user_type || userData.user_type || 'admin',
      };

      // 3. authStore ga saqlash
      loginAction(user, access, refresh);

      toast.success("Tizimga muvaffaqiyatli kirdingiz");

      // 4. Role ga qarab redirect qilish
      const role = user.role;
      if (role === 'superadmin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (['doctor', 'nurse', 'clinic_admin'].includes(role)) {
        navigate('/clinic/dashboard', { replace: true });
      } else if (['teacher', 'edu_admin'].includes(role)) {
        navigate('/education/dashboard', { replace: true });
      } else if (role === 'student') {
        navigate('/education/students', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (e: any) {
      if (!e.response) {
        toast.error("Internet aloqasini tekshiring");
      } else if (e.response.status === 401) {
        setPassError("Login yoki parol noto'g'ri");
      } else if (e.response.status === 400 && e.response.data) {
        const errData = e.response.data;
        if (errData.errors) {
          setPassError(typeof errData.errors === 'string' ? errData.errors : Object.values(errData.errors).flat()[0] as string);
        } else if (errData.message) {
          setPassError(errData.message);
        } else {
          setPassError("Ma'lumotlarda xatolik");
        }
      } else {
        setPassError("Kutilmagan xatolik yuz berdi");
      }
    } finally {
      setIsLoginLoading(false);
    }
  };

  // --- SMS: send code ---
  const handleSendCode = useCallback(async () => {
    if (!isValidPhone(smsPhone)) { setSmsPhoneErr('+998XX XXX XX XX formatida kiriting'); return; }
    setSmsPhoneErr('');
    try {
      const res = await sendCode.mutateAsync({ phone_number: toApiPhone(smsPhone) });
      setExpiresIn(res.expires_in || 120);
      setOtp(Array(6).fill(''));
      setOtpErr('');
      setSmsDir(1);
      setSmsStep('otp');
      setTimerActive(false);
      setTimeout(() => setTimerActive(true), 50);
    } catch {
      setSmsPhoneErr("SMS yuborishda xato. Qayta urinib ko'ring.");
    }
  }, [smsPhone, sendCode]);

  // --- SMS: verify ---
  const handleVerify = useCallback(async () => {
    const code = otp.join('');
    if (code.length < 6) { setOtpErr("6 raqamli kodni to'liq kiriting"); return; }
    try {
      await verifyCode.mutateAsync({ phone_number: toApiPhone(smsPhone), code });
    } catch {
      setOtpErr("Kod noto'g'ri yoki muddati o'tgan");
      setOtp(Array(6).fill(''));
    }
  }, [otp, smsPhone, verifyCode]);

  // --- SMS: resend ---
  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      const res = await sendCode.mutateAsync({ phone_number: toApiPhone(smsPhone) });
      setExpiresIn(res.expires_in || 120);
      setOtp(Array(6).fill(''));
      setOtpErr('');
      setTimerActive(false);
      setTimeout(() => setTimerActive(true), 50);
    } catch {
      setOtpErr("SMS yuborishda xato.");
    }
  };

  const isLoading = isLoginLoading || sendCode.isPending || verifyCode.isPending;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .lp-root {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          background: #080810;
          padding: 20px;
          position: relative; overflow: hidden;
          font-family: 'Inter', system-ui, sans-serif;
        }

        /* Animated background */
        .lp-bg-orb {
          position: absolute; border-radius: 50%;
          pointer-events: none; will-change: transform;
        }
        .lp-bg-orb-1 {
          width: 500px; height: 500px;
          top: -120px; left: -100px;
          background: radial-gradient(circle, rgba(190,18,60,0.18) 0%, transparent 70%);
          animation: lp-float1 8s ease-in-out infinite;
        }
        .lp-bg-orb-2 {
          width: 400px; height: 400px;
          bottom: -80px; right: -80px;
          background: radial-gradient(circle, rgba(127,29,29,0.14) 0%, transparent 70%);
          animation: lp-float2 10s ease-in-out infinite;
        }
        .lp-bg-orb-3 {
          width: 200px; height: 200px;
          top: 40%; right: 20%;
          background: radial-gradient(circle, rgba(190,18,60,0.08) 0%, transparent 70%);
          animation: lp-float1 12s ease-in-out infinite reverse;
        }
        @keyframes lp-float1 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(24px)} }
        @keyframes lp-float2 { 0%,100%{transform:translateY(-16px)} 50%{transform:translateY(0)} }

        /* Grid dots */
        .lp-grid {
          position: absolute; inset: 0;
          background-image: radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 32px 32px;
          pointer-events: none;
        }

        /* Card */
        .lp-card {
          width: 100%; max-width: 440px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 28px;
          box-shadow: 0 32px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(190,18,60,0.08), inset 0 1px 0 rgba(255,255,255,0.06);
          backdrop-filter: blur(24px);
          position: relative; z-index: 10;
          overflow: hidden;
        }

        .lp-card-inner { padding: 40px 36px 36px; }
        @media (max-width: 480px) { .lp-card-inner { padding: 32px 22px 28px; } }

        /* Logo */
        .lp-logo {
          display: flex; flex-direction: column; align-items: center; gap: 12px;
          margin-bottom: 28px; text-align: center;
        }
        .lp-logo-icon {
          width: 60px; height: 60px; border-radius: 18px;
          background: linear-gradient(135deg, #be123c 0%, #7f1d1d 100%);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 24px rgba(190,18,60,0.45), inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .lp-logo-title { font-size: 22px; font-weight: 800; color: #f1f5f9; letter-spacing: -0.5px; }
        .lp-logo-sub { font-size: 13px; color: #64748b; margin-top: -2px; }

        /* Tabs */
        .lp-tabs {
          display: flex; gap: 4px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 4px;
          margin-bottom: 28px;
        }
        .lp-tab {
          flex: 1; padding: 9px 12px;
          border: none; border-radius: 10px;
          font-size: 13px; font-weight: 700;
          cursor: pointer; transition: all 0.2s ease;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .lp-tab-active {
          background: linear-gradient(135deg, #be123c 0%, #9f1239 100%);
          color: #fff;
          box-shadow: 0 4px 14px rgba(190,18,60,0.4);
        }
        .lp-tab-inactive { background: transparent; color: #64748b; }
        .lp-tab-inactive:hover { color: #94a3b8; background: rgba(255,255,255,0.04); }

        /* Field */
        .lp-field { margin-bottom: 16px; }
        .lp-label {
          display: block; font-size: 11px; font-weight: 700;
          color: #475569; text-transform: uppercase; letter-spacing: 0.08em;
          margin-bottom: 7px;
        }
        .lp-input-wrap { position: relative; }
        .lp-input-icon {
          position: absolute; left: 14px; top: 50%;
          transform: translateY(-50%);
          color: #475569; pointer-events: none;
          display: flex; align-items: center;
          transition: color 0.2s;
        }
        .lp-input {
          width: 100%; padding: 13px 16px 13px 42px;
          background: rgba(255,255,255,0.04);
          border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 13px; color: #f1f5f9;
          font-size: 15px; font-weight: 500; outline: none;
          transition: all 0.2s ease;
          font-family: inherit;
        }
        .lp-input::placeholder { color: #334155; }
        .lp-input:focus {
          border-color: #be123c;
          background: rgba(190,18,60,0.05);
          box-shadow: 0 0 0 3px rgba(190,18,60,0.15);
        }
        .lp-input:focus + .lp-icon-right,
        .lp-input-wrap:focus-within .lp-input-icon { color: #be123c; }
        .lp-input.error { border-color: #ef4444; }
        .lp-input:disabled { opacity: 0.45; cursor: not-allowed; }

        .lp-input-pr { padding-right: 46px; }

        .lp-icon-right {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: #475569; padding: 4px;
          display: flex; align-items: center; transition: color 0.2s;
        }
        .lp-icon-right:hover { color: #94a3b8; }

        .lp-identifier-badge {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
          padding: 3px 7px; border-radius: 6px;
          background: rgba(190,18,60,0.15); color: #be123c;
          pointer-events: none;
        }

        /* Error */
        .lp-error {
          font-size: 12.5px; color: #f87171;
          margin-top: 8px; display: flex; align-items: center; gap: 5px;
        }

        /* Button */
        .lp-btn {
          width: 100%; padding: 14px;
          border: none; border-radius: 13px;
          background: linear-gradient(135deg, #be123c 0%, #9f1239 100%);
          color: #fff; font-size: 15px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: all 0.2s ease;
          box-shadow: 0 6px 20px rgba(190,18,60,0.4);
          font-family: inherit; letter-spacing: 0.2px;
          margin-top: 4px;
        }
        .lp-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 28px rgba(190,18,60,0.55);
        }
        .lp-btn:active:not(:disabled) { transform: translateY(0); }
        .lp-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        /* Ghost btn */
        .lp-btn-ghost {
          background: none; border: none; cursor: pointer;
          color: #64748b; font-size: 13.5px; font-weight: 600;
          display: flex; align-items: center; gap: 5px;
          padding: 6px 0; transition: color 0.2s; font-family: inherit;
        }
        .lp-btn-ghost:hover { color: #94a3b8; }

        /* Spinner */
        .lp-spin {
          width: 18px; height: 18px; flex-shrink: 0;
          border: 2px solid rgba(255,255,255,0.25);
          border-top-color: #fff; border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Divider */
        .lp-divider {
          display: flex; align-items: center; gap: 10px;
          margin: 20px 0; color: #334155; font-size: 11px; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.08em;
        }
        .lp-divider::before, .lp-divider::after {
          content: ''; flex: 1;
          height: 1px; background: rgba(255,255,255,0.06);
        }

        /* OTP header */
        .lp-otp-head { text-align: center; margin-bottom: 22px; }
        .lp-otp-phone { font-size: 17px; font-weight: 700; color: #f1f5f9; margin-bottom: 4px; }
        .lp-otp-hint { font-size: 13px; color: #64748b; }

        /* Countdown */
        .lp-countdown {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          margin-top: 18px; font-size: 13px; color: #64748b;
        }
        .lp-countdown-val { font-weight: 800; color: #be123c; font-size: 15px; min-width: 42px; text-align: center; font-variant-numeric: tabular-nums; }
        .lp-resend-btn {
          background: none; border: none; cursor: pointer;
          color: #be123c; font-size: 13.5px; font-weight: 700;
          padding: 6px 12px; border-radius: 8px; transition: all 0.2s;
          display: flex; align-items: center; gap: 5px; font-family: inherit;
        }
        .lp-resend-btn:hover { background: rgba(190,18,60,0.1); }
        .lp-resend-btn:disabled { opacity: 0.35; cursor: not-allowed; }

        /* Footer */
        .lp-footer { text-align: center; margin-top: 22px; font-size: 13.5px; color: #475569; }
        .lp-footer a { color: #be123c; font-weight: 700; text-decoration: none; transition: color 0.2s; }
        .lp-footer a:hover { color: #fb7185; }
      `}</style>

      <div className="lp-root">
        <div className="lp-grid" />
        <div className="lp-bg-orb lp-bg-orb-1" />
        <div className="lp-bg-orb lp-bg-orb-2" />
        <div className="lp-bg-orb lp-bg-orb-3" />

        <motion.div
          className="lp-card"
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="lp-card-inner">
            {/* Logo */}
            <div className="lp-logo">
              <motion.div
                className="lp-logo-icon"
                whileHover={{ scale: 1.06, rotate: 3 }}
                transition={{ type: 'spring', stiffness: 280 }}
              >
                <ShieldCheck size={28} color="#fff" strokeWidth={2.2} />
              </motion.div>
              <div>
                <div className="lp-logo-title">CRM Tizimi</div>
                <div className="lp-logo-sub">Tizimga xush kelibsiz</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="lp-tabs">
              <button
                className={`lp-tab ${tab === 'password' ? 'lp-tab-active' : 'lp-tab-inactive'}`}
                onClick={() => switchTab('password')}
                id="tab-password"
              >
                <Lock size={14} /> Parol bilan
              </button>
              <button
                className={`lp-tab ${tab === 'sms' ? 'lp-tab-active' : 'lp-tab-inactive'}`}
                onClick={() => switchTab('sms')}
                id="tab-sms"
              >
                <Phone size={14} /> SMS kod
              </button>
            </div>

            {/* Tab content */}
            <AnimatePresence mode="wait" initial={false}>
              {tab === 'password' ? (
                <motion.div key="password" {...tabSlide(tabDir * -1)}>
                  {/* Identifier */}
                  <div className="lp-field">
                    <label className="lp-label">Email / Username / Telefon</label>
                    <div className="lp-input-wrap">
                      <span className="lp-input-icon">
                        {idType === 'email' ? <Mail size={17} /> : idType === 'phone' ? <Phone size={17} /> : <AtSign size={17} />}
                      </span>
                      <input
                        id="identifier"
                        className={`lp-input lp-input-pr${passError && !password ? ' error' : ''}`}
                        type="text"
                        placeholder="email@mail.com | username | +998..."
                        value={identifier}
                        onChange={(e) => { setIdentifier(e.target.value); setPassError(''); }}
                        disabled={isLoading}
                        autoComplete="username"
                        onKeyDown={(e) => e.key === 'Enter' && handlePasswordLogin()}
                      />
                      {identifier && (
                        <span className="lp-identifier-badge">
                          {idType === 'email' ? 'Email' : idType === 'phone' ? 'Tel' : 'Login'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Password */}
                  <div className="lp-field">
                    <label className="lp-label">Parol</label>
                    <div className="lp-input-wrap">
                      <span className="lp-input-icon"><Lock size={17} /></span>
                      <input
                        id="password"
                        className={`lp-input lp-input-pr${passError ? ' error' : ''}`}
                        type={showPass ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setPassError(''); }}
                        disabled={isLoading}
                        autoComplete="current-password"
                        onKeyDown={(e) => e.key === 'Enter' && handlePasswordLogin()}
                      />
                      <button
                        type="button"
                        className="lp-icon-right"
                        onClick={() => setShowPass(!showPass)}
                        tabIndex={-1}
                      >
                        {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {passError && (
                      <motion.p className="lp-error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
                        {passError}
                      </motion.p>
                    )}
                  </div>

                  <button
                    id="btn-login"
                    className="lp-btn"
                    onClick={handlePasswordLogin}
                    disabled={isLoading}
                  >
                    {isLoginLoading
                      ? <><div className="lp-spin" /> Kirilmoqda...</>
                      : <><LogIn size={17} /> Kirish</>
                    }
                  </button>
                </motion.div>
              ) : (
                <motion.div key="sms" {...tabSlide(tabDir)}>
                  <AnimatePresence mode="wait" initial={false}>
                    {smsStep === 'phone' ? (
                      <motion.div key="sms-phone" {...slideIn}>
                        <div className="lp-field">
                          <label className="lp-label">Telefon raqam</label>
                          <div className="lp-input-wrap">
                            <span className="lp-input-icon"><Phone size={17} /></span>
                            <input
                              id="sms-phone"
                              className={`lp-input${smsPhoneErr ? ' error' : ''}`}
                              type="tel"
                              placeholder="+998 90 123 45 67"
                              value={smsPhone}
                              onChange={(e) => { setSmsPhone(formatPhone(e.target.value)); setSmsPhoneErr(''); }}
                              disabled={isLoading}
                              autoComplete="tel"
                              onKeyDown={(e) => e.key === 'Enter' && handleSendCode()}
                            />
                          </div>
                          {smsPhoneErr && (
                            <motion.p className="lp-error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
                              {smsPhoneErr}
                            </motion.p>
                          )}
                        </div>

                        <button
                          id="btn-send-code"
                          className="lp-btn"
                          onClick={handleSendCode}
                          disabled={isLoading}
                        >
                          {sendCode.isPending
                            ? <><div className="lp-spin" /> Yuborilmoqda...</>
                            : 'SMS Kod Yuborish'
                          }
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div key="sms-otp" {...slideIn}>
                        <button className="lp-btn-ghost" style={{ marginBottom: '16px' }} onClick={() => { setSmsDir(-1); setSmsStep('phone'); }} disabled={isLoading}>
                          <ArrowLeft size={15} /> Orqaga
                        </button>

                        <div className="lp-otp-head">
                          <div className="lp-otp-phone">{smsPhone}</div>
                          <div className="lp-otp-hint">Yuborilgan 6 raqamli kodni kiriting</div>
                        </div>

                        <OtpInput value={otp} onChange={(v) => { setOtp(v); setOtpErr(''); }} disabled={isLoading} error={!!otpErr} />

                        {otpErr && (
                          <motion.p className="lp-error" style={{ justifyContent: 'center', marginTop: '10px' }} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
                            {otpErr}
                          </motion.p>
                        )}

                        <div className="lp-countdown">
                          {countdown > 0 ? (
                            <><span>Amal qilish muddati:</span><span className="lp-countdown-val">{fmt(countdown)}</span></>
                          ) : (
                            <button className="lp-resend-btn" onClick={handleResend} disabled={sendCode.isPending}>
                              <RefreshCw size={13} /> Qayta yuborish
                            </button>
                          )}
                        </div>

                        <button
                          id="btn-verify"
                          className="lp-btn"
                          style={{ marginTop: '18px' }}
                          onClick={handleVerify}
                          disabled={isLoading || otp.join('').length < 6}
                        >
                          {verifyCode.isPending
                            ? <><div className="lp-spin" /> Tekshirilmoqda...</>
                            : <><CheckCircle2 size={17} /> Tasdiqlash</>
                          }
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Footer */}
            <div className="lp-divider" style={{ marginTop: '24px' }}>yoki</div>
            <p className="lp-footer">
              Hisobingiz yo'qmi? <Link to="/signup">Ro'yxatdan o'tish</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
}
