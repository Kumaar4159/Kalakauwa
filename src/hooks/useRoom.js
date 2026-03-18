// src/hooks/useRoom.js
import { useState, useEffect, useCallback } from 'react';
import { listenToRoom } from '../services/roomService';

export function useRoom(roomId) {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!roomId) return;
    setLoading(true);

    const unsub = listenToRoom(roomId, (data) => {
      if (data === null) {
        setError('Room not found or was deleted');
      } else {
        setRoom(data);
        setError(null);
      }
      setLoading(false);
    });

    return unsub;
  }, [roomId]);

  const players = room ? Object.values(room.players || {}) : [];
  const playerMap = room?.players || {};

  return { room, loading, error, players, playerMap };
}
