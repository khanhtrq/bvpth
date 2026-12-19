import React from 'react';
import hospitalLogo from '../assets/logo-bv-phoi-thanh-hoa.png';

export const LungEmblem: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <img
    src={hospitalLogo}
    alt="Logo Bệnh viện Phổi Thanh Hóa"
    width={size}
    height={size}
    style={{
      width: size,
      height: size,
      objectFit: 'contain',
      borderRadius: '50%',
      display: 'block',
      flexShrink: 0,
    }}
  />
);

export function getStaffInitials(fullName: string): string {
  const cleaned = fullName
    .replace(/^(ĐD\.CKI|ĐD\.CKII|ĐD\.|BS\.CKI|BS\.CKII|BS\.|CN\.|ThS\.|TS\.)\s*/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
