import { useState } from 'react';
import { Camera, Mail, Phone, MapPin, Edit, Save } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useAuthStore } from '../../store/authStore';

export default function ProfilePage() {
  const { addToast } = useApp();
  const auth = useAuthStore();
  const user = auth.user;
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const profileUser = {
    name: user?.first_name ? `${user.first_name} ${user.last_name}` : 'Mavjud emas',
    role: user?.roles && user.roles.length > 0 ? user.roles[0] : (user?.user_type || 'clinic'),
    email: user?.email || 'Mavjud emas',
    phone: (user as any)?.phone_number || (user as any)?.phone || 'Mavjud emas',
    location: 'Tashkent, Uzbekistan',
    joined: 'Yaqinda',
    bio: 'Mutaxassis',
    specialization: 'Umumiy',
    organization: 'CRM System'
  };

  const activity = [
    { action: 'Created appointment for Sarah Johnson', time: '2 hours ago' },
    { action: 'Updated patient records for Michael Chen', time: '5 hours ago' },
    { action: 'Published Anatomy 101 lecture materials', time: '1 day ago' },
    { action: 'Reviewed lab results batch', time: '2 days ago' },
  ];

  return (
    <div className="page-container">
      {/* Profile Header */}
      <div className="card mb-24">
        <div className="card-body" style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          <div style={{ position: 'relative' }}>
            <div className="avatar avatar-xl" style={{ background: 'linear-gradient(135deg, var(--blue), var(--purple))', fontSize: '28px', color: 'white' }}>
              {profileUser.name.charAt(0)}
            </div>
            <button className="btn-icon" style={{ position: 'absolute', bottom: '-4px', right: '-4px', background: 'var(--bg-2)', border: '2px solid var(--bg-1)', borderRadius: '50%', padding: '4px' }}><Camera size={14} /></button>
          </div>
          <div style={{ flex: 1 }}>
            <div className="flex-between">
              <div>
                <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-0)' }}>{profileUser.name}</h1>
                <p style={{ color: 'var(--text-2)', marginTop: '2px' }}>{profileUser.role} • {profileUser.organization}</p>
              </div>
              <button className="btn" onClick={() => { setEditing(!editing); if (editing) addToast('Saqlandi', 'Profil yangilandi', 'success'); }}>
                {editing ? <><Save size={14} /> Saqlash</> : <><Edit size={14} /> Tahrirlash</>}
              </button>
            </div>
            <p style={{ color: 'var(--text-3)', marginTop: '12px', fontSize: '14px', maxWidth: '600px' }}>{profileUser.bio}</p>
            <div style={{ display: 'flex', gap: '20px', marginTop: '16px', fontSize: '13px', color: 'var(--text-2)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={14} /> {profileUser.email}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={14} /> {profileUser.phone}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> {profileUser.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs mb-24">
        {['umumiy', 'faoliyat', 'xavfsizlik'].map(t => (
          <button key={t} className={`tab ${activeTab === (t === 'umumiy' ? 'overview' : t === 'faoliyat' ? 'activity' : 'security') ? 'active' : ''}`} onClick={() => setActiveTab(t === 'umumiy' ? 'overview' : t === 'faoliyat' ? 'activity' : 'security')} style={{ textTransform: 'capitalize' }}>{t}</button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid-2 gap-24">
          <div className="card">
            <div className="card-header"><h3 style={{ fontWeight: 600 }}>Personal Information</h3></div>
            <div className="card-body flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">To'liq ism</label>
                  <input className="input" defaultValue={profileUser.name} disabled={!editing} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Mutaxassisligi</label>
                  <input className="input" defaultValue={profileUser.specialization} disabled={!editing} />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Email manzili</label>
                <input className="input" defaultValue={profileUser.email} disabled={!editing} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Telefon raqami</label>
                <input className="input" defaultValue={profileUser.phone} disabled={!editing} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">O'zi haqida</label>
                <textarea className="input textarea" defaultValue={profileUser.bio} disabled={!editing}></textarea>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3 style={{ fontWeight: 600 }}>Statistics</h3></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: 'Patients Treated', value: '1,482', color: 'var(--blue)' },
                { label: 'Courses Taught', value: '12', color: 'var(--purple)' },
                { label: 'Appointments This Month', value: '67', color: 'var(--green)' },
                { label: 'Student Success Rate', value: '94%', color: 'var(--cyan)' },
              ].map((s, i) => (
                <div key={i} className="flex-between" style={{ padding: '12px', background: 'var(--bg-0)', borderRadius: '8px', border: '1px solid var(--border-1)' }}>
                  <span style={{ color: 'var(--text-2)' }}>{s.label}</span>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>Recent Activity</h3></div>
          {activity.map((a, i) => (
            <div key={i} style={{ padding: '16px 20px', borderBottom: i < activity.length - 1 ? '1px solid var(--border-1)' : 'none', display: 'flex', justifyContent: 'space-between' }}>
              <span>{a.action}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-4)' }}>{a.time}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card"><div className="card-body flex flex-col gap-4">
            <h3 style={{ fontWeight: 600 }}>Change Password</h3>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Current Password</label>
              <input className="input" type="password" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">New Password</label>
              <input className="input" type="password" />
            </div>
            <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => addToast('Updated', 'Password changed.')}>Update Password</button>
          </div></div>
        </div>
      )}
    </div>
  );
}
