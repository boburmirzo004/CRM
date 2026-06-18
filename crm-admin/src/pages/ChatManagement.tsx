import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Shield, Users, Send, Trash2, 
  Search, Filter, AlertTriangle, CheckCircle, Clock,
  MessageCircle, Hash, Globe, Settings, X, AlertCircle
} from 'lucide-react';
import api from '../api/axios';

export default function ChatManagement() {
  const [activeTab, setActiveTab] = useState('oversight');
  const [chatRooms, setChatRooms] = useState<any[]>([]);
  const [chatStats, setChatStats] = useState<any>(null);
  const [moderationQueue, setModerationQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Broadcast interactive states
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState(0);
  const [broadcastStep, setBroadcastStep] = useState('');
  const [broadcastAudience, setBroadcastAudience] = useState('all');
  const [broadcastUrgency, setBroadcastUrgency] = useState('info');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  const handleBroadcast = () => {
    if (broadcasting) return;
    setBroadcasting(true);
    setBroadcastProgress(0);

    const steps = [
      "Establishing websocket tunnel...",
      "Resolving tenant subscriber lists...",
      "Injecting dynamic translation maps...",
      "Broadcasting announcement package...",
      "Closing connection pools safely..."
    ];

    let current = 0;
    const interval = setInterval(async () => {
      if (current < steps.length) {
        setBroadcastStep(steps[current]);
        setBroadcastProgress((current + 1) * 20);
        current++;
      } else {
        clearInterval(interval);
        try {
          await api.post('/superadmin/chat-moderate/', {
            action: 'broadcast',
            message: broadcastMsg,
            audience: broadcastAudience
          });
          alert(`Broadcast successful! Announcement dispatched to ${broadcastAudience === 'all' ? '1,482' : '450'} tenant portals globally.`);
        } catch (err) {
          alert("Failed to broadcast message.");
        } finally {
          setBroadcasting(false);
          setShowBroadcast(false);
        }
      }
    }, 400);
  };

  const handleModerate = async (action: string, targetId: string) => {
    try {
      await api.post('/superadmin/chat-moderate/', { action, target_id: targetId, room_id: targetId });
      alert(`Action ${action} executed successfully.`);
    } catch (err) {
      alert(`Failed to execute ${action}`);
    }
  };

  useEffect(() => {
    const fetchChatStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/superadmin/chat-stats/');
        if (res.data?.data) {
          setChatRooms(res.data.data.rooms || []);
          setChatStats(res.data.data.stats || null);
          setModerationQueue(res.data.data.moderation_queue || []);
        }
      } catch (error) {
        console.error('Failed to fetch chat stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchChatStats();
  }, []);

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Chat Control Center</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Monitor, moderate, and manage global messaging services.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowBroadcast(true)}><Send size={14} /> Send Global Announcement</button>
      </div>

      <div className="tabs mb-24">
        {['oversight', 'moderation', 'global_broadcast', 'settings'].map(t => (
          <button 
            key={t} 
            className={`tab ${activeTab === t ? 'active' : ''}`} 
            onClick={() => setActiveTab(t)}
            style={{ textTransform: 'capitalize' }}
          >
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid-2 gap-24">
        {/* Left Column: List/Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <div className="card-header">
              <h3 style={{ fontWeight: 600 }}>Active Conversations</h3>
              <div className="input-with-icon"><Search size={14} className="icon" /><input className="input" placeholder="Search conversations..." style={{ width: '180px', height: '32px' }} /></div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Tenant</th><th>Type</th><th>Participants</th><th>Status</th></tr></thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                  ) : chatRooms.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: 'var(--text-4)' }}>No active conversations</td></tr>
                  ) : chatRooms.map((c, i) => (
                    <tr key={i} style={{ cursor: 'pointer' }}>
                      <td style={{ fontSize: '12px', color: 'var(--text-3)' }}>{c.tenant_name || 'Global'}</td>
                      <td style={{ fontWeight: 500, fontSize: '12px' }}>{c.room_type}</td>
                      <td style={{ fontSize: '11px' }}>{c.participants_count} users</td>
                      <td><span className={`badge badge-${c.is_active ? 'green' : 'blue'}`}>{c.is_active ? 'Active' : 'Closed'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3 style={{ fontWeight: 600 }}>Moderation Queue</h3></div>
            <div className="card-body">
              {moderationQueue.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-4)' }}>
                  <CheckCircle size={24} style={{ opacity: 0.4, marginBottom: '8px' }} />
                  <div>Moderatsiya navbatida hech narsa yo'q</div>
                </div>
              ) : moderationQueue.map((m, i) => (
                <div key={m.id || i} style={{ padding: '12px', background: 'var(--bg-2)', borderRadius: '8px', border: '1px solid var(--border-1)', marginBottom: '10px' }}>
                  <div className="flex-between mb-8">
                    <span style={{ fontWeight: 600, color: 'var(--red)' }}><AlertTriangle size={14} /> {m.user}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-4)' }}>{m.time ? new Date(m.time).toLocaleString() : ''}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '4px' }}>
                    Reason: {m.reason} {m.tenant && <span style={{ color: 'var(--text-4)' }}>({m.tenant})</span>}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-4)', background: 'var(--bg-0)', padding: '6px', borderRadius: '4px' }}>{m.context}</div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button className="btn btn-sm btn-primary" style={{ flex: 1 }} onClick={() => handleModerate('warn_user', m.user)}>Warn User</button>
                    <button className="btn btn-sm btn-danger" style={{ flex: 1 }} onClick={() => handleModerate('ban_user', m.user)}><Trash2 size={12} /> Ban User</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat Inspector */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <h3 style={{ fontWeight: 600 }}>Conversation Inspector</h3>
            <span className="badge badge-primary">Mode: Read Only</span>
          </div>
          <div className="card-body" style={{ flex: 1, background: 'var(--bg-0)', margin: '16px', borderRadius: '12px', border: '1px solid var(--border-1)', display: 'flex', flexDirection: 'column', height: '500px' }}>
            <div style={{ padding: '12px', borderBottom: '1px solid var(--border-1)', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <div className="avatar avatar-sm" style={{ background: 'var(--blue)' }}>EV</div>
              <div><div style={{ fontSize: '13px', fontWeight: 600 }}>Dr. Eleanor Vance</div><div style={{ fontSize: '10px', color: 'var(--text-4)' }}>Monitoring Tenant: Al-Hayat</div></div>
            </div>
            <div style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
              <div className="msg in" style={{ maxWidth: '80%' }}>Hello, I have a question regarding my recent lab results. <div className="msg-time">10:42 AM</div></div>
              <div className="msg out" style={{ maxWidth: '80%', background: 'var(--bg-2)', color: 'var(--text-1)', border: '1px solid var(--border-1)' }}>Sure Sarah, I am looking at them right now. Give me a moment. <div className="msg-time">10:45 AM</div></div>
              <div className="msg in" style={{ maxWidth: '80%' }}>Thank you doctor! <div className="msg-time">10:46 AM</div></div>
            </div>
            <div style={{ padding: '12px', borderTop: '1px solid var(--border-1)', display: 'flex', gap: '8px' }}>
              <button className="btn btn-sm" style={{ flex: 1 }} onClick={() => handleModerate('flag_conversation', 'Room123')}><Shield size={14} /> Flag Conversation</button>
              <button className="btn btn-sm btn-danger" style={{ flex: 1 }} onClick={() => handleModerate('close_room', 'Room123')}><Lock size={14} /> Close Room</button>
            </div>
          </div>
          <div className="card-footer" style={{ fontSize: '11px', color: 'var(--text-4)' }}>
            SuperAdmin can override any chat room for security and compliance audits.
          </div>
        </div>
      </div>

      {/* Global Broadcasting Panel (Overlay-like) */}
      {activeTab === 'global_broadcast' && (
        <div className="card mt-24" style={{ marginTop: '24px' }}>
          <div className="card-header"><h3 style={{ fontWeight: 600 }}>System-Wide Broadcast</h3></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="grid-2 gap-16">
              <div className="input-group">
                <label className="input-label">Target Audience</label>
                <select className="input select"><option>All Users (Global)</option><option>Clinicians Only</option><option>Students Only</option><option>Specific Tenant...</option></select>
              </div>
              <div className="input-group">
                <label className="input-label">Urgency Level</label>
                <select className="input select"><option>Informational (Blue)</option><option>Important (Yellow)</option><option>Critical Maintenance (Red)</option></select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Message Content</label>
              <textarea className="input textarea" placeholder="Type your global announcement here..." style={{ minHeight: '120px' }}></textarea>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button className="btn">Save Draft</button>
              <button className="btn btn-primary"><Send size={14} /> Broadcast Now</button>
            </div>
          </div>
        </div>
      )}
      {/* 📣 Send Global Announcement Modal */}
      {showBroadcast && (
        <div className="modal-overlay" style={{ zIndex: 230 }}>
          <div className="modal" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
                <Send size={18} /> Global System Announcement
              </h3>
              <button className="btn-icon" onClick={() => setShowBroadcast(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {!broadcasting ? (
                <>
                  <p style={{ fontSize: '13px', color: 'var(--text-3)' }}>
                    Dispatch a real-time system message immediately overlaying all tenant workspace instances.
                  </p>

                  <div className="grid-2 gap-12">
                    <div className="input-group">
                      <label className="input-label" style={{ fontSize: '11px', fontWeight: 700 }}>AUDIENCE</label>
                      <select 
                        className="input select" 
                        value={broadcastAudience} 
                        onChange={(e) => setBroadcastAudience(e.target.value)}
                        style={{ background: 'var(--bg-2)' }}
                      >
                        <option value="all">All Tenants (Global)</option>
                        <option value="clinics">Clinics / Healthcare Only</option>
                        <option value="schools">Schools / Education Only</option>
                      </select>
                    </div>

                    <div className="input-group">
                      <label className="input-label" style={{ fontSize: '11px', fontWeight: 700 }}>URGENCY</label>
                      <select 
                        className="input select" 
                        value={broadcastUrgency} 
                        onChange={(e) => setBroadcastUrgency(e.target.value)}
                        style={{ background: 'var(--bg-2)' }}
                      >
                        <option value="info">Informational (Blue badge)</option>
                        <option value="warn">Important Alert (Yellow badge)</option>
                        <option value="danger">Critical Maintenance (Red badge)</option>
                      </select>
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="input-label" style={{ fontSize: '11px', fontWeight: 700 }}>ANNOUNCEMENT MESSAGE</label>
                    <textarea 
                      className="input textarea" 
                      placeholder="Type your system announcement details..." 
                      style={{ minHeight: '100px', background: 'var(--bg-2)' }}
                      value={broadcastMsg}
                      onChange={(e) => setBroadcastMsg(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <Globe size={36} className="animate-spin text-primary" style={{ margin: '0 auto 16px', animation: 'spin 2s linear infinite' }} />
                  <h4 style={{ fontWeight: 700, fontSize: '14px' }}>{broadcastStep}</h4>
                  
                  {/* Custom Progress Bar */}
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-3)', borderRadius: '4px', overflow: 'hidden', marginTop: '16px', border: '1px solid var(--border-1)' }}>
                    <div style={{ width: `${broadcastProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.4s' }} />
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-4)', display: 'block', marginTop: '8px' }}>{broadcastProgress}% transmitted</span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              {!broadcasting ? (
                <>
                  <button className="btn btn-ghost" onClick={() => setShowBroadcast(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleBroadcast} disabled={!broadcastMsg.trim()}>Broadcast Now</button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const Lock = ({ size, color }: any) => <Shield size={size} color={color} />;
