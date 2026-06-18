export interface Subject {
  id: number; name: string; code: string;
  description: string; icon: string; is_active: boolean;
}

export interface Teacher {
  id: number; full_name: string; phone_number: string;
  subjects: string[]; experience_years: number;
  is_head: boolean; is_active: boolean; bio: string;
  salary: number; photo: string | null; groups_count: number;
}

export interface Student {
  id: number; full_name: string; phone_number: string;
  birth_date: string | null; is_active: boolean;
  address: string; photo: string | null;
  parents: Parent[]; active_groups: string[];
  active_groups_count: number;
}

export interface Parent {
  id: number; full_name: string; phone: string;
  relation: string; is_primary: boolean;
}

export interface Group {
  id: number; name: string; status: string;
  monthly_fee: number; subject_name: string;
  teacher_name: string; students_count: number;
  start_date: string; end_date: string | null;
  capacity: number; description: string;
}

export interface GroupStudent {
  id: number; student_name: string; student_phone: string;
  joined_at: string; left_at: string | null;
  is_active: boolean; discount_percent: number;
}

export interface Lesson {
  id: number; date: string; topic: string;
  is_done: boolean; homework: string; notes: string;
  group_name: string; teacher_name: string;
  attendance_count: number; absent_count: number;
}

export interface Attendance {
  id: number; status: string; note: string;
  student_name: string; lesson_date: string; group_name: string;
}

export interface AttendanceStats {
  total_lessons: number; present_count: number;
  absent_count: number; late_count: number;
  attendance_percentage: number;
}

export interface Note {
  id: number; note_type: string; grade: number;
  max_grade: number; comment: string;
  student_name: string; lesson_date: string;
  group_name: string; teacher_name: string; percentage: number;
}

export interface EduPayment {
  id: number; amount: number; status: string;
  provider: string; paid_at: string | null;
  created_at: string; payment_type: string;
  payer_name: string; description: string;
  student_id: number; group_id: number; month: string;
  is_overdue: boolean;
}
