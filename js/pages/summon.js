import { BANNERS, summoningSystem, getSummonCost, MAX_SUMMON_BATCH } from '../systems/summoningSystem.js';
import { unitSystem } from '../systems/unitSystem.js';
import { paintUnitCanvas } from '../core/spriteEngine.js';

let activeBannerId = 'standard';

function getMaxAffordableCount(gems, banner) {
  let maxCount = 0;
  for (let count = 1; count <= MAX_SUMMON_BATCH; count++) {
    if (getSummonCost(banner, count) > gems) break;
    maxCount = count;
  }
  return maxCount;
}

function getBasePreviewUnit(state, variantId) {
  const baseUnitId = unitSystem.getBaseUnitId(variantId);
  const owned = state.ownedUnits[baseUnitId];
  const previewState = {
    ...state,
    ownedUnits: {
      ...state.ownedUnits,
      [baseUnitId]: { ...(owned || {}), evoForm: null, shinyEvoForm: null }
    }
  };
  return unitSystem.getEffectiveUnit(previewState, variantId);
}

export function renderSummonPage(container, ctx) {
  const { state, save, toast } = ctx;
  const banner = BANNERS.find(item => item.id === activeBannerId) || BANNERS[0];
  const maxCount = getMaxAffordableCount(state.gems, banner);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="summon-heading" tabindex="-1">Summoning Gate</h1>
        <p class="page-subtitle">Choose a banner and summon new heroes. Summon results always show the unit’s base form.</p>
      </div>
      <div class="flex-row">
        <span class="badge rarity-Legendary">Legendary+ Pity: ${state.pity.legendary} / 20</span>
        <span class="badge rarity-God">Mythic/God Pity: ${state.pity.mythic} / 55</span>
      </div>
    </div>

    <div class="grid-2">
      <section class="panel summon-panel">
        <div class="flex-row" style="margin-bottom:0.75rem;">
          ${BANNERS.map(item => `
            <button type="button" class="btn btn-sm ${item.id === banner.id ? 'btn-gold' : 'btn-secondary'} js-pick-banner" data-banner="${item.id}">
              ${item.name}
            </button>
          `).join('')}
        </div>

        <h2 style="font-size:1.2rem; color:var(--accent-gold);">${banner.name}</h2>
        <p class="muted" style="font-size:0.86rem; margin:0.35rem 0 0.75rem;">${banner.subtitle}</p>

        <div class="flex-row summon-featured" style="margin-bottom:0.85rem;">
          ${banner.featuredUnits.map(uid => {
            const u = getBasePreviewUnit(state, unitSystem.getPreferredVariantId(state, uid));
            return `
              <div class="summon-featured-unit" style="border-color:${u.rarityColor};">
                <canvas class="pixel-canvas js-banner-sprite" data-unit="${u.variantId}" width="42" height="42"></canvas>
                <span>${u.name}</span>
              </div>
            `;
          }).join('')}
        </div>

        <div class="summon-actions">
          <button type="button" id="btn-summon-1" class="btn btn-primary" ${state.gems < banner.costSingle ? 'disabled' : ''}>
            Summon x1 (${banner.costSingle} <img class="currency-inline-icon" src="assets/icons/gem.png" alt="" aria-hidden="true">)
          </button>
          <button type="button" id="btn-summon-10" class="btn btn-gold" ${state.gems < getSummonCost(banner, 10) ? 'disabled' : ''}>
            Summon x10 (${getSummonCost(banner, 10)} <img class="currency-inline-icon" src="assets/icons/gem.png" alt="" aria-hidden="true">)
          </button>
          <button type="button" id="btn-summon-100" class="btn btn-gold" ${state.gems < getSummonCost(banner, 100) ? 'disabled' : ''}>
            Summon x100 (${getSummonCost(banner, 100)} <img class="currency-inline-icon" src="assets/icons/gem.png" alt="" aria-hidden="true">)
          </button>
          <button type="button" id="btn-summon-max" class="btn btn-secondary" ${maxCount === 0 ? 'disabled' : ''}>
            Max x${maxCount} (${getSummonCost(banner, maxCount)} <img class="currency-inline-icon" src="assets/icons/gem.png" alt="" aria-hidden="true">)
          </button>
        </div>
        <p class="muted summon-limit-note">Max uses the most summons you can afford, up to ${MAX_SUMMON_BATCH} per batch.</p>
      </section>

      <section class="panel summon-info-panel">
        <div class="panel-title">Banner Drop Rates &amp; Recent History</div>
        <div class="stat-table" style="margin-bottom:0.75rem;">
          ${Object.entries(banner.rates).map(([rarity, pct]) => `
            <div class="stat-cell">
              <span class="badge rarity-${rarity}">${rarity}</span>
              <strong>${pct}%</strong>
            </div>
          `).join('')}
        </div>
        <div class="muted" style="font-size:0.78rem; margin-bottom:0.45rem;">
          Duplicate copies raise that version’s dupe level to 5. Each dupe adds 10% damage and 5% resale value; Dupe 5 unlocks a unique passive. Normal and shiny copies progress separately. Shiny chance: ${Math.round(unitSystem.shinyRates.summon * 100)}% per summon.
        </div>
        <div class="summon-history-list">
          ${state.summonHistory.length === 0 ? '<span class="muted" style="font-size:0.8rem;">No summons recorded yet.</span>' :
            state.summonHistory.slice(0, 8).map(history => `
              <div class="mat-row" style="padding:0.3rem 0.55rem; font-size:0.78rem;">
                <span>${history.name} ${history.isNew ? '<strong style="color:var(--accent-emerald);">NEW</strong>' : '(Dup)'} ${history.shiny ? '<strong class="rarity-God">✨ SHINY!</strong>' : ''}</span>
                <span class="badge rarity-${history.rarity}">${history.rarity}</span>
              </div>
            `).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('.js-banner-sprite').forEach(canvas => {
    const unit = getBasePreviewUnit(state, canvas.dataset.unit);
    if (unit) paintUnitCanvas(canvas, unit.appearance, 'idle', 0);
  });

  container.querySelectorAll('.js-pick-banner').forEach(button => {
    button.addEventListener('click', () => {
      activeBannerId = button.dataset.banner;
      renderSummonPage(container, ctx);
    });
  });

  const doSummon = (count) => {
    const result = summoningSystem.summon(state, activeBannerId, count);
    if (!result.ok) {
      toast(result.reason, 'warn');
      return;
    }
    save();
    showSummonModal(result, ctx, () => renderSummonPage(container, ctx));
  };

  container.querySelector('#btn-summon-1')?.addEventListener('click', () => doSummon(1));
  container.querySelector('#btn-summon-10')?.addEventListener('click', () => doSummon(10));
  container.querySelector('#btn-summon-100')?.addEventListener('click', () => doSummon(100));
  container.querySelector('#btn-summon-max')?.addEventListener('click', () => {
    const currentBanner = BANNERS.find(item => item.id === activeBannerId) || BANNERS[0];
    doSummon(getMaxAffordableCount(state.gems, currentBanner));
  });
}

function showSummonModal(result, ctx, onDone) {
  const dialog = document.getElementById('modal-summon');
  document.getElementById('modal-summon-title').textContent = `${result.banner.name} — Results (x${result.results.length})`;
  const body = document.getElementById('modal-summon-body');
  body.innerHTML = `
    <div class="summon-grid">
      ${result.results.map((item, idx) => `
        <div class="unit-card anim-pop ${item.unit.baseRarity === 'God' ? 'anim-god-glow' : ''}" data-rarity="${item.unit.baseRarity}" style="animation-delay:${Math.min(idx, 20) * 20}ms; ${item.isShiny ? 'border-color:var(--rarity-god); box-shadow:0 0 18px rgba(254,240,138,0.45);' : ''}">
          <div class="unit-sprite-box">
            <canvas class="pixel-canvas js-sum-sprite" data-unit="${item.variantId}" width="${item.isShiny ? 64 : 52}" height="${item.isShiny ? 64 : 52}"></canvas>
          </div>
          <div class="unit-card-name">${item.unit.name}</div>
          <div class="unit-card-meta">
            <span class="badge rarity-${item.unit.baseRarity}">${item.unit.baseRarity}</span>
            ${item.isShiny ? '<span class="badge rarity-God">✨ SHINY</span>' : ''}
            <span>${item.isNew ? '<strong style="color:var(--accent-emerald);">NEW COPY</strong>' : `DUPE ${item.dupeLevel}/5${item.dupFragments ? ` · +${item.dupFragments} Frags` : ''}`}</span>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="dialog-actions">
      <form method="dialog"><button type="submit" class="btn btn-primary" autofocus>Collect All</button></form>
    </div>
  `;

  body.querySelectorAll('.js-sum-sprite').forEach(canvas => {
    const unit = getBasePreviewUnit(ctx.state, canvas.dataset.unit);
    if (unit) paintUnitCanvas(canvas, unit.appearance, 'ability', 0);
  });

  dialog.addEventListener('close', () => onDone?.(), { once: true });
  dialog.showModal();
}
