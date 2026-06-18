export interface Specialization {
  id: number; name: string; code: string;
  description: string; icon: string; is_active: boolean;
}

export interface WorkSchedule {
  id: number; day: number; start_time: string;
  end_time: string; slot_duration: number; is_active: boolean;
}

export interface Doctor {
  id: number; full_name: string; phone_number: string;
  specialization: string; consultation_fee: number;
  experience_years: number; room_number: string;
  is_available: boolean; bio: string; license_number: string;
  photo: string | null; schedules: WorkSchedule[];
  ratings_count: number; average_rating: number;
}

export interface Patient {
  id: number; full_name: string; phone: string;
  gender: string; blood_type: string; status: string;
  birth_date: string | null;
  date_of_birth?: string | null;
  last_visit?: string; address: string;
  emergency_contact_name: string; emergency_contact_phone: string;
  insurance_number: string; notes: string; photo: string | null;
  allergies: Allergy[]; medical_history: MedicalHistory[];
}

export interface Allergy {
  id: number; allergen: string; allergy_type: string;
  severity: string; reaction: string; is_active: boolean;
}

export interface MedicalHistory {
  id: number; diagnosis: string; icd_code: string;
  treatment: string; date: string; notes: string; doctor_name: string;
}

export interface Appointment {
  id: number; scheduled_at: string; duration: number;
  status: string; appointment_type: string;
  doctor_name: string; patient_name: string;
  complaint: string; notes: string; cancel_reason: string;
  reminder_sent: boolean; payment_status: string | null;
}

export interface Prescription {
  id: number; diagnosis: string; issued_at: string;
  valid_until: string | null; doctor_name: string;
  patient_name: string; notes: string; appointment_id: number;
  items: PrescriptionItem[];
}

export interface PrescriptionItem {
  id: number; medicine_name: string; dosage: string;
  duration: string; quantity: number; notes: string;
}

export interface Medicine {
  id: number; name: string; generic_name: string;
  unit: string; description: string; is_active: boolean;
  current_stock: number;
}

export interface Slot {
  time: string; available: boolean;
}

export interface PaginatedResponse<T> {
  count: number; next: string | null;
  previous: string | null; results: T[];
}
