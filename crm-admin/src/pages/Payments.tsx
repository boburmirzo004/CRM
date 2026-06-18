import React, { useState, useEffect } from 'react';
import { 
  CreditCard, DollarSign, TrendingUp, Sparkles 
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAdmin } from '../hooks/useAdmin';
import api from '../api/axios';

export default function PaymentsPage() {
  const { dashboardStats, addToast } = useAdmin();
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchRevenueHistory = async () => {
      try {
        const res = await api.get('/superadmin/revenue-history/');
        if (res.data?.data?.chart_data) {
          setChartData(res.data.data.chart_data);
        }
      } catch (err) {
        console.error('Failed to fetch revenue history', err);
      }
    };
    fetchRevenueHistory();
  }, []);
  const [currency, setCurrency] = useState<'USD' | 'UZS'>('USD');
  const rate = 12800; // 1 USD = 12800 UZS

  const formatMoney = (amount: number) => {
    if (currency === 'UZS') {
      return (amount * rate).toLocaleString('uz-UZ') + ' UZS';
    }
    return '$' + amount.toLocaleString('en-US', { maximumFractionDigits: 0 });
  };

  const [pricingPlans, setPricingPlans] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch real subscriptions/transactions
        const txRes = await api.get('/superadmin/subscriptions/');
        if (txRes.data?.data?.results) {
          setTransactions(txRes.data.data.results);
        }
        
        // Fetch real plans
        const plansRes = await api.get('/superadmin/plans/');
        if (plansRes.data?.data) {
          setPricingPlans(plansRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch payments data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<string>('');

  const handleUpdatePriceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlanId || !editPrice) return;
    const numPrice = parseFloat(editPrice);
    if (isNaN(numPrice)) return;

    try {
      setLoading(true);
      const res = await api.patch(`/superadmin/plans/${activePlanId}/`, {
        price_usd: numPrice
      });
      if (res.data?.success) {
        setPricingPlans(prev => prev.map(p => {
          if (p.id === activePlanId) {
            return { ...p, price_usd: numPrice };
          }
          return p;
        }));
        addToast('Muvaffaqiyat', 'Tarif narxi yangilandi.', 'success');
      }
    } catch (err: any) {
      addToast('Xato', 'Narxni yangilashda xato: ' + (err.response?.data?.detail || err.message), 'error');
    } finally {
      setLoading(false);
      setActivePlanId(null);
      setEditPrice('');
    }
  };

  return (
    <div className="page-container">
      {/* Header with Currency Switcher */}
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Platform Financial Command Center</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Real-time SaaS billing metrics, subscription controls and transaction gateway audit.</p>
        </div>

        {/* Currency Switcher */}
        <div style={{ display: 'flex', background: 'var(--bg-2)', padding: '6px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-1)' }}>
          <button 
            type="button" 
            onClick={() => setCurrency('USD')} 
            className={`btn btn-sm ${currency === 'USD' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '8px', padding: '6px 16px', fontWeight: 700 }}
          >
            USD ($)
          </button>
          <button 
            type="button" 
            onClick={() => setCurrency('UZS')} 
            className={`btn btn-sm ${currency === 'UZS' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '8px', padding: '6px 16px', fontWeight: 700 }}
          >
            UZS (So'm)
          </button>
        </div>
      </div>

      {/* Financial stats */}
      <div className="grid-3 mb-24">
        <div className="card stat-card tilt-card" style={{ background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)' }}>
          <div className="flex-between" style={{ marginBottom: '12px' }}>
            <div style={{ padding: '8px', background: 'var(--bg-hover)', borderRadius: '8px', border: '1px solid var(--border-1)' }}>
              <CreditCard size={18} color="var(--primary)" />
            </div>
          </div>
          <div className="stat-label">Platform Total MRR (Monthly Recurring Revenue)</div>
          <div className="stat-value" style={{ color: 'var(--text-0)' }}>{formatMoney(dashboardStats?.mrr_usd || 0)}</div>
        </div>

        <div className="card stat-card tilt-card" style={{ background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)' }}>
          <div className="flex-between" style={{ marginBottom: '12px' }}>
            <div style={{ padding: '8px', background: 'var(--bg-hover)', borderRadius: '8px', border: '1px solid var(--border-1)' }}>
              <TrendingUp size={18} color="var(--green)" />
            </div>
          </div>
          <div className="stat-label">Total Annualized Run Rate (ARR)</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{formatMoney(dashboardStats?.arr_usd || 0)}</div>
        </div>

        <div className="card stat-card tilt-card" style={{ background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)' }}>
          <div className="flex-between" style={{ marginBottom: '12px' }}>
            <div style={{ padding: '8px', background: 'var(--bg-hover)', borderRadius: '8px', border: '1px solid var(--border-1)' }}>
              <Sparkles size={18} color="var(--purple)" />
            </div>
          </div>
          <div className="stat-label">Average Revenue Per Tenant (ARPU)</div>
          <div className="stat-value" style={{ color: 'var(--purple)' }}>{formatMoney(dashboardStats?.arpu_usd || 0)}</div>
        </div>
      </div>

      <div className="grid-2 gap-24 mb-24">
        {/* Monthly Revenue Chart */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Monthly Recurring Revenue Progress</h3></div>
          <div className="card-body" style={{ height: '280px' }}>
            {chartData.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-4)' }}>
                Hozircha revenue ma'lumotlari mavjud emas
              </div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevAdmin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-1)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis 
                  stroke="var(--text-4)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(v) => currency === 'UZS' ? `${(v * rate / 1000000).toFixed(0)}M` : `$${v/1000}k`} 
                />
                <Tooltip 
                  formatter={(v: any) => [formatMoney(v), 'Revenue']}
                  contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '8px', color: 'var(--text-1)' }}
                  itemStyle={{ color: 'var(--primary)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="var(--primary)" fillOpacity={1} fill="url(#colorRevAdmin)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Dynamic Plan Customizer */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Global Subscription Pricing Configurator</h3></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {pricingPlans.map((p) => (
              <div key={p.id} className="flex-between" style={{ padding: '16px', background: 'var(--bg-2)', borderRadius: '12px', border: '1px solid var(--border-1)' }}>
                <div>
                  <h4 style={{ fontWeight: 700, color: 'var(--text-0)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {p.name}
                    {p.id === 'pro' && <span className="badge badge-primary">Most Popular</span>}
                  </h4>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--primary)', marginTop: '4px' }}>
                    {formatMoney(p.price_usd)} <span style={{ fontSize: '11px', color: 'var(--text-4)', fontWeight: 400 }}>/ oylik per tenant</span>
                  </div>
                </div>
                <button 
                  onClick={() => { setActivePlanId(p.id); setEditPrice(p.price_usd.toString()); }}
                  className="btn btn-sm"
                  disabled={loading}
                >
                  Tarifni Tahrirlash
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Plan Modal */}
      {activePlanId && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Tarif Narxini O'zgartirish</h3>
              <button className="btn-icon" onClick={() => setActivePlanId(null)}>×</button>
            </div>
            <form onSubmit={handleUpdatePriceSubmit}>
              <div className="modal-body">
                <div className="input-group">
                  <label className="input-label">Yangi oylik narx (USDda kiriting)</label>
                  <div className="input-with-icon">
                    <DollarSign size={14} className="icon" />
                    <input 
                      type="number" 
                      required 
                      className="input" 
                      style={{ paddingLeft: '32px' }}
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)} 
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-4)', marginTop: '4px' }}>
                    Avtomatik ravishda milliy valyutadagi narx: **{(parseFloat(editPrice || '0') * rate).toLocaleString('uz-UZ')} UZS** bo'ladi.
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setActivePlanId(null)}>Bekor qilish</button>
                <button type="submit" className="btn btn-primary">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recent transactions */}
      <div className="card">
        <div className="card-header"><h3 style={{ fontWeight: 600 }}>SaaS Platform Transaction Audit Log</h3></div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Tenant Client</th>
                <th>Industry Type</th>
                <th>Assigned Plan</th>
                <th>Amount Paid</th>
                <th>Gateway Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '20px', color: 'var(--text-4)' }}>Tranzaksiyalar mavjud emas</td></tr>
              ) : transactions.map((tx, i) => (
                <tr key={tx.id || i}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-3)' }}>{tx.id || `TX-100${i}`}</td>
                  <td style={{ fontWeight: 600 }}>{tx.client || tx.organization?.name || 'Unknown'}</td>
                  <td>
                    <span className={`badge ${tx.type === 'Clinic' || tx.organization?.business_type === 'clinic' ? 'badge-blue' : 'badge-purple'}`}>
                      {tx.type || tx.organization?.business_type || 'Unknown'}
                    </span>
                  </td>
                  <td>{tx.plan?.name || tx.plan || 'Basic'}</td>
                  <td style={{ fontWeight: 800, color: (tx.status === 'active' || tx.status === 'completed') ? 'var(--green)' : 'var(--text-1)' }}>
                    {formatMoney(tx.amount_paid_usd || tx.usdPrice || 0)}
                  </td>
                  <td>
                    <span className={`badge badge-${(tx.status === 'active' || tx.status === 'completed') ? 'green' : (tx.status === 'failed' || tx.status === 'past_due') ? 'red' : 'yellow'}`}>
                      {tx.status || 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
