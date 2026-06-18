import React, { useState, useEffect } from 'react';
import { Zap, Puzzle, Key, Terminal, Code } from 'lucide-react';
import api from '../api/axios';

export default function APIIntegrationsPage() {
  const [endpoints, setEndpoints] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchEndpoints = async () => {
      try {
        setLoading(true);
        const res = await api.get('/superadmin/endpoint-health/');
        if (res.data?.data) {
          const epData = res.data.data.endpoints || res.data.data;
          setEndpoints(Array.isArray(epData) ? epData : []);
        }
      } catch (err) {
        console.error('Failed to fetch endpoint health', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEndpoints();
  }, []);
  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>APIs & Integrations</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Manage external services and API gateways.</p>
        </div>
      </div>

      <div className="grid-2 gap-24">
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>External Integrations</h3><button className="btn btn-sm">Connect New</button></div>
          <div className="card-body">
            {[
              { name: 'Stripe Payments', status: 'Connected', icon: Zap },
              { name: 'Twilio SMS Gateway', status: 'Connected', icon: Puzzle },
              { name: 'AWS S3 Storage', status: 'Connected', icon: Code },
              { name: 'Google Calendar API', status: 'Disconnected', icon: Key },
            ].map((int, i) => (
              <div key={i} className="flex-between" style={{ padding: '16px', background: 'var(--bg-2)', borderRadius: '8px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <int.icon size={20} color="var(--blue)" />
                  <div style={{ fontWeight: 500 }}>{int.name}</div>
                </div>
                <span className={`badge badge-${int.status === 'Connected' ? 'green' : 'red'}`}>{int.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>System Endpoints</h3></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Endpoint</th><th>Method</th><th>Status</th></tr></thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={3} style={{ textAlign: 'center', padding: '16px' }}>Loading endpoints...</td></tr>
                ) : endpoints.length === 0 ? (
                  <tr><td colSpan={3} style={{ textAlign: 'center', padding: '16px' }}>No endpoints data</td></tr>
                ) : endpoints.map((e, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{e.path} <span style={{ fontSize: '10px', color: 'var(--text-4)' }}>({e.label})</span></td>
                    <td><Badge color="blue">{e.method}</Badge></td>
                    <td>
                      <span className={`badge badge-${e.health === 'healthy' || e.health === 'ok' ? 'green' : e.health === 'degraded' || e.health === 'slow' ? 'yellow' : 'red'}`}>
                        {e.health === 'healthy' || e.health === 'ok' ? 'Healthy' : e.health === 'degraded' || e.health === 'slow' ? 'Degraded' : 'Offline'}
                      </span>
                      <span style={{ fontSize: '10px', color: 'var(--text-4)', marginLeft: '8px' }}>
                        {e.latency_ms !== null ? `${e.latency_ms}ms` : 'timeout'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const Badge = ({ children, color }: { children: any, color: string }) => (
  <span className={`badge badge-${color}`} style={{ fontSize: '10px' }}>{children}</span>
);
