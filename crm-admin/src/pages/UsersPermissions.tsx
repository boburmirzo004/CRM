import React, { useState, useEffect } from 'react';
import { Shield, Key, UserCheck, Lock, Plus, Edit3, Trash2, X, Search, Check } from 'lucide-react';
import api from '../api/axios';

interface Role {
  id: number;
  name: string;
  role_type?: string;
  description?: string;
  is_active?: boolean;
  users_count?: number;
  permissions?: Permission[];
}

interface Permission {
  id: number;
  name: string;
  codename: string;
  module?: string;
}

export default function UsersPermissionsPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [showCreateRole, setShowCreateRole] = useState(false);
  const [showEditRole, setShowEditRole] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formRoleType, setFormRoleType] = useState('tenant');
  const [formPermissionIds, setFormPermissionIds] = useState<number[]>([]);
  const [permSearch, setPermSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rolesRes, permsRes] = await Promise.all([
        api.get('/auth/admin/roles/').catch(() => ({ data: { data: [] } })),
        api.get('/auth/admin/permissions/').catch(() => ({ data: { data: [] } }))
      ]);

      const rolesData = rolesRes.data.data || [];
      const permsData = permsRes.data.data || [];

      setRoles(Array.isArray(rolesData) ? rolesData : rolesData.results || []);
      setPermissions(Array.isArray(permsData) ? permsData : permsData.results || []);
    } catch (err) {
      console.error('Failed to fetch roles', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Create Role
  const handleCreateRole = async () => {
    if (!formName.trim()) return;
    try {
      setSaving(true);
      await api.post('/auth/admin/roles/create/', {
        name: formName,
        description: formDescription,
        role_type: formRoleType,
        permission_ids: formPermissionIds,
      });
      alert(`"${formName}" roli muvaffaqiyatli yaratildi!`);
      setShowCreateRole(false);
      resetForm();
      await fetchData();
    } catch (err: any) {
      alert('Rol yaratishda xato: ' + (err.response?.data?.errors || err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  };

  // Edit Role
  const handleEditRole = async () => {
    if (!selectedRole || !formName.trim()) return;
    try {
      setSaving(true);
      await api.patch(`/auth/admin/roles/${selectedRole.id}/update/`, {
        name: formName,
        description: formDescription,
        role_type: formRoleType,
      });
      // Permissionlarni alohida yangilash
      if (formPermissionIds.length > 0) {
        await api.patch(`/auth/admin/roles/${selectedRole.id}/permissions/`, {
          action: 'set',
          permission_ids: formPermissionIds,
        });
      }
      alert(`"${formName}" roli muvaffaqiyatli yangilandi!`);
      setShowEditRole(false);
      resetForm();
      await fetchData();
    } catch (err: any) {
      alert('Rolni yangilashda xato: ' + (err.response?.data?.errors || err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  };

  // Delete Role
  const handleDeleteRole = async () => {
    if (!selectedRole) return;
    try {
      setSaving(true);
      await api.delete(`/auth/admin/roles/${selectedRole.id}/delete/`);
      alert(`"${selectedRole.name}" roli o'chirildi!`);
      setShowDeleteConfirm(false);
      setSelectedRole(null);
      await fetchData();
    } catch (err: any) {
      alert("Rolni o'chirishda xato: " + (err.response?.data?.errors || err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (role: Role) => {
    setSelectedRole(role);
    setFormName(role.name);
    setFormDescription(role.description || '');
    setFormRoleType(role.role_type || 'tenant');
    setFormPermissionIds(role.permissions?.map(p => p.id) || []);
    setShowEditRole(true);
  };

  const openDeleteConfirm = (role: Role) => {
    setSelectedRole(role);
    setShowDeleteConfirm(true);
  };

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormRoleType('tenant');
    setFormPermissionIds([]);
    setPermSearch('');
    setSelectedRole(null);
  };

  const togglePermission = (id: number) => {
    setFormPermissionIds(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const filteredPermissions = permissions.filter(p =>
    (p.name || p.codename || '').toLowerCase().includes(permSearch.toLowerCase())
  );

  const getScopeLabel = (role: Role) => {
    if (role.role_type === 'superadmin') return 'Global';
    if (role.role_type === 'tenant') return 'Tenant';
    return role.role_type || 'Global';
  };

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Roles & Permissions</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Global Role-Based Access Control (RBAC) configuration.</p>
        </div>
      </div>

      <div className="grid-2 gap-24">
        {/* Roles Table */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Global Roles</h3>
            <button className="btn btn-sm btn-primary" onClick={() => { resetForm(); setShowCreateRole(true); }}>
              <Plus size={14} /> Add Role
            </button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Role</th><th>Scope</th><th>Users</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                ) : roles.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: 'var(--text-4)' }}>No roles found</td></tr>
                ) : roles.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Shield size={14} color="var(--blue)" /> {r.name}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${getScopeLabel(r) === 'Global' ? 'purple' : 'blue'}`} style={{ fontSize: '10px' }}>
                        {getScopeLabel(r)}
                      </span>
                    </td>
                    <td>{r.users_count || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="btn-icon" onClick={() => openEditModal(r)} title="Tahrirlash">
                          <Edit3 size={14} color="var(--blue)" />
                        </button>
                        <button className="btn-icon" onClick={() => openDeleteConfirm(r)} title="O'chirish">
                          <Trash2 size={14} color="var(--red)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Permission Matrices */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Permission Matrices</h3></div>
          <div className="card-body" style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {permissions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-4)' }}>No permissions found</div>
            ) : permissions.map((p) => (
              <div key={p.id} className="flex-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border-1)' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '13px' }}>{p.name || p.codename}</div>
                  {p.module && <div style={{ fontSize: '10px', color: 'var(--text-4)' }}>{p.module}</div>}
                </div>
                <span className="badge badge-blue" style={{ fontSize: '10px' }}>{p.codename}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Role Modal */}
      {showCreateRole && (
        <div className="modal-overlay" style={{ zIndex: 220 }}>
          <div className="modal" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus size={18} color="var(--primary)" /> Yangi Rol Yaratish
              </h3>
              <button className="btn-icon" onClick={() => setShowCreateRole(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="input-group">
                <label className="input-label">Rol Nomi</label>
                <input className="input" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Masalan: Clinic Manager" />
              </div>
              <div className="input-group">
                <label className="input-label">Tavsif</label>
                <input className="input" value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder="Rol haqida qisqacha tavsif" />
              </div>
              <div className="input-group">
                <label className="input-label">Rol Turi</label>
                <select className="input select" value={formRoleType} onChange={(e) => setFormRoleType(e.target.value)}>
                  <option value="superadmin">SuperAdmin (Global)</option>
                  <option value="tenant">Tenant Admin</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Ruxsatlar ({formPermissionIds.length} tanlangan)</label>
                <div className="input-with-icon" style={{ marginBottom: '8px' }}>
                  <Search size={14} className="icon" />
                  <input
                    className="input"
                    placeholder="Ruxsatlarni qidirish..."
                    value={permSearch}
                    onChange={(e) => setPermSearch(e.target.value)}
                    style={{ paddingLeft: '36px' }}
                  />
                </div>
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-1)', borderRadius: '8px' }}>
                  {filteredPermissions.map(p => (
                    <div
                      key={p.id}
                      onClick={() => togglePermission(p.id)}
                      style={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: formPermissionIds.includes(p.id) ? 'var(--primary-soft)' : 'transparent',
                        borderBottom: '1px solid var(--border-1)',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{
                        width: '16px', height: '16px', borderRadius: '4px',
                        border: `2px solid ${formPermissionIds.includes(p.id) ? 'var(--primary)' : 'var(--border-1)'}`,
                        background: formPermissionIds.includes(p.id) ? 'var(--primary)' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {formPermissionIds.includes(p.id) && <Check size={10} color="white" />}
                      </div>
                      <span style={{ fontWeight: formPermissionIds.includes(p.id) ? 600 : 400 }}>
                        {p.name || p.codename}
                      </span>
                      {p.module && <span style={{ fontSize: '10px', color: 'var(--text-4)', marginLeft: 'auto' }}>{p.module}</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowCreateRole(false)}>Bekor qilish</button>
              <button className="btn btn-primary" onClick={handleCreateRole} disabled={saving || !formName.trim()}>
                {saving ? 'Saqlanmoqda...' : 'Yaratish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {showEditRole && selectedRole && (
        <div className="modal-overlay" style={{ zIndex: 220 }}>
          <div className="modal" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Edit3 size={18} color="var(--blue)" /> Rolni Tahrirlash: {selectedRole.name}
              </h3>
              <button className="btn-icon" onClick={() => setShowEditRole(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="input-group">
                <label className="input-label">Rol Nomi</label>
                <input className="input" value={formName} onChange={(e) => setFormName(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Tavsif</label>
                <input className="input" value={formDescription} onChange={(e) => setFormDescription(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Rol Turi</label>
                <select className="input select" value={formRoleType} onChange={(e) => setFormRoleType(e.target.value)}>
                  <option value="superadmin">SuperAdmin (Global)</option>
                  <option value="tenant">Tenant Admin</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Ruxsatlar ({formPermissionIds.length} tanlangan)</label>
                <div className="input-with-icon" style={{ marginBottom: '8px' }}>
                  <Search size={14} className="icon" />
                  <input
                    className="input"
                    placeholder="Ruxsatlarni qidirish..."
                    value={permSearch}
                    onChange={(e) => setPermSearch(e.target.value)}
                    style={{ paddingLeft: '36px' }}
                  />
                </div>
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-1)', borderRadius: '8px' }}>
                  {filteredPermissions.map(p => (
                    <div
                      key={p.id}
                      onClick={() => togglePermission(p.id)}
                      style={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: formPermissionIds.includes(p.id) ? 'var(--primary-soft)' : 'transparent',
                        borderBottom: '1px solid var(--border-1)',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{
                        width: '16px', height: '16px', borderRadius: '4px',
                        border: `2px solid ${formPermissionIds.includes(p.id) ? 'var(--primary)' : 'var(--border-1)'}`,
                        background: formPermissionIds.includes(p.id) ? 'var(--primary)' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {formPermissionIds.includes(p.id) && <Check size={10} color="white" />}
                      </div>
                      <span style={{ fontWeight: formPermissionIds.includes(p.id) ? 600 : 400 }}>
                        {p.name || p.codename}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowEditRole(false)}>Bekor qilish</button>
              <button className="btn btn-primary" onClick={handleEditRole} disabled={saving || !formName.trim()}>
                {saving ? 'Saqlanmoqda...' : 'Yangilash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteConfirm && selectedRole && (
        <div className="modal-overlay" style={{ zIndex: 230 }}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--red)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Trash2 size={18} /> Rolni O'chirish
              </h3>
              <button className="btn-icon" onClick={() => setShowDeleteConfirm(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center', padding: '24px' }}>
              <p style={{ fontSize: '14px', color: 'var(--text-2)' }}>
                <strong>"{selectedRole.name}"</strong> rolini o'chirishni tasdiqlaysizmi?
              </p>
              {(selectedRole.users_count || 0) > 0 && (
                <p style={{ fontSize: '12px', color: 'var(--red)', marginTop: '8px' }}>
                  Bu rolga {selectedRole.users_count} ta foydalanuvchi biriktirilgan!
                </p>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowDeleteConfirm(false)}>Bekor qilish</button>
              <button className="btn btn-danger" onClick={handleDeleteRole} disabled={saving}>
                {saving ? "O'chirilmoqda..." : "Ha, O'chirish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
