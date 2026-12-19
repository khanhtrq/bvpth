import React, { useRef } from 'react';
import {
  Database,
  Download,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  AuditLogEntry,
  DiseaseGroup,
  OutpatientRecord,
  StaffAccount,
} from '../types/patient';
import {
  DISEASE_GROUP_META,
  ROLE_PERMISSIONS,
  TODAY_ISO,
  exportPatientsToExcelCsv,
  formatDateVN,
} from '../utils/medical';

interface ReportsViewProps {
  patients: OutpatientRecord[];
  accounts: StaffAccount[];
  auditLogs: AuditLogEntry[];
  dbConnected: boolean;
  dbFileName: string;
  currentUser: StaffAccount;
  onResetSampleData: () => void;
  onImportBackup: (patients: OutpatientRecord[], accounts: StaffAccount[]) => void;
  onExportToast: (msg: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  patients,
  accounts,
  auditLogs,
  dbConnected,
  dbFileName,
  currentUser,
  onResetSampleData,
  onImportBackup,
  onExportToast,
}) => {
  const canRestoreData =
    ROLE_PERMISSIONS[currentUser.role].canDeleteAndRestoreRecords;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const handleDownloadJsonBackup = () => {
    const payload = {
      app: 'BV Phoi Thanh Hoa - EMR Ngoai Tru v3.0',
      exportedAt: new Date().toISOString(),
      patients,
      accounts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SaoLuu_BVPhoiThanhHoa_${TODAY_ISO}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExportToast('Đã tải xuống file sao lưu toàn bộ dữ liệu (.json)');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.patients) && Array.isArray(parsed.accounts)) {
          onImportBackup(parsed.patients, parsed.accounts);
        } else {
          onExportToast('File sao lưu không đúng định dạng phần mềm.');
        }
      } catch {
        onExportToast('Không đọc được file sao lưu JSON. Vui lòng kiểm tra lại.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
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
              <div className="card-title">Xuất báo cáo Excel & Sao lưu dữ liệu</div>
              <div className="card-subtitle">
                Hỗ trợ xuất Excel (.csv UTF-8) và sao lưu/phục hồi toàn bộ dữ liệu bằng file JSON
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
                <strong>Xuất Excel danh sách quản lý ngoại trú</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Địa chỉ 2 cấp Tỉnh–Xã, BHYT, sinh hiệu, ICD-10, phác đồ ({patients.length} hồ sơ)
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleExportAll}>
                  <Download size={14} /> Xuất tất cả
                </button>
                <button type="button" className="btn btn-soft btn-sm" onClick={handleExportToday}>
                  <Download size={14} /> Hôm nay ({todayVisits.length})
                </button>
              </div>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-accent-soft)',
                border: '1px solid var(--border-strong)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Database size={18} color="var(--primary-dark)" />
                <div>
                  <strong>Cơ sở dữ liệu SQLite ({dbFileName}) & Sao lưu</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {dbConnected
                      ? `Đang kết nối SQLite thật (${patients.length} hồ sơ • ${accounts.length} tài khoản)`
                      : 'Đang dùng lưu trữ tạm trình duyệt'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {dbConnected && (
                  <a
                    href="/api/backup/sqlite"
                    download="bv_phoi_thanh_hoa.db"
                    className="btn btn-primary btn-sm"
                    style={{ textDecoration: 'none' }}
                    onClick={() =>
                      onExportToast('Đang tải file cơ sở dữ liệu SQLite (.db)')
                    }
                  >
                    <Database size={14} /> Tải file SQLite (.db)
                  </a>
                )}
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={handleDownloadJsonBackup}
                >
                  <Download size={14} /> Sao lưu JSON
                </button>
                {canRestoreData ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={14} /> Nạp bản sao lưu (Admin)
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      style={{ display: 'none' }}
                      onChange={handleImportFile}
                    />
                  </>
                ) : (
                  <span className="badge status-wait-vital" style={{ gap: 4 }}>
                    <Lock size={11} /> Chỉ Admin được nạp khôi phục
                  </span>
                )}
              </div>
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
                className="btn btn-outline btn-sm"
                onClick={() => window.print()}
              >
                <Printer size={14} /> In / Lưu PDF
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
                    Đưa hồ sơ và nhân sự mẫu về trạng thái mặc định ban đầu
                  </div>
                </div>
              </div>
              {canRestoreData ? (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={onResetSampleData}
                >
                  <RotateCcw size={14} /> Khôi phục mẫu (Admin)
                </button>
              ) : (
                <span className="badge status-wait-vital" style={{ gap: 4 }}>
                  <Lock size={11} /> Chỉ tài khoản Admin được khôi phục
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SQLite Audit Log */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <ShieldCheck size={17} color="var(--primary)" />
              <span>Nhật ký Hệ thống SQLite (Audit Log — 20 thao tác gần nhất)</span>
            </div>
            <div className="card-subtitle">
              Ghi nhận tự động mọi thao tác tạo, sửa, xóa, khôi phục hồ sơ và tài khoản vào bảng audit_logs trong SQLite
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="flat-table">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Nhân sự thực hiện</th>
                <th>Hành động</th>
                <th>Mã đối tượng</th>
                <th>Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.slice(0, 20).map((log) => (
                <tr key={log.id}>
                  <td className="tabular" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                    {log.timestamp}
                  </td>
                  <td style={{ fontWeight: 600 }}>{log.actor_name}</td>
                  <td>
                    <span
                      className={`badge ${
                        log.action.includes('XOA')
                          ? 'badge-tb'
                          : log.action.includes('KHOI_PHUC')
                            ? 'badge-copd'
                            : 'badge-other'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="tabular">{log.target_id || '—'}</td>
                  <td style={{ fontSize: 12.5 }}>{log.detail}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 18 }}>
                    Chưa có nhật ký hệ thống SQLite.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
