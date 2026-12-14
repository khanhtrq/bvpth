export type UserRole = 'tiep_don' | 'dieu_duong' | 'bac_si';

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

export interface RespiratoryScreening {
  coughOver2Weeks: boolean;
  hemoptysis: boolean; // Ho ra máu
  eveningFever: boolean; // Sốt nhẹ về chiều
  weightLoss: boolean; // Sụt cân không rõ nguyên nhân
  tbContact: boolean; // Tiếp xúc người bệnh Lao
  isolationRequired: boolean; // Yêu cầu đeo khẩu trang & phân luồng riêng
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
  mmrcScore: 0 | 1 | 2 | 3 | 4; // Thang điểm khó thở mMRC
  oxygenSupport: boolean;
  note?: string;
}

export interface TreatmentPlan {
  icd10: string;
  diagnosis: string;
  regimenName: string; // VD: Phác đồ A1 (2RHZE/4RHE), ICS/LABA + SABA
  phase?: string; // VD: Tháng thứ 2 (Giai đoạn tấn công)
  startDate: string; // YYYY-MM-DD
  medications: string[];
  adherencePercent: number; // 0 - 100
  nextDispenseDate: string; // YYYY-MM-DD
  doctorNotes: string;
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
  riskLevel: 'thap' | 'trung_binh' | 'cao'; // Nguy cơ bỏ trị
  lastContactedAt?: string;
  contactNote?: string;
}

export interface OutpatientRecord {
  id: string; // Mã BN: BVP-260001
  queueNumber: string; // STT: L01, C02, H03
  fullName: string;
  dob: string; // YYYY-MM-DD
  gender: Gender;
  phone: string;
  cccd: string;
  address: string;
  paymentType: PaymentType;
  bhytCode?: string;
  diseaseGroup: DiseaseGroup;
  clinicRoom: ClinicRoom;
  status: VisitStatus;
  visitDate: string; // YYYY-MM-DD
  checkInTime: string; // HH:mm
  chiefComplaint: string; // Lý do đến khám
  allergies: string;
  smokingHistory: string;
  screening: RespiratoryScreening;
  vitals?: VitalSigns;
  vitalHistory: VitalSigns[];
  treatment: TreatmentPlan;
  followUp: FollowUpReminder;
  assignedDoctor: string;
  assignedNurse: string;
}

export type ActiveTab =
  | 'dashboard'
  | 'reception'
  | 'vitals'
  | 'records'
  | 'appointments'
  | 'reports';
