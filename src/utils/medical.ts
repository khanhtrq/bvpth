import {
  ClinicRoom,
  DiseaseGroup,
  LabCategory,
  OutpatientRecord,
  UserRole,
  VisitStatus,
  VitalSigns,
} from '../types/patient';

export const TODAY_ISO = '2026-12-14';

export const ROLE_PERMISSIONS: Record<
  UserRole,
  {
    label: string;
    shortBadge: string;
    description: string;
    canManageAccounts: boolean;
    canDeleteAndRestoreRecords: boolean;
    canRegisterPatient: boolean;
    canEditVitals: boolean;
    canEditDoctorPlan: boolean;
    canEditNursingPlan: boolean;
    canAddLabs: boolean;
    canExportReports: boolean;
  }
> = {
  admin: {
    label: 'Quản trị / ĐD Trưởng',
    shortBadge: 'Quản trị',
    description: 'Toàn quyền quản lý nhân sự, phân quyền, xóa/khôi phục hồ sơ và báo cáo',
    canManageAccounts: true,
    canDeleteAndRestoreRecords: true,
    canRegisterPatient: true,
    canEditVitals: true,
    canEditDoctorPlan: true,
    canEditNursingPlan: true,
    canAddLabs: true,
    canExportReports: true,
  },
  tiep_don: {
    label: 'Tiếp đón & Phân luồng',
    shortBadge: 'Tiếp đón',
    description: 'Đăng ký người bệnh, sàng lọc phân luồng Lao, cập nhật hành chính & hẹn khám',
    canManageAccounts: false,
    canDeleteAndRestoreRecords: false,
    canRegisterPatient: true,
    canEditVitals: false,
    canEditDoctorPlan: false,
    canEditNursingPlan: false,
    canAddLabs: false,
    canExportReports: true,
  },
  dieu_duong: {
    label: 'Điều dưỡng Ngoại trú',
    shortBadge: 'Điều dưỡng',
    description: 'Đo sinh hiệu, chăm sóc điều dưỡng, theo dõi tuân thủ thuốc, nhập CLS & gọi nhắc bỏ trị',
    canManageAccounts: false,
    canDeleteAndRestoreRecords: false,
    canRegisterPatient: true,
    canEditVitals: true,
    canEditDoctorPlan: false,
    canEditNursingPlan: true,
    canAddLabs: true,
    canExportReports: true,
  },
  bac_si: {
    label: 'Bác sĩ Chuyên khoa',
    shortBadge: 'Bác sĩ',
    description: 'Khám bệnh, chẩn đoán ICD-10, chỉ định phác đồ/đơn thuốc, đánh giá CLS & hẹn tái khám',
    canManageAccounts: false,
    canDeleteAndRestoreRecords: false,
    canRegisterPatient: false,
    canEditVitals: true,
    canEditDoctorPlan: true,
    canEditNursingPlan: true,
    canAddLabs: true,
    canExportReports: true,
  },
};

export const LAB_CATEGORY_META: Record<
  LabCategory,
  { label: string; badgeClass: string }
> = {
  afb: { label: 'Soi đờm AFB', badgeClass: 'badge-tb' },
  genexpert: { label: 'GeneXpert MTB/RIF', badgeClass: 'badge-tb' },
  xray: { label: 'X-quang ngực', badgeClass: 'badge-asthma' },
  spirometry: { label: 'Hô hấp ký (FEV1)', badgeClass: 'badge-copd' },
  liver_blood: { label: 'Men gan / Máu', badgeClass: 'badge-other' },
};

export const COMMON_PULMONARY_ICD10 = [
  { code: 'A15.0', name: 'Lao phổi có xác nhận vi khuẩn học (AFB+/GeneXpert+)' },
  { code: 'A15.3', name: 'Lao phổi chẩn đoán lâm sàng / hình ảnh học' },
  { code: 'A15.6', name: 'Viêm màng phổi do lao' },
  { code: 'B90.9', name: 'Di chứng lao đường hô hấp (Hậu lao)' },
  { code: 'J44.1', name: 'COPD đợt cấp' },
  { code: 'J44.9', name: 'Bệnh phổi tắc nghẽn mạn tính (COPD) ổn định' },
  { code: 'J45.0', name: 'Hen phế quản dị ứng' },
  { code: 'J45.9', name: 'Hen phế quản không đặc hiệu' },
  { code: 'J18.9', name: 'Viêm phổi cộng đồng' },
  { code: 'J47', name: 'Giãn phế quản' },
  { code: 'Z03.0', name: 'Theo dõi nghi mắc bệnh Lao phổi' },
];

