import React from 'react';
import {
  Activity,
  BarChart3,
  CalendarClock,
  Database,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  UserCog,
  UserPlus,
} from 'lucide-react';
import { ActiveTab, OutpatientRecord, StaffAccount } from '../types/patient';
import { ROLE_PERMISSIONS, evaluateVitalAlerts } from '../utils/medical';
import { LungEmblem } from './LungEmblem';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  patients: OutpatientRecord[];
  accountsCount: number;
  currentUser: StaffAccount;
  dbConnected: boolean;
  dbFileName: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  patients,
  accountsCount,
  currentUser,
  dbConnected,
  dbFileName,
}) => {

  const waitingVitalsCount = patients.filter(
    (p) => p.status === 'cho_sinh_hieu'
  ).length;
  const overdueCount = patients.filter(
    (p) => p.followUp.status === 'qua_hen'
  ).length;
  const criticalVitalCount = patients.filter((p) =>
    evaluateVitalAlerts(p.vitals).some((a) => a.severity === 'critical')
  ).length;

  const navItems: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeAlert?: boolean;
  }[] = [
    {
      id: 'dashboard',
      label: 'Trang chủ',
      icon: <LayoutDashboard size={18} />,
    },
    {
      id: 'records',
      label: 'Quản lý Hồ sơ Ngoại trú',
      icon: <FileText size={18} />,
      badge: patients.length,
    },
    {
      id: 'reception',
      label: 'Tiếp đón & Phân luồng',
      icon: <UserPlus size={18} />,
    },
    {
      id: 'vitals',
      label: 'Sinh hiệu & Sàng lọc',
      icon: <Activity size={18} />,
      badge: waitingVitalsCount > 0 ? waitingVitalsCount : undefined,
      badgeAlert: criticalVitalCount > 0,
    },
    {
      id: 'appointments',
      label: 'Hẹn tái khám & Bỏ trị',
      icon: <CalendarClock size={18} />,
      badge: overdueCount > 0 ? overdueCount : undefined,
      badgeAlert: overdueCount > 0,
    },
    {
      id: 'reports',
      label: 'Thống kê & Sao lưu',
      icon: <BarChart3 size={18} />,
    },
    {
      id: 'accounts',
      label: 'Nhân sự & Phân quyền',
      icon: <UserCog size={18} />,
      badge: accountsCount,
    },
  ];

  return (
    <aside className="sidebar no-print">
      <div className="brand-box">
        <div className="brand-emblem" aria-hidden="true">
          <LungEmblem size={42} />
        </div>
        <div className="brand-text">
          <h1>BV PHỔI THANH HÓA</h1>
          <span>Phần mềm quản lý người bệnh ngoại trú</span>
        </div>
      </div>

      <div className="sidebar-collapsible">
        <div className="nav-section-label">Nghiệp vụ chuyên khoa</div>
        <nav className="nav-list" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className={`nav-badge tabular ${item.badgeAlert ? 'alert' : ''}`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-title">
            <ShieldCheck size={15} />
            <span>{currentUser.fullName}</span>
          </div>
          <p>
            Vai trò: <strong>{ROLE_PERMISSIONS[currentUser.role].label}</strong>
          </p>
          <div
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11.5,
              fontWeight: 600,
              color: dbConnected ? 'var(--success-text)' : 'var(--warning-text)',
            }}
          >
            <Database size={13} />
            <span>
              {dbConnected
                ? `SQLite: ${dbFileName}`
                : 'Chế độ ngoại tuyến (Local)'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
