import { saveManager } from './core/saveManager.js';
import { audio } from './core/audio.js';
import { paintUnitCanvas } from './core/spriteEngine.js';
import { unitSystem } from './systems/unitSystem.js';

import { renderHomePage } from './pages/home.js';
import { renderPlayPage } from './pages/play.js';
import { renderLoadoutPage } from './pages/loadout.js';
import { renderCollectionPage } from './pages/collection.js';
import { renderEvolutionPage } from './pages/evolution.js';
import { renderInventoryPage } from './pages/inventory.js';
import { renderBattlePage, cleanupBattle } from './pages/battle.js';

let state = saveManager.load();
let currentPage = 'home';

const PAGES = {
  home: { elId: 'page-home', headingId: 'home-heading', render: renderHomePage },
  play: { elId: 'page-play', headingId: 'play-heading', render: renderPlayPage },
  loadout: { elId: 'page-loadout', headingId: 'loadout-heading', render: renderLoadoutPage },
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

    <div style="display:flex; flex-direction:column; gap:0.55rem;">
      <button type="button" id="set-manual-save" class="btn btn-primary">Save Progress Now</button>
      <button type="button" id="set-export" class="btn btn-secondary">Copy Save JSON to Clipboard</button>
      <button type="button" id="set-new-game" class="btn btn-danger">Reset Progress / New Game</button>
    </div>
  `;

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

  dialog.showModal();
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