export const COMMON_SIDE_EFFECTS = [
  'Không có tác dụng phụ',
  'Buồn nôn / chán ăn',
  'Vàng da / củng mạc mắt (cảnh báo độc gan)',
  'Tê bì tay chân (viêm thần kinh ngoại biên - INH)',
  'Nổi mẩn ngứa / dị ứng da',
  'Đau khớp / tăng acid uric (PZA)',
  'Nhìn mờ / rối loạn sắc giác (EMB)',
  'Khàn tiếng / nấm miệng (do hít ICS)',
  'Run tay / hồi hộp (do thuốc giãn phế quản SABA)',
];

export const DISEASE_GROUP_META: Record<
  DiseaseGroup,
  { label: string; shortLabel: string; colorClass: string; defaultRoom: ClinicRoom }
> = {
  lao: {
    label: 'Lao phổi / Nghi lao',
    shortLabel: 'Lao phổi',
    colorClass: 'badge-tb',
    defaultRoom: 'PK 01 - Khám Lao (Phân luồng riêng)',
  },
  copd: {
    label: 'Bệnh phổi tắc nghẽn mạn (COPD)',
    shortLabel: 'COPD',
    colorClass: 'badge-copd',
    defaultRoom: 'PK 02 - Quản lý COPD & Hen phế quản',
  },
  hen: {
    label: 'Hen phế quản',
    shortLabel: 'Hen phế quản',
    colorClass: 'badge-asthma',
    defaultRoom: 'PK 02 - Quản lý COPD & Hen phế quản',
  },
  ho_hap_khac: {
    label: 'Hô hấp tổng quát / Hậu lao',
    shortLabel: 'Hô hấp khác',
    colorClass: 'badge-other',
    defaultRoom: 'PK 03 - Hô hấp Tổng quát',
  },
};

export const VISIT_STATUS_META: Record<
  VisitStatus,
  { label: string; badgeClass: string }
> = {
  cho_sinh_hieu: { label: 'Chờ đo sinh hiệu', badgeClass: 'status-wait-vital' },
  cho_kham_bs: { label: 'Chờ khám Bác sĩ', badgeClass: 'status-wait-doc' },
  dang_kham: { label: 'Đang khám', badgeClass: 'status-exam' },
  hoan_thanh: { label: 'Hoàn thành', badgeClass: 'status-done' },
};

export const MMRC_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: '0 - Chỉ khó thở khi gắng sức mạnh',
  1: '1 - Khó thở khi đi nhanh hoặc leo dốc nhẹ',
  2: '2 - Đi chậm hơn người cùng tuổi do khó thở',
  3: '3 - Phải dừng lại để thở sau khi đi khoảng 100m',
  4: '4 - Quá khó thở không ra khỏi nhà / khi thay quần áo',
};

export function calculateAge(dobIso: string): number {
  const dob = new Date(dobIso);
  const ref = new Date(TODAY_ISO);
  let age = ref.getFullYear() - dob.getFullYear();
  const m = ref.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < dob.getDate())) {
    age--;
  }
  return Math.max(age, 0);
}

