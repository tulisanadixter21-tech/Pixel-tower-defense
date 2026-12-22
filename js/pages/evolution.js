import { ANIMES } from '../data/rarities.js';
import { UNIT_LIST } from '../data/units.js';
import { getStageById } from '../data/stages.js';
import { evolutionSystem } from '../systems/evolutionSystem.js';
import { unitSystem } from '../systems/unitSystem.js';
import { paintUnitCanvas, paintMaterialCanvas } from '../core/spriteEngine.js';

let selectedUnitId = 'ichigo';

export function renderEvolutionPage(container, ctx, params = {}) {
  if (params.unitId) selectedUnitId = params.unitId;
  const { state, save, toast, navigate } = ctx;

  if (!state.ownedUnits[selectedUnitId]) {
    const firstOwned = Object.keys(state.ownedUnits)[0];
    if (firstOwned) selectedUnitId = firstOwned;
  }

  const currentUnit = unitSystem.getEffectiveUnit(state, selectedUnitId);
  const availableEvos = evolutionSystem.getAvailableEvolutions(state, selectedUnitId);
  const allPaths = evolutionSystem.getAllPathsForUnit(selectedUnitId);
  const treeForms = new Map(allPaths.map(form => [form.formId, form]));
  const getDepth = (form, seen = new Set()) => {
    if (!form.fromForm || !treeForms.has(form.fromForm) || seen.has(form.formId)) return 1;
    seen.add(form.formId);
    return getDepth(treeForms.get(form.fromForm), seen) + 1;
  };
  const treeLevels = [
    [{ formId: null, name: currentUnit.name, title: currentUnit.title, newRarity: currentUnit.baseRarity }],
    ...Array.from({ length: Math.max(0, ...allPaths.map(form => getDepth(form))) }, (_, idx) =>
      allPaths.filter(form => getDepth(form) === idx + 1)
    ).filter(level => level.length)
  ];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="evolution-heading" tabindex="-1">Awakening &amp; Evolution Forge</h1>
        <p class="page-subtitle">Transform units into stronger forms, unlock Legendary-to-God ascensions, and farm missing materials.</p>
      </div>
    </div>

    <div class="evo-layout">
      <aside class="panel" style="max-height:70dvh; overflow-y:auto;">
        <div class="panel-title">Select Hero (${Object.keys(state.ownedUnits).length} Owned)</div>
        <div style="display:flex; flex-direction:column; gap:0.45rem;">
          ${UNIT_LIST.filter(u => state.ownedUnits[u.id]).map(base => {
            const eff = unitSystem.getEffectiveUnit(state, base.id);
            const nexts = evolutionSystem.getAvailableEvolutions(state, base.id);
            const ready = nexts.some(n => evolutionSystem.checkRequirements(state, base.id, n.formId).canEvolve);
            return `
              <button type="button" class="mat-row ${base.id === selectedUnitId ? 'btn-primary' : ''}" data-pick-unit="${base.id}" style="width:100%; text-align:left;">
                <div class="flex-row">
                  <canvas class="pixel-canvas js-evo-list-sprite" data-unit="${base.id}" width="32" height="32"></canvas>
                  <div>
                    <div style="font-weight:700; font-size:0.85rem;">${eff.displayName}</div>
                    <div class="muted" style="font-size:0.72rem;">${eff.rarity} &bull; ${nexts.length ? `${nexts.length} Next` : 'Max Form'}</div>
                  </div>
                </div>
                ${ready ? '<span class="badge rarity-God">READY</span>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      </aside>

      <section class="panel" style="display:flex; flex-direction:column; gap:1rem;">
        ${availableEvos.length === 0 ? `
          <div class="evo-box">
            <canvas id="evo-cur-sprite" class="pixel-canvas" width="72" height="72"></canvas>
            <span class="badge rarity-${currentUnit.rarity}">${currentUnit.rarity}</span>
            <h2>${currentUnit.displayName}</h2>
            <p class="muted">${currentUnit.displayTitle}</p>
            <strong style="color:var(--accent-gold); margin-top:0.5rem;">Maximum Awakening Reached!</strong>
          </div>
        ` : availableEvos.map((evo, branchIdx) => {
          const req = evolutionSystem.checkRequirements(state, selectedUnitId, evo.formId);
          const nextDmg = Math.round(currentUnit.baseDamage || currentUnit.damage * (evo.statBoost.damage || 1));
          const previewBaseDmg = Math.round(
            unitSystem.getEffectiveUnit({ ...state, ownedUnits: { [selectedUnitId]: { id: selectedUnitId, level: currentUnit.level, evoForm: evo.formId } } }, selectedUnitId).damage
          );
          const previewObj = unitSystem.getEffectiveUnit({
            ...state,
            ownedUnits: { [selectedUnitId]: { id: selectedUnitId, level: currentUnit.level, evoForm: evo.formId } }
          }, selectedUnitId);
          const newPassive = previewObj.passives?.[previewObj.passives.length - 1];
          void nextDmg;
          void previewBaseDmg;

          return `
            <div class="panel" style="background:var(--bg-inset); border-color:var(--border-bright);">
              <div class="flex-between" style="margin-bottom:0.75rem;">
                <span class="panel-title" style="margin:0;">
                  ${evo.branchLabel ? `Branch ${branchIdx + 1}: ${evo.branchLabel}` : 'Next Evolution Awakening'}
                </span>
                <span class="badge rarity-${evo.newRarity}">${currentUnit.rarity} &rarr; ${evo.newRarity}</span>
              </div>

              <div class="evo-stage-compare">
                <div class="evo-box">
                  <span class="muted mono" style="font-size:0.72rem;">CURRENT FORM</span>
                  <canvas class="pixel-canvas js-evo-preview" data-unit="${selectedUnitId}" data-form="${currentUnit.evoFormId || ''}" width="68" height="68"></canvas>
                  <strong>${currentUnit.displayName}</strong>
                  <span class="badge rarity-${currentUnit.rarity}">${currentUnit.rarity}</span>
                  <div class="muted" style="font-size:0.78rem;">DMG ${currentUnit.damage} &bull; DPS ${currentUnit.dps} &bull; RNG ${currentUnit.range}</div>
                </div>

                <div class="mono" style="font-size:1.5rem; color:var(--accent-gold); text-align:center;">&rarr;</div>

                <div class="evo-box" style="border-color:var(--rarity-${evo.newRarity});">
                  <span class="muted mono" style="font-size:0.72rem;">EVOLVED PREVIEW</span>
                  <canvas class="pixel-canvas js-evo-preview" data-unit="${selectedUnitId}" data-form="${evo.formId}" width="68" height="68"></canvas>
                  <strong>${previewObj.displayName}</strong>
                  <span class="badge rarity-${evo.newRarity}">${evo.newRarity}</span>
                  <div style="font-size:0.78rem; color:var(--accent-emerald);">
                    DMG ${previewObj.damage} &bull; DPS ${previewObj.dps} &bull; RNG ${previewObj.range}
                  </div>
                  <div class="muted" style="font-size:0.74rem;">Ability: ${previewObj.ability.name}</div>
                  <div class="muted" style="font-size:0.72rem;"><strong>New passive:</strong> ${newPassive?.name} — ${newPassive?.desc}</div>
                  <div class="muted" style="font-size:0.7rem;">Passives stack (${previewObj.passives.length}); on-hit effects: ${previewObj.statusEffects.map(effect => `${effect.type} ${Math.round(effect.value * 100)}%`).join(', ')}</div>
                </div>
              </div>

              <div style="margin-top:0.9rem;">
                <div class="panel-title" style="margin-bottom:0.45rem;">Required Materials &amp; Drop Locations</div>
                <div style="display:flex; flex-direction:column; gap:0.45rem;">
                  ${req.checks.map(c => {
                    const firstFarm = c.meta.farmStages?.[0];
                    const farmStage = firstFarm ? getStageById(firstFarm) : null;
                    return `
                      <div class="mat-row">
                        <div class="flex-row">
                          <canvas class="pixel-canvas js-mat-icon" data-color="${c.meta.color}" data-shape="${c.meta.shape}" width="24" height="24"></canvas>
                          <div>
                            <div style="font-size:0.86rem; font-weight:600;">${c.name}</div>
                            <div class="muted" style="font-size:0.74rem;">Drops in: ${farmStage ? `${farmStage.stageCode} ${farmStage.name}` : 'Stages / Summon'}</div>
                          </div>
                        </div>
                        <div class="flex-row">
                          <span class="mono" style="color:${c.met ? 'var(--accent-emerald)' : '#fda4af'};">
                            ${c.have} / ${c.need}
                          </span>
                          ${!c.met && farmStage ? `
                            <button type="button" class="btn btn-primary btn-sm js-farm-mat" data-stage="${farmStage.id}">Farm Material</button>
                          ` : ''}
                        </div>
                      </div>
                    `;
                  }).join('')}

                  <div class="mat-row">
                    <span>Evolution Cost (Coins)</span>
                    <span class="mono" style="color:${req.enoughCoins ? 'var(--accent-gold)' : '#fda4af'};">
                      ${state.coins} / ${evo.cost}
                    </span>
                  </div>
                </div>
              </div>

              <div class="dialog-actions" style="margin-top:0.9rem;">
                <button type="button" class="btn btn-gold js-do-evolve" data-form="${evo.formId}" ${req.canEvolve ? '' : 'disabled'}>
                  Evolve to ${evo.name} (${evo.newRarity})
                </button>
              </div>
            </div>
          `;
        }).join('')}

        <div class="evo-tree-wrap">
          <div class="panel-title">Character Evolution Tree <span class="muted">${ANIMES[currentUnit.anime].name}</span></div>
          <div class="evo-tree" style="--tree-levels:${treeLevels.length};">
            ${treeLevels.map((forms, levelIdx) => `
              <div class="evo-tree-level">
                <div class="evo-tree-level-label">${levelIdx === 0 ? 'BASE' : `AWAKENING ${levelIdx}`}</div>
                <div class="evo-tree-options">
                  ${forms.map(form => {
                    const formId = form.formId || null;
                    const ownedForm = currentUnit.evoFormId === formId;
                    return `
                      <article class="evo-tree-node ${ownedForm ? 'is-current' : ''}" style="--node-rarity:var(--rarity-${form.newRarity});">
                        <canvas class="pixel-canvas js-evo-tree-sprite" data-unit="${selectedUnitId}" data-form="${formId || ''}" width="64" height="64"></canvas>
                        <strong>${form.name}</strong>
                        ${form.title ? `<span class="muted">${form.title}</span>` : ''}
                        <span class="badge rarity-${form.newRarity}">${form.newRarity}</span>
                        ${ownedForm ? '<span class="evo-tree-current">CURRENT</span>' : ''}
                      </article>
                    `;
                  }).join('')}
                </div>
              </div>
            `).join('<div class="evo-tree-arrow" aria-hidden="true">›</div>')}
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('.js-evo-list-sprite').forEach(c => {
    const u = unitSystem.getEffectiveUnit(state, c.dataset.unit);
    if (u) paintUnitCanvas(c, u.appearance, 'idle', 0);
  });

  const curCanvas = container.querySelector('#evo-cur-sprite');
  if (curCanvas) paintUnitCanvas(curCanvas, currentUnit.appearance, 'ability', 0);

  container.querySelectorAll('.js-evo-preview').forEach(c => {
    const uid = c.dataset.unit;
    const fid = c.dataset.form || null;
    const preview = unitSystem.getEffectiveUnit({
      ...state,
      ownedUnits: { [uid]: { id: uid, level: currentUnit.level, evoForm: fid } }
    }, uid);
    if (preview) paintUnitCanvas(c, preview.appearance, fid ? 'ability' : 'idle', 0);
  });

  container.querySelectorAll('.js-evo-tree-sprite').forEach(c => {
    const uid = c.dataset.unit;
    const fid = c.dataset.form || null;
    const preview = unitSystem.getEffectiveUnit({
      ...state,
      ownedUnits: { [uid]: { id: uid, level: currentUnit.level, evoForm: fid } }
    }, uid);
    if (preview) paintUnitCanvas(c, preview.appearance, fid ? 'ability' : 'idle', 0);
  });

  container.querySelectorAll('.js-mat-icon').forEach(c => {
    paintMaterialCanvas(c, c.dataset.color, c.dataset.shape);
  });

  container.querySelectorAll('[data-pick-unit]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedUnitId = btn.dataset.pickUnit;
      renderEvolutionPage(container, ctx);
    });
  });

  container.querySelectorAll('.js-farm-mat').forEach(btn => {
    btn.addEventListener('click', () => {
      navigate('play', { focusStageId: btn.dataset.stage });
    });
  });

  container.querySelectorAll('.js-do-evolve').forEach(btn => {
    btn.addEventListener('click', () => {
      const res = evolutionSystem.evolveUnit(state, selectedUnitId, btn.dataset.form);
      if (res.ok) {
        save();
        toast(`Evolved into ${res.evo.name} (${res.evo.newRarity})!`, 'success');
        renderEvolutionPage(container, ctx);
      } else {
        toast(res.reason, 'warn');
      }
    });
  });
}
