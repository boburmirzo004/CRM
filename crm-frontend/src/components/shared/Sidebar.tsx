import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Calendar, ClipboardList, 
  Settings, MessageSquare, LogOut, ChevronLeft,
  GraduationCap, BookOpen, Clock, Activity, Wallet,
  ShieldCheck, Zap, Heart, Book, GraduationCap as StudentIcon,
  Building2, FileText
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import { cn } from '../UI';

interface SidebarProps {
  isOpen: boolean;
  toggle: () => void;
}

export default function Sidebar({ isOpen, toggle }: SidebarProps) {
  const { logout, user } = useAuthStore();
  const { t } = useTranslation();

  const role = user?.user_type || user?.role || 'admin';
  const orgType = user?.org_type || 'clinic';

  const isSuperAdmin = role === 'super_admin' || role === 'superadmin';

  // Agar user teacher, student, edu_admin bo'lsa, albatta ta'limga kiradi
  const isEdu = !isSuperAdmin && (['teacher', 'student', 'edu_admin'].includes(role) || orgType === 'education');

  // Navigation logic based on role and orgType
  const getLinks = () => {
    // Super Admin
    if (isSuperAdmin) {
      return [
        { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Admin Dashboard' },
        { to: '/clinic/dashboard', icon: Activity, label: 'Klinika' },
        { to: '/clinic/patients', icon: Users, label: 'Bemorlar' },
        { to: '/clinic/analytics', icon: ClipboardList, label: 'Klinika Analitika' },
        { to: '/education/dashboard', icon: GraduationCap, label: "Ta'lim" },
        { to: '/education/students', icon: BookOpen, label: 'Talabalar' },
        { to: '/education/analytics', icon: Activity, label: "Ta'lim Analitika" },
      ];
    }
    // Education Module
    if (isEdu) {
      if (role === 'student') {
        return [
          { to: '/education/dashboard', icon: LayoutDashboard, label: 'Mening O\'qishim' },
          { to: '/education/courses', icon: BookOpen, label: 'Kurslarim' },
          { to: '/education/timetable', icon: Calendar, label: 'Dars Jadvali' },
          { to: '/education/attendance', icon: Clock, label: 'Davomatim' },
          { to: '/education/grades', icon: ClipboardList, label: 'Baholarim' },
        ];
      }
      return [
        { to: '/education/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
        { to: '/education/students', icon: GraduationCap, label: t('nav.students') },
        { to: '/education/courses', icon: BookOpen, label: 'Kurslar' },
        { to: '/education/timetable', icon: Calendar, label: 'Dars Jadvali' },
        { to: '/education/attendance', icon: Clock, label: t('nav.attendance') },
        { to: '/education/grades', icon: ClipboardList, label: 'Baholar' },
        { to: '/education/analytics', icon: Activity, label: 'Analitika' },
      ];
    }

    // Clinic Module (Default)
    if (role === 'patient') {
      return [
        { to: '/clinic/dashboard', icon: LayoutDashboard, label: 'Mening Dashbordim' },
        { to: '/clinic/appointments', icon: Calendar, label: 'Mening Uchrashuvlarim' },
        { to: '/clinic/prescriptions', icon: ClipboardList, label: 'Retseptlarim' },
        { to: '/clinic/history', icon: Activity, label: 'Kasallik Tarixi' },
      ];
    }
    return [
      { to: '/clinic/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
      { to: '/clinic/patients', icon: Users, label: t('nav.patients') },
      { to: '/clinic/appointments', icon: Calendar, label: t('nav.appointments') },
      { to: '/clinic/prescriptions', icon: ClipboardList, label: 'Retseptlar' },
      { to: '/clinic/medical-records', icon: FileText, label: 'Tibbiy Hujjatlar' },
      { to: '/clinic/analytics', icon: Activity, label: 'Analitika' },
    ];
  };

  const sharedLinks = [
    { to: '/shared/chat', icon: MessageSquare, label: 'Chat' },
    { to: '/shared/wallet', icon: Wallet, label: 'Hamyon' },
    { to: '/shared/settings', icon: Settings, label: t('nav.settings') },
  ];

  const links = getLinks();

  const getRoleBadge = () => {
    if (role === 'super_admin' || role === 'superadmin') return { label: 'Super Admin', icon: ShieldCheck };
    if (role === 'patient') return { label: 'Bemor', icon: Heart };
    if (role === 'student') return { label: "O'quvchi", icon: StudentIcon };
    if (role === 'doctor') return { label: 'Shifokor', icon: Activity };
    if (role === 'teacher') return { label: "O'qituvchi", icon: Book };
    return { label: 'Administrator', icon: ShieldCheck };
  };

  const roleInfo = getRoleBadge();

  return (
    <aside className={cn(
      "relative bg-[var(--bg-card)] border-r border-[var(--border-card)] transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] flex flex-col z-50",
      isOpen ? "w-72" : "w-24"
    )}>
      {/* Header / Logo */}
      <div className={cn("p-8 flex items-center justify-between relative", !isOpen && "p-6 justify-center")}>
        {isOpen ? (
          <div className="flex items-center gap-3 transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-h)] flex items-center justify-center shadow-xl shadow-[var(--color-primary-bg)]/30">
              {isSuperAdmin ? <Building2 className="text-white" size={22} /> : <ShieldCheck className="text-white" size={24} />}
            </div>
            <div>
              <span className="text-lg font-black tracking-tighter text-[var(--text-primary)]">{isSuperAdmin ? 'ADMIN' : 'BURGUNDY'}</span>
              <div className="flex items-center gap-1 text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-widest mt-0.5">
                <Zap size={10} fill="currentColor" /> {isSuperAdmin ? 'Super Admin' : !isEdu ? 'Medical' : 'Edu'} System
              </div>
            </div>
          </div>
        ) : (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-h)] flex items-center justify-center shadow-xl shadow-[var(--color-primary-bg)]/30">
            {isSuperAdmin ? <Building2 className="text-white" size={22} /> : <ShieldCheck className="text-white" size={24} />}
          </div>
        )}

        <button 
          onClick={toggle} 
          className={cn(
            "absolute -right-3 top-20 w-6 h-12 bg-[var(--bg-card)] border border-[var(--border-input)] rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)] transition-all z-50 cursor-pointer",
            !isOpen && "rotate-180"
          )}
        >
          <ChevronLeft size={14} />
        </button>
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 px-4 py-6 space-y-8 overflow-y-auto custom-scrollbar relative", !isOpen && "px-2")}>
        <div>
          {isOpen && (
            <div className="px-4 mb-4 text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em]">
              Asosiy Bo'limlar
            </div>
          )}
          <div className="space-y-1">
            {links.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => cn(
                  "group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 relative overflow-hidden",
                  isActive 
                    ? "bg-[var(--bg-sidebar-act)] text-[var(--text-sidebar-a)] border border-[var(--border-input)]/20" 
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)]",
                  !isOpen && "justify-center px-0 gap-0"
                )}
              >
                {({ isActive }) => (
                  <>
                    <link.icon size={22} className={cn("transition-transform duration-300 group-hover:scale-110", isActive ? "text-[var(--text-sidebar-a)]" : "text-[var(--text-muted)]")} />
                    {isOpen && <span className="font-bold text-sm tracking-tight">{link.label}</span>}
                    {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[var(--color-primary)] rounded-full shadow-[0_0_10px_var(--color-primary-bg)]" />}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          {isOpen && (
            <div className="px-4 mb-4 text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em]">
              Umumiy Resurslar
            </div>
          )}
          <div className="space-y-1">
            {sharedLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => cn(
                  "group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300",
                  isActive 
                    ? "bg-[var(--bg-sidebar-act)] text-[var(--text-sidebar-a)] border border-[var(--border-input)]/20" 
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)]",
                  !isOpen && "justify-center px-0 gap-0"
                )}
              >
                {({ isActive }) => (
                  <>
                    <link.icon size={22} className={cn("transition-transform duration-300 group-hover:scale-110", isActive ? "text-[var(--text-sidebar-a)]" : "text-[var(--text-muted)]")} />
                    {isOpen && <span className="font-bold text-sm tracking-tight">{link.label}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      {/* Role Info / Profile Peek */}
      {isOpen && (
        <div className="mx-4 mb-4 p-4 rounded-3xl bg-[var(--bg-input)] border border-[var(--border-input)] relative overflow-hidden">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-card)] border border-[var(--border-input)] flex items-center justify-center text-[var(--color-primary)]">
                <roleInfo.icon size={20} />
              </div>
              <div>
                <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest">{roleInfo.label}</div>
                <div className="text-xs font-black text-[var(--text-primary)] truncate max-w-[120px]">{user?.name || user?.full_name || 'Mehmon'}</div>
              </div>
           </div>
        </div>
      )}

      {/* Footer */}
      <div className="p-6 border-t border-[var(--border-card)] bg-[var(--bg-input)]/30">
        <button 
          onClick={logout}
          className={cn(
            "w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-[var(--text-secondary)] hover:bg-rose-500/10 hover:text-rose-500 transition-all duration-300 group cursor-pointer",
            !isOpen && "justify-center px-0 gap-0"
          )}
        >
          <LogOut size={22} className="group-hover:rotate-12 transition-transform" />
          {isOpen && <span className="font-bold text-sm tracking-tight">{t('nav.logout')}</span>}
        </button>
      </div>
    </aside>
  );
}
