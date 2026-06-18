import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Phone, Lock, Eye, EyeOff, ShieldCheck,
  ArrowRight, ArrowLeft, Building2, Activity, CheckCircle2,
} from 'lucide-react';
import { usePasswordSignup } from '../../api/hooks/auth/useAuth';
import type { SignupPayload } from '../../api/hooks/auth/useAuth';

// ─── Phone formatter ──────────────────────────────────────────────────────────
const formatPhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const local = digits.startsWith('998') ? digits.slice(3, 12) : digits.slice(0, 9);
  let f = '+998';
  if (local.length > 0) f += ' ' + local.slice(0, 2);
  if (local.length > 2) f += ' ' + local.slice(2, 5);
  if (local.length > 5) f += ' ' + local.slice(5, 7);
  if (local.length > 7) f += ' ' + local.slice(7, 9);
  return f;
};

const isValidPhone = (f: string) => f.replace(/\D/g, '').length === 12;

// ─── Validation ───────────────────────────────────────────────────────────────
const validateStep1 = (d: typeof initialForm) => {
  const errs: Record<string, string> = {};
  if (!d.name.trim()) errs.name = "Ism kiritilmadi";
  if (!d.email.trim() || !d.email.includes('@')) errs.email = "To'g'ri email kiriting";
  if (!isValidPhone(d.phone)) errs.phone = "+998XX XXX XX XX formatida kiriting";
  if (d.password.length < 6) errs.password = "Kamida 6 ta belgi";
  if (d.password !== d.confirm) errs.confirm = "Parollar mos emas";
  return errs;
};

const initialForm = {
  name: '', email: '', phone: '',
  password: '', confirm: '',
  orgName: '', orgType: 'clinic' as 'clinic' | 'education',
  accountType: 'user' as 'user' | 'org',
};

