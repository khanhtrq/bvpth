import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Printer, Shield } from 'lucide-react';
import { OutpatientRecord, StaffAccount, VitalSigns } from '../types/patient';
import {
  DISEASE_GROUP_META,
  MMRC_LABELS,
  ROLE_PERMISSIONS,
  TODAY_ISO,
  VISIT_STATUS_META,
  calculateAge,
  calculateBMI,
  evaluateVitalAlerts,
} from '../utils/medical';

interface VitalsViewProps {
  patients: OutpatientRecord[];
  selectedPatientId: string | null;
  onSelectPatient: (id: string) => void;
  onSaveVitals: (patientId: string, vitals: VitalSigns, moveToDoctor: boolean) => void;
  onPrintPatient: (patient: OutpatientRecord) => void;
  currentUser: StaffAccount;
}

export const VitalsView: React.FC<VitalsViewProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
  onSaveVitals,
  onPrintPatient,
  currentUser,
}) => {
  const canEditVitals = ROLE_PERMISSIONS[currentUser.role].canEditVitals;
  const staffName = currentUser.fullName;
  const orderedPatients = useMemo(() => {
    const today = patients.filter((p) => p.visitDate === TODAY_ISO);
    return [...today].sort((a, b) => {
      if (a.status === 'cho_sinh_hieu' && b.status !== 'cho_sinh_hieu') return -1;
      if (a.status !== 'cho_sinh_hieu' && b.status === 'cho_sinh_hieu') return 1;
      return a.queueNumber.localeCompare(b.queueNumber);
    });
  }, [patients]);

  const activePatient =
    orderedPatients.find((p) => p.id === selectedPatientId) || orderedPatients[0] || null;

  const [pulse, setPulse] = useState(80);
  const [bpSys, setBpSys] = useState(120);
  const [bpDia, setBpDia] = useState(78);
  const [spo2, setSpo2] = useState(97);
  const [respRate, setRespRate] = useState(18);
  const [temperature, setTemperature] = useState(36.7);
  const [weight, setWeight] = useState(55);
  const [height, setHeight] = useState(162);
  const [mmrcScore, setMmrcScore] = useState<0 | 1 | 2 | 3 | 4>(1);
  const [oxygenSupport, setOxygenSupport] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!activePatient) return;
    const base = activePatient.vitals || activePatient.vitalHistory[0];
    if (base) {
      setPulse(base.pulse);
      setBpSys(base.bpSys);
      setBpDia(base.bpDia);
      setSpo2(base.spo2);
      setRespRate(base.respRate);
      setTemperature(base.temperature);
      setWeight(base.weight);
      setHeight(base.height);
      setMmrcScore(base.mmrcScore);
      setOxygenSupport(base.oxygenSupport);
      setNote(activePatient.vitals?.note || '');
    } else {
      setPulse(82);
      setBpSys(120);
      setBpDia(78);
      setSpo2(97);
      setRespRate(18);
      setTemperature(36.7);
      setWeight(54);
      setHeight(162);
      setMmrcScore(1);
      setOxygenSupport(false);
      setNote('');
    }
  }, [activePatient?.id]);

  const draftVitals: VitalSigns = {
    recordedAt: `${new Date().toTimeString().slice(0, 5)} 14/12/2026`,
    recordedBy: staffName,
    pulse,
    bpSys,
    bpDia,
    spo2,
    respRate,
    temperature,
    weight,
    height,
    mmrcScore,
    oxygenSupport,
    note,
  };

  const liveAlerts = evaluateVitalAlerts(draftVitals);
  const bmi = calculateBMI(weight, height);

  const handleSave = (moveToDoctor: boolean) => {
    if (!activePatient) return;
    onSaveVitals(activePatient.id, draftVitals, moveToDoctor);
  };

  return (
    <div className="grid-vital-layout">
      {/* Left Queue */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Danh sách đo sinh hiệu</div>
            <div className="card-subtitle">Ưu tiên người bệnh chưa đo lên đầu</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {orderedPatients.map((p) => {
            const pAlerts = evaluateVitalAlerts(p.vitals);
            const isSelected = activePatient?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={`patient-queue-item ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectPatient(p.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="queue-chip tabular">{p.queueNumber}</span>
                  <span className={`badge ${VISIT_STATUS_META[p.status].badgeClass}`}>
                    {VISIT_STATUS_META[p.status].label}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{p.fullName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {calculateAge(p.dob)} tuổi • {DISEASE_GROUP_META[p.diseaseGroup].shortLabel}
                  {p.vitals ? ` • SpO₂ ${p.vitals.spo2}%` : ''}
                </div>
                {pAlerts.length > 0 && (
                  <div style={{ fontSize: 11.5, color: 'var(--danger-text)', fontWeight: 600 }}>
                    ⚠ {pAlerts[0].message}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Entry Panel */}
      {activePatient ? (
        <div className="card">
          <div className="card-header" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 14 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="queue-chip tabular">{activePatient.queueNumber}</span>
                <span className="card-title">{activePatient.fullName}</span>
                <span className={`badge ${DISEASE_GROUP_META[activePatient.diseaseGroup].colorClass}`}>
                  {DISEASE_GROUP_META[activePatient.diseaseGroup].label}
                </span>
              </div>
              <div className="card-subtitle" style={{ marginTop: 6 }}>
                Mã BN: <strong>{activePatient.id}</strong> • {calculateAge(activePatient.dob)} tuổi ({activePatient.gender}) • Lý do: {activePatient.chiefComplaint}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onPrintPatient(activePatient)}
            >
              <Printer size={14} /> In phiếu sinh hiệu
            </button>
          </div>

          {activePatient.screening.isolationRequired && (
            <div className="alert-banner critical" style={{ marginBottom: 14 }}>
              <AlertTriangle size={16} />
              <span>
                <strong>Lưu ý phòng hộ chuẩn & đường không khí:</strong> Người bệnh thuộc luồng{' '}
                <strong>{activePatient.clinicRoom}</strong>. Đảm bảo người bệnh đeo khẩu trang y tế và
                điều dưỡng đeo khẩu trang N95 khi tiếp xúc gần.
              </span>
            </div>
          )}

          {/* Live Clinical Alerts */}
          {liveAlerts.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
              {liveAlerts.map((a, idx) => (
                <div key={idx} className={`alert-banner ${a.severity}`}>
                  <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    <strong>{a.severity === 'critical' ? 'CẢNH BÁO NGUY CƠ: ' : 'Cảnh báo theo dõi: '}</strong>
                    {a.message}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="form-grid-3" style={{ marginBottom: 14 }}>
            <div className="form-field">
              <label htmlFor="spo2">SpO₂ (%) — Quan trọng hô hấp</label>
              <input
                id="spo2"
                type="number"
                min={60}
                max={100}
                className="tabular"
                style={{
                  fontWeight: 700,
                  borderColor: spo2 < 94 ? 'var(--danger-text)' : undefined,
                  color: spo2 < 94 ? 'var(--danger-text)' : 'var(--primary-dark)',
                }}
                value={spo2}
                onChange={(e) => setSpo2(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="respRate">Nhịp thở (lần/phút)</label>
              <input
                id="respRate"
                type="number"
                min={8}
                max={50}
                className="tabular"
                value={respRate}
                onChange={(e) => setRespRate(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="pulse">Mạch (lần/phút)</label>
              <input
                id="pulse"
                type="number"
                min={35}
                max={180}
                className="tabular"
                value={pulse}
                onChange={(e) => setPulse(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="bpSys">Huyết áp tâm thu (mmHg)</label>
              <input
                id="bpSys"
                type="number"
                min={70}
                max={240}
                className="tabular"
                value={bpSys}
                onChange={(e) => setBpSys(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="bpDia">Huyết áp tâm trương (mmHg)</label>
              <input
                id="bpDia"
                type="number"
                min={40}
                max={140}
                className="tabular"
                value={bpDia}
                onChange={(e) => setBpDia(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="temp">Nhiệt độ (°C)</label>
              <input
                id="temp"
                type="number"
                step="0.1"
                min={34}
                max={42}
                className="tabular"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="weight">Cân nặng (kg)</label>
              <input
                id="weight"
                type="number"
                step="0.5"
                min={20}
                max={160}
                className="tabular"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="height">Chiều cao (cm)</label>
              <input
                id="height"
                type="number"
                min={100}
                max={210}
                className="tabular"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label>Chỉ số BMI (tự tính)</label>
              <div
                className="tabular"
                style={{
                  padding: '8px 11px',
                  borderRadius: 6,
                  border: '1px solid var(--border-light)',
                  background:
                    bmi.level === 'low'
                      ? 'var(--warning-bg)'
                      : 'var(--bg-accent-soft)',
                  color:
                    bmi.level === 'low' ? 'var(--warning-text)' : 'var(--primary-dark)',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {bmi.value} — {bmi.label}
              </div>
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-field">
              <label htmlFor="mmrc">Thang điểm khó thở mMRC (chuyên khoa Phổi)</label>
              <select
                id="mmrc"
                value={mmrcScore}
                onChange={(e) => setMmrcScore(Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
              >
                {([0, 1, 2, 3, 4] as const).map((score) => (
                  <option key={score} value={score}>
                    {MMRC_LABELS[score]}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field" style={{ justifyContent: 'flex-end' }}>
              <label className="checkbox-card" style={{ marginTop: 18 }}>
                <input
                  type="checkbox"
                  checked={oxygenSupport}
                  onChange={(e) => setOxygenSupport(e.target.checked)}
                />
                <span>Người bệnh đang hỗ trợ thở Oxy</span>
              </label>
            </div>

            <div className="form-field full">
              <label htmlFor="vitalNote">Nhận định Điều dưỡng & Ghi chú chuyển phòng khám</label>
              <textarea
                id="vitalNote"
                rows={2}
                placeholder="VD: Người bệnh tỉnh, tiếp xúc tốt, thở đều, đã hướng dẫn tư thế ngồi nghỉ..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Người thực hiện: <strong>{staffName}</strong>
            </span>
            {canEditVitals ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleSave(false)}
                >
                  <Activity size={15} /> Lưu tạm sinh hiệu
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleSave(true)}
                >
                  <CheckCircle2 size={15} /> Lưu & Chuyển Bác sĩ khám
                </button>
              </div>
            ) : (
              <div style={{ fontSize: 12.5, color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Shield size={14} /> Vai trò Tiếp đón chỉ xem sinh hiệu.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card">Không có người bệnh nào trong danh sách hôm nay.</div>
      )}
    </div>
  );
};
