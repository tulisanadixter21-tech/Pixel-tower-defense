import { ANIMES, RARITIES } from '../data/rarities.js';
import { UNIT_LIST } from '../data/units.js';
import { unitSystem } from '../systems/unitSystem.js';
import { paintUnitCanvas } from '../core/spriteEngine.js';

let filters = {
  rarity: 'all',
  anime: 'all',
  role: 'all',
  evoOnly: 'all',
  sort: 'power',
  query: ''
};
let selectedSlotTarget = null;

export function renderLoadoutPage(container, ctx) {
  const { state, save, toast, navigate } = ctx;
  const activeLoadout = unitSystem.getActiveLoadout(state);

  const ownedUnits = UNIT_LIST
    .flatMap(u => unitSystem.getOwnedVariants(state, u.id))
    .map(variantId => unitSystem.getEffectiveUnit(state, variantId))
    .filter(u => {
      if (filters.rarity !== 'all' && u.rarity !== filters.rarity) return false;
      if (filters.anime !== 'all' && u.anime !== filters.anime) return false;
      if (filters.role !== 'all' && u.role !== filters.role) return false;
      if (filters.evoOnly === 'evolved' && !u.evoFormId) return false;
      if (filters.evoOnly === 'base' && u.evoFormId) return false;
      if (filters.query && !u.displayName.toLowerCase().includes(filters.query.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (filters.sort === 'rarity') return (RARITIES[b.rarity]?.order || 0) - (RARITIES[a.rarity]?.order || 0);
      if (filters.sort === 'level') return b.level - a.level;
      if (filters.sort === 'anime') return a.anime.localeCompare(b.anime);
      return b.dps - a.dps;
    });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="loadout-heading" tabindex="-1">Squad Loadout &amp; Barracks</h1>
        <p class="page-subtitle">Build up to 3 saved 6-unit teams. Normal and shiny copies can be equipped independently and build dupes separately.</p>
      </div>
      <div class="flex-row">
        <span class="currency-pill">Unit EXP Pool: <strong>${state.unitExp}</strong></span>
        <button type="button" class="btn btn-primary" id="btn-go-play">Launch Stage</button>
      </div>
    </div>

    <div class="loadout-layout">
      <aside class="panel">
        <div class="flex-between" style="margin-bottom:0.65rem;">
          <div class="panel-title" style="margin:0;">Active Team (6 Slots)</div>
        </div>

        <div class="flex-row" style="margin-bottom:0.75rem;">
          ${state.loadouts.map((ld, idx) => `
            <button type="button" class="btn btn-sm ${idx === state.activeLoadoutIndex ? 'btn-primary' : 'btn-secondary'} js-switch-loadout" data-idx="${idx}">
              ${ld.name}
            </button>
          `).join('')}
        </div>

        <div class="flex-row" style="margin-bottom:0.75rem;">
          <label for="loadout-name-input" class="muted" style="font-size:0.78rem;">Name:</label>
          <input type="text" id="loadout-name-input" value="${activeLoadout.name}" maxlength="20" style="flex:1; min-width:120px;">
        </div>

        <div class="slots-grid">
          ${activeLoadout.slots.map((uid, idx) => {
            const u = uid ? unitSystem.getEffectiveUnit(state, uid) : null;
            const targeted = selectedSlotTarget === idx;
            return `
              <div class="loadout-slot ${u ? 'is-filled' : ''}" style="${targeted ? 'outline:2px solid var(--accent-gold);' : ''}">
                ${u ? `
                  <canvas class="pixel-canvas js-slot-sprite" data-unit="${u.id}" width="44" height="44"></canvas>
                  <strong style="font-size:0.8rem; text-align:center;">${u.displayName}</strong>
                  <span class="badge rarity-${u.rarity}">${u.rarity} LV${u.level}</span>
                  ${u.appearance.shiny ? '<span class="badge rarity-God">SHINY</span>' : ''}
                  <div class="flex-row">
                    <button type="button" class="btn btn-secondary btn-sm js-slot-target" data-slot="${idx}">Swap</button>
                    <button type="button" class="btn btn-danger btn-sm js-slot-remove" data-slot="${idx}">&times;</button>
                  </div>
                ` : `
                  <span class="muted mono" style="font-size:0.75rem;">SLOT ${idx + 1}</span>
                  <button type="button" class="btn btn-secondary btn-sm js-slot-target" data-slot="${idx}">
                    ${targeted ? 'Pick Unit &rarr;' : 'Select Slot'}
                  </button>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </aside>

      <section class="panel">
        <search>
          <div class="filter-bar" style="margin-bottom:0.9rem;">
            <input type="search" id="ld-search" placeholder="Search unit name..." value="${filters.query}" aria-label="Search owned units">
            <select id="ld-rarity" aria-label="Filter by rarity">
              <option value="all">All Rarities</option>
              ${Object.keys(RARITIES).map(r => `<option value="${r}" ${filters.rarity === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
            <select id="ld-anime" aria-label="Filter by anime">
              <option value="all">All Anime</option>
              ${Object.values(ANIMES).map(a => `<option value="${a.id}" ${filters.anime === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
            <select id="ld-role" aria-label="Filter by role">
              <option value="all">All Roles</option>
              ${['DPS', 'AOE', 'Slow', 'Support', 'Economy', 'Hybrid'].map(r => `<option value="${r}" ${filters.role === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
            <select id="ld-evo" aria-label="Filter by evolution form">
              <option value="all">All Forms</option>
              <option value="base" ${filters.evoOnly === 'base' ? 'selected' : ''}>Base Form</option>
              <option value="evolved" ${filters.evoOnly === 'evolved' ? 'selected' : ''}>Evolved</option>
            </select>
            <select id="ld-sort" aria-label="Sort units">
              <option value="power" ${filters.sort === 'power' ? 'selected' : ''}>Sort: DPS</option>
              <option value="rarity" ${filters.sort === 'rarity' ? 'selected' : ''}>Sort: Rarity</option>
              <option value="level" ${filters.sort === 'level' ? 'selected' : ''}>Sort: Level</option>
              <option value="anime" ${filters.sort === 'anime' ? 'selected' : ''}>Sort: Anime</option>
            </select>
          </div>
        </search>

        <div class="grid-cards">
          ${ownedUnits.map(u => {
            const isEquipped = activeLoadout.slots.includes(u.id);
            return `
              <article class="unit-card ${isEquipped ? 'is-equipped' : ''}" data-rarity="${u.rarity}">
                <div class="unit-sprite-box">
                  <canvas class="pixel-canvas js-unit-sprite" data-unit="${u.id}" width="${u.appearance.shiny ? 64 : 52}" height="${u.appearance.shiny ? 64 : 52}"></canvas>
                </div>
                <div class="unit-card-name" title="${u.displayName}">${u.displayName}</div>
                <div class="unit-card-meta">
                  <span class="badge rarity-${u.rarity}">${u.rarity}</span>
                  ${u.appearance.shiny ? '<span class="badge rarity-God">SHINY</span>' : ''}
                  <span>LV ${u.level} &bull; ${u.role}</span>
                </div>
                <div class="muted" style="font-size:0.74rem;">${u.evoFormId ? 'Evolved Form' : 'Base Form'} &bull; DPS ${u.dps} &bull; Dupe ${u.dupeLevel}/5</div>
                <div class="flex-row" style="margin-top:0.25rem;">
                  <button type="button" class="btn btn-primary btn-sm js-equip-unit" data-unit="${u.id}" style="flex:1;">
                    ${selectedSlotTarget !== null ? `Put Slot ${selectedSlotTarget + 1}` : isEquipped ? 'Equipped' : 'Equip'}
                  </button>
                  <button type="button" class="btn btn-secondary btn-sm js-inspect-unit" data-unit="${u.id}">Info</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('.js-unit-sprite, .js-slot-sprite').forEach(c => {
    const u = unitSystem.getEffectiveUnit(state, c.dataset.unit);
    if (u) paintUnitCanvas(c, u.appearance, 'idle', 0);
  });

  container.querySelector('#btn-go-play')?.addEventListener('click', () => navigate('play'));

  container.querySelectorAll('.js-switch-loadout').forEach(btn => {
    btn.addEventListener('click', () => {
      unitSystem.setActiveLoadoutIndex(state, Number(btn.dataset.idx));
      selectedSlotTarget = null;
      save();
      renderLoadoutPage(container, ctx);
    });
  });

  container.querySelector('#loadout-name-input')?.addEventListener('change', (e) => {
    activeLoadout.name = e.target.value.trim() || `Team ${state.activeLoadoutIndex + 1}`;
    save();
    renderLoadoutPage(container, ctx);
  });

  container.querySelectorAll('.js-slot-target').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.slot);
      selectedSlotTarget = selectedSlotTarget === slot ? null : slot;
      renderLoadoutPage(container, ctx);
    });
  });

  container.querySelectorAll('.js-slot-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const res = unitSystem.unequipSlot(state, Number(btn.dataset.slot));
      if (!res.ok) toast(res.reason, 'warn');
      else {
        save();
        renderLoadoutPage(container, ctx);
      }
    });
  });

  container.querySelectorAll('.js-equip-unit').forEach(btn => {
    btn.addEventListener('click', () => {
      const res = unitSystem.equipUnit(state, btn.dataset.unit, selectedSlotTarget);
      if (res.ok) {
        selectedSlotTarget = null;
        save();
        renderLoadoutPage(container, ctx);
      } else {
        toast(res.reason, 'warn');
      }
    });
  });

  container.querySelectorAll('.js-inspect-unit').forEach(btn => {
    btn.addEventListener('click', () => openUnitInspector(btn.dataset.unit, ctx, () => renderLoadoutPage(container, ctx)));
  });

  const bindFilter = (id, key) => {
    const el = container.querySelector(id);
    el?.addEventListener(key === 'query' ? 'input' : 'change', () => {
      filters[key] = el.value;
      renderLoadoutPage(container, ctx);
    });
  };
  bindFilter('#ld-search', 'query');
  bindFilter('#ld-rarity', 'rarity');
  bindFilter('#ld-anime', 'anime');
  bindFilter('#ld-role', 'role');
  bindFilter('#ld-evo', 'evoOnly');
  bindFilter('#ld-sort', 'sort');
}

export function openUnitInspector(unitId, ctx, onRefresh = null) {
  const { state, save, toast, navigate } = ctx;
    const u = unitSystem.getEffectiveUnit(state, unitId);
  const anime = ANIMES[u.anime];
  const lvCost = unitSystem.getLevelUpCost(u.level);

  const dialog = document.getElementById('modal-unit');
  document.getElementById('modal-unit-title').textContent = `${u.displayName} (${u.rarity})`;
  const body = document.getElementById('modal-unit-body');

  body.innerHTML = `
    <div style="display:flex; gap:1rem; flex-wrap:wrap; align-items:center;">
      <div class="unit-sprite-box" style="width:96px; height:96px;">
        <canvas id="inspect-unit-canvas" class="pixel-canvas" width="72" height="72"></canvas>
      </div>
      <div style="flex:1; min-width:220px;">
        <div class="flex-row">
          <span class="badge rarity-${u.rarity}">${u.rarity}</span>
          <span class="badge" style="color:${anime.accent};">${anime.name}</span>
          <span class="badge">${u.role}</span>
        </div>
        <h2 style="margin-top:0.35rem;">${u.displayName}</h2>
        <p class="muted" style="font-size:0.85rem;">${u.displayTitle} &bull; Level ${u.level} / 50</p>
      </div>
    </div>

    <div class="stat-table">
      <div class="stat-cell"><span>Damage</span><strong>${u.damage} (${u.damageType})</strong></div>
      <div class="stat-cell"><span>Attack Interval</span><strong>${u.attackSpeed}s (${u.dps} DPS)</strong></div>
      <div class="stat-cell"><span>Range</span><strong>${u.range} px</strong></div>
      <div class="stat-cell"><span>Deploy Cost</span><strong>${u.cost} Yen (Max ${u.maxPlaced})</strong></div>
      <div class="stat-cell"><span>Dupe / Unit Value</span><strong>${u.dupeLevel}/5 &bull; ${u.unitValue} Yen</strong></div>
      <div class="stat-cell"><span>Attack Pattern</span><strong>${({ fullAoe: 'Full AoE', cone: 'Cone', line: 'Line', single: 'Single Target', splash: 'Target Splash', chain: 'Chain' })[u.attackType] || u.attackType}</strong></div>
      <div class="stat-cell"><span>Crit / Income</span><strong>${Math.round(u.critChance * 100)}% / +${u.incomePerWave}</strong></div>
    </div>

    <div class="panel" style="padding:0.75rem;">
      <strong style="color:var(--accent-gold);">Special Ability: ${u.ability.name}</strong>
      <p class="muted" style="font-size:0.85rem; margin-top:0.25rem;">${u.ability.desc} (CD: ${u.ability.cooldown}s)</p>
      ${(u.passives || (u.passive ? [u.passive] : [])).length ? `
        <hr style="border:0; border-top:1px solid var(--border-subtle); margin:0.55rem 0;">
        <strong style="color:var(--accent-cyan);">Passives (${(u.passives || [u.passive]).length}, stack together)</strong>
        ${(u.passives || [u.passive]).map(passive => `<p class="muted" style="font-size:0.84rem; margin-top:0.2rem;"><strong>${passive.name}:</strong> ${passive.desc}</p>`).join('')}
      ` : ''}
    </div>

    <div class="panel" style="padding:0.75rem; border-color:${u.dupeLevel >= u.maxDupeLevel ? 'var(--rarity-god)' : 'var(--border-subtle)'};">
      <strong style="color:var(--accent-gold);">Duplicate Awakening: ${u.dupeLevel} / ${u.maxDupeLevel}</strong>
      <p class="muted" style="font-size:0.84rem; margin-top:0.25rem;">Each matching copy adds 10% damage and 5% unit resale value. Normal and shiny copies have separate dupe levels.</p>
      ${u.dupeLevel >= u.maxDupeLevel
        ? `<p style="font-size:0.84rem; margin-top:0.3rem;"><strong style="color:var(--accent-cyan);">Max passive unlocked: ${u.passives.at(-1)?.name || 'Awakened Technique'}</strong></p>`
        : `<p class="muted" style="font-size:0.8rem; margin-top:0.3rem;">${u.maxDupeLevel - u.dupeLevel} more matching ${u.maxDupeLevel - u.dupeLevel === 1 ? 'copy' : 'copies'} to unlock ${u.passives.length ? 'the signature max-dupe passive' : 'a signature anime passive'}.</p>`}
    </div>

    <div class="flex-between">
      <button type="button" id="btn-set-partner" class="btn btn-secondary btn-sm">Set Home Avatar</button>
      <div class="flex-row">
        ${u.appearance.shiny ? '<span class="badge rarity-God">✨ SHINY COPY</span>' : ''}
        <button type="button" id="btn-lv-up" class="btn btn-primary" ${u.level >= 50 ? 'disabled' : ''}>
          Level Up (${lvCost.unitExp} EXP + ${lvCost.coins}c)
        </button>
        <button type="button" id="btn-to-evo" class="btn btn-gold">Evolution Path</button>
      </div>
    </div>
  `;

  paintUnitCanvas(body.querySelector('#inspect-unit-canvas'), u.appearance, 'idle', 0);

  body.querySelector('#btn-set-partner')?.addEventListener('click', () => {
    state.avatarUnitId = unitId;
    save();
    toast(`${u.displayName} set as Commander Avatar!`, 'success');
  });

  body.querySelector('#btn-lv-up')?.addEventListener('click', () => {
    const res = unitSystem.levelUpUnit(state, unitId);
    if (res.ok) {
      save();
      toast(`${u.displayName} reached Level ${res.newLevel}!`, 'success');
      openUnitInspector(unitId, ctx, onRefresh);
      if (onRefresh) onRefresh();
    } else {
      toast(res.reason, 'warn');
    }
  });

  body.querySelector('#btn-to-evo')?.addEventListener('click', () => {
    dialog.close();
    navigate('evolution', { unitId: u.variantId });
  });

  if (!dialog.open) dialog.showModal();
}
