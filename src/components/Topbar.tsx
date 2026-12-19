import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, RefreshCw, Search } from 'lucide-react';
import { ActiveTab, StaffAccount } from '../types/patient';
import { ROLE_PERMISSIONS, TODAY_ISO, formatDateVN } from '../utils/medical';

interface TopbarProps {
  activeTab: ActiveTab;
  currentUser: StaffAccount;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSwitchAccount: () => void;
  onLogout: () => void;
}

const TAB_TITLES: Record<ActiveTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Trang chủ — Điều phối Ngoại trú',
    subtitle: 'Theo dõi lưu lượng người bệnh, cảnh báo SpO₂ và bệnh nhân Lao quá hẹn',
  },
  records: {
    title: 'Quản lý Hồ sơ Bệnh án Ngoại trú (EMR)',
    subtitle: 'Quản lý toàn diện hồ sơ Lao phổi, COPD, Hen phế quản, diễn biến sinh hiệu & cận lâm sàng',
  },
  reception: {
    title: 'Tiếp đón, Đăng ký khám & Phân luồng hô hấp',
    subtitle: 'Địa chỉ hành chính 2 cấp (Tỉnh/TP – Xã/Phường) & sàng lọc phân luồng Lao an toàn',
  },
  vitals: {
    title: 'Đo dấu hiệu sinh tồn & Sàng lọc hô hấp',
    subtitle: 'Ghi nhận Mạch, HA, SpO₂, Nhịp thở, BMI, thang điểm khó thở mMRC và cảnh báo sớm',
  },
  appointments: {
    title: 'Lịch hẹn Tái khám & Cảnh báo Nguy cơ Bỏ trị',
    subtitle: 'Theo dõi lịch lĩnh thuốc định kỳ và ghi nhận cuộc gọi nhắc tái khám',
  },
  reports: {
    title: 'Thống kê nhanh trong ngày & Sao lưu SQLite',
    subtitle: 'Tổng hợp số liệu theo nhóm bệnh, đối tượng BHYT/Viện phí và tải file báo cáo',
  },
  accounts: {
    title: 'Quản lý Nhân sự, Tài khoản & Phân quyền',
    subtitle: 'Tạo tài khoản Bác sĩ, Điều dưỡng, Tiếp đón và thiết lập phân quyền sử dụng phần mềm',
  },
};

export const Topbar: React.FC<TopbarProps> = ({
  activeTab,
  currentUser,
  searchQuery,
  onSearchChange,
  onOpenSwitchAccount,
  onLogout,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const meta = TAB_TITLES[activeTab];
  const roleInfo = ROLE_PERMISSIONS[currentUser.role];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="topbar no-print">
      <div className="topbar-title-group">
        <h2>{meta.title}</h2>
        <div className="topbar-subtitle">
          <span>Ngày {formatDateVN(TODAY_ISO)}</span>
          <span className="topbar-sub-detail">•</span>
          <span className="topbar-sub-detail">{meta.subtitle}</span>
        </div>
      </div>

      <div className="topbar-controls">
        <div className="search-box">
          <Search size={15} />
          <input
            type="text"
            placeholder="Tìm tên BN, mã BVP, SĐT, BHYT..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Compact Account Dropdown Pill */}
        <div className="account-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="staff-pill staff-pill-btn"
            onClick={() => setAccountMenuOpen((v) => !v)}
            aria-expanded={accountMenuOpen}
            title={`${currentUser.title} — ${currentUser.department}`}
          >
            <span className="staff-pill-name">{currentUser.fullName}</span>
            <span className="staff-role-tag">{roleInfo.shortBadge}</span>
            <ChevronDown size={14} />
          </button>

          {accountMenuOpen && (
            <div className="account-dropdown" role="menu">
              <div className="account-dropdown-header">
                <div style={{ fontWeight: 700, fontSize: 13 }}>{currentUser.fullName}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {roleInfo.label} • {currentUser.department}
                </div>
              </div>
              <button
                type="button"
                className="account-dropdown-item"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onOpenSwitchAccount();
                }}
              >
                <RefreshCw size={14} />
                <span>Đổi tài khoản khác</span>
              </button>
              <button
                type="button"
                className="account-dropdown-item danger"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={14} />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
