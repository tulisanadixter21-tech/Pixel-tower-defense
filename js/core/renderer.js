import { TILE_SIZE, GRID_COLS, GRID_ROWS, CANVAS_WIDTH, CANVAS_HEIGHT, isBuildableTile } from './pathfinding.js';
import { MAP_THEMES } from '../data/stages.js';
import { RARITIES } from '../data/rarities.js';
import { getUnitSpriteCanvas, getEnemySpriteCanvas } from './spriteEngine.js';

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
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;
        const isRoad = sim.pathData.roadSet.has(`${c},${r}`);

        if (isRoad) {
          ctx.fillStyle = theme.path;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = theme.pathEdge;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
          // subtle pixel stone stipple
          if ((c + r) % 2 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.05)';
            ctx.fillRect(x + 10, y + 10, 4, 4);
            ctx.fillRect(x + 26, y + 24, 4, 4);
          }
        } else {
          ctx.fillStyle = (c + r) % 2 === 0 ? theme.ground : theme.groundAlt;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          this.drawThemeMotif(ctx, theme, c, r, x, y);
          // Anime pixel landmark accents on edges
          if ((c === 0 || c === GRID_COLS - 1) && (r === 0 || r === GRID_ROWS - 1)) {
            ctx.fillStyle = theme.decor;
            ctx.fillRect(x + 14, y + 14, 12, 12);
            ctx.fillStyle = '#0b0e18';
            ctx.fillRect(x + 17, y + 17, 6, 6);
          }
        }
      }
    }

    // Spawn Portal & Base Shrine markers
    const start = sim.pathData.waypoints[0];
    const end = sim.pathData.waypoints[sim.pathData.waypoints.length - 1];

    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.fillRect(start.x - 16, start.y - 16, 32, 32);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(start.x - 16, start.y - 16, 32, 32);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(end.x - 16, end.y - 16, 32, 32);
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(end.x - 16, end.y - 16, 32, 32);
  }

  drawThemeMotif(ctx, theme, col, row, x, y) {
    const seed = (col * 17 + row * 11 + col * row * 3) % 19;
    ctx.save();
    ctx.globalAlpha = 0.17;
    ctx.strokeStyle = theme.decor;
    ctx.fillStyle = theme.decor;
    ctx.lineWidth = 2;

    if (theme.motif === 'spirit' && seed % 4 === 0) {
      const px = x + 10 + (seed % 4) * 5;
      const py = y + 12 + ((seed * 3) % 4) * 4;
      ctx.beginPath();
      ctx.moveTo(px, py - 4);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 4);
      ctx.lineTo(px - 4, py);
      ctx.closePath();
      ctx.fill();
    } else if (theme.motif === 'chakra' && seed % 7 === 0) {
      const cx = x + 20;
      const cy = y + 20;
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 7);
      ctx.lineTo(cx + 8, cy + 8);
      ctx.moveTo(cx + 8, cy - 8);
      ctx.lineTo(cx - 8, cy + 8);
      ctx.moveTo(cx, cy - 11);
      ctx.lineTo(cx, cy + 11);
      ctx.stroke();
    } else if (theme.motif === 'cursed' && seed % 6 === 0) {
      ctx.beginPath();
      ctx.moveTo(x + 9, y + 7);
      ctx.lineTo(x + 14, y + 15);
      ctx.lineTo(x + 10, y + 21);
      ctx.lineTo(x + 17, y + 26);
      ctx.lineTo(x + 14, y + 33);
      ctx.moveTo(x + 29, y + 5);
      ctx.lineTo(x + 25, y + 13);
      ctx.lineTo(x + 31, y + 18);
      ctx.stroke();
    } else if (theme.motif === 'ocean' && seed % 3 === 0) {
      for (let line = 0; line < 2; line++) {
        ctx.beginPath();
        const yy = y + 14 + line * 9;
        ctx.moveTo(x + 5, yy);
        ctx.quadraticCurveTo(x + 12, yy - 4, x + 20, yy);
        ctx.quadraticCurveTo(x + 28, yy + 4, x + 35, yy);
        ctx.stroke();
      }
    } else if (theme.motif === 'wisteria' && seed % 5 === 0) {
      const cx = x + 20;
      const cy = y + 20;
      for (let petal = 0; petal < 5; petal++) {
        const angle = (Math.PI * 2 * petal) / 5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(angle) * 5, cy + Math.sin(angle) * 5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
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
      }
      ctx.restore();
    }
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
