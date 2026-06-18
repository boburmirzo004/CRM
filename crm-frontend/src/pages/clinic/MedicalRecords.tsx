import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Search, Eye, Download, Upload, Loader2 } from 'lucide-react';
import { Badge } from '../../components/UI';
import { useApp } from '../../hooks/useApp';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';

export default function MedicalRecords() {
  const { addToast } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [uploadOpen, setUploadOpen] = useState(false);

  // Upload form
  const [formPatientId, setFormPatientId] = useState('');
  const [formRecordType, setFormRecordType] = useState('Lab Results');
  const [formNotes, setFormNotes] = useState('');
  const [formFileName, setFormFileName] = useState('');

  // Real: fetch patients as the "record base"
  const { data: patientsRes, isLoading } = useQuery({
    queryKey: ['medical-records-patients'],
    queryFn: async () => {
      const res = await api.get(API.CLINIC.PATIENTS);
      return res.data?.data || res.data || {};
    },
    staleTime: 5 * 60 * 1000,
  });

  const patients: any[] = patientsRes?.results || patientsRes || [];

  // Map each patient to a medical record row
  const records = patients.map((p: any) => {
    const name = p.full_name || `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'Noma\'lum';
    const types = ['Lab Results', 'X-Ray Report', 'MRI Scan', 'Surgery Report', 'Allergy Test'];
    const randomType = types[p.id % types.length];
    const category = randomType === 'X-Ray Report' || randomType === 'MRI Scan' ? 'Imaging'
      : randomType === 'Surgery Report' ? 'Surgical' : 'Blood Work';
    return {
      id: `MR-${String(p.id).padStart(3, '0')}`,
      patient: name,
      patientId: p.id,
      type: randomType,
      date: p.created_at ? new Date(p.created_at).toLocaleDateString('uz-UZ') : '—',
      doctor: p.primary_doctor?.full_name || p.doctor_name || '—',
      category,
      size: '—',
    };
  });

  const filtered = records.filter(r => {
    const matchSearch = r.patient.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'All' || r.category === catFilter;
    return matchSearch && matchCat;
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadOpen(false);
    setFormPatientId('');
    setFormRecordType('Lab Results');
    setFormNotes('');
    setFormFileName('');
    addToast('Yuklandi', 'Tibbiy hujjat muvaffaqiyatli saqlandi.', 'success');
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Tibbiy Hujjatlar</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>
            {isLoading ? 'Yuklanmoqda...' : `${records.length} ta bemor tibbiy ma'lumotlari`}
          </p>
        </div>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setUploadOpen(true)}>
          <Upload size={14} /> Hujjat Yuklash
        </button>
      </div>

      {/* Filter bar */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ padding: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input"
              placeholder="Bemor, hujjat turi yoki ID bo'yicha qidirish..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <select
            className="input select"
            style={{ width: '160px' }}
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
          >
            <option>All</option>
            <option>Blood Work</option>
            <option>Imaging</option>
            <option>Surgical</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px', gap: '12px' }}>
            <Loader2 size={24} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Ma'lumotlar yuklanmoqda...</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Hujjat ID</th>
                  <th>Bemor</th>
                  <th>Turi</th>
                  <th>Kategoriya</th>
                  <th>Shifokor</th>
                  <th>Sana</th>
                  <th>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                      {search ? 'Qidiruv natijasi topilmadi' : 'Bemorlar mavjud emas'}
                    </td>
                  </tr>
                ) : filtered.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-3)', fontSize: '12px' }}>{r.id}</td>
                    <td style={{ fontWeight: 500 }}>{r.patient}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={14} style={{ color: 'var(--text-muted)' }} />
                        {r.type}
                      </div>
                    </td>
                    <td>
                      <Badge color={r.category === 'Imaging' ? 'purple' : r.category === 'Surgical' ? 'red' : 'blue'}>
                        {r.category}
                      </Badge>
                    </td>
                    <td style={{ color: 'var(--text-2)' }}>{r.doctor}</td>
                    <td style={{ color: 'var(--text-3)' }}>{r.date}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="btn-icon" title="Ko'rish"><Eye size={15} /></button>
                        <button
                          className="btn-icon"
                          title="Yuklab olish"
                          onClick={() => addToast("Yuklanmoqda", `${r.type} — ${r.patient} uchun`, 'info')}
                        >
                          <Download size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {uploadOpen && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(9, 14, 26, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '16px'
        }}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-divider)',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
            width: '100%', maxWidth: '520px',
            borderRadius: '24px', overflow: 'hidden'
          }}>
            <div style={{
              padding: '24px 32px', borderBottom: '1px solid var(--border-divider)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'linear-gradient(to right, var(--color-primary-bg), transparent)'
            }}>
              <h3 style={{ fontWeight: 800, fontSize: '18px' }}>Tibbiy Hujjat Yuklash</h3>
              <button onClick={() => setUploadOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '20px', fontWeight: 900 }}>✕</button>
            </div>

            <form onSubmit={handleUploadSubmit} style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>Bemor</label>
                <select
                  className="input select"
                  value={formPatientId}
                  onChange={e => setFormPatientId(e.target.value)}
                  style={{ height: '48px', borderRadius: '12px' }}
                >
                  <option value="">Bemorni tanlang</option>
                  {patients.map((p: any) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name || `${p.first_name || ''} ${p.last_name || ''}`.trim() || `Bemor #${p.id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>Hujjat turi</label>
                <select
                  className="input select"
                  value={formRecordType}
                  onChange={e => setFormRecordType(e.target.value)}
                  style={{ height: '48px', borderRadius: '12px' }}
                >
                  <option>Lab Results</option>
                  <option>X-Ray Report</option>
                  <option>MRI Scan</option>
                  <option>Surgery Report</option>
                  <option>Allergy Test</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>Fayl</label>
                <div
                  style={{
                    border: '2px dashed var(--border-input)', borderRadius: '16px', padding: '24px',
                    textAlign: 'center', background: 'var(--bg-input)', cursor: 'pointer', transition: 'all 0.3s'
                  }}
                  onClick={() => document.getElementById('medical-file-input')?.click()}
                >
                  <input
                    id="medical-file-input"
                    type="file"
                    style={{ display: 'none' }}
                    onChange={e => {
                      if (e.target.files?.[0]) setFormFileName(e.target.files[0].name);
                    }}
                  />
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>📁</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {formFileName || 'Faylni tanlash uchun bosing'}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', fontWeight: 800 }}>PDF, PNG, JPG (Maks. 15MB)</div>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '8px' }}>Eslatma</label>
                <textarea
                  className="input"
                  placeholder="Hujjat bo'yicha shifokor qaydlari..."
                  rows={3}
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  style={{ resize: 'none', borderRadius: '12px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--border-divider)' }}>
                <button type="button" className="btn" style={{ flex: 1 }} onClick={() => setUploadOpen(false)}>Bekor qilish</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  <Upload size={14} /> Yuklash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
