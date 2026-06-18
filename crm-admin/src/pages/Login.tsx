import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, LogIn, RefreshCw, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: { name: string; role: string; org_type: string; avatar: string }) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('admin@crm.uz');
  const [password, setPassword] = useState('admin123');
  const [selectedRole, setSelectedRole] = useState('shared'); // 'shared', 'clinic', 'education'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Iltimos, barcha maydonlarni toldiring.');
      return;
    }

    setLoading(true);
    setError('');

    // Clear any stale tokens so a previous expired session can't block login.
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_refresh_token');

    try {
      const { default: api } = await import('../api/axios');
      const res = await api.post('/auth/login/', {
        email,
        password
      });

      const { data } = res.data;
      
      // API returns access and refresh tokens inside 'tokens' object
      localStorage.setItem('admin_access_token', data.tokens.access);
      if (data.tokens.refresh) {
        localStorage.setItem('admin_refresh_token', data.tokens.refresh);
      }

      const userName = data.user.first_name
        ? `${data.user.first_name} ${data.user.last_name || ''}`.trim()
        : data.user.email || 'Admin';

      const userData = {
        name: userName,
        role: (data.user.user_type === 'superuser' || data.user.user_type === 'super_admin' || data.user.is_superuser)
          ? 'SuperAdmin'
          : 'Admin',
        // org_type is returned inside data.user (not top-level)
        org_type: data.user.org_type || selectedRole || 'shared',
        avatar: userName.charAt(0).toUpperCase(),
      };

      onLoginSuccess(userData);

    } catch (err: any) {
      setError('Login failed: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ maxWidth: '440px', background: 'var(--bg-1)', border: '1px solid var(--border-1)', position: 'relative', overflow: 'hidden' }}>
        
        {/* Ambient background light */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          left: '-50px',
          width: '150px',
          height: '150px',
          background: 'var(--primary)',
          filter: 'blur(80px)',
          opacity: 0.15,
          pointerEvents: 'none'
        }} />

        <div className="auth-logo">
          <div style={{ 
            background: 'var(--primary-soft)', 
            width: '64px', 
            height: '64px', 
            borderRadius: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 16px',
            border: '1px solid rgba(225, 29, 72, 0.3)',
            boxShadow: '0 8px 30px rgba(225, 29, 72, 0.2)'
          }}>
            <ShieldCheck size={36} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-0)' }}>CRM Command Portal</h2>
          <p style={{ color: 'var(--text-3)', fontSize: '13px', marginTop: '4px' }}>SaaS Enterprise Management Gateway</p>
        </div>

        {error && (
          <div style={{
            background: 'var(--red-soft)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: 'var(--text-1)',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px'
          }}>
            <AlertCircle size={16} style={{ color: 'var(--red)' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div className="input-group">
            <label className="input-label" style={{ fontSize: '11px', fontWeight: 700 }}>PORTAL SELECTION</label>
            <select 
              className="input select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', color: 'var(--text-0)', fontWeight: 600 }}
            >
              <option value="shared">👑 SuperAdmin Portal (Global Control)</option>
              <option value="clinic">🏥 Clinic Admin Portal (Al-Hayat)</option>
              <option value="education">🎓 Education Admin Portal (TIS)</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label" style={{ fontSize: '11px', fontWeight: 700 }}>ADMIN USERNAME / EMAIL</label>
            <div className="input-with-icon" style={{ position: 'relative' }}>
              <Mail size={14} className="icon" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)' }} />
              <input 
                type="email" 
                className="input" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@crm.uz"
                style={{ paddingLeft: '38px', background: 'var(--bg-2)' }} 
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" style={{ fontSize: '11px', fontWeight: 700 }}>SECURE ACCESS KEY</label>
            <div className="input-with-icon" style={{ position: 'relative' }}>
              <Lock size={14} className="icon" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)' }} />
              <input 
                type="password" 
                className="input" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ paddingLeft: '38px', background: 'var(--bg-2)' }} 
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ 
              width: '100%', 
              height: '42px', 
              marginTop: '10px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '8px',
              fontWeight: 700
            }}
            disabled={loading}
          >
            {loading ? (
              <RefreshCw size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <LogIn size={18} />
            )}
            {loading ? 'Authenticating Gateway...' : 'Access Command Center'}
          </button>
        </form>

        <div className="auth-divider">SECURE SYSTEM</div>
        <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-4)' }}>
          Unauthorized access is monitored and logged to secure endpoints.
        </p>
      </div>
    </div>
  );
}
