import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarClock,
  Database,
  FileText,
  LayoutDashboard,
  MoreHorizontal,
  UserCog,
  UserPlus,
  X,
} from 'lucide-react';
import { ActiveTab, OutpatientRecord } from '../types/patient';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  patients: OutpatientRecord[];
  accountsCount: number;
  dbConnected: boolean;
  dbFileName: string;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  patients,
  accountsCount,
  dbConnected,
  dbFileName,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const waitingVitals = patients.filter((p) => p.status === 'cho_sinh_hieu').length;
  const overdueCount = patients.filter((p) => p.followUp.status === 'qua_hen').length;
  const isMoreActive =
    activeTab === 'appointments' ||
    activeTab === 'reports' ||
    activeTab === 'accounts';

  const pickTab = (tab: ActiveTab) => {
    onSelectTab(tab);
    setMoreOpen(false);
  };

  return (
    <>
      {/* Sleek Flat Bottom Sheet for "Thêm" */}
      {moreOpen && (
        <div className="mobile-sheet-backdrop no-print" onClick={() => setMoreOpen(false)}>
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-sheet-header">
              <strong>Chức năng mở rộng</strong>
              <button
                type="button"
                className="icon-circle-btn"
                onClick={() => setMoreOpen(false)}
                aria-label="Đóng"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mobile-sheet-grid">
              <button
                type="button"
                className={`mobile-sheet-item ${activeTab === 'appointments' ? 'active' : ''}`}
                onClick={() => pickTab('appointments')}
              >
                <CalendarClock size={19} />
                <span>Hẹn tái khám & Bỏ trị</span>
                {overdueCount > 0 && (
                  <span className="nav-badge alert tabular">{overdueCount}</span>
                )}
              </button>

              <button
                type="button"
                className={`mobile-sheet-item ${activeTab === 'reports' ? 'active' : ''}`}
                onClick={() => pickTab('reports')}
              >
                <BarChart3 size={19} />
                <span>Thống kê & Sao lưu</span>
              </button>

              <button
                type="button"
                className={`mobile-sheet-item ${activeTab === 'accounts' ? 'active' : ''}`}
                onClick={() => pickTab('accounts')}
              >
                <UserCog size={19} />
                <span>Nhân sự & Phân quyền</span>
                <span className="nav-badge tabular">{accountsCount}</span>
              </button>
            </div>

            <div className="mobile-sheet-db">
              <Database size={14} />
              <span>
                {dbConnected
                  ? `Đang kết nối SQLite: ${dbFileName}`
                  : 'Chế độ Web Demo (lưu riêng trên trình duyệt)'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar (Mobile only) */}
      <nav className="mobile-bottom-nav no-print" aria-label="Điều hướng di động">
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => pickTab('dashboard')}
        >
          <LayoutDashboard size={19} />
          <span>Trang chủ</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'records' ? 'active' : ''}`}
          onClick={() => pickTab('records')}
        >
          <FileText size={19} />
          <span>Hồ sơ</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'reception' ? 'active' : ''}`}
          onClick={() => pickTab('reception')}
        >
          <UserPlus size={19} />
          <span>Tiếp đón</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'vitals' ? 'active' : ''}`}
          onClick={() => pickTab('vitals')}
        >
          <span className="bottom-nav-icon-wrap">
            <Activity size={19} />
            {waitingVitals > 0 && <span className="bottom-nav-dot" />}
          </span>
          <span>Sinh hiệu</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-btn ${isMoreActive || moreOpen ? 'active' : ''}`}
          onClick={() => setMoreOpen((v) => !v)}
        >
          <span className="bottom-nav-icon-wrap">
            <MoreHorizontal size={19} />
            {overdueCount > 0 && <span className="bottom-nav-dot danger" />}
          </span>
          <span>Thêm</span>
        </button>
      </nav>
    </>
  );
};
