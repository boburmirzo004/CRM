import { useState, useEffect } from 'react';
import { Bell, Search, Globe, ChevronDown, User, Menu, LogOut, Wallet, MessageSquare, X, Check, ArrowRight, ChevronRight, Smartphone, Mail } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../hooks/useApp';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import axiosInstance from '../../api/axios';
import { API } from '../../api/endpoints';
import { format } from 'date-fns';

interface HeaderProps {
  toggleSidebar: () => void;
}

export default function Header({ toggleSidebar }: HeaderProps) {
  const { user, logout } = useAuthStore();
  const { i18n } = useTranslation();
  const { addToast } = useApp();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  // Advanced Notifications State
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const res = await axiosInstance.get(API.SHARED.NOTIFICATIONS);
        if(res.data.success) {
          setNotifications(res.data.results || []);
        }
      } catch (err) {
        console.error('Error fetching header notifications:', err);
      }
    };
    if (user) {
      fetchNotifs();
    }
  }, [user]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    addToast("Til o'zgardi", `Tizim interfeysi tili muvaffaqiyatli ${lng.toUpperCase()} rejimiga o'tkazildi.`, 'success');
  };

  const markAllAsRead = async () => {
    try {
      await axiosInstance.post(`${API.SHARED.NOTIFICATIONS}mark-all-read/`);
      setNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
      addToast("Muvaffaqiyatli", "Barcha bildirishnomalar o'qildi deb belgilandi.", "success");
    } catch (e) {}
  };

  const toggleRead = async (id: string) => {
    try {
      await axiosInstance.patch(`${API.SHARED.NOTIFICATIONS}${id}/read/`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'read' } : n));
    } catch (e) {}
  };

  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = (n.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (n.body || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (activeFilter === 'all') return true;
    if (activeFilter === 'unread') return n.status !== 'read';
    return n.channel === activeFilter;
  });

  const unreadCount = notifications.filter(n => n.status !== 'read').length;

  return (
    <header className="h-20 bg-[var(--bg-card)]/80 backdrop-blur-xl border-b border-[var(--border-card)] flex items-center justify-between px-6 sm:px-10 sticky top-0 z-40">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={toggleSidebar} 
          className="p-2.5 hover:bg-[var(--bg-input)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all lg:hidden"
        >
          <Menu size={20} />
        </button>

        {/* Search Bar */}
        <div className="max-w-md w-full hidden md:block">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors pointer-events-none" size={18} />
            <input 
              type="text" 
              placeholder="Tizim bo'ylab qidirish..." 
              className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded-2xl py-2.5 pl-12 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] transition-all"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 sm:gap-6">
        {/* Language Selector */}
        <div className="hidden sm:flex items-center gap-3 bg-[var(--bg-input)] px-4 py-2 rounded-xl border border-[var(--border-input)]">
          <Globe size={16} className="text-[var(--text-muted)]" />
          <select 
            onChange={(e) => changeLanguage(e.target.value)}
            value={i18n.language}
            className="bg-transparent text-xs font-black text-[var(--text-secondary)] outline-none cursor-pointer appearance-none"
          >
            <option value="uz" className="bg-[var(--bg-card)] text-[var(--text-primary)]">UZ</option>
            <option value="ru" className="bg-[var(--bg-card)] text-[var(--text-primary)]">RU</option>
            <option value="en" className="bg-[var(--bg-card)] text-[var(--text-primary)]">EN</option>
          </select>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
            className="relative p-2.5 bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input-focus)] transition-all group"
          >
            <Bell size={20} className="group-hover:rotate-12 transition-transform" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-600 border-2 border-[var(--bg-card)] rounded-full shadow-[0_0_10px_rgba(225,29,72,0.5)]" />
            )}
          </button>

          {/* Notifications Dropdown Portal */}
          {notifOpen && createPortal(
            <>
              {/* Invisible Click-Outside Backdrop */}
              <div 
                onClick={() => setNotifOpen(false)}
                className="fixed inset-0 bg-transparent z-[99998]"
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99998 }}
              />
              
              <div 
                onClick={(e) => e.stopPropagation()}
                className="bg-[var(--bg-card)] border border-[var(--border-card)] rounded-[24px] shadow-[0_25px_60px_rgba(0,0,0,0.35)] p-5 z-[99999] animate-in fade-in slide-in-from-top-2 duration-200 text-left"
                style={{ 
                  position: 'fixed', 
                  top: '76px', 
                  right: '120px', 
                  width: '420px', 
                  minWidth: '420px', 
                  textAlign: 'left',
                  zIndex: 99999
                }}
              >
                {/* Dropdown Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-divider)', gap: '16px', boxSizing: 'border-box' }}>
                  <span style={{ fontSize: '11px', fontWeight: '900', color: 'var(--text-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                    Bildirishnomalar
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      markAllAsRead();
                      setNotifOpen(false);
                    }}
                    style={{ fontSize: '10px', fontWeight: '800', color: 'var(--color-primary)', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', whiteSpace: 'nowrap' }}
                    className="hover:underline"
                  >
                    Hammasini o'qish
                  </button>
                </div>

                {/* Dropdown List Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px', maxHeight: '280px', overflowY: 'auto', boxSizing: 'border-box' }} className="custom-scrollbar">
                  {notifications.slice(0, 3).map((item) => {
                    const isUnread = item.status !== 'read';
                    const Icon = item.channel === 'sms' ? Smartphone : item.channel === 'email' ? Mail : item.channel === 'push' ? Bell : Globe;
                    const iconColor = item.channel === 'sms' ? '#f59e0b' : item.channel === 'email' ? '#8b5cf6' : 'var(--color-primary)';
                    const iconBg = item.channel === 'sms' ? 'rgba(245, 158, 11, 0.08)' : item.channel === 'email' ? 'rgba(139, 92, 246, 0.08)' : 'var(--color-primary-bg)';
                    
                    return (
                      <div 
                        key={item.id} 
                        onClick={(e) => {
                          e.stopPropagation();
                          if(isUnread) toggleRead(item.id);
                        }}
                        className="transition-all duration-200 border group cursor-pointer"
                        style={{
                          padding: '12px 14px',
                          borderRadius: '16px',
                          backgroundColor: isUnread ? 'rgba(42, 127, 192, 0.04)' : 'rgba(240, 246, 252, 0.2)',
                          border: isUnread ? '1px solid rgba(42, 127, 192, 0.15)' : '1px solid var(--border-input)',
                          display: 'flex',
                          alignItems: 'start',
                          gap: '12px',
                          boxSizing: 'border-box'
                        }}
                      >
                        {/* Icon Container */}
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          backgroundColor: iconBg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          boxSizing: 'border-box'
                        }}>
                          <Icon size={16} style={{ color: iconColor, display: 'block', margin: 0 }} />
                        </div>
                        
                        {/* Content Container */}
                        <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                          <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: '8px' }}>
                            <span style={{ 
                              fontSize: '12px', 
                              fontWeight: '800', 
                              color: 'var(--text-primary)', 
                              lineHeight: '1.2',
                              margin: 0,
                              padding: 0
                            }}>
                              {item.title}
                            </span>
                            {isUnread && (
                              <span style={{ 
                                width: '6px', 
                                height: '6px', 
                                backgroundColor: 'var(--color-primary)', 
                                borderRadius: '50%',
                                marginTop: '4px',
                                flexShrink: 0 
                              }} />
                            )}
                          </div>
                          <p style={{ 
                            fontSize: '10px', 
                            color: 'var(--text-secondary)', 
                            margin: '4px 0 0 0', 
                            padding: 0, 
                            lineHeight: '1.3',
                            fontWeight: '500'
                          }}>
                            {item.body}
                          </p>
                          <span style={{ 
                            fontSize: '9px', 
                            color: 'var(--text-muted)', 
                            margin: '6px 0 0 0', 
                            display: 'block', 
                            fontWeight: '600',
                            lineHeight: '1'
                          }}>
                            {item.created_at ? format(new Date(item.created_at), 'dd.MM.yyyy HH:mm') : ''}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Dropdown Footer Actions */}
                <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border-divider)', marginTop: '14px', boxSizing: 'border-box' }}>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsModalOpen(true);
                      setNotifOpen(false);
                    }}
                    className="w-full transition-all cursor-pointer"
                    style={{
                      width: '100%',
                      padding: '10px 16px',
                      borderRadius: '16px',
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-input)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      boxSizing: 'border-box'
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--color-primary)' }}>Barcha bildirishnomalar</span>
                    <ArrowRight size={14} style={{ color: 'var(--color-primary)' }} />
                  </button>
                </div>
              </div>
            </>,
            document.body
          )}
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-8 bg-[var(--border-divider)] mx-2" />

        {/* Profile Dropdown */}
        <div className="relative">
          <div 
            onClick={(e) => {
              e.stopPropagation();
              setProfileOpen(!profileOpen);
              setNotifOpen(false);
            }}
            className="flex items-center gap-3 group cursor-pointer hover:bg-[var(--bg-input)] p-1.5 sm:pr-4 rounded-2xl transition-all"
          >
            <div className="relative">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[var(--bg-input)] flex items-center justify-center border border-[var(--border-input)] group-hover:border-[var(--border-input-f)] transition-colors shadow-md">
                <User size={20} className="text-[var(--text-secondary)] group-hover:text-[var(--color-primary)] transition-colors" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-[var(--bg-card)] rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
            </div>
            
            <div className="hidden lg:block text-left">
              <div className="text-sm font-black text-[var(--text-primary)] tracking-tight leading-none mb-1 group-hover:text-[var(--color-primary)] transition-colors">
                {user?.username || 'Jasur Karimov'}
              </div>
              <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest leading-none">
                {user?.roles && user.roles.length > 0 ? user.roles[0] : user?.user_type}
              </div>
            </div>
            
            <ChevronDown size={14} className="hidden sm:block text-[var(--text-muted)] group-hover:text-[var(--color-primary)] transition-all group-hover:translate-y-0.5" />
          </div>

          {/* Profile Drawer Portal */}
          {profileOpen && createPortal(
            <>
              {/* Backdrop Overlay */}
              <div 
                onClick={() => setProfileOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99998] animate-in fade-in duration-300"
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99998 }}
              />
              
              {/* Slide-over Panel */}
              <div 
                onClick={(e) => e.stopPropagation()}
                className="bg-[var(--bg-card)] border-l border-[var(--border-card)] shadow-2xl h-full z-[99999] flex flex-col justify-between animate-in slide-in-from-right duration-300 text-left"
                style={{ 
                  position: 'fixed', 
                  top: 0, 
                  right: 0, 
                  bottom: 0,
                  width: '380px', 
                  maxWidth: '100%',
                  zIndex: 99999,
                  textAlign: 'left'
                }}
              >
                {/* Drawer Header */}
                <div className="p-6 border-b border-[var(--border-divider)] flex items-center justify-between bg-gradient-to-r from-[var(--color-primary-bg)]/10 to-transparent">
                  <div>
                    <h3 className="text-base font-black text-[var(--text-primary)]">Profil Markazi</h3>
                    <p className="text-[10px] text-[var(--text-secondary)] font-medium">Shaxsiy profil va sozlamalarni boshqarish</p>
                  </div>
                  <button 
                    onClick={() => setProfileOpen(false)}
                    className="p-2 hover:bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-xl transition-all cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Drawer Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                  {/* Premium User Info Card */}
                  <div 
                    className="relative overflow-hidden group"
                    style={{
                      padding: '20px',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(240, 246, 252, 0.4)',
                      border: '1px solid var(--border-input)',
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      flexWrap: 'nowrap',
                      alignItems: 'center',
                      textAlign: 'center'
                    }}
                  >
                    {/* Background decorative glow */}
                    <div className="absolute -top-12 -left-12 w-24 h-24 bg-[var(--color-primary)]/10 blur-2xl rounded-full transition-all group-hover:scale-150 duration-700 pointer-events-none" />
                    
                    {/* Avatar Container */}
                    <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto 16px', flexShrink: 0 }}>
                      <div style={{ 
                        width: '80px', 
                        height: '80px', 
                        borderRadius: '50%', 
                        background: 'linear-gradient(135deg, var(--color-primary) 0%, #fb7185 100%)', 
                        padding: '3px',
                        boxShadow: '0 8px 20px rgba(42, 127, 192, 0.25)',
                        boxSizing: 'border-box'
                      }}>
                        <div style={{ 
                          width: '100%', 
                          height: '100%', 
                          borderRadius: '50%', 
                          backgroundColor: 'var(--bg-card)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          boxSizing: 'border-box'
                        }}>
                          <User size={36} style={{ color: 'var(--color-primary)', display: 'block', margin: 0 }} />
                        </div>
                      </div>
                      <div style={{ 
                        position: 'absolute', 
                        bottom: '2px', 
                        right: '2px', 
                        width: '16px', 
                        height: '16px', 
                        backgroundColor: '#10b981', 
                        border: '3px solid var(--bg-card)', 
                        borderRadius: '50%', 
                        boxShadow: '0 0 10px rgba(16, 185, 129, 0.6)',
                        boxSizing: 'border-box'
                      }} />
                    </div>

                    {/* Name & Details */}
                    <div style={{ width: '100%', zIndex: 10 }}>
                      <h4 style={{ fontSize: '16px', fontWeight: '900', color: 'var(--text-primary)', margin: '0 0 6px 0', padding: 0, letterSpacing: '-0.02em', lineHeight: '1.2' }}>
                        {user?.full_name || 'Jasur Karimov'}
                      </h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '0 0 14px 0', padding: 0, fontWeight: '600', lineHeight: '1.2' }}>
                        {user?.email || 'boburmirzowork@gmail.com'}
                      </p>
                      
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <span style={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          padding: '3px 10px', 
                          borderRadius: '99px', 
                          fontSize: '10px', 
                          fontWeight: '800', 
                          textTransform: 'uppercase', 
                          letterSpacing: '0.05em', 
                          backgroundColor: 'var(--color-primary-bg)', 
                          color: 'var(--color-primary)', 
                          border: '1px solid rgba(42, 127, 192, 0.15)' 
                        }}>
                          {user?.roles && user.roles.length > 0 ? user.roles[0].toUpperCase() : user?.user_type?.toUpperCase()}
                        </span>
                        <span style={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          padding: '3px 10px', 
                          borderRadius: '99px', 
                          fontSize: '10px', 
                          fontWeight: '800', 
                          textTransform: 'uppercase', 
                          letterSpacing: '0.05em', 
                          backgroundColor: 'var(--bg-input)', 
                          color: 'var(--text-secondary)', 
                          border: '1px solid var(--border-input)' 
                        }}>
                          {user?.org_type === 'clinic' ? 'Klinika' : 'Ta\'lim'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Navigation Items section */}
                  <div className="space-y-3.5">
                    <span style={{ fontSize: '10px', fontWeight: '900', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', paddingLeft: '4px' }}>
                      Asosiy amallar
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {[
                        { label: 'Profil sozlamalari', icon: User, desc: 'Shaxsiy ma\'lumotlar va xavfsizlik', action: () => { navigate('/shared/settings'); setProfileOpen(false); } },
                        { label: 'Tizim Hamyoni', icon: Wallet, desc: 'Klinika balansi va to\'lovlar tarixi', action: () => { navigate('/shared/wallet'); setProfileOpen(false); } },
                        { label: 'Chat yozishmalari', icon: MessageSquare, desc: 'Shifokorlar va xodimlar bilan aloqa', action: () => { navigate('/shared/chat'); setProfileOpen(false); } },
                      ].map((item, idx) => (
                        <button
                          key={idx}
                          onClick={(e) => {
                            e.stopPropagation();
                            item.action();
                          }}
                          className="w-full transition-all duration-300 group cursor-pointer"
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px 16px',
                            borderRadius: '16px',
                            backgroundColor: 'rgba(240, 246, 252, 0.4)',
                            border: '1px solid var(--border-input)',
                            cursor: 'pointer',
                            boxSizing: 'border-box'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
                            {/* Icon Container */}
                            <div style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '12px',
                              backgroundColor: 'var(--bg-input)',
                              border: '1px solid var(--border-input)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              boxSizing: 'border-box'
                            }}>
                              <item.icon size={18} style={{ color: 'var(--color-primary)', display: 'block', margin: 0 }} />
                            </div>
                            {/* Text Container */}
                            <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                              <p style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)', margin: 0, padding: 0, lineHeight: '1.2' }}>{item.label}</p>
                              <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: '4px 0 0 0', padding: 0, lineHeight: '1.2', fontWeight: '500' }}>{item.desc}</p>
                            </div>
                          </div>
                          <ChevronRight size={16} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Drawer Drawer Footer Actions */}
                <div className="p-6 border-t border-[var(--border-divider)] bg-[var(--bg-input)]/20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full transition-all duration-300 group cursor-pointer"
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(239, 68, 68, 0.05)',
                      border: '1px solid rgba(239, 68, 68, 0.1)',
                      cursor: 'pointer',
                      boxSizing: 'border-box'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(239, 68, 68, 0.08)',
                        border: '1px solid rgba(239, 68, 68, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxSizing: 'border-box'
                      }}>
                        <LogOut size={18} style={{ color: '#ef4444', display: 'block', margin: 0 }} />
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: '800', color: '#ef4444', margin: 0, padding: 0 }}>Tizimdan chiqish</span>
                    </div>
                    <ChevronRight size={16} style={{ color: '#ef4444', opacity: 0.6, flexShrink: 0 }} />
                  </button>
                </div>
              </div>
            </>,
            document.body
          )}
        </div>
      </div>

      {/* Notifications Full Modal Window inside a React Portal (document.body) */}
      {isModalOpen && createPortal(
        <div 
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-300"
          style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            backgroundColor: 'rgba(0, 0, 0, 0.6)', 
            backdropFilter: 'blur(8px)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            zIndex: 99999 
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-card)] border border-[var(--border-input)] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 text-left"
            style={{ width: '100%', maxWidth: '672px', textAlign: 'left' }}
          >
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-[var(--border-divider)] flex items-center justify-between bg-gradient-to-r from-[var(--color-primary-bg)]/10 to-transparent">
              <div className="flex items-center gap-3 bg-transparent">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-bg)] flex items-center justify-center text-[var(--color-primary)]">
                  <Bell size={20} className="animate-bounce" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-[var(--text-primary)]">Bildirishnomalar Markazi</h3>
                  <p className="text-xs text-[var(--text-secondary)] font-medium">Barcha tizim yangiliklari va bildirishnomalari</p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-xl transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* Search & Action Bar */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
                  <input 
                    type="text" 
                    placeholder="Bildirishnomalarni qidirish..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded-2xl py-3 pl-12 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all"
                  />
                </div>
                <button 
                  onClick={markAllAsRead}
                  className="px-5 py-3 bg-[var(--bg-input)] border border-[var(--border-input)] hover:border-[var(--color-primary)]/40 hover:bg-[var(--bg-input-focus)] rounded-2xl text-xs font-black text-[var(--text-primary)] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Check size={16} className="text-emerald-500" />
                  <span>Barchasini o'qilgan qilish</span>
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-2 pb-2 border-b border-[var(--border-divider)]">
                {[
                  { id: 'all', label: 'Barchasi' },
                  { id: 'unread', label: 'O\'qilmaganlar' },
                  { id: 'patient', label: 'Bemorlar' },
                  { id: 'payment', label: 'To\'lovlar' },
                  { id: 'system', label: 'Tizim' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      activeFilter === tab.id 
                        ? 'bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary-bg)]/30' 
                        : 'bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-input)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Notifications List */}
              <div className="space-y-4 max-h-[320px] overflow-y-auto custom-scrollbar pr-2">
                {filteredNotifications.length > 0 ? (
                  filteredNotifications.map(item => {
                    const isUnread = item.status !== 'read';
                    return (
                    <div 
                      key={item.id} 
                      onClick={() => { if(isUnread) toggleRead(item.id); }}
                      className={`p-4 rounded-2xl transition-all border cursor-pointer relative group flex gap-4 ${
                        isUnread 
                          ? 'bg-[var(--color-primary-bg)]/10 border-[var(--color-primary)]/20 hover:bg-[var(--color-primary-bg)]/20' 
                          : 'bg-[var(--bg-input)]/20 border-[var(--border-input)] hover:border-[var(--border-input-f)]'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        item.channel === 'email' ? 'bg-purple-500/10 text-purple-500' :
                        item.channel === 'sms' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-blue-500/10 text-blue-500'
                      }`}>
                        {item.channel === 'sms' ? <Smartphone size={18} /> : item.channel === 'email' ? <Mail size={18} /> : <Bell size={18} />}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className={`text-sm font-black truncate leading-tight ${isUnread ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                            {item.title}
                          </h4>
                          <span className="text-[10px] text-[var(--text-muted)] shrink-0 font-medium">{item.created_at ? format(new Date(item.created_at), 'HH:mm') : ''}</span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed break-words">{item.body}</p>
                      </div>

                      {isUnread && (
                        <div className="absolute right-4 bottom-4 w-2 h-2 bg-[var(--color-primary)] rounded-full shadow-[0_0_8px_var(--color-primary)]" />
                      )}
                    </div>
                  )})
                ) : (
                  <div className="text-center py-12 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-[var(--bg-input)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
                      <Bell size={24} />
                    </div>
                    <p className="text-sm font-bold text-[var(--text-secondary)]">Bildirishnomalar topilmadi</p>
                    <p className="text-xs text-[var(--text-muted)]">Qidiruv yoki filtrlash shartlarini o'zgartirib ko'ring</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
