import { MAP_LAYOUTS } from '../data/stages.js';

export const TILE_SIZE = 40;
export const GRID_COLS = 20;
export const GRID_ROWS = 12;
export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE;
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE;

export function buildMapPath(layoutName) {
  const rawPoints = MAP_LAYOUTS[layoutName] || MAP_LAYOUTS.serpentine;
  const roadSet = new Set();

  for (let i = 0; i < rawPoints.length - 1; i++) {
    const [c1, r1] = rawPoints[i];
    const [c2, r2] = rawPoints[i + 1];
    const dc = Math.sign(c2 - c1);
    const dr = Math.sign(r2 - r1);
    let c = c1;
    let r = r1;
    roadSet.add(`${c},${r}`);
    while (c !== c2 || r !== r2) {
      c += dc;
      r += dr;
      roadSet.add(`${c},${r}`);
    }
  }

  const waypoints = rawPoints.map(([c, r]) => ({
    x: c * TILE_SIZE + TILE_SIZE / 2,
    y: r * TILE_SIZE + TILE_SIZE / 2
  }));

  let totalLength = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    totalLength += Math.hypot(waypoints[i + 1].x - waypoints[i].x, waypoints[i + 1].y - waypoints[i].y);
  }

  return { roadSet, waypoints, totalLength };
}

export function isBuildableTile(col, row, pathData, placedTowers) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return false;
  if (pathData.roadSet.has(`${col},${row}`)) return false;
  return !placedTowers.some(t => t.col === col && t.row === row);
}

export function pixelToTile(px, py) {
  return {
    col: Math.floor(px / TILE_SIZE),
    row: Math.floor(py / TILE_SIZE)
  };
}
