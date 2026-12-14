import React from 'react';
import { Search, Stethoscope, UserCheck, Users } from 'lucide-react';
import { ActiveTab, UserRole } from '../types/patient';
import { ROLE_META, TODAY_ISO, formatDateVN } from '../utils/medical';

interface TopbarProps {
  activeTab: ActiveTab;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const TAB_TITLES: Record<ActiveTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Tổng quan Khoa Khám bệnh Ngoại trú',
    subtitle: 'Theo dõi lưu lượng người bệnh, cảnh báo SpO₂ và bệnh nhân Lao quá hẹn',
  },
  reception: {
    title: 'Tiếp đón, Đăng ký khám & Phân luồng hô hấp',
    subtitle: 'Sàng lọc triệu chứng nghi Lao để phân luồng an toàn ngay từ khâu tiếp đón',
  },
  vitals: {
    title: 'Đo dấu hiệu sinh tồn & Sàng lọc hô hấp',
    subtitle: 'Ghi nhận Mạch, HA, SpO₂, Nhịp thở, BMI, thang điểm khó thở mMRC và cảnh báo sớm',
  },
  records: {
    title: 'Hồ sơ Bệnh án Ngoại trú & Theo dõi Điều trị dài hạn',
    subtitle: 'Quản lý phác đồ Lao (DOTS), COPD, Hen phế quản, tuân thủ thuốc và kế hoạch điều dưỡng',
  },
  appointments: {
    title: 'Lịch hẹn Tái khám & Cảnh báo Nguy cơ Bỏ trị',
    subtitle: 'Theo dõi lịch lĩnh thuốc định kỳ và ghi nhận cuộc gọi nhắc tái khám',
  },
  reports: {
    title: 'Thống kê nhanh trong ngày & Xuất Excel',
    subtitle: 'Tổng hợp số liệu theo nhóm bệnh, đối tượng BHYT/Viện phí và xuất file báo cáo',
  },
};

export const Topbar: React.FC<TopbarProps> = ({
  activeTab,
  role,
  onRoleChange,
  searchQuery,
  onSearchChange,
}) => {
  const meta = TAB_TITLES[activeTab];
  const roleInfo = ROLE_META[role];

  return (
    <header className="topbar no-print">
      <div className="topbar-title-group">
        <h2>{meta.title}</h2>
        <div className="topbar-subtitle">
          <span>Ngày làm việc: {formatDateVN(TODAY_ISO)}</span>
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

        <div className="role-switcher" role="group" aria-label="Chuyển vai trò người dùng">
          <button
            type="button"
            className={`role-btn ${role === 'tiep_don' ? 'active' : ''}`}
            onClick={() => onRoleChange('tiep_don')}
          >
            <Users size={14} />
            <span>Tiếp đón</span>
          </button>
          <button
            type="button"
            className={`role-btn ${role === 'dieu_duong' ? 'active' : ''}`}
            onClick={() => onRoleChange('dieu_duong')}
          >
            <UserCheck size={14} />
            <span>Điều dưỡng</span>
          </button>
          <button
            type="button"
            className={`role-btn ${role === 'bac_si' ? 'active' : ''}`}
            onClick={() => onRoleChange('bac_si')}
          >
            <Stethoscope size={14} />
            <span>Bác sĩ</span>
          </button>
        </div>

        <div className="staff-pill" title={roleInfo.title}>
          <span>{roleInfo.staffName}</span>
        </div>
      </div>
    </header>
  );
};
