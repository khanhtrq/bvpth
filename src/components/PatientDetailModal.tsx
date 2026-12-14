import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Printer,
  Stethoscope,
  X,
} from 'lucide-react';
import { OutpatientRecord, UserRole, VisitStatus } from '../types/patient';
import {
  DISEASE_GROUP_META,
  MMRC_LABELS,
  VISIT_STATUS_META,
  calculateAge,
  calculateBMI,
  evaluateVitalAlerts,
  formatDateVN,
} from '../utils/medical';

interface PatientDetailModalProps {
  patient: OutpatientRecord;
  role: UserRole;
  onClose: () => void;
  onUpdatePatient: (updated: OutpatientRecord) => void;
  onPrint: (patient: OutpatientRecord) => void;
}

export const PatientDetailModal: React.FC<PatientDetailModalProps> = ({
  patient,
  role,
  onClose,
  onUpdatePatient,
  onPrint,
}) => {
  const [tab, setTab] = useState<'overview' | 'doctor' | 'nursing'>(
    role === 'bac_si' ? 'doctor' : role === 'dieu_duong' ? 'nursing' : 'overview'
  );

  // Editable clinical fields
  const [icd10, setIcd10] = useState(patient.treatment.icd10);
  const [diagnosis, setDiagnosis] = useState(patient.treatment.diagnosis);
  const [regimenName, setRegimenName] = useState(patient.treatment.regimenName);
  const [phase, setPhase] = useState(patient.treatment.phase || '');
  const [medsText, setMedsText] = useState(
    patient.treatment.medications.join('\n')
  );
  const [doctorNotes, setDoctorNotes] = useState(patient.treatment.doctorNotes);
  const [nextAppointmentDate, setNextAppointmentDate] = useState(
    patient.followUp.nextAppointmentDate
  );
  const [followReason, setFollowReason] = useState(patient.followUp.reason);
  const [status, setStatus] = useState<VisitStatus>(patient.status);

  // Nursing checklist & adherence
  const [adherence, setAdherence] = useState(patient.treatment.adherencePercent);
  const [checklist, setChecklist] = useState(
    patient.treatment.nursingCareChecklist
  );
  const [newTaskText, setNewTaskText] = useState('');

  const alerts = evaluateVitalAlerts(patient.vitals);
  const bmi = patient.vitals
    ? calculateBMI(patient.vitals.weight, patient.vitals.height)
    : null;

  const toggleChecklist = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const addChecklistItem = () => {
    if (!newTaskText.trim()) return;
    setChecklist((prev) => [
      ...prev,
      { id: `task-${Date.now()}`, label: newTaskText.trim(), done: false },
    ]);
    setNewTaskText('');
  };

  const handleSaveChanges = (markCompleted?: boolean) => {
    const updated: OutpatientRecord = {
      ...patient,
      status: markCompleted ? 'hoan_thanh' : status,
      treatment: {
        ...patient.treatment,
        icd10: icd10.trim(),
        diagnosis: diagnosis.trim(),
        regimenName: regimenName.trim(),
        phase: phase.trim(),
        medications: medsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        doctorNotes: doctorNotes.trim(),
        adherencePercent: adherence,
        nursingCareChecklist: checklist,
      },
      followUp: {
        ...patient.followUp,
        nextAppointmentDate,
        reason: followReason.trim(),
      },
    };
    onUpdatePatient(updated);
    onClose();
  };

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="queue-chip tabular">{patient.queueNumber}</span>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>{patient.fullName}</h3>
              <span className={`badge ${DISEASE_GROUP_META[patient.diseaseGroup].colorClass}`}>
                {DISEASE_GROUP_META[patient.diseaseGroup].shortLabel}
              </span>
              <span className={`badge ${VISIT_STATUS_META[patient.status].badgeClass}`}>
                {VISIT_STATUS_META[patient.status].label}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
              Mã BN: <strong>{patient.id}</strong> • {calculateAge(patient.dob)} tuổi ({patient.gender}) •{' '}
              {patient.paymentType === 'BHYT'
                ? `BHYT: ${patient.bhytCode || 'Chưa nhập'}`
                : 'Viện phí'}{' '}
              • SĐT: {patient.phone}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onPrint(patient)}
            >
              <Printer size={14} /> In phiếu khám
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onClose}
              aria-label="Đóng cửa sổ"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            padding: '10px 20px',
            borderBottom: '1px solid var(--border-light)',
            background: 'var(--bg-surface-soft)',
          }}
        >
          <button
            type="button"
            className={`filter-chip ${tab === 'overview' ? 'active' : ''}`}
            onClick={() => setTab('overview')}
          >
            Hành chính & Sinh hiệu
          </button>
          <button
            type="button"
            className={`filter-chip ${tab === 'doctor' ? 'active' : ''}`}
            onClick={() => setTab('doctor')}
          >
            <Stethoscope size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Khám Bác sĩ & Phác đồ
          </button>
          <button
            type="button"
            className={`filter-chip ${tab === 'nursing' ? 'active' : ''}`}
            onClick={() => setTab('nursing')}
          >
            <ClipboardList size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Chăm sóc Điều dưỡng & Tuân thủ
          </button>
        </div>

        <div className="modal-body">
          {tab === 'overview' && (
            <>
              <div className="grid-2">
                <div
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    background: 'var(--bg-surface-soft)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 13,
                  }}
                >
                  <strong>Thông tin hành chính & Tiền sử</strong>
                  <div>Địa chỉ: {patient.address}</div>
                  <div>Phòng khám: {patient.clinicRoom}</div>
                  <div>Lý do khám: {patient.chiefComplaint}</div>
                  <div>Tiền sử dị ứng: <strong>{patient.allergies}</strong></div>
                  <div>Tiền sử hút thuốc: {patient.smokingHistory}</div>
                </div>

                <div
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    background: 'var(--bg-surface-soft)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 13,
                  }}
                >
                  <strong>Dấu hiệu sinh tồn lần khám này</strong>
                  {patient.vitals ? (
                    <>
                      <div className="tabular">
                        SpO₂: <strong style={{ color: patient.vitals.spo2 < 94 ? 'var(--danger-text)' : 'var(--primary-dark)' }}>{patient.vitals.spo2}%</strong> • Nhịp thở: <strong>{patient.vitals.respRate} l/p</strong>
                      </div>
                      <div className="tabular">
                        Mạch: <strong>{patient.vitals.pulse} l/p</strong> • Huyết áp: <strong>{patient.vitals.bpSys}/{patient.vitals.bpDia} mmHg</strong>
                      </div>
                      <div className="tabular">
                        Nhiệt độ: <strong>{patient.vitals.temperature}°C</strong> • BMI: <strong>{bmi?.value}</strong> ({bmi?.label})
                      </div>
                      <div>Khó thở mMRC: {MMRC_LABELS[patient.vitals.mmrcScore]}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Đo lúc {patient.vitals.recordedAt} bởi {patient.vitals.recordedBy}
                      </div>
                    </>
                  ) : (
                    <div style={{ color: 'var(--warning-text)' }}>
                      Chưa đo dấu hiệu sinh tồn trong lượt khám này.
                    </div>
                  )}
                </div>
              </div>

              {alerts.length > 0 && (
                <div className="alert-banner critical" style={{ flexDirection: 'column', gap: 4 }}>
                  <strong>Cảnh báo lâm sàng từ dấu hiệu sinh tồn:</strong>
                  {alerts.map((a, i) => (
                    <div key={i}>• {a.message}</div>
                  ))}
                </div>
              )}

              {patient.vitalHistory.length > 0 && (
                <div>
                  <strong style={{ display: 'block', marginBottom: 8 }}>
                    Lịch sử sinh hiệu các kỳ tái khám trước
                  </strong>
                  <table className="flat-table">
                    <thead>
                      <tr>
                        <th>Thời gian</th>
                        <th>SpO₂</th>
                        <th>Mạch</th>
                        <th>Huyết áp</th>
                        <th>Nhịp thở</th>
                        <th>Cân nặng</th>
                        <th>mMRC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patient.vitalHistory.map((h, idx) => (
                        <tr key={idx} className="tabular">
                          <td>{h.recordedAt}</td>
                          <td>{h.spo2}%</td>
                          <td>{h.pulse} l/p</td>
                          <td>{h.bpSys}/{h.bpDia}</td>
                          <td>{h.respRate} l/p</td>
                          <td>{h.weight} kg</td>
                          <td>{h.mmrcScore}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {tab === 'doctor' && (
            <div className="form-grid">
              <div className="form-field">
                <label>Mã bệnh ICD-10</label>
                <input
                  value={icd10}
                  onChange={(e) => setIcd10(e.target.value)}
                  placeholder="VD: A15.0, J44.1, J45.9"
                />
              </div>

              <div className="form-field">
                <label>Trạng thái lượt khám</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as VisitStatus)}
                >
                  <option value="cho_sinh_hieu">Chờ đo sinh hiệu</option>
                  <option value="cho_kham_bs">Chờ khám Bác sĩ</option>
                  <option value="dang_kham">Đang khám</option>
                  <option value="hoan_thanh">Hoàn thành</option>
                </select>
              </div>

              <div className="form-field full">
                <label>Chẩn đoán xác định / Chuyên khoa Phổi</label>
                <input
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Phác đồ điều trị ngoại trú</label>
                <input
                  value={regimenName}
                  onChange={(e) => setRegimenName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Giai đoạn điều trị</label>
                <input
                  value={phase}
                  onChange={(e) => setPhase(e.target.value)}
                  placeholder="VD: Tháng 2/6 (Tấn công)"
                />
              </div>

              <div className="form-field full">
                <label>Đơn thuốc ngoại trú (mỗi dòng 1 thuốc & liều dùng)</label>
                <textarea
                  rows={4}
                  value={medsText}
                  onChange={(e) => setMedsText(e.target.value)}
                />
              </div>

              <div className="form-field full">
                <label>Ghi chú lâm sàng & Dặn dò của Bác sĩ</label>
                <textarea
                  rows={2}
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Ngày hẹn tái khám / Lĩnh thuốc kế tiếp</label>
                <input
                  type="date"
                  value={nextAppointmentDate}
                  onChange={(e) => setNextAppointmentDate(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Mục đích lần tái khám tới</label>
                <input
                  value={followReason}
                  onChange={(e) => setFollowReason(e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'nursing' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: 'var(--bg-surface-soft)',
                  border: '1px solid var(--border-light)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>Đánh giá tỷ lệ tuân thủ dùng thuốc ngoại trú</strong>
                  <strong className="tabular" style={{ color: 'var(--primary-dark)' }}>
                    {adherence}%
                  </strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={2}
                  value={adherence}
                  onChange={(e) => setAdherence(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  Hẹn lĩnh thuốc tiếp theo: {formatDateVN(nextAppointmentDate)} • Điều dưỡng phụ trách:{' '}
                  {patient.assignedNurse}
                </div>
              </div>

              <div>
                <strong style={{ display: 'block', marginBottom: 8 }}>
                  Bảng kiểm chăm sóc & Giáo dục sức khỏe Điều dưỡng
                </strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {checklist.map((item) => (
                    <label
                      key={item.id}
                      className="checkbox-card"
                      style={{
                        background: item.done ? 'var(--success-bg)' : 'var(--bg-surface-soft)',
                        borderColor: item.done ? 'var(--success-border)' : 'var(--border-light)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleChecklist(item.id)}
                      />
                      <span style={{ textDecoration: item.done ? 'line-through' : 'none' }}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <input
                    style={{
                      flex: 1,
                      padding: '8px 11px',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 6,
                    }}
                    placeholder="Thêm nội dung tư vấn / chăm sóc điều dưỡng (VD: Kiểm tra kỹ thuật xịt MDI)..."
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addChecklistItem();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-soft"
                    onClick={addChecklistItem}
                  >
                    + Thêm mục
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Đóng
          </button>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => handleSaveChanges(false)}
          >
            Lưu thay đổi
          </button>
          {patient.status !== 'hoan_thanh' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleSaveChanges(true)}
            >
              <CheckCircle2 size={15} /> Lưu & Hoàn thành lượt khám
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
