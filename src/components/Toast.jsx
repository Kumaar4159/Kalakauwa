// src/components/Toast.jsx
import React from 'react';

const ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

const COLORS = {
  success: { bg: 'rgba(34,197,94,0.15)', border: '#22c55e', text: '#4ade80' },
  error: { bg: 'rgba(239,68,68,0.15)', border: '#ef4444', text: '#f87171' },
  info: { bg: 'rgba(59,130,246,0.15)', border: '#3b82f6', text: '#60a5fa' },
  warning: { bg: 'rgba(234,179,8,0.15)', border: '#eab308', text: '#fbbf24' },
};

export default function Toast({ message, type = 'info' }) {
  const colors = COLORS[type] || COLORS.info;

  return (
    <div
      className="toast"
      style={{
        position: 'fixed',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 20px',
        borderRadius: 14,
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 20px ${colors.border}33`,
        maxWidth: 'calc(100vw - 40px)',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ color: colors.text, fontWeight: 700, fontSize: 14 }}>
        {ICONS[type]}
      </span>
      <span style={{ color: '#f1f5f9', fontSize: 14, fontWeight: 500 }}>
        {message}
      </span>
    </div>
  );
}
