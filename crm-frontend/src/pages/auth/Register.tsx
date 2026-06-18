import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Activity, User, Building2 } from 'lucide-react';

export default function RegisterPage({ onRegister, onSwitchToLogin }: { onRegister: () => void, onSwitchToLogin: () => void }) {
  const [showPass, setShowPass] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    workspace: 'clinic'
  });

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-logo">
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, var(--primary), var(--bg-hover))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 0 20px var(--primary-glow)' }}>
            <Activity size={24} color="white" />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-0)', letterSpacing: '-0.5px' }}>Ro'yxatdan o'tish</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '8px', fontSize: '14px' }}>Boshlash uchun ma'lumotlaringizni kiriting</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="input-group">
            <label className="input-label">To'liq ism</label>
            <div className="input-with-icon">
              <User size={16} className="icon" />
              <input className="input" placeholder="Ismingizni kiriting" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ paddingLeft: '36px' }} />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Email manzil</label>
            <div className="input-with-icon">
              <Mail size={16} className="icon" />
              <input className="input" placeholder="you@example.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} style={{ paddingLeft: '36px' }} />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Yo'nalishni tanlang</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                className={`btn ${formData.workspace === 'clinic' ? 'btn-primary' : ''}`} 
                style={{ flex: 1 }}
                onClick={() => setFormData({...formData, workspace: 'clinic'})}
              >
                <Activity size={14} /> Klinika
              </button>
              <button 
                className={`btn ${formData.workspace === 'education' ? 'btn-primary' : ''}`} 
                style={{ flex: 1 }}
                onClick={() => setFormData({...formData, workspace: 'education'})}
              >
                <Building2 size={14} /> Ta'lim
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Parol</label>
            <div className="input-with-icon" style={{ position: 'relative' }}>
              <Lock size={16} className="icon" />
              <input className="input" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} style={{ paddingLeft: '36px', paddingRight: '40px' }} />
              <button className="btn-icon" style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)' }} onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button className="btn btn-primary btn-lg btn-full" onClick={onRegister} style={{ marginTop: '8px' }}>
            Hisob yaratish <ArrowRight size={18} />
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--text-3)' }}>
          Akkauntingiz bormi? <a href="#" onClick={(e) => { e.preventDefault(); onSwitchToLogin(); }} style={{ color: 'var(--primary)', fontWeight: 600 }}>Kirish</a>
        </p>
      </div>
    </div>
  );
}
