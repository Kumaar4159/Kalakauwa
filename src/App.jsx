// src/App.jsx
import React, { useState, useEffect } from 'react';
import Lobby from './components/Lobby';
import Room from './components/Room';
import GameBoard from './components/GameBoard';
import Toast from './components/Toast';
import { generatePlayerId } from './services/roomService';

export default function App() {
  const [screen, setScreen] = useState('lobby'); // lobby | room | game
  const [roomId, setRoomId] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [playerName, setPlayerName] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    // Persist player ID across sessions
    let pid = localStorage.getItem('kk_player_id');
    if (!pid) {
      pid = generatePlayerId();
      localStorage.setItem('kk_player_id', pid);
    }
    setPlayerId(pid);

    const savedName = localStorage.getItem('kk_player_name');
    if (savedName) setPlayerName(savedName);
  }, []);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRoomJoined = (rid, pid, name) => {
    setRoomId(rid);
    setPlayerId(pid);
    setPlayerName(name);
    localStorage.setItem('kk_player_name', name);
    localStorage.setItem('kk_room_id', rid);
    setScreen('room');
  };

  const handleGameStart = () => {
    setScreen('game');
  };

  const handleLeaveRoom = () => {
    setRoomId(null);
    localStorage.removeItem('kk_room_id');
    setScreen('lobby');
    showToast('Left the room', 'info');
  };

  const handleGameEnd = () => {
    setRoomId(null);
    localStorage.removeItem('kk_room_id');
    setScreen('lobby');
  };

  return (
    <div className="noise-overlay" style={{ height: '100dvh', overflow: 'hidden', background: '#0f172a' }}>
      {/* Ambient background blobs */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: '-20%', left: '-10%',
          width: '60vw', height: '60vw', maxWidth: 500,
          background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', bottom: '-20%', right: '-10%',
          width: '60vw', height: '60vw', maxWidth: 500,
          background: 'radial-gradient(circle, rgba(239,68,68,0.07) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', top: '40%', right: '20%',
          width: '40vw', height: '40vw', maxWidth: 300,
          background: 'radial-gradient(circle, rgba(34,197,94,0.05) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
      </div>

      {/* Screen content */}
      <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
        {screen === 'lobby' && (
          <Lobby
            playerId={playerId}
            playerName={playerName}
            onRoomJoined={handleRoomJoined}
            showToast={showToast}
          />
        )}
        {screen === 'room' && (
          <Room
            roomId={roomId}
            playerId={playerId}
            playerName={playerName}
            onGameStart={handleGameStart}
            onLeaveRoom={handleLeaveRoom}
            showToast={showToast}
          />
        )}
        {screen === 'game' && (
          <GameBoard
            roomId={roomId}
            playerId={playerId}
            playerName={playerName}
            onLeaveRoom={handleLeaveRoom}
            onGameEnd={handleGameEnd}
            showToast={showToast}
          />
        )}
      </div>

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
