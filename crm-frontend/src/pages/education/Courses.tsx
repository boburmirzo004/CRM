import { useState, useEffect } from 'react';
import { Plus, BookOpen, Users, Clock, Play, Edit, Eye, Loader2 } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Modal, Badge } from '../../components/UI';
import { useGroups, useCreateGroup, useTeachers } from '../../api/hooks/education/useEducation';

export default function CoursesPage() {
  const { addToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [detailCourse, setDetailCourse] = useState<any>(null);
  const [groups, setGroups] = useState<any[]>([]);
  const createGroupMutation = useCreateGroup();

  // Form state
  const [formName, setFormName] = useState('');
  const [formTeacherId, setFormTeacherId] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSchedule, setFormSchedule] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: apiData, isLoading: loading, error, refetch } = useGroups();
  const { data: teachersData } = useTeachers();

  useEffect(() => {
    if (apiData?.results) {
      setGroups(apiData.results);
    }
  }, [apiData]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    setSubmitting(true);
    try {
      await createGroupMutation.mutateAsync({
        name: formName,
        teacher_id: formTeacherId ? Number(formTeacherId) : undefined,
        description: formDescription || undefined,
        schedule: formSchedule || undefined,
        status: 'active',
      } as any);
      setModalOpen(false);
      setFormName('');
      setFormTeacherId('');
      setFormDescription('');
      refetch();
      addToast('Muvaffaqiyatli', `"${formName}" guruhi yaratildi.`, 'success');
    } catch (err: any) {
      addToast('Xato', err?.response?.data?.message || 'Guruh yaratishda xato', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Guruhlar (Kurslar)</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>
            {loading ? 'Yuklanmoqda...' : `${groups.length} ta guruh mavjud`}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={14} /> Yangi guruh
        </button>
      </div>

      {/* Loading & Error */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', gap: '12px', alignItems: 'center' }}>
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Ma'lumotlar yuklanmoqda...</span>
        </div>
      )}
      {error && (
        <div style={{ padding: '16px', background: 'rgba(225,29,72,0.08)', borderRadius: '12px', border: '1px solid rgba(225,29,72,0.2)', color: '#e11d48', marginBottom: '16px' }}>
          ⚠️ {String(error)}
        </div>
      )}

      {!loading && groups.length === 0 && !error && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-3)' }}>
          <BookOpen size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p style={{ fontSize: '16px', fontWeight: 500 }}>Guruhlar mavjud emas</p>
          <p style={{ fontSize: '13px', marginTop: '8px' }}>Yangi guruh yarating</p>
          <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setModalOpen(true)}>
            <Plus size={14} /> Guruh yaratish
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
        {groups.map((c: any) => {
          const statusColor = c.status === 'active' ? 'green' : c.status === 'completed' ? 'blue' : 'yellow';
          const studentCount = c.student_count ?? c.students_count ?? 0;

          return (
            <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{
                height: '120px',
                background: `linear-gradient(135deg, var(--${statusColor === 'green' ? 'blue' : statusColor === 'blue' ? 'green' : 'yellow'}-soft) 0%, var(--bg-2) 100%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <BookOpen size={40} color="var(--text-4)" />
              </div>
              <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="flex-between mb-16">
                  <Badge color={statusColor}>{c.status === 'active' ? 'Faol' : c.status === 'completed' ? 'Tugallangan' : 'Loyiha'}</Badge>
                  <span style={{ fontSize: '11px', color: 'var(--text-4)', fontFamily: 'monospace' }}>#{c.id}</span>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>{c.name}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px', flex: 1 }}>
                  {c.description ? c.description.slice(0, 80) + (c.description.length > 80 ? '...' : '') : 'Tavsif kiritilmagan'}
                </p>
                <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--text-3)', marginBottom: '16px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={12} /> {studentCount} ta</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Play size={12} /> {c.schedule || '-'}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> {c.start_date || '-'}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn" style={{ flex: 1 }} onClick={() => setDetailCourse(c)}>
                    <Eye size={14} /> Ko'rish
                  </button>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => addToast('Boshqarish', `${c.name} guruhi boshqaruvi tez orada qo'shiladi`)}>
                    <Edit size={14} /> Boshqarish
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Group Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Yangi Guruh Yaratish"
        footer={
          <>
            <button className="btn" onClick={() => setModalOpen(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleCreateGroup as any} disabled={submitting}>
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {submitting ? 'Yaratilmoqda...' : 'Yaratish'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Guruh nomi *</label>
            <input className="input" placeholder="Masalan: Backend 101" value={formName} onChange={e => setFormName(e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">O'qituvchi</label>
            <select className="input select" value={formTeacherId} onChange={e => setFormTeacherId(e.target.value)}>
              <option value="">O'qituvchini tanlang</option>
              {(teachersData?.results || []).map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.user?.first_name} {t.user?.last_name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Dars jadvali</label>
            <input className="input" placeholder="Masalan: Du-Cha-Pa 10:00-12:00" value={formSchedule} onChange={e => setFormSchedule(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Tavsif</label>
            <textarea className="input textarea" placeholder="Guruh haqida..." value={formDescription} onChange={e => setFormDescription(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={!!detailCourse}
        onClose={() => setDetailCourse(null)}
        title={detailCourse?.name || ''}
        footer={<button className="btn" onClick={() => setDetailCourse(null)}>Yopish</button>}
      >
        {detailCourse && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ color: 'var(--text-2)' }}>{detailCourse.description || 'Tavsif yo\'q'}</p>
            <div className="divider" />
            <div className="grid-2 gap-16">
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>O'qituvchi</div>
                <div style={{ fontWeight: 500 }}>{detailCourse.teacher?.user?.first_name || '-'}</div></div>
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>Talabalar</div>
                <div style={{ fontWeight: 500 }}>{detailCourse.student_count ?? 0} ta</div></div>
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>Jadval</div>
                <div style={{ fontWeight: 500 }}>{detailCourse.schedule || '-'}</div></div>
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>Holat</div>
                <Badge color={detailCourse.status === 'active' ? 'green' : 'yellow'}>{detailCourse.status}</Badge></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
