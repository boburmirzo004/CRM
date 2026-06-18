import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, GraduationCap, Clock, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useAuthStore } from '../../store/authStore';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';

export default function EduDashboard() {
  const { addToast, role } = useApp();
  const user = useAuthStore(s => s.user);
  const isStudent = role === 'student' || role === 'parent';
  const userName = user?.name || user?.full_name || 'Ustoz';

  const { data: dashboardRes, isLoading } = useQuery({
    queryKey: ['edu-dashboard'],
    queryFn: async () => {
      const res = await api.get(API.REPORTS.EDU_DASHBOARD);
      return res.data?.data || res.data || {};
    },
    staleTime: 3 * 60 * 1000,
  });

  const d = dashboardRes || {};

  const adminStats = [
    { label: 'Jami Talabalar', value: d.total_students ?? 0, change: '', up: true, icon: Users },
    { label: 'Aktiv Guruhlar', value: d.active_groups ?? 0, change: '', up: true, icon: BookOpen },
    { label: "Davomat (%)", value: d.avg_attendance_rate != null ? `${d.avg_attendance_rate}%` : '—', change: '', up: true, icon: GraduationCap },
    { label: 'Oylik Tushum', value: d.monthly_revenue != null ? `${Number(d.monthly_revenue).toLocaleString()} UZS` : '—', change: '', up: true, icon: Clock },
  ];

  const topStudents: any[] = d.top_students || [];
  const upcomingLectures: any[] = d.upcoming_lessons || d.today_lessons || [];

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>
            {isStudent ? (role === 'parent' ? "Farzandim o'quvi" : "Mening akademik portalim") : `Xush kelibsiz, ${userName} 👋`}
          </h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>
            {isStudent ? "Akademik muvaffaqiyatlaringiz va jadvalingiz" : "Ta'lim portali — bugungi akademik ko'rsatkichlar."}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={() => addToast('Hisobot', 'Akademik hisobot tayyorlanmoqda...', 'info')}>
            <GraduationCap size={14} /> Hisobot
          </button>
          {!isStudent && (
            <button className="btn btn-primary" onClick={() => addToast("Guruh", "Yangi guruh yaratish uchun Kurslar bo'limiga o'ting", 'info')}>
              <BookOpen size={14} /> Yangi kurs
            </button>
          )}
        </div>
      </div>

      {/* Loading state */}
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px', gap: '12px' }}>
          <Loader2 size={28} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
          <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Ta'lim ma'lumotlari yuklanmoqda...</span>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            {adminStats.map((s, i) => (
              <div key={i} className="stat-card-premium tilt-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: i % 2 === 0 ? 'var(--purple-soft)' : 'var(--cyan-soft)',
                    border: `1px solid ${i % 2 === 0 ? 'var(--purple-glow, rgba(139,92,246,0.2))' : 'var(--cyan-soft)'}`
                  }}>
                    <s.icon size={20} color={i % 2 === 0 ? 'var(--purple)' : 'var(--cyan)'} />
                  </div>
                  <div className={`stat-trend ${s.up ? 'up' : 'down'}`} style={{ marginTop: 0, fontSize: '11px' }}>
                    {s.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {s.change || '—'}
                  </div>
                </div>
                <div style={{ marginTop: '16px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                    {s.label}
                  </div>
                  <div style={{ fontSize: '30px', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-1px' }}>
                    {s.value}
                  </div>
                </div>
                <div style={{ marginTop: '16px', height: '4px', background: 'var(--bg-input)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: '65%', height: '100%', background: i % 2 === 0 ? 'var(--purple)' : 'var(--cyan)' }} />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
            {/* Top Students */}
            <div className="card">
              <div className="card-header">
                <h3 style={{ fontWeight: 600 }}>Eng Yaxshi Talabalar</h3>
                <button className="btn" onClick={() => addToast("Ko'rish", "Barcha talabalar", 'info')} style={{ fontSize: '12px', height: '32px', padding: '0 12px' }}>Barchasi</button>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Talaba</th>
                      <th>Guruh</th>
                      <th>Baho</th>
                      <th>Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topStudents.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                          Ma'lumot mavjud emas
                        </td>
                      </tr>
                    ) : topStudents.map((s: any, i: number) => (
                      <tr key={i}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--purple-soft)', color: 'var(--purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>
                              {(s.name || s.full_name || 'T')[0]}
                            </div>
                            <span style={{ fontWeight: 500 }}>{s.name || s.full_name || 'Talaba'}</span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-2)', fontSize: '13px' }}>{s.course || s.group || '—'}</td>
                        <td><span style={{ background: 'var(--bg-badge-ok)', color: 'var(--text-badge-ok)', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>{s.grade || 'A'}</span></td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '60px', height: '6px', background: 'var(--bg-input)', borderRadius: '3px', overflow: 'hidden' }}>
                              <div style={{ width: `${s.progress || 80}%`, height: '100%', background: 'var(--text-badge-ok)' }} />
                            </div>
                            <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{s.progress || 80}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Upcoming Lectures */}
            <div className="card">
              <div className="card-header">
                <h3 style={{ fontWeight: 600 }}>Bugungi Darslar</h3>
              </div>
              <div>
                {upcomingLectures.length === 0 ? (
                  <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 600 }}>
                    Bugun dars yo'q
                  </div>
                ) : upcomingLectures.map((l: any, i: number) => (
                  <div key={i} style={{
                    display: 'flex', gap: '14px', padding: '14px 20px',
                    borderBottom: i < upcomingLectures.length - 1 ? '1px solid var(--border-1)' : 'none',
                    alignItems: 'center'
                  }}>
                    <div style={{ width: '4px', alignSelf: 'stretch', background: i === 0 ? 'var(--purple)' : i === 1 ? 'var(--color-primary)' : 'var(--text-badge-ok)', borderRadius: '2px', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{l.course || l.group_name || l.subject || '—'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>{l.topic || l.name || '—'}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{l.time || l.start_time || '—'}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-4)' }}>{l.room || l.room_number || '—'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
