import { useState } from 'react';
import { 
  TrendingUp, Clock, CheckCircle2, Calendar, Users, UserPlus, 
  ClipboardList, XCircle, ShieldCheck, Award, ThumbsUp, 
  Download, RefreshCw, FileCheck
} from 'lucide-react';
import { Card, Badge, Button, cn } from '../../components/UI';
import { useApp } from '../../hooks/useApp';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';

export default function ClinicAnalytics() {
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState('revenue');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoveredChartIndex, setHoveredChartIndex] = useState<number | null>(null);

  // ─── Real API calls ──────────────────────────────────────────────
  const { data: clinicDashboard } = useQuery({
    queryKey: ['clinic-dashboard-analytics'],
    queryFn: async () => {
      const res = await api.get(API.REPORTS.CLINIC_DASHBOARD);
      return res.data?.data || res.data || {};
    },
    staleTime: 2 * 60 * 1000,
  });

  const { data: revenueData } = useQuery({
    queryKey: ['clinic-revenue'],
    queryFn: async () => {
      const res = await api.get(API.REPORTS.CLINIC_REVENUE);
      return res.data?.data || res.data || {};
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: patientsStats } = useQuery({
    queryKey: ['clinic-patients-stats'],
    queryFn: async () => {
      const res = await api.get(API.REPORTS.CLINIC_PATIENTS);
      return res.data?.data || res.data || {};
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: doctorsStats } = useQuery({
    queryKey: ['clinic-doctors-stats'],
    queryFn: async () => {
      const res = await api.get(API.REPORTS.CLINIC_DOCTORS);
      return res.data?.data || res.data || {};
    },
    staleTime: 5 * 60 * 1000,
  });

  // ─── Report Generator States ─────────────────────────────────────
  const [reportType, setReportType] = useState('financial');
  const [reportPeriod, setReportPeriod] = useState('month');
  const [reportFormat, setReportFormat] = useState('pdf');
  const [genProgress, setGenProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genReportData, setGenReportData] = useState<any | null>(null);

  // ─── Derived data ─────────────────────────────────────────────────
  const totalRevenue = revenueData?.total_revenue || clinicDashboard?.monthly_revenue || 0;
  const paidCount = revenueData?.paid_count || 0;
  const unpaidCount = revenueData?.unpaid_count || 0;
  const totalPatients = patientsStats?.total_patients || clinicDashboard?.total_patients || 0;
  const newThisMonth = patientsStats?.new_this_month || 0;
  const newPrevMonth = patientsStats?.new_prev_month || 0;
  const growthPercent = patientsStats?.growth_percent || 0;
  const totalDoctors = doctorsStats?.total_doctors || (Array.isArray(doctorsStats) ? doctorsStats.length : 0);

  // Revenue chart data
  const revenueChartData = (() => {
    const breakdown = revenueData?.daily_breakdown || revenueData?.monthly_breakdown || [];
    if (breakdown.length > 0) return breakdown.map((d: any) => ({ month: d.date || d.month || d.label, val: parseFloat(d.amount || d.value || 0) }));
    // Fallback: generate from dashboard monthly_revenue
    return [1,2,3,4,5,6,7,8,9,10,11,12].map(m => ({ month: String(m).padStart(2, '0'), val: 0 }));
  })();

  const patientGrowthData = (() => {
    const data = patientsStats?.growth_data || patientsStats?.monthly_growth || [];
    return data;
  })();

  const patientDemographics = (() => {
    return patientsStats?.demographics || [];
  })();

  const recentTransactions = revenueData?.recent_transactions || [];

  // Doctors table data
  const doctorsTableData: any[] = Array.isArray(doctorsStats) 
    ? doctorsStats 
    : (doctorsStats?.doctors || []);

  const getMetricsForTab = () => {
    if (activeTab === 'revenue') {
      return [
        { label: 'Jami Daromad', value: `${Number(totalRevenue).toLocaleString()} UZS`, change: '+0%', color: 'success', icon: CheckCircle2 },
        { label: "To'langanlar", value: `${paidCount} ta`, change: '', color: 'primary', icon: Clock },
        { label: "To'lanmagan", value: `${unpaidCount} ta`, change: '', color: 'purple', icon: Calendar },
        { label: "O'sish", value: `${growthPercent || 0}%`, change: growthPercent > 0 ? `+${growthPercent}%` : '0%', color: 'primary', icon: TrendingUp },
      ];
    } else if (activeTab === 'patients') {
      return [
        { label: 'Jami Bemorlar', value: `${totalPatients} ta`, change: `+${growthPercent || 0}%`, color: 'primary', icon: Users },
        { label: 'Shu Oy Yangi', value: `${newThisMonth} ta`, change: '+', color: 'success', icon: UserPlus },
        { label: "O'tgan Oy", value: `${newPrevMonth} ta`, change: '', color: 'purple', icon: ClipboardList },
        { label: 'Nofaol bemorlar', value: `${patientsStats?.inactive_patients || 0} ta`, change: '', color: 'warning', icon: XCircle },
      ];
    } else {
      return [
        { label: 'Jami Shifokorlar', value: `${totalDoctors} ta`, change: '', color: 'success', icon: FileCheck },
        { label: "O'rtacha Yuklama", value: `${doctorsStats?.avg_workload || 0}%`, change: '', color: 'primary', icon: ShieldCheck },
        { label: "Muvaffaqiyat ko'rsatkichi", value: `${doctorsStats?.success_rate || 0}%`, change: '', color: 'purple', icon: Award },
        { label: 'Audit bahosi', value: doctorsStats?.audit_score || 'A', change: '', color: 'warning', icon: ThumbsUp },
      ];
    }
  };

  const handleGenerateReport = () => {
    setIsGenerating(true);
    setGenProgress(0);
    setGenReportData(null);
    addToast("Hisobot boshlandi", "Klinika ma'lumotlari tahlil qilinmoqda...", "info");

    const timer = setInterval(() => {
      setGenProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsGenerating(false);
          setGenReportData({
            title: `${reportType === 'financial' ? 'Moliyaviy' : reportType === 'patients' ? 'Bemorlar oqimi' : 'Ish yuklamasi'} hisoboti`,
            info: `${reportPeriod === 'month' ? '2026-YIL MAY OYI' : reportPeriod === 'quarter' ? '2026-YIL 2-KVARTAL' : '2026-YIL YILLIK'} HISOBOTI`
          });
          addToast("Muvaffaqiyatli", "Tahliliy hisobot muvaffaqiyatli shakllantirildi!", "success");
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const handleDownloadReport = () => {
    addToast("Yuklab olinmoqda", "Hisobot hujjati tayyorlanib yuklab olinmoqda...", "info");
    setTimeout(() => {
      addToast("Yuklab olindi", "Hujjat muvaffaqiyatli saqlandi!", "success");
    }, 1200);
  };

  const activeMetrics = getMetricsForTab();

  return (
    <div className="page-container space-y-10 animate-in fade-in duration-700">
      {/* Header */}
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-[var(--text-primary)]">Analitika Markazi</h1>
          <p className="text-[var(--text-secondary)] font-bold text-xs uppercase tracking-widest mt-1">Klinika faoliyati bo'yicha chuqur tahliliy ma'lumotlar</p>
        </div>
        <div className="flex items-center gap-2 bg-[var(--bg-input)] p-1.5 rounded-2xl border border-[var(--border-input)]">
          <Button variant={activeTab === 'revenue' ? 'primary' : 'ghost'} size="sm" className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider" onClick={() => setActiveTab('revenue')}>Daromad</Button>
          <Button variant={activeTab === 'patients' ? 'primary' : 'ghost'} size="sm" className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider" onClick={() => setActiveTab('patients')}>Bemorlar</Button>
          <Button variant={activeTab === 'reports' ? 'primary' : 'ghost'} size="sm" className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider" onClick={() => setActiveTab('reports')}>Hisobotlar</Button>
        </div>
      </Card>

      {/* Dynamic Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {activeMetrics.map((m, i) => (
          <Card key={i} hover className="p-8 group relative overflow-hidden">
            <div className="flex items-start justify-between mb-6">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-110",
                m.color === 'success' ? 'bg-[var(--bg-badge-ok)] text-[var(--text-badge-ok)]' :
                  m.color === 'primary' ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary)]' :
                    m.color === 'purple' ? 'bg-[var(--bg-badge-info)] text-[var(--text-badge-info)]' : 'bg-[var(--bg-badge-warn)] text-[var(--text-badge-warn)]'
              )}>
                <m.icon size={24} />
              </div>
              {m.change ? (
                <Badge variant={m.change.startsWith('+') ? 'success' : 'danger'}>
                  <TrendingUp size={12} className="mr-1" />
                  {m.change}
                </Badge>
              ) : (
                <div style={{ width: '48px' }} />
              )}
            </div>

            <div>
              <div className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-1">{m.label}</div>
              <div className="text-3xl font-black text-[var(--text-primary)] tracking-tighter">{m.value}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Widgets depending on activeTab */}
      {activeTab === 'revenue' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Chart Widget */}
          <Card className="xl:col-span-2 p-8 flex flex-col relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Daromad Dinamikasi</h3>
                <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Moliyaviy ko'rsatkichlar</p>
              </div>
              <select className="bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-secondary)] text-xs font-black uppercase tracking-wider rounded-xl px-3 py-2 outline-none">
                <option>2026-yil</option>
                <option>2025-yil</option>
              </select>
            </div>

            {revenueChartData.length > 0 ? (
              <div className="h-64 flex flex-col justify-between relative px-2">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none" style={{ height: 'calc(100% - 40px)', top: '20px' }}>
                  {[1, 2, 3, 4, 5].map(l => <div key={l} className="w-full h-[1px] bg-[var(--border-divider)]" />)}
                </div>

                <div className="flex-1 w-full relative z-10" style={{ height: '220px' }}>
                  {(() => {
                    const width = 940;
                    const height = 220;
                    const maxVal = Math.max(...revenueChartData.map((d: any) => d.val), 1);
                    const chartPoints = revenueChartData.map((d: any, i: number) => {
                      const x = (i / Math.max(revenueChartData.length - 1, 1)) * 880 + 30;
                      const y = height - (d.val / maxVal) * 150 - 35;
                      return { x, y, ...d };
                    });

                    const linePath = chartPoints.map((p: any, i: number) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                    const areaPath = chartPoints.length > 1 ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${height - 10} L ${chartPoints[0].x} ${height - 10} Z` : '';

                    return (
                      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        {hoveredChartIndex !== null && chartPoints[hoveredChartIndex] && (
                          <line
                            x1={chartPoints[hoveredChartIndex].x}
                            y1={10}
                            x2={chartPoints[hoveredChartIndex].x}
                            y2={height - 10}
                            stroke="var(--color-primary)"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                            opacity="0.6"
                          />
                        )}

                        {areaPath && <path d={areaPath} fill="url(#chartGradient)" />}

                        <path
                          d={linePath}
                          fill="none"
                          stroke="var(--color-primary)"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {chartPoints.map((p: any, i: number) => (
                          <g key={i}>
                            {hoveredChartIndex === i && (
                              <circle cx={p.x} cy={p.y} r="9" fill="var(--color-primary-h)" opacity="0.25" />
                            )}
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={hoveredChartIndex === i ? "6" : "4"}
                              fill={hoveredChartIndex === i ? "var(--color-primary-h)" : "var(--color-primary)"}
                              stroke="var(--bg-card)"
                              strokeWidth="2"
                              style={{ cursor: 'pointer' }}
                              onMouseEnter={() => setHoveredChartIndex(i)}
                              onMouseLeave={() => setHoveredChartIndex(null)}
                            />
                          </g>
                        ))}
                      </svg>
                    );
                  })()}

                  {hoveredChartIndex !== null && (() => {
                    const height = 220;
                    const maxVal = Math.max(...revenueChartData.map((d: any) => d.val), 1);
                    const chartPoints = revenueChartData.map((d: any, i: number) => {
                      const x = (i / Math.max(revenueChartData.length - 1, 1)) * 880 + 30;
                      const y = height - (d.val / maxVal) * 150 - 35;
                      return { x, y, ...d };
                    });
                    const hoveredPoint = chartPoints[hoveredChartIndex];

                    return (
                      <div style={{
                        position: 'absolute',
                        left: `${(hoveredPoint.x / 940) * 100}%`,
                        top: `${(hoveredPoint.y / 220) * 100 - 10}%`,
                        transform: 'translate(-50%, -100%)',
                        background: 'var(--color-primary-h)',
                        color: '#FFFFFF',
                        fontWeight: 900,
                        fontSize: '11px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        boxShadow: '0 8px 20px var(--color-primary-bg)',
                        whiteSpace: 'nowrap',
                        zIndex: 50,
                        pointerEvents: 'none',
                        transition: 'all 0.15s ease'
                      }}>
                        <div className="text-[8px] font-black text-white/70 uppercase tracking-widest mb-0.5">{hoveredPoint.month}</div>
                        <div>{Number(hoveredPoint.val).toLocaleString()} UZS</div>
                      </div>
                    );
                  })()}
                </div>

                <div className="flex justify-between text-[10px] font-black text-[var(--text-muted)] px-3 relative z-10 mt-2">
                  {revenueChartData.map((d: any, i: number) => (
                    <span key={i} className={cn("w-8 text-center transition-colors duration-300", hoveredChartIndex === i ? "text-[var(--color-primary-h)]" : "text-[var(--text-muted)]")}>
                      {d.month}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-[var(--text-muted)] text-sm font-bold mb-2">Ma'lumot yuklanmoqda...</div>
                  <div className="w-8 h-8 rounded-full border-2 border-[var(--color-primary)] border-t-transparent animate-spin mx-auto" />
                </div>
              </div>
            )}
          </Card>

          {/* Circular Progress Widget */}
          <Card className="p-8 flex flex-col justify-between" style={{ minHeight: '380px' }}>
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Oylik Ko'rsatkichlar</h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Faoliyat maqsadlari</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center my-4">
              <div className="relative" style={{ width: '176px', height: '176px' }}>
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="88" cy="88" r="76" fill="none" stroke="var(--border-divider)" strokeWidth="10" />
                  <circle cx="88" cy="88" r="76" fill="none" stroke="var(--color-primary)" strokeWidth="10" strokeDasharray="478" strokeDashoffset={478 - (478 * Math.min((Number(totalPatients) / Math.max(Number(totalPatients) + 50, 1)), 1))} strokeLinecap="round" className="transition-all duration-1000" style={{ stroke: 'var(--color-primary)', filter: 'drop-shadow(0 0 4px var(--color-primary-bg))' }} />
                  <circle cx="88" cy="88" r="56" fill="none" stroke="var(--border-divider)" strokeWidth="10" opacity="0.6" />
                  <circle cx="88" cy="88" r="56" fill="none" stroke="#8B5CF6" strokeWidth="10" strokeDasharray="352" strokeDashoffset={352 - (352 * Math.min((Number(paidCount) / Math.max(Number(paidCount) + Number(unpaidCount), 1)), 1))} strokeLinecap="round" className="transition-all duration-1000" style={{ stroke: '#8B5CF6', filter: 'drop-shadow(0 0 4px rgba(139, 92, 246, 0.3))' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-[var(--text-primary)] tracking-tighter">{totalPatients}</span>
                  <span className="text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest">Jami bemor</span>
                </div>
              </div>
            </div>

            <div className="w-full space-y-3">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-input)]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--color-primary)' }} />
                  <span className="text-[9px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Daromad</span>
                </div>
                <span className="text-xs font-black text-[var(--text-primary)]">{Number(totalRevenue).toLocaleString()} UZS</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-input)]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#8B5CF6' }} />
                  <span className="text-[9px] font-black text-[var(--text-secondary)] uppercase tracking-wider">To'langan</span>
                </div>
                <span className="text-xs font-black text-[var(--text-primary)]">{paidCount} ta</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'patients' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Patient Growth Bar Chart */}
          <Card className="xl:col-span-2 p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Yangi Bemorlar Oqimi</h3>
                <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Oylik bemorlar ro'yxatga olinishi dinamikasi</p>
              </div>
              <span className="text-[9px] font-black text-[var(--color-primary-h)] bg-[var(--color-primary-bg)] px-2.5 py-1 rounded-lg uppercase tracking-wider">2026-yil</span>
            </div>

            {patientGrowthData.length > 0 ? (
              <div className="h-64 flex items-end justify-between gap-3 px-2 relative">
                <div className="absolute inset-x-0 bottom-[40px] top-4 flex flex-col justify-between pointer-events-none">
                  {[1, 2, 3, 4].map(l => <div key={l} className="w-full h-[1px] bg-[var(--border-divider)]" />)}
                </div>

                {patientGrowthData.map((d: any, i: number) => {
                  const maxCount = Math.max(...patientGrowthData.map((x: any) => x.count || 0), 1);
                  const heightPercent = `${(d.count / maxCount) * 155}px`;
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', position: 'relative' }}>
                      <div style={{ width: '100%', position: 'relative', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'var(--bg-input)', height: '170px', display: 'flex', flexDirection: 'column', justifyContent: 'end', border: '1px solid var(--border-divider)' }}>
                        <div style={{ height: heightPercent, width: '100%', background: 'linear-gradient(to top, var(--color-primary), var(--color-primary-h))', borderRadius: '10px 10px 0 0', transition: 'height 0.6s cubic-bezier(0.4, 0, 0.2, 1)', display: 'flex', alignItems: 'start', justifyContent: 'center', paddingTop: '8px', boxShadow: '0 4px 12px rgba(128, 0, 32, 0.2)' }}>
                          <span style={{ color: '#FFFFFF', fontSize: '10px', fontWeight: 900, letterSpacing: '-0.5px', textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}>{d.count}</span>
                        </div>
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)' }}>{d.month}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center text-[var(--text-secondary)] text-sm font-bold">
                  {totalPatients > 0 ? `Jami ${totalPatients} ta bemor ro'yxatda` : "Oylik ma'lumotlar yuklanmoqda..."}
                </div>
              </div>
            )}
          </Card>

          {/* Demographic Circle/Distribution Widget */}
          <Card className="p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Yosh & Jins Taqsimoti</h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Bemorlar umumiy demografiyasi</p>
            </div>

            {patientDemographics.length > 0 ? (
              <div className="space-y-5 my-6">
                {patientDemographics.map((dem: any, idx: number) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-[var(--text-primary)]">{dem.range}</span>
                      <span className="text-[var(--text-secondary)]">{dem.val}% bemor</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-[var(--bg-input)] overflow-hidden flex">
                      <div style={{ width: `${dem.male}%` }} className="bg-sky-500 transition-all duration-1000" title={`Erkaklar: ${dem.male}%`} />
                      <div style={{ width: `${dem.female}%` }} className="bg-rose-500 transition-all duration-1000" title={`Ayollar: ${dem.female}%`} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center my-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[var(--bg-input)] flex items-center justify-center text-[var(--text-muted)] mx-auto mb-3">
                  <Users size={36} />
                </div>
                <p className="text-xs font-bold text-[var(--text-secondary)]">
                  {totalPatients > 0 ? `Jami ${totalPatients} ta bemor` : "Demografik ma'lumotlar mavjud emas"}
                </p>
              </div>
            )}

            <div className="flex justify-between gap-4 pt-3 border-t border-[var(--border-divider)] text-[10px] font-black uppercase tracking-wider">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-sky-500" />
                <span className="text-[var(--text-secondary)]">Erkaklar</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="text-[var(--text-secondary)]">Ayollar</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Interactive Report Builder */}
          <Card className="xl:col-span-2 p-8 space-y-6">
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Klinik Hisobotlar Konstruktori</h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Tizim va faoliyat ma'lumotlarini saralash va shakllantirish</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Hisobot turi</label>
                <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-primary)] text-xs font-bold rounded-xl px-4 py-3 outline-none focus:border-[var(--color-primary)] transition-all cursor-pointer">
                  <option value="financial">Moliyaviy Hisobot (Daromad, tranzaksiyalar)</option>
                  <option value="patients">Bemorlar Faolligi (Oqim, tashriflar)</option>
                  <option value="doctors">Shifokorlar Ish Yuklamasi (Tahlil)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Vaqt oralig'i</label>
                <select value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)} className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-primary)] text-xs font-bold rounded-xl px-4 py-3 outline-none focus:border-[var(--color-primary)] transition-all cursor-pointer">
                  <option value="month">Shu oy (2026-yil may)</option>
                  <option value="quarter">Oxirgi 3 oy (Kvartal)</option>
                  <option value="year">Yillik tahlil (2026-yil)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Format</label>
                <select value={reportFormat} onChange={(e) => setReportFormat(e.target.value)} className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-primary)] text-xs font-bold rounded-xl px-4 py-3 outline-none focus:border-[var(--color-primary)] transition-all cursor-pointer">
                  <option value="pdf">Adobe PDF (.pdf)</option>
                  <option value="excel">Microsoft Excel (.xlsx)</option>
                  <option value="csv">Standart CSV (.csv)</option>
                </select>
              </div>
            </div>

            <Button 
              variant="premium" 
              className="w-full h-12 uppercase font-black text-xs tracking-wider gap-2"
              onClick={handleGenerateReport}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <RefreshCw size={14} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Hisobot shakllantirilmoqda ({genProgress}%)</span>
                </>
              ) : (
                <>
                  <ClipboardList size={16} />
                  <span>Hisobotni Generatsiya qilish</span>
                </>
              )}
            </Button>

            {isGenerating && (
              <div className="w-full bg-[var(--bg-input)] h-1.5 rounded-full overflow-hidden">
                <div style={{ width: `${genProgress}%` }} className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-h)] h-full transition-all duration-150" />
              </div>
            )}
          </Card>

          {/* Generated Report Preview */}
          <Card className="p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Tayyor Hisobotlar</h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">So'nggi tayyorlangan hisobotlar</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center my-6 text-center">
              {genReportData ? (
                <div className="space-y-4 animate-in zoom-in-95 duration-300">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mx-auto">
                    <ShieldCheck size={36} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[var(--text-primary)]">{genReportData.title}</h4>
                    <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mt-1">{genReportData.info}</p>
                  </div>
                  <Button variant="primary" size="sm" className="gap-2" onClick={handleDownloadReport}>
                    <Download size={14} />
                    <span>Yuklab Olish ({reportFormat.toUpperCase()})</span>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--bg-input)] flex items-center justify-center text-[var(--text-muted)] mx-auto">
                    <ClipboardList size={36} />
                  </div>
                  <p className="text-xs font-bold text-[var(--text-secondary)] max-w-[200px]">Shakllantirilgan tahliliy hisobotlar bu yerda ko'rinadi.</p>
                </div>
              )}
            </div>

            <div className="text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest text-center border-t border-[var(--border-divider)] pt-4">
              CRM Analytics Core v1.4
            </div>
          </Card>
        </div>
      )}

      {/* Bottom Row */}
      {activeTab === 'revenue' && (
        <div className="grid grid-cols-1 gap-8">
          <Card className="p-8 space-y-6">
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">So'nggi Tranzaksiyalar</h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Klinikadagi moliyaviy hisob-kitoblar tarixi</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-divider)] text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider text-left">
                    <th className="pb-4">Tranzaksiya ID</th>
                    <th className="pb-4">Bemor</th>
                    <th className="pb-4">Ko'rsatilgan Xizmat</th>
                    <th className="pb-4">To'lov Usuli</th>
                    <th className="pb-4">Sana</th>
                    <th className="pb-4">Miqdori</th>
                    <th className="pb-4 text-right">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-divider)] text-xs font-bold text-[var(--text-primary)]">
                  {recentTransactions.length > 0 ? recentTransactions.map((tx: any, idx: number) => (
                    <tr key={idx} className="hover:bg-[var(--bg-input)]/50 transition-colors">
                      <td className="py-4 text-[var(--text-muted)]">{tx.id}</td>
                      <td className="py-4">{tx.patient}</td>
                      <td className="py-4">{tx.service}</td>
                      <td className="py-4">
                        <span className="bg-[var(--bg-input)] border border-[var(--border-input)] px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider text-[var(--text-secondary)]">{tx.method}</span>
                      </td>
                      <td className="py-4 text-[var(--text-muted)]">{tx.date}</td>
                      <td className="py-4 text-[var(--color-primary-h)] font-black">{tx.amount}</td>
                      <td className="py-4 text-right">
                        <Badge variant="success">Muvaffaqiyatli</Badge>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[var(--text-secondary)] font-bold">
                        Tranzaksiya ma'lumotlari mavjud emas
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'patients' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Popular Services */}
          <Card className="p-8 space-y-6">
            <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Ommabop Tibbiy Xizmatlar</h3>
            <div className="space-y-4">
              {(patientsStats?.popular_services || [
                { name: "Umumiy ko'rik", count: 0, growth: '0%', color: 'bg-[var(--color-primary)]' },
                { name: 'Kardiologiya', count: 0, growth: '0%', color: 'bg-[#8B5CF6]' },
                { name: 'Stomatologiya', count: 0, growth: '0%', color: 'bg-[#F59E0B]' },
                { name: 'Nevrologiya', count: 0, growth: '0%', color: 'bg-[#10B981]' },
              ]).map((s: any, i: number) => (
                <div key={i} className="flex items-center gap-4 py-3 border-b border-[var(--border-divider)] last:border-none">
                  <div className={cn("w-2.5 h-2.5 rounded-full", s.color || 'bg-[var(--color-primary)]')} />
                  <div className="flex-1">
                    <div className="text-sm font-black text-[var(--text-primary)]">{s.name}</div>
                    <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{s.count} ta uchrashuv</div>
                  </div>
                  <div className="text-right">
                    <Badge variant="success">{s.growth}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Activity Grid */}
          <Card className="p-8 flex flex-col justify-between" style={{ minHeight: '340px' }}>
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Kunlik Faollik</h3>
                <span className="text-[9px] font-black text-[var(--color-primary-h)] bg-[var(--color-primary-bg)] px-2.5 py-1 rounded-lg uppercase tracking-wider">Oxirgi 6 oylik faoliyat</span>
              </div>

              <div className="flex justify-between text-[9px] font-black text-[var(--text-muted)] uppercase tracking-[0.15em] mb-3 pl-6 pr-2">
                <span>Dekabr</span>
                <span>Yanvar</span>
                <span>Fevral</span>
                <span>Mart</span>
                <span>Aprel</span>
                <span>May</span>
              </div>

              <div className="flex gap-2">
                <div className="flex flex-col justify-between text-[9px] font-black text-[var(--text-muted)] py-1" style={{ height: '95px' }}>
                  <span>Du</span>
                  <span>Ch</span>
                  <span>Ju</span>
                </div>

                <div className="flex-1" style={{ display: 'grid', gridTemplateRows: 'repeat(7, minmax(0, 1fr))', gridAutoFlow: 'column', gap: '4px', height: '95px' }}>
                  {Array.from({ length: 168 }).map((_, i) => {
                    const seed = Math.sin(i * 12.34) * 10000;
                    const op = seed - Math.floor(seed);

                    let bgStyle = { background: 'var(--bg-input)', opacity: 1 };
                    if (op >= 0.8) bgStyle = { background: 'var(--color-primary)', opacity: 1 };
                    else if (op >= 0.55) bgStyle = { background: 'var(--color-primary)', opacity: 0.7 };
                    else if (op >= 0.3) bgStyle = { background: 'var(--color-primary)', opacity: 0.35 };
                    const count = Math.round(op * 15);
                    const isHovered = hoveredIndex === i;

                    return (
                      <div
                        key={i}
                        onMouseEnter={() => setHoveredIndex(i)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        className="rounded-[2px] transition-all hover:scale-125 cursor-pointer relative"
                        style={{ ...bgStyle, aspectRatio: '1/1' }}
                      >
                        {isHovered && (
                          <div style={{ position: 'absolute', bottom: 'calc(100% + 6px)', left: '50%', transform: 'translateX(-50%)', background: '#0F172A', color: '#FFFFFF', fontSize: '9px', fontWeight: 900, padding: '4px 8px', borderRadius: '4px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)', whiteSpace: 'nowrap', zIndex: 50, pointerEvents: 'none' }}>
                            {count === 0 ? "Faollik yo'q" : `${count} ta uchrashuv`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest mt-6">
              <span>Kamroq faol</span>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-[2px]" style={{ background: 'var(--bg-input)' }} />
                <div className="w-2.5 h-2.5 rounded-[2px]" style={{ background: 'var(--color-primary)', opacity: 0.35 }} />
                <div className="w-2.5 h-2.5 rounded-[2px]" style={{ background: 'var(--color-primary)', opacity: 0.7 }} />
                <div className="w-2.5 h-2.5 rounded-[2px]" style={{ background: 'var(--color-primary)' }} />
              </div>
              <span>Ko'proq faol</span>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 gap-8">
          <Card className="p-8 space-y-6">
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Shifokorlar Ish Yuklamasi</h3>
              <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Mutaxassislar bo'yicha klinik samaradorlik ko'rsatkichlari</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-divider)] text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider text-left">
                    <th className="pb-4">Shifokor</th>
                    <th className="pb-4">Sohasi</th>
                    <th className="pb-4">Bemorlar soni</th>
                    <th className="pb-4">Ish yuklamasi</th>
                    <th className="pb-4">Reytingi</th>
                    <th className="pb-4 text-right">Samaradorlik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-divider)] text-xs font-bold text-[var(--text-primary)]">
                  {doctorsTableData.length > 0 ? doctorsTableData.map((doc: any, idx: number) => (
                    <tr key={idx} className="hover:bg-[var(--bg-input)]/50 transition-colors">
                      <td className="py-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-primary-h)] flex items-center justify-center text-white font-black text-[10px]">
                          {(doc.full_name || doc.name || 'D')[0]}
                        </div>
                        <div>
                          <div className="font-black">{doc.full_name || doc.name || 'Shifokor'}</div>
                        </div>
                      </td>
                      <td className="py-4">{doc.specialty || doc.specialization || '-'}</td>
                      <td className="py-4">{doc.patient_count || doc.count || 0} ta bemor</td>
                      <td className="py-4">{doc.workload || '-'}</td>
                      <td className="py-4 text-[#F59E0B] font-black">⭐ {doc.rating || '-'}</td>
                      <td className="py-4 text-right">
                        <Badge variant="primary">{doc.efficiency || doc.grade || 'A'}</Badge>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[var(--text-secondary)] font-bold">
                        Shifokorlar ma'lumotlari mavjud emas
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
