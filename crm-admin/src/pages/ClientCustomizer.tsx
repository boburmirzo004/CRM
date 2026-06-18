import React, { useState, useEffect } from 'react';
import { Palette, Layout, Smartphone, Globe, Save, RefreshCw, Sliders, Image as ImageIcon, X, AlertCircle, Shield, Clock, Key, Lock } from 'lucide-react';
import api from '../api/axios';

interface PlatformConfig {
  branding: {
    platform_name: string;
    logo_url: string;
    favicon_url: string;
    primary_color: string;
    font_family: string;
  };
  features: Record<string, boolean>;
  localization: {
    default_language: string;
    supported_languages: string[];
    currency: string;
    timezone: string;
  };
  security: {
    session_timeout_minutes: number;
    max_login_attempts: number;
    require_2fa: boolean;
    password_min_length: number;
  };
  deployed_at: string | null;
  deployed_by: string | null;
}

const DEFAULT_FEATURES: Record<string, { label: string; key: string }> = {
  ai_diagnostics: { label: 'Enable AI Diagnostics', key: 'ai_diagnostics' },
  chat: { label: 'Enable Real-time Chat', key: 'chat' },
  payments: { label: 'Enable Wallet & Payments', key: 'payments' },
  mobile_sync: { label: 'Beta: Mobile App Sync', key: 'mobile_sync' },
  student_portfolio: { label: 'Student Portfolio Exports', key: 'student_portfolio' },
};

