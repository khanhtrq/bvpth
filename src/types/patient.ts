export type UserRole = 'admin' | 'tiep_don' | 'dieu_duong' | 'bac_si';

export type DiseaseGroup = 'lao' | 'copd' | 'hen' | 'ho_hap_khac';

export type VisitStatus =
  | 'cho_sinh_hieu'
  | 'cho_kham_bs'
  | 'dang_kham'
  | 'hoan_thanh';

export type PaymentType = 'BHYT' | 'VienPhi';

export type Gender = 'Nam' | 'Nữ';

export type ClinicRoom =
  | 'PK 01 - Khám Lao (Phân luồng riêng)'
  | 'PK 02 - Quản lý COPD & Hen phế quản'
  | 'PK 03 - Hô hấp Tổng quát'
  | 'PK 04 - Hậu lao & Phục hồi chức năng';

export interface StaffAccount {
  id: string;
  username: string;
  password: string;
  fullName: string; // VD: ĐD. Khánh Trịnh, BS.CKI Nguyễn Văn Hùng
  role: UserRole;
  title: string; // VD: Điều dưỡng Đại học, Bác sĩ Chuyên khoa I
  department: string; // VD: Khoa Khám bệnh - PK 01
  phone: string;
  active: boolean;
  createdAt: string; // YYYY-MM-DD
}

export interface TwoTierAddress {
  streetDetail: string; // Số nhà, thôn, xóm, tổ dân phố
  commune: string; // Xã / Phường
  province: string; // Tỉnh / Thành phố
}

export interface RespiratoryScreening {
  coughOver2Weeks: boolean;
  hemoptysis: boolean;
  eveningFever: boolean;
  weightLoss: boolean;
  tbContact: boolean;
  isolationRequired: boolean;
}

export interface VitalSigns {
  recordedAt: string; // HH:mm dd/MM/yyyy
  recordedBy: string;
  pulse: number; // lần/phút
  bpSys: number; // mmHg
  bpDia: number; // mmHg
  spo2: number; // %
  respRate: number; // lần/phút
  temperature: number; // °C
  weight: number; // kg
  height: number; // cm
  mmrcScore: 0 | 1 | 2 | 3 | 4;
  oxygenSupport: boolean;
  note?: string;
}

export type LabCategory =
  | 'afb'
  | 'genexpert'
  | 'xray'
  | 'spirometry'
  | 'liver_blood';

export interface PulmonaryLabResult {
  id: string;
  date: string; // YYYY-MM-DD
  category: LabCategory;
  testName: string;
  result: string;
  abnormal: boolean;
  note?: string;
  orderedBy?: string;
}

export interface VisitLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'kham_bs' | 'dieu_duong' | 'can_lam_sang' | 'nhac_hen';
  author: string;
  summary: string;
}

export interface PulmonaryScores {
  catScore?: number; // COPD Assessment Test (0-40)
  catUpdatedAt?: string;
  actScore?: number; // Asthma Control Test (5-25)
  actUpdatedAt?: string;
  tbCurrentMonth?: 1 | 2 | 3 | 4 | 5 | 6; // Tháng điều trị Lao DOTS
  tbSputumMilestones?: {
    month2: 'chua_lam' | 'am_tinh' | 'duong_tinh';
    month5: 'chua_lam' | 'am_tinh' | 'duong_tinh';
    month6: 'chua_lam' | 'am_tinh' | 'duong_tinh';
  };
}

export interface TreatmentPlan {
  icd10: string;
  diagnosis: string;
  regimenName: string;
  phase?: string;
  startDate: string; // YYYY-MM-DD
  medications: string[];
  adherencePercent: number; // 0 - 100
  sideEffects: string[]; // Tác dụng phụ thuốc (vàng da, buồn nôn, tê bì...)
  nextDispenseDate: string; // YYYY-MM-DD
  doctorNotes: string;
  pulmonaryScores?: PulmonaryScores;
  nursingCareChecklist: {
    id: string;
    label: string;
    done: boolean;
  }[];
}

export interface FollowUpReminder {
  nextAppointmentDate: string; // YYYY-MM-DD
  reason: string;
  status: 'sap_toi' | 'hom_nay' | 'qua_hen' | 'da_den';
  riskLevel: 'thap' | 'trung_binh' | 'cao';
  lastContactedAt?: string;
  contactNote?: string;
}

export interface OutpatientRecord {
  id: string; // Mã hồ sơ ngoại trú: BVP-260101
  queueNumber: string; // STT: L01, C01
  fullName: string;
  dob: string; // YYYY-MM-DD
  gender: Gender;
  phone: string;
  cccd: string;
  addressDetail: TwoTierAddress;
  address: string; // Chuỗi đầy đủ (Số nhà/thôn, Xã/Phường, Tỉnh/TP)
  paymentType: PaymentType;
  bhytCode?: string;
  diseaseGroup: DiseaseGroup;
  clinicRoom: ClinicRoom;
  status: VisitStatus;
  visitDate: string; // YYYY-MM-DD
  checkInTime: string; // HH:mm
  chiefComplaint: string;
  allergies: string;
  smokingHistory: string;
  screening: RespiratoryScreening;
  vitals?: VitalSigns;
  vitalHistory: VitalSigns[];
  labResults: PulmonaryLabResult[];
  visitLogs: VisitLogEntry[];
  treatment: TreatmentPlan;
  followUp: FollowUpReminder;
  assignedDoctor: string;
  assignedNurse: string;
  deletedAt?: string;
  deletedBy?: string;
}

export interface AuditLogEntry {
  id: number;
  timestamp: string;
  actor_name: string;
  actor_role: string;
  action: string;
  target_id: string | null;
  detail: string;
}

export type HospitalFormType =
  | 'summary'
  | 'lab_order'
  | 'tb_dots_card'
  | 'action_plan'
  | 'appointment_slip';

export type ActiveTab =
  | 'dashboard'
  | 'reception'
  | 'vitals'
  | 'records'
  | 'appointments'
  | 'reports'
  | 'accounts';
