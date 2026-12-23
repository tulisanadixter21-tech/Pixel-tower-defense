import { ANIMES } from '../data/rarities.js';
import { STORY_STAGES, LEGEND_STAGES, RAID_STAGES, getStageById, isStageUnlocked } from '../data/stages.js';
import { DROP_TABLES } from '../data/drops.js';
import { ENEMIES } from '../data/enemies.js';
import { UNITS } from '../data/units.js';
import { DIFFICULTIES } from '../core/scaling.js';
import { inventorySystem } from '../systems/inventorySystem.js';
import { rewardSystem } from '../systems/rewardSystem.js';
import { unitSystem } from '../systems/unitSystem.js';
import { paintUnitCanvas } from '../core/spriteEngine.js';

let selectedMode = null; // null shows 3 Mode Cards; 'story' | 'legend' | 'raid' shows stages
let selectedAnimeTab = 'all';
let selectedDifficulty = 'Normal';

export function renderPlayPage(container, ctx, params = {}) {
  if (params.mode) selectedMode = params.mode;
  if (params.focusStageId) {
    const st = getStageById(params.focusStageId);
    selectedMode = st.mode;
    selectedAnimeTab = st.anime;
  }

  const { state, startBattle, save, toast } = ctx;

  if (!selectedMode) {
    const storyClears = STORY_STAGES.filter(s => state.completedStages[s.id]).length;
    const legendClears = LEGEND_STAGES.filter(s => state.completedStages[s.id]).length;
    const raidClears = RAID_STAGES.filter(s => state.completedStages[s.id]).length;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 id="play-heading" tabindex="-1">Select Game Mode</h1>
          <p class="page-subtitle">Choose Story campaigns, Legend farming stages, or multi-phase Boss Raids.</p>
        </div>
      </div>

      <div class="mode-cards">
        <article class="mode-card" data-mode="story">
          <div>
            <div class="flex-between">
              <h2>Story Mode</h2>
              <span class="badge rarity-Rare">${storyClears} / ${STORY_STAGES.length} Cleared</span>
            </div>
            <p class="muted" style="margin-top:0.5rem;">Experience 5 anime-themed campaigns with progressive difficulty and iconic bosses.</p>
            <ul style="margin-top:0.75rem; font-size:0.84rem; display:flex; flex-direction:column; gap:0.3rem;">
              <li>&bull; <strong>Difficulty:</strong> Beginner to Intermediate</li>
              <li>&bull; <strong>Rewards:</strong> Coins, Gems, Unit EXP, Basic Crystals &amp; Fragments</li>
              <li>&bull; <strong>Structure:</strong> 25 quick stages (5–7 waves)</li>
            </ul>
          </div>
          <button type="button" class="btn btn-primary" data-pick-mode="story">Select Story Stage</button>
        </article>

        <article class="mode-card" data-mode="legend">
          <div>
            <div class="flex-between">
              <h2>Legend Stages</h2>
              <span class="badge rarity-Legendary">${legendClears} / ${LEGEND_STAGES.length} Cleared</span>
            </div>
            <p class="muted" style="margin-top:0.5rem;">Primary farming grounds for Starlight Prisms, Celestial Cores, and Boss Evolution Drops.</p>
            <ul style="margin-top:0.75rem; font-size:0.84rem; display:flex; flex-direction:column; gap:0.3rem;">
              <li>&bull; <strong>Difficulty:</strong> Normal, Hard &amp; Nightmare</li>
              <li>&bull; <strong>Rewards:</strong> High Material Drop Rates &amp; Boss Cores</li>
              <li>&bull; <strong>Structure:</strong> 10 longer stages (10–12 waves)</li>
            </ul>
          </div>
          <button type="button" class="btn btn-gold" data-pick-mode="legend">Select Legend Stage</button>
        </article>

        <article class="mode-card" data-mode="raid">
          <div>
            <div class="flex-between">
              <h2>Raid Mode</h2>
              <span class="badge rarity-Mythic">${raidClears} / ${RAID_STAGES.length} Cleared</span>
            </div>
            <p class="muted" style="margin-top:0.5rem;">Face 3-phase Raid Bosses with tower-stunning abilities for Secret &amp; God unit drops.</p>
            <ul style="margin-top:0.75rem; font-size:0.84rem; display:flex; flex-direction:column; gap:0.3rem;">
              <li>&bull; <strong>Difficulty:</strong> Endgame (Normal / Nightmare)</li>
              <li>&bull; <strong>Rewards:</strong> Raid-Exclusive Units, Raid Tokens &amp; Transcendent Gems</li>
              <li>&bull; <strong>Bosses:</strong> Aizen, Madara, Kaido &amp; Sukuna</li>
            </ul>
          </div>
          <button type="button" class="btn btn-danger" data-pick-mode="raid">Enter Raid Lobby</button>
        </article>
      </div>
    `;

    container.querySelectorAll('[data-pick-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMode = btn.dataset.pickMode;
        selectedDifficulty = 'Normal';
        renderPlayPage(container, ctx);
      });
    });
    return;
  }

  // Stage Selection Interface
  const modeTitle = selectedMode === 'story' ? 'Story Campaigns' : selectedMode === 'legend' ? 'Legend Farming Stages' : 'Raid Boss Encounters';
  let stages = selectedMode === 'story' ? STORY_STAGES : selectedMode === 'legend' ? LEGEND_STAGES : RAID_STAGES;
  if (selectedAnimeTab !== 'all') {
    stages = stages.filter(s => s.anime === selectedAnimeTab);
  }

  const raidShopHtml = selectedMode === 'raid' ? `
    <section class="panel">
      <div class="flex-between" style="margin-bottom:0.65rem;">
        <div class="panel-title" style="margin:0;"><img class="currency-inline-icon" src="assets/icons/raid-token.png" alt="" aria-hidden="true"> Raid Token Exchange (${state.raidTokens})</div>
        <span class="muted" style="font-size:0.82rem;">Guaranteed unlock path &bull; ${Math.round(unitSystem.shinyRates.raid * 100)}% shiny chance per unit claim</span>
      </div>
      <div class="grid-cards">
        ${['aizen', 'kaido', 'madara', 'sukuna'].map(uid => {
          const u = UNITS[uid];
          const displayUnit = unitSystem.getEffectiveUnit(state, unitSystem.getPreferredVariantId(state, uid));
          const cost = u.baseRarity === 'God' ? 320 : u.baseRarity === 'Secret' ? 260 : 200;
          const owned = unitSystem.getOwnedVariants(state, uid).length > 0;
          return `
            <div class="unit-card" data-rarity="${u.baseRarity}">
              <div class="unit-sprite-box raid-unit-sprite-box">
                <canvas class="pixel-canvas js-raid-sprite" data-unit="${displayUnit.variantId}" width="72" height="72"></canvas>
              </div>
              <div class="unit-card-name">${displayUnit.displayName}</div>
              <div class="unit-card-meta">
                <span class="badge rarity-${u.baseRarity}">${u.baseRarity}</span>
                ${displayUnit.appearance.shiny ? '<span class="badge rarity-God">✨ SHINY</span>' : ''}
                <span>${owned ? 'Owned (+20 Frags)' : 'Exclusive'}</span>
              </div>
              <button type="button" class="btn btn-gold btn-sm js-buy-raid" data-unit="${uid}" ${state.raidTokens < cost ? 'disabled' : ''}>
                ${cost} Tokens
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  ` : '';

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="play-heading" tabindex="-1">${modeTitle}</h1>
        <p class="page-subtitle">Inspect drop rates, boss mechanics, and scaling before deploying your squad.${selectedMode === 'raid' ? ` Raid unit drops and token claims each have a ${Math.round(unitSystem.shinyRates.raid * 100)}% chance to be shiny; shiny forms are cosmetic.` : ''}</p>
      </div>
      <button type="button" id="btn-back-modes" class="btn btn-secondary">&larr; All Modes</button>
    </div>

    <div class="filter-bar">
      <span class="mono muted" style="font-size:0.8rem;">REALM:</span>
      <button type="button" class="btn btn-sm ${selectedAnimeTab === 'all' ? 'btn-primary' : 'btn-secondary'}" data-anime="all">All Realms</button>
      ${Object.values(ANIMES).map(a => `
        <button type="button" class="btn btn-sm ${selectedAnimeTab === a.id ? 'btn-primary' : 'btn-secondary'}" data-anime="${a.id}">${a.name}</button>
      `).join('')}

      ${selectedMode !== 'story' ? `
        <span class="mono muted" style="margin-left:auto; font-size:0.8rem;">DIFFICULTY:</span>
        ${(selectedMode === 'raid' ? ['Normal', 'Nightmare'] : ['Normal', 'Hard', 'Nightmare']).map(d => `
          <button type="button" class="btn btn-sm ${selectedDifficulty === d ? 'btn-gold' : 'btn-secondary'}" data-diff="${d}">${d}</button>
        `).join('')}
      ` : ''}
    </div>

    ${raidShopHtml}

    <div class="stage-list">
      ${stages.map(st => {
        const anime = ANIMES[st.anime];
        const cleared = state.completedStages[st.id];
        const unlocked = isStageUnlocked(st, state.completedStages);
        const reqStage = st.unlockReq ? getStageById(st.unlockReq) : null;
        const boss = st.bossId ? ENEMIES[st.bossId] : null;
        return `
          <article class="stage-card ${cleared ? 'is-cleared' : ''} ${unlocked ? '' : 'is-locked'}">
            <div class="flex-between">
              <span class="mono" style="color:${anime.accent}; font-weight:700;">${st.stageCode} &bull; ${anime.name}</span>
              ${!unlocked ? '<span class="badge" style="color:#f87171;">LOCKED</span>' : cleared ? `<span class="badge rarity-Secret">Cleared x${cleared.clears}</span>` : `<span class="badge rarity-${st.recRarity}">Unlocked</span>`}
            </div>
            <h2 style="font-size:1rem;">${st.name}</h2>
            <div class="muted" style="font-size:0.8rem;">
              Waves: <strong>${st.waves}</strong> &bull; Rec LV: <strong>${st.recLevel}+</strong> (${st.recRarity})
            </div>
            ${!unlocked && reqStage ? `<div style="font-size:0.78rem; color:#fda4af;">Unlock: Clear ${reqStage.stageCode} (${reqStage.name})</div>` : boss ? `<div style="font-size:0.8rem; color:#fda4af;">Boss: <strong>${boss.name}</strong></div>` : `<div class="muted" style="font-size:0.8rem;">Standard Wave Encounter</div>`}
            ${st.bossSummary ? `<p class="muted" style="font-size:0.77rem;">${st.bossSummary}</p>` : ''}
            <div class="flex-between" style="margin-top:auto; padding-top:0.35rem;">
              <span class="mono" style="font-size:0.76rem; color:var(--accent-gold);">+${st.rewards.coins}c / +${st.rewards.gems}g</span>
              <button type="button" class="btn btn-primary btn-sm js-inspect-stage" data-stage="${st.id}" ${unlocked ? '' : 'disabled'}>
                ${unlocked ? 'Briefing &amp; Play' : 'Locked'}
              </button>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  container.querySelector('#btn-back-modes')?.addEventListener('click', () => {
    selectedMode = null;
    renderPlayPage(container, ctx);
  });

  container.querySelectorAll('[data-anime]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedAnimeTab = btn.dataset.anime;
      renderPlayPage(container, ctx);
    });
  });

  container.querySelectorAll('[data-diff]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedDifficulty = btn.dataset.diff;
      renderPlayPage(container, ctx);
    });
  });

  container.querySelectorAll('.js-raid-sprite').forEach(c => {
    const u = unitSystem.getEffectiveUnit(state, c.dataset.unit);
    if (u) paintUnitCanvas(c, u.appearance, 'idle', 0);
  });

  container.querySelectorAll('.js-buy-raid').forEach(btn => {
    btn.addEventListener('click', () => {
      const res = rewardSystem.buyRaidUnit(state, btn.dataset.unit);
      if (res.ok) {
        save();
        toast(res.shinyFound
          ? res.isNew ? `✨ SHINY ${res.unit.name} copy unlocked! Its dupes track separately.` : `✨ SHINY ${res.unit.name} reached Dupe ${res.dupeLevel}/5!`
          : res.isNew ? `Unlocked Raid Unit: ${res.unit.name}!` : `Obtained ${res.unit.name} Dupe ${res.dupeLevel}/5 (+${res.fragments} Fragments).`, 'success');
        renderPlayPage(container, ctx);
      } else {
        toast(res.reason, 'warn');
      }
    });
  });

  container.querySelectorAll('.js-inspect-stage').forEach(btn => {
    btn.addEventListener('click', () => openStageBriefing(btn.dataset.stage, ctx));
  });

  if (params.focusStageId) {
    const st = getStageById(params.focusStageId);
    if (isStageUnlocked(st, state.completedStages)) {
      openStageBriefing(params.focusStageId, ctx);
    } else {
      const req = st.unlockReq ? getStageById(st.unlockReq) : null;
      toast(`${st.stageCode} is locked! Clear ${req ? req.stageCode : 'previous stage'} first.`, 'warn');
    }
  }
}

export function openStageBriefing(stageId, ctx) {
  const stage = getStageById(stageId);
  const diffName = stage.mode === 'story' ? 'Normal' : selectedDifficulty;
  const diff = DIFFICULTIES[diffName] || DIFFICULTIES.Normal;
  const anime = ANIMES[stage.anime];
  const boss = stage.bossId ? ENEMIES[stage.bossId] : null;
  const drops = DROP_TABLES[stage.dropTableId] || [];
  const cleared = ctx.state.completedStages[stage.id];

  const dialog = document.getElementById('modal-stage');
  const titleEl = document.getElementById('modal-stage-title');
  const bodyEl = document.getElementById('modal-stage-body');

  titleEl.textContent = `${stage.stageCode}: ${stage.name}`;
  bodyEl.innerHTML = `
    <div class="stat-table">
      <div class="stat-cell"><span>Realm</span><strong>${anime.name}</strong></div>
      <div class="stat-cell"><span>Difficulty</span><strong>${diffName} (HP x${diff.hpMult})</strong></div>
      <div class="stat-cell"><span>Waves</span><strong>${stage.waves}</strong></div>
      <div class="stat-cell"><span>Recommended</span><strong>LV ${stage.recLevel}+ (${stage.recRarity})</strong></div>
    </div>

    ${boss ? `
      <div class="panel" style="padding:0.75rem; border-color:var(--rarity-mythic);">
        <strong style="color:#fda4af;">Boss Encounter: ${boss.name}</strong>
        <p class="muted" style="font-size:0.84rem; margin-top:0.25rem;">
          ${stage.bossSummary || 'Powerful stage boss with armored defense and heavy base damage.'}
        </p>
      </div>
    ` : ''}

    <div>
      <div class="panel-title" style="margin-bottom:0.45rem;">Guaranteed &amp; Drop Table (${diffName})</div>
      <div style="display:flex; flex-direction:column; gap:0.35rem;">
        <div class="mat-row">
          <span>Clear Rewards</span>
          <strong class="mono" style="color:var(--accent-gold);">
            +${Math.round(stage.rewards.coins * diff.rewardMult)} Coins &bull;
            +${Math.round(stage.rewards.gems * diff.rewardMult)}${!cleared ? ` (+${stage.rewards.firstClearGems} First Clear)` : ''} Gems
            ${stage.rewards.raidTokens ? ` &bull; +${Math.round(stage.rewards.raidTokens * diff.rewardMult)} Raid Tokens` : ''}
          </strong>
        </div>
        ${drops.map(d => {
          const chance = Math.min(100, Math.round((d.rate + diff.dropBonus) * 100));
          if (d.unitDrop) {
            const u = UNITS[d.unitDrop];
            return `
              <div class="mat-row">
                <span>Raid Unit Drop: <strong style="color:var(--rarity-${u.baseRarity});">${u.name} (${u.baseRarity})</strong></span>
                <span class="badge rarity-${u.baseRarity}">${chance}%</span>
              </div>
            `;
          }
          const meta = inventorySystem.getItemMeta(d.itemId);
          return `
            <div class="mat-row">
              <span>${meta.name} (${d.min}–${d.max}x)</span>
              <span class="badge rarity-${meta.rarity}">${chance}%</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="dialog-actions">
      <button type="button" id="btn-launch-stage" class="btn btn-emerald" autofocus>Deploy Squad &amp; Start</button>
    </div>
  `;

  bodyEl.querySelector('#btn-launch-stage').addEventListener('click', () => {
    dialog.close();
    ctx.startBattle(stage.id, diffName);
  });

  dialog.showModal();
}
