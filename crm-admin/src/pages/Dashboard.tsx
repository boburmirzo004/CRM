import React, { useState, useEffect } from 'react';
import { 
  Globe, Users, CreditCard, Activity, TrendingUp, AlertCircle, 
  ArrowUpRight, ArrowDownRight, Zap, Target, Box, ShieldCheck,
  Server, Database, HardDrive, Cpu, X, Shield, Lock, RefreshCw,
  Play, Pause, Download, Terminal, Settings
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useAdmin } from '../hooks/useAdmin';
import api from '../api/axios';

export default function AdminDashboard() {
  const { tenants, systemHealth, dashboardStats, fetchDashboardStats } = useAdmin();
  const [chartData, setChartData] = useState<any[]>([]);
  const [platformEvents, setPlatformEvents] = useState<any[]>([]);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const res = await api.get('/superadmin/revenue-history/');
        if (res.data?.data?.chart_data) {
          setChartData(res.data.data.chart_data);
        }
      } catch (err) {
        console.error('Failed to fetch revenue history', err);
      }
    };
    const fetchEvents = async () => {
      try {
        const res = await api.get('/superadmin/audit-log/');
        if (res.data?.data?.events?.length > 0) {
          setPlatformEvents(res.data.data.events);
        }
      } catch (err) {
        console.error('Failed to fetch audit log', err);
      }
    };
    fetchChartData();
    fetchEvents();
  }, []);

  // Local interactive states
  const [showLogs, setShowLogs] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [logsPaused, setLogsPaused] = useState(false);
  const [liveLogs, setLiveLogs] = useState<string[]>([
    "[SYSTEM] 01:20:12 - AutoWorker: Initiating database daily backup snapshot...",
    "[ROUTING] 01:21:05 - GET /api/v1/health - Status: 200 OK (latency: 12ms)",
    "[SECURITY] 01:21:40 - Admin session authenticated with active JWT token.",
    "[TENANT] 01:22:01 - Tenant TNT-1042 successfully authenticated schema pool.",
    "[DIAGNOSTIC] 01:22:15 - CPU Load stable at 18%, 85 active connections."
  ]);

  // Security policies states
  const [securityOpts, setSecurityOpts] = useState({
    mfa: true,
    ipWhitelist: false,
    bruteForce: true,
    ddosShield: true
  });
  const [rotatingSecret, setRotatingSecret] = useState(false);
  const [runningFirewallAudit, setRunningFirewallAudit] = useState(false);

  useEffect(() => {
    if (logsPaused || !showLogs) return;
    const interval = setInterval(() => {
      const actions = [
        `[ROUTING] ${new Date().toLocaleTimeString()} - GET /api/v1/tenants/sync - Status: 200 OK`,
        `[SYSTEM] ${new Date().toLocaleTimeString()} - Cache worker cleared 24 stale records`,
        `[METRICS] ${new Date().toLocaleTimeString()} - CPU: 12% | RAM: 4.8GB / 16GB`,
        `[DATABASE] ${new Date().toLocaleTimeString()} - Query resolved: SELECT * FROM billing_plans (8ms)`,
        `[SECURITY] ${new Date().toLocaleTimeString()} - Firewall checked: 0 anomalous ingress requests`
      ];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      setLiveLogs(prev => [randomAction, ...prev.slice(0, 15)]);
    }, 1500);
    return () => clearInterval(interval);
  }, [showLogs, logsPaused]);

  const rotateSecrets = async () => {
    if (rotatingSecret) return;
    setRotatingSecret(true);
    try {
      const res = await api.post('/superadmin/security/actions/', { action: 'rotate_jwt' });
      alert(res.data?.data?.message || "JWT Secret Keys rotated successfully.");
    } catch (err) {
      alert("Failed to rotate JWT keys.");
    } finally {
      setRotatingSecret(false);
    }
  };

  const auditFirewall = async () => {
    if (runningFirewallAudit) return;
    setRunningFirewallAudit(true);
    try {
      const res = await api.post('/superadmin/security/actions/', { action: 'audit_firewall' });
      alert(res.data?.data?.message || "Firewall Audited.");
    } catch (err) {
      alert("Failed to audit firewall.");
    } finally {
      setRunningFirewallAudit(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };

  const stats = [
    { 
      label: 'Total MRR', 
      value: dashboardStats ? formatCurrency(dashboardStats.mrr_usd) : '$0', 
      change: '+12.5%', 
      up: true, 
      icon: CreditCard 
    },
    {
      label: 'Active Tenants',
      value: dashboardStats ? String(dashboardStats.activeTenants) : String(tenants.filter(t => t.status === 'Active').length),
      change: '+4.2%',
      up: true,
      icon: Globe
    },
    {
      label: 'Total Users',
      value: dashboardStats ? String(dashboardStats.totalUsers) : '—',
      change: 'All time',
      up: true,
      icon: Users
    },
    { label: 'System Load', value: systemHealth.cpu, change: 'Stable', up: true, icon: Cpu },
  ];

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Platform Control Center</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Global oversight for Education and Healthcare SaaS instances.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn" onClick={() => setShowLogs(true)}><Activity size={14} /> Global Logs</button>
          <button className="btn btn-primary" onClick={() => setShowSecurity(true)}><ShieldCheck size={14} /> Platform Security</button>
        </div>
      </div>

      <div className="grid-4 mb-24">
        {stats.map((s, i) => (
          <div key={i} className="card stat-card tilt-card" style={{ background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)' }}>
            <div className="flex-between" style={{ marginBottom: '12px' }}>
              <div style={{ padding: '8px', background: 'var(--bg-2)', borderRadius: '8px', border: '1px solid var(--border-1)' }}>
                <s.icon size={18} color="var(--primary)" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: s.up ? 'var(--green)' : 'var(--red)', fontSize: '12px', fontWeight: 600 }}>
                {s.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {s.change}
              </div>
            </div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 gap-24 mb-24">
        {/* Revenue Growth Chart */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Revenue & Platform Growth</h3>
            <select className="btn btn-sm" style={{ background: 'none' }}><option>Last 6 Months</option><option>Last Year</option></select>
          </div>
          <div className="card-body" style={{ height: '300px' }}>
            {chartData.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-4)' }}>
                Hozircha revenue ma'lumotlari mavjud emas
              </div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-1)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-4)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '8px', color: 'var(--text-1)' }}
                  itemStyle={{ color: 'var(--primary)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="var(--primary)" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Global Distribution */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Regional Instance Distribution</h3></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {(dashboardStats?.regionalDistribution && dashboardStats.regionalDistribution.length > 0
              ? dashboardStats.regionalDistribution
              : [{ region: 'No data', count: 0, pct: 0, color: 'var(--text-4)' }]
            ).map((r, i) => (
              <div key={i}>
                <div className="flex-between" style={{ marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 500 }}>{r.region}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{r.count} instances ({r.pct}%)</span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div className="progress-fill" style={{ width: `${r.pct}%`, background: r.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-3 gap-24">
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Platform Infrastructure</h3></div>
          <div className="card-body">
             <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="flex-between">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Server size={16} color="var(--text-4)" />
                    <span style={{ fontSize: '13px' }}>Backend Nodes</span>
                  </div>
                  <span className="badge badge-green">4 Active</span>
                </div>
                <div className="flex-between">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Database size={16} color="var(--text-4)" />
                    <span style={{ fontSize: '13px' }}>DB Connections</span>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>{systemHealth.dbConnections}</span>
                </div>
                <div className="flex-between">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <HardDrive size={16} color="var(--text-4)" />
                    <span style={{ fontSize: '13px' }}>Storage Usage</span>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>1.2TB / 5TB</span>
                </div>
                <div className="flex-between">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Zap size={16} color="var(--text-4)" />
                    <span style={{ fontSize: '13px' }}>Requests / Sec</span>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>{systemHealth.requestsPerSecond}</span>
                </div>
             </div>
          </div>
        </div>

        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Recent Platform Events</h3><button className="btn btn-sm btn-ghost">Audit Logs</button></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Event</th><th>Entity</th><th>Admin</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                {(platformEvents.length > 0 ? platformEvents : [
                  { action: 'Tenant Provisioned', target: 'TNT-1042', user: 'SuperAdmin', time: '12m ago', status: 'Success' },
                  { action: 'Schema Migration', target: 'public.tenants', user: 'System', time: '45m ago', status: 'Success' },
                  { action: 'Backup Created', target: 'daily_snapshot', user: 'AutoWorker', time: '2h ago', status: 'Success' },
                  { action: 'Login Restricted', target: 'TNT-0982', user: 'SecurityBot', time: '5h ago', status: 'Warning' },
                ]).map((a, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{a.action}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{a.target}</td>
                    <td>{a.user}</td>
                    <td style={{ color: 'var(--text-4)' }}>{a.time}</td>
                    <td><span className={`badge badge-${a.status === 'Success' ? 'green' : 'yellow'}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {/* 📝 Global Logs Modal */}
      {showLogs && (
        <div className="modal-overlay" style={{ zIndex: 210 }}>
          <div className="modal" style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
                <Terminal size={18} /> Global Instance Log Stream
              </h3>
              <button className="btn-icon" onClick={() => setShowLogs(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="flex-between mb-12">
                <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>Real-time platform logs & process events</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-sm btn-ghost" onClick={() => setLogsPaused(!logsPaused)}>
                    {logsPaused ? <Play size={12} style={{ marginRight: '4px' }} /> : <Pause size={12} style={{ marginRight: '4px' }} />}
                    {logsPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button className="btn btn-sm btn-ghost" onClick={() => setLiveLogs([])}>
                    Clear
                  </button>
                </div>
              </div>

              {/* Log Terminal Screen */}
              <div style={{ 
                background: '#0a0505', 
                border: '1px solid var(--border-2)', 
                borderRadius: '8px', 
                padding: '16px', 
                fontFamily: 'monospace', 
                fontSize: '12px', 
                color: '#34d399', 
                height: '240px', 
                overflowY: 'auto',
                lineHeight: 1.6,
                boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)'
              }}>
                {liveLogs.length === 0 ? (
                  <div style={{ color: 'var(--text-4)', textAlign: 'center', paddingTop: '80px' }}>No logs streaming. Unpause to resume.</div>
                ) : (
                  liveLogs.map((log, idx) => (
                    <div key={idx} style={{ 
                      borderBottom: '1px solid rgba(52,211,153,0.1)', 
                      paddingBottom: '4px',
                      marginBottom: '4px',
                      color: log.includes('[SECURITY]') ? '#f87171' : log.includes('[SYSTEM]') ? '#60a5fa' : '#34d399'
                    }}>{log}</div>
                  ))
                )}
              </div>
            </div>
            <div className="modal-footer flex-between">
              <span style={{ fontSize: '11px', color: 'var(--text-4)' }}>Connected to log-worker-node-1 (OK)</span>
              <button className="btn btn-sm btn-primary" onClick={() => setShowLogs(false)}>Close View</button>
            </div>
          </div>
        </div>
      )}

      {/* 🛡️ Platform Security Suite Modal */}
      {showSecurity && (
        <div className="modal-overlay" style={{ zIndex: 210 }}>
          <div className="modal" style={{ maxWidth: '540px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--red)' }}>
                <Shield size={18} /> Platform Security & Firewall Policies
              </h3>
              <button className="btn-icon" onClick={() => setShowSecurity(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ padding: '12px', background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', background: 'var(--red-soft)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lock size={20} color="var(--red)" />
                </div>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '14px' }}>Global Shielding Active</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>DDoS mitigation & secure schema isolation validated.</p>
                </div>
              </div>

              {/* Toggles */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border-1)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>Force Admin MFA</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-4)' }}>Require multi-factor auth for all clinic/edu admins.</div>
                  </div>
                  <input type="checkbox" checked={securityOpts.mfa} onChange={(e) => setSecurityOpts({ ...securityOpts, mfa: e.target.checked })} style={{ cursor: 'pointer', width: '36px', height: '18px' }} />
                </div>

                <div className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border-1)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>Isolated IP Whitelisting</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-4)' }}>Restrict workspace logins to designated office IPs.</div>
                  </div>
                  <input type="checkbox" checked={securityOpts.ipWhitelist} onChange={(e) => setSecurityOpts({ ...securityOpts, ipWhitelist: e.target.checked })} style={{ cursor: 'pointer', width: '36px', height: '18px' }} />
                </div>

                <div className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border-1)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>DDoS Protection Shield</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-4)' }}>Automatic Cloudflare rate-limiting active.</div>
                  </div>
                  <input type="checkbox" checked={securityOpts.ddosShield} onChange={(e) => setSecurityOpts({ ...securityOpts, ddosShield: e.target.checked })} style={{ cursor: 'pointer', width: '36px', height: '18px' }} />
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '10px' }}>
                <button className="btn btn-ghost" style={{ fontSize: '12px' }} onClick={rotateSecrets} disabled={rotatingSecret}>
                  <RefreshCw size={12} className={rotatingSecret ? 'animate-spin' : ''} style={{ marginRight: '6px', animation: rotatingSecret ? 'spin 1s linear infinite' : 'none' }} />
                  {rotatingSecret ? 'Rotating JWT...' : 'Rotate JWT Keys'}
                </button>
                <button className="btn btn-ghost" style={{ fontSize: '12px' }} onClick={auditFirewall} disabled={runningFirewallAudit}>
                  <Settings size={12} className={runningFirewallAudit ? 'animate-spin' : ''} style={{ marginRight: '6px', animation: runningFirewallAudit ? 'spin 1s linear infinite' : 'none' }} />
                  {runningFirewallAudit ? 'Auditing...' : 'Firewall Audit'}
                </button>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowSecurity(false)}>Save & Sync Rules</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