export function formatDateVN(isoDate?: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function calculateBMI(weightKg: number, heightCm: number): {
  value: number;
  label: string;
  level: 'low' | 'normal' | 'high';
} {
  if (!weightKg || !heightCm) {
    return { value: 0, label: 'Chưa đủ dữ liệu', level: 'normal' };
  }
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  if (bmi < 18.5)
    return { value: bmi, label: 'Thiếu cân (cần hỗ trợ dinh dưỡng)', level: 'low' };
  if (bmi < 23) return { value: bmi, label: 'Bình thường', level: 'normal' };
  if (bmi < 25) return { value: bmi, label: 'Thừa cân', level: 'high' };
  return { value: bmi, label: 'Béo phì', level: 'high' };
}

export interface VitalAlert {
  severity: 'critical' | 'warning';
  message: string;
}

export function evaluateVitalAlerts(v?: VitalSigns): VitalAlert[] {
  if (!v) return [];
  const alerts: VitalAlert[] = [];

  if (v.spo2 < 90) {
    alerts.push({
      severity: 'critical',
      message: `SpO₂ giảm nặng (${v.spo2}%) — Cần hỗ trợ thở oxy & báo bác sĩ ngay`,
    });
  } else if (v.spo2 < 94) {
    alerts.push({
      severity: 'warning',
      message: `SpO₂ dưới ngưỡng an toàn (${v.spo2}%) — Theo dõi sát hô hấp`,
    });
  }

  if (v.respRate > 24 || v.respRate < 12) {
    alerts.push({
      severity: 'critical',
      message: `Nhịp thở bất thường (${v.respRate} lần/phút)`,
    });
  } else if (v.respRate > 20) {
    alerts.push({
      severity: 'warning',
      message: `Thở nhanh (${v.respRate} lần/phút)`,
    });
  }

  if (v.temperature >= 38.5) {
    alerts.push({
      severity: 'critical',
      message: `Sốt cao (${v.temperature}°C)`,
    });
  } else if (v.temperature >= 37.6) {
    alerts.push({
      severity: 'warning',
      message: `Sốt nhẹ (${v.temperature}°C) — Lưu ý sàng lọc nhiễm khuẩn/Lao`,
    });
  }

  if (v.bpSys >= 160 || v.bpDia >= 100) {
    alerts.push({
      severity: 'critical',
      message: `Tăng huyết áp mức độ cao (${v.bpSys}/${v.bpDia} mmHg)`,
    });
  } else if (v.bpSys >= 140 || v.bpDia >= 90) {
    alerts.push({
      severity: 'warning',
      message: `Huyết áp tăng (${v.bpSys}/${v.bpDia} mmHg)`,
    });
  }

  if (v.pulse > 110 || v.pulse < 55) {
    alerts.push({
      severity: 'warning',
      message: `Mạch bất thường (${v.pulse} lần/phút)`,
    });
  }

  return alerts;
}

export function daysDiffFromToday(isoDate: string): number {
  const target = new Date(isoDate + 'T00:00:00');
  const today = new Date(TODAY_ISO + 'T00:00:00');
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function exportPatientsToExcelCsv(
  records: OutpatientRecord[],
  filename: string
): void {
  const headers = [
    'Mã Hồ sơ BN',
    'STT',
    'Họ và tên',
    'Ngày sinh',
    'Tuổi',
    'Giới tính',
    'Số điện thoại',
    'Số nhà / Thôn',
    'Xã / Phường',
    'Tỉnh / Thành phố',
    'Đối tượng',
    'Mã BHYT',
    'Nhóm bệnh',
    'Phòng khám',
    'Bác sĩ phụ trách',
    'Điều dưỡng phụ trách',
    'Trạng thái',
    'Mạch (l/p)',
    'Huyết áp (mmHg)',
    'SpO2 (%)',
    'Nhịp thở (l/p)',
    'Nhiệt độ (°C)',
    'Cân nặng (kg)',
    'BMI',
    'mMRC',
    'Mã ICD-10',
    'Chẩn đoán',
    'Phác đồ điều trị',
    'Tuân thủ (%)',
    'Ngày hẹn tái khám',
    'Trạng thái hẹn',
  ];

  const escapeCsv = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) => {
    const bmi = r.vitals
      ? calculateBMI(r.vitals.weight, r.vitals.height).value
      : '';
    return [
      r.id,
      r.queueNumber,
      r.fullName,
      formatDateVN(r.dob),
      calculateAge(r.dob),
      r.gender,
      r.phone,
      r.addressDetail.streetDetail,
      r.addressDetail.commune,
      r.addressDetail.province,
      r.paymentType === 'BHYT' ? 'BHYT' : 'Viện phí',
      r.bhytCode || '',
      DISEASE_GROUP_META[r.diseaseGroup].shortLabel,
      r.clinicRoom,
      r.assignedDoctor,
      r.assignedNurse,
      VISIT_STATUS_META[r.status].label,
      r.vitals?.pulse ?? '',
      r.vitals ? `${r.vitals.bpSys}/${r.vitals.bpDia}` : '',
      r.vitals?.spo2 ?? '',
      r.vitals?.respRate ?? '',
      r.vitals?.temperature ?? '',
      r.vitals?.weight ?? '',
      bmi,
      r.vitals?.mmrcScore ?? '',
      r.treatment.icd10,
      r.treatment.diagnosis,
      r.treatment.regimenName,
      r.treatment.adherencePercent,
      formatDateVN(r.followUp.nextAppointmentDate),
      r.followUp.status === 'qua_hen'
        ? 'Quá hẹn'
        : r.followUp.status === 'hom_nay'
          ? 'Hôm nay'
          : r.followUp.status === 'da_den'
            ? 'Đã đến khám'
            : 'Sắp tới',
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
