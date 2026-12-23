import { ALL_STAGES, getStageById, isStageUnlocked, MAP_THEMES } from '../data/stages.js';
import { unitSystem } from '../systems/unitSystem.js';
import { rewardSystem } from '../systems/rewardSystem.js';
import { GameController } from '../core/game.js';
import { paintUnitCanvas } from '../core/spriteEngine.js';

let activeController = null;

export function cleanupBattle() {
  if (activeController) {
    activeController.destroy();
    activeController = null;
  }
}

export function renderBattlePage(container, ctx, params = {}) {
  cleanupBattle();

  const { state, save, toast, navigate } = ctx;
  const stage = getStageById(params.stageId);
  const difficulty = params.difficulty || 'Normal';
  const mapTheme = MAP_THEMES[stage.anime];
  const activeLoadout = unitSystem.getActiveLoadout(state);
  const loadoutUnits = activeLoadout.slots
    .filter(Boolean)
    .map(uid => unitSystem.getEffectiveUnit(state, uid))
    .filter(Boolean);

  container.innerHTML = `
    <div class="battle-header">
      <div class="flex-row">
        <h1 id="battle-heading" tabindex="-1" style="font-size:1.05rem;">${stage.stageCode}: ${stage.name} (${difficulty})</h1>
        <span class="badge rarity-Epic" id="btl-wave">Wave 0 / ${stage.waves}</span>
        <span class="badge" style="border-color:${mapTheme?.decor || '#38bdf8'}; color:${mapTheme?.decor || '#38bdf8'};">${mapTheme?.name || 'Battlefield'}</span>
        <span class="currency-pill">Last clear: <strong id="btl-wave-reward" style="color:var(--accent-gold);">—</strong></span>
        <span class="currency-pill">HP: <strong id="btl-hp" style="color:var(--accent-emerald);">${stage.baseHp}</strong></span>
        <span class="currency-pill"><img class="currency-inline-icon" src="assets/icons/coin.png" alt="" aria-hidden="true"> Yen: <strong id="btl-cash" style="color:var(--accent-gold);">${stage.startingCash}</strong></span>
      </div>

      <div class="flex-row">
        <button type="button" id="btl-next-wave" class="btn btn-primary btn-sm">Start Wave</button>
        <button type="button" id="btl-speed" class="btn btn-secondary btn-sm">2x</button>
        <button type="button" id="btl-autowave" class="btn btn-secondary btn-sm">AutoWave: ON</button>
        <button type="button" id="btl-autoab" class="btn btn-secondary btn-sm">AutoSkill: ON</button>
        <button type="button" id="btl-pause" class="btn btn-secondary btn-sm">Pause</button>
        <button type="button" id="btl-exit" class="btn btn-danger btn-sm">Retreat</button>
      </div>
    </div>

    <div id="btl-boss-banner" class="panel" style="display:none; padding:0.45rem 0.75rem; border-color:var(--rarity-mythic); color:#fda4af; font-weight:700;"></div>

    <div class="battle-workspace">
      <div class="canvas-frame">
        <canvas id="battle-canvas" class="pixel-canvas" width="800" height="480"></canvas>
      </div>

      <aside class="battle-sidebar">
        <div class="panel" id="btl-inspector">
          <div class="panel-title">Deployment &amp; Inspector</div>
          <p class="muted" style="font-size:0.84rem;">
            Choose a hero from Squad Deployment, then click an open map tile. Click a placed unit to upgrade, change targeting, or trigger its skill.
          </p>
        </div>

        <div class="panel battle-deck-panel">
          <div class="battle-deck-heading"><span class="panel-title">Squad Deployment</span><button type="button" id="btl-cancel-place" class="btn btn-secondary btn-sm">Cancel <kbd>${formatKeyCode(ctx.state.keybinds.cancelPlacement)}</kbd></button></div>
          <div class="battle-deck" id="btl-deck">
            ${loadoutUnits.map((u, idx) => {
              const passives = u.passives || (u.passive ? [u.passive] : []);
              const passiveSummary = passives.map(passive => `${passive.name}: ${passive.desc}`).join(' | ') || 'No passive';
              return `
              <button type="button" class="deck-unit-btn ${idx === 0 ? 'is-selected' : ''}" data-unit="${u.id}" aria-pressed="${idx === 0}">
                <canvas class="pixel-canvas js-deck-sprite" data-unit="${u.id}" width="48" height="48"></canvas>
                <span class="deck-unit-info">
                  <strong>${u.displayName}${u.isShiny ? ' ✨ SHINY' : ''} · D${u.dupeLevel}</strong>
                  <span class="deck-unit-passive" title="${passiveSummary}">${passives.length} passive${passives.length === 1 ? '' : 's'} · ${passiveSummary}</span>
                </span>
                <span class="deck-unit-meta"><span class="deck-key-hint">${formatKeyCode(ctx.state.keybinds.slots[idx] || `Digit${idx + 1}`)}</span><span class="mono" style="color:var(--accent-gold);">${u.cost}¥</span><span class="muted js-deck-count" data-unit="${u.id}">0 / ${u.maxPlaced}</span></span>
              </button>
              `;
            }).join('')}
          </div>
        </div>

        <details class="panel battle-tips">
          <summary>Battle Tips</summary>
          <ul class="muted" style="font-size:0.78rem; display:flex; flex-direction:column; gap:0.28rem;">
            <li>&bull; <strong>Support</strong> towers boost nearby allies' DMG &amp; Speed.</li>
            <li>&bull; <strong>True</strong> damage ignores enemy armor &amp; Boss defense.</li>
            <li>&bull; <strong>Call Early Wave</strong> grants bonus Yen!</li>
          </ul>
        </details>
      </aside>
    </div>
  `;

  container.querySelectorAll('.js-deck-sprite').forEach(c => {
    const u = loadoutUnits.find(x => x.id === c.dataset.unit);
    if (u) paintUnitCanvas(c, u.appearance, 'idle', 0);
  });

  const canvas = container.querySelector('#battle-canvas');
  const hpEl = container.querySelector('#btl-hp');
  const cashEl = container.querySelector('#btl-cash');
  const waveEl = container.querySelector('#btl-wave');
  const waveRewardEl = container.querySelector('#btl-wave-reward');
  const bossBannerEl = container.querySelector('#btl-boss-banner');
  const inspectorEl = container.querySelector('#btl-inspector');

  const updateBattleUI = () => {
    if (!activeController) return;
    const sim = activeController.sim;
    hpEl.textContent = `${sim.baseHp} / ${sim.maxBaseHp}`;
    hpEl.style.color = sim.baseHp <= 5 ? '#f87171' : 'var(--accent-emerald)';
    cashEl.textContent = sim.cash;
    waveEl.textContent = `Wave ${Math.max(0, sim.waveIndex + 1)} / ${sim.waves.length}`;
    waveRewardEl.textContent = sim.lastWaveClearBonus ? `+${sim.lastWaveClearBonus.toLocaleString()}¥` : '—';

    if (sim.bossBanner) {
      bossBannerEl.style.display = 'block';
      bossBannerEl.textContent = sim.bossBanner;
    }

    container.querySelectorAll('.js-deck-count').forEach(el => {
      const uid = el.dataset.unit;
      const u = loadoutUnits.find(x => x.id === uid);
      const count = sim.towers.filter(t => t.unit.id === uid).length;
      el.textContent = `${count} / ${u.maxPlaced}`;
    });

    const nextWaveBtn = container.querySelector('#btl-next-wave');
    if (nextWaveBtn) {
      if (sim.waveIndex + 1 >= sim.waves.length) {
        nextWaveBtn.disabled = true;
        nextWaveBtn.textContent = 'Final Wave';
      } else {
        nextWaveBtn.disabled = false;
        nextWaveBtn.textContent = sim.waveIndex < 0 ? 'Start Wave 1' : sim.waveActive ? 'Call Early (+¥)' : `Next Wave (${sim.waveIndex + 2})`;
      }
    }

    renderTowerInspector(inspectorEl, activeController, updateBattleUI, toast);
  };

  activeController = new GameController(canvas, stage, difficulty, loadoutUnits, {
    keybinds: ctx.state.keybinds,
    onDeckSelection: (unitId) => {
      container.querySelectorAll('.deck-unit-btn').forEach(b => {
        const selected = b.dataset.unit === unitId;
        b.classList.toggle('is-selected', selected);
        b.setAttribute('aria-pressed', String(selected));
      });
    },
    onUpdateUI: updateBattleUI,
    onToast: toast,
    onBattleEnd: (status) => {
      showBattleResultModal(status, stage, difficulty, ctx);
    }
  });

  if (state.settings?.autoMaxSpeed) activeController.sim.speedMult = 5;
  const speedBtn = container.querySelector('#btl-speed');
  if (speedBtn) speedBtn.textContent = `${activeController.sim.speedMult}x`;

  // Deck button selection
  container.querySelectorAll('.deck-unit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!activeController) return;
      activeController.selectedDeckUnitId = btn.dataset.unit;
      activeController.selectedTowerId = null;
      activeController.callbacks.onDeckSelection(btn.dataset.unit);
    });
  });

  container.querySelector('#btl-cancel-place')?.addEventListener('click', () => {
    if (!activeController) return;
    activeController.selectedDeckUnitId = null;
    activeController.selectedTowerId = null;
    activeController.callbacks.onDeckSelection(null);
    updateBattleUI();
  });

  container.querySelector('#btl-next-wave')?.addEventListener('click', () => {
    activeController?.sim.startNextWave(true);
    updateBattleUI();
  });

  speedBtn?.addEventListener('click', () => {
    if (!activeController) return;
    const speeds = [1, 2, 3, 4, 5];
    const next = speeds[(speeds.indexOf(activeController.sim.speedMult) + 1) % speeds.length];
    activeController.sim.speedMult = next;
    speedBtn.textContent = `${next}x`;
  });

  const autoWaveBtn = container.querySelector('#btl-autowave');
  autoWaveBtn?.addEventListener('click', () => {
    if (!activeController) return;
    activeController.sim.autoWave = !activeController.sim.autoWave;
    autoWaveBtn.textContent = `AutoWave: ${activeController.sim.autoWave ? 'ON' : 'OFF'}`;
  });

  const autoAbBtn = container.querySelector('#btl-autoab');
  autoAbBtn?.addEventListener('click', () => {
    if (!activeController) return;
    activeController.sim.autoAbility = !activeController.sim.autoAbility;
    autoAbBtn.textContent = `AutoSkill: ${activeController.sim.autoAbility ? 'ON' : 'OFF'}`;
  });

  const pauseBtn = container.querySelector('#btl-pause');
  pauseBtn?.addEventListener('click', () => {
    if (!activeController) return;
    activeController.sim.paused = !activeController.sim.paused;
    pauseBtn.textContent = activeController.sim.paused ? 'Resume' : 'Pause';
  });

  container.querySelector('#btl-exit')?.addEventListener('click', () => {
    cleanupBattle();
    save();
    navigate('play');
  });

  activeController.start();
  updateBattleUI();
}

