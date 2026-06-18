import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, User, Phone, CheckCircle, XCircle } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Button, Card, Badge } from '../../components/UI';
import { useAppointments, useCreateAppointment, usePatients, useDoctors } from '../../api/hooks/clinic/useClinic';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns';
import { uz } from 'date-fns/locale';

export default function AppointmentsPage() {
  const app = useApp();
  const addToast = app?.addToast;

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'list'>('month');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: apptData, refetch } = useAppointments();
  const { data: patientsData } = usePatients();
  const { data: doctorsData } = useDoctors();
  const createApptMutation = useCreateAppointment();

  // Form Fields
  const [patientId, setPatientId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState('09:00');
  const [appointmentType, setAppointmentType] = useState('first_visit');
  const [doctorId, setDoctorId] = useState('');
  const [duration, setDuration] = useState('30');
  const [complaint, setComplaint] = useState('');

  // Calendar calculations
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  // Process events
  const events = useMemo(() => {
    if (!apptData?.results) return [];
    return apptData.results.map((appt: any) => {
      let color = 'blue';
      if (appt.appointment_type === 'emergency') color = 'red';
      else if (appt.appointment_type === 'follow_up') color = 'green';
      else if (appt.appointment_type === 'consultation') color = 'purple';

      return {
        ...appt,
        parsedDate: new Date(appt.scheduled_at),
        color
      };
    });
  }, [apptData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !date || !time || !doctorId) return;

    setSubmitting(true);
    try {
      const scheduledAt = new Date(`${date}T${time}:00`);
      await createApptMutation.mutateAsync({
        patient_id: Number(patientId),
        doctor_id: Number(doctorId),
        scheduled_at: scheduledAt.toISOString(),
        duration: Number(duration),
        appointment_type: appointmentType,
        complaint: complaint,
        status: 'pending'
      });

      setModalOpen(false);
      refetch();
      if (addToast) addToast('Muvaffaqiyatli', 'Uchrashuv muvaffaqiyatli belgilandi.', 'success');
      
      // Reset form
      setPatientId('');
      setDoctorId('');
      setComplaint('');
      setAppointmentType('first_visit');
      setDuration('30');
    } catch (err: any) {
      if (addToast) addToast('Xato', err?.response?.data?.message || 'Xatolik yuz berdi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <span className="px-2 py-1 bg-amber-500/10 text-amber-600 rounded-md text-[10px] font-bold">Kutilmoqda</span>;
      case 'confirmed': return <span className="px-2 py-1 bg-blue-500/10 text-blue-600 rounded-md text-[10px] font-bold">Tasdiqlangan</span>;
      case 'done': return <span className="px-2 py-1 bg-green-500/10 text-green-600 rounded-md text-[10px] font-bold">Tugallangan</span>;
      case 'cancelled': return <span className="px-2 py-1 bg-red-500/10 text-red-600 rounded-md text-[10px] font-bold">Bekor qilingan</span>;
      default: return <span className="px-2 py-1 bg-gray-500/10 text-gray-600 rounded-md text-[10px] font-bold">{status}</span>;
    }
  };

  const getApptTypeLabel = (type: string) => {
    switch(type) {
      case 'first_visit': return 'Birinchi tashrif';
      case 'follow_up': return 'Takroriy tashrif';
      case 'consultation': return 'Maslahat';
      case 'emergency': return 'Shoshilinch';
      default: return type;
    }
  };

  return (
    <div className="page-container space-y-8 animate-in fade-in duration-700">
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-8 bg-[var(--color-primary)] rounded-full" />
            <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)]">Uchrashuvlar Jadvali</h1>
          </div>
          <p className="text-[var(--text-secondary)] font-medium ml-5">Klinikaning bugungi va kelgusi ish jadvalini boshqarish</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[var(--bg-input)] p-1 rounded-xl border border-[var(--border-input)] flex gap-1">
            <button
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${view === 'month' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              onClick={() => setView('month')}
            >Kalendar</button>
            <button
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${view === 'list' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              onClick={() => setView('list')}
            >Ro'yxat</button>
          </div>
          <Button variant="premium" className="gap-2" onClick={() => setModalOpen(true)}>
            <Plus size={18} />
            <span>Yangi uchrashuv</span>
          </Button>
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button onClick={prevMonth} className="w-10 h-10 rounded-lg bg-[var(--bg-input)] border border-[var(--border-input)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-card)] cursor-pointer">
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight capitalize">
              {format(currentDate, 'MMMM yyyy', { locale: uz })}
            </h2>
            <button onClick={nextMonth} className="w-10 h-10 rounded-lg bg-[var(--bg-input)] border border-[var(--border-input)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-card)] cursor-pointer">
              <ChevronRight size={20} />
            </button>
          </div>
          <Badge variant="primary">Bugun: {format(new Date(), 'dd MMMM', { locale: uz })}</Badge>
        </div>

        {view === 'month' ? (
          <div className="border border-[var(--border-card)] rounded-[2rem] overflow-hidden bg-[var(--bg-card)] shadow-xl transition-all">
            <div className="grid grid-cols-7 border-b border-[var(--border-card)] bg-[var(--bg-input)]">
              {['Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan', 'Yak'].map(d => (
                <div key={d} className="py-3 text-center text-xs font-black text-[var(--text-secondary)] uppercase">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-px bg-[var(--border-card)]">
              {calendarDays.map((day, idx) => {
                const dayEvents = events.filter(e => isSameDay(e.parsedDate, day));
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isTodayDay = isToday(day);

                return (
                  <div
                    key={idx}
                    className={`transition-all duration-200 group relative flex flex-col justify-between cursor-pointer hover:bg-[var(--bg-input)] ${!isCurrentMonth ? 'opacity-40 bg-[var(--bg-input)]' : isTodayDay ? 'bg-red-50/20 dark:bg-red-900/10' : 'bg-[var(--bg-card)]'}`}
                    style={{ padding: '12px', minHeight: '120px', borderTop: isTodayDay ? '3px solid var(--color-primary)' : 'none' }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-black ${isTodayDay ? 'bg-[var(--color-primary)] text-white px-2 py-0.5 rounded-md' : 'text-zinc-500'}`}>
                        {format(day, 'd')}
                      </span>
                    </div>
                    <div className="space-y-1.5 mt-auto">
                      {dayEvents.map((ev: any, ei: number) => (
                        <div key={ei} className="text-[10px] p-1.5 rounded-md flex flex-col gap-0.5" style={{
                          backgroundColor: ev.color === 'red' ? 'rgba(239, 68, 68, 0.1)' : ev.color === 'green' ? 'rgba(34, 197, 94, 0.1)' : ev.color === 'purple' ? 'rgba(168, 85, 247, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                          borderLeft: `3px solid ${ev.color === 'red' ? '#ef4444' : ev.color === 'green' ? '#22c55e' : ev.color === 'purple' ? '#a855f7' : '#3b82f6'}`,
                          color: ev.color === 'red' ? '#991b1b' : ev.color === 'green' ? '#166534' : ev.color === 'purple' ? '#5b21b6' : '#1e40af'
                        }}>
                          <span className="font-bold opacity-70">{format(ev.parsedDate, 'HH:mm')}</span>
                          <span className="font-black truncate dark:text-gray-200">{ev.patient_name || 'Bemor'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {events.length > 0 ? (
              <div className="border border-[var(--border-card)] rounded-2xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg-input)] border-b border-[var(--border-divider)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="p-4 font-black">Bemor</th>
                      <th className="p-4 font-black">Shifokor</th>
                      <th className="p-4 font-black">Vaqt</th>
                      <th className="p-4 font-black">Turi</th>
                      <th className="p-4 font-black">Holat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((ev: any, idx: number) => (
                      <tr key={idx} className="border-b border-[var(--border-divider)] hover:bg-[var(--bg-input)] transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[var(--color-primary-bg)] flex items-center justify-center text-[var(--color-primary)]">
                              <User size={14} />
                            </div>
                            <span className="font-bold text-sm text-[var(--text-primary)]">{ev.patient_name || 'Noma\'lum'}</span>
                          </div>
                        </td>
                        <td className="p-4 font-medium text-sm text-[var(--text-secondary)]">{ev.doctor_name || 'Noma\'lum'}</td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-bold text-sm text-[var(--text-primary)]">{format(ev.parsedDate, 'dd MMM yyyy', { locale: uz })}</span>
                            <span className="text-xs text-[var(--text-muted)]">{format(ev.parsedDate, 'HH:mm')} ({ev.duration} daq.)</span>
                          </div>
                        </td>
                        <td className="p-4"><Badge variant="outline">{getApptTypeLabel(ev.appointment_type)}</Badge></td>
                        <td className="p-4">{getStatusBadge(ev.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-20 text-[var(--text-secondary)] font-bold text-sm">Uchrashuvlar topilmadi</div>
            )}
          </div>
        )}
      </Card>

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
              maxWidth: '680px',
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
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Yangi Uchrashuv</h3>
              </div>
              <button 
                onClick={() => setModalOpen(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-input)] transition-all cursor-pointer text-sm font-black"
              >
                ✕
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmit} style={{ padding: '32px' }} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Bemor</label>
                    <select required value={patientId} onChange={e => setPatientId(e.target.value)} 
                      style={{
                        width: '100%', height: '52px', borderRadius: '14px', background: 'var(--bg-input)',
                        border: '1px solid var(--border-input)', color: 'var(--text-primary)', padding: '0 16px',
                        fontSize: '14px', fontWeight: 700, outline: 'none', transition: 'all 0.3s'
                      }}
                      className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                    >
                      <option value="">Tanlang...</option>
                      {patientsData?.results?.map((p: any) => (
                        <option key={p.id} value={p.id}>{p.full_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Sana</label>
                      <input type="date" required value={date} onChange={e => setDate(e.target.value)} 
                        style={{
                          width: '100%', height: '52px', borderRadius: '14px', background: 'var(--bg-input)',
                          border: '1px solid var(--border-input)', color: 'var(--text-primary)', padding: '0 16px',
                          fontSize: '14px', fontWeight: 700, outline: 'none', transition: 'all 0.3s'
                        }}
                        className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Vaqt</label>
                      <input type="time" required value={time} onChange={e => setTime(e.target.value)} 
                        style={{
                          width: '100%', height: '52px', borderRadius: '14px', background: 'var(--bg-input)',
                          border: '1px solid var(--border-input)', color: 'var(--text-primary)', padding: '0 16px',
                          fontSize: '14px', fontWeight: 700, outline: 'none', transition: 'all 0.3s'
                        }}
                        className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Turi</label>
                    <select value={appointmentType} onChange={e => setAppointmentType(e.target.value)} 
                      style={{
                        width: '100%', height: '52px', borderRadius: '14px', background: 'var(--bg-input)',
                        border: '1px solid var(--border-input)', color: 'var(--text-primary)', padding: '0 16px',
                        fontSize: '14px', fontWeight: 700, outline: 'none', transition: 'all 0.3s'
                      }}
                      className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                    >
                      <option value="first_visit">Birinchi tashrif</option>
                      <option value="follow_up">Takroriy tashrif</option>
                      <option value="consultation">Maslahat</option>
                      <option value="emergency">Shoshilinch</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Shifokor</label>
                    <select required value={doctorId} onChange={e => setDoctorId(e.target.value)} 
                      style={{
                        width: '100%', height: '52px', borderRadius: '14px', background: 'var(--bg-input)',
                        border: '1px solid var(--border-input)', color: 'var(--text-primary)', padding: '0 16px',
                        fontSize: '14px', fontWeight: 700, outline: 'none', transition: 'all 0.3s'
                      }}
                      className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                    >
                      <option value="">Tanlang...</option>
                      {doctorsData?.results?.map((d: any) => (
                        <option key={d.id} value={d.id}>{d.full_name || d.user_name || `Doctor #${d.id}`}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Davomiyligi (daqiqa)</label>
                    <input type="number" min="10" required value={duration} onChange={e => setDuration(e.target.value)} 
                      style={{
                        width: '100%', height: '52px', borderRadius: '14px', background: 'var(--bg-input)',
                        border: '1px solid var(--border-input)', color: 'var(--text-primary)', padding: '0 16px',
                        fontSize: '14px', fontWeight: 700, outline: 'none', transition: 'all 0.3s'
                      }}
                      className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Shikoyat / Izoh</label>
                    <textarea rows={2} value={complaint} onChange={e => setComplaint(e.target.value)} 
                      style={{
                        width: '100%', borderRadius: '14px', background: 'var(--bg-input)',
                        border: '1px solid var(--border-input)', color: 'var(--text-primary)', padding: '12px 16px',
                        fontSize: '14px', fontWeight: 700, outline: 'none', transition: 'all 0.3s', resize: 'none'
                      }}
                      className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                    />
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-4 pt-6 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
