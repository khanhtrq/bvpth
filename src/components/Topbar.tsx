import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, RefreshCw, Search, X } from 'lucide-react';
import { ActiveTab, StaffAccount } from '../types/patient';
import { ROLE_PERMISSIONS, TODAY_ISO, formatDateVN } from '../utils/medical';
import { LungEmblem, getStaffInitials } from './LungEmblem';

interface TopbarProps {
  activeTab: ActiveTab;
  currentUser: StaffAccount;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSwitchAccount: () => void;
  onLogout: () => void;
}

const TAB_TITLES: Record<
  ActiveTab,
  { title: string; mobileTitle: string; subtitle: string }
> = {
  dashboard: {
    title: 'Trang chủ — Điều phối Ngoại trú',
    mobileTitle: 'Trang chủ',
    subtitle: 'Theo dõi lưu lượng người bệnh, cảnh báo SpO₂ và bệnh nhân Lao quá hẹn',
  },
  records: {
    title: 'Quản lý Hồ sơ Bệnh án Ngoại trú (EMR)',
    mobileTitle: 'Hồ sơ Ngoại trú',
    subtitle: 'Quản lý toàn diện hồ sơ Lao phổi, COPD, Hen phế quản, sinh hiệu & cận lâm sàng',
  },
  reception: {
    title: 'Tiếp đón, Đăng ký khám & Phân luồng hô hấp',
    mobileTitle: 'Tiếp đón & Phân luồng',
    subtitle: 'Địa chỉ hành chính 2 cấp (Tỉnh/TP – Xã/Phường) & sàng lọc phân luồng Lao',
  },
  vitals: {
    title: 'Đo dấu hiệu sinh tồn & Sàng lọc hô hấp',
    mobileTitle: 'Đo Sinh hiệu',
    subtitle: 'Mạch, HA, SpO₂, Nhịp thở, BMI, thang điểm khó thở mMRC và cảnh báo sớm',
  },
  appointments: {
    title: 'Lịch hẹn Tái khám & Cảnh báo Nguy cơ Bỏ trị',
    mobileTitle: 'Hẹn tái khám',
    subtitle: 'Theo dõi lịch lĩnh thuốc định kỳ và ghi nhận cuộc gọi nhắc tái khám',
  },
  reports: {
    title: 'Thống kê nhanh & Sao lưu SQLite',
    mobileTitle: 'Thống kê & Sao lưu',
    subtitle: 'Tổng hợp số liệu theo nhóm bệnh, tải file SQLite (.db) & Nhật ký hệ thống',
  },
  accounts: {
    title: 'Quản lý Nhân sự, Tài khoản & Phân quyền',
    mobileTitle: 'Nhân sự & Phân quyền',
    subtitle: 'Tạo tài khoản Bác sĩ, Điều dưỡng, Tiếp đón và thiết lập phân quyền',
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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const meta = TAB_TITLES[activeTab];
  const roleInfo = ROLE_PERMISSIONS[currentUser.role];
  const initials = getStaffInitials(currentUser.fullName);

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
      <div className="topbar-row">
        {/* Mobile Brand Emblem + Page Title */}
        <div className="topbar-left">
          <div className="mobile-brand-dot" aria-hidden="true">
            <LungEmblem size={18} />
          </div>
          <div className="topbar-title-group">
            <h2 className="desktop-title">{meta.title}</h2>
            <h2 className="mobile-title">{meta.mobileTitle}</h2>
            <div className="topbar-subtitle">
              <span className="mobile-hospital-label">BV Phổi Thanh Hóa • </span>
              <span>{formatDateVN(TODAY_ISO)}</span>
              <span className="topbar-sub-detail">•</span>
              <span className="topbar-sub-detail">{meta.subtitle}</span>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="topbar-controls">
          <div className="search-box desktop-search">
            <Search size={15} />
            <input
              type="text"
              placeholder="Tìm tên BN, mã BVP, SĐT, BHYT..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <button
            type="button"
            className={`icon-circle-btn mobile-search-btn ${
              mobileSearchOpen || searchQuery ? 'active' : ''
            }`}
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Tìm kiếm hồ sơ"
            title="Tìm kiếm hồ sơ"
          >
            {mobileSearchOpen ? <X size={17} /> : <Search size={17} />}
          </button>

          {/* Sleek Avatar Account Menu */}
          <div className="account-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="staff-pill staff-pill-btn"
              onClick={() => setAccountMenuOpen((v) => !v)}
              aria-expanded={accountMenuOpen}
              title={`${currentUser.fullName} — ${roleInfo.label}`}
            >
              <span className="staff-avatar">{initials}</span>
              <span className="staff-pill-meta">
                <span className="staff-pill-name">{currentUser.fullName}</span>
                <span className="staff-role-tag">{roleInfo.shortBadge}</span>
              </span>
              <ChevronDown size={14} className="staff-chevron" />
            </button>

            {accountMenuOpen && (
              <div className="account-dropdown" role="menu">
                <div className="account-dropdown-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span className="staff-avatar lg">{initials}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>
                        {currentUser.fullName}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--primary-dark)', fontWeight: 600 }}>
                        {roleInfo.label}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6 }}>
                    {currentUser.department}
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
      </div>

      {/* Expandable Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="mobile-search-drawer">
          <div className="search-box" style={{ width: '100%' }}>
            <Search size={15} />
            <input
              type="text"
              autoFocus
              placeholder="Tìm tên người bệnh, mã BVP, SĐT, BHYT..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>
      )}
    </header>
  );
};