function formatKeyCode(code) {
  if (!code) return '—';
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num ${code.slice(6)}`;
  if (code.startsWith('Key')) return code.slice(3);
  return code;
}

function formatAttackType(type) {
  return ({ fullAoe: 'Full AoE', cone: 'Cone', line: 'Line', single: 'Single Target', splash: 'Target Splash', chain: 'Chain' })[type] || type;
}

function renderTowerInspector(el, controller, refreshFn, toast) {
  const sim = controller.sim;
  const tower = sim.towers.find(t => t.instanceId === controller.selectedTowerId);
  if (!tower) {
    const selectedUnit = sim.loadoutUnits.find(unit => unit.id === controller.selectedDeckUnitId);
    if (selectedUnit) {
      el.innerHTML = `
        <div class="flex-between" style="margin-bottom:0.45rem;">
          <strong style="color:${selectedUnit.rarityColor};">${selectedUnit.displayName}</strong>
          <span class="badge rarity-${selectedUnit.rarity}">Deployment</span>
        </div>
        <p class="muted" style="font-size:0.72rem; margin-bottom:0.35rem;"><strong style="color:var(--accent-gold);">Attack shape:</strong> ${formatAttackType(selectedUnit.attackType)}</p>
        ${(selectedUnit.passives || (selectedUnit.passive ? [selectedUnit.passive] : [])).map(passive => `<p class="muted" style="font-size:0.74rem; margin-bottom:0.3rem;"><strong style="color:var(--accent-cyan);">${passive.name}:</strong> ${passive.desc}</p>`).join('') || '<p class="muted" style="font-size:0.76rem;">No passive ability.</p>'}
        <p class="muted" style="font-size:0.74rem;"><strong>Ability:</strong> ${selectedUnit.ability.name}</p>
      `;
      return;
    }
    el.innerHTML = `
      <div class="panel-title">Deployment &amp; Inspector</div>
      <p class="muted" style="font-size:0.83rem;">
        Choose a hero from Squad Deployment, then click an open map tile. Click a deployed hero to upgrade or sell.
      </p>
    `;
    return;
  }

  const upgCost = sim.getUpgradeCost(tower);
  const sellRefund = Math.round(tower.investedCash * 0.7);
  const cdReady = tower.abilityCooldown <= 0;
  const maxTowerTier = tower.unit.maxTowerTier || 5;
  const attackUnlocks = [
    { tier: 3, name: 'Awakening Strike' },
    { tier: 5, name: 'Ascended Burst' },
    { tier: 7, name: 'Transcendent Chain' }
  ].filter(attack => attack.tier <= tower.tier && attack.tier <= maxTowerTier);

  el.innerHTML = `
    <div class="flex-between" style="margin-bottom:0.5rem;">
      <strong style="color:${tower.unit.rarityColor};">${tower.unit.displayName}</strong>
      <span class="badge rarity-${tower.unit.rarity}">Tier ${tower.tier}/${maxTowerTier}</span>
    </div>

    <div class="stat-table" style="margin-bottom:0.6rem; font-size:0.78rem;">
      <div class="stat-cell"><span>DMG</span><strong>${tower.damage}</strong></div>
      <div class="stat-cell"><span>SPA</span><strong>${tower.attackSpeed}s</strong></div>
      <div class="stat-cell"><span>RNG</span><strong>${tower.range}</strong></div>
      <div class="stat-cell"><span>Total DMG</span><strong>${tower.totalDamage}</strong></div>
    </div>
    <p class="muted" style="font-size:0.7rem; margin-bottom:0.3rem;"><strong style="color:var(--accent-gold);">Attack shape:</strong> ${formatAttackType(tower.unit.attackType)} · footprint shown on map while selected</p>
    <p class="muted" style="font-size:0.7rem; margin-bottom:0.25rem;"><strong style="color:var(--accent-gold);">Attack unlocks:</strong> ${attackUnlocks.map(attack => `T${attack.tier} ${attack.name}`).join(' · ') || 'Tier 3 Awakening Strike'}</p>
    <p class="muted" style="font-size:0.7rem; margin-bottom:0.5rem;"><strong style="color:var(--accent-gold);">Max-tier attack:</strong> ${tower.unit.maxUpgradeAttack?.name || 'Finisher'} · unlocks at Tier ${maxTowerTier}</p>
    ${(tower.unit.passives || (tower.unit.passive ? [tower.unit.passive] : [])).map(passive => `<p class="muted" style="font-size:0.72rem; margin-bottom:0.3rem;"><strong style="color:var(--accent-cyan);">${passive.name}:</strong> ${passive.desc}</p>`).join('')}

    <div style="display:flex; flex-direction:column; gap:0.45rem;">
      <button type="button" id="ins-upg" class="btn btn-gold btn-sm" ${!upgCost || sim.cash < upgCost ? 'disabled' : ''}>
        ${upgCost ? `Upgrade Tier ${tower.tier + 1} (${upgCost}¥)` : `Max Tier · ${tower.unit.maxUpgradeAttack?.name || 'Attack Unlocked'}`}
      </button>
      <button type="button" id="ins-target" class="btn btn-secondary btn-sm">
        Targeting: ${tower.targeting}
      </button>
      <button type="button" id="ins-skill" class="btn btn-primary btn-sm" ${cdReady ? '' : 'disabled'}>
        ${cdReady ? `Cast ${tower.unit.ability.name}` : `Skill CD: ${tower.abilityCooldown.toFixed(1)}s`}
      </button>
      <button type="button" id="ins-sell" class="btn btn-danger btn-sm">
        Sell (+${sellRefund}¥)
      </button>
    </div>
  `;

  el.querySelector('#ins-upg')?.addEventListener('click', () => {
    const res = sim.upgradeTower(tower.instanceId);
    if (!res.ok) toast(res.reason, 'warn');
    refreshFn();
  });

  el.querySelector('#ins-target')?.addEventListener('click', () => {
    sim.cycleTargeting(tower.instanceId);
    refreshFn();
  });

  el.querySelector('#ins-skill')?.addEventListener('click', () => {
    sim.triggerTowerAbility(tower.instanceId);
    refreshFn();
  });

  el.querySelector('#ins-sell')?.addEventListener('click', () => {
    sim.sellTower(tower.instanceId);
    controller.selectedTowerId = null;
    refreshFn();
  });
}

function showBattleResultModal(status, stage, difficulty, ctx) {
  const { state, save, navigate } = ctx;
  const dialog = document.getElementById('modal-battle-result');
  const titleEl = document.getElementById('modal-result-title');
  const bodyEl = document.getElementById('modal-result-body');

  if (status === 'victory') {
    const reward = rewardSystem.grantStageClearRewards(state, stage, difficulty);
    save();
    const stageIndex = ALL_STAGES.findIndex(candidate => candidate.id === stage.id);
    const nextCandidate = stageIndex >= 0 ? ALL_STAGES[stageIndex + 1] : null;
    const nextStage = nextCandidate && isStageUnlocked(nextCandidate, state.completedStages) ? nextCandidate : null;
    titleEl.textContent = `Victory! ${stage.stageCode}: ${stage.name}`;
    bodyEl.innerHTML = `
      <div class="stat-table">
        <div class="stat-cell"><span><img class="currency-inline-icon" src="assets/icons/coin.png" alt="" aria-hidden="true"> Coins Earned</span><strong style="color:var(--accent-gold);">+${reward.coins}</strong></div>
        <div class="stat-cell"><span><img class="currency-inline-icon" src="assets/icons/gem.png" alt="" aria-hidden="true"> Gems Earned</span><strong style="color:var(--accent-cyan);">+${reward.gems}${reward.isFirstClear ? ' (1st Clear!)' : ''}</strong></div>
        <div class="stat-cell"><span>Unit EXP</span><strong>+${reward.unitExp}</strong></div>
        <div class="stat-cell"><span>Player EXP</span><strong>+${reward.playerExp}${reward.leveledUp ? ' (LEVEL UP!)' : ''}</strong></div>
        ${reward.raidTokens > 0 ? `<div class="stat-cell"><span><img class="currency-inline-icon" src="assets/icons/raid-token.png" alt="" aria-hidden="true"> Raid Tokens</span><strong style="color:#fda4af;">+${reward.raidTokens}</strong></div>` : ''}
      </div>

      ${reward.unlockedUnits.length > 0 ? `
        <div class="panel" style="border-color:var(--rarity-god);">
          <strong style="color:var(--rarity-god);">RAID EXCLUSIVE UNIT OBTAINED!</strong>
          ${reward.unlockedUnits.map(u => `<div>${u.name} (${u.baseRarity}) joined your roster!</div>`).join('')}
        </div>
      ` : ''}

      ${reward.shinyUnits?.length ? `
        <div class="panel" style="border-color:var(--rarity-god); box-shadow:0 0 16px rgba(254,240,138,0.24);">
          <strong style="color:var(--rarity-god);">✨ SHINY COPIES UNLOCKED!</strong>
          ${reward.shinyUnits.map(u => `<div>You now own a separate shiny ${u.name} copy. Its dupes progress independently.</div>`).join('')}
        </div>
      ` : ''}

      <div>
        <div class="panel-title" style="margin-bottom:0.4rem;">Dropped Materials &amp; Fragments</div>
        ${reward.items.length === 0 ? '<p class="muted">No material drops this run.</p>' : `
          <div style="display:flex; flex-direction:column; gap:0.3rem;">
            ${reward.items.map(it => `<div class="mat-row"><span>${it.name}</span><strong class="mono">x${it.qty}</strong></div>`).join('')}
          </div>
        `}
      </div>

      <div class="dialog-actions">
        ${nextStage ? `<button type="button" id="res-next" class="btn btn-gold" autofocus>Next Stage: ${nextStage.stageCode} ${nextStage.name}</button>` : ''}
        <button type="button" id="res-replay" class="btn btn-secondary">Replay Stage</button>
        <button type="button" id="res-return" class="btn btn-primary" ${nextStage ? '' : 'autofocus'}>Back to Stages</button>
      </div>
    `;

    bodyEl.querySelector('#res-next')?.addEventListener('click', () => {
      dialog.close();
      ctx.startBattle(nextStage.id, difficulty);
    });
  } else {
    titleEl.textContent = `Defeat — ${stage.name}`;
    bodyEl.innerHTML = `
      <p class="muted">Your shrine defenses fell! Try upgrading your units in Loadout, evolving heroes, or adjusting tower placement.</p>
      <div class="dialog-actions">
        <button type="button" id="res-replay" class="btn btn-primary" autofocus>Retry Stage</button>
        <button type="button" id="res-return" class="btn btn-secondary">Back to Stages</button>
      </div>
    `;
  }

  bodyEl.querySelector('#res-replay')?.addEventListener('click', () => {
    dialog.close();
    ctx.startBattle(stage.id, difficulty);
  });

  bodyEl.querySelector('#res-return')?.addEventListener('click', () => {
    dialog.close();
    cleanupBattle();
    navigate('play');
  });

  dialog.showModal();
}
