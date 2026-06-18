import React from 'react';
import { useAdmin } from '../hooks/useAdmin';
import { Activity, Database, Cpu, Clock, Trash2, RefreshCw, Zap } from 'lucide-react';
import api from '../api/axios';

export default function SystemHealthPage() {
  const { systemHealth, addToast } = useAdmin();

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>System Health</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Real-time server metrics and background tasks.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={async () => {
            try {
              await api.post('/superadmin/system/actions/', { action: 'clear_cache' });
              addToast('System', 'Cache cleared successfully.');
            } catch (err) { addToast('Error', 'Failed to clear cache.', 'error'); }
          }}><Trash2 size={14} /> Clear Cache</button>
          
          <button className="btn btn-primary" onClick={async () => {
            try {
              await api.post('/superadmin/system/actions/', { action: 'restart_services' });
              addToast('System', 'System services restarting...');
            } catch (err) { addToast('Error', 'Failed to restart services.', 'error'); }
          }}><RefreshCw size={14} /> Restart Services</button>
        </div>
      </div>

      <div className="grid-4 mb-24">
        {[
          { label: 'CPU Usage', value: systemHealth.cpu, icon: Cpu, color: 'var(--blue)' },
          { label: 'Memory', value: systemHealth.memory, icon: Database, color: 'var(--purple)' },
          { label: 'Cache Status', value: systemHealth.cache, icon: Zap, color: 'var(--green)' },
          { label: 'Uptime', value: systemHealth.uptime, icon: Clock, color: 'var(--yellow)' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ padding: '8px', background: 'var(--bg-2)', borderRadius: '8px' }}><s.icon size={20} color={s.color} /></div>
              <div style={{ fontSize: '13px', color: 'var(--text-3)' }}>{s.label}</div>
            </div>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header"><h3 style={{ fontWeight: 600 }}>Background Tasks</h3></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Task Name</th><th>Queue</th><th>Status</th><th>Started</th><th>Duration</th></tr></thead>
            <tbody>
              {systemHealth.recentTasks && systemHealth.recentTasks.length > 0 ? (
                systemHealth.recentTasks.map((t: any, i: number) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{t.name}</td>
                    <td>{t.queue}</td>
                    <td><span className={`badge badge-${t.status === 'STARTED' ? 'blue' : t.status === 'SUCCESS' ? 'green' : 'yellow'}`}>{t.status}</span></td>
                    <td>{new Date(t.started).toLocaleString()}</td>
                    <td style={{ color: 'var(--text-4)' }}>-</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '16px', color: 'var(--text-4)' }}>No background tasks found in celery results</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
