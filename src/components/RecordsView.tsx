import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  FileText,
  FlaskConical,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  Shield,
  Stethoscope,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  DiseaseGroup,
  LabCategory,
  OutpatientRecord,
  PulmonaryLabResult,
  PulmonaryScores,
  StaffAccount,
  VisitLogEntry,
  VisitStatus,
} from '../types/patient';
import { VIETNAM_LOCATIONS, formatTwoTierAddress } from '../data/locations';
import {
  COMMON_PULMONARY_ICD10,
  COMMON_SIDE_EFFECTS,
  DISEASE_GROUP_META,
  LAB_CATEGORY_META,
  MMRC_LABELS,
  ROLE_PERMISSIONS,
  TODAY_ISO,
  VISIT_STATUS_META,
  calculateAge,
  calculateBMI,
  evaluateVitalAlerts,
  exportPatientsToExcelCsv,
  formatDateVN,
} from '../utils/medical';
import { VitalTrendChart } from './VitalTrendChart';
import { PulmonaryAssessmentPanel } from './PulmonaryAssessmentPanel';

interface RecordsViewProps {
  patients: OutpatientRecord[];
  deletedPatients: OutpatientRecord[];
  accounts: StaffAccount[];
  currentUser: StaffAccount;
  initialSelectedId: string | null;
  onUpdatePatient: (updated: OutpatientRecord) => void;
  onDeletePatient: (patientId: string) => void;
  onRestorePatient: (patientId: string) => void;
  onPermanentDeletePatient: (patientId: string) => void;
  onPrintPatient: (patient: OutpatientRecord) => void;
  onSelectForVitals: (patientId: string) => void;
  onNavigateReception: () => void;
}

type EmrTab =
  | 'admin'
  | 'vitals'
  | 'labs'
  | 'scores'
  | 'doctor'
  | 'nursing'
  | 'timeline';

