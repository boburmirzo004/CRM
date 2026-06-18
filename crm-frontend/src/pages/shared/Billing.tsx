import 'react';
import { CreditCard, Download } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Badge } from '../../components/UI';

const invoices = [
  { id: 'INV-2026-089', date: 'Nov 1, 2026', amount: '$299.00', status: 'Paid', method: 'Visa •••• 4242' },
  { id: 'INV-2026-078', date: 'Oct 1, 2026', amount: '$299.00', status: 'Paid', method: 'Visa •••• 4242' },
  { id: 'INV-2026-067', date: 'Sep 1, 2026', amount: '$299.00', status: 'Paid', method: 'Visa •••• 4242' },
  { id: 'INV-2026-056', date: 'Aug 1, 2026', amount: '$199.00', status: 'Paid', method: 'MasterCard •••• 8831' },
  { id: 'INV-2026-045', date: 'Jul 1, 2026', amount: '$199.00', status: 'Refunded', method: 'MasterCard •••• 8831' },
];

export default function BillingPage() {
  const { addToast } = useApp();

  return (
    <div className="page-container">
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Billing & Subscription</h1>
      <p style={{ color: 'var(--text-3)', marginBottom: '32px' }}>Manage your plan and payment methods</p>

      {/* Current Plan */}
      <div className="card mb-24" style={{ background: 'linear-gradient(135deg, var(--bg-2) 0%, var(--bg-0) 100%)', borderColor: 'var(--border-2)' }}>
        <div className="card-body">
          <div className="flex-between">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Pro Plan</h2>
                <Badge color="green">Active</Badge>
              </div>
              <p style={{ color: 'var(--text-2)', marginBottom: '16px' }}>Unlimited patients, priority support, advanced analytics, and team management.</p>
              <div style={{ display: 'flex', gap: '24px', fontSize: '13px', color: 'var(--text-3)' }}>
                <span>✓ Unlimited Users</span>
                <span>✓ Priority Support</span>
                <span>✓ Advanced Analytics</span>
                <span>✓ API Access</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '32px', fontWeight: 700 }}>$299<span style={{ fontSize: '14px', color: 'var(--text-3)', fontWeight: 400 }}>/mo</span></div>
              <div style={{ fontSize: '12px', color: 'var(--text-4)', marginTop: '4px' }}>Next billing: Dec 1, 2026</div>
              <button className="btn" style={{ marginTop: '12px' }}>Change Plan</button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2 gap-24 mb-24">
        {/* Payment Method */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Payment Method</h3><button className="btn btn-sm">Update</button></div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'var(--bg-2)', borderRadius: '8px', border: '1px solid var(--border-1)' }}>
              <CreditCard size={24} />
              <div>
                <div style={{ fontWeight: 500 }}>Visa ending in 4242</div>
                <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>Expires 12/2028</div>
              </div>
            </div>
          </div>
        </div>

        {/* Usage */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Current Usage</h3></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { label: 'Storage', used: '8.4 GB', total: '50 GB', pct: 17 },
              { label: 'API Calls', used: '12,450', total: '100,000', pct: 12 },
              { label: 'Team Members', used: '8', total: 'Unlimited', pct: 5 },
            ].map((u, i) => (
              <div key={i}>
                <div className="flex-between" style={{ marginBottom: '4px' }}><span style={{ fontSize: '13px' }}>{u.label}</span><span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{u.used} / {u.total}</span></div>
                <div className="progress"><div className="progress-fill" style={{ width: `${u.pct}%`, background: 'var(--blue)' }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invoices */}
      <div className="card">
        <div className="card-header"><h3 style={{ fontWeight: 600 }}>Invoice History</h3></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th><th>Method</th><th>Action</th></tr></thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 500 }}>{inv.id}</td>
                  <td style={{ color: 'var(--text-2)' }}>{inv.date}</td>
                  <td style={{ fontWeight: 600 }}>{inv.amount}</td>
                  <td><Badge color={inv.status === 'Paid' ? 'green' : 'yellow'}>{inv.status}</Badge></td>
                  <td style={{ color: 'var(--text-3)' }}>{inv.method}</td>
                  <td><button className="btn btn-sm" onClick={() => addToast('Downloaded', `${inv.id} saved.`)}><Download size={12} /> PDF</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
