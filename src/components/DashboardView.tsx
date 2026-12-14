import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ShieldAlert,
  Stethoscope,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  ActiveTab,
  DiseaseGroup,
  OutpatientRecord,
  StaffAccount,
} from '../types/patient';
import {
  DISEASE_GROUP_META,
  ROLE_PERMISSIONS,
  TODAY_ISO,
  VISIT_STATUS_META,
  calculateAge,
  daysDiffFromToday,
  evaluateVitalAlerts,
  formatDateVN,
} from '../utils/medical';

interface DashboardViewProps {
  patients: OutpatientRecord[];
  currentUser: StaffAccount;
  onNavigate: (tab: ActiveTab) => void;
  onOpenPatientRecord: (patientId: string) => void;
  onSelectForVitals: (patientId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  patients,
  currentUser,
  onNavigate,
  onOpenPatientRecord,
  onSelectForVitals,
}) => {
  const todayVisits = patients.filter((p) => p.visitDate === TODAY_ISO);
  const waitingVitals = todayVisits.filter((p) => p.status === 'cho_sinh_hieu');
  const waitingDoctor = todayVisits.filter(
    (p) => p.status === 'cho_kham_bs' || p.status === 'dang_kham'
  );
  const overdueList = patients.filter((p) => p.followUp.status === 'qua_hen');
  const vitalAlertPatients = todayVisits.filter(
    (p) => evaluateVitalAlerts(p.vitals).length > 0
  );

  const diseaseCounts: { key: DiseaseGroup; count: number }[] = (
    ['lao', 'copd', 'hen', 'ho_hap_khac'] as DiseaseGroup[]
  ).map((key) => ({
    key,
    count: patients.filter((p) => p.diseaseGroup === key).length,
  }));

  const maxDiseaseCount = Math.max(...diseaseCounts.map((d) => d.count), 1);
  const roleInfo = ROLE_PERMISSIONS[currentUser.role];

  return (
    <>
      {/* Role Context Action Strip */}
      <div
        className="alert-banner info"
        style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ClipboardCheck size={18} />
          <div>
            <strong>
              Xin chào {currentUser.fullName} — {roleInfo.label}
            </strong>
            <div style={{ fontSize: 12, opacity: 0.9 }}>{roleInfo.description}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('records')}
          >
            <FileText size={14} /> Mở Hồ sơ Ngoại trú ({patients.length})
          </button>
          {roleInfo.canRegisterPatient && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('reception')}
            >
              <UserPlus size={14} /> Tiếp đón mới
            </button>
          )}
          {roleInfo.canEditVitals && waitingVitals.length > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('vitals')}
            >
              <Activity size={14} /> Đo sinh hiệu ({waitingVitals.length})
            </button>
          )}
          {roleInfo.canManageAccounts && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('accounts')}
            >
              <UserCog size={14} /> Nhân sự & Tài khoản
            </button>
          )}
          {currentUser.role === 'bac_si' && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('records')}
            >
              <Stethoscope size={14} /> Chờ khám BS ({waitingDoctor.length})
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card highlight">
          <div className="kpi-top">
            <span>Lượt khám hôm nay</span>
            <div className="kpi-icon">
              <Users size={18} />
            </div>
          </div>
          <div className="kpi-value tabular">{todayVisits.length}</div>
          <div className="kpi-meta">
            Tổng hồ sơ quản lý ngoại trú:{' '}
            <strong className="tabular">{patients.length}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Chờ đo sinh hiệu</span>
            <div className="kpi-icon">
              <Activity size={18} />
            </div>
          </div>
          <div className="kpi-value tabular">{waitingVitals.length}</div>
          <div className="kpi-meta">
            Chờ / Đang khám BS: <strong className="tabular">{waitingDoctor.length}</strong> ca
          </div>
        </div>

        <div className={`kpi-card ${vitalAlertPatients.length > 0 ? 'alert-card' : ''}`}>
          <div className="kpi-top">
            <span>Cảnh báo sinh hiệu (SpO₂/HA)</span>
            <div className="kpi-icon">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="kpi-value tabular">{vitalAlertPatients.length}</div>
          <div className="kpi-meta">Cần ưu tiên xử trí hoặc theo dõi sát hô hấp</div>
        </div>

        <div className={`kpi-card ${overdueList.length > 0 ? 'alert-card' : ''}`}>
          <div className="kpi-top">
            <span>Quá hẹn / Nguy cơ bỏ trị</span>
            <div className="kpi-icon">
              <CalendarClock size={18} />
            </div>
          </div>
          <div className="kpi-value tabular">{overdueList.length}</div>
          <div className="kpi-meta">
            Trong đó Lao phổi:{' '}
            <strong className="tabular">
              {overdueList.filter((p) => p.diseaseGroup === 'lao').length}
            </strong>{' '}
            ca ưu tiên gọi ngay
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid-main-side">
        {/* Left: Today's Active Queue */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Hàng đợi khám ngoại trú hôm nay</div>
              <div className="card-subtitle">
                Cập nhật theo thời gian thực giữa quầy Tiếp đón, bàn Sinh hiệu và Phòng khám
              </div>
            </div>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => onNavigate('reception')}
            >
              + Thêm lượt khám
            </button>
          </div>

          <div className="table-wrap">
            <table className="flat-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Người bệnh</th>
                  <th>Nhóm bệnh / Luồng</th>
                  <th>SpO₂</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {todayVisits.map((p) => {
                  const alerts = evaluateVitalAlerts(p.vitals);
                  const hasCritical = alerts.some((a) => a.severity === 'critical');
                  return (
                    <tr key={p.id}>
                      <td>
                        <span className="queue-chip tabular">{p.queueNumber}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.fullName}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {p.id} • {calculateAge(p.dob)} tuổi ({p.gender}) •{' '}
                          {p.addressDetail.commune}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${DISEASE_GROUP_META[p.diseaseGroup].colorClass}`}>
                          {DISEASE_GROUP_META[p.diseaseGroup].shortLabel}
                        </span>
                        {p.screening.isolationRequired && (
                          <div
                            style={{
                              fontSize: 11.5,
                              color: 'var(--danger-text)',
                              marginTop: 3,
                              fontWeight: 600,
                            }}
                          >
                            • Phân luồng riêng / Khẩu trang
                          </div>
                        )}
                      </td>
                      <td className="tabular">
                        {p.vitals ? (
                          <span
                            style={{
                              fontWeight: 700,
                              color:
                                p.vitals.spo2 < 94
                                  ? 'var(--danger-text)'
                                  : 'var(--primary-dark)',
                            }}
                          >
                            {p.vitals.spo2}%
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Chưa đo</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${VISIT_STATUS_META[p.status].badgeClass}`}>
                          {VISIT_STATUS_META[p.status].label}
                        </span>
                        {hasCritical && (
                          <div
                            style={{
                              fontSize: 11,
                              color: 'var(--danger-text)',
                              fontWeight: 700,
                              marginTop: 2,
                            }}
                          >
                            ⚠ Cảnh báo sinh hiệu
                          </div>
                        )}
                      </td>
                      <td>
                        {p.status === 'cho_sinh_hieu' && roleInfo.canEditVitals ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onSelectForVitals(p.id)}
                          >
                            Đo sinh hiệu
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => onOpenPatientRecord(p.id)}
                          >
                            Mở bệnh án
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Alerts & Distribution */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <ShieldAlert size={17} color="var(--danger-text)" />
                <span>Cảnh báo ưu tiên xử trí</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {vitalAlertPatients.map((p) => {
                const alerts = evaluateVitalAlerts(p.vitals);
                return (
                  <div
                    key={`alert-${p.id}`}
                    className="alert-banner critical"
                    style={{ flexDirection: 'column', gap: 4 }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: '100%',
                        alignItems: 'center',
                      }}
                    >
                      <strong>
                        {p.queueNumber} — {p.fullName}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => onOpenPatientRecord(p.id)}
                      >
                        Mở bệnh án
                      </button>
                    </div>
                    {alerts.map((a, idx) => (
                      <div key={idx} style={{ fontSize: 12.5 }}>
                        • {a.message}
                      </div>
                    ))}
                  </div>
                );
              })}

              {overdueList.map((p) => {
                const diff = Math.abs(daysDiffFromToday(p.followUp.nextAppointmentDate));
                return (
                  <div
                    key={`ov-${p.id}`}
                    className="alert-banner warning"
                    style={{ flexDirection: 'column', gap: 4 }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: '100%',
                        alignItems: 'center',
                      }}
                    >
                      <strong>
                        Quá hẹn {diff} ngày: {p.fullName}
                      </strong>
                      <span className={`badge ${DISEASE_GROUP_META[p.diseaseGroup].colorClass}`}>
                        {DISEASE_GROUP_META[p.diseaseGroup].shortLabel}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5 }}>
                      Hẹn ngày {formatDateVN(p.followUp.nextAppointmentDate)} • SĐT: {p.phone}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', marginTop: 2 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => onNavigate('appointments')}
                      >
                        Xử lý nhắc hẹn <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {vitalAlertPatients.length === 0 && overdueList.length === 0 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    color: 'var(--success-text)',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={17} /> Không có cảnh báo nguy cơ nào cần xử trí gấp.
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Cơ cấu nhóm bệnh ngoại trú</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {diseaseCounts.map((item) => {
                const pct = Math.round((item.count / maxDiseaseCount) * 100);
                return (
                  <div key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ fontWeight: 600 }}>
                        {DISEASE_GROUP_META[item.key].label}
                      </span>
                      <span
                        className="tabular"
                        style={{ fontWeight: 700, color: 'var(--primary-dark)' }}
                      >
                        {item.count} hồ sơ
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${
                          item.key === 'lao' ? 'danger' : item.key === 'copd' ? 'warn' : ''
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
