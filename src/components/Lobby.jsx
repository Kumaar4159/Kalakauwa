// src/components/Lobby.jsx
import React, { useState } from 'react';
import { createRoom, joinRoom } from '../services/roomService';

export default function Lobby({ playerId, playerName: savedName, onRoomJoined, showToast }) {
  const [mode, setMode] = useState(null); // null | 'create' | 'join'
  const [name, setName] = useState(savedName || '');
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) { showToast('Enter your name first', 'warning'); return; }
    setLoading(true);
    try {
      const { roomId, playerId: pid } = await createRoom(name.trim(), playerId);
      onRoomJoined(roomId, pid, name.trim());
      showToast('Room created!', 'success');
    } catch (e) {
      showToast(e.message || 'Failed to create room', 'error');
    }
    setLoading(false);
  };

  const handleJoin = async () => {
    if (!name.trim()) { showToast('Enter your name first', 'warning'); return; }
    if (roomCode.trim().length < 4) { showToast('Enter a valid room code', 'warning'); return; }
    setLoading(true);
    try {
      const { roomId, playerId: pid } = await joinRoom(roomCode.trim().toUpperCase(), name.trim(), playerId);
      onRoomJoined(roomId, pid, name.trim());
      showToast('Joined room!', 'success');
    } catch (e) {
      showToast(e.message || 'Failed to join room', 'error');
    }
    setLoading(false);
  };

  return (
    <div
      className="page-enter"
      style={{
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 20px',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        {/* Logo mark */}
        <div style={{
          width: 72, height: 72, borderRadius: 22,
          background: 'linear-gradient(135deg, #ef4444 0%, #3b82f6 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: '0 0 40px rgba(239,68,68,0.3), 0 0 80px rgba(59,130,246,0.15)',
          fontSize: 32,
        }}>
          🎲
        </div>
        <h1 style={{
          fontSize: 'clamp(36px, 8vw, 52px)',
          fontWeight: 800,
          letterSpacing: '-1px',
          margin: 0,
          background: 'linear-gradient(135deg, #f1f5f9 30%, #94a3b8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          Kala Kauwa
        </h1>
        <p style={{
          color: '#64748b',
          fontSize: 15,
          marginTop: 8,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          fontWeight: 500,
        }}>
          Multiplayer Gaming Platform
        </p>
      </div>

      {/* Main card */}
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: '28px 24px',
        }}
      >
        {/* Name input */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Your Name
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Enter your nickname..."
            maxLength={16}
            style={{
              width: '100%',
              padding: '14px 16px',
              borderRadius: 12,
              background: 'rgba(15,23,42,0.6)',
              border: `1px solid ${name ? 'rgba(59,130,246,0.5)' : 'rgba(51,65,85,0.8)'}`,
              color: '#f1f5f9',
              fontSize: 16,
              outline: 'none',
              transition: 'border-color 0.2s',
              fontFamily: 'Sora, sans-serif',
              boxSizing: 'border-box',
            }}
            onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.8)'}
            onBlur={e => e.target.style.borderColor = name ? 'rgba(59,130,246,0.5)' : 'rgba(51,65,85,0.8)'}
          />
        </div>

        {/* Mode toggle or actions */}
        {!mode ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              onClick={() => { if (!name.trim()) { showToast('Enter your name first', 'warning'); return; } setMode('create'); handleCreate(); }}
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 14,
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                border: 'none',
                color: 'white',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'Sora, sans-serif',
                boxShadow: '0 0 24px rgba(239,68,68,0.35), 0 4px 12px rgba(0,0,0,0.3)',
                transition: 'transform 0.15s, box-shadow 0.15s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 52,
              }}
              onTouchStart={e => e.currentTarget.style.transform = 'scale(0.97)'}
              onTouchEnd={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              {loading ? <Spinner /> : <>🎮 Create Room</>}
            </button>

            <button
              onClick={() => setMode('join')}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 14,
                background: 'rgba(59,130,246,0.12)',
                border: '1px solid rgba(59,130,246,0.4)',
                color: '#60a5fa',
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'Sora, sans-serif',
                transition: 'transform 0.15s, background 0.15s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minHeight: 52,
              }}
              onTouchStart={e => { e.currentTarget.style.transform = 'scale(0.97)'; e.currentTarget.style.background = 'rgba(59,130,246,0.2)'; }}
              onTouchEnd={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.background = 'rgba(59,130,246,0.12)'; }}
            >
              🔗 Join Room
            </button>
          </div>
        ) : mode === 'join' ? (
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Room Code
            </label>
            <input
              type="text"
              value={roomCode}
              onChange={e => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter 6-digit code..."
              maxLength={6}
              autoFocus
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: 'rgba(15,23,42,0.6)',
                border: '1px solid rgba(59,130,246,0.5)',
                color: '#f1f5f9',
                fontSize: 20,
                outline: 'none',
                fontFamily: 'Sora, sans-serif',
                letterSpacing: '4px',
                textTransform: 'uppercase',
                textAlign: 'center',
                boxSizing: 'border-box',
                marginBottom: 16,
              }}
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setMode(null)}
                style={{
                  flex: 1, padding: '14px', borderRadius: 12,
                  background: 'rgba(51,65,85,0.4)', border: '1px solid rgba(51,65,85,0.6)',
                  color: '#94a3b8', fontSize: 15, fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'Sora, sans-serif', minHeight: 50,
                }}
              >
                Back
              </button>
              <button
                onClick={handleJoin}
                disabled={loading}
                style={{
                  flex: 2, padding: '14px', borderRadius: 12,
                  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  border: 'none', color: 'white', fontSize: 15, fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'Sora, sans-serif',
                  boxShadow: '0 0 24px rgba(59,130,246,0.35)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  minHeight: 50,
                }}
              >
                {loading ? <Spinner /> : '→ Join Game'}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Games section */}
      <div style={{ marginTop: 32, width: '100%', maxWidth: 420 }}>
        <p style={{ fontSize: 11, color: '#475569', textAlign: 'center', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Available Games
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <GamePill emoji="🎲" name="Ludo" active />
          <GamePill emoji="♟️" name="Chess" disabled />
          <GamePill emoji="🃏" name="Cards" disabled />
        </div>
      </div>

      {/* Footer */}
      <p style={{ position: 'absolute', bottom: 16, color: '#334155', fontSize: 12 }}>
        v1.0 · Made with ♥
      </p>
    </div>
  );
}

function GamePill({ emoji, name, active, disabled }) {
  return (
    <div style={{
      padding: '8px 16px',
      borderRadius: 20,
      background: active ? 'rgba(239,68,68,0.1)' : 'rgba(30,41,59,0.4)',
      border: `1px solid ${active ? 'rgba(239,68,68,0.4)' : 'rgba(51,65,85,0.4)'}`,
      color: active ? '#f87171' : '#475569',
      fontSize: 13,
      fontWeight: 600,
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      opacity: disabled ? 0.5 : 1,
    }}>
      {emoji} {name}
      {active && <span style={{ fontSize: 9, background: '#ef4444', color: 'white', borderRadius: 4, padding: '1px 5px', fontWeight: 700 }}>LIVE</span>}
      {disabled && <span style={{ fontSize: 9, color: '#475569', borderRadius: 4, padding: '1px 5px' }}>SOON</span>}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 18, height: 18,
      border: '2px solid rgba(255,255,255,0.3)',
      borderTop: '2px solid white',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  );
}