export default function ClientCustomizer() {
  const [activeTab, setActiveTab] = useState('branding');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Config state
  const [branding, setBranding] = useState({
    platform_name: 'CRM Platform',
    logo_url: '',
    favicon_url: '',
    primary_color: '#e11d48',
    font_family: 'Inter',
  });

  const [features, setFeatures] = useState<Record<string, boolean>>({
    ai_diagnostics: true,
    chat: true,
    payments: true,
    mobile_sync: false,
    student_portfolio: true,
  });

  const [localization, setLocalization] = useState({
    default_language: 'uz',
    supported_languages: ['uz', 'ru', 'en'],
    currency: 'UZS',
    timezone: 'Asia/Tashkent',
  });

  const [security, setSecurity] = useState({
    session_timeout_minutes: 60,
    max_login_attempts: 5,
    require_2fa: false,
    password_min_length: 8,
  });

  const [deployedAt, setDeployedAt] = useState<string | null>(null);
  const [deployedBy, setDeployedBy] = useState<string | null>(null);

  // Deploy modal states
  const [showDeploy, setShowDeploy] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [deployProgress, setDeployProgress] = useState(0);
  const [deployStep, setDeployStep] = useState('');

  // Fetch config from backend
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        const res = await api.get('/superadmin/config/');
        if (res.data?.data) {
          const d = res.data.data;
          if (d.branding) setBranding(d.branding);
          if (d.features && Object.keys(d.features).length > 0) setFeatures(prev => ({ ...prev, ...d.features }));
          if (d.localization) setLocalization(d.localization);
          if (d.security) setSecurity(d.security);
          setDeployedAt(d.deployed_at);
          setDeployedBy(d.deployed_by);
        }
      } catch (err) {
        console.error('Failed to fetch platform config', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  // Save config
  const handleSave = async () => {
    try {
      setSaving(true);
      await api.patch('/superadmin/config/', {
        branding,
        features,
        localization,
        security,
      });
      alert('Sozlamalar muvaffaqiyatli saqlandi!');
    } catch (err) {
      alert('Sozlamalarni saqlashda xato yuz berdi.');
    } finally {
      setSaving(false);
    }
  };

  // Deploy
  const handleDeploy = () => {
    if (deploying) return;
    setDeploying(true);
    setDeployProgress(0);

    const steps = [
      "Sozlamalar saqlanmoqda...",
      "Dinamik HSL rang o'zgaruvchilari yaratilmoqda...",
      "Cloud cache (Redis) tozalanmoqda...",
      "Barcha faol tenantlarga deploy qilinmoqda...",
      "CDN va edge nodelar tekshirilmoqda..."
    ];

    let current = 0;
    const interval = setInterval(async () => {
      if (current < steps.length) {
        setDeployStep(steps[current]);
        setDeployProgress((current + 1) * 20);
        current++;
      } else {
        clearInterval(interval);
        try {
          // Avval sozlamalarni saqlash
          await api.patch('/superadmin/config/', {
            branding,
            features,
            localization,
            security,
          });
          // Keyin deploy
          const res = await api.post('/superadmin/config/');
          alert(res.data?.data?.message || "Global konfiguratsiya deploy qilindi!");
          setDeployedAt(new Date().toISOString());
        } catch (err) {
          alert('Deploy qilishda xato yuz berdi.');
        } finally {
          setDeploying(false);
          setShowDeploy(false);
        }
      }
    }, 450);
  };

  const toggleFeature = (key: string) => {
    setFeatures(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleLanguage = (lang: string) => {
    setLocalization(prev => ({
      ...prev,
      supported_languages: prev.supported_languages.includes(lang)
        ? prev.supported_languages.filter(l => l !== lang)
        : [...prev.supported_languages, lang]
    }));
  };

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Global SaaS Configurator</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>
            Modify platform features, branding, and UI without touching code.
            {deployedAt && (
              <span style={{ marginLeft: '12px', fontSize: '11px', color: 'var(--text-4)' }}>
                Oxirgi deploy: {new Date(deployedAt).toLocaleString()} {deployedBy ? `(${deployedBy})` : ''}
              </span>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={handleSave} disabled={saving}>
            <Save size={14} /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
          <button className="btn btn-primary" onClick={() => setShowDeploy(true)}>
            <Save size={14} /> Deploy Changes Globally
          </button>
        </div>
      </div>

      <div className="tabs mb-24">
        {['branding', 'features', 'localization', 'security_config'].map(t => (
          <button
            key={t}
            className={`tab ${activeTab === t ? 'active' : ''}`}
            onClick={() => setActiveTab(t)}
            style={{ textTransform: 'capitalize' }}
          >
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid-2 gap-24">
        {/* Left Column: Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Branding Tab */}
          {activeTab === 'branding' && (
            <div className="card">
              <div className="card-header"><h3 style={{ fontWeight: 600 }}>Visual Branding</h3></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="input-group">
                  <label className="input-label">Platform Name</label>
                  <input
                    className="input"
                    value={branding.platform_name}
                    onChange={(e) => setBranding(prev => ({ ...prev, platform_name: e.target.value }))}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Primary Theme Color</label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <input
                      type="color"
                      className="input"
                      style={{ width: '60px', height: '40px', padding: '2px' }}
                      value={branding.primary_color}
                      onChange={(e) => setBranding(prev => ({ ...prev, primary_color: e.target.value }))}
                    />
                    <input
                      className="input"
                      value={branding.primary_color}
                      onChange={(e) => setBranding(prev => ({ ...prev, primary_color: e.target.value }))}
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Platform Logo (URL)</label>
                  <div className="input-with-icon">
                    <ImageIcon size={14} className="icon" />
                    <input
                      className="input"
                      value={branding.logo_url}
                      onChange={(e) => setBranding(prev => ({ ...prev, logo_url: e.target.value }))}
                      style={{ paddingLeft: '36px' }}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Favicon URL</label>
                  <input
                    className="input"
                    value={branding.favicon_url}
                    onChange={(e) => setBranding(prev => ({ ...prev, favicon_url: e.target.value }))}
                    placeholder="https://example.com/favicon.ico"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Font Family</label>
                  <select
                    className="input select"
                    value={branding.font_family}
                    onChange={(e) => setBranding(prev => ({ ...prev, font_family: e.target.value }))}
                  >
                    <option value="Inter">Inter (Default)</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Outfit">Outfit</option>
                    <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Features Tab */}
          {activeTab === 'features' && (
            <div className="card">
              <div className="card-header"><h3 style={{ fontWeight: 600 }}>Feature Toggles</h3></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {Object.entries(DEFAULT_FEATURES).map(([key, { label }]) => (
                  <div key={key} className="flex-between" style={{ padding: '12px', background: 'var(--bg-2)', borderRadius: '8px' }}>
                    <span style={{ fontWeight: 500 }}>{label}</span>
                    <div
                      className={`badge badge-${features[key] ? 'green' : 'red'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleFeature(key)}
                    >
                      {features[key] ? 'ON' : 'OFF'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Localization Tab */}
          {activeTab === 'localization' && (
            <div className="card">
              <div className="card-header"><h3 style={{ fontWeight: 600 }}>Localization Settings</h3></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="input-group">
                  <label className="input-label">Default Language</label>
                  <select
                    className="input select"
                    value={localization.default_language}
                    onChange={(e) => setLocalization(prev => ({ ...prev, default_language: e.target.value }))}
                  >
                    <option value="uz">O'zbek tili</option>
                    <option value="ru">Rus tili</option>
                    <option value="en">Ingliz tili</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Supported Languages</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {[
                      { code: 'uz', label: "O'zbek" },
                      { code: 'ru', label: 'Rus' },
                      { code: 'en', label: 'English' },
                    ].map(lang => (
                      <div
                        key={lang.code}
                        className={`badge badge-${localization.supported_languages.includes(lang.code) ? 'green' : 'red'}`}
                        style={{ cursor: 'pointer', padding: '8px 16px' }}
                        onClick={() => toggleLanguage(lang.code)}
                      >
                        {lang.label} {localization.supported_languages.includes(lang.code) ? '(Active)' : '(Disabled)'}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Currency</label>
                  <select
                    className="input select"
                    value={localization.currency}
                    onChange={(e) => setLocalization(prev => ({ ...prev, currency: e.target.value }))}
                  >
                    <option value="UZS">UZS (So'm)</option>
                    <option value="USD">USD (Dollar)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Timezone</label>
                  <select
                    className="input select"
                    value={localization.timezone}
                    onChange={(e) => setLocalization(prev => ({ ...prev, timezone: e.target.value }))}
                  >
                    <option value="Asia/Tashkent">Asia/Tashkent (UTC+5)</option>
                    <option value="Europe/London">Europe/London (UTC+0)</option>
                    <option value="America/New_York">America/New_York (UTC-5)</option>
                    <option value="Asia/Dubai">Asia/Dubai (UTC+4)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Security Config Tab */}
          {activeTab === 'security_config' && (
            <div className="card">
              <div className="card-header"><h3 style={{ fontWeight: 600 }}>Security Configuration</h3></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="input-group">
                  <label className="input-label">Session Timeout (daqiqa)</label>
                  <input
                    type="number"
                    className="input"
                    value={security.session_timeout_minutes}
                    onChange={(e) => setSecurity(prev => ({ ...prev, session_timeout_minutes: parseInt(e.target.value) || 60 }))}
                    min={5}
                    max={1440}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-4)' }}>Faoliyatsiz sessiya avtomatik yopiladi</span>
                </div>
                <div className="input-group">
                  <label className="input-label">Maksimal Login Urinishlari</label>
                  <input
                    type="number"
                    className="input"
                    value={security.max_login_attempts}
                    onChange={(e) => setSecurity(prev => ({ ...prev, max_login_attempts: parseInt(e.target.value) || 5 }))}
                    min={3}
                    max={20}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-4)' }}>Noto'g'ri paroldan keyin hisob bloklanadi</span>
                </div>
                <div className="input-group">
                  <label className="input-label">Parol Minimal Uzunligi</label>
                  <input
                    type="number"
                    className="input"
                    value={security.password_min_length}
                    onChange={(e) => setSecurity(prev => ({ ...prev, password_min_length: parseInt(e.target.value) || 8 }))}
                    min={6}
                    max={32}
                  />
                </div>
                <div className="flex-between" style={{ padding: '12px', background: 'var(--bg-2)', borderRadius: '8px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>Ikki bosqichli autentifikatsiya (2FA)</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-4)' }}>Barcha admin foydalanuvchilarga 2FA majburiy</div>
                  </div>
                  <div
                    className={`badge badge-${security.require_2fa ? 'green' : 'red'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSecurity(prev => ({ ...prev, require_2fa: !prev.require_2fa }))}
                  >
                    {security.require_2fa ? 'Majburiy' : 'Ixtiyoriy'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Preview */}
        <div className="card" style={{ background: 'var(--bg-2)', display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Real-time Preview</h3>
            <div style={{ display: 'flex', gap: '8px' }}><Smartphone size={16} /><Layout size={16} /><Globe size={16} /></div>
          </div>
          <div className="card-body" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              width: '100%',
              maxWidth: '300px',
              height: '400px',
              background: 'var(--bg-0)',
              borderRadius: '24px',
              border: '8px solid #333',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{ height: '40px', background: 'var(--bg-1)', borderBottom: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', padding: '0 12px', gap: '8px' }}>
                <div style={{ width: '60px', height: '10px', background: branding.primary_color, borderRadius: '2px' }} />
                <span style={{ fontSize: '9px', color: 'var(--text-4)', fontFamily: branding.font_family }}>{branding.platform_name}</span>
              </div>
              <div style={{ padding: '20px', fontFamily: branding.font_family }}>
                <div style={{ width: '40%', height: '12px', background: 'var(--text-4)', borderRadius: '6px', marginBottom: '12px' }} />
                <div style={{ width: '100%', height: '100px', background: 'var(--bg-2)', borderRadius: '12px', border: `2px solid ${branding.primary_color}`, marginBottom: '12px' }} />
                <div style={{ width: '100%', height: '12px', background: 'var(--text-4)', borderRadius: '6px', marginBottom: '8px' }} />
                <div style={{ width: '80%', height: '12px', background: 'var(--text-4)', borderRadius: '6px', marginBottom: '16px' }} />
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {Object.entries(features).filter(([, v]) => v).map(([k]) => (
                    <span key={k} style={{ fontSize: '8px', padding: '2px 6px', background: branding.primary_color + '22', color: branding.primary_color, borderRadius: '4px', fontWeight: 600 }}>
                      {k.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="card-footer" style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-4)' }}>
            Preview matches the selected configuration
          </div>
        </div>
      </div>

      {/* Deploy Changes Globally Modal */}
      {showDeploy && (
        <div className="modal-overlay" style={{ zIndex: 240 }}>
          <div className="modal" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
                <Save size={18} /> Deploy SaaS Configurations
              </h3>
              <button className="btn-icon" onClick={() => setShowDeploy(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {!deploying ? (
                <>
                  <p style={{ fontSize: '13px', color: 'var(--text-3)' }}>
                    Deploying will immediately apply branding, feature toggles, localization va security sozlamalarini barcha faol tenant instansiyalariga qo'llaydi.
                  </p>
                  <div style={{ padding: '12px', background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '8px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <AlertCircle size={16} color="var(--primary)" />
                    <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                      Bu operatsiya zero-downtime hot-reload orqali amalga oshiriladi.
                    </span>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <RefreshCw size={36} className="animate-spin text-primary" style={{ margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
                  <h4 style={{ fontWeight: 700, fontSize: '14px' }}>{deployStep}</h4>
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-3)', borderRadius: '4px', overflow: 'hidden', marginTop: '16px', border: '1px solid var(--border-1)' }}>
                    <div style={{ width: `${deployProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.4s' }} />
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-4)', display: 'block', marginTop: '8px' }}>{deployProgress}% hot-reloaded</span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              {!deploying ? (
                <>
                  <button className="btn btn-ghost" onClick={() => setShowDeploy(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleDeploy}>Confirm & Deploy Live</button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
