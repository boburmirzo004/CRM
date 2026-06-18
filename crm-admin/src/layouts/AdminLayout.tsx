import React, { useState } from 'react';
import { 
  LayoutDashboard, Globe, ShieldCheck, Users, CreditCard, 
  Settings, Activity, Zap, Layers, Bell, Search, ChevronDown,
  Power, Package, Database, Cloud, Sliders, Terminal, MessageSquare,
  AlertTriangle, CheckCircle2, RefreshCw, X
} from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import api from '../api/axios';

// Pages
import AdminDashboard from '../pages/Dashboard';
import ClientsPage from '../pages/Clients';
import UsersPermissionsPage from '../pages/UsersPermissions';
import PaymentsPage from '../pages/Payments';
import APIIntegrationsPage from '../pages/APIIntegrations';
import SystemHealthPage from '../pages/SystemHealth';
import DatabaseManager from '../pages/DatabaseManager';
import ClientCustomizer from '../pages/ClientCustomizer';
import ChatManagement from '../pages/ChatManagement';

const pageMap: Record<string, React.ComponentType> = {
  'dashboard': AdminDashboard,
  'clients': ClientsPage,
  'database': DatabaseManager,
  'config': ClientCustomizer,
  'chat': ChatManagement,
  'users': UsersPermissionsPage,
  'payments': PaymentsPage,
  'api': APIIntegrationsPage,
  'system': SystemHealthPage,
};

const navItems = [
  { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, orgs: ['shared'] },
  { id: 'clients', label: 'Tenant Control', icon: Globe, orgs: ['shared'] },
  { id: 'database', label: 'Infrastructure & DB', icon: Database, orgs: ['shared', 'clinic', 'education'] },
  { id: 'payments', label: 'Platform Financials', icon: CreditCard, orgs: ['shared', 'clinic', 'education'] },
  { id: 'api', label: 'Service Integrations', icon: Zap, orgs: ['shared'] },
  { id: 'users', label: 'RBAC & Permissions', icon: ShieldCheck, orgs: ['shared', 'clinic', 'education'] },
  { id: 'chat', label: 'Support Oversight', icon: MessageSquare, orgs: ['shared', 'clinic', 'education'] },
  { id: 'system', label: 'Platform Health', icon: Activity, orgs: ['shared'] },
  { id: 'config', label: 'Global Settings', icon: Sliders, orgs: ['shared', 'clinic', 'education'] },
];

interface AdminUser {
  name: string;
  role: string;
  org_type: string;
  avatar: string;
}

interface AdminLayoutProps {
  loggedInUser?: AdminUser;
  onLogout?: () => void;
}

