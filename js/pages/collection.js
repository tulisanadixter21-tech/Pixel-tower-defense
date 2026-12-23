import { ANIMES } from '../data/rarities.js';
import { UNIT_LIST } from '../data/units.js';
import { unitSystem } from '../systems/unitSystem.js';
import { paintUnitCanvas } from '../core/spriteEngine.js';

let colFilter = 'all';

export function renderCollectionPage(container, ctx) {
  const { state, navigate } = ctx;
  const ownedCount = Object.values(state.ownedUnits).reduce((total, owned) =>
    total + (owned.normalOwned === false ? 0 : 1) + (owned.shinyOwned || owned.shiny ? 1 : 0), 0);
  const indexUnits = UNIT_LIST.filter(unit => colFilter === 'all' || unit.anime === colFilter);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="collection-heading" tabindex="-1">Unit Collection</h1>
        <p class="page-subtitle">Browse your normal and shiny units, check their current forms, and open their evolution paths.</p>
      </div>
      <div class="flex-row">
        <button type="button" class="btn btn-primary" id="collection-go-summon">Go to Summon</button>
      </div>
    </div>

    <section class="panel">
      <div class="flex-between collection-toolbar">
        <div class="panel-title" style="margin:0;">Hero Collection Index (${ownedCount} copies owned)</div>
        <div class="flex-row collection-filters">
          <button type="button" class="btn btn-sm ${colFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" data-col-anime="all">All (${UNIT_LIST.length})</button>
          ${Object.values(ANIMES).map(anime => `
            <button type="button" class="btn btn-sm ${colFilter === anime.id ? 'btn-primary' : 'btn-secondary'}" data-col-anime="${anime.id}">${anime.name}</button>
          `).join('')}
        </div>
      </div>

      <div class="grid-cards">
        ${indexUnits.flatMap(base => {
          const variants = unitSystem.getOwnedVariants(state, base.id);
          return (variants.length ? variants : [base.id]).map(variantId => {
            const unit = unitSystem.getEffectiveUnit(state, variantId) || unitSystem.getEffectiveUnit({ ...state, ownedUnits: {} }, base.id);
            const owned = unitSystem.hasVariant(state, variantId);
            return `
              <article class="unit-card" data-rarity="${unit.rarity}" style="${owned ? '' : 'opacity:0.6; filter:grayscale(0.55);'}">
                <div class="unit-sprite-box">
                  <canvas class="pixel-canvas js-col-sprite" data-unit="${owned ? variantId : base.id}" width="${unit.appearance.shiny ? 64 : 52}" height="${unit.appearance.shiny ? 64 : 52}"></canvas>
                </div>
                <div class="unit-card-name">${unit.displayName}${unit.appearance.shiny ? ' ✨' : ''}</div>
                <div class="unit-card-meta">
                  <span class="badge rarity-${unit.rarity}">${unit.rarity}</span>
                  ${unit.appearance.shiny ? '<span class="badge rarity-God">SHINY</span>' : ''}
                  <span>${owned ? `LV ${unit.level} · DUPE ${unit.dupeLevel}/5` : unit.obtainable === 'raid' ? 'Raid Drop' : 'Summon'}</span>
                </div>
                <div class="muted" style="font-size:0.74rem;">${ANIMES[unit.anime].name} &bull; ${unit.role}</div>
                ${owned ? `<div class="muted" style="font-size:0.72rem;">+${Math.round(unit.dupeDamageBonus * 100)}% Dupe DMG · Value ${unit.unitValue}¥</div>` : ''}
                ${!owned && unit.obtainable === 'raid' ? `
                  <button type="button" class="btn btn-danger btn-sm js-go-raid" data-stage="${unit.raidSource}">Go to Raid</button>
                ` : owned ? `
                  <button type="button" class="btn btn-secondary btn-sm js-go-evo" data-unit="${variantId}">Evolution</button>
                ` : ''}
              </article>
            `;
          });
        }).join('')}
      </div>
    </section>
  `;

  container.querySelectorAll('.js-col-sprite').forEach(canvas => {
    const unit = unitSystem.getEffectiveUnit(state, canvas.dataset.unit);
    if (unit) paintUnitCanvas(canvas, unit.appearance, 'idle', 0);
  });

  container.querySelector('#collection-go-summon')?.addEventListener('click', () => navigate('summon'));
  container.querySelectorAll('[data-col-anime]').forEach(button => {
    button.addEventListener('click', () => {
      colFilter = button.dataset.colAnime;
      renderCollectionPage(container, ctx);
    });
  });
  container.querySelectorAll('.js-go-raid').forEach(button => {
    button.addEventListener('click', () => navigate('play', { focusStageId: button.dataset.stage }));
  });
  container.querySelectorAll('.js-go-evo').forEach(button => {
    button.addEventListener('click', () => navigate('evolution', { unitId: button.dataset.unit }));
  });
}
