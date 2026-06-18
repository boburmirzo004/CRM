import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, Edit, Save, X } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Badge } from '../../components/UI';
import api from '../../lib/axios';
import { API } from '../../api/endpoints';

export default function GradesPage() {
  const { addToast } = useApp();
  const queryClient = useQueryClient();
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editGrades, setEditGrades] = useState<Record<number, { grade: number; max_grade: number }>>({});

  // 1. Guruhlarni olish
  const { data: groupsRes, isLoading: isLoadingGroups } = useQuery({
    queryKey: ['groups'],
    queryFn: () => api.get(API.EDUCATION.GROUPS)
  });
  const groups = groupsRes?.data?.data?.results || [];

  // 2. Darslarni olish (faqat guruh tanlanganda)
  const { data: lessonsRes, isLoading: isLoadingLessons } = useQuery({
    queryKey: ['group-schedule', selectedGroupId],
    queryFn: () => api.get(API.EDUCATION.GROUP_SCHEDULE(Number(selectedGroupId))),
    enabled: !!selectedGroupId
  });
  const lessons = lessonsRes?.data?.data || [];

  // 3. Baholarni olish (faqat dars tanlanganda)
  const { data: notesRes, isLoading: isLoadingNotes } = useQuery({
    queryKey: ['lesson-notes', selectedLessonId],
    queryFn: () => api.get(API.EDUCATION.LESSON_NOTES(Number(selectedLessonId))),
    enabled: !!selectedLessonId
  });
  const notes = notesRes?.data?.data || [];

  // 4. O'quvchilarni olish (Guruhdagi barcha o'quvchilar ro'yxati, baho kiritilmagan bo'lsa ham ko'rsatish uchun)
  const { data: studentsRes, isLoading: isLoadingStudents } = useQuery({
    queryKey: ['group-students', selectedGroupId],
    queryFn: () => api.get(API.EDUCATION.GROUP_STUDENTS(Number(selectedGroupId))),
    enabled: !!selectedGroupId
  });
  const groupStudents = studentsRes?.data?.data?.results || studentsRes?.data?.data || [];

  // Baholarni saqlash
  const saveMutation = useMutation({
    mutationFn: (notesData: any[]) => api.post(API.EDUCATION.LESSON_NOTES(Number(selectedLessonId)), { notes: notesData }),
    onSuccess: () => {
      addToast('Muvaffaqiyatli', 'Baholar saqlandi', 'success');
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['lesson-notes', selectedLessonId] });
    },
    onError: () => addToast('Xatolik', 'Baholarni saqlashda xato yuz berdi', 'error')
  });

  // O'quvchilar va baholarni birlashtirish
  const displayStudents = groupStudents.map((s: any) => {
    // Agar api `s` ni o'zi student obyekti qilib qaytarsa (masalan `id`, `user.first_name` kabi),
    // yoki group_student oraliq obyekti qilib qaytarsa (`s.student.id`)
    const studentObj = s.student || s; 
    const existingNote = notes.find((n: any) => n.student.id === studentObj.id);
    return {
      studentId: studentObj.id,
      studentName: studentObj.user?.first_name ? `${studentObj.user.first_name} ${studentObj.user.last_name}` : `O'quvchi #${studentObj.id}`,
      note: existingNote || null
    };
  });

  const handleEditClick = () => {
    const initialEdits: Record<number, any> = {};
    displayStudents.forEach((ds: any) => {
      initialEdits[ds.studentId] = { 
        grade: ds.note ? ds.note.grade : 0, 
        max_grade: ds.note ? ds.note.max_grade : 100 
      };
    });
    setEditGrades(initialEdits);
    setIsEditing(true);
  };

  const handleSaveClick = () => {
    // API kutayotgan struktura: [{ student_id, note_type, grade, max_grade }]
    const payload = Object.entries(editGrades).map(([studentId, data]) => ({
      student_id: Number(studentId),
      note_type: 'class_work', // default
      grade: data.grade,
      max_grade: data.max_grade
    }));
    saveMutation.mutate(payload);
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'green';
    if (percentage >= 70) return 'blue';
    if (percentage >= 50) return 'yellow';
    return 'red';
  };

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Baholar (Gradebook)</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Darslar bo'yicha o'quvchilar baholarini boshqarish</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={() => addToast('Export', 'Hozircha pdf yuklab olish ulanmagan')}>
            <Download size={14} /> Export
          </button>
          {isEditing ? (
            <>
              <button className="btn" onClick={() => setIsEditing(false)}><X size={14} /> Bekor qilish</button>
              <button className="btn btn-primary" onClick={handleSaveClick} disabled={saveMutation.isPending}>
                <Save size={14} /> {saveMutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={handleEditClick} disabled={!selectedLessonId}>
              <Edit size={14} /> Tahrirlash
            </button>
          )}
        </div>
      </div>

      <div className="card mb-24">
        <div className="card-body" style={{ display: 'flex', gap: '12px' }}>
          <select 
            className="input select" 
            style={{ width: '200px' }} 
            value={selectedGroupId} 
            onChange={e => { setSelectedGroupId(e.target.value); setSelectedLessonId(''); }}
          >
            <option value="">Guruhni tanlang...</option>
            {groups.map((g: any) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>

          <select 
            className="input select" 
            style={{ width: '200px' }} 
            value={selectedLessonId} 
            onChange={e => setSelectedLessonId(e.target.value)}
            disabled={!selectedGroupId}
          >
            <option value="">Darsni tanlang...</option>
            {lessons.map((l: any) => (
              <option key={l.id} value={l.id}>{l.date} - {l.topic || 'Mavzusiz'}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        {isLoadingGroups || isLoadingLessons || isLoadingNotes ? (
          <div className="p-24" style={{ textAlign: 'center' }}>Yuklanmoqda...</div>
        ) : !selectedLessonId ? (
          <div className="p-24" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
            Guruh va darsni tanlang
          </div>
        ) : displayStudents.length === 0 ? (
          <div className="p-24" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
            Bu guruhda o'quvchilar yo'q.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>O'quvchi</th>
                  <th>Baho Turi</th>
                  <th>Baho</th>
                  <th>Izoh</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                {displayStudents.map((ds: any, i: number) => {
                  const n = ds.note;
                  const isEditingThis = isEditing && editGrades[ds.studentId] !== undefined;
                  const percentage = n && n.max_grade > 0 ? (n.grade / n.max_grade) * 100 : 0;
                  
                  return (
                    <tr key={i}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="avatar avatar-sm" style={{ background: 'var(--purple-soft)', color: 'var(--purple)' }}>
                            {ds.studentName[0] || '?'}
                          </div>
                          <span style={{ fontWeight: 500 }}>{ds.studentName}</span>
                        </div>
                      </td>
                      <td>
                        <Badge color="blue">{n ? (n.note_type_display || n.note_type) : '-'}</Badge>
                      </td>
                      <td>
                        {isEditingThis ? (
                          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <input 
                              type="number" 
                              className="input" 
                              style={{ width: '60px', padding: '4px 8px' }}
                              value={editGrades[ds.studentId]?.grade || 0}
                              onChange={(e) => setEditGrades({...editGrades, [ds.studentId]: { ...editGrades[ds.studentId], grade: Number(e.target.value) }})}
                            />
                            <span>/</span>
                            <input 
                              type="number" 
                              className="input" 
                              style={{ width: '60px', padding: '4px 8px' }}
                              value={editGrades[ds.studentId]?.max_grade || 100}
                              onChange={(e) => setEditGrades({...editGrades, [ds.studentId]: { ...editGrades[ds.studentId], max_grade: Number(e.target.value) }})}
                            />
                          </div>
                        ) : n ? (
                          <span style={{ fontWeight: 700, fontSize: '16px' }}>{n.grade} / {n.max_grade}</span>
                        ) : (
                          <span style={{ color: 'var(--text-3)' }}>Baho qo'yilmagan</span>
                        )}
                      </td>
                      <td>{n ? (n.comment || '-') : '-'}</td>
                      <td>
                        {n ? <Badge color={getGradeColor(percentage)}>{percentage.toFixed(0)}%</Badge> : '-'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
