// src/games/ludo/ludoLogic.js
// ─────────────────────────────────────────────────
// Standard Ludo rules engine
// ─────────────────────────────────────────────────

// Color start indices on the 52-square outer track
export const COLOR_START = { red: 0, blue: 13, green: 26, yellow: 39 };

// Safe squares — absolute indices on the outer 52-square path
export const SAFE_SQUARES = [0, 8, 13, 21, 26, 34, 39, 47];

// Total outer path length
export const TOTAL_PATH = 52;

// Home column length (52–56 inclusive → positions 52,53,54,55,56)
// Position 57 = finished/home
export const HOME_COLUMN_LENGTH = 5;
export const FINISHED_POS = 57;

// ─── Token movement helpers ────────────────────

/**
 * Can a token move given the dice value?
 * pos: -1 = base, 0–51 = outer track (relative), 52–56 = home col, 57 = done
 */
export function canTokenMove(pos, diceValue) {
  if (pos === FINISHED_POS) return false;          // already done
  if (pos === -1) return diceValue === 6;           // only 6 leaves base
  const newPos = pos + diceValue;
  if (newPos > FINISHED_POS) return false;          // would overshoot
  return true;
}

/** Get new token position after applying diceValue */
export function getNewPosition(pos, diceValue) {
  if (pos === -1 && diceValue === 6) return 0;      // enter board at relative 0
  return pos + diceValue;
}

/**
 * Convert a player's relative token position → absolute board index (0–51).
 * Returns -1 for base, 200+ for home column, 999 for finished.
 */
export function getAbsolutePosition(relativePos, colorIndex) {
  if (relativePos < 0) return -1;
  if (relativePos >= FINISHED_POS) return 999;
  if (relativePos >= 52) {
    // Home column — encode as 200 + colorIndex*10 + step
    return 200 + colorIndex * 10 + (relativePos - 52);
  }
  const starts = [0, 13, 26, 39];
  return (relativePos + starts[colorIndex]) % TOTAL_PATH;
}

/** Return list of token indices that have valid moves */
export function getValidMoves(tokens, diceValue, playerId, playerColor, allPlayers) {
  const playerTokens = tokens[playerId] || [-1, -1, -1, -1];
  const valid = [];
  playerTokens.forEach((pos, idx) => {
    if (canTokenMove(pos, diceValue)) valid.push(idx);
  });
  return valid;
}

/**
 * Compute the full game state transition after a move.
 * Returns { newGameState, nextTurn, captured, extraTurn, finished }
 */
export function computeMove(gameState, playerId, tokenIndex, diceValue, players) {
  // Deep clone
  const newState = JSON.parse(JSON.stringify(gameState));
  const playerTokens = newState.tokens[playerId];

  const colorIndex = Object.values(players).find(p => p.id === playerId)?.colorIndex ?? 0;
  const oldPos = playerTokens[tokenIndex];
  const newPos = getNewPosition(oldPos, diceValue);
  playerTokens[tokenIndex] = newPos >= FINISHED_POS ? FINISHED_POS : newPos;

  let finished = false;
  if (playerTokens[tokenIndex] === FINISHED_POS) {
    newState.scores[playerId] = (newState.scores[playerId] || 0) + 1;
    finished = true;
  }

  // ── Capture check ──
  let captured = false;
  const movingAbsPos = getAbsolutePosition(newPos, colorIndex);

  if (movingAbsPos >= 0 && movingAbsPos < 200 && !SAFE_SQUARES.includes(movingAbsPos)) {
    Object.entries(newState.tokens).forEach(([pid, pTokens]) => {
      if (pid === playerId) return;
      const oppColorIndex = Object.values(players).find(p => p.id === pid)?.colorIndex ?? 0;
      pTokens.forEach((oppPos, oppIdx) => {
        if (oppPos < 0 || oppPos >= 52) return; // base or home column — can't capture
        const oppAbsPos = getAbsolutePosition(oppPos, oppColorIndex);
        if (oppAbsPos === movingAbsPos) {
          newState.tokens[pid][oppIdx] = -1; // send to base
          captured = true;
        }
      });
    });
  }

  // ── Check win ──
  const doneCount = playerTokens.filter(t => t === FINISHED_POS).length;
  if (doneCount === 4) newState.winner = playerId;

  // ── Next turn ──
  const extraTurn = (diceValue === 6 || captured) && !newState.winner;
  const playerIds = Object.keys(newState.tokens);
  const currentIdx = playerIds.indexOf(playerId);
  const nextTurn = extraTurn
    ? playerId
    : playerIds[(currentIdx + 1) % playerIds.length];

  return { newGameState: newState, nextTurn, captured, extraTurn, finished };
}

// ── Color metadata ────────────────────────────

export const PLAYER_COLORS = {
  red:    { name: 'Red',    bg: '#ef4444', dim: '#7f1d1d', glow: 'rgba(239,68,68,0.4)'  },
  blue:   { name: 'Blue',   bg: '#3b82f6', dim: '#1e3a8a', glow: 'rgba(59,130,246,0.4)' },
  green:  { name: 'Green',  bg: '#22c55e', dim: '#14532d', glow: 'rgba(34,197,94,0.4)'  },
  yellow: { name: 'Yellow', bg: '#eab308', dim: '#78350f', glow: 'rgba(234,179,8,0.4)'  },
};
