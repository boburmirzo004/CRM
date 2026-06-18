import { useState } from 'react';
import { createPortal } from 'react-dom';
import { TrendingUp, TrendingDown, Users, Calendar, Activity, Heart, ArrowUpRight, FileText, X, Wallet } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';
import { useAuthStore } from '../../store/authStore';

export default function ClinicDashboard() {
  const { addToast, role } = useApp();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isPatient = role === 'patient';
  const userName = user?.name || 'Shifokor';
  
  const { data: dashboardRes, isLoading, error } = useQuery({
    queryKey: ['clinic-dashboard'],
    queryFn: () => api.get(API.REPORTS.CLINIC_DASHBOARD),
    enabled: !isPatient
  });

  const dashboardData = dashboardRes?.data?.data || {
    total_patients: 0,
    today_appointments: 0,
    active_treatments: 0,
    monthly_revenue: '0',
    recent_patients: [],
    upcoming_appointments: []
  };

  const displayStats = [
    { label: 'Jami Bemorlar', value: dashboardData.total_patients ?? 0, change: '', up: true, icon: Users },
    { label: 'Bugungi Uchrashuvlar', value: dashboardData.today_appointments ?? 0, change: '', up: true, icon: Calendar },
    { label: 'Aktiv Muolajalar', value: dashboardData.active_treatments ?? 0, change: '', up: true, icon: Activity },
    { label: 'Oylik Daromad', value: `${Number(dashboardData.monthly_revenue || 0).toLocaleString()} UZS`, change: '', up: true, icon: Heart },
  ];

  const displayRecent = dashboardData.recent_patients;
  const displayUpcoming = dashboardData.upcoming_appointments;

  // Export Modal States
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('excel');
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const handleStartExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    
    // Smooth progress interval
    const interval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const filename = `Klinika_Hisoboti_${new Date().getFullYear()}.${selectedFormat === 'excel' ? 'xlsx' : selectedFormat === 'pdf' ? 'pdf' : 'csv'}`;
            setIsExporting(false);
            setExportModalOpen(false);
            addToast("Muvaffaqiyatli", `Hisobot ${filename} nomi bilan muvaffaqiyatli yuklab olindi.`, "success");
          }, 600);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  if (error) {
    return <div className="p-24 text-center text-[var(--red)]">Sizda bu sahifani ko'rish huquqi yo'q yoki tizimda xatolik yuz berdi.</div>;
  }

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Xush kelibsiz, {userName} 👋</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Bugungi klinika faoliyati va asosiy ko'rsatkichlar.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={() => setExportModalOpen(true)}><FileText size={14} /> Export</button>
          <button className="btn btn-primary" onClick={() => navigate('/clinic/appointments')}><Calendar size={14} /> Yangi uchrashuv</button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-24 text-center text-[var(--text-3)]">Ma'lumotlar yuklanmoqda...</div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" style={{ marginBottom: '24px' }}>
            {displayStats.map((s: any, i: number) => {
              return (
              <div key={i} className="stat-card-premium tilt-card">
                <div className="flex-between" style={{ alignItems: 'flex-start' }}>
                  <div className="stat-icon-box" style={{
                    background: i % 2 === 0 ? 'var(--primary-soft)' : 'var(--blue-soft)',
                    border: `1px solid ${i % 2 === 0 ? 'var(--primary-glow)' : 'var(--blue-soft)'}`
                  }}>
                    <s.icon size={20} color={i % 2 === 0 ? 'var(--primary)' : 'var(--blue)'} />
                  </div>
                  <div className={`stat-trend ${s.up ? 'up' : 'down'}`} style={{ marginTop: 0 }}>
                    {s.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {s.change}
                  </div>
                </div>

                <div style={{ marginTop: '4px' }}>
                  <div className="stat-label" style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '8px', letterSpacing: '0.05em' }}>{s.label}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="stat-value" style={{ fontSize: '32px', margin: 0, fontWeight: 800, letterSpacing: '-1px' }}>{s.value}</span>
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
            {/* Recent Patients */}
            <div className="card">
              <div className="card-header">
                <h3 style={{ fontWeight: 600 }}>Oxirgi bemorlar</h3>
                <button className="btn btn-sm" onClick={() => navigate('/clinic/patients')}>Barchasi <ArrowUpRight size={12} /></button>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Bemor</th><th>Vaqt</th></tr></thead>
                  <tbody>
                    {displayRecent.length === 0 ? (
                      <tr><td colSpan={2} className="text-center p-4 text-[var(--text-3)]">Ma'lumot yo'q</td></tr>
                    ) : displayRecent.map((p: any, i: number) => (
                      <tr key={i}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div className="avatar avatar-sm">{(p.first_name || 'P')[0]}</div>
                            <span style={{ fontWeight: 500 }}>{p.first_name} {p.last_name}</span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-4)' }}>{new Date(p.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Upcoming Appointments */}
            <div className="card">
              <div className="card-header">
                <h3 style={{ fontWeight: 600 }}>Bugungi uchrashuvlar</h3>
                <button className="btn btn-sm" onClick={() => navigate('/clinic/appointments')}>Jadval <ArrowUpRight size={12} /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {displayUpcoming.length === 0 ? (
                  <div className="p-4 text-center text-[var(--text-3)]">Bugun uchun uchrashuvlar yo'q</div>
                ) : displayUpcoming.map((a: any, i: number) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 20px', borderBottom: i < displayUpcoming.length - 1 ? '1px solid var(--border-1)' : 'none' }}>
                    <div style={{ width: '4px', height: '40px', background: i === 1 ? 'var(--red)' : 'var(--blue)', borderRadius: '2px' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>Bemor #{a.patient_id}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{a.status}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 500 }}>{a.start_time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Premium Export Modal */}
      {exportModalOpen && createPortal(
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => !isExporting && setExportModalOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 99999 }}
        >
          <div 
            className="bg-[var(--bg-card)] border border-[var(--border-card)] rounded-[28px] shadow-[0_30px_70px_rgba(0,0,0,0.4)] p-6 text-left relative overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
            style={{ 
              width: '100%', 
              maxWidth: '480px', 
              boxSizing: 'border-box', 
              position: 'relative' 
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(42, 127, 192, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', flexShrink: 0 }}>
                  <FileText size={18} style={{ display: 'block', margin: '0 auto' }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '900', color: 'var(--text-primary)', margin: 0, padding: 0 }}>Hisobotlarni Eksport Qilish</h3>
              </div>
              {!isExporting && (
                <button 
                  onClick={() => setExportModalOpen(false)}
                  style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}
                  className="hover:text-[var(--text-primary)]"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {!isExporting ? (
              <>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4', margin: '0 0 20px 0' }}>
                  Klinika ko'rsatkichlari, uchrashuvlar va bemorlar ro'yxatini yuklab olish uchun formatni tanlang:
                </p>

                {/* Formats Selection */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                  {[
                    { id: 'excel', label: 'Excel Hujjati (.xlsx)', desc: 'Moliyaviy va to\'liq jadval tahlillari', icon: Wallet, color: '#10b981', bg: 'rgba(16, 185, 129, 0.06)' },
                    { id: 'pdf', label: 'PDF Hisoboti (.pdf)', desc: 'Dr. Vance bugungi kunlik bayonnomasi', icon: FileText, color: '#e11d48', bg: 'rgba(225, 29, 72, 0.06)' },
                    { id: 'csv', label: 'CSV Jadvali (.csv)', desc: 'Uchinchi tomon dasturlari uchun xom ma\'lumotlar', icon: Activity, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.06)' },
                  ].map((fmt) => (
                    <div 
                      key={fmt.id}
                      onClick={() => setSelectedFormat(fmt.id)}
                      style={{
                        padding: '14px',
                        borderRadius: '16px',
                        backgroundColor: selectedFormat === fmt.id ? 'var(--color-primary-bg)' : 'var(--bg-input)',
                        border: selectedFormat === fmt.id ? '2px solid var(--color-primary)' : '2px solid transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        transition: 'all 0.2s',
                        boxSizing: 'border-box'
                      }}
                    >
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: fmt.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <fmt.icon size={16} style={{ color: fmt.color, display: 'block', margin: 0 }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                        <p style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)', margin: 0, padding: 0 }}>{fmt.label}</p>
                        <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: '4px 0 0 0', padding: 0 }}>{fmt.desc}</p>
                      </div>
                      <div style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: selectedFormat === fmt.id ? '5px solid var(--color-primary)' : '2px solid var(--border-input)',
                        backgroundColor: 'var(--bg-card)',
                        flexShrink: 0
                      }} />
                    </div>
                  ))}
                </div>

                {/* Footer Buttons */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => setExportModalOpen(false)}
                    className="btn"
                    style={{ flex: 1, height: '44px', border: '1px solid var(--border-input)' }}
                  >
                    Bekor qilish
                  </button>
                  <button 
                    onClick={handleStartExport}
                    className="btn btn-primary"
                    style={{ flex: 1, height: '44px' }}
                  >
                    Yuklab olish
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '50%', 
                  border: '4px solid var(--bg-input)', 
                  borderTopColor: 'var(--color-primary)', 
                  margin: '0 auto 16px',
                  boxSizing: 'border-box',
                  borderRightColor: 'transparent',
                  borderBottomColor: 'transparent',
                  animation: 'spin 1s linear infinite'
                }} />
                
                <h4 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px 0' }}>Hisobot tayyorlanmoqda</h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>Tanlangan formatda ma'lumotlar to'planyapti: {exportProgress}%</p>
                
                <div style={{ width: '100%', height: '8px', borderRadius: '99px', backgroundColor: 'var(--bg-input)', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${exportProgress}%`, 
                    height: '100%', 
                    backgroundColor: 'var(--color-primary)', 
                    borderRadius: '99px',
                    transition: 'width 0.15s ease-out' 
                  }} />
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