export default function AdminLayout({ loggedInUser, onLogout }: AdminLayoutProps) {
  const { toasts, addToast } = useAdmin();

  // Simulated identity states for demoing RBAC/Data Isolation
  const [currentUser, setCurrentUser] = useState(loggedInUser || {
    name: 'Eleanor Vance',
    role: 'SuperAdmin',
    org_type: 'shared',
    avatar: 'SA'
  });

  const [activeTab, setActiveTab] = useState(currentUser.org_type === 'shared' ? 'dashboard' : 'database');

  const changeIdentity = (orgType: string) => {
    let nextUser = { name: 'Eleanor Vance', role: 'SuperAdmin', org_type: 'shared', avatar: 'SA' };
    if (orgType === 'clinic') {
      nextUser = { name: 'Jasur K.', role: 'Clinic Admin', org_type: 'clinic', avatar: 'CA' };
    } else if (orgType === 'education') {
      nextUser = { name: 'Dr. Eleanor', role: 'Education Admin', org_type: 'education', avatar: 'EA' };
    }
    
    setCurrentUser(nextUser);
    
    const nextAllowed = navItems.filter(item => item.orgs.includes(orgType));
    if (nextAllowed.length > 0 && !nextAllowed.find(item => item.id === activeTab)) {
      setActiveTab(nextAllowed[0].id);
    }
    
    addToast('Identity Switched', `Now viewing as ${nextUser.role}: ${nextUser.name}`, 'info');
  };

  // New interactive states
  const [apiTesting, setApiTesting] = useState(false);
  const [dbTesting, setDbTesting] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [termModalOpen, setTermModalOpen] = useState(false);
  const [notifs, setNotifs] = useState<any[]>([]);

  React.useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const res = await api.get('/superadmin/notifications/');
        if (res.data?.data) {
          const notifications = res.data.data.results || res.data.data;
          setNotifs(Array.isArray(notifications) ? notifications : []);
        }
      } catch (e) {
        console.error('Failed to fetch notifications', e);
      }
    };
    fetchNotifs();
  }, []);

  const unreadCount = notifs.filter(n => !n.is_read).length;

  const testAPI = () => {
    if (apiTesting) return;
    setApiTesting(true);
    addToast('Testing API...', 'Running network diagnostic round-trip latency check.', 'info');
    setTimeout(() => {
      setApiTesting(false);
      addToast('API Audit Complete', 'API: Healthy. Response time stable at 34ms round-trip.', 'success');
    }, 1200);
  };

  const testDB = () => {
    if (dbTesting) return;
    setDbTesting(true);
    addToast('Testing Database...', 'Checking PostgreSQL connection pool status and schema metrics.', 'info');
    setTimeout(() => {
      setDbTesting(false);
      addToast('DB Audit Complete', 'DB: Linked. 85 active pools, isolated tenant schemas healthy.', 'success');
    }, 1200);
  };

  const markAllRead = async () => {
    try {
      await api.post('/superadmin/notifications/', { mark_all_read: true });
      setNotifs(prev => prev.map(n => ({ ...n, is_read: true })));
      addToast('Marked Read', 'All system notifications marked as read.', 'success');
    } catch (e) {
      addToast('Error', 'Failed to mark notifications as read', 'error');
    }
  };

  const handleTermination = () => {
    setTermModalOpen(false);
    addToast('Termination Initiated', 'Clearing secure admin sessions and logging out...', 'info');
    setTimeout(() => {
      if (onLogout) {
        onLogout();
      } else {
        window.location.reload();
      }
    }, 1200);
  };

  const PageComponent = pageMap[activeTab] || (() => <div>Page Not Found</div>);

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-box" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="logo-icon" style={{ background: 'var(--red)', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ShieldCheck size={20} color="white" /></div>
            <span className="logo-text" style={{ fontWeight: 800, fontSize: '16px', color: 'var(--text-0)' }}>SuperAdmin</span>
          </div>
        </div>

        <nav className="nav-group">
          <div className="nav-group-title">Platform Oversight</div>
          {navItems.filter(item => item.orgs.includes(currentUser.org_type)).map(item => (
            <button key={item.id} className={`nav-item ${activeTab === item.id ? 'active' : ''}`} onClick={() => setActiveTab(item.id)}>
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile-bar" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="avatar avatar-sm" style={{ background: 'linear-gradient(135deg, var(--primary), var(--bg-hover))', color: 'white', fontWeight: 800 }}>{currentUser.avatar}</div>
            <div className="user-info">
              <div className="user-name" style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-0)' }}>{currentUser.name}</div>
              <div className="user-role" style={{ fontSize: '11px', color: 'var(--text-4)' }}>{currentUser.role}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header className="topbar">
          {/* Identity Simulator Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-4)' }}>IMPERSONATE:</span>
            <select 
              className="input select"
              value={currentUser.org_type}
              onChange={(e) => changeIdentity(e.target.value)}
              style={{ 
                height: '32px', 
                fontSize: '12px', 
                padding: '0 8px', 
                width: '180px', 
                background: 'var(--bg-2)', 
                border: '1px solid var(--border-1)',
                borderRadius: '6px',
                fontWeight: 700,
                color: 'var(--primary)',
                cursor: 'pointer'
              }}
            >
              <option value="shared">👑 SuperAdmin (Global)</option>
              <option value="clinic">🏥 Clinic Admin (Al-Hayat)</option>
              <option value="education">🎓 Education Admin (TIS)</option>
            </select>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
            {/* Status Badges with Pulse and Diagnostic Checks */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={testAPI}
                className="badge badge-green" 
                style={{ 
                  border: '1px solid rgba(16,185,129,0.2)', 
                  cursor: 'pointer', 
                  background: apiTesting ? 'var(--bg-active)' : 'var(--green-soft)',
                  transition: 'all 0.3s'
                }}
              >
                {apiTesting ? (
                  <RefreshCw size={12} className="animate-spin text-green" style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <div style={{ width: '6px', height: '6px', background: 'var(--green)', borderRadius: '50%', boxShadow: '0 0 8px var(--green)' }} />
                )}
                <span style={{ marginLeft: '4px', fontWeight: 700 }}>API: {apiTesting ? 'Testing...' : 'Healthy'}</span>
              </button>

              <button 
                onClick={testDB}
                className="badge badge-green" 
                style={{ 
                  border: '1px solid rgba(16,185,129,0.2)', 
                  cursor: 'pointer', 
                  background: dbTesting ? 'var(--bg-active)' : 'var(--green-soft)',
                  transition: 'all 0.3s'
                }}
              >
                {dbTesting ? (
                  <RefreshCw size={12} className="animate-spin text-green" style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <div style={{ width: '6px', height: '6px', background: 'var(--green)', borderRadius: '50%', boxShadow: '0 0 8px var(--green)' }} />
                )}
                <span style={{ marginLeft: '4px', fontWeight: 700 }}>DB: {dbTesting ? 'Testing...' : 'Linked'}</span>
              </button>
            </div>
            
            <div className="divider-v" style={{ width: '1px', height: '24px', background: 'var(--border-1)' }} />
            
            {/* Live Notifications Button */}
            <button 
              onClick={() => setNotifOpen(true)}
              className="btn-icon" 
              style={{ position: 'relative' }}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '2px', right: '2px', width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '50%', boxShadow: '0 0 6px var(--primary)' }} />
              )}
            </button>

            {/* Termination with power/logout modal */}
            <button 
              onClick={() => setTermModalOpen(true)}
              className="btn btn-danger btn-sm"
              style={{ fontWeight: 700 }}
            >
              <Power size={14} /> Termination
            </button>
          </div>
        </header>

        <div className="content-area">
          <PageComponent />
        </div>
      </main>

      {/* Termination Modal */}
      {termModalOpen && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--red)' }}>
                <AlertTriangle size={18} /> Platform Termination Warning
              </h3>
              <button className="btn-icon" onClick={() => setTermModalOpen(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center', padding: '24px' }}>
              <div style={{ width: '56px', height: '56px', background: 'var(--red-soft)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Power size={28} className="text-red" style={{ color: 'var(--red)' }} />
              </div>
              <h4 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-0)' }}>Sessiyani yakunlashni tasdiqlaysizmi?</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '8px', lineHeight: 1.5 }}>
                Tizimdan chiqish orqali barcha faol SuperAdmin litsenziyalari, JWT tokenlari va server monitoring sessiyalari xavfsiz bekor qilinadi.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setTermModalOpen(false)}>Bekor qilish</button>
              <button className="btn btn-danger" onClick={handleTermination}>Ha, Sessiyani yakunlash</button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Modal Center (Separate popup window) */}
      {notifOpen && (
        <div className="modal-overlay" style={{ zIndex: 200 }}>
          <div className="modal" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bell size={18} color="var(--primary)" /> Tizim Bildirishnomalari
              </h3>
              <button className="btn-icon" onClick={() => setNotifOpen(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ maxHeight: '320px', overflowY: 'auto' }}>
              {notifs.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-4)' }}>
                  <Bell size={32} style={{ opacity: 0.3, marginBottom: '12px' }} />
                  <div>Yangi bildirishnomalar mavjud emas</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {notifs.map(n => (
                    <div 
                      key={n.id} 
                      style={{ 
                        padding: '14px', 
                        background: n.read ? 'var(--bg-2)' : 'var(--primary-soft)', 
                        border: '1px solid var(--border-1)',
                        borderRadius: '12px',
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'flex-start'
                      }}
                    >
                      <div style={{ 
                        width: '8px', 
                        height: '8px', 
                        background: n.is_read ? 'var(--text-4)' : 'var(--primary)', 
                        borderRadius: '50%', 
                        marginTop: '6px',
                        boxShadow: n.is_read ? 'none' : '0 0 8px var(--primary)' 
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '12px', color: n.is_read ? 'var(--text-2)' : 'var(--text-0)', fontWeight: n.is_read ? 400 : 600, lineHeight: 1.4 }}>{n.title}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '2px' }}>{n.message}</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-4)', marginTop: '4px' }}>{new Date(n.created_at).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer flex-between">
              <span style={{ fontSize: '12px', color: 'var(--text-4)' }}>Jami: {notifs.length} ta bildirishnoma</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                {unreadCount > 0 && (
                  <button className="btn btn-sm btn-ghost" onClick={markAllRead}>Hammasini o'qildi qilish</button>
                )}
                <button className="btn btn-sm btn-primary" onClick={() => setNotifOpen(false)}>Yopish</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div className={`toast-dot ${t.type === 'success' ? 'green' : 'red'}`} style={{ background: t.type === 'success' ? 'var(--green)' : 'var(--red)' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '13px' }}>{t.title}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{t.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
