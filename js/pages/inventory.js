import { getStageById } from '../data/stages.js';
import { inventorySystem } from '../systems/inventorySystem.js';
import { paintMaterialCanvas } from '../core/spriteEngine.js';

let invCategory = 'all';
let invSort = 'qty';

export function renderInventoryPage(container, ctx) {
  const { state, navigate } = ctx;
  const entries = inventorySystem.listOwnedEntries(state)
    .filter(item => invCategory === 'all' || item.category === invCategory)
    .sort((a, b) => invSort === 'name' ? a.name.localeCompare(b.name) : b.qty - a.qty);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="inventory-heading" tabindex="-1">Inventory &amp; Materials</h1>
        <p class="page-subtitle">Inspect crystals, anime relics, boss drops, raid tokens, and character fragments.</p>
      </div>
    </div>

    <div class="grid-3">
      <div class="panel">
        <span class="muted"><img class="currency-inline-icon" src="assets/icons/coin.png" alt="" aria-hidden="true"> Coins</span>
        <h2 class="mono currency-value-row" style="color:var(--accent-gold); font-size:1.5rem;"><img class="currency-icon currency-icon-lg" src="assets/icons/coin.png" alt="" aria-hidden="true">${state.coins.toLocaleString()}</h2>
      </div>
      <div class="panel">
        <span class="muted"><img class="currency-inline-icon" src="assets/icons/gem.png" alt="" aria-hidden="true"> Gems (Summon)</span>
        <h2 class="mono currency-value-row" style="color:var(--accent-cyan); font-size:1.5rem;"><img class="currency-icon currency-icon-lg" src="assets/icons/gem.png" alt="" aria-hidden="true">${state.gems.toLocaleString()}</h2>
      </div>
      <div class="panel">
        <span class="muted"><img class="currency-inline-icon" src="assets/icons/raid-token.png" alt="" aria-hidden="true"> Raid Tokens / Unit EXP</span>
        <h2 class="mono currency-value-row" style="color:#fda4af; font-size:1.5rem;"><img class="currency-icon currency-icon-lg" src="assets/icons/raid-token.png" alt="" aria-hidden="true">${state.raidTokens} <span style="color:var(--text-muted);">/ ${state.unitExp} EXP</span></h2>
      </div>
    </div>

    <div class="filter-bar">
      <span class="mono muted" style="font-size:0.8rem;">CATEGORY:</span>
      ${['all', 'Crystal', 'Anime Relic', 'Boss Drop', 'Raid Material', 'Fragment'].map(cat => `
        <button type="button" class="btn btn-sm ${invCategory === cat ? 'btn-primary' : 'btn-secondary'}" data-inv-cat="${cat}">
          ${cat === 'all' ? 'All Items' : cat}
        </button>
      `).join('')}

      <select id="inv-sort" aria-label="Sort inventory" style="margin-left:auto;">
        <option value="qty" ${invSort === 'qty' ? 'selected' : ''}>Sort: Quantity</option>
        <option value="name" ${invSort === 'name' ? 'selected' : ''}>Sort: Name</option>
      </select>
    </div>

    <section class="panel">
      ${entries.length === 0 ? `
        <p class="muted">No items match this category yet. Clear Story, Legend, or Raid stages to earn drops!</p>
      ` : `
        <div class="grid-cards">
          ${entries.map(item => {
            const farmId = item.farmStages?.[0];
            const farmStage = farmId ? getStageById(farmId) : null;
            return `
              <article class="unit-card" data-rarity="${item.rarity}">
                <div class="unit-sprite-box" style="height:58px;">
                  <canvas class="pixel-canvas js-inv-icon" data-color="${item.color}" data-shape="${item.shape}" width="34" height="34"></canvas>
                </div>
                <div class="unit-card-name" title="${item.name}">${item.name}</div>
                <div class="unit-card-meta">
                  <span class="badge rarity-${item.rarity}">${item.category}</span>
                  <strong class="mono">x${item.qty}</strong>
                </div>
                <p class="muted" style="font-size:0.73rem;">${item.description}</p>
                ${farmStage ? `
                  <button type="button" class="btn btn-secondary btn-sm js-inv-farm" data-stage="${farmStage.id}">
                    Farm: ${farmStage.stageCode}
                  </button>
                ` : ''}
              </article>
            `;
          }).join('')}
        </div>
      `}
    </section>
  `;

  container.querySelectorAll('.js-inv-icon').forEach(c => {
    paintMaterialCanvas(c, c.dataset.color, c.dataset.shape);
  });

  container.querySelectorAll('[data-inv-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      invCategory = btn.dataset.invCat;
      renderInventoryPage(container, ctx);
    });
  });

  container.querySelector('#inv-sort')?.addEventListener('change', (e) => {
    invSort = e.target.value;
    renderInventoryPage(container, ctx);
  });

  container.querySelectorAll('.js-inv-farm').forEach(btn => {
    btn.addEventListener('click', () => navigate('play', { focusStageId: btn.dataset.stage }));
  });
}
