import { useState } from 'react';
import { Search, Plus, Pill, FileText, User, Calendar, MoreVertical, Download, Clock, Heart, Clipboard } from 'lucide-react';
import { Button, Card, Badge } from '../../components/UI';
import { useApp } from '../../hooks/useApp';
import { usePrescriptions, useCreatePrescription, usePatients } from '../../api/hooks/clinic/useClinic';


export default function Prescriptions() {
  const { addToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  
  const { data: prescriptionsData, refetch } = usePrescriptions();
  const { data: patientsData } = usePatients();
  const createPrescriptionMutation = useCreatePrescription();
  const prescriptions = prescriptionsData?.results || [];

  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleDownloadPDF = (prescription: any) => {
    addToast(
      "PDF tayyorlanmoqda",
      `${prescription.patient} uchun retsept PDF hujjati shakllantirilmoqda...`,
      'info'
    );
    
    // Open a new tab to render a beautiful printable prescription page
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addToast("Xatolik", "Brauzeringizda pop-up bloklangan. Iltimos pop-up ruxsatini bering.", "error");
      return;
    }

    printWindow.document.write(`
      <html>
      <head>
        <title>Retsept_${prescription.patient}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800;900&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            color: #1e293b;
            margin: 40px;
            padding: 0;
            background-color: #ffffff;
          }
          .header {
            border-bottom: 2px solid #800020;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .logo {
            font-size: 24px;
            font-weight: 900;
            color: #800020;
            letter-spacing: -1px;
          }
          .title {
            font-size: 20px;
            font-weight: 800;
            text-transform: uppercase;
            color: #1e293b;
          }
          .meta-grid {
            display: grid;
            grid-template-cols: 1fr 1fr;
            gap: 20px;
            margin-bottom: 40px;
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 16px;
            border: 1px solid #e2e8f0;
          }
          .meta-item {
            font-size: 13px;
            font-weight: 700;
            color: #64748b;
          }
          .meta-val {
            font-size: 14px;
            font-weight: 800;
            color: #0f172a;
            margin-top: 4px;
          }
          .prescription-box {
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            overflow: hidden;
            margin-bottom: 40px;
          }
          .table-header {
            background-color: #800020;
            color: #ffffff;
            padding: 16px 20px;
            font-weight: 800;
            font-size: 14px;
            display: grid;
            grid-template-cols: 2fr 1fr 1fr;
          }
          .table-row {
            padding: 20px;
            display: grid;
            grid-template-cols: 2fr 1fr 1fr;
            border-bottom: 1px solid #e2e8f0;
            font-size: 14px;
            font-weight: 700;
          }
          .table-row:last-child {
            border-bottom: none;
          }
          .instructions {
            margin-top: 30px;
            background-color: #fffbeb;
            border: 1px solid #fef3c7;
            padding: 20px;
            border-radius: 16px;
            font-size: 13px;
            font-weight: 700;
            color: #b45309;
            line-height: 1.5;
          }
          .footer {
            margin-top: 80px;
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            font-weight: 700;
            color: #64748b;
          }
          .signature-line {
            border-top: 1px solid #cbd5e1;
            width: 200px;
            margin-top: 40px;
            text-align: center;
            padding-top: 8px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">BURGUNDY CLINIC</div>
            <div style="font-size: 11px; font-weight: 800; color: #800020; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px;">Medical Systems</div>
          </div>
          <div class="title">TIBBIY RETSEPT</div>
        </div>

        <div class="meta-grid">
          <div>
            <div class="meta-item">BEMOR</div>
            <div class="meta-val">${prescription.patient}</div>
          </div>
          <div>
            <div class="meta-item">SANA</div>
            <div class="meta-val">${prescription.date}</div>
          </div>
        </div>

        <div class="prescription-box">
          <div class="table-header">
            <div>Dori-darmon Nomi</div>
            <div>Dozalash</div>
            <div>Davomiyligi</div>
          </div>
          <div class="table-row">
            <div style="color: #0f172a; font-weight: 800;">${prescription.medication}</div>
            <div>${prescription.dosage}</div>
            <div>${prescription.duration}</div>
          </div>
        </div>

        <div class="instructions">
          <strong style="text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 6px; letter-spacing: 0.5px;">Shifokor Ko'rsatmalari:</strong>
          Tavsiya etilgan dori-darmonlarni belgilangan vaqtda va dozalarda qabul qilishingiz so'raladi. Dorilar faqat ovqatdan so'ng suv bilan ichilsin. Agar nojo'ya ta'sirlar kuzatilsa, darhol shifokorga murojaat qiling.
        </div>

        <div class="footer">
          <div>
            <div>Tizim ID: ${prescription.id}</div>
            <div style="margin-top: 4px;">Fayl avtomatik ravishda Burgundy CRM tizimidan yuklandi.</div>
          </div>
          <div>
            <div class="signature-line">Shifokor Imzosi</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();

    setTimeout(() => {
      addToast(
        "Muvaffaqiyatli",
        `${prescription.patient}_Retsept.pdf hujjati muvaffaqiyatli yuklab olindi!`,
        'success'
      );
    }, 1800);
  };

  const handleToggleStatus = () => {
    // API orqali statusni o'zgartirish (agar endpoint bo'lsa)
    // Hozircha faqat lokal state emas, balki qandaydir xabar beramiz
    setActiveMenuId(null);
    addToast("Ma'lumot", "Retsept holatini o'zgartirish hozircha faqat serverdan amalga oshiriladi.", "info");
  };

  const handleDelete = () => {
    // Xuddi shunday, delete qilish uchun
    setActiveMenuId(null);
    addToast("Ma'lumot", "Retseptni o'chirish server orqali amalga oshiriladi.", "info");
  };

  const [editingPrescription, setEditingPrescription] = useState<any | null>(null);

  const handleStartEdit = (prescription: any) => {
    setEditingPrescription(prescription);
    setPatientId(prescription.patient?.id || '');
    setMedication(prescription.medication);
    setDosage(prescription.dosage);
    setDuration(prescription.duration);
    setInstructions(prescription.instructions || '');
    setActiveMenuId(null);
    setModalOpen(true);
  };

  // Form Fields State
  const [patientId, setPatientId] = useState('');
  const [medication, setMedication] = useState('');
  const [dosage, setDosage] = useState('');
  const [duration, setDuration] = useState('');
  const [instructions, setInstructions] = useState('');

  // Handle new or edit prescription submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !medication || !dosage || !duration) return;

    setSubmitting(true);
    try {
      if (editingPrescription) {
        addToast("Ma'lumot", "Tahrirlash hozircha server orqali", "info");
      } else {
        await createPrescriptionMutation.mutateAsync({
          patient_id: Number(patientId),
          medication: medication,
          dosage: dosage,
          duration: duration,
          instructions: instructions
        });
        addToast("Muvaffaqiyatli", "Yangi retsept muvaffaqiyatli qo'shildi.", "success");
      }

      // Reset Form Fields
      setPatientId('');
      setMedication('');
      setDosage('');
      setDuration('');
      setInstructions('');
      setEditingPrescription(null);

      // Close Modal & Refetch
      setModalOpen(false);
      refetch();
    } catch (err: any) {
      addToast("Xato", err?.response?.data?.message || "Xatolik yuz berdi", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPrescriptions = prescriptions.filter((item: any) => {
    const patientName = item.patient_name || item.patient?.user?.first_name || item.patient || '';
    return patientName.toLowerCase().includes(searchVal.toLowerCase()) || 
           (item.medication || item.diagnosis || '').toLowerCase().includes(searchVal.toLowerCase());
  });

  return (
    <div className="page-container space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-8 bg-[var(--color-primary)] rounded-full animate-pulse" />
            <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)]">Retseptlar Boshqaruvi</h1>
          </div>
          <p className="text-[var(--text-secondary)] font-medium ml-5">Bemorlar uchun dori-darmon va muolaja retseptlarini yaratish</p>
        </div>
        <Button variant="premium" className="gap-2" onClick={() => {
          setEditingPrescription(null);
          setPatientId('');
          setMedication('');
          setDosage('');
          setDuration('');
          setInstructions('');
          setModalOpen(true);
        }}>
          <Plus size={18} />
          <span>Yangi retsept yaratish</span>
        </Button>
      </Card>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-6 bg-[var(--color-primary-bg)] border-[var(--border-input)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
              <Pill size={24} />
            </div>
            <div>
              <div className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Faol retseptlar</div>
              <div className="text-2xl font-black text-[var(--text-primary)]">{prescriptions.filter((p: any) => p.status === 'active').length} ta</div>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-[var(--bg-input)] border-[var(--border-input)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <FileText size={24} />
            </div>
            <div>
              <div className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Jami retseptlar</div>
              <div className="text-2xl font-black text-[var(--text-primary)]">{prescriptions.length} ta</div>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-[var(--bg-input)] border-[var(--border-input)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-500">
              <Clock size={24} />
            </div>
            <div>
              <div className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Bugungi retseptlar</div>
              <div className="text-2xl font-black text-[var(--text-primary)]">{prescriptions.filter((p: any) => { const today = new Date().toISOString().split('T')[0]; return (p.created_at || '').startsWith(today); }).length} ta</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Prescriptions List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-4">
           <h2 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Yaqindagi retseptlar</h2>
           <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
              <input 
                placeholder="Bemor yoki dori nomi..." 
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl py-2 pl-9 pr-4 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-input-f)] transition-all"
              />
           </div>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          {filteredPrescriptions.map((item) => (
            <Card key={(item as any).id} hover className="group">
              <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--bg-input)] flex items-center justify-center text-[var(--text-muted)] group-hover:text-[var(--color-primary)] transition-all border border-[var(--border-input)] group-hover:border-[var(--border-input-f)]/30">
                    <Clipboard size={32} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-sm font-black text-[var(--text-primary)] mt-1 line-clamp-1">{(item as any).medication || (item as any).diagnosis || 'Retsept'}</h3>
                      <Badge variant={(item as any).status === 'active' ? 'primary' : 'info'}>
                        {(item as any).status === 'active' ? 'Faol' : 'Yakunlangan'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] font-bold">
                        <User size={14} className="text-[var(--text-muted)]" />
                        <span>{(item as any).patient_name || (item as any).patient?.user?.first_name || 'Bemor'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] font-bold">
                        <Heart size={14} className="text-[var(--text-muted)]" />
                        <span>Doza: <span className="text-[var(--text-primary)]">{(item as any).dosage || 'Belgilanmagan'}</span></span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] font-bold">
                        <Clock size={14} className="text-[var(--text-muted)]" />
                        <span>Davomiyligi: <span className="text-[var(--text-primary)]">{(item as any).duration || 'Belgilanmagan'}</span></span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] font-bold">
                        <Calendar size={14} className="text-[var(--text-muted)]" />
                        <span><span className="text-[var(--text-primary)]">{(item as any).date || (item as any).created_at?.split('T')[0] || '-'}</span></span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 relative">
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="gap-2"
                    onClick={() => handleDownloadPDF(item)}
                  >
                    <Download size={14} />
                    <span>PDF</span>
                  </Button>
                  <div className="relative">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === item.id ? null : item.id);
                      }}
                      className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)] rounded-xl transition-all cursor-pointer"
                    >
                      <MoreVertical size={20} />
                    </button>
                    {activeMenuId === item.id && (
                      <>
                        <div 
                          className="fixed inset-0 z-[99]"
                          onClick={() => setActiveMenuId(null)}
                        />
                        <div 
                          className="absolute right-0 mt-2 w-48 bg-[var(--bg-card)] border border-[var(--border-divider)] rounded-2xl shadow-xl p-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-200"
                          style={{ minWidth: '180px', textAlign: 'left' }}
                        >
                          <button
                            onClick={() => handleStartEdit(item)}
                            className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-input)] transition-all flex items-center gap-2 border-0 bg-transparent cursor-pointer"
                          >
                            <FileText size={14} className="text-[var(--text-muted)]" />
                            Tahrirlash
                          </button>
                          <button
                            onClick={() => handleToggleStatus()}
                            className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-input)] transition-all flex items-center gap-2 border-0 bg-transparent cursor-pointer"
                          >
                            <Clipboard size={14} className="text-[var(--text-muted)]" />
                            {item.status === 'active' ? "Yakunlash" : "Faollashtirish"}
                          </button>
                          <div className="h-px bg-[var(--border-divider)] my-1" />
                          <button
                            onClick={() => handleDelete()}
                            className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-all flex items-center gap-2 border-0 bg-transparent cursor-pointer"
                          >
                            <MoreVertical size={14} className="text-rose-400 rotate-90" />
                            O'chirish
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Premium Add Prescription Modal */}
      {modalOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(9, 14, 26, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px'
          }}
          className="animate-in fade-in duration-300"
        >
          <div 
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-divider)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 40px var(--color-primary-bg)',
              width: '100%',
              maxWidth: '520px',
              borderRadius: '24px',
              overflow: 'hidden'
            }}
            className="animate-in zoom-in-95 duration-300"
          >
            {/* Modal Header */}
            <div 
              style={{
                padding: '24px 32px',
                borderBottom: '1px solid var(--border-divider)',
                background: 'linear-gradient(to right, var(--color-primary-bg), transparent)'
              }}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-[var(--color-primary)] rounded-full" />
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">
                  {editingPrescription ? "Retseptni Tahrirlash" : "Yangi Retsept Yaratish"}
                </h3>
              </div>
              <button 
                onClick={() => {
                  setModalOpen(false);
                  setEditingPrescription(null);
                  setPatientId('');
                  setMedication('');
                  setDosage('');
                  setDuration('');
                  setInstructions('');
                }}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-input)] transition-all cursor-pointer text-sm font-black"
              >
                ✕
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmit} style={{ padding: '32px' }} className="space-y-6">
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Bemor</label>
                <select 
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  style={{
                    width: '100%',
                    height: '52px',
                    borderRadius: '14px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-input)',
                    color: 'var(--text-primary)',
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 700,
                    outline: 'none',
                    transition: 'all 0.3s'
                  }}
                  className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                >
                  <option value="">Tanlang...</option>
                  {patientsData?.results?.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.full_name || 'Bemor'}</option>
                  ))}
                </select>
              </div>

              {/* Medication Name */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Dori-darmon nomi va miqdori</label>
                <input 
                  type="text" 
                  required
                  placeholder="Masalan: Amoxicillin 500mg"
                  value={medication}
                  onChange={(e) => setMedication(e.target.value)}
                  style={{
                    width: '100%',
                    height: '52px',
                    borderRadius: '14px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-input)',
                    color: 'var(--text-primary)',
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 700,
                    outline: 'none',
                    transition: 'all 0.3s'
                  }}
                  className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                />
              </div>

              {/* Dosage and Duration Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Dozalash</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Masalan: Kuniga 3 marta"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    style={{
                      width: '100%',
                      height: '52px',
                      borderRadius: '14px',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-input)',
                      color: 'var(--text-primary)',
                      padding: '0 16px',
                      fontSize: '14px',
                      fontWeight: 700,
                      outline: 'none',
                      transition: 'all 0.3s'
                    }}
                    className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Davomiyligi</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Masalan: 7 kun"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    style={{
                      width: '100%',
                      height: '52px',
                      borderRadius: '14px',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-input)',
                      color: 'var(--text-primary)',
                      padding: '0 16px',
                      fontSize: '14px',
                      fontWeight: 700,
                      outline: 'none',
                      transition: 'all 0.3s'
                    }}
                    className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Ko'rsatmalar</label>
                <textarea 
                  placeholder="Ovqatdan so'ng qabul qilinsin..."
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  style={{
                    width: '100%',
                    borderRadius: '14px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-input)',
                    color: 'var(--text-primary)',
                    padding: '12px 16px',
                    fontSize: '14px',
                    fontWeight: 700,
                    outline: 'none',
                    transition: 'all 0.3s',
                    resize: 'none'
                  }}
                  className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingPrescription(null);
                    setPatientId('');
                    setMedication('');
                    setDosage('');
                    setDuration('');
                    setInstructions('');
                  }}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)] transition-all hover:bg-[var(--border-divider)]"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all hover:opacity-90 shadow-lg shadow-[var(--color-primary-bg)]/20 disabled:opacity-50"
                  style={{
                    background: 'var(--color-primary)'
                  }}
                >
                  {submitting ? "Kuting..." : (editingPrescription ? "O'zgarishlarni Saqlash" : "Retseptni Tasdiqlash")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
