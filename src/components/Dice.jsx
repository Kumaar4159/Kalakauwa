// src/components/Dice.jsx
import React, { useState, useRef } from 'react';

const DICE_DOTS = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]],
};

export default function Dice({ value, onRoll, canRoll, rolling }) {
  const dotPositions = value ? DICE_DOTS[value] : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      {/* Dice face */}
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 18,
          background: 'linear-gradient(145deg, #1e293b, #0f172a)',
          border: `2px solid ${value ? 'rgba(234,179,8,0.6)' : 'rgba(51,65,85,0.6)'}`,
          boxShadow: value
            ? '0 0 24px rgba(234,179,8,0.3), inset 0 1px 0 rgba(255,255,255,0.05), 0 8px 24px rgba(0,0,0,0.4)'
            : 'inset 0 1px 0 rgba(255,255,255,0.05), 0 8px 24px rgba(0,0,0,0.4)',
          position: 'relative',
          transition: 'border-color 0.3s, box-shadow 0.3s',
          className: rolling ? 'dice-rolling' : '',
          animation: rolling ? 'diceRoll 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97)' : 'none',
        }}
        className={rolling ? 'dice-rolling' : ''}
      >
        {value && dotPositions.map(([x, y], i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: '#eab308',
              boxShadow: '0 0 6px rgba(234,179,8,0.6)',
              left: `${x}%`,
              top: `${y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}
        {!value && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#475569', fontSize: 24,
          }}>
            🎲
          </div>
        )}
      </div>

      {/* Roll button */}
      <button
        onClick={onRoll}
        disabled={!canRoll || rolling}
        style={{
          padding: '14px 32px',
          borderRadius: 14,
          background: canRoll && !rolling
            ? 'linear-gradient(135deg, #eab308, #ca8a04)'
            : 'rgba(51,65,85,0.4)',
          border: 'none',
          color: canRoll && !rolling ? 'white' : '#475569',
          fontSize: 15,
          fontWeight: 700,
          cursor: canRoll && !rolling ? 'pointer' : 'not-allowed',
          fontFamily: 'Sora, sans-serif',
          boxShadow: canRoll && !rolling
            ? '0 0 24px rgba(234,179,8,0.4), 0 4px 12px rgba(0,0,0,0.3)'
            : 'none',
          transition: 'all 0.2s',
          minHeight: 48,
          whiteSpace: 'nowrap',
        }}
        onTouchStart={e => canRoll && !rolling && (e.currentTarget.style.transform = 'scale(0.95)')}
        onTouchEnd={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        {rolling ? '🎲 Rolling...' : canRoll ? '🎲 Roll Dice' : value ? 'Move a token' : 'Wait your turn'}
      </button>
    </div>
  );
}
