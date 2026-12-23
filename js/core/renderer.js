import { TILE_SIZE, GRID_COLS, GRID_ROWS, CANVAS_WIDTH, CANVAS_HEIGHT, isBuildableTile } from './pathfinding.js';
import { MAP_THEMES } from '../data/stages.js';
import { RARITIES } from '../data/rarities.js';
import { getUnitSpriteCanvas, getEnemySpriteCanvas } from './spriteEngine.js';

const UNIT_VFX = {
  rukia: 'frost', uryu: 'arrows', ichigo: 'crescent', byakuya: 'petals', aizen: 'gravity',
  sakura: 'impact', kakashi: 'lightning', naruto: 'spiral', sasuke: 'blackFlame', madara: 'meteor',
  nobara: 'nails', yuji: 'blackFlash', megumi: 'shadow', gojo: 'void', sukuna: 'cleave',
  nami: 'thundercloud', zoro: 'tripleSlash', luffy: 'fist', law: 'room', kaido: 'dragon',
  shinobu: 'butterfly', zenitsu: 'thunder', tanjiro: 'sunFlame', rengoku: 'flame', yoriichi: 'sun'
};

export class BattleRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
  }

  drawAttackShape(ctx, unit, x, y, target, color, preview = false) {
    const range = unit.range;
    const fallbackTarget = { x: x + range, y };
    const aim = target || fallbackTarget;
    const angle = Math.atan2(aim.y - y, aim.x - x);
    const endX = x + Math.cos(angle) * range;
    const endY = y + Math.sin(angle) * range;
    const fill = preview ? 'rgba(56, 189, 248, 0.09)' : 'rgba(56, 189, 248, 0.12)';

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = fill;
    ctx.lineWidth = preview ? 1.5 : 2;
    ctx.setLineDash(preview ? [6, 5] : [8, 5]);
    if (unit.attackType === 'fullAoe' || unit.attackType === 'circle') {
      ctx.beginPath();
      ctx.arc(x, y, range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (unit.attackType === 'cone') {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, range, angle - 0.75, angle + 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (unit.attackType === 'line') {
      ctx.lineCap = 'butt';
      ctx.lineWidth = 56;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle + Math.PI / 2) * 28, y + Math.sin(angle + Math.PI / 2) * 28);
      ctx.lineTo(endX + Math.cos(angle + Math.PI / 2) * 28, endY + Math.sin(angle + Math.PI / 2) * 28);
      ctx.moveTo(x + Math.cos(angle - Math.PI / 2) * 28, y + Math.sin(angle - Math.PI / 2) * 28);
      ctx.lineTo(endX + Math.cos(angle - Math.PI / 2) * 28, endY + Math.sin(angle - Math.PI / 2) * 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(endX, endY, 4, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Single target and chain units show their acquisition radius. Splash
      // units also mark the impact radius around their current target.
      ctx.beginPath();
      ctx.arc(x, y, range, 0, Math.PI * 2);
      ctx.stroke();
      if (target) {
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
        if (unit.attackType === 'splash') {
          ctx.beginPath();
          ctx.arc(target.x, target.y, 58, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  render(sim, hoverTile, selectedDeckUnit, selectedTowerId) {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    const theme = MAP_THEMES[sim.stage.anime] || MAP_THEMES.soul_blade;

    this.drawMap(ctx, sim, theme);
    this.drawPlacementPreview(ctx, sim, hoverTile, selectedDeckUnit);
    this.drawSupportAuras(ctx, sim);
    this.drawTowers(ctx, sim, selectedTowerId);
    this.drawEnemies(ctx, sim);
    this.drawEffects(ctx, sim);
    this.drawDamageNumbers(ctx, sim);
    this.drawBossHud(ctx, sim);
  }

  drawMap(ctx, sim, theme) {
    const backdrop = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    backdrop.addColorStop(0, theme.groundAlt);
    backdrop.addColorStop(1, theme.ground);
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;
        const isRoad = sim.pathData.roadSet.has(`${c},${r}`);

        if (isRoad) {
          this.drawRoadTile(ctx, sim, theme, c, r, x, y);
        } else {
          this.drawTerrainTile(ctx, theme, c, r, x, y);
        }
      }
    }

    // Spawn Portal & Base Shrine markers
    const start = sim.pathData.waypoints[0];
    const end = sim.pathData.waypoints[sim.pathData.waypoints.length - 1];

    ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.fillRect(start.x - 19, start.y - 19, 38, 38);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(start.x - 19, start.y - 19, 38, 38);
    this.drawGateMarker(ctx, start.x, start.y, '#fb7185', false);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.fillRect(end.x - 19, end.y - 19, 38, 38);
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(end.x - 19, end.y - 19, 38, 38);
    this.drawGateMarker(ctx, end.x, end.y, '#67e8f9', true);
  }

  drawRoadTile(ctx, sim, theme, col, row, x, y) {
    const seed = (col * 31 + row * 19 + col * row * 7) % 23;
    const neighbors = [
      sim.pathData.roadSet.has(`${col - 1},${row}`),
      sim.pathData.roadSet.has(`${col + 1},${row}`),
      sim.pathData.roadSet.has(`${col},${row - 1}`),
      sim.pathData.roadSet.has(`${col},${row + 1}`)
    ];
    ctx.fillStyle = 'rgba(5, 8, 14, 0.3)';
    ctx.fillRect(x, y + TILE_SIZE - 5, TILE_SIZE, 5);
    ctx.fillStyle = theme.pathEdge;
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = theme.path;
    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 5);

    // Broken joints make the route read as paving, earth or city roadway by realm.
    ctx.globalAlpha = 0.26;
    ctx.strokeStyle = theme.pathEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (!neighbors[0] || !neighbors[1]) {
      ctx.moveTo(x + 5, y + 6 + (seed % 7));
      ctx.lineTo(x + 35, y + 6 + (seed % 7));
    }
    if (!neighbors[2] || !neighbors[3]) {
      ctx.moveTo(x + 8 + (seed % 11), y + 5);
      ctx.lineTo(x + 8 + (seed % 11), y + 35);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (theme.motif === 'city') {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
      if ((col + row) % 3 === 0) {
        for (let stripe = 0; stripe < 4; stripe++) ctx.fillRect(x + 5 + stripe * 8, y + 5, 4, 3);
      }
    } else if (theme.motif === 'ocean' && seed % 4 === 0) {
      ctx.fillStyle = 'rgba(255, 231, 168, 0.45)';
      ctx.fillRect(x + 8 + seed % 15, y + 12 + (seed % 9), 7, 2);
    } else if (seed % 3 === 0) {
      ctx.fillStyle = 'rgba(255, 239, 200, 0.14)';
      ctx.fillRect(x + 7 + seed % 15, y + 9 + (seed % 12), 3, 3);
    }
  }

  drawTerrainTile(ctx, theme, col, row, x, y) {
    const seed = (col * 37 + row * 53 + col * row * 11) % 101;
    ctx.fillStyle = seed % 3 === 0 ? theme.groundAlt : theme.ground;
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Soft color patches break up the checkerboard without hiding buildable tiles.
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = theme.decor;
    if (seed % 5 === 0) ctx.fillRect(x + 4 + seed % 13, y + 5 + seed % 17, 15, 10);
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(3, 8, 14, 0.16)';
    ctx.fillRect(1, 38, 38, 2);
    this.drawThemeMotif(ctx, theme, col, row, 0, 0, seed);
    ctx.restore();
  }

  drawThemeMotif(ctx, theme, col, row, x, y, seed) {
    ctx.save();
    ctx.globalAlpha = 0.84;
    ctx.strokeStyle = theme.decor;
    ctx.fillStyle = theme.decor;
    ctx.lineWidth = 1.5;

    if (theme.motif === 'spirit') {
      if (seed % 8 === 0) {
        this.drawPine(ctx, 7 + seed % 16, 19 + seed % 12, '#234b49', '#35716b');
      } else if (seed % 11 === 0) {
        ctx.fillStyle = '#8eacc1';
        ctx.fillRect(7, 8, 26, 24);
        ctx.fillStyle = '#394d62';
        ctx.fillRect(10, 11, 20, 18);
        ctx.fillStyle = '#d3c8ad';
        ctx.fillRect(13, 14, 14, 3);
        ctx.fillRect(16, 20, 9, 9);
        ctx.fillStyle = '#9fd7e8';
        ctx.fillRect(18, 23, 5, 6);
      } else if (seed % 4 === 0) {
        this.drawStone(ctx, seed);
      }
    } else if (theme.motif === 'chakra') {
      if (seed % 6 === 0) this.drawPine(ctx, 7 + seed % 19, 18 + seed % 10, '#244837', '#477b4e');
      else if (seed % 5 === 0) this.drawStone(ctx, seed);
      else if (seed % 3 === 0) {
        ctx.fillStyle = '#95a45b';
        ctx.fillRect(7 + seed % 9, 27, 3, 8);
        ctx.fillRect(17 + seed % 7, 31, 2, 5);
        ctx.fillRect(27, 24 + seed % 6, 3, 11);
      }
    } else if (theme.motif === 'cursed') {
      if (seed % 7 === 0) {
        ctx.fillStyle = '#292d42';
        ctx.fillRect(5, 6, 30, 29);
        ctx.fillStyle = '#485168';
        ctx.fillRect(8, 8, 24, 23);
        ctx.fillStyle = seed % 2 ? '#ff6eae' : '#79efff';
        for (let window = 0; window < 3; window++) ctx.fillRect(10 + window * 8, 11, 4, 3);
        ctx.fillRect(9, 17, 5, 4);
        ctx.fillRect(26, 22, 5, 4);
      } else if (seed % 4 === 0) {
        ctx.fillStyle = '#657084';
        ctx.fillRect(6, 28, 28, 4);
        ctx.fillStyle = '#dbe6ed';
        ctx.fillRect(9, 29, 5, 2);
        ctx.fillRect(20, 29, 5, 2);
      } else if (seed % 3 === 0) {
        ctx.strokeStyle = '#a855f7';
        ctx.beginPath();
        ctx.moveTo(6, 31); ctx.lineTo(15, 23); ctx.lineTo(20, 28); ctx.lineTo(31, 17);
        ctx.stroke();
      }
    } else if (theme.motif === 'ocean') {
      if (seed % 7 === 0) {
        ctx.fillStyle = '#795536';
        ctx.fillRect(5, 7, 30, 26);
        ctx.fillStyle = '#bd8850';
        ctx.fillRect(8, 9, 24, 20);
        ctx.fillStyle = '#563d33';
        for (let plank = 0; plank < 4; plank++) ctx.fillRect(8, 12 + plank * 5, 24, 1);
        ctx.fillRect(11, 9, 2, 20);
        ctx.fillRect(27, 9, 2, 20);
      } else if (seed % 5 === 0) {
        ctx.fillStyle = '#69594a';
        ctx.fillRect(8, 25, 21, 10);
        ctx.fillStyle = '#a99577';
        ctx.fillRect(10, 23, 19, 10);
        ctx.fillStyle = '#526f62';
        ctx.fillRect(21, 24, 8, 9);
      } else if (seed % 3 === 0) {
        ctx.fillStyle = '#d6c38f';
        ctx.fillRect(4 + seed % 16, 8 + seed % 17, 14, 3);
        ctx.fillRect(10 + seed % 11, 15 + seed % 13, 8, 2);
      }
    } else if (theme.motif === 'wisteria') {
      if (seed % 6 === 0) this.drawPine(ctx, 7 + seed % 18, 18 + seed % 13, '#293f3e', '#536854');
      if (seed % 5 === 0) {
        ctx.fillStyle = '#583d65';
        ctx.fillRect(9, 22, 22, 12);
        ctx.fillStyle = '#9868a3';
        for (let bloom = 0; bloom < 4; bloom++) ctx.fillRect(11 + bloom * 5, 25 + (bloom % 2) * 3, 3, 3);
      }
    }

    if (seed % 13 === 0 && theme.motif !== 'city') {
      ctx.fillStyle = '#f8dfa2';
      ctx.fillRect(29, 7, 3, 11);
      ctx.fillStyle = theme.decor;
      ctx.fillRect(26, 10, 9, 7);
      ctx.fillStyle = '#151820';
      ctx.fillRect(28, 12, 5, 3);
    }

    ctx.restore();
  }

  drawPine(ctx, cx, cy, dark, light) {
    ctx.fillStyle = 'rgba(5, 12, 14, 0.28)';
    ctx.fillRect(cx - 12, cy + 12, 25, 5);
    ctx.fillStyle = '#594634';
    ctx.fillRect(cx - 2, cy + 4, 5, 12);
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 15);
    ctx.lineTo(cx - 15, cy + 7);
    ctx.lineTo(cx + 15, cy + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx - 9, cy + 5);
    ctx.lineTo(cx + 9, cy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 235, 194, 0.28)';
    ctx.fillRect(cx - 1, cy - 5, 3, 3);
  }

  drawStone(ctx, seed) {
    ctx.fillStyle = 'rgba(3, 8, 14, 0.25)';
    ctx.fillRect(8, 26, 23, 8);
    ctx.fillStyle = '#59616d';
    ctx.fillRect(7, 19 + seed % 4, 24, 12);
    ctx.fillStyle = '#858b8f';
    ctx.fillRect(10, 16 + seed % 4, 18, 12);
    ctx.fillStyle = '#aeb4ad';
    ctx.fillRect(14, 18 + seed % 4, 6, 3);
    ctx.fillStyle = '#424a53';
    ctx.fillRect(19, 25, 8, 3);
  }

  drawGateMarker(ctx, cx, cy, color, portal) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = color;
    ctx.shadowBlur = portal ? 16 : 9;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (portal) {
      ctx.ellipse(0, -1, 9, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
      ctx.fill();
      ctx.fillStyle = '#cffafe';
      ctx.fillRect(-2, -11, 4, 20);
    } else {
      ctx.moveTo(-11, -9); ctx.lineTo(11, -9);
      ctx.moveTo(-8, -9); ctx.lineTo(-8, 10);
      ctx.moveTo(8, -9); ctx.lineTo(8, 10);
      ctx.moveTo(-12, -13); ctx.lineTo(12, -13);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(-12, -15, 24, 3);
    }
    ctx.restore();
  }

  drawPlacementPreview(ctx, sim, hoverTile, selectedDeckUnit) {
    if (!hoverTile || !selectedDeckUnit) return;
    const { col, row } = hoverTile;
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return;

    const canBuild = isBuildableTile(col, row, sim.pathData, sim.towers);
    const placedSame = sim.towers.filter(t => t.unit.id === selectedDeckUnit.id).length;
    const underLimit = placedSame < selectedDeckUnit.maxPlaced;
    const canAfford = sim.cash >= selectedDeckUnit.cost;
    const valid = canBuild && underLimit && canAfford;

    const cx = col * TILE_SIZE + TILE_SIZE / 2;
    const cy = row * TILE_SIZE + TILE_SIZE / 2;

    ctx.save();
    ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.28)';
    ctx.fillRect(col * TILE_SIZE + 2, row * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.strokeStyle = valid ? '#4ade80' : '#f87171';
    ctx.lineWidth = 2;
    ctx.strokeRect(col * TILE_SIZE + 2, row * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);

    const nearby = sim.enemies.filter(enemy => Math.hypot(enemy.x - cx, enemy.y - cy) <= selectedDeckUnit.range);
    const target = nearby.length ? nearby.reduce((a, b) => a.progress > b.progress ? a : b) : null;
    this.drawAttackShape(ctx, selectedDeckUnit, cx, cy, target, valid ? 'rgba(56, 189, 248, 0.8)' : 'rgba(239, 68, 68, 0.7)', true);

    // Ghost the selected character over the hovered tile so deployment is clear.
    const previewSprite = getUnitSpriteCanvas(selectedDeckUnit.appearance, 'idle', 0);
    ctx.setLineDash([]);
    ctx.globalAlpha = valid ? 0.82 : 0.48;
    ctx.drawImage(previewSprite, cx - 30, cy - 36, 60, 60);
    ctx.restore();
  }

  drawSupportAuras(ctx, sim) {
    for (const t of sim.towers) {
      if (!t.unit.buffAura) continue;
      ctx.save();
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.range, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawTowers(ctx, sim, selectedTowerId) {
    const idleFrame = Math.floor(sim.elapsed * 3) % 2;

    for (const t of sim.towers) {
      const rarityCfg = RARITIES[t.unit.rarity] || RARITIES.Rare;

      // Show the selected tower's actual attack footprint and current aim.
      if (t.instanceId === selectedTowerId) {
        const inRange = sim.getEnemiesInRange(t);
        const target = inRange.length ? sim.pickTarget(t, inRange) : null;
        this.drawAttackShape(ctx, t.unit, t.x, t.y, target, '#38bdf8');
      }

      // Base rarity pedestal
      ctx.fillStyle = 'rgba(9, 12, 22, 0.72)';
      ctx.fillRect(t.x - 16, t.y + 10, 32, 8);
      ctx.strokeStyle = rarityCfg.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(t.x - 16, t.y + 10, 32, 8);

      // Animated sprite
      let animState = 'idle';
      let frame = idleFrame;
      if (t.abilityAnimTimer > 0) {
        animState = 'ability';
        frame = Math.floor(sim.elapsed * 8) % 2;
      } else if (t.attackAnimTimer > 0) {
        animState = 'attack';
        frame = t.attackAnimTimer > 0.14 ? 1 : 2;
      }

      const sprite = getUnitSpriteCanvas(t.unit.appearance, animState, frame);
      const drawSize = 60;
      const half = drawSize / 2;
      ctx.save();
      if (t.facingLeft) {
        ctx.translate(t.x, t.y - 4);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, -half, -half, drawSize, drawSize);
      } else {
        ctx.drawImage(sprite, t.x - half, t.y - half - 4, drawSize, drawSize);
      }
      ctx.restore();

      // Upgrade Tier Pips (1..5)
      for (let i = 0; i < t.tier; i++) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(t.x - 13 + i * 6, t.y + 12, 4, 4);
      }

      // Stunned / Disabled by Boss indicator
      if (t.stunTimer > 0) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
        ctx.fillRect(t.x - 14, t.y - 26, 28, 6);
      }
    }
  }

  drawEnemies(ctx, sim) {
    const frame = Math.floor(sim.elapsed * 4) % 2;
    for (const e of sim.enemies) {
      const sprite = getEnemySpriteCanvas(e, frame);
      const drawSize = e.isBoss ? 44 : 30;

      ctx.save();
      if (e.slowTimer > 0) {
        ctx.filter = 'hue-rotate(155deg) brightness(1.15)';
      } else if (e.burnTimer > 0) {
        ctx.filter = 'sepia(0.6) saturate(2)';
      }
      ctx.drawImage(sprite, e.x - drawSize / 2, e.y - drawSize / 2 - 2, drawSize, drawSize);
      ctx.restore();

      // Stun ring
      if (e.stunTimer > 0) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.strokeRect(e.x - 10, e.y - 22, 20, 4);
      }

      // Enemy HP Bar
      const barW = e.isBoss ? 42 : 26;
      const barH = 4;
      const bx = e.x - barW / 2;
      const by = e.y - drawSize / 2 - 8;
      ctx.fillStyle = '#090b12';
      ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
      const pct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = e.isBoss ? '#f43f5e' : pct > 0.45 ? '#22c55e' : '#f97316';
      ctx.fillRect(bx, by, barW * pct, barH);
    }
  }

  drawEffects(ctx, sim) {
    for (const fx of sim.effects) {
      const alpha = Math.max(0, fx.ttl / fx.maxTtl);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.color || '#38bdf8';
      ctx.fillStyle = fx.color || '#38bdf8';

      if (fx.kind === 'ring') {
        const radius = fx.radius * (1 - alpha * 0.4);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.kind === 'beam') {
        ctx.lineWidth = fx.width || 6;
        ctx.beginPath();
        ctx.moveTo(fx.x1, fx.y1);
        ctx.lineTo(fx.x2, fx.y2);
        ctx.stroke();
      } else if (fx.kind === 'chain') {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(fx.points[0].x, fx.points[0].y);
        for (let i = 1; i < fx.points.length; i++) {
          ctx.lineTo(fx.points[i].x, fx.points[i].y);
        }
        ctx.stroke();
      } else if (fx.kind === 'slash') {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 24, fx.angle - 0.8, fx.angle + 0.8);
        ctx.stroke();
      } else if (fx.kind === 'signature') {
        this.drawSignatureVfx(ctx, fx, alpha);
      }
      ctx.restore();
    }
  }

  drawSignatureVfx(ctx, fx, alpha) {
    const style = UNIT_VFX[fx.unitId];
    if (!style) return;
    const x = fx.targetX;
    const y = fx.targetY;
    const angle = Math.atan2(y - fx.y, x - fx.x);
    const size = fx.ability ? 1.45 : 1;
    const r = 16 * size;
    const color = fx.color || '#38bdf8';
    const pale = '#fff7ed';

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha *= alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = fx.ability ? 3 : 2;

    const ray = (a, inner, outer) => {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    };
    const ring = (radius, start = 0, end = Math.PI * 2) => {
      ctx.beginPath();
      ctx.arc(0, 0, radius, start, end);
      ctx.stroke();
    };
    const diamond = (px, py, radius) => {
      ctx.beginPath();
      ctx.moveTo(px, py - radius);
      ctx.lineTo(px + radius * 0.65, py);
      ctx.lineTo(px, py + radius);
      ctx.lineTo(px - radius * 0.65, py);
      ctx.closePath();
      ctx.fill();
    };

    if (style === 'crescent' || style === 'tripleSlash' || style === 'sunFlame' || style === 'flame') {
      const count = style === 'tripleSlash' ? 3 : style === 'sunFlame' ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 0.32;
        ctx.beginPath();
        ctx.arc(0, 0, r + i * 3, -1.05 + offset, 1.05 + offset);
        ctx.stroke();
      }
      if (style === 'flame' || style === 'sunFlame') {
        for (let i = 0; i < 5; i++) ray(-0.9 + i * 0.45, r * 0.6, r + 10 + (i % 2) * 5);
      }
    } else if (style === 'frost' || style === 'sun') {
      ring(r * 0.65);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ray(a, r * 0.72, r + (style === 'sun' ? 13 : 8));
        if (style === 'frost') {
          ray(a + 0.36, r * 0.95, r * 1.18);
          ray(a - 0.36, r * 0.95, r * 1.18);
        }
      }
      ctx.fillStyle = pale;
      diamond(0, 0, 4 * size);
    } else if (style === 'petals' || style === 'butterfly') {
      for (let i = 0; i < (style === 'petals' ? 8 : 4); i++) {
        const a = i * Math.PI * 2 / (style === 'petals' ? 8 : 4);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.68;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, style === 'butterfly' ? 4 : 3, style === 'butterfly' ? 8 : 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ring(r * 0.48);
      if (style === 'butterfly') {
        ctx.fillStyle = pale;
        diamond(0, 0, 4);
      }
    } else if (style === 'arrows' || style === 'nails') {
      const amount = style === 'arrows' ? 3 : 4;
      for (let i = 0; i < amount; i++) {
        const offset = (i - (amount - 1) / 2) * 7;
        ctx.beginPath();
        ctx.moveTo(-r * 1.35, offset - 4);
        ctx.lineTo(r * 0.75, offset);
        ctx.lineTo(r * 0.25, offset - 4);
        ctx.moveTo(r * 0.75, offset);
        ctx.lineTo(r * 0.25, offset + 4);
        ctx.stroke();
      }
      if (style === 'nails') {
        ring(r * 0.45);
        ctx.fillStyle = '#fef08a';
        diamond(0, 0, 4);
      }
    } else if (style === 'lightning' || style === 'thunder' || style === 'blackFlash' || style === 'thundercloud') {
      if (style === 'thundercloud') {
        ring(r * 0.48, Math.PI, Math.PI * 2);
        ctx.beginPath();
        ctx.moveTo(-r, 0); ctx.lineTo(-r * 0.5, -r * 0.2); ctx.lineTo(0, 0); ctx.lineTo(r * 0.4, -r * 0.2); ctx.lineTo(r, 0);
        ctx.stroke();
      }
      const bolts = style === 'thundercloud' ? 1 : style === 'blackFlash' ? 3 : 2;
      for (let i = 0; i < bolts; i++) {
        const offset = (i - (bolts - 1) / 2) * 8;
        ctx.beginPath();
        ctx.moveTo(-r * 1.15, offset - 7);
        ctx.lineTo(-r * 0.35, offset - 2);
        ctx.lineTo(-r * 0.6, offset + 4);
        ctx.lineTo(r * 0.85, offset - 6);
        ctx.stroke();
      }
      if (style === 'blackFlash') {
        ctx.strokeStyle = pale;
        ring(5);
      }
    } else if (style === 'gravity' || style === 'room' || style === 'void') {
      ring(r);
      ring(r * 0.62, -0.75, Math.PI * 1.15);
      ring(r * 0.32, Math.PI * 0.1, Math.PI * 1.35);
      if (style === 'room') {
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
        for (let i = -1; i <= 1; i++) ray(i * Math.PI / 2 + 0.4, r * 0.9, r * 1.1);
      } else if (style === 'void') {
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath(); ctx.arc(0, 0, 5 * size, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = pale; ring(4 * size);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(0, 0, 5 * size, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = pale; ring(3 * size);
      }
    } else if (style === 'impact' || style === 'fist') {
      for (let i = 0; i < 8; i++) ray(i * Math.PI / 4, r * 0.38, r + (i % 2) * 5);
      if (style === 'fist') {
        ctx.lineWidth = 5;
        ctx.strokeRect(-r * 0.48, -r * 0.42, r * 0.95, r * 0.84);
      } else {
        ctx.lineWidth = 3;
        ctx.strokeRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24);
      }
    } else if (style === 'spiral') {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.28 + i * 0.22), i * 1.6, i * 1.6 + Math.PI * 1.25);
        ctx.stroke();
      }
      ctx.fillStyle = pale;
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    } else if (style === 'blackFlame' || style === 'dragon') {
      ctx.beginPath();
      ctx.moveTo(-r * 1.3, 0);
      ctx.bezierCurveTo(-r * 0.5, -r, r * 0.2, r, r * 1.2, -r * 0.15);
      ctx.stroke();
      for (let i = 0; i < 5; i++) ray(-1.05 + i * 0.48, r * 0.42, r + 7 + (i % 2) * 4);
      if (style === 'dragon') {
        ctx.fillStyle = '#fef08a';
        diamond(r * 0.92, -r * 0.12, 5);
      }
    } else if (style === 'meteor') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 1.4); ctx.lineTo(-r * 0.28, -r * 0.48);
      ctx.lineTo(r * 0.32, -r * 0.72); ctx.lineTo(r * 0.9, 0);
      ctx.lineTo(r * 0.18, r * 0.5); ctx.lineTo(-r * 0.68, r * 0.18); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pale; ring(r * 1.18);
    } else if (style === 'shadow') {
      for (let i = 0; i < 3; i++) {
        const offset = (i - 1) * 8;
        ctx.beginPath();
        ctx.moveTo(-r, offset + 8); ctx.lineTo(-r * 0.18, offset + 2);
        ctx.lineTo(r * 0.45, offset - 8); ctx.lineTo(r * 0.15, offset + 1);
        ctx.lineTo(r, offset - 4); ctx.stroke();
      }
    } else if (style === 'cleave') {
      ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(-r, r); ctx.lineTo(r, -r); ctx.stroke();
      ring(r * 0.55);
    }
    ctx.restore();
  }

  drawDamageNumbers(ctx, sim) {
    ctx.save();
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'center';
    for (const dn of sim.damageNumbers) {
      ctx.globalAlpha = Math.max(0, dn.ttl / 0.75);
      ctx.fillStyle = '#000000';
      ctx.fillText(dn.text, dn.x + 1, dn.y + 1);
      ctx.fillStyle = dn.color;
      ctx.fillText(dn.text, dn.x, dn.y);
    }
    ctx.restore();
  }

  drawBossHud(ctx, sim) {
    const boss = sim.enemies.find(e => e.isBoss);
    if (!boss) return;

    const w = 440;
    const x = (CANVAS_WIDTH - w) / 2;
    const y = 12;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 20, 0.88)';
    ctx.fillRect(x, y, w, 30);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, 30);

    const pct = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(x + 6, y + 17, (w - 12) * pct, 8);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${boss.name} ${boss.phaseLabel ? `[${boss.phaseLabel}]` : ''}`, x + 8, y + 13);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`, x + w - 8, y + 13);
    ctx.restore();
  }
}
