import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../axios';
import { API } from '../../endpoints';
import type {
  Teacher, Student, Group, GroupStudent, Lesson,
  Attendance, AttendanceStats, Note, EduPayment,
  Subject
} from '../../../types/education.types';
import type { PaginatedResponse } from '../../../types/clinic.types';

// ─── TEACHERS ────────────────────────────────────

export const useTeachers = (params?: {
  is_active?: boolean; is_head?: boolean;
  subject_id?: number; search?: string; page?: number;
}) => useQuery<PaginatedResponse<Teacher>>({
  queryKey: ['teachers', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.TEACHERS, { params });
    return res.data.data || res.data;
  },
});

export const useTeacher = (id: number) => useQuery<Teacher>({
  queryKey: ['teacher', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.TEACHER_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useSubjects = () => useQuery<Subject[]>({
  queryKey: ['subjects'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.SUBJECTS);
    return res.data.data || res.data;
  },
  staleTime: 10 * 60 * 1000,
});

export const useCreateTeacher = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.TEACHER_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teachers'] }),
  });
};

export const useUpdateTeacher = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.EDUCATION.TEACHER_UPDATE(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teachers'] });
      qc.invalidateQueries({ queryKey: ['teacher', id] });
    },
  });
};

export const useDeleteTeacher = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(API.EDUCATION.TEACHER_DELETE(id));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teachers'] }),
  });
};

// ─── STUDENTS ────────────────────────────────────

export const useStudents = (params?: {
  is_active?: boolean; group_id?: number;
  search?: string; page?: number;
}) => useQuery<PaginatedResponse<Student>>({
  queryKey: ['students', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.STUDENTS, { params });
    return res.data.data || res.data;
  },
});

export const useStudent = (id: number) => useQuery<Student>({
  queryKey: ['student', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.STUDENT_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useStudentParents = (id: number) => useQuery({
  queryKey: ['student-parents', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.STUDENT_PARENTS(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useStudentGroups = (id: number) => useQuery({
  queryKey: ['student-groups', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.STUDENT_GROUPS(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useCreateStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.STUDENT_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] }),
  });
};

export const useUpdateStudent = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.EDUCATION.STUDENT_UPDATE(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      qc.invalidateQueries({ queryKey: ['student', id] });
    },
  });
};

export const useDeleteStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(API.EDUCATION.STUDENT_DELETE(id));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] }),
  });
};

// ─── GROUPS ──────────────────────────────────────

export const useGroups = (params?: {
  status?: string; teacher_id?: number;
  subject_id?: number; search?: string; page?: number;
}) => useQuery<PaginatedResponse<Group>>({
  queryKey: ['groups', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.GROUPS, { params });
    return res.data.data || res.data;
  },
});

export const useGroup = (id: number) => useQuery<Group>({
  queryKey: ['group', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.GROUP_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useGroupStudents = (id: number, params?: { is_active?: boolean }) =>
  useQuery<GroupStudent[]>({
    queryKey: ['group-students', id, params],
    queryFn: async () => {
      const res = await axiosInstance.get(API.EDUCATION.GROUP_STUDENTS(id), { params });
      return res.data.data || res.data;
    },
    enabled: !!id,
  });

export const useCreateGroup = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.GROUP_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['groups'] }),
  });
};

export const useUpdateGroup = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.EDUCATION.GROUP_UPDATE(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] });
      qc.invalidateQueries({ queryKey: ['group', id] });
    },
  });
};

export const useDeleteGroup = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(API.EDUCATION.GROUP_DELETE(id));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['groups'] }),
  });
};

export const useAddStudentToGroup = (groupId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.GROUP_ADD_STUDENT(groupId), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['group-students', groupId] });
      qc.invalidateQueries({ queryKey: ['group', groupId] });
    },
  });
};

export const useRemoveStudentFromGroup = (groupId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.GROUP_REMOVE_STUDENT(groupId), data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['group-students', groupId] }),
  });
};

// ─── SCHEDULES ───────────────────────────────────

export const useSchedules = (params?: {
  group_id?: number; teacher_id?: number;
  date?: string; is_done?: boolean; page?: number;
}) => useQuery<PaginatedResponse<Lesson>>({
  queryKey: ['schedules', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.SCHEDULES, { params });
    return res.data.data || res.data;
  },
});

export const useTodaySchedules = () => useQuery<Lesson[]>({
  queryKey: ['schedules-today'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.SCHEDULE_TODAY);
    return res.data.data || res.data;
  },
  staleTime: 2 * 60 * 1000,
});

