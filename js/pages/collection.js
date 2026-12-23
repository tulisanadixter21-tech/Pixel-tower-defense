import { ANIMES, RARITIES } from '../data/rarities.js';
import { UNIT_LIST } from '../data/units.js';
import { BANNERS, summoningSystem } from '../systems/summoningSystem.js';
import { unitSystem } from '../systems/unitSystem.js';
import { paintUnitCanvas } from '../core/spriteEngine.js';

let activeBannerId = 'standard';
let colFilter = 'all';

export function renderCollectionPage(container, ctx) {
  const { state, save, toast, navigate } = ctx;
  const banner = BANNERS.find(b => b.id === activeBannerId) || BANNERS[0];
  const ownedCount = Object.keys(state.ownedUnits).length;

  const indexUnits = UNIT_LIST.filter(u => colFilter === 'all' || u.anime === colFilter);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="collection-heading" tabindex="-1">Summoning Gate &amp; Index</h1>
        <p class="page-subtitle">Pull new anime heroes, track pity guarantees, and browse the 25-unit Encyclopedia.</p>
      </div>
      <div class="flex-row">
        <span class="badge rarity-Legendary">Legendary+ Pity: ${state.pity.legendary} / 20</span>
        <span class="badge rarity-God">Mythic/God Pity: ${state.pity.mythic} / 55</span>
      </div>
    </div>

    <div class="grid-2">
      <section class="panel">
        <div class="flex-row" style="margin-bottom:0.75rem;">
          ${BANNERS.map(b => `
            <button type="button" class="btn btn-sm ${b.id === banner.id ? 'btn-gold' : 'btn-secondary'} js-pick-banner" data-banner="${b.id}">
              ${b.name}
            </button>
          `).join('')}
        </div>

        <h2 style="font-size:1.2rem; color:var(--accent-gold);">${banner.name}</h2>
        <p class="muted" style="font-size:0.86rem; margin:0.35rem 0 0.75rem;">${banner.subtitle}</p>

        <div class="flex-row" style="margin-bottom:0.85rem;">
          ${banner.featuredUnits.map(uid => {
            const u = unitSystem.getEffectiveUnit(state, uid);
            return `
              <div style="display:flex; flex-direction:column; align-items:center; gap:0.2rem; padding:0.35rem; background:var(--bg-inset); border:1px solid ${u.rarityColor}; border-radius:6px;">
                <canvas class="pixel-canvas js-banner-sprite" data-unit="${uid}" width="42" height="42"></canvas>
                <span style="font-size:0.7rem;">${u.name}</span>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex-row">
          <button type="button" id="btn-summon-1" class="btn btn-primary" ${state.gems < banner.costSingle ? 'disabled' : ''}>
            Summon x1 (${banner.costSingle} Gems)
          </button>
          <button type="button" id="btn-summon-10" class="btn btn-gold" ${state.gems < banner.costMulti ? 'disabled' : ''}>
            Multi-Summon x10 (${banner.costMulti} Gems)
          </button>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title">Banner Drop Rates &amp; Recent History</div>
        <div class="stat-table" style="margin-bottom:0.75rem;">
          ${Object.entries(banner.rates).map(([r, pct]) => `
            <div class="stat-cell">
              <span class="badge rarity-${r}">${r}</span>
              <strong>${pct}%</strong>
            </div>
          `).join('')}
        </div>

        <div class="muted" style="font-size:0.78rem; margin-bottom:0.45rem;">
          Duplicates automatically convert into Character Fragments for Evolution. ✨ Shiny chance: ${Math.round(unitSystem.shinyRates.summon * 100)}% per summon; cosmetic only.
        </div>

        <div style="max-height:130px; overflow-y:auto; display:flex; flex-direction:column; gap:0.25rem;">
          ${state.summonHistory.length === 0 ? '<span class="muted" style="font-size:0.8rem;">No summons recorded yet.</span>' :
            state.summonHistory.slice(0, 8).map(h => `
              <div class="mat-row" style="padding:0.3rem 0.55rem; font-size:0.78rem;">
                <span>${h.name} ${h.isNew ? '<strong style="color:var(--accent-emerald);">NEW</strong>' : '(Dup)'} ${h.shiny ? '<strong class="rarity-God">✨ SHINY!</strong>' : ''}</span>
                <span class="badge rarity-${h.rarity}">${h.rarity}</span>
              </div>
            `).join('')}
        </div>
      </section>
    </div>

    <section class="panel">
      <div class="flex-between" style="margin-bottom:0.75rem;">
        <div class="panel-title" style="margin:0;">Hero Collection Index (${ownedCount} / 25 Owned)</div>
        <div class="flex-row">
          <button type="button" class="btn btn-sm ${colFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" data-col-anime="all">All (25)</button>
          ${Object.values(ANIMES).map(a => `
            <button type="button" class="btn btn-sm ${colFilter === a.id ? 'btn-primary' : 'btn-secondary'}" data-col-anime="${a.id}">${a.name}</button>
          `).join('')}
        </div>
      </div>

      <div class="grid-cards">
        ${indexUnits.map(base => {
          const u = unitSystem.getEffectiveUnit(state, base.id);
          const owned = Boolean(state.ownedUnits[base.id]);
          return `
            <article class="unit-card" data-rarity="${u.rarity}" style="${owned ? '' : 'opacity:0.6; filter:grayscale(0.55);'}">
              <div class="unit-sprite-box">
                <canvas class="pixel-canvas js-col-sprite" data-unit="${u.id}" width="52" height="52"></canvas>
              </div>
              <div class="unit-card-name">${u.displayName}</div>
              <div class="unit-card-meta">
                <span class="badge rarity-${u.rarity}">${u.rarity}</span>
                ${u.appearance.shiny ? '<span class="badge rarity-God">SHINY</span>' : ''}
                <span>${owned ? `LV ${u.level}` : u.obtainable === 'raid' ? 'Raid Drop' : 'Summon'}</span>
              </div>
              <div class="muted" style="font-size:0.74rem;">${ANIMES[u.anime].name} &bull; ${u.role}</div>
              ${!owned && u.obtainable === 'raid' ? `
                <button type="button" class="btn btn-danger btn-sm js-go-raid" data-stage="${u.raidSource}">Go to Raid</button>
              ` : owned ? `
                <button type="button" class="btn btn-secondary btn-sm js-go-evo" data-unit="${u.id}">Evolution</button>
              ` : ''}
            </article>
          `;
        }).join('')}
      </div>
    </section>
  `;

  container.querySelectorAll('.js-banner-sprite, .js-col-sprite').forEach(c => {
    const u = unitSystem.getEffectiveUnit(state, c.dataset.unit);
    if (u) paintUnitCanvas(c, u.appearance, 'idle', 0);
  });

  container.querySelectorAll('.js-pick-banner').forEach(btn => {
    btn.addEventListener('click', () => {
      activeBannerId = btn.dataset.banner;
      renderCollectionPage(container, ctx);
    });
  });

  container.querySelectorAll('[data-col-anime]').forEach(btn => {
    btn.addEventListener('click', () => {
      colFilter = btn.dataset.colAnime;
      renderCollectionPage(container, ctx);
    });
  });

  container.querySelectorAll('.js-go-raid').forEach(btn => {
    btn.addEventListener('click', () => navigate('play', { focusStageId: btn.dataset.stage }));
  });

  container.querySelectorAll('.js-go-evo').forEach(btn => {
    btn.addEventListener('click', () => navigate('evolution', { unitId: btn.dataset.unit }));
  });

  const doSummon = (count) => {
    const res = summoningSystem.summon(state, activeBannerId, count);
    if (!res.ok) {
      toast(res.reason, 'warn');
      return;
    }
    save();
    showSummonModal(res, ctx, () => renderCollectionPage(container, ctx));
  };

  container.querySelector('#btn-summon-1')?.addEventListener('click', () => doSummon(1));
  container.querySelector('#btn-summon-10')?.addEventListener('click', () => doSummon(10));
}

function showSummonModal(res, ctx, onDone) {
  const dialog = document.getElementById('modal-summon');
  document.getElementById('modal-summon-title').textContent = `${res.banner.name} — Results`;
  const body = document.getElementById('modal-summon-body');

  body.innerHTML = `
    <div class="summon-grid">
      ${res.results.map((r, idx) => `
        <div class="unit-card anim-pop ${r.unit.baseRarity === 'God' ? 'anim-god-glow' : ''}" data-rarity="${r.unit.baseRarity}" style="animation-delay:${idx * 55}ms; ${r.isShiny ? 'border-color:var(--rarity-god); box-shadow:0 0 18px rgba(254,240,138,0.45);' : ''}">
          <div class="unit-sprite-box">
            <canvas class="pixel-canvas js-sum-sprite" data-unit="${r.unit.id}" width="52" height="52"></canvas>
          </div>
          <div class="unit-card-name">${r.unit.name}</div>
          <div class="unit-card-meta">
            <span class="badge rarity-${r.unit.baseRarity}">${r.unit.baseRarity}</span>
            ${r.isShiny ? '<span class="badge rarity-God">✨ SHINY</span>' : ''}
            <span>${r.isNew ? '<strong style="color:var(--accent-emerald);">NEW!</strong>' : `+${r.dupFragments} Frags`}</span>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="dialog-actions">
      <form method="dialog">
        <button type="submit" class="btn btn-primary" autofocus>Collect All</button>
      </form>
    </div>
  `;

  body.querySelectorAll('.js-sum-sprite').forEach(c => {
    const u = unitSystem.getEffectiveUnit(ctx.state, c.dataset.unit);
    if (u) paintUnitCanvas(c, u.appearance, 'ability', 0);
  });

  dialog.addEventListener('close', () => {
    if (onDone) onDone();
  }, { once: true });

  dialog.showModal();
}
