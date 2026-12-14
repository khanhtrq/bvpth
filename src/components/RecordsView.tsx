import React, { useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import { DiseaseGroup, OutpatientRecord } from '../types/patient';
import {
  DISEASE_GROUP_META,
  VISIT_STATUS_META,
  calculateAge,
  formatDateVN,
} from '../utils/medical';

interface RecordsViewProps {
  patients: OutpatientRecord[];
  onOpenPatient: (patient: OutpatientRecord) => void;
  onPrintPatient: (patient: OutpatientRecord) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({
  patients,
  onOpenPatient,
  onPrintPatient,
}) => {
  const [groupFilter, setGroupFilter] = useState<'all' | DiseaseGroup>('all');

  const filtered =
    groupFilter === 'all'
      ? patients
      : patients.filter((p) => p.diseaseGroup === groupFilter);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Danh sách hồ sơ bệnh án ngoại trú dài hạn</div>
          <div className="card-subtitle">
            Nhấn vào từng hồ sơ để cập nhật chẩn đoán Bác sĩ, phác đồ thuốc và bảng kiểm chăm sóc Điều dưỡng
          </div>
        </div>

        <div className="filter-bar">
          {(
            [
              { id: 'all', label: `Tất cả (${patients.length})` },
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
      </div>

      <div className="table-wrap">
        <table className="flat-table">
          <thead>
            <tr>
              <th>Mã BN</th>
              <th>Người bệnh</th>
              <th>Nhóm bệnh / ICD-10</th>
              <th>Phác đồ điều trị</th>
              <th>Tuân thủ thuốc</th>
              <th>Hẹn tái khám</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const adh = p.treatment.adherencePercent;
              return (
                <tr key={p.id}>
                  <td className="tabular" style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>
                    {p.id}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{p.fullName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {calculateAge(p.dob)} tuổi • {p.gender} • {p.phone}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${DISEASE_GROUP_META[p.diseaseGroup].colorClass}`}>
                      {DISEASE_GROUP_META[p.diseaseGroup].shortLabel}
                    </span>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                      <strong>{p.treatment.icd10}</strong> — {p.treatment.diagnosis}
                    </div>
                  </td>
                  <td style={{ maxWidth: 230 }}>
                    <div style={{ fontWeight: 600, fontSize: 12.5 }}>{p.treatment.regimenName}</div>
                    {p.treatment.phase && (
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {p.treatment.phase}
                      </div>
                    )}
                  </td>
                  <td style={{ minWidth: 125 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span className="tabular" style={{ fontWeight: 700 }}>
                        {adh}%
                      </span>
                      <span style={{ color: adh < 80 ? 'var(--danger-text)' : 'var(--text-muted)' }}>
                        {adh >= 90 ? 'Tốt' : adh >= 80 ? 'Khá' : 'Cần nhắc'}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${adh < 75 ? 'danger' : adh < 88 ? 'warn' : ''}`}
                        style={{ width: `${adh}%` }}
                      />
                    </div>
                  </td>
                  <td className="tabular">
                    <div style={{ fontWeight: 600 }}>
                      {formatDateVN(p.followUp.nextAppointmentDate)}
                    </div>
                    {p.followUp.status === 'qua_hen' && (
                      <span className="badge badge-tb" style={{ marginTop: 3 }}>
                        Quá hẹn
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${VISIT_STATUS_META[p.status].badgeClass}`}>
                      {VISIT_STATUS_META[p.status].label}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => onOpenPatient(p)}
                      >
                        <FileText size={13} /> Chi tiết
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        title="In phiếu khám"
                        onClick={() => onPrintPatient(p)}
                      >
                        <Printer size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                  Không tìm thấy hồ sơ phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
