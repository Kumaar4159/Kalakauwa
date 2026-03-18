// src/services/roomService.js
import { db } from './firebase';
import { ref, set, get, update, onValue, off, remove, serverTimestamp } from 'firebase/database';

const PLAYER_COLORS = ['red', 'blue', 'green', 'yellow'];

export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export function generatePlayerId() {
  return 'p_' + Math.random().toString(36).substr(2, 9);
}

// ── Create room ─────────────────────────────────
export async function createRoom(hostName, playerId) {
  const roomId = generateRoomCode();

  const roomData = {
    id: roomId,
    host: playerId,
    status: 'waiting',
    createdAt: serverTimestamp(),
    currentTurn: null,
    diceValue: null,
    diceRolled: false,
    diceRolledBy: null,
    players: {
      [playerId]: {
        id: playerId,
        name: hostName,
        color: PLAYER_COLORS[0],
        colorIndex: 0,
        isHost: true,
        joinedAt: serverTimestamp(),
      }
    },
    gameState: null,
  };

  await set(ref(db, `rooms/${roomId}`), roomData);
  return { roomId, playerId };
}

// ── Join room ───────────────────────────────────
export async function joinRoom(roomCode, playerName, playerId) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  const snapshot = await get(roomRef);

  if (!snapshot.exists()) throw new Error('Room not found. Check the code and try again.');

  const room = snapshot.val();
  if (room.status !== 'waiting') throw new Error('Game already in progress.');

  const existingPlayers = Object.values(room.players || {});
  if (existingPlayers.length >= 4) throw new Error('Room is full (max 4 players).');

  // Rejoin if already in room
  if (room.players?.[playerId]) return { roomId: roomCode, playerId };

  const colorIndex = existingPlayers.length;

  await update(ref(db, `rooms/${roomCode}/players/${playerId}`), {
    id: playerId,
    name: playerName,
    color: PLAYER_COLORS[colorIndex],
    colorIndex,
    isHost: false,
    joinedAt: serverTimestamp(),
  });

  return { roomId: roomCode, playerId };
}

// ── Listen to room ──────────────────────────────
export function listenToRoom(roomId, callback) {
  const roomRef = ref(db, `rooms/${roomId}`);
  onValue(roomRef, snap => callback(snap.val()));
  return () => off(roomRef);
}

// ── Start game ──────────────────────────────────
export async function startGame(roomId, players) {
  const playerList = Object.values(players);
  const tokens = {};
  const scores = {};

  playerList.forEach(p => {
    tokens[p.id] = [-1, -1, -1, -1];
    scores[p.id] = 0;
  });

  const gameState = { tokens, scores, winner: null };

  await update(ref(db, `rooms/${roomId}`), {
    status: 'playing',
    currentTurn: playerList[0].id,
    diceValue: null,
    diceRolled: false,
    diceRolledBy: null,
    gameState,
  });
}

// ── Roll dice (server-side randomness) ──────────
export async function rollDice(roomId, playerId) {
  const value = Math.floor(Math.random() * 6) + 1;
  await update(ref(db, `rooms/${roomId}`), {
    diceValue: value,
    diceRolled: true,
    diceRolledBy: playerId,
  });
  return value;
}

// ── Move token ──────────────────────────────────
export async function moveToken(roomId, playerId, tokenIndex, newPosition, nextState) {
  const updates = {
    [`gameState/tokens/${playerId}/${tokenIndex}`]: newPosition,
    [`gameState/scores/${playerId}`]: nextState.score,
    currentTurn: nextState.nextTurn,
    diceValue: null,
    diceRolled: false,
    diceRolledBy: null,
  };

  // Check for winner
  if (nextState.winner) {
    updates['gameState/winner'] = nextState.winner;
    updates['status'] = 'finished';
  }

  await update(ref(db, `rooms/${roomId}`), updates);
}

// ── Skip turn ───────────────────────────────────
export async function skipTurn(roomId, nextPlayerId) {
  await update(ref(db, `rooms/${roomId}`), {
    currentTurn: nextPlayerId,
    diceValue: null,
    diceRolled: false,
    diceRolledBy: null,
  });
}

// ── Leave room ──────────────────────────────────
export async function leaveRoom(roomId, playerId) {
  try {
    await remove(ref(db, `rooms/${roomId}/players/${playerId}`));
  } catch (_) {}
}
