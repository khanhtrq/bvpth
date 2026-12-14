import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
  Pencil,
  Shield,
  Trash2,
  Unlock,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { OutpatientRecord, StaffAccount, UserRole } from '../types/patient';
import { ROLE_PERMISSIONS, TODAY_ISO } from '../utils/medical';

interface AccountsViewProps {
  accounts: StaffAccount[];
  patients: OutpatientRecord[];
  currentUser: StaffAccount;
  onAddAccount: (account: StaffAccount) => void;
  onUpdateAccount: (updated: StaffAccount, previousName?: string) => void;
  onDeleteAccount: (accountId: string, reassignToName?: string) => void;
  onToggleActive: (accountId: string) => void;
  onSwitchUser: (account: StaffAccount) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  patients,
  currentUser,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
  onToggleActive,
  onSwitchUser,
}) => {
  const canManage = ROLE_PERMISSIONS[currentUser.role].canManageAccounts;

  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffAccount | null>(null);
  const [reassignName, setReassignName] = useState<string>('');

  // Form states (used for both Create and Edit)
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('dieu_duong');
  const [title, setTitle] = useState('Điều dưỡng Đại học');
  const [department, setDepartment] = useState('Khoa Khám bệnh Ngoại trú');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123');
  const [formError, setFormError] = useState<string | null>(null);

  const activeAdminCount = useMemo(
    () => accounts.filter((a) => a.role === 'admin' && a.active).length,
    [accounts]
  );

  const filteredAccounts = useMemo(() => {
    if (roleFilter === 'all') return accounts;
    return accounts.filter((a) => a.role === roleFilter);
  }, [accounts, roleFilter]);

  const countAssignedPatients = (staffName: string) =>
    patients.filter(
      (p) => p.assignedDoctor === staffName || p.assignedNurse === staffName
    ).length;

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setRole('dieu_duong');
    setTitle('Điều dưỡng Đại học');
    setDepartment('Khoa Khám bệnh Ngoại trú');
    setPhone('');
    setUsername('');
    setPassword('123');
    setFormError(null);
  };

  const startEdit = (acc: StaffAccount) => {
    setEditingId(acc.id);
    setFullName(acc.fullName);
    setRole(acc.role);
    setTitle(acc.title);
    setDepartment(acc.department);
    setPhone(acc.phone);
    setUsername(acc.username);
    setPassword(acc.password);
    setFormError(null);
  };

  const handleRolePreset = (nextRole: UserRole) => {
    setRole(nextRole);
    if (editingId) return; // Don't overwrite custom title when editing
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    const cleanUser = username.trim().toLowerCase();
    if (!fullName.trim() || !cleanUser || !password.trim()) {
      setFormError('Vui lòng nhập đầy đủ Họ tên, Tên đăng nhập và Mật khẩu.');
      return;
    }

    const duplicate = accounts.find(
      (a) => a.username.toLowerCase() === cleanUser && a.id !== editingId
    );
    if (duplicate) {
      setFormError(`Tên đăng nhập "${cleanUser}" đã tồn tại. Vui lòng chọn tên khác.`);
      return;
    }

    if (editingId) {
      const existing = accounts.find((a) => a.id === editingId);
      if (!existing) return;
      if (
        existing.role === 'admin' &&
        role !== 'admin' &&
        activeAdminCount <= 1
      ) {
        setFormError(
          'Không thể hạ quyền Quản trị viên duy nhất đang hoạt động trong hệ thống.'
        );
        return;
      }
      onUpdateAccount(
        {
          ...existing,
          username: cleanUser,
          password: password.trim(),
          fullName: fullName.trim(),
          role,
          title: title.trim() || ROLE_PERMISSIONS[role].label,
          department: department.trim() || 'Khoa Khám bệnh',
          phone: phone.trim() || 'Chưa cập nhật',
        },
        existing.fullName
      );
      resetForm();
      return;
    }

    const maxNum = accounts.reduce((max, a) => {
      const n = parseInt(a.id.replace(/\D/g, ''), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0);

    const newAcc: StaffAccount = {
      id: `NV-${String(maxNum + 1).padStart(3, '0')}`,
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
    resetForm();
  };

  const openDeleteConfirm = (acc: StaffAccount) => {
    setDeleteTarget(acc);
    const sameRoleReplacements = accounts.filter(
      (a) =>
        a.id !== acc.id &&
        a.active &&
        (acc.role === 'bac_si'
          ? a.role === 'bac_si'
          : a.role === 'dieu_duong' || a.role === 'admin')
    );
    setReassignName(sameRoleReplacements[0]?.fullName || '');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (editingId === deleteTarget.id) resetForm();
    onDeleteAccount(deleteTarget.id, reassignName || undefined);
    setDeleteTarget(null);
    setReassignName('');
  };

  const rolesList: UserRole[] = ['admin', 'bac_si', 'dieu_duong', 'tiep_don'];

  const replacementCandidates = deleteTarget
    ? accounts.filter(
        (a) =>
          a.id !== deleteTarget.id &&
          a.active &&
          (deleteTarget.role === 'bac_si'
            ? a.role === 'bac_si'
            : a.role === 'dieu_duong' || a.role === 'admin')
      )
    : [];

  const targetAssignedCount = deleteTarget
    ? countAssignedPatients(deleteTarget.fullName)
    : 0;

  return (
    <>
      {!canManage && (
        <div className="alert-banner warning">
          <Shield size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            Bạn đang đăng nhập với vai trò{' '}
            <strong>{ROLE_PERMISSIONS[currentUser.role].label}</strong> (chỉ xem danh bạ nhân sự).
            Để <strong>tạo, sửa, khóa hoặc xóa tài khoản</strong>, hãy chuyển sang tài khoản{' '}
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
                <span>Danh sách Tài khoản Nhân sự ({filteredAccounts.length})</span>
              </div>
              <div className="card-subtitle">
                Hỗ trợ đầy đủ Thêm, Sửa thông tin/mật khẩu, Khóa/Mở và Xóa kèm bàn giao hồ sơ ngoại trú
              </div>
            </div>

            <div className="filter-bar">
              {(
                [
                  { id: 'all', label: `Tất cả (${accounts.length})` },
                  { id: 'admin', label: 'Quản trị' },
                  { id: 'bac_si', label: 'Bác sĩ' },
                  { id: 'dieu_duong', label: 'Điều dưỡng' },
                  { id: 'tiep_don', label: 'Tiếp đón' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-chip ${roleFilter === f.id ? 'active' : ''}`}
                  onClick={() => setRoleFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table className="flat-table">
              <thead>
                <tr>
                  <th>Mã NV</th>
                  <th>Họ tên & Chức danh</th>
                  <th>Tài khoản</th>
                  <th>Vai trò / Hồ sơ</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map((acc) => {
                  const isCurrent = acc.id === currentUser.id;
                  const isLastActiveAdmin =
                    acc.role === 'admin' && acc.active && activeAdminCount <= 1;
                  const assignedCount = countAssignedPatients(acc.fullName);

                  return (
                    <tr
                      key={acc.id}
                      style={{
                        background:
                          editingId === acc.id ? 'var(--bg-accent-soft)' : undefined,
                      }}
                    >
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
                          {ROLE_PERMISSIONS[acc.role].shortBadge}
                        </span>
                        {assignedCount > 0 && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>
                            Phụ trách <strong className="tabular">{assignedCount}</strong> hồ sơ
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${acc.active ? 'badge-other' : 'badge-tb'}`}>
                          {acc.active ? 'Hoạt động' : 'Đang khóa'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          {!isCurrent && acc.active && (
                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              onClick={() => onSwitchUser(acc)}
                            >
                              Dùng thử
                            </button>
                          )}
                          {canManage && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => startEdit(acc)}
                              title="Chỉnh sửa thông tin & đổi mật khẩu"
                            >
                              <Pencil size={13} /> Sửa
                            </button>
                          )}
                          {canManage && !isCurrent && !isLastActiveAdmin && (
                            <>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => onToggleActive(acc.id)}
                                title={acc.active ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                              >
                                {acc.active ? <Lock size={13} /> : <Unlock size={13} />}
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => openDeleteConfirm(acc)}
                                title="Xóa vĩnh viễn tài khoản"
                              >
                                <Trash2 size={13} /> Xóa
                              </button>
                            </>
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

        {/* Right: Create or Edit Account Form */}
        <form className="card" onSubmit={handleSubmit}>
          <div className="card-header">
            <div>
              <div className="card-title">
                {editingId ? (
                  <Pencil size={17} color="var(--primary)" />
                ) : (
                  <UserPlus size={18} color="var(--primary)" />
                )}
                <span>
                  {editingId
                    ? `Chỉnh sửa tài khoản (${editingId})`
                    : 'Tạo tài khoản Điều dưỡng / Bác sĩ mới'}
                </span>
              </div>
              <div className="card-subtitle">
                {editingId
                  ? 'Cập nhật họ tên, phân quyền hoặc đặt lại mật khẩu cho nhân sự'
                  : 'Thêm nhân sự mới để phân quyền và gán phụ trách người bệnh ngoại trú'}
              </div>
            </div>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={resetForm}
              >
                <X size={13} /> Hủy sửa
              </button>
            )}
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
                <label>{editingId ? 'Mật khẩu mới *' : 'Mật khẩu khởi tạo *'}</label>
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

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!canManage}
                style={{ flex: 1, opacity: canManage ? 1 : 0.55 }}
              >
                <CheckCircle2 size={15} />{' '}
                {editingId ? 'Lưu cập nhật tài khoản' : 'Tạo tài khoản nhân sự'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={resetForm}
                >
                  Hủy
                </button>
              )}
            </div>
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
              Đảm bảo an toàn người bệnh và phân tách rõ trách nhiệm giữa Tiếp đón, Điều dưỡng, Bác sĩ và Quản trị viên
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
                <th>Chăm sóc ĐD & CAT/ACT</th>
                <th>Cập nhật CLS Phổi</th>
                <th>Chẩn đoán & Đơn thuốc BS</th>
                <th>Xóa & Khôi phục Hồ sơ</th>
                <th>Thêm / Sửa / Xóa Tài khoản</th>
              </tr>
            </thead>
            <tbody>
              {rolesList.map((r) => {
                const p = ROLE_PERMISSIONS[r];
                const cell = (ok: boolean, denyLabel = '— Chỉ xem') => (
                  <span
                    style={{
                      fontWeight: 700,
                      color: ok ? 'var(--success-text)' : 'var(--text-muted)',
                    }}
                  >
                    {ok ? '✓ Được phép' : denyLabel}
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
                    <td>{cell(p.canDeleteAndRestoreRecords, '— Không')}</td>
                    <td>{cell(p.canManageAccounts, '— Không')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Safe Delete Confirmation & Reassignment Modal */}
      {deleteTarget && (
        <div className="modal-backdrop no-print" onClick={() => setDeleteTarget(null)}>
          <div
            className="modal-panel"
            style={{ width: 'min(520px, 100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={18} color="var(--danger-text)" />
                <h3 style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--danger-text)' }}>
                  Xác nhận xóa tài khoản nhân sự
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDeleteTarget(null)}
              >
                <X size={14} />
              </button>
            </div>

            <div className="modal-body">
              <p style={{ fontSize: 13.5 }}>
                Bạn có chắc muốn xóa tài khoản{' '}
                <strong>
                  {deleteTarget.fullName} ({deleteTarget.username})
                </strong>{' '}
                khỏi hệ thống không? Thao tác này không thể hoàn tác.
              </p>

              {targetAssignedCount > 0 && (
                <div className="alert-banner warning" style={{ flexDirection: 'column', gap: 8 }}>
                  <div>
                    <strong>Lưu ý bàn giao hồ sơ:</strong> Nhân sự này đang phụ trách{' '}
                    <strong>{targetAssignedCount} hồ sơ người bệnh ngoại trú</strong>. Hãy chọn
                    nhân sự nhận bàn giao để không bị gián đoạn theo dõi:
                  </div>
                  <select
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 6,
                      border: '1px solid var(--border-strong)',
                      background: '#ffffff',
                    }}
                    value={reassignName}
                    onChange={(e) => setReassignName(e.target.value)}
                  >
                    <option value="">Giữ nguyên tên trong lịch sử hồ sơ cũ</option>
                    {replacementCandidates.map((cand) => (
                      <option key={cand.id} value={cand.fullName}>
                        Bàn giao toàn bộ cho: {cand.fullName} ({cand.department})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setDeleteTarget(null)}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmDelete}
              >
                <Trash2 size={14} /> Xác nhận xóa tài khoản
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
