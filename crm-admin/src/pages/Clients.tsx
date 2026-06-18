import React, { useState } from 'react';
import { useAdmin } from '../hooks/useAdmin';
import { Search, Plus, ExternalLink, Shield, Power, Trash2, X, Globe, Building2, User } from 'lucide-react';

export default function ClientsPage() {
  const { tenants, createTenant, updateTenantStatus, deleteTenant, addToast } = useAdmin();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTenant, setNewTenant] = useState({
    name: '',
    subdomain: '',
    type: 'Clinic' as 'Clinic' | 'Education',
    plan: 'Basic' as 'Basic' | 'Pro' | 'Enterprise',
    users: 0,
    region: 'Uzbekistan'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTenant(newTenant);
    setIsModalOpen(false);
    setNewTenant({ name: '', subdomain: '', type: 'Clinic', plan: 'Basic', users: 0, region: 'Uzbekistan' });
  };

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Tenant Control Center</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Manage multi-tenant SaaS instances and infrastructure isolation.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}><Plus size={14} /> Provision New Instance</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID / Created</th>
                <th>Tenant Name</th>
                <th>Subdomain</th>
                <th>Type</th>
                <th>Users</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map(t => (
                <tr key={t.id}>
                  <td>
                    <div style={{ fontFamily: 'monospace', color: 'var(--text-4)', fontSize: '11px' }}>{t.id}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{t.createdAt}</div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{t.name}</td>
                  <td><span style={{ color: 'var(--primary)', fontWeight: 500 }}>{t.subdomain}</span>.crm.uz</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {t.type === 'Clinic' ? <Shield size={14} color="var(--blue)" /> : <Building2 size={14} color="var(--purple)" />}
                      {t.type}
                    </div>
                  </td>
                  <td>{t.users}</td>
                  <td><span className={`badge badge-${t.plan === 'Enterprise' ? 'purple' : t.plan === 'Pro' ? 'blue' : 'yellow'}`}>{t.plan}</span></td>
                  <td>
                    <span className={`badge badge-${t.status === 'Active' ? 'green' : t.status === 'Pending' ? 'yellow' : t.status === 'Suspended' ? 'red' : 'red'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon" title="Login as Admin" onClick={() => addToast('Redirecting', `Logging into ${t.subdomain} dashboard...`, 'info')}><ExternalLink size={15} /></button>
                      <button className="btn-icon" title="Toggle Status" onClick={() => updateTenantStatus(t.id, t.status === 'Active' ? 'Suspended' : 'Active')}><Power size={15} /></button>
                      <button className="btn-icon" title="Delete Tenant" onClick={() => { if(confirm('Delete this tenant? This action is permanent and will drop the schema.')) deleteTenant(t.id) }}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px' }}>Provision New Tenant</h3>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="input-group">
                  <label className="input-label">Organization Name</label>
                  <input 
                    className="input" 
                    placeholder="e.g. Shifa Medical Center" 
                    required 
                    value={newTenant.name}
                    onChange={e => setNewTenant({...newTenant, name: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Subdomain</label>
                  <div className="input-with-icon">
                    <Globe size={14} className="icon" />
                    <input 
                      className="input" 
                      placeholder="shifa" 
                      required 
                      value={newTenant.subdomain}
                      onChange={e => setNewTenant({...newTenant, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-0]/g, '')})}
                    />
                    <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', fontSize: '12px' }}>.crm.uz</span>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="input-group">
                    <label className="input-label">Industry Type</label>
                    <select className="input select" value={newTenant.type} onChange={e => setNewTenant({...newTenant, type: e.target.value as any})}>
                      <option value="Clinic">Clinic</option>
                      <option value="Education">Education</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Initial Plan</label>
                    <select className="input select" value={newTenant.plan} onChange={e => setNewTenant({...newTenant, plan: e.target.value as any})}>
                      <option value="Basic">Basic (Free Trial)</option>
                      <option value="Pro">Pro Plan</option>
                      <option value="Enterprise">Enterprise</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Initialize Instance</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
