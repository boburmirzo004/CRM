import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../axios';
import { API } from '../../endpoints';
import type { Doctor, Patient, Appointment, Prescription, Medicine, Slot, PaginatedResponse } from '../../../types/clinic.types';

// ─── DOCTORS ────────────────────────────────────

export const useDoctors = (params?: {
  specialization_id?: number;
  is_available?: boolean;
  search?: string;
  page?: number;
}) => useQuery<PaginatedResponse<Doctor>>({
  queryKey: ['doctors', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.DOCTORS, { params });
    return res.data.data || res.data;
  },
});

export const useDoctor = (id: number) => useQuery<Doctor>({
  queryKey: ['doctor', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.DOCTOR_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useDoctorSlots = (id: number, date: string) => useQuery<Slot[]>({
  queryKey: ['doctor-slots', id, date],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.DOCTOR_SLOTS(id), { params: { date } });
    return res.data.data || res.data;
  },
  enabled: !!id && !!date,
  staleTime: 5 * 60 * 1000,
});

export const useDoctorSchedule = (id: number) => useQuery({
  queryKey: ['doctor-schedule', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.DOCTOR_SCHEDULE(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useCreateDoctor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.CLINIC.DOCTOR_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['doctors'] }),
  });
};

export const useUpdateDoctor = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.CLINIC.DOCTOR_UPDATE(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['doctors'] });
      qc.invalidateQueries({ queryKey: ['doctor', id] });
    },
  });
};

export const useDeleteDoctor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(API.CLINIC.DOCTOR_DELETE(id));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['doctors'] }),
  });
};

// ─── PATIENTS ────────────────────────────────────

export const usePatients = (params?: {
  gender?: string; blood_type?: string;
  status?: string; search?: string; page?: number;
}) => useQuery<PaginatedResponse<Patient>>({
  queryKey: ['patients', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.PATIENTS, { params });
    return res.data.data || res.data;
  },
});

export const usePatient = (id: number) => useQuery<Patient>({
  queryKey: ['patient', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.PATIENT_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const usePatientHistory = (id: number) => useQuery({
  queryKey: ['patient-history', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.PATIENT_HISTORY(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const usePatientAppointments = (id: number) => useQuery({
  queryKey: ['patient-appointments', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.PATIENT_APPOINTMENTS(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useCreatePatient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.CLINIC.PATIENT_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
};

export const useUpdatePatient = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.CLINIC.PATIENT_UPDATE(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['patients'] });
      qc.invalidateQueries({ queryKey: ['patient', id] });
    },
  });
};

export const useDeletePatient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(API.CLINIC.PATIENT_DELETE(id));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
};

// ─── APPOINTMENTS ────────────────────────────────

export const useAppointments = (params?: {
  status?: string; doctor_id?: number;
  patient_id?: number; date?: string; page?: number;
}) => useQuery<PaginatedResponse<Appointment>>({
  queryKey: ['appointments', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.APPOINTMENTS, { params });
    return res.data.data || res.data;
  },
});

export const useTodayAppointments = () => useQuery<Appointment[]>({
  queryKey: ['appointments-today'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.APPOINTMENTS_TODAY);
    return res.data.data || res.data;
  },
  staleTime: 2 * 60 * 1000,
});

export const useAppointment = (id: number) => useQuery<Appointment>({
  queryKey: ['appointment', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.APPOINTMENT_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useCreateAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.CLINIC.APPOINTMENT_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
      qc.invalidateQueries({ queryKey: ['appointments-today'] });
    },
  });
};

export const useUpdateAppointment = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.CLINIC.APPOINTMENT_UPDATE(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
      qc.invalidateQueries({ queryKey: ['appointment', id] });
    },
  });
};

export const useCancelAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, cancel_reason }: { id: number; cancel_reason: string }) => {
      const res = await axiosInstance.post(API.CLINIC.APPOINTMENT_CANCEL(id), { cancel_reason });
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });
};

export const useDoneAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosInstance.post(API.CLINIC.APPOINTMENT_DONE(id));
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });
};

export const useConfirmAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosInstance.post(API.CLINIC.APPOINTMENT_CONFIRM(id));
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });
};

// ─── PRESCRIPTIONS ───────────────────────────────

export const usePrescriptions = (params?: {
  patient_id?: number; doctor_id?: number;
  date?: string; page?: number;
}) => useQuery<PaginatedResponse<Prescription>>({
  queryKey: ['prescriptions', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.PRESCRIPTIONS, { params });
    return res.data.data || res.data;
  },
});

export const usePrescription = (id: number) => useQuery<Prescription>({
  queryKey: ['prescription', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.PRESCRIPTION_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const usePatientPrescriptions = (patientId: number) => useQuery({
  queryKey: ['patient-prescriptions', patientId],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.PATIENT_PRESCRIPTIONS(patientId));
    return res.data.data || res.data;
  },
  enabled: !!patientId,
});

export const useCreatePrescription = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.CLINIC.PRESCRIPTION_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['prescriptions'] }),
  });
};

// ─── MEDICINES ───────────────────────────────────

export const useMedicines = (params?: {
  is_active?: boolean; unit?: string;
  search?: string; page?: number;
}) => useQuery<PaginatedResponse<Medicine>>({
  queryKey: ['medicines', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.MEDICINES, { params });
    return res.data.data || res.data;
  },
});

export const useMedicine = (id: number) => useQuery<Medicine>({
  queryKey: ['medicine', id],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.MEDICINE_DETAIL(id));
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useLowStockMedicines = () => useQuery({
  queryKey: ['medicines-low-stock'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.MEDICINE_LOW_STOCK);
    return res.data.data || res.data;
  },
  staleTime: 5 * 60 * 1000,
});

export const useExpiredMedicines = () => useQuery({
  queryKey: ['medicines-expired'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.CLINIC.MEDICINE_EXPIRED);
    return res.data.data || res.data;
  },
  staleTime: 5 * 60 * 1000,
});

export const useCreateMedicine = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.CLINIC.MEDICINE_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['medicines'] }),
  });
};

export const useUpdateMedicine = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.CLINIC.MEDICINE_DETAIL(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['medicines'] });
      qc.invalidateQueries({ queryKey: ['medicine', id] });
    },
  });
};

export const useUpdateMedicineStock = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.CLINIC.MEDICINE_STOCK(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['medicines'] });
      qc.invalidateQueries({ queryKey: ['medicine', id] });
    },
  });
};
