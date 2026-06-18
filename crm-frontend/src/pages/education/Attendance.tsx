import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Minus, Download, Loader2 } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useGroups } from '../../api/hooks/education/useEducation';
import axiosInstance from '../../api/axios';
import { API } from '../../api/endpoints';

export default function AttendancePage() {
  const { addToast } = useApp();
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [loadingAtt, setLoadingAtt] = useState(false);

  const { data: groupsData, isLoading: loading } = useGroups();
  const groups = groupsData?.results || [];

  // Guruh tanlaganda ushbu guruhning darslarini va davomatini olish
  useEffect(() => {
    if (!selectedGroupId) return;
    setLoadingAtt(true);

    axiosInstance.get(API.EDUCATION.GROUP_ATTENDANCE_STATS(selectedGroupId))
      .then(res => {
        const d = res.data?.data || res.data;
        if (d?.attendance_by_lesson) {
          setLessons(Object.keys(d.attendance_by_lesson).slice(0, 10));
          setAttendanceData(d.student_stats || []);
        } else {
          setAttendanceData([]);
          setLessons([]);
        }
      })
      .catch(() => {
        setAttendanceData([]);
        setLessons([]);
      })
      .finally(() => setLoadingAtt(false));
  }, [selectedGroupId]);

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Davomat Kuzatuvi</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Guruhlar bo'yicha talabalar davomatini kuzating</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={() => addToast('Export', 'Davomat ma\'lumotlari eksport qilindi.')}>
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      <div className="card mb-24">
        <div className="card-body" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {loading ? (
            <Loader2 size={16} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
          ) : (
            <select
              className="input select"
              style={{ width: '240px' }}
              value={selectedGroupId || ''}
              onChange={e => setSelectedGroupId(Number(e.target.value) || null)}
            >
              <option value="">Guruhni tanlang</option>
              {groups.map((g: any) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          )}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '16px', fontSize: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={14} color="var(--green)" /> Keldi
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <XCircle size={14} color="var(--red)" /> Kelmadi
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Minus size={14} color="var(--yellow)" /> Kech
            </span>
          </div>
        </div>
      </div>

      {!selectedGroupId && (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-3)' }}>
          <p>Guruhni tanlang — davomati ko'rsatiladi</p>
        </div>
      )}

      {loadingAtt && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', gap: '12px', alignItems: 'center' }}>
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Davomat yuklanmoqda...</span>
        </div>
      )}

      {selectedGroupId && !loadingAtt && (
        <div className="card">
          {attendanceData.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-3)' }}>
              Bu guruh uchun davomat ma'lumoti mavjud emas
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Talaba</th>
                    {lessons.map(l => (
                      <th key={l} style={{ textAlign: 'center', minWidth: '60px', fontSize: '11px' }}>
                        {l}
                      </th>
                    ))}
                    <th style={{ textAlign: 'center' }}>%</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceData.map((s: any) => {
                    const rate = s.attendance_rate ?? s.rate ?? 0;
                    return (
                      <tr key={s.student_id || s.id}>
                        <td style={{ fontWeight: 500 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="avatar avatar-sm" style={{ background: 'var(--purple-soft)', color: 'var(--purple)' }}>
                              {(s.student_name || 'T')[0]}
                            </div>
                            {s.student_name || 'Noma\'lum'}
                          </div>
                        </td>
                        {lessons.map(l => {
                          const status = s.by_lesson?.[l] || 'P';
                          return (
                            <td key={l} style={{ textAlign: 'center' }}>
                              {status === 'P' && <CheckCircle2 size={16} color="var(--green)" />}
                              {status === 'A' && <XCircle size={16} color="var(--red)" />}
                              {status === 'L' && <Minus size={16} color="var(--yellow)" />}
                            </td>
                          );
                        })}
                        <td style={{
                          textAlign: 'center', fontWeight: 600,
                          color: rate >= 90 ? 'var(--green)' : rate >= 75 ? 'var(--yellow)' : 'var(--red)'
                        }}>
                          {Math.round(rate)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
