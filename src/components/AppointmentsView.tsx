import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  PhoneCall,
  UserCheck,
} from 'lucide-react';
import { FollowUpReminder, OutpatientRecord } from '../types/patient';
import {
  DISEASE_GROUP_META,
  TODAY_ISO,
  daysDiffFromToday,
  formatDateVN,
} from '../utils/medical';

interface AppointmentsViewProps {
  patients: OutpatientRecord[];
  onLogCallReminder: (patientId: string, note: string, newDate?: string) => void;
  onCheckInAppointment: (patientId: string) => void;
  onOpenPatient: (patient: OutpatientRecord) => void;
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  patients,
  onLogCallReminder,
  onCheckInAppointment,
  onOpenPatient,
}) => {
  const [statusFilter, setStatusFilter] = useState<
    'all' | FollowUpReminder['status']
  >('all');
  const [callingId, setCallingId] = useState<string | null>(null);
  const [callNote, setCallNote] = useState('');
  const [rescheduleDate, setRescheduleDate] = useState('');

  const filtered = patients.filter((p) =>
    statusFilter === 'all' ? true : p.followUp.status === statusFilter
  );

  // Sort: Overdue first, then Today, then Upcoming, then Arrived
  const priorityOrder: Record<FollowUpReminder['status'], number> = {
    qua_hen: 0,
    hom_nay: 1,
    sap_toi: 2,
    da_den: 3,
  };
  const sorted = [...filtered].sort(
    (a, b) => priorityOrder[a.followUp.status] - priorityOrder[b.followUp.status]
  );

  const overdueCount = patients.filter((p) => p.followUp.status === 'qua_hen').length;
  const todayCount = patients.filter((p) => p.followUp.status === 'hom_nay').length;

  const startCall = (p: OutpatientRecord) => {
    setCallingId(p.id);
    setCallNote(p.followUp.contactNote || '');
    setRescheduleDate(p.followUp.nextAppointmentDate);
  };

  const submitCall = (patientId: string) => {
    onLogCallReminder(
      patientId,
      callNote.trim() || 'Đã gọi điện nhắc người bệnh đến tái khám và lĩnh thuốc đúng hẹn.',
      rescheduleDate || undefined
    );
    setCallingId(null);
    setCallNote('');
    setRescheduleDate('');
  };

  return (
    <>
      {overdueCount > 0 && (
        <div className="alert-banner critical">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Cảnh báo quản lý bỏ trị:</strong> Hiện có{' '}
            <strong>{overdueCount} người bệnh quá hẹn tái khám / lĩnh thuốc</strong>. Với bệnh nhân
            đang điều trị Lao phổi, cần gọi điện xác minh trong vòng 48 giờ và phối hợp Trạm Y tế xã
            nếu không liên lạc được để phòng kháng thuốc.
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <CalendarClock size={18} color="var(--primary)" />
              <span>Quản lý lịch hẹn tái khám & theo dõi tuân thủ</span>
            </div>
            <div className="card-subtitle">
              Ghi nhận lịch sử gọi điện nhắc hẹn hoặc tiếp đón ngay khi người bệnh đến viện
            </div>
          </div>

          <div className="filter-bar">
            {(
              [
                { id: 'all', label: `Tất cả (${patients.length})` },
                { id: 'qua_hen', label: `Quá hẹn / Nguy cơ bỏ trị (${overdueCount})` },
                { id: 'hom_nay', label: `Hẹn hôm nay (${todayCount})` },
                {
                  id: 'sap_toi',
                  label: `Sắp tới (${patients.filter((p) => p.followUp.status === 'sap_toi').length})`,
                },
                {
                  id: 'da_den',
                  label: `Đã đến khám (${patients.filter((p) => p.followUp.status === 'da_den').length})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-chip ${statusFilter === f.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sorted.map((p) => {
            const diff = daysDiffFromToday(p.followUp.nextAppointmentDate);
            const isOverdue = p.followUp.status === 'qua_hen';
            const isEditing = callingId === p.id;

            return (
              <div
                key={p.id}
                style={{
                  padding: 15,
                  borderRadius: 10,
                  border: `1px solid ${
                    isOverdue ? 'var(--danger-border)' : 'var(--border-light)'
                  }`,
                  background: isOverdue ? '#fff9f9' : 'var(--bg-surface-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15 }}>{p.fullName}</strong>
                      <span className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        ({p.id})
                      </span>
                      <span className={`badge ${DISEASE_GROUP_META[p.diseaseGroup].colorClass}`}>
                        {DISEASE_GROUP_META[p.diseaseGroup].shortLabel}
                      </span>
                      {isOverdue && (
                        <span className="badge badge-tb tabular">
                          Quá hẹn {Math.abs(diff)} ngày • Nguy cơ {p.followUp.riskLevel === 'cao' ? 'CAO' : 'trung bình'}
                        </span>
                      )}
                      {p.followUp.status === 'hom_nay' && (
                        <span className="badge status-wait-vital">Hẹn hôm nay</span>
                      )}
                      {p.followUp.status === 'da_den' && (
                        <span className="badge badge-other">
                          <CheckCircle2 size={12} /> Đã đến khám
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                      <strong>Ngày hẹn:</strong>{' '}
                      <span className="tabular">{formatDateVN(p.followUp.nextAppointmentDate)}</span> •{' '}
                      <strong>Nội dung:</strong> {p.followUp.reason}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      SĐT: <strong>{p.phone}</strong> • Địa chỉ: {p.address} • Tuân thủ hiện tại:{' '}
                      <strong className="tabular">{p.treatment.adherencePercent}%</strong>
                    </div>
                    {p.followUp.contactNote && (
                      <div
                        style={{
                          marginTop: 6,
                          padding: '6px 10px',
                          borderRadius: 6,
                          background: '#ffffff',
                          border: '1px solid var(--border-light)',
                          fontSize: 12.5,
                        }}
                      >
                        <strong>Nhật ký liên hệ ({p.followUp.lastContactedAt || formatDateVN(TODAY_ISO)}):</strong>{' '}
                        {p.followUp.contactNote}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onOpenPatient(p)}
                    >
                      Hồ sơ
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => startCall(p)}
                    >
                      <PhoneCall size={14} /> Ghi nhận gọi nhắc
                    </button>
                    {(isOverdue || p.followUp.status === 'hom_nay') && p.visitDate !== TODAY_ISO && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onCheckInAppointment(p.id)}
                      >
                        <UserCheck size={14} /> Tiếp đón khám hôm nay
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      background: '#ffffff',
                      border: '1px solid var(--border-strong)',
                      display: 'grid',
                      gridTemplateColumns: '1fr 200px auto',
                      gap: 10,
                      alignItems: 'end',
                    }}
                  >
                    <div className="form-field">
                      <label>Kết quả gọi điện nhắc người bệnh / người nhà</label>
                      <input
                        placeholder="VD: Đã liên hệ, bệnh nhân hẹn sáng mai lên lĩnh thuốc Lao..."
                        value={callNote}
                        onChange={(e) => setCallNote(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Cập nhật ngày hẹn lại (nếu đổi)</label>
                      <input
                        type="date"
                        value={rescheduleDate}
                        onChange={(e) => setRescheduleDate(e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => submitCall(p.id)}
                      >
                        Lưu ghi nhận
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setCallingId(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};
