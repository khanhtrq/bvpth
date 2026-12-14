import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  Shield,
  Unlock,
  UserPlus,
  Users,
} from 'lucide-react';
import { StaffAccount, UserRole } from '../types/patient';
import { ROLE_PERMISSIONS, TODAY_ISO } from '../utils/medical';

interface AccountsViewProps {
  accounts: StaffAccount[];
  currentUser: StaffAccount;
  onAddAccount: (account: StaffAccount) => void;
  onToggleActive: (accountId: string) => void;
  onSwitchUser: (account: StaffAccount) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  currentUser,
  onAddAccount,
  onToggleActive,
  onSwitchUser,
}) => {
  const canManage = ROLE_PERMISSIONS[currentUser.role].canManageAccounts;

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('dieu_duong');
  const [title, setTitle] = useState('Điều dưỡng Đại học');
  const [department, setDepartment] = useState('Khoa Khám bệnh Ngoại trú');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123');
  const [formError, setFormError] = useState<string | null>(null);

  const handleRolePreset = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'bac_si') {
      setTitle('Bác sĩ Chuyên khoa I - Hô hấp');
      setDepartment('PK 01 - Khám Lao / Hô hấp');
    } else if (nextRole === 'dieu_duong') {
      setTitle('Điều dưỡng Đại học');
      setDepartment('Bàn Sinh hiệu & Quản lý Ngoại trú');
    } else if (nextRole === 'tiep_don') {
      setTitle('Nhân viên Tiếp đón & Phân luồng');
      setDepartment('Quầy Tiếp đón số 01');
    } else {
      setTitle('Điều dưỡng trưởng / Quản trị');
      setDepartment('Khoa Khám bệnh Ngoại trú');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    const cleanUser = username.trim().toLowerCase();
    if (!fullName.trim() || !cleanUser || !password.trim()) {
      setFormError('Vui lòng nhập đầy đủ Họ tên, Tên đăng nhập và Mật khẩu.');
      return;
    }
    if (accounts.some((a) => a.username.toLowerCase() === cleanUser)) {
      setFormError(`Tên đăng nhập "${cleanUser}" đã tồn tại. Vui lòng chọn tên khác.`);
      return;
    }

    const newAcc: StaffAccount = {
      id: `NV-${String(accounts.length + 1).padStart(3, '0')}`,
      username: cleanUser,
      password: password.trim(),
      fullName: fullName.trim(),
      role,
      title: title.trim() || ROLE_PERMISSIONS[role].label,
      department: department.trim() || 'Khoa Khám bệnh',
      phone: phone.trim() || 'Chưa cập nhật',
      active: true,
      createdAt: TODAY_ISO,
    };

    onAddAccount(newAcc);
    setFullName('');
    setUsername('');
    setPhone('');
    setPassword('123');
    setFormError(null);
  };

  const rolesList: UserRole[] = ['admin', 'bac_si', 'dieu_duong', 'tiep_don'];

  return (
    <>
      {!canManage && (
        <div className="alert-banner warning">
          <Shield size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            Bạn đang đăng nhập với vai trò{' '}
            <strong>{ROLE_PERMISSIONS[currentUser.role].label}</strong> (chỉ xem danh bạ nhân sự).
            Để <strong>tạo mới hoặc khóa tài khoản</strong>, hãy chuyển sang tài khoản{' '}
            <strong>Quản trị / Điều dưỡng trưởng (admin)</strong> ở nút Đổi tài khoản góc trên phải.
          </div>
        </div>
      )}

      <div className="grid-main-side">
        {/* Left: Staff Accounts Table */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">
                <Users size={18} color="var(--primary)" />
                <span>Danh sách Tài khoản Nhân sự ({accounts.length})</span>
              </div>
              <div className="card-subtitle">
                Tên Bác sĩ và Điều dưỡng tại đây sẽ tự động hiển thị trong danh sách chọn của Hồ sơ bệnh án và Phiếu in
              </div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="flat-table">
              <thead>
                <tr>
                  <th>Mã NV</th>
                  <th>Họ tên & Chức danh</th>
                  <th>Tài khoản</th>
                  <th>Vai trò phân quyền</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => {
                  const isCurrent = acc.id === currentUser.id;
                  return (
                    <tr key={acc.id}>
                      <td className="tabular" style={{ fontWeight: 700 }}>
                        {acc.id}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>
                          {acc.fullName}{' '}
                          {isCurrent && (
                            <span className="badge badge-other" style={{ marginLeft: 4 }}>
                              Đang dùng
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {acc.title} • {acc.department}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 600 }}>
                          {acc.username}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          SĐT: {acc.phone}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            acc.role === 'admin'
                              ? 'badge-other'
                              : acc.role === 'bac_si'
                                ? 'badge-asthma'
                                : acc.role === 'dieu_duong'
                                  ? 'status-exam'
                                  : 'badge-copd'
                          }`}
                        >
                          {ROLE_PERMISSIONS[acc.role].label}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${acc.active ? 'badge-other' : 'badge-tb'}`}>
                          {acc.active ? 'Hoạt động' : 'Đang khóa'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {!isCurrent && acc.active && (
                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              onClick={() => onSwitchUser(acc)}
                            >
                              Dùng thử
                            </button>
                          )}
                          {canManage && !isCurrent && (
                            <button
                              type="button"
                              className={`btn btn-sm ${acc.active ? 'btn-danger' : 'btn-outline'}`}
                              onClick={() => onToggleActive(acc.id)}
                              title={acc.active ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                            >
                              {acc.active ? <Lock size={13} /> : <Unlock size={13} />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Create New Account Form */}
        <form className="card" onSubmit={handleCreate}>
          <div className="card-header">
            <div>
              <div className="card-title">
                <UserPlus size={18} color="var(--primary)" />
                <span>Tạo tài khoản Điều dưỡng / Bác sĩ mới</span>
              </div>
              <div className="card-subtitle">
                Thêm nhân sự mới để phân quyền và gán phụ trách người bệnh ngoại trú
              </div>
            </div>
          </div>

          {formError && (
            <div className="alert-banner critical" style={{ marginBottom: 12, fontSize: 12.5 }}>
              {formError}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div className="form-field">
              <label>Vai trò phân quyền *</label>
              <select
                value={role}
                disabled={!canManage}
                onChange={(e) => handleRolePreset(e.target.value as UserRole)}
              >
                <option value="dieu_duong">Điều dưỡng Ngoại trú</option>
                <option value="bac_si">Bác sĩ Chuyên khoa</option>
                <option value="tiep_don">Tiếp đón & Phân luồng</option>
                <option value="admin">Quản trị hệ thống / ĐD Trưởng</option>
              </select>
            </div>

            <div className="form-field">
              <label>Họ và tên (kèm chức danh) *</label>
              <input
                required
                disabled={!canManage}
                placeholder="VD: ĐD. Phạm Thị Hoa hoặc BS.CKI Lê Văn Nam"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Chức vụ / Học vị</label>
              <input
                disabled={!canManage}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Khoa / Phòng khám phụ trách</label>
              <input
                disabled={!canManage}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label>Tên đăng nhập *</label>
                <input
                  required
                  disabled={!canManage}
                  placeholder="vd: dieuduong3"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Mật khẩu khởi tạo *</label>
                <input
                  required
                  disabled={!canManage}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label>Số điện thoại nội bộ / Di động</label>
              <input
                disabled={!canManage}
                placeholder="09xx xxx xxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={!canManage}
              style={{ marginTop: 4, opacity: canManage ? 1 : 0.55 }}
            >
              <CheckCircle2 size={15} /> Tạo tài khoản nhân sự
            </button>
          </div>
        </form>
      </div>

      {/* Role Permissions Matrix */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <KeyRound size={17} color="var(--primary)" />
              <span>Ma trận phân quyền nghiệp vụ theo vai trò</span>
            </div>
            <div className="card-subtitle">
              Đảm bảo đúng quy trình an toàn người bệnh giữa Tiếp đón, Điều dưỡng, Bác sĩ và Quản trị viên
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="flat-table">
            <thead>
              <tr>
                <th>Vai trò</th>
                <th>Tiếp đón & Phân luồng</th>
                <th>Đo sinh hiệu</th>
                <th>Chăm sóc ĐD & Tuân thủ</th>
                <th>Cập nhật CLS Phổi</th>
                <th>Chẩn đoán & Kê phác đồ BS</th>
                <th>Quản lý Tài khoản</th>
              </tr>
            </thead>
            <tbody>
              {rolesList.map((r) => {
                const p = ROLE_PERMISSIONS[r];
                const cell = (ok: boolean) => (
                  <span
                    style={{
                      fontWeight: 700,
                      color: ok ? 'var(--success-text)' : 'var(--text-muted)',
                    }}
                  >
                    {ok ? '✓ Được phép' : '— Chỉ xem'}
                  </span>
                );
                return (
                  <tr key={r}>
                    <td>
                      <strong>{p.label}</strong>
                    </td>
                    <td>{cell(p.canRegisterPatient)}</td>
                    <td>{cell(p.canEditVitals)}</td>
                    <td>{cell(p.canEditNursingPlan)}</td>
                    <td>{cell(p.canAddLabs)}</td>
                    <td>{cell(p.canEditDoctorPlan)}</td>
                    <td>{cell(p.canManageAccounts)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
