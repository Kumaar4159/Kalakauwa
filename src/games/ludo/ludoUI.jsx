// src/games/ludo/ludoUI.jsx
// ─────────────────────────────────────────────────
// Ludo board — 15×15 grid rendered with CSS grid
// ─────────────────────────────────────────────────
import React, { useMemo } from 'react';
import { SAFE_SQUARES, FINISHED_POS } from './ludoLogic';

// ── Board path: exactly 52 squares ─────────────
// Color start indices: red=0, blue=13, green=26, yellow=39
const BOARD_PATH = [
  // 0–5  : Red entry — left-center col going up
  [13,6],[12,6],[11,6],[10,6],[9,6],[8,6],
  // 6–11 : Left row going left
  [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
  // 12   : Corner turn
  [7,0],
  // 13–17: Blue entry — left side going up
  [6,0],[5,0],[4,0],[3,0],[2,0],
  // 18   : Top-left corner
  [1,0],
  // 19–23: Top row going right
  [1,1],[1,2],[1,3],[1,4],[1,5],
  // 24–25: Top-center
  [0,6],[0,7],
  // 26–31: Green entry — top-center col going down
  [0,8],[1,8],[2,8],[3,8],[4,8],[5,8],
  // 32   : Right-turn corner
  [6,8],
  // 33–38: Right row going right
  [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
  // 39   : Right-side corner
  [7,14],
  // 40–44: Yellow entry — right side going down
  [8,14],[9,14],[10,14],[11,14],[12,14],
  // 45   : Bottom-right corner
  [13,14],
  // 46–50: Bottom row going left
  [14,14],[14,13],[14,12],[14,11],[14,10],
  // 51   : Bottom re-entry
  [14,8],
];

// Home columns — 5 steps going inward to center (positions 52–56)
const HOME_COLS = {
  red:    [[13,7],[12,7],[11,7],[10,7],[9,7]],
  blue:   [[7,1],[7,2],[7,3],[7,4],[7,5]],
  green:  [[1,7],[2,7],[3,7],[4,7],[5,7]],
  yellow: [[7,13],[7,12],[7,11],[7,10],[7,9]],
};

// Token circles inside each home zone (4 tokens per player)
const HOME_TOKEN_SPOTS = {
  red:    [[11,1],[11,4],[13,1],[13,4]],
  blue:   [[1,1],[1,4],[4,1],[4,4]],
  green:  [[1,10],[1,13],[4,10],[4,13]],
  yellow: [[11,10],[11,13],[13,10],[13,13]],
};

const COLOR_HEX = { red:'#ef4444', blue:'#3b82f6', green:'#22c55e', yellow:'#eab308' };

// Absolute path index → safe?
const SAFE_SET = new Set(SAFE_SQUARES);

// ─────────────────────────────────────────────────
export default function LudoBoard({ gameState, players, currentTurn, myPlayerId, onTokenClick, validMoves }) {
  const playerList = useMemo(() => Object.values(players || {}), [players]);

  // Build cell-key → list of tokens
  const tokensByCell = useMemo(() => {
    const result = {};
    if (!gameState?.tokens) return result;

    playerList.forEach((player) => {
      const tokens = gameState.tokens[player.id] || [-1,-1,-1,-1];
      const colorStart = { red:0, blue:13, green:26, yellow:39 }[player.color] ?? 0;

      tokens.forEach((pos, tokenIdx) => {
        let key;
        if (pos === -1) {
          // In home base
          const spot = HOME_TOKEN_SPOTS[player.color]?.[tokenIdx];
          if (spot) key = `${spot[0]},${spot[1]}`;
        } else if (pos >= FINISHED_POS) {
          key = '7,7'; // center
        } else if (pos >= 52) {
          // Home column
          const hcPos = HOME_COLS[player.color]?.[pos - 52];
          if (hcPos) key = `${hcPos[0]},${hcPos[1]}`;
        } else {
          // Outer track
          const absIdx = (pos + colorStart) % BOARD_PATH.length;
          const cell = BOARD_PATH[absIdx];
          if (cell) key = `${cell[0]},${cell[1]}`;
        }
        if (key) {
          if (!result[key]) result[key] = [];
          result[key].push({ player, tokenIdx, pos });
        }
      });
    });
    return result;
  }, [gameState, playerList]);

  // Build grid descriptor
  const grid = useMemo(() => {
    const cells = {};

    // Outer path
    BOARD_PATH.forEach(([r,c], idx) => {
      cells[`${r},${c}`] = { type:'path', pathIndex:idx, isSafe: SAFE_SET.has(idx) };
    });

    // Home columns
    Object.entries(HOME_COLS).forEach(([color, positions]) => {
      positions.forEach(([r,c]) => {
        cells[`${r},${c}`] = { type:'home-col', color };
      });
    });

    // Corner home zones (6×6 minus inner 3×3)
    const zones = [
      { color:'red',    rs:9,  re:14, cs:0,  ce:5  },
      { color:'blue',   rs:0,  re:5,  cs:0,  ce:5  },
      { color:'green',  rs:0,  re:5,  cs:9,  ce:14 },
      { color:'yellow', rs:9,  re:14, cs:9,  ce:14 },
    ];
    zones.forEach(({ color, rs, re, cs, ce }) => {
      for (let r=rs; r<=re; r++) for (let c=cs; c<=ce; c++) {
        const k = `${r},${c}`;
        if (!cells[k]) cells[k] = { type:'home-zone', color };
      }
    });

    // Center 3×3
    for (let r=6;r<=8;r++) for (let c=6;c<=8;c++) {
      cells[`${r},${c}`] = { type:'center' };
    }

    return cells;
  }, []);

  const GRID = 15;

  return (
    <div style={{
      display:'grid',
      gridTemplateColumns:`repeat(${GRID},1fr)`,
      gridTemplateRows:`repeat(${GRID},1fr)`,
      width:'100%', aspectRatio:'1',
      borderRadius:10,
      overflow:'hidden',
      border:'2px solid rgba(51,65,85,0.9)',
      boxShadow:'0 0 60px rgba(0,0,0,0.6), inset 0 0 40px rgba(0,0,0,0.3)',
    }}>
      {Array.from({length:GRID}, (_,row) =>
        Array.from({length:GRID}, (_,col) => {
          const key = `${row},${col}`;
          const cell = grid[key] || { type:'empty' };
          const cellTokens = tokensByCell[key] || [];
          return (
            <Cell
              key={key}
              row={row} col={col}
              cell={cell}
              tokens={cellTokens}
              currentTurn={currentTurn}
              myPlayerId={myPlayerId}
              validMoves={validMoves}
              onTokenClick={onTokenClick}
            />
          );
        })
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────
function Cell({ row, col, cell, tokens, currentTurn, myPlayerId, validMoves, onTokenClick }) {

  const bg = useMemo(() => {
    if (cell.type === 'center') return '#0f172a';
    if (cell.type === 'home-zone') {
      const alpha = { red:'rgba(239,68,68,0.13)', blue:'rgba(59,130,246,0.13)', green:'rgba(34,197,94,0.13)', yellow:'rgba(234,179,8,0.13)' };
      return alpha[cell.color] || '#0f172a';
    }
    if (cell.type === 'home-col') {
      const alpha = { red:'rgba(239,68,68,0.28)', blue:'rgba(59,130,246,0.28)', green:'rgba(34,197,94,0.28)', yellow:'rgba(234,179,8,0.28)' };
      return alpha[cell.color] || '#111827';
    }
    if (cell.type === 'path') return cell.isSafe ? 'rgba(255,255,255,0.055)' : 'rgba(15,23,42,0.85)';
    return 'rgba(15,23,42,0.92)';
  }, [cell]);

  const border = cell.isSafe ? 'rgba(255,255,255,0.12)' : 'rgba(51,65,85,0.25)';

  // Home spot circles
  const homeSpotColor = useMemo(() => {
    if (cell.type !== 'home-zone') return null;
    for (const [color, spots] of Object.entries(HOME_TOKEN_SPOTS)) {
      if (spots.some(([r,c]) => r===row && c===col)) return color;
    }
    return null;
  }, [cell, row, col]);

  const isCenter = cell.type === 'center';
  const centerMeta = useMemo(() => {
    if (!isCenter) return null;
    // Map center cells to triangle colors
    if (row===6 && col===6) return { triangle:'bottom-right', color:'#ef4444' };
    if (row===6 && col===8) return { triangle:'bottom-left', color:'#3b82f6' };
    if (row===8 && col===6) return { triangle:'top-right', color:'#22c55e' };
    if (row===8 && col===8) return { triangle:'top-left', color:'#eab308' };
    if (row===7 && col===7) return { star: true };
    return null;
  }, [isCenter, row, col]);

  return (
    <div style={{
      background: bg,
      border: `0.5px solid ${border}`,
      display:'flex', alignItems:'center', justifyContent:'center',
      position:'relative', overflow:'hidden',
    }}>
      {/* Center triangles */}
      {centerMeta?.triangle && <Triangle color={centerMeta.color} dir={centerMeta.triangle} />}
      {centerMeta?.star && <span style={{ fontSize:'55%', color:'rgba(255,255,255,0.7)', zIndex:2 }}>★</span>}

      {/* Empty home spot ring */}
      {homeSpotColor && tokens.length === 0 && (
        <div style={{
          width:'65%', height:'65%', borderRadius:'50%',
          border:`1.5px solid ${COLOR_HEX[homeSpotColor]}44`,
          background:`${COLOR_HEX[homeSpotColor]}0d`,
        }} />
      )}

      {/* Safe star */}
      {cell.isSafe && tokens.length === 0 && (
        <span style={{ fontSize:'50%', color:'rgba(255,255,255,0.35)', userSelect:'none', pointerEvents:'none' }}>★</span>
      )}

      {/* Tokens */}
      {tokens.map(({ player, tokenIdx, pos }, i) => {
        const isMyToken = player.id === myPlayerId;
        const isMyTurn = currentTurn === myPlayerId;
        const isMoveable = isMyToken && isMyTurn && validMoves?.includes(tokenIdx);
        const color = COLOR_HEX[player.color] || '#888';
        const count = tokens.length;

        // Offset when multiple tokens share a cell
        const offsets = [[-28,-28],[28,-28],[-28,28],[28,28]];
        const off = count > 1 ? offsets[i] || [0,0] : [0,0];
        const size = count > 1 ? '40%' : '68%';

        return (
          <div
            key={`${player.id}-${tokenIdx}`}
            onClick={() => isMoveable && onTokenClick(tokenIdx)}
            style={{
              position:'absolute',
              width: size, height: size,
              borderRadius:'50%',
              background:`radial-gradient(circle at 33% 33%, ${lighten(color)}, ${color})`,
              border:`1.5px solid rgba(255,255,255,0.35)`,
              boxShadow: isMoveable
                ? `0 0 0 2px ${color}88, 0 0 12px ${color}, 0 3px 8px rgba(0,0,0,0.5)`
                : `0 2px 8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.15)`,
              cursor: isMoveable ? 'pointer' : 'default',
              animation: isMoveable ? 'tokenPulse 1s ease-in-out infinite' : 'none',
              zIndex: isMoveable ? 10 : 3,
              transition:'box-shadow 0.2s',
              transform: count > 1
                ? `translate(calc(-50% + ${off[0]}%), calc(-50% + ${off[1]}%))`
                : 'translate(-50%, -50%)',
              left:'50%', top:'50%',
            }}
          />
        );
      })}
    </div>
  );
}

function Triangle({ color, dir }) {
  const clips = {
    'bottom-right': 'polygon(0 0, 100% 50%, 0 100%)',
    'bottom-left':  'polygon(100% 0, 0 50%, 100% 100%)',
    'top-right':    'polygon(0 0, 100% 0, 50% 100%)',
    'top-left':     'polygon(0 100%, 50% 0, 100% 100%)',
  };
  return (
    <div style={{
      position:'absolute', inset:0,
      background: color,
      clipPath: clips[dir],
      opacity: 0.65,
      pointerEvents:'none',
    }} />
  );
}

function lighten(hex) {
  try {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return `rgb(${Math.min(r+70,255)},${Math.min(g+70,255)},${Math.min(b+70,255)})`;
  } catch { return hex; }
}
