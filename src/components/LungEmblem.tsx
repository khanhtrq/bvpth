import React from 'react';

export const LungEmblem: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* Trachea */}
    <path d="M12 3v7" />
    <path d="M12 10 8.5 12.5" />
    <path d="M12 10 15.5 12.5" />
    {/* Left Lung */}
    <path d="M9 8.2C6.4 8.4 4.2 11 3.8 14.8c-.3 2.7.5 4.9 2.4 5.2 1.6.2 3.1-.7 3.6-2.1.4-1.2.4-4.2.2-6.6" />
    {/* Right Lung */}
    <path d="M15 8.2c2.6.2 4.8 2.8 5.2 6.6.3 2.7-.5 4.9-2.4 5.2-1.6.2-3.1-.7-3.6-2.1-.4-1.2-.4-4.2-.2-6.6" />
  </svg>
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
