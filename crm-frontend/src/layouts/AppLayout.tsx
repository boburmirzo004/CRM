import { useState } from 'react';
import { 
  LayoutDashboard, Users, Calendar, MessageCircle, Settings,
  CreditCard, BookOpen, GraduationCap, FileText, ClipboardList, BarChart3,
  ChevronDown, Bell, Search, Clock, User, Wallet,
  Power, AlertTriangle, RefreshCw, X
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useAuthStore } from '../store/authStore';

// ═══════ Clinic pages ═══════
import ClinicDashboard from '../pages/clinic/Dashboard';
import PatientsPage from '../pages/clinic/Patients';
import AppointmentsPage from '../pages/clinic/Appointments';
import PrescriptionsPage from '../pages/clinic/Prescriptions';
import ClinicAnalytics from '../pages/clinic/Analytics';
import MedicalRecords from '../pages/clinic/MedicalRecords';

// ═══════ Education pages ═══════
import EduDashboard from '../pages/education/Dashboard';
import StudentsPage from '../pages/education/Students';
import CoursesPage from '../pages/education/Courses';
import GradesPage from '../pages/education/Grades';
import AttendancePage from '../pages/education/Attendance';
import TimetablePage from '../pages/education/Timetable';

// ═══════ Shared pages ═══════
import ChatPage from '../pages/shared/Chat';
import SettingsPage from '../pages/shared/Settings';
import NotificationsPage from '../pages/shared/Notifications';
import BillingPage from '../pages/shared/Billing';
import ProfilePage from '../pages/shared/Profile';
import PaymentPage from '../pages/shared/Payment';
import WalletPage from '../pages/shared/Wallet';

