import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Building2, Users, GraduationCap, Activity, TrendingUp, 
  Plus, Eye, CheckCircle2, XCircle, RefreshCw, Loader2,
  BarChart3, ShieldCheck, Globe, Zap, Settings, ArrowUpRight
} from 'lucide-react';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';
import { useAuthStore } from '../../store/authStore';

export default function AdminDashboard() {
  const user = useAuthStore(s => s.user);
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOrg, setDetailOrg] = useState<any>(null);

  // Organizations
  const { data: orgsRes, isLoading: orgsLoading } = useQuery({
    queryKey: ['admin-organizations'],
    queryFn: async () => {
      const res = await api.get(API.ORGANIZATIONS.LIST);
      return res.data?.data || res.data || {};
    },
    staleTime: 2 * 60 * 1000,
  });

  // Clinic dashboard stats
  const { data: clinicStats } = useQuery({
    queryKey: ['admin-clinic-stats'],
    queryFn: async () => {
      const res = await api.get(API.REPORTS.CLINIC_DASHBOARD);
      return res.data?.data || res.data || {};
    },
    staleTime: 3 * 60 * 1000,
  });

  // Education dashboard stats
  const { data: eduStats } = useQuery({
    queryKey: ['admin-edu-stats'],
    queryFn: async () => {
      const res = await api.get(API.REPORTS.EDU_DASHBOARD);
      return res.data?.data || res.data || {};
    },
    staleTime: 3 * 60 * 1000,
  });

  const orgs: any[] = orgsRes?.results || orgsRes || [];
  const clinicOrgs = orgs.filter((o: any) => o.org_type === 'clinic' || o.type === 'clinic');
  const eduOrgs = orgs.filter((o: any) => o.org_type === 'education' || o.type === 'education');

  // Activate / Deactivate mutations
  const activateMutation = useMutation({
    mutationFn: (id: number) => api.post(API.ORGANIZATIONS.ACTIVATE(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-organizations'] }),
  });
  const deactivateMutation = useMutation({
    mutationFn: (id: number) => api.post(API.ORGANIZATIONS.DEACTIVATE(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-organizations'] }),
  });

  // Create organization
  const [form, setForm] = useState({ name: '', org_type: 'clinic', address: '', phone: '' });
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setCreating(true);
    try {
      await api.post(API.ORGANIZATIONS.CREATE, form);
      qc.invalidateQueries({ queryKey: ['admin-organizations'] });
      setModalOpen(false);
      setForm({ name: '', org_type: 'clinic', address: '', phone: '' });
    } catch {
      // toast handled by interceptor
    } finally {
      setCreating(false);
    }
  };

  const stats = [
    {
      label: "Jami Tashkilotlar",
      value: orgs.length,
      sub: `${clinicOrgs.length} klinika · ${eduOrgs.length} ta'lim`,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-500/10',
      text: 'text-blue-500'
    },
    {
      label: "Jami Bemorlar",
      value: clinicStats?.total_patients ?? 0,
      sub: `Bugun: ${clinicStats?.today_appointments ?? 0} ta uchrashuv`,
      icon: Users,
      color: 'from-emerald-500 to-emerald-600',
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-500'
    },
    {
      label: "Jami Talabalar",
      value: eduStats?.total_students ?? 0,
      sub: `${eduStats?.active_groups ?? 0} ta faol guruh`,
      icon: GraduationCap,
      color: 'from-purple-500 to-purple-600',
      bg: 'bg-purple-500/10',
      text: 'text-purple-500'
    },
    {
      label: "Umumiy Daromad",
      value: `${Number((clinicStats?.monthly_revenue || 0)).toLocaleString()}`,
      sub: "So'mda (oylik klinika)",
      icon: TrendingUp,
      color: 'from-amber-500 to-amber-600',
      bg: 'bg-amber-500/10',
      text: 'text-amber-500'
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-h))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px var(--color-primary-bg)'
            }}>
              <ShieldCheck size={22} color="white" />
            </div>
            <h1 style={{ fontSize: '28px', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-1px' }}>
              Super Admin Panel
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, marginLeft: '52px' }}>
            Xush kelibsiz, {user?.name || user?.full_name || 'Administrator'} — Tizim holati: 
            <span style={{ color: '#10b981', marginLeft: '6px' }}>● Faol</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn"
            onClick={() => qc.invalidateQueries()}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} /> Yangilash
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setModalOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={14} /> Tashkilot qo'shish
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        {stats.map((s, i) => (
          <div key={i} className="card" style={{ padding: '28px', position: 'relative', overflow: 'hidden' }}>
            {/* Decorative bg */}
            <div style={{
              position: 'absolute', top: '-20px', right: '-20px',
              width: '100px', height: '100px', borderRadius: '50%',
              background: `linear-gradient(135deg, ${s.color.split(' ')[1]}, transparent)`,
              opacity: 0.08
            }} />
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--bg-input)', border: '1px solid var(--border-input)'
              }}>
                <s.icon size={24} style={{ color: 'var(--color-primary)' }} />
              </div>
              <ArrowUpRight size={16} style={{ color: 'var(--text-muted)' }} />
            </div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>{s.label}</div>
            <div style={{ fontSize: '32px', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-1.5px', marginBottom: '6px' }}>{s.value}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
        {/* System Health */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Activity size={18} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ fontWeight: 700, fontSize: '14px' }}>Tizim holati</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { label: 'API Server', status: 'online', latency: '12ms' },
              { label: 'Ma\'lumotlar bazasi', status: 'online', latency: '3ms' },
              { label: 'Redis Cache', status: 'online', latency: '1ms' },
              { label: 'WebSocket', status: 'online', latency: '8ms' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{item.label}</span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#10b981', background: '#10b98115', padding: '2px 8px', borderRadius: '6px' }}>{item.latency}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Clinic Summary */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Users size={18} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ fontWeight: 700, fontSize: '14px' }}>Klinika xulosasi</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { label: 'Jami bemorlar', val: clinicStats?.total_patients ?? '—' },
              { label: "Bugungi uchrashuvlar", val: clinicStats?.today_appointments ?? '—' },
              { label: "Aktiv muolajalar", val: clinicStats?.active_treatments ?? '—' },
              { label: "Oylik daromad", val: clinicStats?.monthly_revenue ? `${Number(clinicStats.monthly_revenue).toLocaleString()} so'm` : '—' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{item.label}</span>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Education Summary */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <GraduationCap size={18} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ fontWeight: 700, fontSize: '14px' }}>Ta'lim xulosasi</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { label: 'Jami talabalar', val: eduStats?.total_students ?? '—' },
              { label: 'Faol guruhlar', val: eduStats?.active_groups ?? '—' },
              { label: "O'rtacha davomat", val: eduStats?.avg_attendance_rate ? `${eduStats.avg_attendance_rate}%` : '—' },
              { label: "Oylik tushum", val: eduStats?.monthly_revenue ? `${Number(eduStats.monthly_revenue).toLocaleString()} so'm` : '—' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{item.label}</span>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Organizations Table */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={18} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ fontWeight: 700 }}>Tashkilotlar ro'yxati</h3>
            <span style={{
              background: 'var(--color-primary-bg)', color: 'var(--color-primary)',
              fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px'
            }}>
              {orgs.length} ta
            </span>
          </div>
          <button className="btn" onClick={() => setModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={14} /> Yangi
          </button>
        </div>
        <div className="table-wrap">
          {orgsLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px', gap: '12px' }}>
              <Loader2 size={24} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Yuklanmoqda...</span>
            </div>
          ) : orgs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              <Globe size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
              <p style={{ fontWeight: 600 }}>Tashkilotlar topilmadi</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nomi</th>
                  <th>Turi</th>
                  <th>Manzil</th>
                  <th>Telefon</th>
                  <th>Holat</th>
                  <th>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((org: any, i: number) => (
                  <tr key={org.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: '12px' }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '10px',
                          background: (org.org_type || org.type) === 'clinic' ? 'var(--bg-badge-info)' : 'var(--bg-badge-ok)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '14px', fontWeight: 800,
                          color: (org.org_type || org.type) === 'clinic' ? 'var(--text-badge-info)' : 'var(--text-badge-ok)'
                        }}>
                          {(org.name || 'T')[0].toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>{org.name || '—'}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{org.email || ''}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{
                        fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '6px',
                        background: (org.org_type || org.type) === 'clinic' ? 'var(--bg-badge-info)' : 'var(--bg-badge-ok)',
                        color: (org.org_type || org.type) === 'clinic' ? 'var(--text-badge-info)' : 'var(--text-badge-ok)',
                        textTransform: 'uppercase', letterSpacing: '0.05em'
                      }}>
                        {(org.org_type || org.type) === 'clinic' ? 'Klinika' : 'Ta\'lim'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{org.address || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{org.phone || '—'}</td>
                    <td>
                      <span style={{
                        fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '6px',
                        background: org.is_active ? 'var(--bg-badge-ok)' : 'var(--bg-badge-err)',
                        color: org.is_active ? 'var(--text-badge-ok)' : 'var(--text-badge-err)',
                        display: 'inline-flex', alignItems: 'center', gap: '4px'
                      }}>
                        {org.is_active
                          ? <><CheckCircle2 size={11} /> Faol</>
                          : <><XCircle size={11} /> Nofaol</>
                        }
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="btn-icon"
                          title="Ko'rish"
                          onClick={() => setDetailOrg(org)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          className="btn-icon"
                          title={org.is_active ? "Nofaollashtirish" : "Faollashtirish"}
                          onClick={() => {
                            if (org.is_active) {
                              deactivateMutation.mutate(org.id);
                            } else {
                              activateMutation.mutate(org.id);
                            }
                          }}
                          style={{ color: org.is_active ? 'var(--text-badge-err)' : 'var(--text-badge-ok)' }}
                        >
                          {org.is_active ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        {[
          { icon: BarChart3, label: 'Klinika Hisoboti', sub: 'Moliyaviy tahlil', href: '/clinic/analytics', color: 'var(--color-primary)' },
          { icon: GraduationCap, label: 'Ta\'lim Hisoboti', sub: 'Davomat va baholar', href: '/education/analytics', color: '#8b5cf6' },
          { icon: Settings, label: 'Tizim Sozlamalari', sub: 'Konfiguratsiya', href: '/shared/settings', color: '#f59e0b' },
          { icon: Zap, label: 'Tezkor Amallar', sub: 'Boshqaruv paneli', href: '/admin/dashboard', color: '#10b981' },
        ].map((action, i) => (
          <a key={i} href={action.href}
            style={{ textDecoration: 'none' }}
          >
            <div className="card" style={{
              padding: '20px', cursor: 'pointer',
              transition: 'all 0.25s ease',
              display: 'flex', alignItems: 'center', gap: '14px'
            }}
              onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'}
              onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'}
            >
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                background: `${action.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <action.icon size={22} style={{ color: action.color }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>{action.label}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>{action.sub}</div>
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Create Org Modal */}
      {modalOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border-card)',
            borderRadius: '20px', width: '100%', maxWidth: '480px',
            boxShadow: '0 25px 50px rgba(0,0,0,0.4)'
          }}>
            <div style={{
              padding: '24px 28px', borderBottom: '1px solid var(--border-divider)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <h2 style={{ fontWeight: 800, fontSize: '18px' }}>Yangi Tashkilot</h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '20px' }}>✕</button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '6px' }}>Nomi *</label>
                <input className="input" placeholder="Tashkilot nomi" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '6px' }}>Turi *</label>
                <select className="input select" value={form.org_type} onChange={e => setForm(f => ({ ...f, org_type: e.target.value }))}>
                  <option value="clinic">Klinika</option>
                  <option value="education">Ta'lim markazi</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '6px' }}>Manzil</label>
                <input className="input" placeholder="Shahar, ko'cha, uy" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '6px' }}>Telefon</label>
                <input className="input" placeholder="+998 90 000 0000" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '12px', paddingTop: '8px' }}>
                <button type="button" className="btn" style={{ flex: 1 }} onClick={() => setModalOpen(false)}>Bekor qilish</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} disabled={creating}>
                  {creating ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={14} />}
                  {creating ? 'Yaratilmoqda...' : 'Yaratish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailOrg && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border-card)',
            borderRadius: '20px', width: '100%', maxWidth: '480px',
            boxShadow: '0 25px 50px rgba(0,0,0,0.4)'
          }}>
            <div style={{
              padding: '24px 28px', borderBottom: '1px solid var(--border-divider)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <h2 style={{ fontWeight: 800, fontSize: '18px' }}>{detailOrg.name}</h2>
              <button onClick={() => setDetailOrg(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '20px' }}>✕</button>
            </div>
            <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: 'Turi', val: (detailOrg.org_type || detailOrg.type) === 'clinic' ? 'Klinika' : 'Ta\'lim' },
                { label: 'Manzil', val: detailOrg.address || '—' },
                { label: 'Telefon', val: detailOrg.phone || '—' },
                { label: 'Email', val: detailOrg.email || '—' },
                { label: 'Holat', val: detailOrg.is_active ? '✅ Faol' : '❌ Nofaol' },
                { label: "Yaratilgan sana", val: detailOrg.created_at?.split('T')[0] || '—' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid var(--border-divider)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{item.label}</span>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{item.val}</span>
                </div>
              ))}
              <button className="btn" style={{ width: '100%', marginTop: '8px' }} onClick={() => setDetailOrg(null)}>Yopish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
