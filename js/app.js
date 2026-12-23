import { saveManager } from './core/saveManager.js';
import { audio } from './core/audio.js';
import { paintUnitCanvas } from './core/spriteEngine.js';
import { unitSystem } from './systems/unitSystem.js';

import { renderHomePage } from './pages/home.js';
import { renderPlayPage } from './pages/play.js';
import { renderLoadoutPage } from './pages/loadout.js';
import { renderCollectionPage } from './pages/collection.js';
import { renderSummonPage } from './pages/summon.js';
import { renderEvolutionPage } from './pages/evolution.js';
import { renderInventoryPage } from './pages/inventory.js';
import { renderBattlePage, cleanupBattle } from './pages/battle.js';

let state = saveManager.load();
let currentPage = 'home';

const PAGES = {
  home: { elId: 'page-home', headingId: 'home-heading', render: renderHomePage },
  play: { elId: 'page-play', headingId: 'play-heading', render: renderPlayPage },
  loadout: { elId: 'page-loadout', headingId: 'loadout-heading', render: renderLoadoutPage },
  summon: { elId: 'page-summon', headingId: 'summon-heading', render: renderSummonPage },
  collection: { elId: 'page-collection', headingId: 'collection-heading', render: renderCollectionPage },
  evolution: { elId: 'page-evolution', headingId: 'evolution-heading', render: renderEvolutionPage },
  inventory: { elId: 'page-inventory', headingId: 'inventory-heading', render: renderInventoryPage },
  battle: { elId: 'page-battle', headingId: 'battle-heading', render: renderBattlePage }
};

function updateHeaderHud() {
  document.getElementById('hdr-level').textContent = state.level;
  document.getElementById('hdr-coins').textContent = state.coins.toLocaleString();
  document.getElementById('hdr-gems').textContent = state.gems.toLocaleString();
  document.getElementById('hdr-raid').textContent = state.raidTokens.toLocaleString();

  const brandCanvas = document.getElementById('brand-sprite');
  const avatar = unitSystem.getEffectiveUnit(state, state.avatarUnitId) || unitSystem.getEffectiveUnit(state, 'ichigo');
  if (brandCanvas && avatar) {
    paintUnitCanvas(brandCanvas, avatar.appearance, 'idle', 0);
  }
}

