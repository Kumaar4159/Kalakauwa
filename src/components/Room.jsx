// src/components/Room.jsx
import React, { useState, useEffect } from 'react';
import { listenToRoom, startGame, leaveRoom } from '../services/roomService';

const COLOR_CONFIG = {
  red:    { bg: '#ef4444', dim: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', label: 'Red' },
  blue:   { bg: '#3b82f6', dim: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.4)', label: 'Blue' },
  green:  { bg: '#22c55e', dim: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.4)', label: 'Green' },
  yellow: { bg: '#eab308', dim: 'rgba(234,179,8,0.15)', border: 'rgba(234,179,8,0.4)', label: 'Yellow' },
};

export default function Room({ roomId, playerId, onGameStart, onLeaveRoom, showToast }) {
  const [room, setRoom] = useState(null);
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const unsub = listenToRoom(roomId, (data) => {
      if (!data) { onLeaveRoom(); return; }
      setRoom(data);
      if (data.status === 'playing') {
        onGameStart();
      }
    });
    return unsub;
  }, [roomId]);

  const copyCode = () => {
    navigator.clipboard?.writeText(roomId).catch(() => {});
    // Fallback
    const el = document.createElement('textarea');
    el.value = roomId;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    setCopied(true);
    showToast('Room code copied!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStart = async () => {
    const players = room?.players || {};
    const count = Object.keys(players).length;
    if (count < 2) { showToast('Need at least 2 players', 'warning'); return; }
    setStarting(true);
    try {
      await startGame(roomId, players);
    } catch (e) {
      showToast('Failed to start game', 'error');
      setStarting(false);
    }
  };

  const handleLeave = async () => {
    await leaveRoom(roomId, playerId);
    onLeaveRoom();
  };

  if (!room) {
    return (
      <div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="shimmer" style={{ width: 200, height: 20, borderRadius: 8, marginBottom: 12, background: '#1e293b' }} />
          <div className="shimmer" style={{ width: 140, height: 14, borderRadius: 6, background: '#1e293b' }} />
        </div>
      </div>
    );
  }

  const players = Object.values(room.players || {});
  const isHost = room.host === playerId;
  const canStart = players.length >= 2 && isHost;

  return (
    <div
      className="page-enter"
      style={{
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 20px',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <button
          onClick={handleLeave}
          style={{
            background: 'rgba(51,65,85,0.4)',
            border: '1px solid rgba(51,65,85,0.6)',
            borderRadius: 12,
            color: '#94a3b8',
            padding: '10px 14px',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'Sora, sans-serif',
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          ← Leave
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="status-dot" style={{ background: '#22c55e' }} />
          <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>
            {players.length}/4 players
          </span>
        </div>
      </div>

      {/* Room code */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <p style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, fontWeight: 600 }}>
          Room Code
        </p>
        <div
          className="glass-card"
          onClick={copyCode}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            padding: '18px 28px',
            cursor: 'pointer',
            transition: 'transform 0.15s',
          }}
          onTouchStart={e => e.currentTarget.style.transform = 'scale(0.97)'}
          onTouchEnd={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <span style={{
            fontSize: 'clamp(28px, 7vw, 40px)',
            fontWeight: 800,
            letterSpacing: '6px',
            color: '#f1f5f9',
            fontVariantNumeric: 'tabular-nums',
          }}>
            {roomId}
          </span>
          <span style={{
            fontSize: 13,
            color: copied ? '#4ade80' : '#64748b',
            fontWeight: 600,
            transition: 'color 0.2s',
            minWidth: 48,
          }}>
            {copied ? '✓ Copied' : '⎘ Copy'}
          </span>
        </div>
        <p style={{ fontSize: 12, color: '#475569', marginTop: 10 }}>
          Share this code with friends to invite them
        </p>
      </div>

      {/* Players list */}
      <div style={{ flex: 1, maxWidth: 420, width: '100%', margin: '0 auto' }}>
        <p style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14, fontWeight: 600 }}>
          Players in Room
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {players.map((player) => {
            const cfg = COLOR_CONFIG[player.color] || COLOR_CONFIG.red;
            const isMe = player.id === playerId;
            const isPlayerHost = player.id === room.host;

            return (
              <div
                key={player.id}
                className="glass-card-sm"
                style={{
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  background: isMe ? cfg.dim : 'rgba(30,41,59,0.5)',
                  borderColor: isMe ? cfg.border : 'rgba(51,65,85,0.4)',
                  animation: 'slideUp 0.3s ease',
                }}
              >
                {/* Color dot */}
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: cfg.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  boxShadow: `0 0 16px ${cfg.bg}44`,
                  flexShrink: 0,
                }}>
                  {isPlayerHost ? '👑' : '🎮'}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {player.name}
                    </span>
                    {isMe && (
                      <span style={{ fontSize: 10, background: 'rgba(59,130,246,0.2)', color: '#60a5fa', borderRadius: 4, padding: '2px 6px', fontWeight: 700 }}>
                        YOU
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>
                    {cfg.label} · {isPlayerHost ? 'Host' : 'Player'}
                  </span>
                </div>

                {/* Ready indicator */}
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: '#22c55e',
                  boxShadow: '0 0 8px #22c55e',
                  flexShrink: 0,
                }} />
              </div>
            );
          })}

          {/* Empty slots */}
          {Array.from({ length: Math.max(0, 4 - players.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="glass-card-sm"
              style={{
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                opacity: 0.4,
                borderStyle: 'dashed',
              }}
            >
              <div style={{
                width: 42, height: 42, borderRadius: 12,
                background: 'rgba(51,65,85,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16,
              }}>
                👤
              </div>
              <span style={{ fontSize: 14, color: '#64748b' }}>Waiting for player...</span>
            </div>
          ))}
        </div>
      </div>

      {/* Start button */}
      <div style={{ maxWidth: 420, width: '100%', margin: '24px auto 0', paddingBottom: 8 }}>
        {isHost ? (
          <button
            onClick={handleStart}
            disabled={!canStart || starting}
            style={{
              width: '100%',
              padding: '18px',
              borderRadius: 16,
              background: canStart
                ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                : 'rgba(51,65,85,0.4)',
              border: 'none',
              color: canStart ? 'white' : '#475569',
              fontSize: 17,
              fontWeight: 700,
              cursor: canStart ? 'pointer' : 'not-allowed',
              fontFamily: 'Sora, sans-serif',
              boxShadow: canStart ? '0 0 32px rgba(34,197,94,0.4), 0 4px 16px rgba(0,0,0,0.3)' : 'none',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              minHeight: 58,
            }}
            onTouchStart={e => canStart && (e.currentTarget.style.transform = 'scale(0.97)')}
            onTouchEnd={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            {starting ? (
              <><Spinner color="white" /> Starting...</>
            ) : (
              <>{canStart ? '🎲 Start Game' : `Need ${2 - players.length > 0 ? 2 - players.length : 0} more player${players.length < 2 ? 's' : ''}`}</>
            )}
          </button>
        ) : (
          <div style={{
            width: '100%', padding: '18px', borderRadius: 16,
            background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.2)',
            textAlign: 'center', color: '#fbbf24', fontSize: 15, fontWeight: 600,
          }}>
            ⏳ Waiting for host to start...
          </div>
        )}
      </div>
    </div>
  );
}

function Spinner({ color = '#64748b' }) {
  return (
    <div style={{
      width: 18, height: 18,
      border: `2px solid ${color}44`,
      borderTop: `2px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  );
}
