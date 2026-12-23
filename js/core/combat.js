import { buildMapPath, isBuildableTile, TILE_SIZE } from './pathfinding.js';
import { computeEnemyStats, generateStageWaves } from './scaling.js';
import { audio } from './audio.js';

let nextInstanceId = 1;

export class BattleSimulation {
  constructor(stage, difficulty, loadoutUnits) {
    this.stage = stage;
    this.difficulty = difficulty;
    this.loadoutUnits = loadoutUnits;
    this.pathData = buildMapPath(stage.layout);
    this.waves = generateStageWaves(stage, difficulty);

    this.cash = stage.startingCash;
    this.baseHp = stage.baseHp;
    this.maxBaseHp = stage.baseHp;

    this.waveIndex = -1; // -1 before wave 1 starts
    this.lastWaveClearBonus = 0;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.waveActive = false;
    this.autoWave = true;
    this.autoAbility = true;
    this.betweenWaveTimer = 2.0;

    this.speedMult = 2;
    this.paused = false;
    this.status = 'playing'; // 'playing' | 'victory' | 'defeat'
    this.elapsed = 0;

    this.towers = [];
    this.enemies = [];
    this.effects = [];
    this.damageNumbers = [];
    this.bossBanner = null;
    this.econTickTimer = 8.0;
  }

  placeTower(unit, col, row) {
    if (this.status !== 'playing') return { ok: false, reason: 'Battle ended.' };
    if (!isBuildableTile(col, row, this.pathData, this.towers)) {
      return { ok: false, reason: 'Cannot build on path or occupied tile.' };
    }
    const sameCount = this.towers.filter(t => t.unit.id === unit.id).length;
    if (sameCount >= unit.maxPlaced) {
      return { ok: false, reason: `Max ${unit.maxPlaced} of ${unit.displayName} allowed.` };
    }
    if (this.cash < unit.cost) {
      return { ok: false, reason: `Need ${unit.cost} Yen.` };
    }

    this.cash -= unit.cost;
    const tower = {
      instanceId: nextInstanceId++,
      unit,
      col,
      row,
      x: col * TILE_SIZE + TILE_SIZE / 2,
      y: row * TILE_SIZE + TILE_SIZE / 2,
      tier: 1,
      investedCash: unit.unitValue || unit.cost,
      damage: unit.damage,
      attackSpeed: unit.attackSpeed,
      range: unit.range,
      targeting: 'First', // First | Last | Strongest | Closest
      cooldownTimer: 0,
      abilityCooldown: 2.5,
      attackAnimTimer: 0,
      abilityAnimTimer: 0,
      stunTimer: 0,
      attackCount: 0,
      facingLeft: false,
      totalDamage: 0
    };

    this.towers.push(tower);
    this.effects.push({ kind: 'ring', x: tower.x, y: tower.y, radius: 34, color: unit.rarityColor, ttl: 0.45, maxTtl: 0.45 });
    audio.place();
    return { ok: true, tower };
  }

  getUpgradeCost(tower) {
    if (tower.tier >= (tower.unit.maxTowerTier || 5)) return null;
    return Math.round(tower.unit.cost * (0.65 + tower.tier * 0.45));
  }

  upgradeTower(instanceId) {
    const t = this.towers.find(x => x.instanceId === instanceId);
    if (!t) return { ok: false, reason: 'Tower not found.' };
    const cost = this.getUpgradeCost(t);
    if (!cost) return { ok: false, reason: 'Already at Max Tier (5).' };
    if (this.cash < cost) return { ok: false, reason: `Need ${cost} Yen.` };

    this.cash -= cost;
    t.investedCash += cost;
    t.tier += 1;
    t.damage = Math.round(t.damage * 1.18);
    t.range = Math.round(t.range * 1.05);
    this.effects.push({ kind: 'ring', x: t.x, y: t.y, radius: 42, color: '#facc15', ttl: 0.4, maxTtl: 0.4 });
    audio.upgrade();
    return { ok: true, tower: t };
  }

  sellTower(instanceId) {
    const idx = this.towers.findIndex(x => x.instanceId === instanceId);
    if (idx === -1) return { ok: false };
    const t = this.towers[idx];
    const refund = Math.round(t.investedCash * 0.7);
    this.cash += refund;
    this.towers.splice(idx, 1);
    audio.click();
    return { ok: true, refund };
  }

  cycleTargeting(instanceId) {
    const t = this.towers.find(x => x.instanceId === instanceId);
    if (!t) return;
    const modes = ['First', 'Strongest', 'Closest', 'Last'];
    const next = modes[(modes.indexOf(t.targeting) + 1) % modes.length];
    t.targeting = next;
  }

