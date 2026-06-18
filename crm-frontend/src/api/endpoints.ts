const BASE = '';

export const API = {
  AUTH: {
    LOGIN: `${BASE}/auth/login/`,
    SIGNUP: `${BASE}/auth/signup/`,
    LOGOUT: `${BASE}/auth/logout/`,
    LOGOUT_ALL: `${BASE}/auth/logout-all/`,
    REFRESH: `${BASE}/auth/refresh/`,
    ME: `${BASE}/auth/me/`,
    SEND_CODE: `${BASE}/auth/send-code/`,
    VERIFY_CODE: `${BASE}/auth/verify-code/`,
  },
  CLINIC: {
    // Patients
    PATIENTS: `${BASE}/clinic/patients/`,
    PATIENT_DETAIL: (id: number) => `${BASE}/clinic/patients/${id}/`,
    PATIENT_CREATE: `${BASE}/clinic/patients/create/`,
    PATIENT_UPDATE: (id: number) => `${BASE}/clinic/patients/${id}/update/`,
    PATIENT_DELETE: (id: number) => `${BASE}/clinic/patients/${id}/delete/`,
    PATIENT_HISTORY: (id: number) => `${BASE}/clinic/patients/${id}/history/`,
    PATIENT_APPOINTMENTS: (id: number) => `${BASE}/clinic/patients/${id}/appointments/`,

    // Doctors
    DOCTORS: `${BASE}/clinic/doctors/`,
    DOCTOR_DETAIL: (id: number) => `${BASE}/clinic/doctors/${id}/`,
    DOCTOR_CREATE: `${BASE}/clinic/doctors/create/`,
    DOCTOR_UPDATE: (id: number) => `${BASE}/clinic/doctors/${id}/update/`,
    DOCTOR_DELETE: (id: number) => `${BASE}/clinic/doctors/${id}/delete/`,
    DOCTOR_SLOTS: (id: number) => `${BASE}/clinic/doctors/${id}/slots/`,
    DOCTOR_SCHEDULE: (id: number) => `${BASE}/clinic/doctors/${id}/schedule/`,

    // Appointments
    APPOINTMENTS: `${BASE}/clinic/appointments/`,
    APPOINTMENTS_TODAY: `${BASE}/clinic/appointments/today/`,
    APPOINTMENT_CREATE: `${BASE}/clinic/appointments/create/`,
    APPOINTMENT_DETAIL: (id: number) => `${BASE}/clinic/appointments/${id}/`,
    APPOINTMENT_UPDATE: (id: number) => `${BASE}/clinic/appointments/${id}/update/`,
    APPOINTMENT_CANCEL: (id: number) => `${BASE}/clinic/appointments/${id}/cancel/`,
    APPOINTMENT_DONE: (id: number) => `${BASE}/clinic/appointments/${id}/done/`,
    APPOINTMENT_CONFIRM: (id: number) => `${BASE}/clinic/appointments/${id}/confirm/`,

    // Prescriptions
    PRESCRIPTIONS: `${BASE}/clinic/prescriptions/`,
    PRESCRIPTION_CREATE: `${BASE}/clinic/prescriptions/create/`,
    PRESCRIPTION_DETAIL: (id: number) => `${BASE}/clinic/prescriptions/${id}/`,
    PATIENT_PRESCRIPTIONS: (id: number) => `${BASE}/clinic/prescriptions/patient/${id}/`,

    // Pharmacy
    MEDICINES: `${BASE}/clinic/pharmacies/medicines/`,
    MEDICINE_CREATE: `${BASE}/clinic/pharmacies/medicines/create/`,
    MEDICINE_LOW_STOCK: `${BASE}/clinic/pharmacies/medicines/low-stock/`,
    MEDICINE_EXPIRED: `${BASE}/clinic/pharmacies/medicines/expired/`,
    MEDICINE_DETAIL: (id: number) => `${BASE}/clinic/pharmacies/medicines/${id}/`,
    MEDICINE_STOCK: (id: number) => `${BASE}/clinic/pharmacies/medicines/${id}/stock/`,
  },

  EDUCATION: {
    // Students
    STUDENTS: `${BASE}/education/students/`,
    STUDENT_DETAIL: (id: number) => `${BASE}/education/students/${id}/`,
    STUDENT_CREATE: `${BASE}/education/students/create/`,
    STUDENT_UPDATE: (id: number) => `${BASE}/education/students/${id}/update/`,
    STUDENT_DELETE: (id: number) => `${BASE}/education/students/${id}/delete/`,
    STUDENT_PARENTS: (id: number) => `${BASE}/education/students/${id}/parents/`,
    STUDENT_GROUPS: (id: number) => `${BASE}/education/students/${id}/groups/`,

    // Teachers
    TEACHERS: `${BASE}/education/teachers/`,
    TEACHER_CREATE: `${BASE}/education/teachers/create/`,
    TEACHER_DETAIL: (id: number) => `${BASE}/education/teachers/${id}/`,
    TEACHER_UPDATE: (id: number) => `${BASE}/education/teachers/${id}/update/`,
    TEACHER_DELETE: (id: number) => `${BASE}/education/teachers/${id}/delete/`,
    SUBJECTS: `${BASE}/education/teachers/subjects/`,
    SUBJECT_CREATE: `${BASE}/education/teachers/subjects/create/`,

    // Groups
    GROUPS: `${BASE}/education/groups/`,
    GROUP_CREATE: `${BASE}/education/groups/create/`,
    GROUP_DETAIL: (id: number) => `${BASE}/education/groups/${id}/`,
    GROUP_UPDATE: (id: number) => `${BASE}/education/groups/${id}/update/`,
    GROUP_DELETE: (id: number) => `${BASE}/education/groups/${id}/delete/`,
    GROUP_STUDENTS: (id: number) => `${BASE}/education/groups/${id}/students/`,
    GROUP_ADD_STUDENT: (id: number) => `${BASE}/education/groups/${id}/add-student/`,
    GROUP_REMOVE_STUDENT: (id: number) => `${BASE}/education/groups/${id}/remove-student/`,

    // Schedules
    SCHEDULES: `${BASE}/education/schedules/lessons/`,
    SCHEDULE_TODAY: `${BASE}/education/schedules/lessons/today/`,
    SCHEDULE_CREATE: `${BASE}/education/schedules/lessons/create/`,
    SCHEDULE_DETAIL: (id: number) => `${BASE}/education/schedules/lessons/${id}/`,
    GROUP_SCHEDULE: (id: number) => `${BASE}/education/schedules/groups/${id}/`,

    // Attendance
    LESSON_ATTENDANCE: (id: number) => `${BASE}/education/attendance/lesson/${id}/`,
    STUDENT_ATTENDANCE: (id: number) => `${BASE}/education/attendance/student/${id}/`,
    GROUP_ATTENDANCE_STATS: (id: number) => `${BASE}/education/attendance/stats/group/${id}/`,

    // Notes / Grades
    LESSON_NOTES: (id: number) => `${BASE}/education/notes/lesson/${id}/`,
    STUDENT_NOTES: (id: number) => `${BASE}/education/notes/student/${id}/`,
    STUDENT_GRADE_STATS: (id: number) => `${BASE}/education/notes/stats/student/${id}/`,

    // Payments
    PAYMENTS: `${BASE}/education/payments/`,
    PAYMENT_CREATE: `${BASE}/education/payments/create/`,
    PAYMENT_BULK: `${BASE}/education/payments/bulk-create/`,
    PAYMENT_STATS: `${BASE}/education/payments/stats/`,
    PAYMENT_OVERDUE: `${BASE}/education/payments/overdue/`,
    STUDENT_PAYMENTS: (id: number) => `${BASE}/education/payments/student/${id}/`,
    STUDENT_PAYMENT_SUMMARY: (id: number) => `${BASE}/education/payments/student/${id}/summary/`,
    GROUP_PAYMENTS: (id: number) => `${BASE}/education/payments/group/${id}/`,
    GROUP_PAYMENT_SUMMARY: (id: number) => `${BASE}/education/payments/group/${id}/summary/`,
    PAYMENT_DETAIL: (id: number) => `${BASE}/education/payments/${id}/`,
    PAYMENT_STATUS: (id: number) => `${BASE}/education/payments/${id}/status/`,
  },

  SHARED: {
    NOTIFICATIONS: `${BASE}/notifications/`,
    NOTIFICATION_READ: (id: string) => `${BASE}/notifications/${id}/read/`,
    NOTIFICATION_READ_ALL: `${BASE}/notifications/mark-all-read/`,
    NOTIFICATION_UNREAD_COUNT: `${BASE}/notifications/unread-count/`,
    NOTIFICATION_DELETE: (id: string) => `${BASE}/notifications/${id}/delete/`,

    PAYMENTS: `${BASE}/payments/`,
    PAYMENT_CREATE: `${BASE}/payments/create/`,
    PAYMENT_STATS: `${BASE}/payments/stats/`,
    PAYMENT_OVERDUE: `${BASE}/payments/overdue/`,

    CHAT_ROOMS: `${BASE}/chat/rooms/`,
    CHAT_ROOM_CREATE: `${BASE}/chat/rooms/create/`,
    CHAT_ROOM_DETAIL: (id: number) => `${BASE}/chat/rooms/${id}/`,
    CHAT_MESSAGES: (id: number) => `${BASE}/chat/rooms/${id}/messages/`,
  },

  REPORTS: {
    CLINIC_DASHBOARD: `${BASE}/reports/clinic/dashboard/`,
    CLINIC_REVENUE: `${BASE}/reports/clinic/revenue/`,
    CLINIC_DOCTORS: `${BASE}/reports/clinic/doctors-stats/`,
    CLINIC_PATIENTS: `${BASE}/reports/clinic/patients-stats/`,
    EDU_DASHBOARD: `${BASE}/reports/education/dashboard/`,
    EDU_ATTENDANCE: `${BASE}/reports/education/attendance-stats/`,
    EDU_PAYMENTS: `${BASE}/reports/education/payment-stats/`,
  },

  ORGANIZATIONS: {
    LIST: `${BASE}/organizations/`,
    CREATE: `${BASE}/organizations/create/`,
    DETAIL: (id: number) => `${BASE}/organizations/${id}/`,
    UPDATE: (id: number) => `${BASE}/organizations/${id}/update/`,
    ACTIVATE: (id: number) => `${BASE}/organizations/${id}/activate/`,
    DEACTIVATE: (id: number) => `${BASE}/organizations/${id}/deactivate/`,
  },
};

