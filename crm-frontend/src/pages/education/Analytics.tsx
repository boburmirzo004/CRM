import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Clock, Award, Users, Wallet } from 'lucide-react';
import { Card, Badge, Button, cn } from '../../components/UI';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';

export default function EduAnalytics() {
  const [activeTab, setActiveTab] = useState('enrollment');

  const { data: dashboardRes, isLoading: isDashboardLoading } = useQuery({
    queryKey: ['edu-dashboard'],
    queryFn: () => api.get(API.REPORTS.EDU_DASHBOARD)
  });
  
  const { data: attendanceRes } = useQuery({
    queryKey: ['edu-attendance-stats'],
    queryFn: () => api.get(API.REPORTS.EDU_ATTENDANCE + '?period=month')
  });

  const { data: paymentRes } = useQuery({
    queryKey: ['edu-payment-stats'],
    queryFn: () => api.get(API.REPORTS.EDU_PAYMENTS)
  });

  const dashData = dashboardRes?.data?.data || {};
  const attData = attendanceRes?.data?.data || {};
  const payData = paymentRes?.data?.data || {};

  const metrics = [
    { label: 'Oylik tushum', value: Number(dashData.monthly_revenue || 0).toLocaleString() + ' UZS', change: '+10%', color: 'primary', icon: Wallet },
    { label: 'Dars qatnashuvi', value: `${dashData.avg_attendance_rate || 0}%`, change: '+1.5%', color: 'blue', icon: Clock },
    { label: 'Faol talabalar', value: dashData.total_students || 0, change: '+12%', color: 'purple', icon: Users },
    { label: 'Faol guruhlar', value: dashData.active_groups || 0, change: '+3.1%', color: 'amber', icon: Award },
  ];

  // Dummy chart data as we don't have historical endpoint yet
  const enrollmentData = [
    { month: 'Yan', val: 50, active: false },
    { month: 'Fev', val: 40, active: false },
    { month: 'Mar', val: 70, active: false },
    { month: 'Apr', val: 60, active: false },
    { month: 'May', val: 85, active: true },
    { month: 'Iyun', val: 75, active: false },
    { month: 'Iyul', val: 90, active: false },
    { month: 'Avg', val: 55, active: false },
    { month: 'Sen', val: 95, active: false },
    { month: 'Okt', val: 80, active: false },
    { month: 'Noy', val: 88, active: false },
    { month: 'Dek', val: 100, active: false },
  ];

  return (
    <div className="page-container space-y-10 animate-in fade-in duration-700">
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-[var(--text-primary)]">Akademik Analitika</h1>
          <p className="text-[var(--text-secondary)] font-bold text-xs uppercase tracking-widest mt-1">Ta'lim sifati va o'quvchilar ko'rsatkichlari tahlili</p>
        </div>
        <div className="flex items-center gap-2 bg-[var(--bg-input)] p-1.5 rounded-2xl border border-[var(--border-input)]">
          <Button variant={activeTab === 'enrollment' ? 'primary' : 'ghost'} size="sm" className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider" onClick={() => setActiveTab('enrollment')}>Asosiy ko'rsatkichlar</Button>
          <Button variant={activeTab === 'reports' ? 'primary' : 'ghost'} size="sm" className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider" onClick={() => setActiveTab('reports')}>Hisobotlar</Button>
        </div>
      </Card>

      {/* Metrics Row */}
      {isDashboardLoading ? (
        <div className="p-8 text-center text-[var(--text-3)]">Yuklanmoqda...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((m, i) => (
            <Card key={i} hover className="p-8 group relative overflow-hidden">
              <div className="flex items-start justify-between mb-6">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-110",
                  m.color === 'primary' ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary)]' :
                  m.color === 'blue' ? 'bg-[var(--bg-badge-info)] text-[var(--text-badge-info)]' :
                  m.color === 'purple' ? 'bg-[var(--bg-badge-info)] text-[var(--text-badge-info)]' : 'bg-[var(--bg-badge-warn)] text-[var(--text-badge-warn)]'
                )}>
                  <m.icon size={24} />
                </div>
                <Badge variant="success">
                  <TrendingUp size={12} className="mr-1" />
                  {m.change}
                </Badge>
              </div>

              <div>
                <div className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-1">{m.label}</div>
                <div className="text-3xl font-black text-[var(--text-primary)] tracking-tighter">{m.value}</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Chart Widget */}
        <Card className="xl:col-span-2 p-8 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">O'quvchilar Qabul Dinamikasi</h3>
            <select className="bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-secondary)] text-xs font-black uppercase tracking-wider rounded-xl px-3 py-2 outline-none">
              <option>2026-yil</option>
              <option>2025-yil</option>
            </select>
          </div>
          
          <div className="h-64 flex items-end gap-3 px-2">
            {enrollmentData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-4 h-full group">
                <div className="flex-1 w-full relative flex items-end">
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                    {[1, 2, 3, 4].map(l => <div key={l} className="w-full h-[1px] bg-[var(--border-divider)]" />)}
                  </div>
                  <div 
                    className={cn(
                      "w-full rounded-t-lg transition-all duration-500 cursor-pointer relative z-10",
                      d.active ? "bg-[var(--color-primary-h)] shadow-lg shadow-[var(--color-primary-bg)]" : "bg-[var(--color-primary)] opacity-70 group-hover:opacity-100"
                    )}
                    style={{ height: `${d.val}%` }}
                  >
                  </div>
                </div>
                <span className={cn("text-[10px] font-black tracking-widest", d.active ? "text-[var(--color-primary-h)]" : "text-[var(--text-muted)]")}>{d.month}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Circular Progress Widget */}
        <Card className="p-8 flex flex-col">
          <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight mb-8">Oylik Davomat Rejasi</h3>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-44 h-44">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="88" cy="88" r="76" fill="none" stroke="var(--border-divider)" strokeWidth="12" />
                <circle cx="88" cy="88" r="76" fill="none" stroke="currentColor" strokeWidth="12" strokeDasharray="478" strokeDashoffset={478 - (478 * (attData.avg_attendance_rate || 0)) / 100} strokeLinecap="round" className="text-[var(--color-primary)] transition-all duration-1000" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">{attData.avg_attendance_rate || 0}%</span>
                <span className="text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest">Haqiqiy davomat</span>
              </div>
            </div>
            <div className="mt-8 w-full space-y-4">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest">
                <span className="text-[var(--text-secondary)]">Kutilayotgan to'lov</span>
                <span className="text-[var(--text-primary)]">{Number(payData.total_expected || 0).toLocaleString()} UZS</span>
              </div>
              <div className="h-2 bg-[var(--bg-input)] rounded-full overflow-hidden">
                <div className="h-full bg-[var(--color-primary)] rounded-full" style={{ width: payData.total_expected ? ((payData.total_paid || 0) / payData.total_expected) * 100 + '%' : '0%' }} />
              </div>
            </div>
          </div>
        </Card>
      </div>

    </div>
  );
}
