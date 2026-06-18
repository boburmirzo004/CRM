import { useState, useEffect } from 'react';
import { Plus, Search, Download, Eye, Edit, Trash2, Loader2 } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Modal, Badge } from '../../components/UI';
import { useStudents, useCreateStudent, useDeleteStudent } from '../../api/hooks/education/useEducation';
import { useGroups } from '../../api/hooks/education/useEducation';

interface StudentRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  course: string;
  status: string;
  enrollment: string;
}

export default function StudentsPage() {
  const { addToast } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailStudent, setDetailStudent] = useState<StudentRow | null>(null);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const createStudentMutation = useCreateStudent();
  const deleteStudentMutation = useDeleteStudent();

  // Form state
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formGroupId, setFormGroupId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: apiData, isLoading: loading, error, refetch } = useStudents();
  const { data: groupsData } = useGroups();

  useEffect(() => {
    if (apiData?.results) {
      const mapped: StudentRow[] = apiData.results.map((s: any) => ({
        id: s.id,
        name: `${s.user?.first_name || ''} ${s.user?.last_name || ''}`.trim() || 'Noma\'lum',
        email: s.user?.email || '',
        phone: s.user?.phone || '',
        course: s.groups?.[0]?.name || s.group_name || '-',
        status: s.status === 'active' ? 'Active' : s.status === 'on_leave' ? 'On Leave' : 'Active',
        enrollment: s.enrollment_date || s.created_at?.split('T')[0] || '-',
      }));
      setStudents(mapped);
    }
  }, [apiData]);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.phone.includes(search) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFirstName.trim() || !formPhone.trim()) return;
    setSubmitting(true);
    try {
      await createStudentMutation.mutateAsync({
        first_name: formFirstName,
        last_name: formLastName,
        phone_number: formPhone,
        email: formEmail || undefined,
      } as any);
      setModalOpen(false);
      setFormFirstName('');
      setFormLastName('');
      setFormPhone('');
      setFormEmail('');
      setFormGroupId('');
      refetch();
      addToast('Muvaffaqiyatli', `${formFirstName} ${formLastName} talabalar ro\'yxatiga qo\'shildi.`, 'success');
    } catch (err: any) {
      addToast('Xato', err?.response?.data?.message || 'Talaba qo\'shishda xato', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (s: StudentRow) => {
    try {
      await deleteStudentMutation.mutateAsync(s.id);
      refetch();
      addToast('O\'chirildi', `${s.name} ro\'yxatdan o\'chirildi.`, 'error');
    } catch {
      addToast('Xato', 'O\'chirishda xato yuz berdi', 'error');
    }
  };

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Talabalar Ro'yxati</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>
            {loading ? 'Yuklanmoqda...' : `${students.length} ta talaba ro'yxatga olingan`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={() => addToast('Export', 'Talabalar ma\'lumotlari eksport qilindi.')}>
            <Download size={14} /> Export
          </button>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={14} /> Talaba qo'shish
          </button>
        </div>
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

      <div className="card mb-24">
        <div className="card-body" style={{ display: 'flex', gap: '12px' }}>
          <div className="input-with-icon" style={{ flex: 1 }}>
            <Search size={14} className="icon" />
            <input
              className="input"
              placeholder="Ism, telefon yoki email orqali qidirish..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '32px' }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Talaba</th>
                <th>Guruh</th>
                <th>Holat</th>
                <th>Ro'yxatga olingan</th>
                <th>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-3)' }}>
                    {search ? 'Qidiruv natijasi topilmadi' : 'Talabalar mavjud emas. Yangi talaba qo\'shing.'}
                  </td>
                </tr>
              )}
              {filtered.map((s, idx) => (
                <tr key={s.id}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-3)' }}>{idx + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="avatar avatar-sm" style={{ background: 'var(--purple-soft)', color: 'var(--purple)' }}>
                        {s.name[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{s.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-4)' }}>{s.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-2)' }}>{s.course}</td>
                  <td>
                    <Badge color={s.status === 'Active' ? 'green' : s.status === 'On Leave' ? 'yellow' : 'red'}>
                      {s.status}
                    </Badge>
                  </td>
                  <td style={{ color: 'var(--text-3)' }}>{s.enrollment}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon" onClick={() => setDetailStudent(s)}><Eye size={15} /></button>
                      <button className="btn-icon" onClick={() => addToast('Tahrirlash', 'Tez orada qo\'shiladi')}><Edit size={15} /></button>
                      <button className="btn-icon" onClick={() => handleDelete(s)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Yangi Talaba Qo'shish"
        footer={
          <>
            <button className="btn" onClick={() => setModalOpen(false)}>Bekor qilish</button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit as any}
              disabled={submitting}
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {submitting ? 'Saqlanmoqda...' : 'Qo\'shish'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Ism *</label>
              <input className="input" placeholder="Ism" value={formFirstName} onChange={e => setFormFirstName(e.target.value)} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Familiya</label>
              <input className="input" placeholder="Familiya" value={formLastName} onChange={e => setFormLastName(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Telefon *</label>
            <input className="input" placeholder="+998 90 000 0000" value={formPhone} onChange={e => setFormPhone(e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Email</label>
            <input className="input" placeholder="talaba@edu.com" value={formEmail} onChange={e => setFormEmail(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Guruh (ixtiyoriy)</label>
            <select className="input select" value={formGroupId} onChange={e => setFormGroupId(e.target.value)}>
              <option value="">Guruhni tanlang</option>
              {(groupsData?.results || []).map((g: any) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={!!detailStudent}
        onClose={() => setDetailStudent(null)}
        title={detailStudent?.name || ''}
        footer={<button className="btn" onClick={() => setDetailStudent(null)}>Yopish</button>}
      >
        {detailStudent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="avatar avatar-lg" style={{ background: 'var(--purple-soft)', color: 'var(--purple)' }}>
                {detailStudent.name[0]}
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 600 }}>{detailStudent.name}</div>
                <div style={{ color: 'var(--text-3)' }}>{detailStudent.course}</div>
              </div>
            </div>
            <div className="divider" />
            <div className="grid-2 gap-16">
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>Telefon</div><div style={{ fontWeight: 500 }}>{detailStudent.phone}</div></div>
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>Email</div><div style={{ fontWeight: 500 }}>{detailStudent.email || '-'}</div></div>
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>Holat</div><Badge color="green">{detailStudent.status}</Badge></div>
              <div><div style={{ fontSize: '12px', color: 'var(--text-4)' }}>Ro'yxatga olingan</div><div style={{ fontWeight: 500 }}>{detailStudent.enrollment}</div></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
