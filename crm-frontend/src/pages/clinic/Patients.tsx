import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, MoreVertical, Phone, Calendar, UserPlus, Download, User, ArrowRight, Activity, X, Wallet, FileText, Edit3, MessageSquare, Trash2, Loader2 } from 'lucide-react';
import { Button, Input, Card, Badge } from '../../components/UI';
import type { Patient } from '../../types/clinic.types';
import { useApp } from '../../hooks/useApp';
import { usePatients, useCreatePatient, useUpdatePatient, useDeletePatient } from '../../api/hooks/clinic/useClinic';

export default function Patients() {
  const navigate = useNavigate();
  const { addToast, setActiveChatRecipient } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const { data: apiData, isLoading: loading, error, refetch } = usePatients();
  const createPatientMutation = useCreatePatient();
  const updatePatientMutation = useUpdatePatient(0);
  const deletePatientMutation = useDeletePatient();
  const [patients, setPatients] = useState<Patient[]>([]);

  // Backend dan ma'lumot kelganda state yangilanadi
  useEffect(() => {
    if (apiData?.results) {
      const mapped = apiData.results.map((p: any) => ({
        id: p.id,
        full_name: `${p.user?.first_name || p.first_name || ''} ${p.user?.last_name || p.last_name || ''}`.trim() || p.full_name || 'Noma\'lum',
        phone: p.user?.phone || p.phone || p.phone_number || '',
        birth_date: p.date_of_birth || p.birth_date || '',
        date_of_birth: p.date_of_birth || p.birth_date || '',
        gender: p.gender || 'male',
        status: p.status === 'active' ? 'active' : 'inactive',
        last_visit: p.last_visit || p.updated_at?.split('T')[0] || '-',
        blood_type: p.blood_type || '',
        address: p.address || '',
        emergency_contact_name: p.emergency_contact_name || '',
        emergency_contact_phone: p.emergency_contact_phone || '',
        diagnosis: p.diagnosis || '',
        allergies: p.allergies || '',
      } as any));
      setPatients(mapped);
    }
  }, [apiData]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Export Modal States
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('excel');
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  // Filter Panel States
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');

  // Action States
  const [activeMenuPatientId, setActiveMenuPatientId] = useState<number | null>(null);
  const [selectedPatientForEdit, setSelectedPatientForEdit] = useState<Patient | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeProfilePatient, setActiveProfilePatient] = useState<Patient | null>(null);
  const [activeAppointmentPatient, setActiveAppointmentPatient] = useState<Patient | null>(null);

  // Edit Patient Form States
  const [editFullName, setEditFullName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editGender, setEditGender] = useState<'male' | 'female'>('male');
  const [editStatus, setEditStatus] = useState<'active' | 'inactive'>('active');

  // Appointment Form States
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [appointmentDoctor, setAppointmentDoctor] = useState('Dr. Vance');
  const [appointmentRoom, setAppointmentRoom] = useState('Xona 302');

  const handleOpenEditModal = (patient: Patient) => {
    setSelectedPatientForEdit(patient);
    setEditFullName(patient.full_name);
    setEditPhone(patient.phone);
    setEditDob(patient.date_of_birth || '');
    setEditGender(patient.gender || 'male');
    setEditStatus(patient.status || 'active');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientForEdit) return;
    try {
      await updatePatientMutation.mutateAsync({ full_name: editFullName, phone: editPhone, birth_date: editDob || undefined, gender: editGender, status: editStatus } as any);
      setIsEditModalOpen(false);
      refetch();
      addToast("Muvaffaqiyatli", `${editFullName} ma'lumotlari muvaffaqiyatli yangilandi.`, 'success');
    } catch {
      addToast('Xato', 'Tahrirlashda xato yuz berdi', 'error');
    }
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveAppointmentPatient(null);
    addToast("Uchrashuv yaratildi", `${activeAppointmentPatient?.full_name} uchun ${appointmentDate} soat ${appointmentTime} da uchrashuv muvaffaqiyatli belgilandi.`, 'success');
  };

  const handleOpenChat = (patient: Patient) => {
    setActiveChatRecipient(patient.full_name);
    navigate('/shared/chat');
  };

  const handleStartExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    
    // Smooth progress interval
    const interval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            // Trigger simulated browser file download
            const filename = `Bemorlar_Bazasi_${new Date().getFullYear()}.${selectedFormat === 'excel' ? 'xlsx' : selectedFormat === 'pdf' ? 'pdf' : 'csv'}`;
            const element = document.createElement("a");
            const file = new Blob(["Simulated Patients Database Data"], { type: 'text/plain' });
            element.href = URL.createObjectURL(file);
            element.download = filename;
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
            
            // Clean up and notify
            setIsExporting(false);
            setExportModalOpen(false);
            addToast("Muvaffaqiyatli", `Hisobot ${filename} nomi bilan muvaffaqiyatli yuklab olindi.`, "success");
          }, 600);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  // Form Fields State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // Handle new patient submit — real API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    try {
      await createPatientMutation.mutateAsync({ full_name: fullName, phone: phone, birth_date: dob || undefined, gender, status } as any);
      setFullName('');
      setPhone('');
      setDob('');
      setGender('male');
      setStatus('active');
      setIsModalOpen(false);
      refetch();
      addToast("Muvaffaqiyatli", `${fullName} bemorlar bazasiga qo'shildi.`, 'success');
    } catch (err: any) {
      addToast('Xato', err?.response?.data?.message || 'Bemor qo\'shishda xato', 'error');
    }
  };

  // Live filter patients based on search, status and gender
  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || p.phone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesGender = genderFilter === 'all' || p.gender === genderFilter;
    return matchesSearch && matchesStatus && matchesGender;
  });

  // Delete handler — real API
  const handleDeletePatient = async (patient: any) => {
    try {
      await deletePatientMutation.mutateAsync(patient.id);
      refetch();
      addToast("O'chirildi", `${patient.full_name} bazadan muvaffaqiyatli o'chirildi.`, 'error');
    } catch {
      addToast('Xato', 'O\'chirishda xato yuz berdi', 'error');
    }
  };

  return (
    <div className="page-container space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Loading & Error States */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', gap: '12px', alignItems: 'center' }}>
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Ma'lumotlar yuklanmoqda...</span>
        </div>
      )}
      {(error as any) && (
        <div style={{ padding: '16px', background: 'rgba(225,29,72,0.08)', borderRadius: '12px', border: '1px solid rgba(225,29,72,0.2)', color: '#e11d48' }}>
          ⚠️ {String(error)}
        </div>
      )}
      {/* Header Section */}
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-8 bg-[var(--color-primary)] rounded-full animate-pulse" />
            <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)]">Bemorlar Bazasi</h1>
          </div>
          <p className="text-[var(--text-secondary)] font-medium ml-5">Jami {patients.length} ta bemor ro'yxatga olingan</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="secondary" 
            className="gap-2"
            onClick={() => setExportModalOpen(true)}
          >
            <Download size={18} />
            <span>Eksport</span>
          </Button>
          <Button 
            variant="premium" 
            className="gap-2 shadow-xl shadow-[var(--color-primary-bg)]/20"
            onClick={() => setIsModalOpen(true)}
          >
            <UserPlus size={18} />
            <span>Yangi bemor qo'shish</span>
          </Button>
        </div>
      </Card>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 w-full">
          <Input 
            placeholder="Ism yoki telefon raqami orqali qidirish..." 
            icon={<Search size={18} className="text-[var(--text-muted)]" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-14"
          />
        </div>
        <Button 
          variant="secondary" 
          className={`h-14 px-6 gap-2 ${filterPanelOpen || statusFilter !== 'all' || genderFilter !== 'all' ? 'border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary-bg)] shadow-md shadow-[var(--color-primary-bg)]/10' : ''}`}
          onClick={() => setFilterPanelOpen(!filterPanelOpen)}
        >
          <Filter size={18} /> Filtrlash
        </Button>
      </div>

      {/* Sliding Premium Filters Panel */}
      {filterPanelOpen && (
        <Card className="p-6 bg-[var(--bg-card)] border border-[var(--border-card)] rounded-[20px] shadow-lg animate-in slide-in-from-top-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Status Filter */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: 'var(--text-secondary)', marginBottom: '8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Bemor holati</label>
              <div className="flex gap-2">
                {[
                  { id: 'all', label: 'Barchasi' },
                  { id: 'active', label: 'Faol' },
                  { id: 'inactive', label: 'Nofaol' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStatusFilter(opt.id)}
                    style={{
                      flex: 1,
                      height: '36px',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      border: statusFilter === opt.id ? '2px solid var(--color-primary)' : '1px solid var(--border-input)',
                      backgroundColor: statusFilter === opt.id ? 'var(--color-primary-bg)' : 'var(--bg-input)',
                      color: statusFilter === opt.id ? 'var(--color-primary)' : 'var(--text-primary)',
                      transition: 'all 0.2s',
                      boxSizing: 'border-box'
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gender Filter */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: 'var(--text-secondary)', marginBottom: '8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Jinsi</label>
              <div className="flex gap-2">
                {[
                  { id: 'all', label: 'Barchasi' },
                  { id: 'male', label: 'Erkak' },
                  { id: 'female', label: 'Ayol' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setGenderFilter(opt.id)}
                    style={{
                      flex: 1,
                      height: '36px',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      border: genderFilter === opt.id ? '2px solid var(--color-primary)' : '1px solid var(--border-input)',
                      backgroundColor: genderFilter === opt.id ? 'var(--color-primary-bg)' : 'var(--bg-input)',
                      color: genderFilter === opt.id ? 'var(--color-primary)' : 'var(--text-primary)',
                      transition: 'all 0.2s',
                      boxSizing: 'border-box'
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reset Filters */}
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setGenderFilter('all');
                  setSearchTerm('');
                  addToast("Tozalash", "Barcha filtrlash parametrlari tozalandi.", 'info');
                }}
                className="btn"
                style={{ width: '100%', height: '36px', fontSize: '12px', border: '1px solid var(--border-input)' }}
              >
                Filtrlarni tozalash
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Patients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((patient) => (
          <Card key={patient.id} hover className="group relative overflow-visible">
            {/* Top Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[var(--color-primary-bg)]/20 to-transparent rounded-full -mr-16 -mt-16 group-hover:bg-[var(--color-primary-bg)]/40 transition-all duration-700" />
            
            <div className="p-8 space-y-6">
              {/* Profile Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[var(--bg-input)] flex items-center justify-center text-[var(--text-secondary)] group-hover:bg-[var(--color-primary-bg)] group-hover:text-[var(--color-primary)] transition-all duration-500 border border-[var(--border-input)] group-hover:border-[var(--color-primary)]/30 shadow-sm">
                    <User size={28} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-[var(--text-primary)] group-hover:text-[var(--color-primary)] transition-colors">{patient.full_name}</h3>
                    <Badge variant={patient.status === 'active' ? 'success' : 'danger'}>
                      {patient.status === 'active' ? 'Faol' : 'Nofaol'}
                    </Badge>
                  </div>
                </div>
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setActiveMenuPatientId(activeMenuPatientId === patient.id ? null : patient.id); 
                  }}
                  className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)] rounded-lg transition-all cursor-pointer relative"
                >
                  <MoreVertical size={20} />
                </button>

                {/* Absoluted Actions Dropdown */}
                {activeMenuPatientId === patient.id && (
                  <>
                    {/* Invisible overlay to detect click outside */}
                    <div 
                      style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 90,
                        background: 'transparent',
                        cursor: 'default'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuPatientId(null);
                      }}
                    />
                    
                    <div 
                      style={{
                        position: 'absolute',
                        top: '52px',
                        right: '24px',
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border-divider)',
                        borderRadius: '16px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                        zIndex: 100,
                        width: '180px',
                        padding: '8px 0',
                        animation: 'fade-in 0.15s ease-out',
                        boxSizing: 'border-box'
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button 
                        onClick={() => { 
                          setActiveMenuPatientId(null);
                          handleOpenEditModal(patient);
                        }}
                        style={{ 
                          width: '100%', 
                          padding: '12px 18px', 
                          textAlign: 'left', 
                          background: 'none', 
                          border: 'none', 
                          cursor: 'pointer', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '12px', 
                          fontSize: '12px', 
                          fontWeight: '800', 
                          color: 'var(--text-primary)',
                          transition: 'all 0.2s'
                        }}
                        className="hover:bg-[var(--bg-input)]"
                      >
                        <Edit3 size={14} style={{ color: 'var(--color-primary)' }} />
                        <span>Tahrirlash</span>
                      </button>
                      <button 
                        onClick={() => { 
                          setActiveMenuPatientId(null);
                          handleOpenChat(patient);
                        }}
                        style={{ 
                          width: '100%', 
                          padding: '12px 18px', 
                          textAlign: 'left', 
                          background: 'none', 
                          border: 'none', 
                          cursor: 'pointer', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '12px', 
                          fontSize: '12px', 
                          fontWeight: '800', 
                          color: 'var(--text-primary)',
                          transition: 'all 0.2s'
                        }}
                        className="hover:bg-[var(--bg-input)]"
                      >
                        <MessageSquare size={14} style={{ color: '#10b981' }} />
                        <span>SMS yuborish</span>
                      </button>
                      
                      <div style={{ height: '1px', backgroundColor: 'var(--border-divider)', margin: '4px 0' }} />
                      
                      <button 
                        onClick={() => { 
                          setActiveMenuPatientId(null);
                          handleDeletePatient(patient);
                        }}
                        style={{ 
                          width: '100%', 
                          padding: '12px 18px', 
                          textAlign: 'left', 
                          background: 'none', 
                          border: 'none', 
                          cursor: 'pointer', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '12px', 
                          fontSize: '12px', 
                          fontWeight: '800', 
                          color: '#e11d48',
                          transition: 'all 0.2s'
                        }}
                        className="hover:bg-[rgba(225,29,72,0.08)]"
                      >
                        <Trash2 size={14} style={{ color: '#e11d48' }} />
                        <span>O'chirish</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-3 text-sm font-medium text-[var(--text-secondary)]">
                  <div className="w-8 h-8 rounded-full bg-[var(--bg-input)] flex items-center justify-center text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors border border-[var(--border-input)]">
                    <Phone size={14} />
                  </div>
                  {patient.phone}
                </div>
                <div className="flex items-center gap-3 text-sm font-medium text-[var(--text-secondary)]">
                  <div className="w-8 h-8 rounded-full bg-[var(--bg-input)] flex items-center justify-center text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors border border-[var(--border-input)]">
                    <Calendar size={14} />
                  </div>
                  So'nggi tashrif: <span className="text-[var(--text-primary)] ml-1 font-bold">{patient.last_visit}</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-6 border-t border-[var(--border-divider)] flex gap-3">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="flex-1 gap-2 group/btn bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)]"
                  onClick={() => { 
                    setActiveProfilePatient(patient); 
                    addToast(patient.full_name, "Bemorning to'liq tibbiy profili yuklandi.", 'success'); 
                  }}
                >
                  <span>Profil</span>
                  <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  variant="premium" 
                  size="sm" 
                  className="flex-1 gap-2 text-white"
                  onClick={() => { 
                    setActiveAppointmentPatient(patient); 
                    setAppointmentDate(new Date().toISOString().split('T')[0]);
                    setAppointmentTime("10:00");
                  }}
                >
                  <Activity size={14} />
                  <span>Uchrashuv</span>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Premium Add Patient Modal */}
      {isModalOpen && (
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
              maxWidth: '480px',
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
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Yangi Bemor Qo'shish</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-input)] transition-all cursor-pointer text-sm font-black"
              >
                ✕
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmit} style={{ padding: '32px' }} className="space-y-6">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Ism va Familiya</label>
                <input 
                  type="text" 
                  required
                  placeholder="Masalan: Alisher Usmonov"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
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

              {/* Phone */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Telefon Raqami</label>
                <input 
                  type="text" 
                  required
                  placeholder="Masalan: +998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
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

              {/* Date of Birth and Gender Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Tug'ilgan Kuni</label>
                  <input 
                    type="date" 
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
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
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Jinsi</label>
                  <select 
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'male' | 'female')}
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
                    <option value="male">Erkak</option>
                    <option value="female">Ayol</option>
                  </select>
                </div>
              </div>

              {/* Status Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Tizimdagi Holati</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStatus('active')}
                    className="flex-1 h-12 rounded-xl border font-black text-xs uppercase tracking-wider transition-all"
                    style={{
                      borderColor: status === 'active' ? 'var(--color-primary)' : 'var(--border-input)',
                      background: status === 'active' ? 'var(--color-primary-bg)' : 'transparent',
                      color: status === 'active' ? 'var(--color-primary-h)' : 'var(--text-secondary)'
                    }}
                  >
                    Faol
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('inactive')}
                    className="flex-1 h-12 rounded-xl border font-black text-xs uppercase tracking-wider transition-all"
                    style={{
                      borderColor: status === 'inactive' ? 'var(--color-primary)' : 'var(--border-input)',
                      background: status === 'inactive' ? 'var(--color-primary-bg)' : 'transparent',
                      color: status === 'inactive' ? 'var(--color-primary-h)' : 'var(--text-secondary)'
                    }}
                  >
                    Nofaol
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)] transition-all hover:bg-[var(--border-divider)]"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all hover:opacity-90 shadow-lg shadow-[var(--color-primary-bg)]/20"
                  style={{
                    background: 'var(--color-primary)'
                  }}
                >
                  Qo'shish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Patient Modal */}
      {isEditModalOpen && (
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
          onClick={() => setIsEditModalOpen(false)}
        >
          <div 
            style={{
              width: '100%',
              maxWidth: '460px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderRadius: '24px',
              padding: '28px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
              position: 'relative',
              boxSizing: 'border-box'
            }}
            className="animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border-divider)]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-bg)] flex items-center justify-center text-[var(--color-primary)]">
                  <UserPlus size={16} />
                </div>
                <h3 className="text-base font-black text-[var(--text-primary)]">Bemor Ma'lumotlarini Tahrirlash</h3>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)] rounded-lg transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">To'liq Ismi</label>
                <input 
                  type="text" 
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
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

              {/* Phone */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Telefon Raqami</label>
                <input 
                  type="text" 
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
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

              {/* Date of Birth and Gender Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Tug'ilgan Kuni</label>
                  <input 
                    type="date" 
                    value={editDob}
                    onChange={(e) => setEditDob(e.target.value)}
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
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Jinsi</label>
                  <select 
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value as 'male' | 'female')}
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
                    <option value="male">Erkak</option>
                    <option value="female">Ayol</option>
                  </select>
                </div>
              </div>

              {/* Status Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Tizimdagi Holati</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setEditStatus('active')}
                    className="flex-1 h-12 rounded-xl border font-black text-xs uppercase tracking-wider transition-all"
                    style={{
                      borderColor: editStatus === 'active' ? 'var(--color-primary)' : 'var(--border-input)',
                      background: editStatus === 'active' ? 'var(--color-primary-bg)' : 'transparent',
                      color: editStatus === 'active' ? 'var(--color-primary-h)' : 'var(--text-secondary)'
                    }}
                  >
                    Faol
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditStatus('inactive')}
                    className="flex-1 h-12 rounded-xl border font-black text-xs uppercase tracking-wider transition-all"
                    style={{
                      borderColor: editStatus === 'inactive' ? 'var(--color-primary)' : 'var(--border-input)',
                      background: editStatus === 'inactive' ? 'var(--color-primary-bg)' : 'transparent',
                      color: editStatus === 'inactive' ? 'var(--color-primary-h)' : 'var(--text-secondary)'
                    }}
                  >
                    Nofaol
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)] transition-all hover:bg-[var(--border-divider)]"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all hover:opacity-90 shadow-lg shadow-[var(--color-primary-bg)]/20"
                  style={{
                    background: 'var(--color-primary)'
                  }}
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Patient Profile Modal */}
      {activeProfilePatient && (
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
          onClick={() => setActiveProfilePatient(null)}
        >
          <div 
            style={{
              width: '100%',
              maxWidth: '520px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderRadius: '28px',
              padding: '30px',
              boxShadow: '0 30px 60px rgba(0, 0, 0, 0.4)',
              position: 'relative',
              boxSizing: 'border-box',
              textAlign: 'left'
            }}
            className="animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border-divider)]">
              <h3 className="text-lg font-black text-[var(--text-primary)]">Bemor Tibbiy Profili</h3>
              <button 
                onClick={() => setActiveProfilePatient(null)}
                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)] rounded-lg transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Profile Content */}
            <div className="space-y-6">
              {/* Profile Main info Card */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-input)]">
                <div className="w-16 h-16 rounded-full bg-[var(--color-primary-bg)] flex items-center justify-center text-[var(--color-primary)]">
                  <User size={36} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-[var(--text-primary)]">{activeProfilePatient.full_name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={activeProfilePatient.status === 'active' ? 'success' : 'danger'}>
                      {activeProfilePatient.status === 'active' ? 'Faol Bemor' : 'Nofaol Bemor'}
                    </Badge>
                    <span className="text-[10px] text-[var(--text-secondary)] font-bold uppercase">• {activeProfilePatient.gender === 'male' ? 'Erkak' : 'Ayol'}</span>
                  </div>
                </div>
              </div>

              {/* Bio Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[var(--border-divider)]">
                  <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Telefon raqami</p>
                  <p className="text-sm font-bold text-[var(--text-primary)] mt-1">{activeProfilePatient.phone}</p>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-divider)]">
                  <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Tug'ilgan yili</p>
                  <p className="text-sm font-bold text-[var(--text-primary)] mt-1">{activeProfilePatient.date_of_birth || '1988-12-14'}</p>
                </div>
              </div>

              {/* Medical History */}
              <div className="space-y-3">
                <h5 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-wider">Tibbiy ko'rsatkichlar va anamnez</h5>
                <div className="space-y-2">
                  <div className="p-3 rounded-lg bg-[var(--bg-input)]/50 border border-[var(--border-divider)] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">Tashxis: Surunkali Gipertoniya</p>
                      <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">So'nggi tekshiruv: {activeProfilePatient.last_visit}</p>
                    </div>
                    <Badge variant="warning">O'rta xavf</Badge>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--bg-input)]/50 border border-[var(--border-divider)] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">Tayinlangan dori: Ramipril 5mg</p>
                      <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">Kuniga 1 mahal, 30 kun</p>
                    </div>
                    <Badge variant="success">Qabulda</Badge>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="flex gap-3 pt-4 border-t border-[var(--border-divider)]">
                <button 
                  onClick={() => { 
                    setActiveProfilePatient(null);
                    handleOpenChat(activeProfilePatient);
                  }}
                  className="btn flex-1"
                  style={{ height: '44px', border: '1px solid var(--border-input)' }}
                >
                  SMS yuborish
                </button>
                <button 
                  onClick={() => { 
                    setActiveProfilePatient(null);
                    handleOpenEditModal(activeProfilePatient);
                  }}
                  className="btn btn-primary flex-1"
                  style={{ height: '44px' }}
                >
                  Tahrirlash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Booking Modal */}
      {activeAppointmentPatient && (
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
          onClick={() => setActiveAppointmentPatient(null)}
        >
          <div 
            style={{
              width: '100%',
              maxWidth: '460px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderRadius: '24px',
              padding: '28px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
              position: 'relative',
              boxSizing: 'border-box',
              textAlign: 'left'
            }}
            className="animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border-divider)]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-bg)] flex items-center justify-center text-[var(--color-primary)]">
                  <Calendar size={16} />
                </div>
                <h3 className="text-base font-black text-[var(--text-primary)]">Yangi Uchrashuv Belgilash</h3>
              </div>
              <button 
                onClick={() => setActiveAppointmentPatient(null)}
                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-input)] rounded-lg transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateAppointment} className="space-y-4">
              {/* Prefilled Patient Name */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Bemor</label>
                <input 
                  type="text" 
                  disabled
                  value={activeAppointmentPatient.full_name}
                  style={{
                    width: '100%',
                    height: '52px',
                    borderRadius: '14px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-input)',
                    color: 'var(--text-secondary)',
                    padding: '0 16px',
                    fontSize: '14px',
                    fontWeight: 700,
                    opacity: 0.8
                  }}
                />
              </div>

              {/* Date of Appointment */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Uchrashuv Sanasi</label>
                <input 
                  type="date" 
                  required
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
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

              {/* Time of Appointment */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Uchrashuv Vaqti</label>
                <input 
                  type="time" 
                  required
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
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

              {/* Doctor & Room */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Shifokor</label>
                  <select 
                    value={appointmentDoctor}
                    onChange={(e) => setAppointmentDoctor(e.target.value)}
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
                    <option value="Dr. Vance">Dr. Vance</option>
                    <option value="Dr. Kim">Dr. Kim</option>
                    <option value="Dr. Watson">Dr. Watson</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Xona</label>
                  <input 
                    type="text" 
                    required
                    value={appointmentRoom}
                    onChange={(e) => setAppointmentRoom(e.target.value)}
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

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => setActiveAppointmentPatient(null)}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)] transition-all hover:bg-[var(--border-divider)]"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all hover:opacity-90 shadow-lg shadow-[var(--color-primary-bg)]/20"
                  style={{
                    background: 'var(--color-primary)'
                  }}
                >
                  Tasdiqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* Premium Export Modal */}
      {exportModalOpen && createPortal(
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => !isExporting && setExportModalOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 99999 }}
        >
          <div 
            className="bg-[var(--bg-card)] border border-[var(--border-card)] rounded-[28px] shadow-[0_30px_70px_rgba(0,0,0,0.4)] p-6 text-left relative overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
            style={{ 
              width: '100%', 
              maxWidth: '480px', 
              boxSizing: 'border-box', 
              position: 'relative' 
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(42, 127, 192, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', flexShrink: 0 }}>
                  <FileText size={18} style={{ display: 'block', margin: '0 auto' }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '900', color: 'var(--text-primary)', margin: 0, padding: 0 }}>Bemorlar Bazasi Eksporti</h3>
              </div>
              {!isExporting && (
                <button 
                  onClick={() => setExportModalOpen(false)}
                  style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}
                  className="hover:text-[var(--text-primary)]"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {!isExporting ? (
              <>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4', margin: '0 0 20px 0' }}>
                  Bemorlar ro'yxati va umumiy tibbiy ma'lumotlar bazasini yuklab olish uchun formatni tanlang:
                </p>

                {/* Formats Selection */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                  {[
                    { id: 'excel', label: 'Excel Hujjati (.xlsx)', desc: 'Bemorlarning to\'liq jadvali va aloqa ma\'lumotlari', icon: Wallet, color: '#10b981', bg: 'rgba(16, 185, 129, 0.06)' },
                    { id: 'pdf', label: 'PDF Hisoboti (.pdf)', desc: 'Klinikadagi faol/nofaol bemorlar hisoboti', icon: FileText, color: '#e11d48', bg: 'rgba(225, 29, 72, 0.06)' },
                    { id: 'csv', label: 'CSV Jadvali (.csv)', desc: 'Xom ma\'lumotlar eksporti', icon: Activity, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.06)' },
                  ].map((fmt) => (
                    <div 
                      key={fmt.id}
                      onClick={() => setSelectedFormat(fmt.id)}
                      style={{
                        padding: '14px',
                        borderRadius: '16px',
                        backgroundColor: selectedFormat === fmt.id ? 'var(--color-primary-bg)' : 'var(--bg-input)',
                        border: selectedFormat === fmt.id ? '2px solid var(--color-primary)' : '2px solid transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        transition: 'all 0.2s',
                        boxSizing: 'border-box'
                      }}
                    >
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: fmt.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <fmt.icon size={16} style={{ color: fmt.color, display: 'block', margin: 0 }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                        <p style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)', margin: 0, padding: 0 }}>{fmt.label}</p>
                        <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: '4px 0 0 0', padding: 0 }}>{fmt.desc}</p>
                      </div>
                      <div style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: selectedFormat === fmt.id ? '5px solid var(--color-primary)' : '2px solid var(--border-input)',
                        backgroundColor: 'var(--bg-card)',
                        flexShrink: 0
                      }} />
                    </div>
                  ))}
                </div>

                {/* Footer Buttons */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => setExportModalOpen(false)}
                    className="btn"
                    style={{ flex: 1, height: '44px', border: '1px solid var(--border-input)' }}
                  >
                    Bekor qilish
                  </button>
                  <button 
                    onClick={handleStartExport}
                    className="btn btn-primary"
                    style={{ flex: 1, height: '44px' }}
                  >
                    Yuklab olish
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                {/* Exporting progress view */}
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '50%', 
                  border: '4px solid var(--bg-input)', 
                  borderTopColor: 'var(--color-primary)', 
                  margin: '0 auto 16px',
                  boxSizing: 'border-box',
                  borderRightColor: 'transparent',
                  borderBottomColor: 'transparent',
                  animation: 'spin 1s linear infinite'
                }} />
                
                <h4 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px 0' }}>Eksport tayyorlanmoqda</h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>Bemorlar ma'lumotlari shakllantirilyapti: {exportProgress}%</p>
                
                {/* Progress Bar */}
                <div style={{ width: '100%', height: '8px', borderRadius: '99px', backgroundColor: 'var(--bg-input)', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${exportProgress}%`, 
                    height: '100%', 
                    backgroundColor: 'var(--color-primary)', 
                    borderRadius: '99px',
                    transition: 'width 0.15s ease-out' 
                  }} />
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
