import { ANIMES } from '../data/rarities.js';
import { UNITS } from '../data/units.js';
import { paintUnitCanvas } from '../core/spriteEngine.js';
import { unitSystem } from '../systems/unitSystem.js';
import { DAILY_REWARDS, progressionSystem, rewardSystem } from '../systems/rewardSystem.js';

export function renderHomePage(container, ctx) {
  const { state, navigate, save, toast } = ctx;
  const avatarUnit = unitSystem.getEffectiveUnit(state, state.avatarUnitId) || unitSystem.getEffectiveUnit(state, 'ichigo');
  const nextExp = progressionSystem.expForNextLevel(state.level);
  const expPct = Math.min(100, Math.round((state.exp / nextExp) * 100));
  const canDaily = rewardSystem.canClaimDaily(state);
  const activeDayIdx = state.dailyReward.streakDay % DAILY_REWARDS.length;
  const ownedCount = Object.keys(state.ownedUnits).length;
  const clearedCount = Object.keys(state.completedStages).length;

  const featuredIds = ['gojo', 'ichigo', 'naruto', 'luffy', 'yoriichi'];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 id="home-heading" tabindex="-1">Command Sanctum</h1>
        <p class="page-subtitle">Collect 25 anime heroes, awaken Legendary-to-God evolutions, and conquer the Five Realms.</p>
      </div>
      <div class="flex-row">
        <button type="button" class="btn btn-primary" data-goto="play">Enter Battle</button>
        <button type="button" class="btn btn-gold" data-goto="collection">Summon Gate</button>
      </div>
    </div>

    <div class="home-hero">
      <section class="panel">
        <div class="panel-title">Commander Profile</div>
        <div class="profile-card">
          <canvas id="home-avatar-canvas" width="64" height="64" class="pixel-canvas profile-avatar" aria-label="Commander avatar"></canvas>
          <div style="flex:1; min-width:0;">
            <div class="flex-between">
              <strong style="font-size:1.1rem;">${state.playerName}</strong>
              <span class="badge rarity-${avatarUnit.rarity}">LV ${state.level}</span>
            </div>
            <p class="muted" style="font-size:0.84rem; margin:0.2rem 0 0.45rem;">
              Partner: ${avatarUnit.displayName} &bull; Roster: ${ownedCount}/25 &bull; Stages Cleared: ${clearedCount}/39
            </p>
            <div class="bar-track" title="Player EXP ${state.exp}/${nextExp}">
              <div class="bar-fill" style="width:${expPct}%"></div>
            </div>
            <div class="flex-between muted" style="font-size:0.75rem; margin-top:0.25rem;">
              <span>Player EXP: ${state.exp} / ${nextExp}</span>
              <span>Unit EXP Pool: ${state.unitExp}</span>
            </div>
          </div>
        </div>

        <div class="flex-row" style="margin-top:0.9rem;">
          <button type="button" class="btn btn-secondary btn-sm" data-goto="loadout">Manage 6-Slot Loadout</button>
          <button type="button" class="btn btn-secondary btn-sm" data-goto="evolution">Evolve Units</button>
          <button type="button" class="btn btn-secondary btn-sm" data-goto="inventory">Materials (${Object.keys(state.inventory).length})</button>
        </div>
      </section>

      <section class="panel">
        <div class="flex-between" style="margin-bottom:0.65rem;">
          <div class="panel-title" style="margin:0;">Daily Login Rewards</div>
          <button type="button" id="btn-claim-daily" class="btn btn-gold btn-sm" ${canDaily ? '' : 'disabled'}>
            ${canDaily ? `Claim Day ${activeDayIdx + 1}` : 'Claimed Today'}
          </button>
        </div>
        <div class="daily-grid">
          ${DAILY_REWARDS.map((d, i) => {
            const isClaimed = i < state.dailyReward.streakDay || (!canDaily && i === state.dailyReward.streakDay);
            const isReady = canDaily && i === activeDayIdx;
            return `
              <div class="daily-cell ${isReady ? 'is-ready' : isClaimed ? 'is-claimed' : ''}">
                <span class="mono" style="color:var(--accent-gold);">D${d.day}</span>
                <span>${d.label}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="panel">
        <div class="panel-title">Quick Launch Modes</div>
        <div class="grid-3">
          <div class="mode-card" data-mode="story">
            <div>
              <h2>Story Mode</h2>
              <p class="muted" style="font-size:0.84rem; margin-top:0.3rem;">25 campaign stages across 5 anime worlds.</p>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-play-mode="story">Play Story</button>
          </div>
          <div class="mode-card" data-mode="legend">
            <div>
              <h2>Legend Stages</h2>
              <p class="muted" style="font-size:0.84rem; margin-top:0.3rem;">Farm evolution crystals &amp; boss cores.</p>
            </div>
            <button type="button" class="btn btn-gold btn-sm" data-play-mode="legend">Farm Legend</button>
          </div>
          <div class="mode-card" data-mode="raid">
            <div>
              <h2>Boss Raids</h2>
              <p class="muted" style="font-size:0.84rem; margin-top:0.3rem;">3-Phase bosses dropping Secret &amp; God units.</p>
            </div>
            <button type="button" class="btn btn-danger btn-sm" data-play-mode="raid">Enter Raid</button>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title">Announcements &amp; Patch Notes</div>
        <ul style="display:flex; flex-direction:column; gap:0.55rem; font-size:0.86rem;">
          <li class="mat-row"><span><strong>Launch Update v1.0:</strong> 5 Anime Realms &amp; 25 Playable Pixel Units live!</span><span class="badge rarity-God">NEW</span></li>
          <li class="mat-row"><span><strong>God Ascension:</strong> Evolve Ichigo, Byakuya, Naruto, Sasuke, Gojo, Luffy &amp; Tanjiro to God rarity.</span><span class="badge rarity-Legendary">EVO</span></li>
          <li class="mat-row"><span><strong>4 Multi-Phase Raids:</strong> Challenge Aizen, Madara, Kaido &amp; Sukuna for exclusive drops!</span><span class="badge rarity-Mythic">RAID</span></li>
        </ul>
      </section>
    </div>

    <section class="panel">
      <div class="flex-between" style="margin-bottom:0.75rem;">
        <div class="panel-title" style="margin:0;">Featured Anime Legends</div>
        <button type="button" class="btn btn-secondary btn-sm" data-goto="collection">View All 25 Units</button>
      </div>
      <div class="grid-cards">
        ${featuredIds.map(id => {
          const u = unitSystem.getEffectiveUnit(state, unitSystem.getPreferredVariantId(state, id));
          const anime = ANIMES[u.anime];
          return `
            <div class="unit-card" data-rarity="${u.rarity}">
              <div class="unit-sprite-box">
                <canvas class="pixel-canvas js-unit-sprite" data-unit="${u.id}" width="56" height="56"></canvas>
              </div>
              <div class="unit-card-name">${u.name}</div>
              <div class="unit-card-meta">
                <span class="badge rarity-${u.rarity}">${u.rarity}</span>
                <span>${u.role}</span>
              </div>
              <div class="muted" style="font-size:0.74rem;">${anime.name}</div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;

  paintUnitCanvas(container.querySelector('#home-avatar-canvas'), avatarUnit.appearance, 'idle', 0);
  container.querySelectorAll('.js-unit-sprite').forEach(c => {
    const u = unitSystem.getEffectiveUnit(state, c.dataset.unit);
    if (u) paintUnitCanvas(c, u.appearance, 'idle', 0);
  });

  container.querySelectorAll('[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.goto));
  });

  container.querySelectorAll('[data-play-mode]').forEach(btn => {
    btn.addEventListener('click', () => navigate('play', { mode: btn.dataset.playMode }));
  });

  const dailyBtn = container.querySelector('#btn-claim-daily');
  dailyBtn?.addEventListener('click', () => {
    const res = rewardSystem.claimDaily(state);
    if (res.ok) {
      save();
      toast(`Claimed Daily Reward: ${res.reward.label}!`, 'success');
      renderHomePage(container, ctx);
    } else {
      toast(res.reason, 'warn');
    }
  });
}