// ─── Field wrapper ────────────────────────────────────────────────────────────
function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div className="sp-field">
      <label className="sp-label">{label}</label>
      {children}
      {error && (
        <motion.p className="sp-error" initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }}>
          {error}
        </motion.p>
      )}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Signup() {
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState(1); // 1 = personal, 2 = org (if org type)
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  const signup = usePasswordSignup();

  const set = (k: keyof typeof initialForm, v: string) => {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: '' }));
    setGlobalError('');
  };

  const handleStep1 = () => {
    const errs = validateStep1(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    if (form.accountType === 'org') { setStep(2); return; }
    submit();
  };

  const submit = async () => {
    const payload: SignupPayload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: '+' + form.phone.replace(/\D/g, ''),
      password: form.password,
      orgName: form.accountType === 'org' ? form.orgName : undefined,
      orgType: form.accountType === 'org' ? form.orgType : undefined,
    };
    try {
      await signup.mutateAsync(payload);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.response?.data?.detail || "Ro'yxatdan o'tishda xatolik";
      setGlobalError(msg);
    }
  };

  const slideProps = (dir: 1 | -1) => ({
    initial: { opacity: 0, x: dir * 40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: dir * -40 },
    transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] as const },
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        .sp-root{
          min-height:100vh;display:flex;align-items:center;justify-content:center;
          background:#080810;padding:20px;position:relative;overflow:hidden;
          font-family:'Inter',system-ui,sans-serif;
        }
        .sp-orb{position:absolute;border-radius:50%;pointer-events:none;}
        .sp-orb-1{width:480px;height:480px;top:-100px;left:-80px;background:radial-gradient(circle,rgba(190,18,60,0.16) 0%,transparent 70%);animation:spf1 9s ease-in-out infinite;}
        .sp-orb-2{width:360px;height:360px;bottom:-80px;right:-60px;background:radial-gradient(circle,rgba(127,29,29,0.12) 0%,transparent 70%);animation:spf2 11s ease-in-out infinite;}
        @keyframes spf1{0%,100%{transform:translateY(0)}50%{transform:translateY(20px)}}
        @keyframes spf2{0%,100%{transform:translateY(-14px)}50%{transform:translateY(0)}}
        .sp-grid{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,0.03) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;}
        .sp-card{
          width:100%;max-width:460px;
          background:rgba(255,255,255,0.03);
          border:1px solid rgba(255,255,255,0.07);
          border-radius:28px;
          box-shadow:0 32px 100px rgba(0,0,0,0.7),0 0 0 1px rgba(190,18,60,0.07),inset 0 1px 0 rgba(255,255,255,0.06);
          backdrop-filter:blur(24px);position:relative;z-index:10;overflow:hidden;
        }
        .sp-inner{padding:38px 36px 32px;}
        @media(max-width:480px){.sp-inner{padding:28px 20px 24px;}}
        .sp-logo{display:flex;flex-direction:column;align-items:center;gap:11px;margin-bottom:24px;text-align:center;}
        .sp-logo-icon{width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,#be123c 0%,#7f1d1d 100%);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(190,18,60,0.42),inset 0 1px 0 rgba(255,255,255,0.2);}
        .sp-logo-title{font-size:21px;font-weight:800;color:#f1f5f9;letter-spacing:-0.4px;}
        .sp-logo-sub{font-size:13px;color:#64748b;margin-top:-2px;}

        /* Account type toggle */
        .sp-toggle{display:flex;gap:4px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:4px;margin-bottom:24px;}
        .sp-toggle-btn{flex:1;padding:9px 10px;border:none;border-radius:10px;font-size:12.5px;font-weight:700;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:5px;font-family:inherit;}
        .sp-toggle-btn.active{background:linear-gradient(135deg,#be123c 0%,#9f1239 100%);color:#fff;box-shadow:0 4px 12px rgba(190,18,60,0.38);}
        .sp-toggle-btn.inactive{background:transparent;color:#64748b;}
        .sp-toggle-btn.inactive:hover{color:#94a3b8;background:rgba(255,255,255,0.04);}

        /* Steps */
        .sp-steps{display:flex;gap:6px;margin-bottom:22px;}
        .sp-step-bar{flex:1;height:3px;border-radius:2px;transition:all 0.35s ease;}
        .sp-step-bar.done{background:#be123c;}
        .sp-step-bar.next{background:rgba(255,255,255,0.08);}

        /* Field */
        .sp-field{margin-bottom:14px;}
        .sp-label{display:block;font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.07em;margin-bottom:6px;}
        .sp-iw{position:relative;}
        .sp-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#475569;pointer-events:none;display:flex;align-items:center;transition:color 0.2s;}
        .sp-iw:focus-within .sp-icon{color:#be123c;}
        .sp-input{width:100%;padding:12px 14px 12px 40px;background:rgba(255,255,255,0.04);border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#f1f5f9;font-size:14.5px;font-weight:500;outline:none;transition:all 0.2s;font-family:inherit;}
        .sp-input::placeholder{color:#334155;}
        .sp-input:focus{border-color:#be123c;background:rgba(190,18,60,0.05);box-shadow:0 0 0 3px rgba(190,18,60,0.14);}
        .sp-input.error{border-color:#ef4444;}
        .sp-input:disabled{opacity:0.44;cursor:not-allowed;}
        .sp-input-pr{padding-right:42px;}
        .sp-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#475569;padding:4px;display:flex;align-items:center;transition:color 0.2s;}
        .sp-eye:hover{color:#94a3b8;}
        .sp-error{font-size:12px;color:#f87171;margin-top:5px;display:flex;align-items:center;gap:4px;}
        .sp-global-error{background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.25);border-radius:10px;padding:11px 14px;font-size:13px;color:#f87171;margin-bottom:14px;}

        /* Org type selector */
        .sp-org-types{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;}
        .sp-org-card{
          padding:16px 12px;border-radius:14px;border:1.5px solid rgba(255,255,255,0.08);
          background:rgba(255,255,255,0.03);cursor:pointer;
          display:flex;flex-direction:column;align-items:center;gap:8px;
          transition:all 0.2s;font-family:inherit;
        }
        .sp-org-card:hover{border-color:rgba(190,18,60,0.4);background:rgba(190,18,60,0.04);}
        .sp-org-card.selected{background:linear-gradient(135deg,rgba(190,18,60,0.15),rgba(127,29,29,0.1));border-color:#be123c;box-shadow:0 0 0 2px rgba(190,18,60,0.2);}
        .sp-org-icon{width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;}
        .sp-org-icon.sel{background:rgba(190,18,60,0.2);color:#be123c;}
        .sp-org-icon.unsel{background:rgba(255,255,255,0.06);color:#64748b;}
        .sp-org-label{font-size:12px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;}
        .sp-org-label.sel{color:#f1f5f9;}

        /* Buttons */
        .sp-btn{width:100%;padding:13px;border:none;border-radius:12px;background:linear-gradient(135deg,#be123c 0%,#9f1239 100%);color:#fff;font-size:14.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;transition:all 0.2s;box-shadow:0 5px 18px rgba(190,18,60,0.38);font-family:inherit;margin-top:6px;}
        .sp-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 24px rgba(190,18,60,0.5);}
        .sp-btn:active:not(:disabled){transform:translateY(0);}
        .sp-btn:disabled{opacity:0.5;cursor:not-allowed;}
        .sp-btn-row{display:flex;gap:10px;margin-top:6px;}
        .sp-btn-back{flex:1;padding:13px;border:1.5px solid rgba(255,255,255,0.1);border-radius:12px;background:rgba(255,255,255,0.04);color:#94a3b8;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all 0.2s;font-family:inherit;}
        .sp-btn-back:hover{background:rgba(255,255,255,0.07);color:#f1f5f9;border-color:rgba(255,255,255,0.15);}
        .sp-btn-main{flex:2;padding:13px;border:none;border-radius:12px;background:linear-gradient(135deg,#be123c 0%,#9f1239 100%);color:#fff;font-size:14.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;transition:all 0.2s;box-shadow:0 5px 18px rgba(190,18,60,0.38);font-family:inherit;}
        .sp-btn-main:hover:not(:disabled){transform:translateY(-1px);}
        .sp-btn-main:disabled{opacity:0.5;cursor:not-allowed;}
        .sp-spin{width:17px;height:17px;flex-shrink:0;border:2px solid rgba(255,255,255,0.25);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;}
        @keyframes spin{to{transform:rotate(360deg)}}
        .sp-divider{display:flex;align-items:center;gap:10px;margin:18px 0 0;color:#334155;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;}
        .sp-divider::before,.sp-divider::after{content:'';flex:1;height:1px;background:rgba(255,255,255,0.06);}
        .sp-footer{text-align:center;margin-top:14px;font-size:13.5px;color:#475569;}
        .sp-footer a{color:#be123c;font-weight:700;text-decoration:none;transition:color 0.2s;}
        .sp-footer a:hover{color:#fb7185;}
      `}</style>

      <div className="sp-root">
        <div className="sp-grid" />
        <div className="sp-orb sp-orb-1" />
        <div className="sp-orb sp-orb-2" />

        <motion.div
          className="sp-card"
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.48, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="sp-inner">
            {/* Logo */}
            <div className="sp-logo">
              <motion.div className="sp-logo-icon" whileHover={{ scale: 1.06, rotate: 3 }} transition={{ type: 'spring', stiffness: 280 }}>
                <ShieldCheck size={27} color="#fff" strokeWidth={2.2} />
              </motion.div>
              <div>
                <div className="sp-logo-title">Ro'yxatdan o'tish</div>
                <div className="sp-logo-sub">CRM tizimiga qo'shiling</div>
              </div>
            </div>

            {/* Account type */}
            <div className="sp-toggle">
              <button
                className={`sp-toggle-btn ${form.accountType === 'user' ? 'active' : 'inactive'}`}
                onClick={() => { set('accountType', 'user'); setStep(1); setErrors({}); }}
              >
                <User size={13} /> Foydalanuvchi
              </button>
              <button
                className={`sp-toggle-btn ${form.accountType === 'org' ? 'active' : 'inactive'}`}
                onClick={() => { set('accountType', 'org'); setStep(1); setErrors({}); }}
              >
                <Building2 size={13} /> Tashkilot
              </button>
            </div>

            {/* Step progress (only for org) */}
            {form.accountType === 'org' && (
              <div className="sp-steps">
                <div className={`sp-step-bar ${step >= 1 ? 'done' : 'next'}`} />
                <div className={`sp-step-bar ${step >= 2 ? 'done' : 'next'}`} />
              </div>
            )}

            {/* Global error */}
            {globalError && <div className="sp-global-error">{globalError}</div>}

            <AnimatePresence mode="wait" initial={false}>
              {step === 1 ? (
                <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.26 }}>
                  {/* Name */}
                  <Field label="To'liq ism" error={errors.name}>
                    <div className="sp-iw">
                      <span className="sp-icon"><User size={16} /></span>
                      <input className={`sp-input${errors.name ? ' error' : ''}`} placeholder="Ismingizni kiriting" value={form.name} onChange={(e) => set('name', e.target.value)} disabled={signup.isPending} />
                    </div>
                  </Field>

                  {/* Email */}
                  <Field label="Email manzil" error={errors.email}>
                    <div className="sp-iw">
                      <span className="sp-icon"><Mail size={16} /></span>
                      <input className={`sp-input${errors.email ? ' error' : ''}`} type="email" placeholder="email@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} disabled={signup.isPending} />
                    </div>
                  </Field>

                  {/* Phone */}
                  <Field label="Telefon raqam" error={errors.phone}>
                    <div className="sp-iw">
                      <span className="sp-icon"><Phone size={16} /></span>
                      <input className={`sp-input${errors.phone ? ' error' : ''}`} type="tel" placeholder="+998 90 123 45 67" value={form.phone} onChange={(e) => set('phone', formatPhone(e.target.value))} disabled={signup.isPending} />
                    </div>
                  </Field>

                  {/* Password */}
                  <Field label="Parol" error={errors.password}>
                    <div className="sp-iw">
                      <span className="sp-icon"><Lock size={16} /></span>
                      <input className={`sp-input sp-input-pr${errors.password ? ' error' : ''}`} type={showPass ? 'text' : 'password'} placeholder="Kamida 6 ta belgi" value={form.password} onChange={(e) => set('password', e.target.value)} disabled={signup.isPending} />
                      <button type="button" className="sp-eye" onClick={() => setShowPass(!showPass)} tabIndex={-1}>
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </Field>

                  {/* Confirm */}
                  <Field label="Parolni tasdiqlang" error={errors.confirm}>
                    <div className="sp-iw">
                      <span className="sp-icon"><Lock size={16} /></span>
                      <input className={`sp-input sp-input-pr${errors.confirm ? ' error' : ''}`} type={showConfirm ? 'text' : 'password'} placeholder="Parolni qayta kiriting" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} disabled={signup.isPending} onKeyDown={(e) => e.key === 'Enter' && handleStep1()} />
                      <button type="button" className="sp-eye" onClick={() => setShowConfirm(!showConfirm)} tabIndex={-1}>
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </Field>

                  <button className="sp-btn" onClick={handleStep1} disabled={signup.isPending}>
                    {signup.isPending && form.accountType === 'user'
                      ? <><div className="sp-spin" /> Yaratilmoqda...</>
                      : form.accountType === 'org'
                        ? <> Davom etish <ArrowRight size={16} /></>
                        : <><CheckCircle2 size={16} /> Hisob yaratish</>
                    }
                  </button>
                </motion.div>
              ) : (
                <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.26 }}>
                  {/* Org type selector */}
                  <Field label="Tashkilot turi" error={errors.orgType}>
                    <div className="sp-org-types">
                      {(['clinic', 'education'] as const).map((t) => (
                        <button
                          key={t}
                          className={`sp-org-card ${form.orgType === t ? 'selected' : ''}`}
                          onClick={() => set('orgType', t)}
                        >
                          <div className={`sp-org-icon ${form.orgType === t ? 'sel' : 'unsel'}`}>
                            {t === 'clinic' ? <Activity size={20} /> : <Building2 size={20} />}
                          </div>
                          <span className={`sp-org-label ${form.orgType === t ? 'sel' : ''}`}>
                            {t === 'clinic' ? 'Klinika' : "Ta'lim"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </Field>

                  {/* Org name */}
                  <Field label="Tashkilot nomi" error={errors.orgName}>
                    <div className="sp-iw">
                      <span className="sp-icon"><Building2 size={16} /></span>
                      <input className={`sp-input${errors.orgName ? ' error' : ''}`} placeholder="Masalan: MediClinic Tashkent" value={form.orgName} onChange={(e) => set('orgName', e.target.value)} disabled={signup.isPending} />
                    </div>
                  </Field>

                  <div className="sp-btn-row">
                    <button className="sp-btn-back" onClick={() => setStep(1)}>
                      <ArrowLeft size={15} /> Orqaga
                    </button>
                    <button className="sp-btn-main" onClick={submit} disabled={signup.isPending}>
                      {signup.isPending
                        ? <><div className="sp-spin" /> Yaratilmoqda...</>
                        : <><CheckCircle2 size={15} /> Yaratish</>
                      }
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="sp-divider">yoki</div>
            <p className="sp-footer">
              Akkauntingiz bormi? <Link to="/login">Kirish</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
}
