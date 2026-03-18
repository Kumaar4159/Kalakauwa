// src/components/GameBoard.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { listenToRoom, rollDice, moveToken, skipTurn, leaveRoom } from '../services/roomService';
import { getValidMoves, computeMove } from '../games/ludo/ludoLogic';
import { playDiceRoll, playTokenMove, playCapture, playTokenHome, playWin } from '../services/sounds';
import LudoBoard from '../games/ludo/ludoUI';
import Dice from './Dice';

const COLOR_CONFIG = {
  red:    { bg: '#ef4444', dim: 'rgba(239,68,68,0.2)', glow: 'rgba(239,68,68,0.4)', label: 'Red' },
  blue:   { bg: '#3b82f6', dim: 'rgba(59,130,246,0.2)', glow: 'rgba(59,130,246,0.4)', label: 'Blue' },
  green:  { bg: '#22c55e', dim: 'rgba(34,197,94,0.2)', glow: 'rgba(34,197,94,0.4)', label: 'Green' },
  yellow: { bg: '#eab308', dim: 'rgba(234,179,8,0.2)', glow: 'rgba(234,179,8,0.4)', label: 'Yellow' },
};

export default function GameBoard({ roomId, playerId, playerName, onLeaveRoom, onGameEnd, showToast }) {
  const [room, setRoom] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [validMoves, setValidMoves] = useState([]);
  const [winner, setWinner] = useState(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const winnerSoundPlayed = useRef(false);

  useEffect(() => {
    const unsub = listenToRoom(roomId, (data) => {
      if (!data) { onLeaveRoom(); return; }
      setRoom(data);

      // Check for winner
      if (data.gameState?.winner) {
        setWinner(data.gameState.winner);
        if (!winnerSoundPlayed.current) {
          winnerSoundPlayed.current = true;
          playWin();
        }
      }

      // Calculate valid moves when dice rolled for this player
      if (data.diceRolled && data.currentTurn === playerId && data.diceValue) {
        const players = data.players || {};
        const moves = getValidMoves(
          data.gameState?.tokens || {},
          data.diceValue,
          playerId,
          players[playerId]?.color,
          players,
          data.gameState?.tokens || {}
        );
        setValidMoves(moves);

        // Auto-skip if no valid moves
        if (moves.length === 0) {
          setTimeout(async () => {
            const playerIds = Object.keys(players);
            const idx = playerIds.indexOf(playerId);
            const nextId = playerIds[(idx + 1) % playerIds.length];
            await skipTurn(roomId, nextId);
            showToast('No valid moves — turn skipped', 'info');
          }, 1500);
        }
      } else {
        setValidMoves([]);
      }
    });
    return unsub;
  }, [roomId, playerId]);

  const isMyTurn = room?.currentTurn === playerId;

  const handleRoll = useCallback(async () => {
    if (!isMyTurn || rolling || room?.diceRolled) return;
    setRolling(true);
    playDiceRoll();
    if (navigator.vibrate) navigator.vibrate([40]);
    try {
      await rollDice(roomId, playerId);
    } catch (e) {
      showToast('Failed to roll dice', 'error');
    }
    setTimeout(() => setRolling(false), 600);
  }, [isMyTurn, rolling, room?.diceRolled, roomId, playerId]);

  const handleTokenClick = useCallback(async (tokenIdx) => {
    if (!validMoves.includes(tokenIdx)) return;
    if (!room?.diceValue || !room?.gameState) return;

    const result = computeMove(
      room.gameState,
      playerId,
      tokenIdx,
      room.diceValue,
      room.players
    );

    try {
      await moveToken(
        roomId,
        playerId,
        tokenIdx,
        result.newGameState.tokens[playerId][tokenIdx],
        { score: result.newGameState.scores[playerId], nextTurn: result.nextTurn }
      );

      // Sound + haptic feedback
      if (result.captured) {
        playCapture();
        navigator.vibrate?.([50, 30, 50]);
        showToast('Token captured! 🎯', 'success');
      } else if (result.finished) {
        playTokenHome();
        navigator.vibrate?.([30, 20, 60]);
        showToast('Token reached home! 🏠', 'success');
      } else {
        playTokenMove();
        navigator.vibrate?.([25]);
      }

      if (result.extraTurn && !result.captured && !result.finished) {
        showToast('Rolled 6 — roll again!', 'info');
      }

    } catch (e) {
      showToast('Move failed', 'error');
    }
    setValidMoves([]);
  }, [validMoves, room, playerId, roomId]);

  if (!room) {
    return (
      <div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{
          width: 40, height: 40,
          border: '3px solid rgba(59,130,246,0.2)',
          borderTop: '3px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <div style={{ color: '#64748b', fontSize: 14 }}>Loading game...</div>
      </div>
    );
  }

  const players = Object.values(room.players || {});
  const currentPlayer = room.players?.[room.currentTurn];
  const myPlayer = room.players?.[playerId];
  const cfg = COLOR_CONFIG[currentPlayer?.color] || COLOR_CONFIG.red;

  // ── Winner Screen ──────────────────────────────────────
  if (winner) {
    const winnerPlayer = room.players?.[winner];
    const isIWinner = winner === playerId;
    const winCfg = COLOR_CONFIG[winnerPlayer?.color] || COLOR_CONFIG.red;

    return (
      <div
        className="page-enter"
        style={{
          height: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          textAlign: 'center',
        }}
      >
        {/* Glow */}
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none',
          background: `radial-gradient(circle at 50% 40%, ${winCfg.glow} 0%, transparent 65%)`,
        }} />

        <div style={{ fontSize: 80, marginBottom: 16, position: 'relative' }}>
          {isIWinner ? '🏆' : '🎮'}
        </div>
        <h1 style={{
          fontSize: 'clamp(28px, 8vw, 48px)',
          fontWeight: 800,
          color: winCfg.bg,
          marginBottom: 8,
          textShadow: `0 0 40px ${winCfg.glow}`,
          position: 'relative',
        }}>
          {isIWinner ? 'You Won!' : `${winnerPlayer?.name || 'Unknown'} Won!`}
        </h1>
        <p style={{ color: '#64748b', marginBottom: 12, fontSize: 16, position: 'relative' }}>
          {isIWinner ? 'Unbelievable game! 🎉' : 'Better luck next time!'}
        </p>

        {/* Score recap */}
        <div className="glass-card" style={{ padding: '16px 24px', marginBottom: 32, position: 'relative' }}>
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
            {players.map(p => {
              const pcfg = COLOR_CONFIG[p.color] || COLOR_CONFIG.red;
              return (
                <div key={p.id} style={{ textAlign: 'center' }}>
                  <div style={{
                    width: 12, height: 12, borderRadius: '50%',
                    background: pcfg.bg, margin: '0 auto 4px',
                    boxShadow: `0 0 8px ${pcfg.bg}`,
                  }} />
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>{p.name}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>
                    {room.gameState?.scores?.[p.id] || 0}<span style={{ fontSize: 11, color: '#475569' }}>/4</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={onGameEnd}
          style={{
            padding: '18px 48px',
            borderRadius: 16,
            background: `linear-gradient(135deg, ${winCfg.bg}, ${winCfg.bg}bb)`,
            border: 'none',
            color: 'white',
            fontSize: 17,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'Sora, sans-serif',
            boxShadow: `0 0 32px ${winCfg.glow}, 0 8px 24px rgba(0,0,0,0.4)`,
            position: 'relative',
          }}
          onTouchStart={e => e.currentTarget.style.transform = 'scale(0.96)'}
          onTouchEnd={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          Back to Lobby
        </button>
      </div>
    );
  }

  // ── Game Screen ────────────────────────────────────────
  return (
    <div
      className="page-enter"
      style={{
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Top bar */}
      <div style={{
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <button
          onClick={() => setShowExitConfirm(true)}
          style={{
            background: 'rgba(51,65,85,0.4)',
            border: '1px solid rgba(51,65,85,0.5)',
            borderRadius: 10,
            color: '#94a3b8',
            padding: '8px 14px',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'Sora, sans-serif',
            minHeight: 40,
            minWidth: 44,
          }}
        >
          ✕
        </button>

        {/* Turn pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 16px',
          borderRadius: 20,
          background: cfg.dim,
          border: `1px solid ${cfg.bg}55`,
          boxShadow: isMyTurn ? `0 0 20px ${cfg.glow}` : 'none',
          transition: 'all 0.4s cubic-bezier(0.16,1,0.3,1)',
        }}>
          <div style={{
            width: 10, height: 10, borderRadius: '50%',
            background: cfg.bg,
            boxShadow: `0 0 8px ${cfg.bg}`,
            animation: isMyTurn ? 'statusPulse 1.5s ease-in-out infinite' : 'none',
          }} />
          <span style={{ color: '#f1f5f9', fontSize: 14, fontWeight: 700 }}>
            {isMyTurn ? '✦ Your Turn' : `${currentPlayer?.name || '?'}'s Turn`}
          </span>
        </div>

        {/* My score */}
        <div style={{
          background: 'rgba(30,41,59,0.7)',
          border: '1px solid rgba(51,65,85,0.5)',
          borderRadius: 10,
          padding: '8px 12px',
          fontSize: 13,
          color: '#94a3b8',
          fontWeight: 700,
          minHeight: 40,
          display: 'flex',
          alignItems: 'center',
        }}>
          🏠 {room.gameState?.scores?.[playerId] || 0}/4
        </div>
      </div>

      {/* Player chips strip */}
      <div style={{
        display: 'flex',
        gap: 6,
        padding: '0 12px 6px',
        overflowX: 'auto',
        flexShrink: 0,
        scrollbarWidth: 'none',
      }}>
        {players.map((p) => {
          const pcfg = COLOR_CONFIG[p.color] || COLOR_CONFIG.red;
          const isActive = p.id === room.currentTurn;
          const isMe = p.id === playerId;
          return (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 20,
                background: isActive ? pcfg.dim : 'rgba(30,41,59,0.35)',
                border: `1px solid ${isActive ? pcfg.bg + '77' : 'rgba(51,65,85,0.25)'}`,
                transition: 'all 0.35s cubic-bezier(0.16,1,0.3,1)',
                flexShrink: 0,
                boxShadow: isActive ? `0 0 14px ${pcfg.glow}` : 'none',
              }}
            >
              <div style={{
                width: 7, height: 7, borderRadius: '50%',
                background: pcfg.bg, boxShadow: `0 0 5px ${pcfg.bg}`,
              }} />
              <span style={{
                fontSize: 11, fontWeight: isActive ? 700 : 500,
                color: isActive ? '#f1f5f9' : '#64748b',
                maxWidth: 60, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {isMe ? 'You' : p.name}
              </span>
              <span style={{ fontSize: 10, color: isActive ? '#94a3b8' : '#334155', fontWeight: 600 }}>
                {room.gameState?.scores?.[p.id] || 0}
              </span>
            </div>
          );
        })}
      </div>

      {/* Board */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2px 8px',
        minHeight: 0,
      }}>
        <div style={{
          width: '100%',
          maxWidth: 460,
          maxHeight: '100%',
          aspectRatio: '1',
        }}>
          <LudoBoard
            gameState={room.gameState}
            players={room.players || {}}
            currentTurn={room.currentTurn}
            diceValue={room.diceValue}
            myPlayerId={playerId}
            onTokenClick={handleTokenClick}
            validMoves={validMoves}
          />
        </div>
      </div>

      {/* Dice controls */}
      <div style={{
        padding: '8px 20px',
        paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
        flexShrink: 0,
        display: 'flex',
        justifyContent: 'center',
      }}>
        <Dice
          value={room.diceValue}
          onRoll={handleRoll}
          canRoll={isMyTurn && !room.diceRolled}
          rolling={rolling}
        />
      </div>

      {/* Exit confirmation modal */}
      {showExitConfirm && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: 24,
          animation: 'fadeIn 0.2s ease',
        }}>
          <div className="glass-card" style={{ padding: 28, maxWidth: 320, width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🚪</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: '#f1f5f9' }}>Leave Game?</h3>
            <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 1.5 }}>
              You'll forfeit the match and your tokens will be removed.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setShowExitConfirm(false)}
                style={{
                  flex: 1, padding: 14, borderRadius: 12,
                  background: 'rgba(51,65,85,0.4)', border: '1px solid rgba(51,65,85,0.5)',
                  color: '#94a3b8', fontSize: 15, fontWeight: 600, cursor: 'pointer',
                  fontFamily: 'Sora, sans-serif', minHeight: 50,
                }}
              >
                Stay
              </button>
              <button
                onClick={async () => { await leaveRoom(roomId, playerId); onLeaveRoom(); }}
                style={{
                  flex: 1, padding: 14, borderRadius: 12,
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  border: 'none', color: 'white', fontSize: 15, fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'Sora, sans-serif',
                  boxShadow: '0 0 20px rgba(239,68,68,0.4)', minHeight: 50,
                }}
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
