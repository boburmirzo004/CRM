import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '../../components/UI';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';

const typeColor: Record<string, string> = { Lecture: 'blue', Lab: 'green', Practical: 'red', Seminar: 'purple', Other: 'yellow' };

const Cell = ({ data }: { data: { title: string; room: string; type?: string } | null }) => {
  if (!data) return <td style={{ background: 'var(--bg-1)' }} />;
  const type = data.type || 'Lecture';
  const color = typeColor[type] || 'blue';
  return (
    <td>
      <div style={{ background: `var(--${color}-soft)`, border: `1px solid var(--${color})`, borderRadius: '6px', padding: '10px' }}>
        <div style={{ fontWeight: 500, fontSize: '13px', marginBottom: '4px' }}>{data.title}</div>
        <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{data.room}</div>
      </div>
    </td>
  );
};

export default function TimetablePage() {
  const [selectedGroupId, setSelectedGroupId] = useState('');

  // Guruhlarni olish
  const { data: groupsRes, isLoading: isLoadingGroups } = useQuery({
    queryKey: ['groups'],
    queryFn: () => api.get(API.EDUCATION.GROUPS)
  });
  const groups = groupsRes?.data?.data?.results || [];

  // Dars jadvalini olish
  const { data: scheduleRes, isLoading: isLoadingSchedule } = useQuery({
    queryKey: ['group-schedule', selectedGroupId],
    queryFn: () => api.get(API.EDUCATION.GROUP_SCHEDULE(Number(selectedGroupId))),
    enabled: !!selectedGroupId
  });
  const schedules = scheduleRes?.data?.data || [];

  // Jadval ma'lumotlarini matrix ko'rinishiga o'tkazish
  const timeSlots = Array.from(new Set(schedules.map((s: any) => s.start_time?.slice(0, 5)))).sort() as string[];

  const matrix = timeSlots.map(time => {
    const row: any = { time };
    [1, 2, 3, 4, 5, 6].forEach(day => {
      const item = schedules.find((s: any) => s.day === day && s.start_time?.startsWith(time));
      row[day] = item ? { title: item.group_name || 'Dars', room: item.room || '-' } : null;
    });
    return row;
  });

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Dars Jadvali (Timetable)</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Guruhlar bo'yicha haftalik dars jadvali</p>
        </div>
      </div>

      <div className="card mb-24">
        <div className="card-body" style={{ display: 'flex', gap: '12px' }}>
          <select 
            className="input select" 
            style={{ width: '250px' }} 
            value={selectedGroupId} 
            onChange={e => setSelectedGroupId(e.target.value)}
          >
            <option value="">Guruhni tanlang...</option>
            {groups.map((g: any) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        {isLoadingGroups || isLoadingSchedule ? (
          <div className="p-24" style={{ textAlign: 'center' }}>Yuklanmoqda...</div>
        ) : !selectedGroupId ? (
          <div className="p-24" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
            Jadvalni ko'rish uchun guruhni tanlang
          </div>
        ) : matrix.length === 0 ? (
          <div className="p-24" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
            Bu guruh uchun dars jadvali kiritilmagan.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table" style={{ tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>Vaqt</th>
                  <th>Dushanba</th>
                  <th>Seshanba</th>
                  <th>Chorshanba</th>
                  <th>Payshanba</th>
                  <th>Juma</th>
                  <th>Shanba</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: 'var(--text-2)', verticalAlign: 'top', paddingTop: '20px' }}>{row.time}</td>
                    <Cell data={row[1]} />
                    <Cell data={row[2]} />
                    <Cell data={row[3]} />
                    <Cell data={row[4]} />
                    <Cell data={row[5]} />
                    <Cell data={row[6]} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
