import React from 'react';
import { Download, Printer, RotateCcw, ShieldCheck } from 'lucide-react';
import { DiseaseGroup, OutpatientRecord } from '../types/patient';
import {
  DISEASE_GROUP_META,
  TODAY_ISO,
  exportPatientsToExcelCsv,
  formatDateVN,
} from '../utils/medical';

interface ReportsViewProps {
  patients: OutpatientRecord[];
  onResetSampleData: () => void;
  onExportToast: (msg: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  patients,
  onResetSampleData,
  onExportToast,
}) => {
  const todayVisits = patients.filter((p) => p.visitDate === TODAY_ISO);
  const bhytCount = patients.filter((p) => p.paymentType === 'BHYT').length;
  const vienPhiCount = patients.length - bhytCount;
  const avgAdherence =
    patients.length > 0
      ? Math.round(
          patients.reduce((sum, p) => sum + p.treatment.adherencePercent, 0) /
            patients.length
        )
      : 0;
  const tbIsolationCount = patients.filter(
    (p) => p.screening.isolationRequired
  ).length;

  const groups: DiseaseGroup[] = ['lao', 'copd', 'hen', 'ho_hap_khac'];

  const handleExportAll = () => {
    exportPatientsToExcelCsv(
      patients,
      `BV_Phoi_Thanh_Hoa_Ngoai_Tru_${TODAY_ISO}.csv`
    );
    onExportToast('Đã xuất danh sách ngoại trú ra file Excel (.csv UTF-8)');
  };

  const handleExportToday = () => {
    exportPatientsToExcelCsv(
      todayVisits,
      `BV_Phoi_Thanh_Hoa_Luot_Kham_${TODAY_ISO}.csv`
    );
    onExportToast('Đã xuất danh sách lượt khám hôm nay ra file Excel (.csv)');
  };

  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card highlight">
          <div className="kpi-top">
            <span>Tổng hồ sơ ngoại trú</span>
          </div>
          <div className="kpi-value tabular">{patients.length}</div>
          <div className="kpi-meta">Hôm nay tiếp nhận: {todayVisits.length} lượt</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Tỷ lệ BHYT / Viện phí</span>
          </div>
          <div className="kpi-value tabular">
            {patients.length ? Math.round((bhytCount / patients.length) * 100) : 0}%
          </div>
          <div className="kpi-meta">
            BHYT: {bhytCount} • Viện phí: {vienPhiCount}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Tuân thủ điều trị trung bình</span>
          </div>
          <div className="kpi-value tabular">{avgAdherence}%</div>
          <div className="kpi-meta">Mục tiêu chuyên khoa Phổi: ≥ 90%</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Luồng kiểm soát nhiễm khuẩn Lao</span>
          </div>
          <div className="kpi-value tabular">{tbIsolationCount}</div>
          <div className="kpi-meta">Hồ sơ yêu cầu phân luồng riêng & khẩu trang</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Thống kê theo nhóm bệnh chuyên khoa</div>
              <div className="card-subtitle">Số liệu tổng hợp ngày {formatDateVN(TODAY_ISO)}</div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="flat-table">
              <thead>
                <tr>
                  <th>Nhóm bệnh</th>
                  <th>Tổng hồ sơ</th>
                  <th>Khám hôm nay</th>
                  <th>Quá hẹn</th>
                  <th>Tuân thủ TB</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => {
                  const subset = patients.filter((p) => p.diseaseGroup === g);
                  const subToday = subset.filter((p) => p.visitDate === TODAY_ISO);
                  const subOverdue = subset.filter(
                    (p) => p.followUp.status === 'qua_hen'
                  );
                  const subAdh = subset.length
                    ? Math.round(
                        subset.reduce((s, p) => s + p.treatment.adherencePercent, 0) /
                          subset.length
                      )
                    : 0;
                  return (
                    <tr key={g}>
                      <td>
                        <span className={`badge ${DISEASE_GROUP_META[g].colorClass}`}>
                          {DISEASE_GROUP_META[g].label}
                        </span>
                      </td>
                      <td className="tabular" style={{ fontWeight: 700 }}>
                        {subset.length}
                      </td>
                      <td className="tabular">{subToday.length}</td>
                      <td
                        className="tabular"
                        style={{
                          fontWeight: 700,
                          color: subOverdue.length > 0 ? 'var(--danger-text)' : undefined,
                        }}
                      >
                        {subOverdue.length}
                      </td>
                      <td className="tabular">{subAdh}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Xuất báo cáo Excel & Quản trị dữ liệu cục bộ</div>
              <div className="card-subtitle">
                File Excel (.csv) có mã hóa UTF-8 BOM nên mở trực tiếp bằng Microsoft Excel không lỗi tiếng Việt
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-surface-soft)',
                border: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong>Xuất toàn bộ danh sách quản lý ngoại trú</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Gồm thông tin hành chính, BHYT, sinh hiệu, ICD-10, phác đồ & lịch hẹn ({patients.length} hồ sơ)
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleExportAll}
              >
                <Download size={15} /> Xuất Excel (Tất cả)
              </button>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-surface-soft)',
                border: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong>Xuất danh sách lượt khám trong ngày {formatDateVN(TODAY_ISO)}</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Phục vụ giao ban Khoa Khám bệnh cuối ngày ({todayVisits.length} lượt khám)
                </div>
              </div>
              <button
                type="button"
                className="btn btn-soft"
                onClick={handleExportToday}
              >
                <Download size={15} /> Xuất Excel (Hôm nay)
              </button>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-surface-soft)',
                border: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong>In nhanh bảng thống kê hiện tại</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Dùng trình in của trình duyệt để in giấy hoặc lưu PDF
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => window.print()}
              >
                <Printer size={15} /> In / Lưu PDF
              </button>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: '#ffffff',
                border: '1px dashed var(--border-strong)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color="var(--primary)" />
                <div>
                  <strong>Khôi phục bộ dữ liệu mẫu ban đầu</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Đưa danh sách bệnh nhân mẫu về trạng thái mặc định để demo lại từ đầu
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={onResetSampleData}
              >
                <RotateCcw size={14} /> Khôi phục dữ liệu mẫu
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
