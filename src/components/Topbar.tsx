import React from 'react';
import { LogOut, RefreshCw, Search } from 'lucide-react';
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
    title: 'Trung tâm Quản lý Hồ sơ Bệnh án Ngoại trú (EMR)',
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
    title: 'Thống kê nhanh trong ngày & Xuất Excel',
    subtitle: 'Tổng hợp số liệu theo nhóm bệnh, đối tượng BHYT/Viện phí và xuất file báo cáo',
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
  const meta = TAB_TITLES[activeTab];
  const roleInfo = ROLE_PERMISSIONS[currentUser.role];

  return (
    <header className="topbar no-print">
      <div className="topbar-title-group">
        <h2>{meta.title}</h2>
        <div className="topbar-subtitle">
          <span>Ngày {formatDateVN(TODAY_ISO)}</span>
          <span>•</span>
          <span>{meta.subtitle}</span>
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

        <div className="staff-pill" title={`${currentUser.title} — ${currentUser.department}`}>
          <span>{currentUser.fullName}</span>
          <span
            style={{
              fontSize: 11,
              padding: '1px 7px',
              borderRadius: 999,
              background: '#ffffff',
              color: 'var(--primary-dark)',
              border: '1px solid var(--border-strong)',
            }}
          >
            {roleInfo.shortBadge}
          </span>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onOpenSwitchAccount}
          title="Đổi nhanh tài khoản nhân sự khác"
        >
          <RefreshCw size={13} /> Đổi tài khoản
        </button>

        <button
          type="button"
          className="btn btn-soft btn-sm"
          onClick={onLogout}
          title="Đăng xuất khỏi hệ thống"
        >
          <LogOut size={13} /> Đăng xuất
        </button>
      </div>
    </header>
  );
};