export const useGroupSchedule = (groupId: number) => useQuery({
  queryKey: ['group-schedule', groupId],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.GROUP_SCHEDULE(groupId));
    return res.data.data || res.data;
  },
  enabled: !!groupId,
});

export const useCreateSchedule = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.SCHEDULE_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedules'] }),
  });
};

// ─── ATTENDANCE ──────────────────────────────────

export const useLessonAttendance = (lessonId: number) => useQuery<Attendance[]>({
  queryKey: ['lesson-attendance', lessonId],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.LESSON_ATTENDANCE(lessonId));
    return res.data.data || res.data;
  },
  enabled: !!lessonId,
});

export const useMarkAttendance = (lessonId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.LESSON_ATTENDANCE(lessonId), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lesson-attendance', lessonId] });
    },
  });
};

export const useStudentAttendance = (studentId: number, params?: {
  group_id?: number; date_from?: string; date_to?: string; page?: number;
}) => useQuery({
  queryKey: ['student-attendance', studentId, params],
  queryFn: async () => {
    const res = await axiosInstance.get(
      API.EDUCATION.STUDENT_ATTENDANCE(studentId), { params }
    );
    return res.data.data || res.data;
  },
  enabled: !!studentId,
});

export const useGroupAttendanceStats = (groupId: number, params?: {
  date_from?: string; date_to?: string;
}) => useQuery<AttendanceStats>({
  queryKey: ['group-attendance-stats', groupId, params],
  queryFn: async () => {
    const res = await axiosInstance.get(
      API.EDUCATION.GROUP_ATTENDANCE_STATS(groupId), { params }
    );
    return res.data.data || res.data;
  },
  enabled: !!groupId,
  staleTime: 5 * 60 * 1000,
});

// ─── NOTES / GRADES ──────────────────────────────

export const useLessonNotes = (lessonId: number) => useQuery<Note[]>({
  queryKey: ['lesson-notes', lessonId],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.LESSON_NOTES(lessonId));
    return res.data.data || res.data;
  },
  enabled: !!lessonId,
});

export const useMarkNotes = (lessonId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.LESSON_NOTES(lessonId), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lesson-notes', lessonId] });
    },
  });
};

export const useStudentNotes = (studentId: number, params?: {
  group_id?: number; note_type?: string;
  date_from?: string; date_to?: string; page?: number;
}) => useQuery({
  queryKey: ['student-notes', studentId, params],
  queryFn: async () => {
    const res = await axiosInstance.get(
      API.EDUCATION.STUDENT_NOTES(studentId), { params }
    );
    return res.data.data || res.data;
  },
  enabled: !!studentId,
});

export const useStudentGradeStats = (studentId: number, params?: { group_id?: number }) =>
  useQuery({
    queryKey: ['student-grade-stats', studentId, params],
    queryFn: async () => {
      const res = await axiosInstance.get(
        API.EDUCATION.STUDENT_GRADE_STATS(studentId), { params }
      );
      return res.data.data || res.data;
    },
    enabled: !!studentId,
    staleTime: 5 * 60 * 1000,
  });

// ─── PAYMENTS ────────────────────────────────────

export const useEduPayments = (params?: {
  status?: string; group_id?: number;
  student_id?: number; page?: number;
}) => useQuery<PaginatedResponse<EduPayment>>({
  queryKey: ['edu-payments', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.PAYMENTS, { params });
    return res.data.data || res.data;
  },
});

export const useEduPaymentStats = (params?: {
  date_from?: string; date_to?: string;
}) => useQuery({
  queryKey: ['edu-payment-stats', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.EDUCATION.PAYMENT_STATS, { params });
    return res.data.data || res.data;
  },
  staleTime: 10 * 60 * 1000,
});

export const useOverdueEduPayments = (params?: { group_id?: number; page?: number }) =>
  useQuery({
    queryKey: ['edu-payments-overdue', params],
    queryFn: async () => {
      const res = await axiosInstance.get(API.EDUCATION.PAYMENT_OVERDUE, { params });
      return res.data.data || res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

export const useCreateEduPayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.EDUCATION.PAYMENT_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['edu-payments'] });
      qc.invalidateQueries({ queryKey: ['edu-payment-stats'] });
    },
  });
};

export const useUpdateEduPaymentStatus = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.EDUCATION.PAYMENT_STATUS(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['edu-payments'] });
      qc.invalidateQueries({ queryKey: ['edu-payments-overdue'] });
      qc.invalidateQueries({ queryKey: ['edu-payment-stats'] });
    },
  });
};