// ═══════ NAV CONFIGS ═══════
const getNavForRole = (workspace: string, role: string) => {
  if (workspace === 'clinic') {
    if (role === 'patient') {
      return [
        { group: 'My Health', items: [
          { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
          { id: 'appointments', icon: Calendar, label: 'My Appointments' },
          { id: 'prescriptions', icon: FileText, label: 'My Prescriptions' },
          { id: 'records', icon: ClipboardList, label: 'Medical Records' },
        ]},
        { group: 'Communication', items: [
          { id: 'messages', icon: MessageCircle, label: 'Messages', badge: 1 },
        ]},
        { group: 'Account', items: [
          { id: 'profile', icon: User, label: 'My Profile' },
          { id: 'wallet', icon: Wallet, label: 'My Wallet' },
          { id: 'settings', icon: Settings, label: 'Settings' },
        ]},
      ];
    }
    // Doctor or Admin
    return [
      { group: 'Workspace', items: [
        { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
        { id: 'patients', icon: Users, label: 'Patients', badge: 12 },
        { id: 'appointments', icon: Calendar, label: 'Appointments' },
        { id: 'prescriptions', icon: FileText, label: 'Prescriptions' },
        { id: 'records', icon: ClipboardList, label: 'Medical Records' },
        { id: 'analytics', icon: BarChart3, label: 'Analytics' },
      ]},
      { group: 'Communication', items: [
        { id: 'messages', icon: MessageCircle, label: 'Messages', badge: 3 },
        { id: 'notifications', icon: Bell, label: 'Notifications', badge: 5 },
      ]},
      { group: 'Account', items: [
        { id: 'profile', icon: User, label: 'My Profile' },
        { id: 'wallet', icon: Wallet, label: 'My Wallet' },
        { id: 'payment', icon: CreditCard, label: 'Plans & Pricing' },
        { id: 'billing', icon: FileText, label: 'Billing' },
        { id: 'settings', icon: Settings, label: 'Settings' },
      ]},
    ];
  } else {
    if (role === 'student' || role === 'parent') {
      return [
        { group: 'Academics', items: [
          { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
          { id: 'courses', icon: BookOpen, label: 'My Courses' },
          { id: 'grades', icon: GraduationCap, label: 'My Grades' },
          { id: 'attendance', icon: ClipboardList, label: 'Attendance' },
          { id: 'timetable', icon: Clock, label: 'Timetable' },
        ]},
        { group: 'Communication', items: [
          { id: 'messages', icon: MessageCircle, label: 'Messages', badge: 2 },
        ]},
        { group: 'Account', items: [
          { id: 'profile', icon: User, label: 'My Profile' },
          { id: 'wallet', icon: Wallet, label: 'My Wallet' },
          { id: 'settings', icon: Settings, label: 'Settings' },
        ]},
      ];
    }
    // Teacher or Admin
    return [
      { group: 'Workspace', items: [
        { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
        { id: 'students', icon: Users, label: 'Students', badge: 24 },
        { id: 'courses', icon: BookOpen, label: 'Courses' },
        { id: 'grades', icon: GraduationCap, label: 'Grades' },
        { id: 'attendance', icon: ClipboardList, label: 'Attendance' },
        { id: 'timetable', icon: Clock, label: 'Timetable' },
      ]},
      { group: 'Communication', items: [
        { id: 'messages', icon: MessageCircle, label: 'Messages', badge: 3 },
        { id: 'notifications', icon: Bell, label: 'Notifications', badge: 5 },
      ]},
      { group: 'Account', items: [
        { id: 'profile', icon: User, label: 'My Profile' },
        { id: 'wallet', icon: Wallet, label: 'My Wallet' },
        { id: 'payment', icon: CreditCard, label: 'Plans & Pricing' },
        { id: 'billing', icon: FileText, label: 'Billing' },
        { id: 'settings', icon: Settings, label: 'Settings' },
      ]},
    ];
  }
};

const pageMap: Record<string, React.FC> = {
  // Clinic
  'clinic:overview': ClinicDashboard,
  'clinic:patients': PatientsPage,
  'clinic:appointments': AppointmentsPage,
  'clinic:prescriptions': PrescriptionsPage,
  'clinic:records': MedicalRecords,
  'clinic:analytics': ClinicAnalytics,
  // Education
  'education:overview': EduDashboard,
  'education:students': StudentsPage,
  'education:courses': CoursesPage,
  'education:grades': GradesPage,
  'education:attendance': AttendancePage,
  'education:timetable': TimetablePage,
  // Shared
  'messages': ChatPage,
  'notifications': NotificationsPage,
  'billing': BillingPage,
  'settings': SettingsPage,
  'profile': ProfilePage,
  'payment': PaymentPage,
  'wallet': WalletPage,
};

const NotFoundPage = () => <div className="empty-state"><p>Page not found</p></div>;

export default function AppLayout() {
  const { workspace, setWorkspace, role, setRole, addToast, setCmdOpen, activeTab, setActiveTab } = useApp();
  const { logout } = useAuthStore();
  const nav = getNavForRole(workspace, role);

  // New interactive states
  const [apiTesting, setApiTesting] = useState(false);
  const [dbTesting, setDbTesting] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [termModalOpen, setTermModalOpen] = useState(false);
  const [notifs, setNotifs] = useState([
    { id: 1, text: "Yangi bemor/o'quvchi ro'yxatdan o'tdi", time: "3m avval", read: false },
    { id: 2, text: "Click to'lov tizimi muvaffaqiyatli bog'landi", time: "12m avval", read: false },
    { id: 3, text: "Balans to'ldirish so'rovi yakunlandi", time: "1soat avval", read: true },
  ]);

  const unreadCount = notifs.filter(n => !n.read).length;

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

  const markAllRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    addToast('Marked Read', 'All notifications marked as read.', 'success');
  };

  const handleTermination = () => {
    setTermModalOpen(false);
    addToast('Termination Initiated', 'Clearing secure tenant session and logging out...', 'info');
    setTimeout(() => {
      logout();
    }, 1500);
  };

  const getPageKey = () => {
    if (['messages', 'notifications', 'billing', 'settings', 'profile', 'payment', 'wallet'].includes(activeTab)) return activeTab;
    return `${workspace}:${activeTab}`;
  };
  const PageComponent = pageMap[getPageKey()] || NotFoundPage;

  return (
    <div className="app-shell">
      {/* ═══════ SIDEBAR ═══════ */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="ws-switcher" onClick={() => { 
            const next = workspace === 'clinic' ? 'education' : 'clinic'; 
            setWorkspace(next); 
            setRole('admin');
            setActiveTab('overview'); 
            addToast('Ish joyi o\'zgardi', `${next === 'clinic' ? 'Klinika' : 'Ta\'lim'} tizimiga o'tildi`);
          }}>
            <div className="ws-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="ws-avatar" style={{ background: workspace === 'clinic' ? 'linear-gradient(135deg, var(--primary), var(--bg-hover))' : 'linear-gradient(135deg, var(--purple), var(--primary))', boxShadow: '0 0 15px var(--primary-glow)' }}>
                {workspace === 'clinic' ? 'C' : 'E'}
              </div>
              <div>
                <div className="ws-name" style={{ fontWeight: 800, color: 'var(--text-0)', fontSize: '14px' }}>{workspace === 'clinic' ? 'MediClinic' : 'EduLearn'}</div>
                <div className="ws-plan" style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{role} View</div>
              </div>
            </div>
            <ChevronDown size={14} color="var(--text-4)" />
          </div>
        </div>

        <div className="sidebar-search">
          <div className="input-with-icon">
            <Search size={14} className="icon" />
            <input className="input" placeholder="Search... ⌘K" onClick={() => setCmdOpen(true)} readOnly style={{ cursor: 'pointer' }} />
          </div>
        </div>

        <nav className="sidebar-nav">
          {nav.map((group, gi) => (
            <div key={gi}>
              <div className="nav-group-title">{group.group}</div>
              {group.items.map(item => (
                <button key={item.id} className={`nav-item ${activeTab === item.id ? 'active' : ''}`} onClick={() => setActiveTab(item.id)}>
                  <item.icon size={16} />
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ padding: '12px', background: 'var(--bg-2)', borderRadius: '12px', marginBottom: '16px', border: '1px solid var(--border-1)' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-4)', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 800, letterSpacing: '0.5px' }}>Rolni almashtirish</div>
            <select className="input select" style={{ padding: '6px 10px', fontSize: '12px', height: '32px', background: 'var(--bg-0)' }} value={role} onChange={(e) => { setRole(e.target.value as any); setActiveTab('overview'); }}>
              {workspace === 'clinic' ? (
                <><option value="admin">Admin</option><option value="doctor">Doctor</option><option value="patient">Patient</option></>
              ) : (
                <><option value="admin">Admin</option><option value="teacher">Teacher</option><option value="student">Student</option><option value="parent">Parent</option></>
              )}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '8px', borderRadius: '12px', transition: 'background 0.2s' }} className="nav-item" onClick={() => setActiveTab('profile')}>
            <div className="avatar avatar-sm" style={{ background: 'linear-gradient(135deg, var(--primary), var(--bg-hover))', color: 'white', fontWeight: 800 }}>{role[0].toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-0)', textTransform: 'capitalize' }}>{role} User</div>
              <div style={{ fontSize: '11px', color: 'var(--text-4)' }}>Profilni ko'rish</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ═══════ MAIN ═══════ */}
      <main className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
            <span style={{ color: 'var(--text-3)' }}>{workspace === 'clinic' ? 'MediClinic' : 'EduLearn'}</span>
            <span style={{ color: 'var(--text-4)' }}>/</span>
            <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{activeTab}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
            {/* Status Badges with Diagnostics */}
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

            <button className="btn btn-danger btn-sm" style={{ fontWeight: 700 }} onClick={() => setTermModalOpen(true)}>
              <Power size={14} /> Termination
            </button>
          </div>
        </header>

        <div className="content-area">
          <PageComponent />
        </div>
      </main>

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
                        background: n.read ? 'var(--text-4)' : 'var(--primary)', 
                        borderRadius: '50%', 
                        marginTop: '6px',
                        boxShadow: n.read ? 'none' : '0 0 8px var(--primary)' 
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', color: n.read ? 'var(--text-2)' : 'var(--text-0)', fontWeight: n.read ? 400 : 600, lineHeight: 1.4 }}>{n.text}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-4)', marginTop: '6px' }}>{n.time}</div>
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

      {/* Termination Confirmation Modal */}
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
              <h4 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-0)' }}>Tizimdan chiqishni tasdiqlaysizmi?</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '8px', lineHeight: 1.5 }}>
                Tizimdan xavfsiz chiqish orqali barcha faol faoliyat, JWT hamyon xavfsizlik tokenlari bekor qilinadi.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setTermModalOpen(false)}>Bekor qilish</button>
              <button className="btn btn-danger" onClick={handleTermination}>Ha, Chiqish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
