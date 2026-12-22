import { ENEMIES } from '../data/enemies.js';

export const DIFFICULTIES = {
  Normal: { label: 'Normal', hpMult: 1.0, spdMult: 1.0, defMult: 1.0, rewardMult: 1.0, dropBonus: 0 },
  Hard: { label: 'Hard', hpMult: 1.55, spdMult: 1.08, defMult: 1.25, rewardMult: 1.45, dropBonus: 0.15 },
  Nightmare: { label: 'Nightmare', hpMult: 2.35, spdMult: 1.15, defMult: 1.5, rewardMult: 2.1, dropBonus: 0.3 }
};

export const MODE_SCALING = {
  story: { hpMult: 1.0, countBonus: 0, defAdd: 0, takedownRewardMult: 1.0 },
  legend: { hpMult: 1.55, countBonus: 3, defAdd: 4, takedownRewardMult: 1.0 },
  raid: { hpMult: 4.2, countBonus: 8, defAdd: 12, takedownRewardMult: 2.25 }
};

export function computeEnemyStats(enemyId, stage, waveNum, difficulty = 'Normal') {
  const tpl = ENEMIES[enemyId];
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.Normal;
  const modeCfg = MODE_SCALING[stage.mode] || MODE_SCALING.story;

  const stageFactor = 1 + (stage.stageIndex - 1) * 0.22;
  const waveFactor = 1 + (waveNum - 1) * 0.14;

  const hp = Math.round(tpl.baseHp * stageFactor * waveFactor * modeCfg.hpMult * diff.hpMult);
  const speed = Math.round(tpl.speed * (1 + (waveNum - 1) * 0.015) * diff.spdMult);
  const defense = Math.round((tpl.defense + modeCfg.defAdd + stage.stageIndex * 0.6) * diff.defMult);

  return {
    ...tpl,
    maxHp: hp,
    hp,
    speed,
    defense,
    reward: Math.round(tpl.reward * (1 + stage.stageIndex * 0.04) * (modeCfg.takedownRewardMult || 1) * diff.rewardMult)
  };
}

export function generateStageWaves(stage, difficulty = 'Normal') {
  const modeCfg = MODE_SCALING[stage.mode] || MODE_SCALING.story;
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.Normal;
  const waves = [];

  for (let w = 1; w <= stage.waves; w++) {
    const groups = [];
    const baseCount = 6 + Math.floor(w * 1.4) + modeCfg.countBonus + (difficulty === 'Nightmare' ? 2 : 0);
    const pool = stage.enemies;

    // Early waves feature grunts, mid waves mix runners, later waves add armored tanks
    const primaryId = pool[0];
    groups.push({ enemyId: primaryId, count: Math.ceil(baseCount * 0.55), interval: 0.95 / diff.spdMult });

    if (w >= 2 && pool[1]) {
      groups.push({ enemyId: pool[1], count: Math.ceil(baseCount * 0.35), interval: 0.72 / diff.spdMult });
    }
    if (w >= 3 && pool[2]) {
      groups.push({ enemyId: pool[2], count: Math.max(1, Math.floor(baseCount * 0.22)), interval: 1.35 });
    }

    // Mini-boss or Final Boss on final wave
    if (w === stage.waves && stage.bossId) {
      groups.push({ enemyId: stage.bossId, count: 1, interval: 1.8 });
    } else if (stage.mode !== 'story' && w === Math.ceil(stage.waves / 2) && pool[2]) {
      groups.push({ enemyId: pool[2], count: 2, interval: 1.2 });
    }

    waves.push({
      waveNum: w,
      groups,
      waveClearBonus: Math.round((120 + w * 34 + stage.stageIndex * 10) * diff.rewardMult)
    });
  }

  return waves;
}
