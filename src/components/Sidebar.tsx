import React from 'react';
import {
  Activity,
  BarChart3,
  CalendarClock,
  ClipboardList,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { ActiveTab, OutpatientRecord } from '../types/patient';
import { evaluateVitalAlerts } from '../utils/medical';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  patients: OutpatientRecord[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  patients,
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
      label: 'Tổng quan Khoa Khám',
      icon: <LayoutDashboard size={18} />,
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
      id: 'records',
      label: 'Hồ sơ & Điều trị ngoại trú',
      icon: <FileText size={18} />,
      badge: patients.length,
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
      label: 'Thống kê & Xuất Excel',
      icon: <BarChart3 size={18} />,
    },
  ];

  return (
    <aside className="sidebar no-print">
      <div className="brand-box">
        <div className="brand-emblem" aria-hidden="true">
          <ClipboardList size={22} />
        </div>
        <div className="brand-text">
          <h1>BV PHỔI THANH HÓA</h1>
          <span>Quản lý Ngoại trú • Khoa Khám bệnh</span>
        </div>
      </div>

      <div className="nav-section-label">Nghiệp vụ ngoại trú</div>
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
          <span>Lưu trữ cục bộ an toàn</span>
        </div>
        <p>
          Dữ liệu đang lưu trực tiếp trên máy tính của bạn. Có thể xuất Excel hoặc
          in phiếu khám bất kỳ lúc nào.
        </p>
      </div>
    </aside>
  );
};
