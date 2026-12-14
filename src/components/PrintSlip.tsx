import React from 'react';
import { OutpatientRecord } from '../types/patient';
import {
  DISEASE_GROUP_META,
  MMRC_LABELS,
  TODAY_ISO,
  calculateAge,
  calculateBMI,
  formatDateVN,
} from '../utils/medical';

interface PrintSlipProps {
  patient: OutpatientRecord | null;
}

export const PrintSlip: React.FC<PrintSlipProps> = ({ patient }) => {
  if (!patient) return null;
  const bmi = patient.vitals
    ? calculateBMI(patient.vitals.weight, patient.vitals.height)
    : null;

  return (
    <div className="print-only print-slip">
      <div className="print-header">
        <div>
          <div style={{ fontWeight: 700, fontSize: 13 }}>SỞ Y TẾ TỈNH THANH HÓA</div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>BỆNH VIỆN PHỔI THANH HÓA</div>
          <div style={{ fontSize: 12 }}>Quản lý Người bệnh Ngoại trú</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 700 }}>Mã Hồ sơ: {patient.id}</div>
          <div>STT khám: {patient.queueNumber}</div>
          <div>Ngày in: {formatDateVN(TODAY_ISO)}</div>
        </div>
      </div>

      <h2
        style={{
          textAlign: 'center',
          fontSize: 16,
          marginBottom: 14,
          textTransform: 'uppercase',
        }}
      >
        Tóm Tắt Bệnh Án Ngoại Trú & Phiếu Theo Dõi Sinh Hiệu
      </h2>

      <div className="print-grid">
        <div>
          <strong>Họ và tên:</strong> {patient.fullName}
        </div>
        <div>
          <strong>Tuổi / Giới:</strong> {calculateAge(patient.dob)} tuổi ({patient.gender})
        </div>
        <div>
          <strong>Đối tượng:</strong>{' '}
          {patient.paymentType === 'BHYT'
            ? `BHYT (${patient.bhytCode || '—'})`
            : 'Viện phí'}
        </div>
        <div>
          <strong>Số điện thoại:</strong> {patient.phone}
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <strong>Địa chỉ (2 cấp):</strong> {patient.address}
        </div>
        <div>
          <strong>Nhóm bệnh:</strong> {DISEASE_GROUP_META[patient.diseaseGroup].label}
        </div>
        <div>
          <strong>Phòng khám:</strong> {patient.clinicRoom}
        </div>
      </div>

      <div className="print-box">
        <div style={{ fontWeight: 700, marginBottom: 6 }}>
          I. DẤU HIỆU SINH TỒN & SÀNG LỌC HÔ HẤP
        </div>
        {patient.vitals ? (
          <div className="print-grid" style={{ marginBottom: 0 }}>
            <div>Mạch: {patient.vitals.pulse} lần/phút</div>
            <div>
              Huyết áp: {patient.vitals.bpSys}/{patient.vitals.bpDia} mmHg
            </div>
            <div>
              SpO₂: {patient.vitals.spo2}%{' '}
              {patient.vitals.oxygenSupport ? '(Đang thở Oxy)' : ''}
            </div>
            <div>Nhịp thở: {patient.vitals.respRate} lần/phút</div>
            <div>Nhiệt độ: {patient.vitals.temperature}°C</div>
            <div>
              Cân nặng / Chiều cao / BMI: {patient.vitals.weight}kg /{' '}
              {patient.vitals.height}cm / {bmi?.value}
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              Thang điểm khó thở mMRC: {MMRC_LABELS[patient.vitals.mmrcScore]}
            </div>
            {patient.vitals.note && (
              <div style={{ gridColumn: '1 / -1' }}>
                Nhận định Điều dưỡng: {patient.vitals.note}
              </div>
            )}
          </div>
        ) : (
          <div>Chưa ghi nhận sinh hiệu.</div>
        )}
      </div>

      <div className="print-box">
        <div style={{ fontWeight: 700, marginBottom: 6 }}>
          II. CHẨN ĐOÁN, CẬN LÂM SÀNG & PHÁC ĐỒ ĐIỀU TRỊ NGOẠI TRÚ
        </div>
        <div>
          <strong>Mã ICD-10 / Chẩn đoán:</strong> [{patient.treatment.icd10}]{' '}
          {patient.treatment.diagnosis}
        </div>
        <div>
          <strong>Phác đồ:</strong> {patient.treatment.regimenName}{' '}
          {patient.treatment.phase ? `(${patient.treatment.phase})` : ''}
        </div>
        {patient.labResults.length > 0 && (
          <div style={{ marginTop: 6 }}>
            <strong>Cận lâm sàng chuyên khoa Phổi gần nhất:</strong>
            <ul style={{ marginLeft: 18, marginTop: 3 }}>
              {patient.labResults.slice(0, 3).map((lab) => (
                <li key={lab.id}>
                  [{formatDateVN(lab.date)}] {lab.testName}: {lab.result}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div style={{ marginTop: 6 }}>
          <strong>Thuốc ngoại trú & Hướng dẫn sử dụng:</strong>
          {patient.treatment.medications.length > 0 ? (
            <ul style={{ marginLeft: 18, marginTop: 4 }}>
              {patient.treatment.medications.map((m, idx) => (
                <li key={idx}>{m}</li>
              ))}
            </ul>
          ) : (
            <span> Theo đơn thuốc đính kèm.</span>
          )}
        </div>
        {patient.treatment.doctorNotes && (
          <div style={{ marginTop: 6 }}>
            <strong>Dặn dò Bác sĩ:</strong> {patient.treatment.doctorNotes}
          </div>
        )}
        <div style={{ marginTop: 6 }}>
          <strong>Hẹn tái khám / Lĩnh thuốc kỳ tới:</strong>{' '}
          {formatDateVN(patient.followUp.nextAppointmentDate)} —{' '}
          {patient.followUp.reason}
        </div>
      </div>

      <div className="print-signatures">
        <div>
          <strong>ĐIỀU DƯỠNG PHỤ TRÁCH</strong>
          <div style={{ marginTop: 48 }}>{patient.assignedNurse}</div>
        </div>
        <div>
          <strong>BÁC SĨ PHỤ TRÁCH</strong>
          <div style={{ marginTop: 48 }}>{patient.assignedDoctor}</div>
        </div>
      </div>
    </div>
  );
};
