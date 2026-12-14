import {
  ClinicRoom,
  DiseaseGroup,
  OutpatientRecord,
  UserRole,
  VisitStatus,
  VitalSigns,
} from '../types/patient';

export const TODAY_ISO = '2026-12-14';

export const ROLE_META: Record<
  UserRole,
  { label: string; staffName: string; title: string; badge: string }
> = {
  tiep_don: {
    label: 'Tiếp đón',
    staffName: 'CN. Lê Thị Mai',
    title: 'Tổ Tiếp đón & Phân luồng',
    badge: 'Quầy tiếp đón số 01',
  },
  dieu_duong: {
    label: 'Điều dưỡng',
    staffName: 'ĐD. Khánh Trịnh',
    title: 'Điều dưỡng Đại học - Khoa Khám bệnh',
    badge: 'Bàn Sinh hiệu & Quản lý ngoại trú',
  },
  bac_si: {
    label: 'Bác sĩ',
    staffName: 'BS.CKI Nguyễn Văn Hùng',
    title: 'Khoa Khám bệnh - Chuyên khoa Phổi',
    badge: 'Phòng khám Chuyên khoa',
  },
};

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
  if (bmi < 18.5) return { value: bmi, label: 'Thiếu cân (cần lưu ý dinh dưỡng)', level: 'low' };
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

export function exportPatientsToExcelCsv(records: OutpatientRecord[], filename: string): void {
  const headers = [
    'Mã BN',
    'STT',
    'Họ và tên',
    'Ngày sinh',
    'Tuổi',
    'Giới tính',
    'Số điện thoại',
    'Địa chỉ',
    'Đối tượng',
    'Mã BHYT',
    'Nhóm bệnh',
    'Phòng khám',
    'Trạng thái',
    'Mạch (l/p)',
    'Huyết áp (mmHg)',
    'SpO2 (%)',
    'Nhịp thở (l/p)',
    'Nhiệt độ (°C)',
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
    const bmi = r.vitals ? calculateBMI(r.vitals.weight, r.vitals.height).value : '';
    return [
      r.id,
      r.queueNumber,
      r.fullName,
      formatDateVN(r.dob),
      calculateAge(r.dob),
      r.gender,
      r.phone,
      r.address,
      r.paymentType === 'BHYT' ? 'BHYT' : 'Viện phí',
      r.bhytCode || '',
      DISEASE_GROUP_META[r.diseaseGroup].shortLabel,
      r.clinicRoom,
      VISIT_STATUS_META[r.status].label,
      r.vitals?.pulse ?? '',
      r.vitals ? `${r.vitals.bpSys}/${r.vitals.bpDia}` : '',
      r.vitals?.spo2 ?? '',
      r.vitals?.respRate ?? '',
      r.vitals?.temperature ?? '',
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

  // UTF-8 BOM so Microsoft Excel on Windows opens Vietnamese cleanly
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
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