export const RecordsView: React.FC<RecordsViewProps> = ({
  patients,
  deletedPatients,
  accounts,
  currentUser,
  initialSelectedId,
  onUpdatePatient,
  onDeletePatient,
  onRestorePatient,
  onPermanentDeletePatient,
  onPrintPatient,
  onSelectForVitals,
  onNavigateReception,
}) => {
  const perms = ROLE_PERMISSIONS[currentUser.role];
  const [showTrashModal, setShowTrashModal] = useState(false);

  // Filters
  const [groupFilter, setGroupFilter] = useState<'all' | DiseaseGroup>('all');
  const [staffFilter, setStaffFilter] = useState<'all' | 'mine'>('all');
  const [adherenceFilter, setAdherenceFilter] = useState<'all' | 'low'>('all');
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId || patients[0]?.id || ''
  );
  const [emrTab, setEmrTab] = useState<EmrTab>('doctor');

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
    }
  }, [initialSelectedId]);

  const filteredList = useMemo(() => {
    return patients.filter((p) => {
      if (groupFilter !== 'all' && p.diseaseGroup !== groupFilter) return false;
      if (
        staffFilter === 'mine' &&
        p.assignedDoctor !== currentUser.fullName &&
        p.assignedNurse !== currentUser.fullName
      ) {
        return false;
      }
      if (adherenceFilter === 'low' && p.treatment.adherencePercent >= 85) {
        return false;
      }
      return true;
    });
  }, [patients, groupFilter, staffFilter, adherenceFilter, currentUser.fullName]);

  const activePatient =
    filteredList.find((p) => p.id === selectedId) ||
    patients.find((p) => p.id === selectedId) ||
    filteredList[0] ||
    null;

  const doctorOptions = useMemo(
    () => accounts.filter((a) => a.active && a.role === 'bac_si'),
    [accounts]
  );
  const nurseOptions = useMemo(
    () =>
      accounts.filter(
        (a) => a.active && (a.role === 'dieu_duong' || a.role === 'admin')
      ),
    [accounts]
  );

  // Editable form states synchronized with activePatient
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editBhyt, setEditBhyt] = useState('');
  const [editProvince, setEditProvince] = useState('Tỉnh Thanh Hóa');
  const [editCommune, setEditCommune] = useState('Phường Hạc Thành');
  const [editStreet, setEditStreet] = useState('');
  const [editAllergies, setEditAllergies] = useState('');
  const [editSmoking, setEditSmoking] = useState('');
  const [editDoctor, setEditDoctor] = useState('');
  const [editNurse, setEditNurse] = useState('');

  // Doctor clinical plan
  const [icd10, setIcd10] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [regimenName, setRegimenName] = useState('');
  const [phase, setPhase] = useState('');
  const [medsText, setMedsText] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [nextAppointmentDate, setNextAppointmentDate] = useState('');
  const [followReason, setFollowReason] = useState('');
  const [visitStatus, setVisitStatus] = useState<VisitStatus>('cho_kham_bs');

  // Nursing care & adherence
  const [adherence, setAdherence] = useState(100);
  const [sideEffects, setSideEffects] = useState<string[]>([]);
  const [checklist, setChecklist] = useState<
    { id: string; label: string; done: boolean }[]
  >([]);
  const [newCareTask, setNewCareTask] = useState('');

  // New Lab form
  const [labCategory, setLabCategory] = useState<LabCategory>('afb');
  const [labName, setLabName] = useState('Soi đờm trực tiếp AFB');
  const [labResult, setLabResult] = useState('');
  const [labDate, setLabDate] = useState(TODAY_ISO);
  const [labAbnormal, setLabAbnormal] = useState(false);
  const [labNote, setLabNote] = useState('');

  // New timeline log
  const [logText, setLogText] = useState('');
  const [logType, setLogType] = useState<VisitLogEntry['type']>('dieu_duong');

  useEffect(() => {
    if (!activePatient) return;
    setEditName(activePatient.fullName);
    setEditPhone(activePatient.phone);
    setEditBhyt(activePatient.bhytCode || '');
    setEditProvince(activePatient.addressDetail.province);
    setEditCommune(activePatient.addressDetail.commune);
    setEditStreet(activePatient.addressDetail.streetDetail);
    setEditAllergies(activePatient.allergies);
    setEditSmoking(activePatient.smokingHistory);
    setEditDoctor(activePatient.assignedDoctor);
    setEditNurse(activePatient.assignedNurse);

    setIcd10(activePatient.treatment.icd10);
    setDiagnosis(activePatient.treatment.diagnosis);
    setRegimenName(activePatient.treatment.regimenName);
    setPhase(activePatient.treatment.phase || '');
    setMedsText(activePatient.treatment.medications.join('\n'));
    setDoctorNotes(activePatient.treatment.doctorNotes);
    setNextAppointmentDate(activePatient.followUp.nextAppointmentDate);
    setFollowReason(activePatient.followUp.reason);
    setVisitStatus(activePatient.status);

    setAdherence(activePatient.treatment.adherencePercent);
    setSideEffects(activePatient.treatment.sideEffects || []);
    setChecklist(activePatient.treatment.nursingCareChecklist);
  }, [activePatient?.id, activePatient]);

  const provinceObj =
    VIETNAM_LOCATIONS.find((l) => l.name === editProvince) || VIETNAM_LOCATIONS[0];

  const handleSaveAdmin = () => {
    if (!activePatient) return;
    const fullAddress = formatTwoTierAddress(editStreet, editCommune, editProvince);
    onUpdatePatient({
      ...activePatient,
      fullName: editName.trim() || activePatient.fullName,
      phone: editPhone.trim(),
      bhytCode: editBhyt.trim() || undefined,
      addressDetail: {
        streetDetail: editStreet.trim(),
        commune: editCommune.trim(),
        province: editProvince,
      },
      address: fullAddress,
      allergies: editAllergies.trim(),
      smokingHistory: editSmoking.trim(),
      assignedDoctor: editDoctor,
      assignedNurse: editNurse,
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'dieu_duong',
          author: currentUser.fullName,
          summary: `Cập nhật thông tin hành chính / phân công phụ trách (BS: ${editDoctor}, ĐD: ${editNurse}).`,
        },
        ...activePatient.visitLogs,
      ],
    });
  };

  const handleSaveDoctorPlan = (markComplete?: boolean) => {
    if (!activePatient || !perms.canEditDoctorPlan) return;
    const nextStatus = markComplete ? 'hoan_thanh' : visitStatus;
    onUpdatePatient({
      ...activePatient,
      status: nextStatus,
      treatment: {
        ...activePatient.treatment,
        icd10: icd10.trim(),
        diagnosis: diagnosis.trim(),
        regimenName: regimenName.trim(),
        phase: phase.trim(),
        medications: medsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        doctorNotes: doctorNotes.trim(),
      },
      followUp: {
        ...activePatient.followUp,
        nextAppointmentDate,
        reason: followReason.trim(),
      },
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'kham_bs',
          author: currentUser.fullName,
          summary: `Cập nhật chẩn đoán [${icd10.trim()}] ${diagnosis.trim()} • Phác đồ: ${regimenName.trim()}.`,
        },
        ...activePatient.visitLogs,
      ],
    });
  };

  const handleSaveNursingPlan = () => {
    if (!activePatient || !perms.canEditNursingPlan) return;
    onUpdatePatient({
      ...activePatient,
      treatment: {
        ...activePatient.treatment,
        adherencePercent: adherence,
        sideEffects,
        nursingCareChecklist: checklist,
      },
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'dieu_duong',
          author: currentUser.fullName,
          summary: `Cập nhật chăm sóc Điều dưỡng: Tuân thủ thuốc ${adherence}%, hoàn thành ${
            checklist.filter((c) => c.done).length
          }/${checklist.length} mục GDSK.`,
        },
        ...activePatient.visitLogs,
      ],
    });
  };

  const handleAddLab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient || !perms.canAddLabs || !labResult.trim()) return;
    const newLab: PulmonaryLabResult = {
      id: `lab-${Date.now()}`,
      date: labDate,
      category: labCategory,
      testName: labName.trim() || LAB_CATEGORY_META[labCategory].label,
      result: labResult.trim(),
      abnormal: labAbnormal,
      note: labNote.trim() || undefined,
      orderedBy: currentUser.fullName,
    };
    onUpdatePatient({
      ...activePatient,
      labResults: [newLab, ...activePatient.labResults],
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: labDate,
          type: 'can_lam_sang',
          author: currentUser.fullName,
          summary: `Nhập kết quả CLS [${newLab.testName}]: ${newLab.result}.`,
        },
        ...activePatient.visitLogs,
      ],
    });
    setLabResult('');
    setLabNote('');
    setLabAbnormal(false);
  };

  const handleDeleteLab = (labId: string) => {
    if (!activePatient || !perms.canAddLabs) return;
    const removed = activePatient.labResults.find((l) => l.id === labId);
    onUpdatePatient({
      ...activePatient,
      labResults: activePatient.labResults.filter((l) => l.id !== labId),
      visitLogs: removed
        ? [
            {
              id: `log-${Date.now()}`,
              date: TODAY_ISO,
              type: 'can_lam_sang',
              author: currentUser.fullName,
              summary: `Xóa kết quả CLS nhập nhầm: ${removed.testName} (${removed.result}).`,
            },
            ...activePatient.visitLogs,
          ]
        : activePatient.visitLogs,
    });
  };

  const handleSaveScores = (scores: PulmonaryScores, summaryLog: string) => {
    if (!activePatient) return;
    onUpdatePatient({
      ...activePatient,
      treatment: {
        ...activePatient.treatment,
        pulmonaryScores: scores,
      },
      visitLogs: [
        {
          id: `log-${Date.now()}`,
          date: TODAY_ISO,
          type: 'dieu_duong',
          author: currentUser.fullName,
          summary: summaryLog,
        },
        ...activePatient.visitLogs,
      ],
    });
  };

  const handleAddTimelineLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient || !logText.trim()) return;
    const entry: VisitLogEntry = {
      id: `log-${Date.now()}`,
      date: TODAY_ISO,
      type: logType,
      author: currentUser.fullName,
      summary: logText.trim(),
    };
    onUpdatePatient({
      ...activePatient,
      visitLogs: [entry, ...activePatient.visitLogs],
    });
    setLogText('');
  };

  const toggleSideEffect = (item: string) => {
    if (item === 'Không có tác dụng phụ') {
      setSideEffects(['Không có tác dụng phụ']);
      return;
    }
    setSideEffects((prev) => {
      const cleaned = prev.filter((x) => x !== 'Không có tác dụng phụ');
      if (cleaned.includes(item)) {
        const next = cleaned.filter((x) => x !== item);
        return next.length ? next : ['Không có tác dụng phụ'];
      }
      return [...cleaned, item];
    });
  };

  const allVitalsChronological = useMemo(() => {
    if (!activePatient) return [];
    const list = [...activePatient.vitalHistory];
    if (activePatient.vitals) list.push(activePatient.vitals);
    return list;
  }, [activePatient]);

  const activeAlerts = evaluateVitalAlerts(activePatient?.vitals);
  const activeBmi = activePatient?.vitals
    ? calculateBMI(activePatient.vitals.weight, activePatient.vitals.height)
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Filter Toolbar */}
      <div className="card" style={{ padding: '14px 16px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div className="filter-bar">
            {(
              [
                { id: 'all', label: `Tất cả hồ sơ (${patients.length})` },
                {
                  id: 'lao',
                  label: `Lao phổi (${patients.filter((p) => p.diseaseGroup === 'lao').length})`,
                },
                {
                  id: 'copd',
                  label: `COPD (${patients.filter((p) => p.diseaseGroup === 'copd').length})`,
                },
                {
                  id: 'hen',
                  label: `Hen phế quản (${patients.filter((p) => p.diseaseGroup === 'hen').length})`,
                },
                {
                  id: 'ho_hap_khac',
                  label: `Hô hấp khác (${patients.filter((p) => p.diseaseGroup === 'ho_hap_khac').length})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-chip ${groupFilter === f.id ? 'active' : ''}`}
                onClick={() => setGroupFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`filter-chip ${staffFilter === 'mine' ? 'active' : ''}`}
              onClick={() => setStaffFilter(staffFilter === 'mine' ? 'all' : 'mine')}
            >
              Hồ sơ tôi phụ trách
            </button>
            <button
              type="button"
              className={`filter-chip ${adherenceFilter === 'low' ? 'active' : ''}`}
              onClick={() =>
                setAdherenceFilter(adherenceFilter === 'low' ? 'all' : 'low')
              }
            >
              Tuân thủ &lt; 85%
            </button>
            {perms.canDeleteAndRestoreRecords && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowTrashModal(true)}
                title="Chỉ Quản trị viên (Admin) được xem và khôi phục hồ sơ đã xóa"
              >
                <RotateCcw size={14} /> Khôi phục hồ sơ ({deletedPatients.length})
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onNavigateReception}
            >
              <Plus size={14} /> Tạo hồ sơ mới
            </button>
          </div>
        </div>
      </div>

      {/* Master-Detail EMR Workspace */}
      <div className="emr-layout">
        {/* Left: Compact Outpatient Registry List */}
        <div className="card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 10 }}>
            Danh sách Hồ sơ ({filteredList.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '72vh', overflowY: 'auto' }}>
            {filteredList.map((p) => {
              const isSelected = activePatient?.id === p.id;
              const adh = p.treatment.adherencePercent;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`patient-queue-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedId(p.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="tabular" style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary-dark)' }}>
                      {p.id} • {p.queueNumber}
                    </span>
                    <span className={`badge ${DISEASE_GROUP_META[p.diseaseGroup].colorClass}`}>
                      {DISEASE_GROUP_META[p.diseaseGroup].shortLabel}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{p.fullName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {calculateAge(p.dob)}t ({p.gender}) • {p.addressDetail.commune}, {p.addressDetail.province}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>{p.treatment.icd10}</strong> — {p.treatment.diagnosis}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                    <span style={{ fontSize: 11.5, color: adh < 80 ? 'var(--danger-text)' : 'var(--primary-dark)', fontWeight: 700 }}>
                      Tuân thủ: {adh}%
                    </span>
                    {p.followUp.status === 'qua_hen' ? (
                      <span className="badge badge-tb">Quá hẹn</span>
                    ) : (
                      <span className={`badge ${VISIT_STATUS_META[p.status].badgeClass}`}>
                        {VISIT_STATUS_META[p.status].label}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
            {filteredList.length === 0 && (
              <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                Không có hồ sơ nào phù hợp bộ lọc.
              </div>
            )}
          </div>
        </div>

        {/* Right: Deep Outpatient EMR Chart */}
        {activePatient ? (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* EMR Patient Banner */}
            <div
              style={{
                padding: '16px 20px',
                background: 'var(--bg-sidebar)',
                borderBottom: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="queue-chip tabular">{activePatient.id}</span>
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>{activePatient.fullName}</h3>
                  <span className={`badge ${DISEASE_GROUP_META[activePatient.diseaseGroup].colorClass}`}>
                    {DISEASE_GROUP_META[activePatient.diseaseGroup].label}
                  </span>
                  {activePatient.screening.isolationRequired && (
                    <span className="badge badge-tb">Phân luồng kiểm soát Lao</span>
                  )}
                </div>

                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6 }}>
                  {calculateAge(activePatient.dob)} tuổi ({activePatient.gender}) • SĐT:{' '}
                  <strong>{activePatient.phone}</strong> •{' '}
                  {activePatient.paymentType === 'BHYT'
                    ? `BHYT: ${activePatient.bhytCode || 'Chưa nhập'}`
                    : 'Viện phí'}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                  <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {activePatient.address}
                </div>
                <div style={{ fontSize: 12, color: 'var(--primary-dark)', marginTop: 4, fontWeight: 600 }}>
                  Bác sĩ phụ trách: {activePatient.assignedDoctor} • Điều dưỡng phụ trách:{' '}
                  {activePatient.assignedNurse}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => onSelectForVitals(activePatient.id)}
                >
                  <Activity size={14} /> Đo sinh hiệu
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    exportPatientsToExcelCsv(
                      [activePatient],
                      `HoSo_${activePatient.id}_${TODAY_ISO}.csv`
                    )
                  }
                >
                  <Download size={14} /> Xuất hồ sơ
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onPrintPatient(activePatient)}
                >
                  <Printer size={14} /> Biểu mẫu & In phiếu (5 mẫu)
                </button>
                {perms.canDeleteAndRestoreRecords && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    title="Chuyển hồ sơ vào Thùng rác (Chỉ Admin)"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Chuyển hồ sơ ${activePatient.id} — ${activePatient.fullName} vào mục Đã xóa? (Chỉ Admin mới có thể khôi phục lại)`
                        )
                      ) {
                        onDeletePatient(activePatient.id);
                      }
                    }}
                  >
                    <Trash2 size={14} /> Xóa hồ sơ
                  </button>
                )}
              </div>
            </div>

            {/* Quick Clinical Vitals Strip */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
                gap: 1,
                background: 'var(--border-light)',
                borderBottom: '1px solid var(--border-light)',
              }}
            >
              {[
                {
                  label: 'SpO₂',
                  value: activePatient.vitals ? `${activePatient.vitals.spo2}%` : '—',
                  danger: (activePatient.vitals?.spo2 ?? 99) < 94,
                },
                {
                  label: 'Huyết áp',
                  value: activePatient.vitals
                    ? `${activePatient.vitals.bpSys}/${activePatient.vitals.bpDia}`
                    : '—',
                  danger: (activePatient.vitals?.bpSys ?? 120) >= 140,
                },
                {
                  label: 'Mạch / Nhịp thở',
                  value: activePatient.vitals
                    ? `${activePatient.vitals.pulse} / ${activePatient.vitals.respRate}`
                    : '—',
                  danger: false,
                },
                {
                  label: 'Cân nặng / BMI',
                  value: activePatient.vitals
                    ? `${activePatient.vitals.weight}kg (${activeBmi?.value})`
                    : '—',
                  danger: activeBmi?.level === 'low',
                },
                {
                  label: 'Khó thở mMRC',
                  value: activePatient.vitals ? `Độ ${activePatient.vitals.mmrcScore}` : '—',
                  danger: (activePatient.vitals?.mmrcScore ?? 0) >= 3,
                },
                {
                  label: 'Tuân thủ thuốc',
                  value: `${activePatient.treatment.adherencePercent}%`,
                  danger: activePatient.treatment.adherencePercent < 80,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: stat.danger ? 'var(--danger-bg)' : '#ffffff',
                    padding: '9px 12px',
                  }}
                >
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                    {stat.label}
                  </div>
                  <div
                    className="tabular"
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: stat.danger ? 'var(--danger-text)' : 'var(--primary-dark)',
                    }}
                  >
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* 6 Specialized EMR Tabs */}
            <div
              style={{
                display: 'flex',
                gap: 6,
                padding: '10px 16px',
                borderBottom: '1px solid var(--border-light)',
                background: 'var(--bg-surface-soft)',
                flexWrap: 'wrap',
              }}
            >
              {(
                [
                  { id: 'doctor', label: 'Chẩn đoán & Phác đồ', icon: <Stethoscope size={13} /> },
                  { id: 'nursing', label: 'Chăm sóc ĐD & Tuân thủ', icon: <ClipboardList size={13} /> },
                  {
                    id: 'scores',
                    label: 'Đánh giá Phổi (DOTS/CAT/ACT)',
                    icon: <ClipboardCheck size={13} />,
                  },
                  {
                    id: 'labs',
                    label: `Cận lâm sàng Phổi (${activePatient.labResults.length})`,
                    icon: <FlaskConical size={13} />,
                  },
                  { id: 'vitals', label: 'Diễn biến Sinh hiệu', icon: <Activity size={13} /> },
                  { id: 'admin', label: 'Hành chính & Phân công', icon: <User size={13} /> },
                  {
                    id: 'timeline',
                    label: `Lịch sử Khám (${activePatient.visitLogs.length})`,
                    icon: <Clock size={13} />,
                  },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-chip ${emrTab === t.id ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  onClick={() => setEmrTab(t.id)}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* EMR Tab Body */}
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {activeAlerts.length > 0 && (
                <div className="alert-banner critical" style={{ flexDirection: 'column', gap: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                    <AlertTriangle size={15} /> Cảnh báo sinh hiệu hiện tại:
                  </div>
                  {activeAlerts.map((a, i) => (
                    <div key={i} style={{ fontSize: 12.5 }}>
                      • {a.message}
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 1: DOCTOR PLAN */}
              {emrTab === 'doctor' && (
                <>
                  {!perms.canEditDoctorPlan && (
                    <div className="alert-banner warning" style={{ fontSize: 12.5 }}>
                      <Shield size={15} />
                      <span>
                        Chế độ chỉ đọc: Chỉ tài khoản <strong>Bác sĩ</strong> hoặc{' '}
                        <strong>Quản trị</strong> mới được chỉnh sửa chẩn đoán ICD-10 và đơn thuốc.
                      </span>
                    </div>
                  )}

                  <div className="form-grid">
                    <div className="form-field">
                      <label>Chọn nhanh Mã ICD-10 chuyên khoa Phổi</label>
                      <select
                        disabled={!perms.canEditDoctorPlan}
                        value={
                          COMMON_PULMONARY_ICD10.some((c) => c.code === icd10)
                            ? icd10
                            : ''
                        }
                        onChange={(e) => {
                          const found = COMMON_PULMONARY_ICD10.find(
                            (c) => c.code === e.target.value
                          );
                          if (found) {
                            setIcd10(found.code);
                            setDiagnosis(found.name);
                          }
                        }}
                      >
                        <option value="">-- Chọn mã ICD-10 phổ biến --</option>
                        {COMMON_PULMONARY_ICD10.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} — {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Trạng thái lượt khám hiện tại</label>
                      <select
                        disabled={!perms.canEditDoctorPlan}
                        value={visitStatus}
                        onChange={(e) => setVisitStatus(e.target.value as VisitStatus)}
                      >
                        <option value="cho_sinh_hieu">Chờ đo sinh hiệu</option>
                        <option value="cho_kham_bs">Chờ khám Bác sĩ</option>
                        <option value="dang_kham">Đang khám</option>
                        <option value="hoan_thanh">Hoàn thành</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Mã ICD-10</label>
                      <input
                        disabled={!perms.canEditDoctorPlan}
                        value={icd10}
                        onChange={(e) => setIcd10(e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label>Giai đoạn điều trị</label>
                      <input
                        disabled={!perms.canEditDoctorPlan}
                        value={phase}
                        onChange={(e) => setPhase(e.target.value)}
                      />
                    </div>

                    <div className="form-field full">
                      <label>Chẩn đoán xác định</label>
                      <input
                        disabled={!perms.canEditDoctorPlan}
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                      />
                    </div>

                    <div className="form-field full">
                      <label>Phác đồ điều trị ngoại trú</label>
                      <input
                        disabled={!perms.canEditDoctorPlan}
                        value={regimenName}
                        onChange={(e) => setRegimenName(e.target.value)}
                      />
                    </div>

                    <div className="form-field full">
                      <label>Đơn thuốc ngoại trú (mỗi dòng 1 thuốc, liều & cách dùng)</label>
                      <textarea
                        rows={4}
                        disabled={!perms.canEditDoctorPlan}
                        value={medsText}
                        onChange={(e) => setMedsText(e.target.value)}
                      />
                    </div>

                    <div className="form-field full">
                      <label>Nhận xét lâm sàng & Dặn dò Bác sĩ</label>
                      <textarea
                        rows={2}
                        disabled={!perms.canEditDoctorPlan}
                        value={doctorNotes}
                        onChange={(e) => setDoctorNotes(e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label>Ngày hẹn tái khám / Lĩnh thuốc kế tiếp</label>
                      <input
                        type="date"
                        disabled={!perms.canEditDoctorPlan}
                        value={nextAppointmentDate}
                        onChange={(e) => setNextAppointmentDate(e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label>Nội dung hẹn tái khám</label>
                      <input
                        disabled={!perms.canEditDoctorPlan}
                        value={followReason}
                        onChange={(e) => setFollowReason(e.target.value)}
                      />
                    </div>
                  </div>

                  {perms.canEditDoctorPlan && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                      <button
                        type="button"
                        className="btn btn-soft"
                        onClick={() => handleSaveDoctorPlan(false)}
                      >
                        Lưu cập nhật bệnh án
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleSaveDoctorPlan(true)}
                      >
                        <CheckCircle2 size={15} /> Lưu & Hoàn thành khám
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* TAB 2: NURSING CARE & ADHERENCE */}
              {emrTab === 'nursing' && (
                <>
                  {!perms.canEditNursingPlan && (
                    <div className="alert-banner warning" style={{ fontSize: 12.5 }}>
                      <Shield size={15} />
                      <span>
                        Chế độ chỉ đọc: Vai trò <strong>{perms.label}</strong> không có quyền sửa
                        kế hoạch chăm sóc Điều dưỡng.
                      </span>
                    </div>
                  )}

                  <div
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      background: 'var(--bg-surface-soft)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>Đánh giá tỷ lệ tuân thủ uống/xịt thuốc ngoại trú</strong>
                      <strong
                        className="tabular"
                        style={{
                          color: adherence < 80 ? 'var(--danger-text)' : 'var(--primary-dark)',
                        }}
                      >
                        {adherence}%
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={2}
                      disabled={!perms.canEditNursingPlan}
                      value={adherence}
                      onChange={(e) => setAdherence(Number(e.target.value))}
                      style={{ width: '100%', accentColor: 'var(--primary)' }}
                    />
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                      Kỳ lĩnh thuốc tiếp theo: <strong>{formatDateVN(nextAppointmentDate)}</strong> • Điều dưỡng phụ trách:{' '}
                      <strong>{activePatient.assignedNurse}</strong>
                    </div>
                  </div>

                  {/* Side Effects Monitoring */}
                  <div>
                    <strong style={{ display: 'block', marginBottom: 8, fontSize: 13.5 }}>
                      Theo dõi tác dụng phụ thuốc (Chống Lao / Giãn phế quản / ICS)
                    </strong>
                    <div className="checkbox-grid">
                      {COMMON_SIDE_EFFECTS.map((effect) => {
                        const checked = sideEffects.includes(effect);
                        const isDanger =
                          checked && effect !== 'Không có tác dụng phụ';
                        return (
                          <label
                            key={effect}
                            className={`checkbox-card ${isDanger ? 'checked' : ''}`}
                          >
                            <input
                              type="checkbox"
                              disabled={!perms.canEditNursingPlan}
                              checked={checked}
                              onChange={() => toggleSideEffect(effect)}
                            />
                            <span>{effect}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Nursing Education Checklist */}
                  <div>
                    <strong style={{ display: 'block', marginBottom: 8, fontSize: 13.5 }}>
                      Bảng kiểm Chăm sóc & Giáo dục sức khỏe Điều dưỡng
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {checklist.map((item) => (
                        <label
                          key={item.id}
                          className="checkbox-card"
                          style={{
                            background: item.done
                              ? 'var(--success-bg)'
                              : 'var(--bg-surface-soft)',
                            borderColor: item.done
                              ? 'var(--success-border)'
                              : 'var(--border-light)',
                          }}
                        >
                          <input
                            type="checkbox"
                            disabled={!perms.canEditNursingPlan}
                            checked={item.done}
                            onChange={() =>
                              setChecklist((prev) =>
                                prev.map((c) =>
                                  c.id === item.id ? { ...c, done: !c.done } : c
                                )
                              )
                            }
                          />
                          <span style={{ textDecoration: item.done ? 'line-through' : 'none' }}>
                            {item.label}
                          </span>
                        </label>
                      ))}
                    </div>

                    {perms.canEditNursingPlan && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <input
                          style={{
                            flex: 1,
                            padding: '8px 11px',
                            border: '1px solid var(--border-strong)',
                            borderRadius: 6,
                          }}
                          placeholder="Thêm nội dung chăm sóc/GDSK mới (VD: Kiểm tra buồng đệm xịt định liều)..."
                          value={newCareTask}
                          onChange={(e) => setNewCareTask(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-soft"
                          onClick={() => {
                            if (!newCareTask.trim()) return;
                            setChecklist((prev) => [
                              ...prev,
                              { id: `nc-${Date.now()}`, label: newCareTask.trim(), done: false },
                            ]);
                            setNewCareTask('');
                          }}
                        >
                          + Thêm mục
                        </button>
                      </div>
                    )}
                  </div>

                  {perms.canEditNursingPlan && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleSaveNursingPlan}
                      >
                        <CheckCircle2 size={15} /> Lưu Kế hoạch Điều dưỡng
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* TAB 2B: PULMONARY SCORES (DOTS / CAT / ACT) */}
              {emrTab === 'scores' && (
                <PulmonaryAssessmentPanel
                  patient={activePatient}
                  canEdit={perms.canEditNursingPlan || perms.canEditDoctorPlan}
                  onSaveScores={handleSaveScores}
                />
              )}

              {/* TAB 3: PULMONARY LABS */}
              {emrTab === 'labs' && (
                <>
                  <div className="table-wrap">
                    <table className="flat-table">
                      <thead>
                        <tr>
                          <th>Ngày XN</th>
                          <th>Phân loại</th>
                          <th>Tên xét nghiệm / Cận lâm sàng</th>
                          <th>Kết quả</th>
                          <th>Người nhập</th>
                          {perms.canAddLabs && <th>Xóa</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {activePatient.labResults.map((lab) => (
                          <tr key={lab.id}>
                            <td className="tabular" style={{ whiteSpace: 'nowrap' }}>
                              {formatDateVN(lab.date)}
                            </td>
                            <td>
                              <span className={`badge ${LAB_CATEGORY_META[lab.category].badgeClass}`}>
                                {LAB_CATEGORY_META[lab.category].label}
                              </span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{lab.testName}</td>
                            <td>
                              <div
                                style={{
                                  fontWeight: lab.abnormal ? 700 : 500,
                                  color: lab.abnormal
                                    ? 'var(--danger-text)'
                                    : 'var(--text-main)',
                                }}
                              >
                                {lab.result}
                              </div>
                              {lab.note && (
                                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                  Ghi chú: {lab.note}
                                </div>
                              )}
                            </td>
                            <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              {lab.orderedBy || '—'}
                            </td>
                            {perms.canAddLabs && (
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  title="Xóa kết quả nhập nhầm"
                                  onClick={() => handleDeleteLab(lab.id)}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                        {activePatient.labResults.length === 0 && (
                          <tr>
                            <td colSpan={perms.canAddLabs ? 6 : 5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 18 }}>
                              Chưa có kết quả cận lâm sàng chuyên khoa Phổi nào được lưu.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {perms.canAddLabs && (
                    <form
                      onSubmit={handleAddLab}
                      style={{
                        padding: 14,
                        borderRadius: 10,
                        background: 'var(--bg-surface-soft)',
                        border: '1px solid var(--border-strong)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <strong style={{ fontSize: 13.5 }}>
                        + Thêm kết quả Cận lâm sàng (Đờm AFB, GeneXpert, X-quang, Hô hấp ký, Men gan)
                      </strong>
                      <div className="form-grid-3">
                        <div className="form-field">
                          <label>Nhóm xét nghiệm</label>
                          <select
                            value={labCategory}
                            onChange={(e) => {
                              const cat = e.target.value as LabCategory;
                              setLabCategory(cat);
                              setLabName(LAB_CATEGORY_META[cat].label);
                            }}
                          >
                            <option value="afb">Soi đờm trực tiếp AFB</option>
                            <option value="genexpert">GeneXpert MTB/RIF</option>
                            <option value="xray">X-quang ngực thẳng</option>
                            <option value="spirometry">Hô hấp ký (FEV1 / FVC)</option>
                            <option value="liver_blood">Men gan (AST/ALT) & Công thức máu</option>
                          </select>
                        </div>
                        <div className="form-field">
                          <label>Tên chi tiết</label>
                          <input
                            value={labName}
                            onChange={(e) => setLabName(e.target.value)}
                          />
                        </div>
                        <div className="form-field">
                          <label>Ngày có kết quả</label>
                          <input
                            type="date"
                            value={labDate}
                            onChange={(e) => setLabDate(e.target.value)}
                          />
                        </div>
                        <div className="form-field full">
                          <label>Kết quả xét nghiệm *</label>
                          <input
                            required
                            placeholder="VD: AFB Âm tính 2 mẫu hoặc FEV1 = 72%, FEV1/FVC = 64%..."
                            value={labResult}
                            onChange={(e) => setLabResult(e.target.value)}
                          />
                        </div>
                        <div className="form-field" style={{ gridColumn: '1 / 3' }}>
                          <label>Ghi chú thêm (nếu có)</label>
                          <input
                            placeholder="VD: Đủ điều kiện chuyển giai đoạn duy trì"
                            value={labNote}
                            onChange={(e) => setLabNote(e.target.value)}
                          />
                        </div>
                        <div className="form-field" style={{ justifyContent: 'flex-end' }}>
                          <label className={`checkbox-card ${labAbnormal ? 'checked' : ''}`}>
                            <input
                              type="checkbox"
                              checked={labAbnormal}
                              onChange={(e) => setLabAbnormal(e.target.checked)}
                            />
                            <span>Kết quả bất thường</span>
                          </label>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" className="btn btn-primary btn-sm">
                          <Plus size={14} /> Lưu kết quả vào bệnh án
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}

              {/* TAB 4: VITALS TREND & HISTORY */}
              {emrTab === 'vitals' && (
                <>
                  <VitalTrendChart records={allVitalsChronological} />

                  <div className="table-wrap">
                    <table className="flat-table">
                      <thead>
                        <tr>
                          <th>Thời gian đo</th>
                          <th>SpO₂</th>
                          <th>Mạch</th>
                          <th>Huyết áp</th>
                          <th>Nhịp thở</th>
                          <th>Nhiệt độ</th>
                          <th>Cân nặng</th>
                          <th>mMRC</th>
                          <th>Người đo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...allVitalsChronological].reverse().map((v, idx) => (
                          <tr key={idx} className="tabular">
                            <td>{v.recordedAt}</td>
                            <td
                              style={{
                                fontWeight: 700,
                                color: v.spo2 < 94 ? 'var(--danger-text)' : 'var(--primary-dark)',
                              }}
                            >
                              {v.spo2}%
                            </td>
                            <td>{v.pulse} l/p</td>
                            <td>
                              {v.bpSys}/{v.bpDia}
                            </td>
                            <td>{v.respRate} l/p</td>
                            <td>{v.temperature}°C</td>
                            <td>{v.weight} kg</td>
                            <td title={MMRC_LABELS[v.mmrcScore]}>Độ {v.mmrcScore}</td>
                            <td style={{ fontSize: 12 }}>{v.recordedBy}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* TAB 5: ADMIN & STAFF ASSIGNMENT */}
              {emrTab === 'admin' && (
                <>
                  <div className="form-grid">
                    <div className="form-field">
                      <label>Họ và tên người bệnh</label>
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Số điện thoại</label>
                      <input
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Mã thẻ BHYT</label>
                      <input
                        value={editBhyt}
                        onChange={(e) => setEditBhyt(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Tiền sử dị ứng</label>
                      <input
                        value={editAllergies}
                        onChange={(e) => setEditAllergies(e.target.value)}
                      />
                    </div>

                    {/* 2-Tier Vietnam Address */}
                    <div className="form-field">
                      <label>Tỉnh / Thành phố (Địa chỉ 2 cấp)</label>
                      <select
                        value={editProvince}
                        onChange={(e) => {
                          const prov = e.target.value;
                          setEditProvince(prov);
                          const found = VIETNAM_LOCATIONS.find((l) => l.name === prov);
                          setEditCommune(found?.communes[0] || '');
                        }}
                      >
                        {VIETNAM_LOCATIONS.map((l) => (
                          <option key={l.code} value={l.name}>
                            {l.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Xã / Phường</label>
                      <select
                        value={
                          provinceObj.communes.includes(editCommune)
                            ? editCommune
                            : '__keep__'
                        }
                        onChange={(e) => {
                          if (e.target.value !== '__keep__') {
                            setEditCommune(e.target.value);
                          }
                        }}
                      >
                        {!provinceObj.communes.includes(editCommune) && (
                          <option value="__keep__">{editCommune}</option>
                        )}
                        {provinceObj.communes.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Số nhà / Thôn / Khu phố</label>
                      <input
                        value={editStreet}
                        onChange={(e) => setEditStreet(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Tiền sử hút thuốc</label>
                      <input
                        value={editSmoking}
                        onChange={(e) => setEditSmoking(e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label>Bác sĩ phụ trách hồ sơ</label>
                      <select
                        value={editDoctor}
                        onChange={(e) => setEditDoctor(e.target.value)}
                      >
                        {!doctorOptions.some((d) => d.fullName === editDoctor) && (
                          <option value={editDoctor}>{editDoctor}</option>
                        )}
                        {doctorOptions.map((d) => (
                          <option key={d.id} value={d.fullName}>
                            {d.fullName} — {d.department}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Điều dưỡng phụ trách hồ sơ</label>
                      <select
                        value={editNurse}
                        onChange={(e) => setEditNurse(e.target.value)}
                      >
                        {!nurseOptions.some((n) => n.fullName === editNurse) && (
                          <option value={editNurse}>{editNurse}</option>
                        )}
                        {nurseOptions.map((n) => (
                          <option key={n.id} value={n.fullName}>
                            {n.fullName} — {n.department}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSaveAdmin}
                    >
                      <CheckCircle2 size={15} /> Lưu Hành chính & Phân công
                    </button>
                  </div>
                </>
              )}

              {/* TAB 6: VISIT TIMELINE */}
              {emrTab === 'timeline' && (
                <>
                  <form
                    onSubmit={handleAddTimelineLog}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '170px 1fr auto',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <select
                      style={{
                        padding: '8px 10px',
                        borderRadius: 6,
                        border: '1px solid var(--border-strong)',
                      }}
                      value={logType}
                      onChange={(e) =>
                        setLogType(e.target.value as VisitLogEntry['type'])
                      }
                    >
                      <option value="dieu_duong">Ghi chú Điều dưỡng</option>
                      <option value="kham_bs">Diễn biến khám BS</option>
                      <option value="nhac_hen">Liên hệ / Nhắc hẹn</option>
                    </select>
                    <input
                      style={{
                        padding: '8px 11px',
                        borderRadius: 6,
                        border: '1px solid var(--border-strong)',
                      }}
                      placeholder={`Ghi nhận diễn biến mới (tự ký tên: ${currentUser.fullName})...`}
                      value={logText}
                      onChange={(e) => setLogText(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary btn-sm">
                      + Ghi nhật ký
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {activePatient.visitLogs.map((log) => (
                      <div
                        key={log.id}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 8,
                          borderLeft: '3px solid var(--primary)',
                          borderTop: '1px solid var(--border-light)',
                          borderRight: '1px solid var(--border-light)',
                          borderBottom: '1px solid var(--border-light)',
                          background: 'var(--bg-surface-soft)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                          <strong style={{ color: 'var(--primary-dark)' }}>{log.author}</strong>
                          <span className="tabular" style={{ color: 'var(--text-muted)' }}>
                            {formatDateVN(log.date)}
                          </span>
                        </div>
                        <div style={{ fontSize: 13 }}>{log.summary}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
            <FileText size={28} style={{ marginBottom: 8 }} />
            <div>Chọn một hồ sơ người bệnh ngoại trú bên trái để xem chi tiết bệnh án.</div>
          </div>
        )}
      </div>

      {/* Admin-only Recycle Bin / Restore Records Modal */}
      {showTrashModal && perms.canDeleteAndRestoreRecords && (
        <div
          className="modal-backdrop no-print"
          onClick={() => setShowTrashModal(false)}
        >
          <div
            className="modal-panel"
            style={{ width: 'min(760px, 100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RotateCcw size={18} color="var(--primary-dark)" />
                <div>
                  <h3 style={{ fontSize: 15.5, fontWeight: 700 }}>
                    Thùng rác & Khôi phục Hồ sơ Ngoại trú (Chỉ Admin)
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Các hồ sơ đã xóa được lưu tạm tại đây — chỉ tài khoản Quản trị (Admin) mới có quyền khôi phục hoặc xóa vĩnh viễn
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowTrashModal(false)}
              >
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              {deletedPatients.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: 28,
                    color: 'var(--text-muted)',
                    fontSize: 13.5,
                  }}
                >
                  Hiện không có hồ sơ bệnh án nào trong thùng rác.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {deletedPatients.map((dp) => (
                    <div
                      key={dp.id}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        border: '1px solid var(--border-light)',
                        background: 'var(--bg-surface-soft)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <strong className="tabular">{dp.id}</strong>
                          <strong>{dp.fullName}</strong>
                          <span className={`badge ${DISEASE_GROUP_META[dp.diseaseGroup].colorClass}`}>
                            {DISEASE_GROUP_META[dp.diseaseGroup].shortLabel}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                          {dp.treatment.icd10} — {dp.treatment.diagnosis}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--danger-text)', marginTop: 2 }}>
                          Đã xóa lúc {dp.deletedAt || '—'} bởi {dp.deletedBy || 'Admin'}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onRestorePatient(dp.id)}
                        >
                          <RotateCcw size={13} /> Khôi phục hồ sơ
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Xóa VĨNH VIỄN hồ sơ ${dp.id} — ${dp.fullName}? Sau bước này sẽ không thể khôi phục được nữa.`
                              )
                            ) {
                              onPermanentDeletePatient(dp.id);
                            }
                          }}
                        >
                          <Trash2 size={13} /> Xóa vĩnh viễn
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowTrashModal(false)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
