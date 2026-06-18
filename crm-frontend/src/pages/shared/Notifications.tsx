import { useState, useEffect } from 'react';
import { Bell, Check, Mail, Smartphone, Globe } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import axiosInstance from '../../api/axios';
import { API } from '../../api/endpoints';
import { format } from 'date-fns';

const iconMap: Record<string, any> = {
  sms: Smartphone,
  push: Bell,
  email: Mail,
  in_app: Globe,
};

const iconColor: Record<string, string> = { 
  sms: 'var(--yellow)', 
  push: 'var(--blue)', 
  email: 'var(--purple)', 
  in_app: 'var(--cyan)' 
};

export default function NotificationsPage() {
  const { addToast } = useApp();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(API.SHARED.NOTIFICATIONS);
      if (res.data.success) {
        setItems(res.data.results || []);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await axiosInstance.post(`${API.SHARED.NOTIFICATIONS}mark-all-read/`);
      setItems(prev => prev.map(n => ({ ...n, status: 'read' })));
      addToast('Muvaffaqiyatli', 'Barcha bildirishnomalar o\'qildi.', 'success');
    } catch (error) {
      addToast('Xatolik', 'Amalni bajarishda xatolik yuz berdi.', 'error');
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await axiosInstance.patch(`${API.SHARED.NOTIFICATIONS}${id}/read/`);
      setItems(prev => prev.map(item => item.id === id ? { ...item, status: 'read' } : item));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const filtered = filter === 'All' 
    ? items 
    : filter === 'Unread' 
      ? items.filter(n => n.status !== 'read') 
      : items.filter(n => n.channel === filter.toLowerCase());

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div><h1 style={{ fontSize: '24px', fontWeight: 700 }}>Bildirishnomalar</h1><p style={{ color: 'var(--text-3)', marginTop: '4px' }}>{items.filter(n => n.status !== 'read').length} ta o'qilmagan bildirishnoma</p></div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={markAllRead}><Check size={14} /> Mark All Read</button>
        </div>
      </div>

      <div className="tabs mb-24">
        {['Barchasi', 'O\'qilmagan', 'SMS', 'Push', 'Email', 'In_app'].map(f => (
          <button key={f} className={`tab ${filter === (f === 'Barchasi' ? 'All' : f === 'O\'qilmagan' ? 'Unread' : f) ? 'active' : ''}`} onClick={() => setFilter(f === 'Barchasi' ? 'All' : f === 'O\'qilmagan' ? 'Unread' : f)}>{f}</button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state"><p>Yuklanmoqda...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><Bell size={40} /><p>Bildirishnomalar yo'q</p></div>
        ) : (
          filtered.map(n => {
            const Icon = iconMap[n.channel] || Bell;
            const isUnread = n.status !== 'read';
            const color = iconColor[n.channel] || 'var(--blue)';
            return (
              <div key={n.id} className={`notif-item ${isUnread ? 'unread' : ''}`} onClick={() => { if(isUnread) markAsRead(n.id); }}>
                {isUnread && <div className="notif-dot" />}
                {!isUnread && <div style={{ width: '8px' }} />}
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={18} color={color} />
                </div>
                <div className="notif-content">
                  <div className="notif-title">{n.title || 'Bildirishnoma'}</div>
                  <div className="notif-desc">{n.body}</div>
                  <div className="notif-time">{n.created_at ? format(new Date(n.created_at), 'dd.MM.yyyy HH:mm') : ''}</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