  startNextWave(earlyCall = false) {
    if (this.status !== 'playing') return false;
    if (this.waveIndex + 1 >= this.waves.length) return false;

    const isEarlyCall = earlyCall && this.waveActive;
    if (isEarlyCall) {
      this.cash += 45 + (this.waveIndex + 1) * 10;
    }

    this.waveIndex += 1;
    const wave = this.waves[this.waveIndex];
    this.waveActive = true;
    this.spawnTimer = 0.25;

    const waveSpawnQueue = [];
    const waveGroups = wave.waveNum === this.stage.waves && this.stage.bossId
      ? [...wave.groups].sort((a, b) => Number(b.enemyId === this.stage.bossId) - Number(a.enemyId === this.stage.bossId))
      : wave.groups;
    for (const grp of waveGroups) {
      for (let i = 0; i < grp.count; i++) {
        waveSpawnQueue.push({
          enemyId: grp.enemyId,
          waveNum: wave.waveNum,
          delay: i === 0 ? 0.4 : grp.interval
        });
      }
    }

    // An early call should start sending the next wave before the current
    // wave's not-yet-spawned queue finishes. Existing enemies remain active.
    if (isEarlyCall) this.spawnQueue = waveSpawnQueue.concat(this.spawnQueue);
    else this.spawnQueue.push(...waveSpawnQueue);

    // Wave-start Economy unit income
    let waveIncome = 0;
    for (const t of this.towers) {
      if (t.unit.incomePerWave > 0) {
        const bonus = Math.round(t.unit.incomePerWave * (1 + (t.tier - 1) * 0.25));
        waveIncome += bonus;
        this.spawnDamageNumber(t.x, t.y - 18, `+${bonus}¥`, '#fde047');
      }
    }
    this.cash += waveIncome;

    audio.waveStart();
    return true;
  }

  triggerTowerAbility(instanceId) {
    const t = this.towers.find(x => x.instanceId === instanceId);
    if (!t || t.abilityCooldown > 0 || t.stunTimer > 0) return false;
    const inRange = this.getEnemiesInRange(t);
    if (inRange.length === 0 && t.unit.ability.kind !== 'gold_storm') return false;

    const ab = t.unit.ability;
    const dmg = Math.round(t.damage * (ab.mult || 3.0) * (1 + (t.tier - 1) * 0.15));
    t.abilityCooldown = ab.cooldown || 14;
    t.abilityAnimTimer = 0.45;
    audio.ability();

    if (ab.kind === 'gold_storm') {
      const gold = 120 + (t.tier - 1) * 40;
      this.cash += gold;
      this.spawnDamageNumber(t.x, t.y - 20, `+${gold}¥`, '#fde047');
    }

    if (ab.kind === 'freeze_burst' || ab.kind === 'stun_burst' || ab.kind === 'full_aoe' || ab.kind === 'true_aoe' || ab.kind === 'meteor_nuke') {
      const targets = ab.kind === 'meteor_nuke' ? this.enemies : inRange;
      for (const e of targets) {
        const isTrue = ab.kind === 'true_aoe' || ab.kind === 'meteor_nuke' || t.unit.damageType === 'True';
        this.dealDamage(t, e, dmg, isTrue, true);
        if (ab.kind === 'freeze_burst' || ab.kind === 'stun_burst') {
          e.stunTimer = Math.max(e.stunTimer, 1.8);
          e.slowTimer = Math.max(e.slowTimer, 3.0);
          e.slowAmount = Math.max(e.slowAmount, 0.4);
        }
      }
      this.effects.push({ kind: 'ring', x: t.x, y: t.y, radius: t.range, color: t.unit.rarityColor, ttl: 0.55, maxTtl: 0.55 });
    } else if (ab.kind === 'line_wave') {
      const target = this.pickTarget(t, inRange);
      if (target) {
        const dx = target.x - t.x;
        const dy = target.y - t.y;
        const len = Math.hypot(dx, dy) || 1;
        const ex = t.x + (dx / len) * (t.range * 1.45);
        const ey = t.y + (dy / len) * (t.range * 1.45);
        this.effects.push({ kind: 'beam', x1: t.x, y1: t.y, x2: ex, y2: ey, width: 12, color: t.unit.appearance.accent, ttl: 0.4, maxTtl: 0.4 });
        for (const e of this.enemies) {
          if (pointToSegmentDist(e.x, e.y, t.x, t.y, ex, ey) <= 36) {
            this.dealDamage(t, e, dmg, t.unit.damageType === 'True', true);
          }
        }
      }
    } else if (ab.kind === 'chain_storm' || ab.kind === 'multi_shot' || ab.kind === 'gold_storm') {
      const list = this.enemies.slice().sort((a, b) => b.progress - a.progress).slice(0, 8);
      if (list.length > 0) {
        this.effects.push({ kind: 'chain', points: [{ x: t.x, y: t.y }, ...list.map(e => ({ x: e.x, y: e.y }))], color: t.unit.appearance.accent, ttl: 0.35, maxTtl: 0.35 });
        for (const e of list) {
          this.dealDamage(t, e, dmg, t.unit.damageType === 'True', true);
        }
      }
    } else {
      // exec_burst / splash_nuke
      const target = this.pickTarget(t, inRange);
      if (target) {
        for (const e of this.enemies) {
          if (Math.hypot(e.x - target.x, e.y - target.y) <= 75) {
            this.dealDamage(t, e, dmg, t.unit.damageType === 'True', true);
          }
        }
        this.effects.push({ kind: 'ring', x: target.x, y: target.y, radius: 75, color: t.unit.appearance.accent, ttl: 0.45, maxTtl: 0.45 });
      }
    }
    const signatureTarget = this.pickTarget(t, inRange) || { x: t.x + t.range * 0.55, y: t.y };
    this.pushSignatureVfx(t, signatureTarget, true);
    return true;
  }