function toast(msg, kind = 'info') {
  const stack = document.getElementById('toast-container');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast-item is-${kind} anim-pop`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

function save() {
  saveManager.save(state);
  updateHeaderHud();
}

const appCtx = {
  get state() { return state; },
  save,
  toast,
  navigate,
  startBattle
};

function switchDomPage(pageName, params = {}) {
  if (currentPage === 'battle' && pageName !== 'battle') {
    cleanupBattle();
  }
  currentPage = pageName;
  document.body.classList.toggle('is-battle-active', pageName === 'battle');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.page === pageName);
  });

  Object.entries(PAGES).forEach(([key, cfg]) => {
    const sec = document.getElementById(cfg.elId);
    if (!sec) return;
    if (key === pageName) {
      sec.hidden = false;
      sec.classList.add('is-active');
      cfg.render(sec, appCtx, params);
    } else {
      sec.hidden = true;
      sec.classList.remove('is-active');
    }
  });

  updateHeaderHud();
}

function navigate(pageName, params = {}) {
  if (!PAGES[pageName]) return;
  audio.click();

  const focusHeading = () => {
    const h = document.getElementById(PAGES[pageName].headingId);
    h?.focus({ preventScroll: false });
  };

  if (document.startViewTransition && pageName !== 'battle') {
    const transition = document.startViewTransition(() => switchDomPage(pageName, params));
    transition.finished.finally(focusHeading);
  } else {
    switchDomPage(pageName, params);
    focusHeading();
  }
}

function startBattle(stageId, difficulty = 'Normal') {
  const loadout = unitSystem.getActiveLoadout(state);
  if (loadout.slots.filter(Boolean).length === 0) {
    toast('Equip at least 1 unit in Loadout before entering battle!', 'warn');
    navigate('loadout');
    return;
  }
  navigate('battle', { stageId, difficulty });
}

function openSettingsModal() {
  const dialog = document.getElementById('modal-settings');
  const body = document.getElementById('modal-settings-body');

  body.innerHTML = `
    <div class="stat-table">
      <div class="stat-cell"><span>Commander</span><strong>${state.playerName}</strong></div>
      <div class="stat-cell"><span>Last Saved</span><strong>${new Date(state.lastSavedAt).toLocaleTimeString()}</strong></div>
    </div>

    <div class="flex-row">
      <label for="set-name" style="font-size:0.85rem;">Commander Name:</label>
      <input type="text" id="set-name" value="${state.playerName}" maxlength="22" style="flex:1;">
      <button type="button" id="set-save-name" class="btn btn-secondary btn-sm">Update</button>
    </div>

    <section class="settings-keybinds">
      <div>
        <h2>Battle Keybinds</h2>
        <p class="muted">Click a key, then press the new key you want to use.</p>
      </div>
      <div class="keybind-grid">
        ${state.keybinds.slots.map((code, i) => `
          <div class="keybind-row"><span>Deploy slot ${i + 1}</span><button type="button" class="btn btn-secondary btn-sm js-bind-key" data-bind="slot-${i}">${formatKeyCode(code)}</button></div>
        `).join('')}
        <div class="keybind-row"><span>Cancel unit placement</span><button type="button" class="btn btn-secondary btn-sm js-bind-key" data-bind="cancelPlacement">${formatKeyCode(state.keybinds.cancelPlacement)}</button></div>
      </div>
      <button type="button" id="set-reset-keybinds" class="btn btn-secondary btn-sm">Restore Default Keys</button>
    </section>

    <section class="settings-keybinds">
      <div>
        <h2>Quality of Life</h2>
        <p class="muted">Start every new battle at the maximum 5× speed.</p>
      </div>
      <label class="flex-row" for="set-auto-max-speed" style="justify-content:space-between;">
        <span>Auto max battle speed</span>
        <input type="checkbox" id="set-auto-max-speed" ${state.settings?.autoMaxSpeed ? 'checked' : ''}>
      </label>
    </section>

    <div style="display:flex; flex-direction:column; gap:0.55rem;">
      <button type="button" id="set-manual-save" class="btn btn-primary">Save Progress Now</button>
      <button type="button" id="set-export" class="btn btn-secondary">Copy Save JSON to Clipboard</button>
      <button type="button" id="set-new-game" class="btn btn-danger">Reset Progress / New Game</button>
    </div>
  `;

  body.querySelectorAll('.js-bind-key').forEach(button => {
    button.addEventListener('click', () => {
      button.textContent = 'Press a key…';
      button.classList.add('is-listening');
      const onKey = (event) => {
        event.preventDefault();
        event.stopPropagation();
        const code = event.code;
        const duplicateSlot = state.keybinds.slots.findIndex((bound, i) => bound === code && button.dataset.bind !== `slot-${i}`);
        const duplicateCancel = state.keybinds.cancelPlacement === code && button.dataset.bind !== 'cancelPlacement';
        if (duplicateSlot >= 0 || duplicateCancel) {
          toast('That key is already assigned. Choose another key.', 'warn');
        } else if (button.dataset.bind === 'cancelPlacement') {
          state.keybinds.cancelPlacement = code;
          save();
        } else {
          state.keybinds.slots[Number(button.dataset.bind.slice(5))] = code;
          save();
        }
        button.textContent = formatKeyCode(button.dataset.bind === 'cancelPlacement'
          ? state.keybinds.cancelPlacement
          : state.keybinds.slots[Number(button.dataset.bind.slice(5))]);
        button.classList.remove('is-listening');
        window.removeEventListener('keydown', onKey, true);
      };
      window.addEventListener('keydown', onKey, true);
    });
  });

  body.querySelector('#set-reset-keybinds')?.addEventListener('click', () => {
    state.keybinds.slots = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'];
    state.keybinds.cancelPlacement = 'Escape';
    save();
    openSettingsModal();
  });

  body.querySelector('#set-auto-max-speed')?.addEventListener('change', (event) => {
    state.settings = { ...(state.settings || {}), autoMaxSpeed: event.currentTarget.checked };
    save();
    toast(`Auto max battle speed ${event.currentTarget.checked ? 'enabled' : 'disabled'}.`, 'success');
  });

  body.querySelector('#set-save-name')?.addEventListener('click', () => {
    const val = body.querySelector('#set-name').value.trim();
    if (val) {
      state.playerName = val;
      save();
      toast('Commander name updated & saved.', 'success');
      if (currentPage === 'home') switchDomPage('home');
    }
  });

  body.querySelector('#set-manual-save')?.addEventListener('click', () => {
    save();
    toast('Game progress saved to local storage!', 'success');
  });

  body.querySelector('#set-export')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(JSON.stringify(state))
      .then(() => toast('Save data JSON copied!', 'success'))
      .catch(() => toast('Clipboard permission unavailable.', 'warn'));
  });

  body.querySelector('#set-new-game')?.addEventListener('click', async () => {
    const ok = await confirmAction('Reset all progress, units, evolutions, and currency to start a New Game?');
    if (ok) {
      cleanupBattle();
      state = saveManager.reset();
      dialog.close();
      toast('Progress reset. New Game started!', 'info');
      navigate('home');
    }
  });

  if (!dialog.open) dialog.showModal();
}

function formatKeyCode(code) {
  if (!code) return 'Unbound';
  if (code === 'Space') return 'Space';
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num ${code.slice(6)}`;
  if (code.startsWith('Key')) return code.slice(3);
  return code;
}

function confirmAction(message) {
  return new Promise((resolve) => {
    const dialog = document.getElementById('modal-confirm');
    document.getElementById('modal-confirm-msg').textContent = message;
    dialog.returnValue = '';

    dialog.addEventListener('close', () => {
      const val = dialog.returnValue;
      dialog.returnValue = '';
      resolve(val === 'confirm');
    }, { once: true });

    dialog.showModal();
  });
}

// Fallback light-dismiss for browsers lacking <dialog closedby="any">
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  }
}

function initApp() {
  audio.setMuted(state.muted);
  const muteBtn = document.getElementById('btn-mute');
  muteBtn.textContent = state.muted ? 'SFX: OFF' : 'SFX: ON';
  muteBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    muteBtn.textContent = state.muted ? 'SFX: OFF' : 'SFX: ON';
    save();
  });

  document.getElementById('btn-settings').addEventListener('click', openSettingsModal);

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.page));
  });

  switchDomPage('home');
}

initApp();
