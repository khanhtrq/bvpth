import React, { useState } from 'react';
import { KeyRound, Lock, LogIn, ShieldCheck, User } from 'lucide-react';
import { StaffAccount } from '../types/patient';
import { ROLE_PERMISSIONS } from '../utils/medical';
import { LungEmblem } from './LungEmblem';

interface LoginScreenProps {
  accounts: StaffAccount[];
  onLoginSuccess: (account: StaffAccount) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  accounts,
  onLoginSuccess,
  onCancel,
  isModal = false,
}) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = accounts.find(
      (a) =>
        a.username.toLowerCase() === username.trim().toLowerCase() &&
        a.password === password
    );
    if (!found) {
      setError('Tên đăng nhập hoặc mật khẩu chưa chính xác.');
      return;
    }
    if (!found.active) {
      setError('Tài khoản này đang bị tạm khóa. Vui lòng liên hệ Quản trị viên.');
      return;
    }
    setError(null);
    onLoginSuccess(found);
  };

  const quickAccounts = accounts.filter((a) => a.active).slice(0, 6);

  const innerContent = (
    <div
      style={{
        width: 'min(840px, 100%)',
        background: '#ffffff',
        border: '1px solid var(--border-strong)',
        borderRadius: 14,
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
      }}
    >
      {/* Left: Login Form */}
      <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div className="brand-emblem" style={{ width: 70, height: 70 }}>
            <LungEmblem size={68} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--primary-dark)' }}>
              BỆNH VIỆN PHỔI THANH HÓA
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Hệ thống Quản lý Người bệnh Ngoại trú (EMR)
            </div>
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Đăng nhập hệ thống</h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            Mỗi thao tác đo sinh hiệu, khám bệnh và cập nhật hồ sơ sẽ tự động ghi danh theo tài khoản đăng nhập.
          </p>
        </div>

        {error && (
          <div className="alert-banner critical" style={{ fontSize: 12.5 }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-field">
            <label htmlFor="login-username">Tên đăng nhập</label>
            <div style={{ position: 'relative' }}>
              <User
                size={15}
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="login-username"
                style={{ paddingLeft: 34 }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="VD: admin, dieuduong1, bacsi1..."
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={15}
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="login-password"
                type="password"
                style={{ paddingLeft: 34 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              <LogIn size={16} /> Đăng nhập ngay
            </button>
            {isModal && onCancel && (
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Đóng
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Right: Quick Demo Staff Selection */}
      <div
        style={{
          padding: 24,
          background: 'var(--bg-sidebar)',
          borderLeft: '1px solid var(--border-light)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13.5, color: 'var(--primary-dark)' }}>
          <ShieldCheck size={16} />
          <span>Chọn nhanh tài khoản nhân sự (Mật khẩu mẫu: 123)</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          Bấm trực tiếp vào một nhân sự bên dưới để vào nhanh đúng vai trò phân quyền:
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
          {quickAccounts.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => onLoginSuccess(acc)}
              style={{
                textAlign: 'left',
                padding: '9px 11px',
                borderRadius: 8,
                border: '1px solid var(--border-light)',
                background: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{acc.fullName}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  <KeyRound size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                  <code>{acc.username}</code> • {acc.department}
                </div>
              </div>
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
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="modal-backdrop no-print" onClick={onCancel}>
        <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(840px, 100%)' }}>
          {innerContent}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-canvas)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      {innerContent}
    </div>
  );
};