  pushSignatureVfx(tower, target, isAbility = false) {
    const ttl = isAbility ? 0.42 : 0.24;
    this.effects.push({
      kind: 'signature',
      unitId: tower.unit.baseUnitId || tower.unit.id,
      x: tower.x,
      y: tower.y,
      targetX: target.x,
      targetY: target.y,
      range: tower.range,
      color: tower.unit.appearance.accent || tower.unit.rarityColor || '#38bdf8',
      ability: isAbility,
      ttl,
      maxTtl: ttl
    });
  }

  update(rawDt) {
    if (this.paused || this.status !== 'playing') return;
    const dt = Math.min(0.05, rawDt) * this.speedMult;
    this.elapsed += dt;

    // Periodic economy generation
    this.econTickTimer -= dt;
    if (this.econTickTimer <= 0) {
      this.econTickTimer = 8.0;
      for (const t of this.towers) {
        if (t.unit.role === 'Economy' && t.unit.incomePerWave > 0) {
          const tickCash = Math.round(t.unit.incomePerWave * 0.35);
          this.cash += tickCash;
          this.spawnDamageNumber(t.x, t.y - 16, `+${tickCash}¥`, '#fde047');
        }
      }
    }

    // Wave Spawning
    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const next = this.spawnQueue.shift();
        this.spawnEnemy(next.enemyId, next.waveNum);
        this.spawnTimer = this.spawnQueue[0]?.delay ?? 0.6;
      }
    } else if (this.waveActive && this.enemies.length === 0) {
      this.waveActive = false;
      const wave = this.waves[this.waveIndex];
      if (wave) {
        this.lastWaveClearBonus = wave.waveClearBonus;
        this.cash += this.lastWaveClearBonus;
      }
      if (this.waveIndex + 1 >= this.waves.length) {
        this.status = 'victory';
        audio.victory();
        return;
      }
      this.betweenWaveTimer = 2.5;
    } else if (!this.waveActive && this.autoWave) {
      this.betweenWaveTimer -= dt;
      if (this.betweenWaveTimer <= 0) {
        this.startNextWave(false);
      }
    }

    // Update Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      this.updateEnemy(e, dt);
      if (e.hp <= 0) {
        this.cash += e.reward;
        this.enemies.splice(i, 1);
      } else if (e.reachedEnd) {
        this.baseHp = Math.max(0, this.baseHp - e.baseDamage);
        this.enemies.splice(i, 1);
        if (this.baseHp <= 0) {
          this.status = 'defeat';
          audio.defeat();
          return;
        }
      }
    }

    // Update Towers
    for (const t of this.towers) {
      if (t.attackAnimTimer > 0) t.attackAnimTimer -= dt;
      if (t.abilityAnimTimer > 0) t.abilityAnimTimer -= dt;
      if (t.abilityCooldown > 0) t.abilityCooldown = Math.max(0, t.abilityCooldown - dt);
      if (t.stunTimer > 0) {
        t.stunTimer = Math.max(0, t.stunTimer - dt);
        continue;
      }

      // Support Aura Buff calculation
      let dmgBuff = 1;
      let spdBuff = 1;
      for (const ally of this.towers) {
        if (ally.unit.buffAura && Math.hypot(ally.x - t.x, ally.y - t.y) <= ally.range) {
          const awakeningAura = (ally.unit.passives || []).flatMap(passive => passive.effects || [])
            .filter(effect => effect.type === 'supportPulse')
            .reduce((total, effect) => ({ dmg: total.dmg + effect.dmgBonus, spd: total.spd + effect.spdBonus }), { dmg: 0, spd: 0 });
          dmgBuff = Math.max(dmgBuff, 1 + ally.unit.buffAura.dmgBonus + (ally.tier - 1) * 0.03 + awakeningAura.dmg);
          spdBuff = Math.max(spdBuff, 1 + ally.unit.buffAura.spdBonus + awakeningAura.spd);
        }
      }

      t.cooldownTimer -= dt * spdBuff;
      const inRange = this.getEnemiesInRange(t);

      // Aizen's evolved Reiatsu Field adds a steady, rarity-scaled damage tick
      // to every enemy that stays inside his attack range.
      const rangeAuras = (t.unit.passives || []).flatMap(passive => passive.effects || [])
        .filter(effect => effect.type === 'rangeAura');
      if (rangeAuras.length && inRange.length) {
        t.passiveAuraTimer = (t.passiveAuraTimer ?? 1) - dt;
        if (t.passiveAuraTimer <= 0) {
          const auraPercent = rangeAuras.reduce((total, effect) => total + effect.damagePercent, 0);
          const auraDamage = Math.max(1, Math.round(t.damage * auraPercent));
          for (const enemy of inRange) this.dealDamage(t, enemy, auraDamage, t.unit.damageType === 'True', true);
          this.effects.push({ kind: 'ring', x: t.x, y: t.y, radius: t.range, color: t.unit.appearance.accent || '#a855f7', ttl: 0.3, maxTtl: 0.3 });
          t.passiveAuraTimer = Math.max(0.25, rangeAuras[0].interval || 1);
        }
      } else if (!rangeAuras.length) {
        t.passiveAuraTimer = 1;
      }

      if (this.autoAbility && t.abilityCooldown <= 0 && (inRange.length > 0 || t.unit.ability.kind === 'gold_storm')) {
        this.triggerTowerAbility(t.instanceId);
      }

      // Gojo Infinity Barrier: passive slow aura in range
      if (t.unit.passive?.id === 'infinity_barrier' && inRange.length > 0) {
        for (const e of inRange) {
          e.slowTimer = Math.max(e.slowTimer, 0.3);
          e.slowAmount = Math.max(e.slowAmount, 0.2);
        }
      }

      if (t.cooldownTimer <= 0 && inRange.length > 0) {
        this.executeTowerAttack(t, inRange, dmgBuff);
        t.cooldownTimer = t.attackSpeed;
      }
    }

    // Visual FX & Damage Numbers
    for (let i = this.effects.length - 1; i >= 0; i--) {
      this.effects[i].ttl -= dt;
      if (this.effects[i].ttl <= 0) this.effects.splice(i, 1);
    }
    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      this.damageNumbers[i].y -= 20 * dt;
      this.damageNumbers[i].ttl -= dt;
      if (this.damageNumbers[i].ttl <= 0) this.damageNumbers.splice(i, 1);
    }
  }

  spawnEnemy(enemyId, waveNum, startProgress = 0) {
    const stats = computeEnemyStats(enemyId, this.stage, waveNum, this.difficulty);
    const wp = this.pathData.waypoints;
    const enemy = {
      ...stats,
      x: wp[0].x,
      y: wp[0].y,
      waypointIdx: 1,
      progress: startProgress,
      reachedEnd: false,
      slowTimer: 0,
      slowAmount: 0,
      stunTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      bleedTimer: 0,
      bleedDps: 0,
      poisonTimer: 0,
      poisonDps: 0,
      armorBreakTimer: 0,
      shieldHits: 0,
      bossCd: 6.5,
      triggeredPhases: new Set(),
      phaseLabel: stats.isRaidBoss ? 'Phase 1' : ''
    };
    if (startProgress > 0 && startProgress < wp.length) {
      enemy.waypointIdx = startProgress;
      enemy.x = wp[Math.min(wp.length - 1, startProgress)].x;
      enemy.y = wp[Math.min(wp.length - 1, startProgress)].y;
    }
    this.enemies.push(enemy);
    if (stats.isBoss) {
      this.bossBanner = `${stats.name} has entered the battlefield!`;
      this.effects.push({ kind: 'ring', x: enemy.x, y: enemy.y, radius: 54, color: stats.aura || stats.color, ttl: 0.7, maxTtl: 0.7 });
    }
  }

  updateEnemy(e, dt) {
    // DoT ticks
    if (e.burnTimer > 0) {
      e.burnTimer -= dt;
      e.hp -= e.burnDps * dt;
    }
    if (e.bleedTimer > 0) {
      e.bleedTimer -= dt;
      e.hp -= e.bleedDps * dt;
    }
    if (e.poisonTimer > 0) {
      e.poisonTimer -= dt;
      e.hp -= e.poisonDps * dt;
    }
    if (e.armorBreakTimer > 0) e.armorBreakTimer -= dt;

    // Boss Phases & Active Boss Abilities
    if (e.isBoss) {
      this.updateBossMechanics(e, dt);
    }

    if (e.stunTimer > 0) {
      e.stunTimer -= dt;
      return;
    }

    let speed = e.speed;
    if (e.slowTimer > 0) {
      e.slowTimer -= dt;
      speed *= Math.max(0.3, 1 - e.slowAmount);
    }

    const wp = this.pathData.waypoints;
    if (e.waypointIdx >= wp.length) {
      e.reachedEnd = true;
      return;
    }

    const target = wp[e.waypointIdx];
    const dx = target.x - e.x;
    const dy = target.y - e.y;
    const dist = Math.hypot(dx, dy);
    const step = speed * dt;

    if (dist <= step) {
      e.x = target.x;
      e.y = target.y;
      e.progress += dist;
      e.waypointIdx += 1;
      if (e.waypointIdx >= wp.length) {
        e.reachedEnd = true;
      }
    } else if (dist > 0) {
      e.x += (dx / dist) * step;
      e.y += (dy / dist) * step;
      e.progress += step;
    }
  }

  updateBossMechanics(boss, dt) {
    // Multi-Phase Transitions
    if (boss.phases) {
      const hpRatio = boss.hp / boss.maxHp;
      boss.phases.forEach((ph, idx) => {
        if (hpRatio <= ph.threshold && !boss.triggeredPhases.has(idx)) {
          boss.triggeredPhases.add(idx);
          boss.phaseLabel = ph.name;
          boss.speed = Math.round(boss.speed * ph.speedMult);
          this.bossBanner = `${boss.name}: ${ph.name}!`;
          this.effects.push({ kind: 'ring', x: boss.x, y: boss.y, radius: 95, color: '#f43f5e', ttl: 0.7, maxTtl: 0.7 });
          if (ph.spawnMinion) {
            for (let m = 0; m < (ph.spawnCount || 2); m++) {
              this.spawnEnemy(ph.spawnMinion, this.waveIndex + 1, Math.max(1, boss.waypointIdx - 1));
            }
          }
        }
      });
    }

    // Active Boss Abilities
    boss.bossCd -= dt;
    const isStunImmune = (t) => ['God', 'Secret'].includes(t.unit.rarity) || ['kyoka_aura', 'infinity_barrier'].includes(t.unit.passive?.id);
    if (boss.bossCd <= 0 && boss.bossAbilities?.length) {
      boss.bossCd = boss.isRaidBoss ? 7.5 : 9.5;
      const ability = boss.bossAbilities[Math.floor(Math.random() * boss.bossAbilities.length)];
      if (ability === 'black_coffin_stun' || ability === 'meteor_stun' || ability === 'thunder_bagua') {
        const nearby = this.towers.filter(t => !isStunImmune(t) && Math.hypot(t.x - boss.x, t.y - boss.y) <= 170);
        const count = ability === 'thunder_bagua' ? 1 : 2;
        nearby.slice(0, count).forEach(t => {
          t.stunTimer = 2.6;
          this.spawnDamageNumber(t.x, t.y - 20, 'STUNNED', '#f43f5e');
        });
        this.effects.push({ kind: 'ring', x: boss.x, y: boss.y, radius: 170, color: '#a855f7', ttl: 0.5, maxTtl: 0.5 });
      } else if (ability === 'malevolent_cleave' || ability === 'birdcage_slow') {
        this.towers.filter(t => Math.hypot(t.x - boss.x, t.y - boss.y) <= 190).slice(0, 3).forEach(t => {
          t.cooldownTimer += 1.2;
          this.spawnDamageNumber(t.x, t.y - 20, 'SLASHED', '#fb7185');
        });
        this.effects.push({ kind: 'ring', x: boss.x, y: boss.y, radius: 190, color: '#ef4444', ttl: 0.5, maxTtl: 0.5 });
      } else if (ability === 'regen_pulse' || ability === 'susanoo_shield' || ability === 'soul_shield') {
        const heal = Math.round(boss.maxHp * 0.04);
        boss.hp = Math.min(boss.maxHp, boss.hp + heal);
        this.spawnDamageNumber(boss.x, boss.y - 24, `+${heal} HP`, '#4ade80');
      } else if (ability === 'kyoka_blink' || ability === 'bolo_surge' || ability === 'cero_dash') {
        boss.slowTimer = 0;
        boss.stunTimer = 0;
        this.effects.push({ kind: 'ring', x: boss.x, y: boss.y, radius: 60, color: '#38bdf8', ttl: 0.4, maxTtl: 0.4 });
      }
    }
  }

  getEnemiesInRange(tower) {
    return this.enemies.filter(e => Math.hypot(e.x - tower.x, e.y - tower.y) <= tower.range);
  }

  pickTarget(tower, candidates) {
    if (candidates.length === 0) return null;
    if (tower.targeting === 'Last') {
      return candidates.reduce((a, b) => (a.progress < b.progress ? a : b));
    }
    if (tower.targeting === 'Strongest') {
      return candidates.reduce((a, b) => (a.hp > b.hp ? a : b));
    }
    if (tower.targeting === 'Closest') {
      return candidates.reduce((a, b) =>
        Math.hypot(a.x - tower.x, a.y - tower.y) < Math.hypot(b.x - tower.x, b.y - tower.y) ? a : b
      );
    }
    return candidates.reduce((a, b) => (a.progress > b.progress ? a : b));
  }

  executeTowerAttack(tower, inRange, dmgBuff) {
    const primary = this.pickTarget(tower, inRange);
    if (!primary) return;

    tower.attackCount = (tower.attackCount || 0) + 1;
    tower.facingLeft = primary.x < tower.x;
    tower.attackAnimTimer = 0.24;

    const pid = tower.unit.passive?.id;
    let passiveMult = 1;
    if (pid === 'senkei_petals') {
      passiveMult += Math.min(0.5, inRange.length * 0.1);
    }

    const baseDmg = Math.round(tower.damage * dmgBuff * passiveMult);
    const isTrue = tower.unit.damageType === 'True';
    const color = tower.unit.appearance.accent || '#38bdf8';

    // Madara OP Passive: every 4th attack drops a 2.0x True AOE meteor
    if (pid === 'infinite_tsukuyomi' && tower.attackCount % 4 === 0) {
      this.enemies.forEach(e => {
        if (Math.hypot(e.x - primary.x, e.y - primary.y) <= 90) {
          this.dealDamage(tower, e, Math.round(baseDmg * 2.0), true, true);
        }
      });
      this.effects.push({ kind: 'ring', x: primary.x, y: primary.y, radius: 90, color: '#fef08a', ttl: 0.45, maxTtl: 0.45 });
    }
    // Luffy Passive: every 5th attack unleashes +50% AOE Conqueror pulse
    if (pid === 'conqueror_haki' && tower.attackCount % 5 === 0) {
      inRange.forEach(e => this.dealDamage(tower, e, Math.round(baseDmg * 0.5), false, true));
      this.effects.push({ kind: 'ring', x: tower.x, y: tower.y, radius: tower.range, color: '#ef4444', ttl: 0.35, maxTtl: 0.35 });
    }

    audio.attack(tower.unit.attackType);

    if (tower.unit.attackType === 'fullAoe') {
      inRange.forEach(e => this.dealDamage(tower, e, baseDmg, isTrue));
      this.effects.push({ kind: 'ring', x: tower.x, y: tower.y, radius: tower.range * 0.85, color, ttl: 0.26, maxTtl: 0.26 });
    } else if (tower.unit.attackType === 'splash') {
      this.enemies.forEach(e => {
        if (Math.hypot(e.x - primary.x, e.y - primary.y) <= 58) {
          this.dealDamage(tower, e, baseDmg, isTrue);
        }
      });
      this.effects.push({ kind: 'beam', x1: tower.x, y1: tower.y, x2: primary.x, y2: primary.y, width: 3, color, ttl: 0.16, maxTtl: 0.16 });
      this.effects.push({ kind: 'ring', x: primary.x, y: primary.y, radius: 55, color, ttl: 0.28, maxTtl: 0.28 });
    } else if (tower.unit.attackType === 'line') {
      const dx = primary.x - tower.x;
      const dy = primary.y - tower.y;
      const len = Math.hypot(dx, dy) || 1;
      const ex = tower.x + (dx / len) * tower.range;
      const ey = tower.y + (dy / len) * tower.range;
      this.effects.push({ kind: 'beam', x1: tower.x, y1: tower.y, x2: ex, y2: ey, width: 6, color, ttl: 0.22, maxTtl: 0.22 });
      this.enemies.forEach(e => {
        if (pointToSegmentDist(e.x, e.y, tower.x, tower.y, ex, ey) <= 28) {
          this.dealDamage(tower, e, baseDmg, isTrue);
        }
      });
    } else if (tower.unit.attackType === 'chain') {
      const chainLimit = tower.unit.chainCount || 3;
      const hitSet = [primary];
      while (hitSet.length < chainLimit) {
        const last = hitSet[hitSet.length - 1];
        const next = this.enemies.find(e => !hitSet.includes(e) && Math.hypot(e.x - last.x, e.y - last.y) <= 115);
        if (!next) break;
        hitSet.push(next);
      }
      hitSet.forEach((e, idx) => this.dealDamage(tower, e, Math.round(baseDmg * Math.pow(0.85, idx)), isTrue));
      this.effects.push({ kind: 'chain', points: [{ x: tower.x, y: tower.y }, ...hitSet.map(e => ({ x: e.x, y: e.y }))], color, ttl: 0.22, maxTtl: 0.22 });
    } else if (tower.unit.attackType === 'cone') {
      const angle = Math.atan2(primary.y - tower.y, primary.x - tower.x);
      inRange.forEach(e => {
        const ea = Math.atan2(e.y - tower.y, e.x - tower.x);
        const diff = Math.abs(Math.atan2(Math.sin(ea - angle), Math.cos(ea - angle)));
        if (diff <= 0.75) {
          this.dealDamage(tower, e, baseDmg, isTrue);
        }
      });
      this.effects.push({ kind: 'slash', x: tower.x, y: tower.y, angle, color, ttl: 0.2, maxTtl: 0.2 });
    } else {
      // Single target
      this.dealDamage(tower, primary, baseDmg, isTrue);
      this.effects.push({ kind: 'beam', x1: tower.x, y1: tower.y, x2: primary.x, y2: primary.y, width: 3, color, ttl: 0.14, maxTtl: 0.14 });
    }

    this.triggerEvolutionPassives(tower, primary, inRange, baseDmg, isTrue, color);
    this.triggerTierAttacks(tower, primary, baseDmg, isTrue, color);
    this.triggerMaxTierAttack(tower, primary, baseDmg, isTrue, color);
    this.pushSignatureVfx(tower, primary);
  }

  triggerEvolutionPassives(tower, primary, inRange, baseDmg, isTrue, color) {
    const effects = (tower.unit.passives || []).flatMap(passive => passive.effects || []);
    for (const effect of effects) {
      if (!effect.every || tower.attackCount % effect.every !== 0 || ['supportPulse', 'rangeAura'].includes(effect.type)) continue;
      const power = Math.round(baseDmg * effect.mult);
      if (effect.type === 'extraStrike') {
        for (let i = 0; i < effect.count; i++) {
          this.dealDamage(tower, primary, power, isTrue, true);
          this.applyPassiveStatus(tower, primary, effect, power);
        }
        this.effects.push({ kind: 'beam', x1: tower.x, y1: tower.y, x2: primary.x, y2: primary.y, width: 4 + effect.count, color, ttl: 0.24, maxTtl: 0.24 });
      } else if (effect.type === 'chainPulse') {
        const targets = this.enemies.filter(enemy => enemy !== primary && Math.hypot(enemy.x - primary.x, enemy.y - primary.y) <= effect.radius)
          .sort((a, b) => Math.hypot(a.x - primary.x, a.y - primary.y) - Math.hypot(b.x - primary.x, b.y - primary.y))
          .slice(0, effect.count + (effect.isMaxDupe ? 0 : effect.rarityOrder));
        for (const enemy of targets) {
          this.dealDamage(tower, enemy, power, isTrue, true);
          this.applyPassiveStatus(tower, enemy, effect, power);
        }
        if (targets.length) this.effects.push({ kind: 'chain', points: [{ x: primary.x, y: primary.y }, ...targets.map(enemy => ({ x: enemy.x, y: enemy.y }))], color, ttl: 0.28, maxTtl: 0.28 });
      } else if (['areaBurst', 'controlBurst', 'dotBurst', 'economyBurst'].includes(effect.type)) {
        let targets = this.enemies.filter(enemy => Math.hypot(enemy.x - primary.x, enemy.y - primary.y) <= effect.radius);
        if (effect.type === 'dotBurst') {
          const afflicted = targets.filter(enemy => enemy.burnTimer > 0 || enemy.bleedTimer > 0 || enemy.poisonTimer > 0);
          if (afflicted.length) targets = afflicted;
        }
        for (const enemy of targets) {
          const storedDotPower = effect.type === 'dotBurst'
            ? Math.round((enemy.burnDps * enemy.burnTimer + enemy.bleedDps * enemy.bleedTimer + enemy.poisonDps * enemy.poisonTimer) * 0.7)
            : 0;
          this.dealDamage(tower, enemy, power + storedDotPower, isTrue, true);
          this.applyPassiveStatus(tower, enemy, effect, power);
          if (effect.type === 'controlBurst') {
            enemy.slowTimer = Math.max(enemy.slowTimer, 0.8 + effect.rarityOrder * 0.2);
            enemy.slowAmount = Math.max(enemy.slowAmount, Math.min(0.65, 0.2 + effect.rarityOrder * 0.055));
          }
        }
        if (effect.type === 'economyBurst') this.cash += effect.coins;
        this.effects.push({ kind: 'ring', x: primary.x, y: primary.y, radius: effect.radius, color, ttl: 0.35, maxTtl: 0.35 });
      }
    }
  }

  applyPassiveStatus(tower, enemy, effect, power) {
    if (effect.status === 'burn') {
      enemy.burnTimer = Math.max(enemy.burnTimer, 3);
      enemy.burnDps = Math.max(enemy.burnDps, Math.round(power * 0.22));
    } else if (effect.status === 'bleed') {
      enemy.bleedTimer = Math.max(enemy.bleedTimer, 2.8);
      enemy.bleedDps = Math.max(enemy.bleedDps, Math.round(power * 0.2));
    } else if (effect.status === 'poison') {
      enemy.poisonTimer = Math.max(enemy.poisonTimer, 3.2);
      enemy.poisonDps = Math.max(enemy.poisonDps, Math.round(power * 0.2));
    } else if (effect.status === 'armorBreak') {
      enemy.armorBreakTimer = Math.max(enemy.armorBreakTimer, 2.8);
    } else if (effect.status === 'slow') {
      enemy.slowTimer = Math.max(enemy.slowTimer, 1.2);
      enemy.slowAmount = Math.max(enemy.slowAmount, 0.25);
    }
  }

  triggerMaxTierAttack(tower, primary, baseDmg, isTrue, color) {
    const maxTier = tower.unit.maxTowerTier || 5;
    if (tower.tier < maxTier) return;
    const finisher = tower.unit.maxUpgradeAttack;
    if (!finisher || tower.attackCount % finisher.interval !== 0) return;
    const power = Math.round(baseDmg * finisher.power);
    const order = finisher.rarityOrder;
    const allTargets = this.enemies.filter(enemy => enemy !== primary);

    if (tower.unit.attackType === 'chain') {
      const targets = allTargets.sort((a, b) => Math.hypot(a.x - primary.x, a.y - primary.y) - Math.hypot(b.x - primary.x, b.y - primary.y)).slice(0, finisher.count + 1);
      targets.forEach(enemy => this.dealDamage(tower, enemy, power, isTrue, true));
      this.effects.push({ kind: 'chain', points: [{ x: primary.x, y: primary.y }, ...targets.map(enemy => ({ x: enemy.x, y: enemy.y }))], color: '#fef08a', ttl: 0.4, maxTtl: 0.4 });
    } else if (['splash', 'fullAoe', 'cone'].includes(tower.unit.attackType)) {
      const radius = 68 + order * 8;
      this.enemies.filter(enemy => Math.hypot(enemy.x - primary.x, enemy.y - primary.y) <= radius)
        .forEach(enemy => this.dealDamage(tower, enemy, power, isTrue, true));
      this.effects.push({ kind: 'ring', x: primary.x, y: primary.y, radius, color: '#fef08a', ttl: 0.45, maxTtl: 0.45 });
    } else {
      for (let i = 0; i < finisher.count; i++) this.dealDamage(tower, primary, power, isTrue, true);
      this.effects.push({ kind: 'beam', x1: tower.x, y1: tower.y, x2: primary.x, y2: primary.y, width: 8, color: '#fef08a', ttl: 0.42, maxTtl: 0.42 });
    }
  }

  triggerTierAttacks(tower, primary, baseDmg, isTrue, color) {
    const unlocked = [
      { tier: 3, every: 8, kind: 'strike', power: 0.48 },
      { tier: 5, every: 7, kind: 'burst', power: 0.62 },
      { tier: 7, every: 6, kind: 'chain', power: 0.78 }
    ];
    for (const attack of unlocked) {
      if (tower.tier < attack.tier || (tower.unit.maxTowerTier || 5) < attack.tier || tower.attackCount % attack.every !== 0) continue;
      const power = Math.round(baseDmg * attack.power);
      if (attack.kind === 'strike') {
        this.dealDamage(tower, primary, power, isTrue, true);
        this.effects.push({ kind: 'beam', x1: tower.x, y1: tower.y, x2: primary.x, y2: primary.y, width: 5, color, ttl: 0.24, maxTtl: 0.24 });
      } else if (attack.kind === 'burst') {
        const radius = 72;
        this.enemies.filter(enemy => Math.hypot(enemy.x - primary.x, enemy.y - primary.y) <= radius)
          .forEach(enemy => this.dealDamage(tower, enemy, power, isTrue, true));
        this.effects.push({ kind: 'ring', x: primary.x, y: primary.y, radius, color, ttl: 0.32, maxTtl: 0.32 });
      } else {
        const targets = this.enemies.filter(enemy => enemy !== primary && Math.hypot(enemy.x - primary.x, enemy.y - primary.y) <= 140)
          .sort((a, b) => Math.hypot(a.x - primary.x, a.y - primary.y) - Math.hypot(b.x - primary.x, b.y - primary.y))
          .slice(0, 4);
        targets.forEach(enemy => this.dealDamage(tower, enemy, power, isTrue, true));
        if (targets.length) this.effects.push({ kind: 'chain', points: [{ x: primary.x, y: primary.y }, ...targets.map(enemy => ({ x: enemy.x, y: enemy.y }))], color, ttl: 0.34, maxTtl: 0.34 });
      }
    }
  }

  dealDamage(tower, enemy, rawDmg, isTrue = false, isAbility = false) {
    const pid = tower.unit.passive?.id;
    let modDmg = rawDmg;

    // Passive Damage Modifiers
    if ((pid === 'hollow_surge' || pid === 'blazing_spirit') && enemy.isBoss) modDmg *= 1.25;
    if (pid === 'strongest_creature' && enemy.isBoss) modDmg *= 1.45;
    if (pid === 'quincy_precision' && (enemy.isBoss || enemy.defense >= 14)) modDmg *= 1.2;
    if (pid === 'shadow_pool' && enemy.slowTimer > 0) modDmg *= 1.2;
    if (pid === 'bloodlust_edge' && enemy.hp < enemy.maxHp * 0.5) modDmg *= 1.35;

    const guaranteedCrit = pid === 'sharingan_read' && tower.attackCount % 4 === 0;
    const isCrit = guaranteedCrit || Math.random() < (tower.unit.critChance || 0.1);
    const critMult = pid === 'transparent_sun' ? 2.4 : pid === 'sharingan_read' && guaranteedCrit ? 1.8 : 1.65;
    let dmg = isCrit ? Math.round(modDmg * critMult) : Math.round(modDmg);
    if (pid === 'divergent_fist' && isCrit) dmg = Math.round(dmg * 1.35);

    if (!isTrue && pid !== 'transparent_sun') {
      const effectiveDef = enemy.armorBreakTimer > 0 ? Math.round(enemy.defense * 0.4) : enemy.defense;
      dmg = Math.max(Math.round(dmg * 0.22), dmg - effectiveDef);
    }

    enemy.hp -= dmg;
    tower.totalDamage += dmg;

    // Sukuna OP Passive: execute non-bosses below 18% HP
    if (pid === 'king_of_curses' && !enemy.isBoss && enemy.hp > 0 && enemy.hp < enemy.maxHp * 0.18) {
      enemy.hp = 0;
      this.spawnDamageNumber(enemy.x, enemy.y - 26, 'CLEAVE!', '#f43f5e');
    }

    // Status effects & DoTs
    const effects = tower.unit.statusEffects?.length ? tower.unit.statusEffects : [tower.unit.statusEffect].filter(Boolean);
    for (const eff of effects) {
      if (eff.type === 'slow') {
        const extraDur = pid === 'frostbite_chill' && Math.random() < 0.2 ? 1.0 : 0;
        enemy.slowTimer = Math.max(enemy.slowTimer, eff.duration + extraDur);
        enemy.slowAmount = Math.max(enemy.slowAmount, Math.min(0.8, eff.value));
        if (pid === 'frostbite_chill') {
          enemy.burnTimer = Math.max(enemy.burnTimer, 2.5);
          enemy.burnDps = Math.max(enemy.burnDps, Math.round(dmg * 0.14));
        }
      } else if (eff.type === 'stun' && !enemy.isBoss) {
        enemy.stunTimer = Math.max(enemy.stunTimer, eff.duration);
      } else if (eff.type === 'burn') {
        const burnBonus = pid === 'water_sun_flow' && enemy.isBoss ? 1.25 : 1;
        enemy.burnTimer = eff.duration;
        enemy.burnDps = Math.max(enemy.burnDps, Math.round(dmg * eff.value * burnBonus));
      } else if (eff.type === 'bleed') {
        const bleedBonus = pid === 'resonance_nail' && tower.attackCount % 3 === 0 ? 1.4 : 1;
        enemy.bleedTimer = eff.duration;
        enemy.bleedDps = Math.max(enemy.bleedDps, Math.round(dmg * eff.value * bleedBonus));
      } else if (eff.type === 'poison') {
        enemy.poisonTimer = eff.duration;
        enemy.poisonDps = pid === 'wisteria_toxin'
          ? Math.min(Math.round(dmg * 0.9), enemy.poisonDps + Math.round(dmg * eff.value))
          : Math.max(enemy.poisonDps, Math.round(dmg * eff.value));
      } else if (eff.type === 'armorBreak') {
        enemy.armorBreakTimer = Math.max(enemy.armorBreakTimer, eff.duration);
      }
    }

    const numColor = isAbility ? '#c084fc' : isTrue ? '#2dd4bf' : isCrit ? '#fde047' : '#ffffff';
    this.spawnDamageNumber(enemy.x + (Math.random() - 0.5) * 14, enemy.y - 16, `${dmg}${isCrit ? '!' : ''}`, numColor);
  }

  spawnDamageNumber(x, y, text, color) {
    if (this.damageNumbers.length > 60) this.damageNumbers.shift();
    this.damageNumbers.push({ x, y, text, color, ttl: 0.75 });
  }
}

function pointToSegmentDist(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}
