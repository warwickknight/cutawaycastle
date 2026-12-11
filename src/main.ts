/// <reference types="vite/client" />
import './style.css';
import { sfx } from './game/audio';
import { GameEngine } from './game/engine';
import { drawPortrait } from './game/sprites';
import { CIPHER_SYMBOLS, getCurrentObjective, HISTORY_CARDS } from './game/story';
import { ROOMS, SILVER_GROATS } from './game/world';
import { Clue, DialogueNode, HistoryCard, InventoryItem, PipOutfit } from './game/types';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const roomBadgeEl = document.getElementById('room-badge')!;
const roomNameEl = document.getElementById('room-name')!;
const objectiveBannerEl = document.getElementById('objective-banner')!;
const objectiveTextEl = document.getElementById('objective-text')!;

roomBadgeEl.addEventListener('click', () => {
  objectiveBannerEl.classList.toggle('hidden');
});
const bagCountEl = document.getElementById('bag-count')!;
const bagTabCountEl = document.getElementById('bag-tab-count')!;
const clueCountEl = document.getElementById('clue-count')!;
const groatCountEl = document.getElementById('groat-count')!;
const toastContainerEl = document.getElementById('toast-container')!;

const titleOverlay = document.getElementById('title-overlay')!;
const btnStart = document.getElementById('btn-start')!;
const btnNewGame = document.getElementById('btn-new-game')!;
const btnBag = document.getElementById('btn-bag')!;
const btnJournal = document.getElementById('btn-journal')!;
const btnZoom = document.getElementById('btn-zoom')!;
const btnSettings = document.getElementById('btn-settings')!;
const settingsOverlay = document.getElementById('settings-overlay')!;
const settingsClose = document.getElementById('settings-close')!;
const btnRescue = document.getElementById('btn-rescue')!;
const btnSound = document.getElementById('btn-sound')!;
const btnRefresh = document.getElementById('btn-refresh')!;
const versionTagBtn = document.getElementById('version-tag')!;

const dialogueOverlay = document.getElementById('dialogue-overlay')!;
const portraitCanvas = document.getElementById('portrait-canvas') as HTMLCanvasElement;
const dialogueSpeaker = document.getElementById('dialogue-speaker')!;
const dialogueRole = document.getElementById('dialogue-role')!;
const dialogueText = document.getElementById('dialogue-text')!;
const dialogueChoices = document.getElementById('dialogue-choices')!;
const dialogueClose = document.getElementById('dialogue-close')!;

const cipherOverlay = document.getElementById('cipher-overlay')!;
const cipherClose = document.getElementById('cipher-close')!;
const cipherSubmit = document.getElementById('cipher-submit')!;
const cipherFeedback = document.getElementById('cipher-feedback')!;

const fuseOverlay = document.getElementById('fuse-overlay')!;
const fuseClose = document.getElementById('fuse-close')!;
const fuseGrid = document.getElementById('fuse-grid')!;
const fuseFeedback = document.getElementById('fuse-feedback')!;

const archeryOverlay = document.getElementById('archery-overlay')!;
const archeryClose = document.getElementById('archery-close')!;
const archeryCanvas = document.getElementById('archery-canvas') as HTMLCanvasElement;
const archeryArrowsEl = document.getElementById('archery-arrows')!;
const archeryScoreEl = document.getElementById('archery-score')!;
const archeryBestEl = document.getElementById('archery-best')!;
const archeryFeedback = document.getElementById('archery-feedback')!;
const archeryShootBtn = document.getElementById('archery-shoot')!;
const archeryRetryBtn = document.getElementById('archery-retry')!;

const shopOverlay = document.getElementById('shop-overlay')!;
const shopClose = document.getElementById('shop-close')!;
const shopGroatsEl = document.getElementById('shop-groats')!;
const shopListEl = document.getElementById('shop-list')!;
const btnSling = document.getElementById('btn-sling')!;
const btnRide = document.getElementById('btn-ride')!;

const falconOverlay = document.getElementById('falcon-overlay')!;
const falconClose = document.getElementById('falcon-close')!;
const falconCanvas = document.getElementById('falcon-canvas') as HTMLCanvasElement;
const falconLeftEl = document.getElementById('falcon-left')!;
const falconScoreEl = document.getElementById('falcon-score')!;
const falconBestEl = document.getElementById('falcon-best')!;
const falconFeedback = document.getElementById('falcon-feedback')!;
const falconSwoopBtn = document.getElementById('falcon-swoop')!;
const falconRetryBtn = document.getElementById('falcon-retry')!;

const marketOverlay = document.getElementById('market-overlay')!;
const marketClose = document.getElementById('market-close')!;
const marketGroatsEl = document.getElementById('market-groats')!;
const marketOrderStatusEl = document.getElementById('market-order-status')!;
const marketListEl = document.getElementById('market-list')!;

const danceOverlay = document.getElementById('dance-overlay')!;
const danceClose = document.getElementById('dance-close')!;
const danceCanvas = document.getElementById('dance-canvas') as HTMLCanvasElement;
const danceBeatsEl = document.getElementById('dance-beats')!;
const danceScoreEl = document.getElementById('dance-score')!;
const danceBestEl = document.getElementById('dance-best')!;
const danceFeedback = document.getElementById('dance-feedback')!;
const danceRetryBtn = document.getElementById('dance-retry')!;
const danceLaneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.dance-btn'));

const tiltingOverlay = document.getElementById('tilting-overlay')!;
const tiltingClose = document.getElementById('tilting-close')!;
const tiltingCanvas = document.getElementById('tilting-canvas') as HTMLCanvasElement;
const tiltingLeftEl = document.getElementById('tilting-left')!;
const tiltingScoreEl = document.getElementById('tilting-score')!;
const tiltingBestEl = document.getElementById('tilting-best')!;
const tiltingFeedback = document.getElementById('tilting-feedback')!;
const tiltingThrustBtn = document.getElementById('tilting-thrust')!;
const tiltingRetryBtn = document.getElementById('tilting-retry')!;

const joustOverlay = document.getElementById('joust-overlay')!;
const joustClose = document.getElementById('joust-close')!;
const joustCanvas = document.getElementById('joust-canvas') as HTMLCanvasElement;
const joustRivalEl = document.getElementById('joust-rival')!;
const joustBoutEl = document.getElementById('joust-bout')!;
const joustScoreEl = document.getElementById('joust-score')!;
const joustBestEl = document.getElementById('joust-best')!;
const joustFeedback = document.getElementById('joust-feedback')!;
const joustStrikeBtn = document.getElementById('joust-strike')!;
const joustRetryBtn = document.getElementById('joust-retry')!;
const joustAimBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.joust-aim-btn'));

const stageOverlay = document.getElementById('stage-overlay')!;
const stageClose = document.getElementById('stage-close')!;
const stageSceneEl = document.getElementById('stage-scene')!;
const stageScoreEl = document.getElementById('stage-score')!;
const stageBestEl = document.getElementById('stage-best')!;
const stageTimerBar = document.getElementById('stage-timer-bar')!;
const stageLineBox = document.getElementById('stage-line-box')!;
const stageFeedback = document.getElementById('stage-feedback')!;
const stageRetryBtn = document.getElementById('stage-retry')!;
const stageCueBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.stage-cue-btn'));

const journalOverlay = document.getElementById('journal-overlay')!;
const journalClose = document.getElementById('journal-close')!;
const bagList = document.getElementById('bag-list')!;
const journalList = document.getElementById('journal-list')!;
const historyList = document.getElementById('history-list')!;
const trophiesList = document.getElementById('trophies-list')!;
const tabBag = document.getElementById('tab-bag')!;
const tabClues = document.getElementById('tab-clues')!;
const tabHistory = document.getElementById('tab-history')!;
const tabTrophies = document.getElementById('tab-trophies')!;
const historyCountEl = document.getElementById('history-count')!;

const victoryOverlay = document.getElementById('victory-overlay')!;
const victoryTitle = document.getElementById('victory-title')!;
const victorySubtitle = document.getElementById('victory-subtitle')!;
const victoryBlurb = document.getElementById('victory-blurb')!;
const dawnOverlay = document.getElementById('dawn-overlay')!;
const dawnTitle = document.getElementById('dawn-title')!;
const dawnSubtitle = document.getElementById('dawn-subtitle')!;
const dawnBlurb = document.getElementById('dawn-blurb')!;
const btnWakeUp = document.getElementById('btn-wake-up')!;
const btnKeepExploring = document.getElementById('btn-keep-exploring')!;
const btnReplay = document.getElementById('btn-replay')!;
const touchControls = document.getElementById('touch-controls')!;

let dialIndices = [0, 2, 0]; // Start on Crown, Lion, Crown
let dialogueOpenedAt = 0;

function showToast(msg: string): void {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastContainerEl.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function renderInventory(items: InventoryItem[]): void {
  bagCountEl.textContent = String(items.length);
  bagTabCountEl.textContent = String(items.length);
  bagList.innerHTML = '';

  // Pip's Wardrobe Switcher (only shown once at least one extra outfit is unlocked)
  if (typeof engine !== 'undefined') {
    const f = engine.flags;
    const unlocked: Array<{ id: PipOutfit; label: string }> = [
      { id: 'default', label: '🧥 Page' },
    ];
    if (f.hasMasqueradeAttire) unlocked.push({ id: 'masquerade', label: '🎭 Mask' });
    if (f.hasRangerOutfit) unlocked.push({ id: 'ranger', label: '🏹 Ranger' });
    if (f.hasKnightOutfit) unlocked.push({ id: 'knight', label: '⚔️ Knight' });

    if (unlocked.length > 1) {
      const wrap = document.createElement('div');
      wrap.className = 'wardrobe-bar';
      const title = document.createElement('div');
      title.className = 'wardrobe-title';
      title.textContent = "PIP'S WARDROBE (TAP TO WEAR)";
      wrap.appendChild(title);
      const row = document.createElement('div');
      row.className = 'wardrobe-btns';
      for (const o of unlocked) {
        const b = document.createElement('button');
        b.className = `wardrobe-btn${f.equippedOutfit === o.id ? ' active' : ''}`;
        b.textContent = o.label;
        b.addEventListener('click', () => engine.equipOutfit(o.id));
        row.appendChild(b);
      }
      wrap.appendChild(row);
      bagList.appendChild(wrap);
    }
  }

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'journal-empty';
    empty.textContent =
      'Your satchel is empty! Explore Warwick Castle and Pedlar Bess’s Trading Post to collect quest items & gear.';
    bagList.appendChild(empty);
    return;
  }
  for (const item of items) {
    const entry = document.createElement('div');
    entry.className = 'journal-entry';
    entry.innerHTML = `<strong>${item.icon} ${item.name}</strong>${item.description}`;
    bagList.appendChild(entry);
  }
}

function renderJournal(clues: Clue[]): void {
  clueCountEl.textContent = String(clues.length);
  journalList.innerHTML = '';
  if (clues.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'journal-empty';
    empty.textContent = 'No clues yet. Speak with Earl Ambrose Dudley in the Great Hall!';
    journalList.appendChild(empty);
    return;
  }
  for (const clue of clues) {
    const entry = document.createElement('div');
    entry.className = 'journal-entry';
    entry.innerHTML = `<strong>${clue.title}</strong>${clue.text}`;
    journalList.appendChild(entry);
  }
}

function renderHistoryCards(cards: HistoryCard[]): void {
  historyCountEl.textContent = `${cards.length}/${HISTORY_CARDS.length}`;
  historyList.innerHTML = '';
  if (cards.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'journal-empty';
    empty.textContent =
      'No 1572 Warwick History Scrolls found yet! Look for glowing golden scrolls on high beams, battlements, and secret alcoves.';
    historyList.appendChild(empty);
    return;
  }
  for (const card of cards) {
    const entry = document.createElement('div');
    entry.className = 'history-card-entry';
    entry.innerHTML = `<strong>🏛️ ${card.title}</strong><span class="history-year">${card.year}</span>${card.fact}`;
    historyList.appendChild(entry);
  }
}

function updateCipherDials(): void {
  for (let i = 0; i < 3; i++) {
    const sym = CIPHER_SYMBOLS[dialIndices[i]];
    document.getElementById(`dial-glyph-${i}`)!.textContent = sym.glyph;
    document.getElementById(`dial-name-${i}`)!.textContent = sym.name;
  }
}

function closeAllModals(): void {
  dialogueOverlay.classList.add('hidden');
  cipherOverlay.classList.add('hidden');
  fuseOverlay.classList.add('hidden');
  archeryOverlay.classList.add('hidden');
  shopOverlay.classList.add('hidden');
  marketOverlay.classList.add('hidden');
  danceOverlay.classList.add('hidden');
  tiltingOverlay.classList.add('hidden');
  joustOverlay.classList.add('hidden');
  stageOverlay.classList.add('hidden');
  settingsOverlay.classList.add('hidden');
  falconOverlay.classList.add('hidden');
  stopArcheryLoop();
  stopFalconLoop();
  stopDanceLoop();
  stopTiltingLoop();
  stopJoustLoop();
  stopStageLoop();
  journalOverlay.classList.add('hidden');
  dawnOverlay.classList.add('hidden');
  victoryOverlay.classList.add('hidden');
  if (titleOverlay.classList.contains('hidden')) {
    engine.setPaused(false);
  }
}

function renderShopModal(): void {
  shopGroatsEl.textContent = `🪙 ${engine.groats} Groats`;
  shopListEl.innerHTML = '';
  const hasYew = engine.inventory.some((i) => i.id === 'yew_branch');
  const hasMedallion = engine.inventory.some((i) => i.id === 'avon_medallion');

  const offers: Array<{
    id: 'satchel' | 'slingshot' | 'boots' | 'spyglass';
    title: string;
    desc: string;
    cost: string;
    owned: boolean;
    canBuy: boolean;
  }> = [
    {
      id: 'satchel',
      title: "🎒 Explorer's Leather Satchel",
      desc: 'Sturdy field bag for carrying trade wares, pebbles & treasures.',
      cost: 'Cost: 🪙 4 Groats',
      owned: engine.flags.hasSatchel,
      canBuy: engine.groats >= 4,
    },
    {
      id: 'slingshot',
      title: '🎯 Tudor Yew Slingshot',
      desc: 'Shoot river pebbles (F / SLING) to hit high targets & bells! Hold Up to aim high.',
      cost: 'Trade: 🪙 4 Groats + 🌿 Yew Branch (Willow Island)',
      owned: engine.flags.hasSlingshot,
      canBuy: engine.groats >= 4 && hasYew,
    },
    {
      id: 'boots',
      title: '🥾 Sturdy Climbing Boots',
      desc: 'Boosts jump height & running speed for reaching high rafters & hills.',
      cost: 'Cost: 🪙 6 Groats',
      owned: engine.flags.hasClimbingBoots,
      canBuy: engine.groats >= 6,
    },
    {
      id: 'spyglass',
      title: '🔭 Royal Brass Spyglass',
      desc: 'Reveals every remaining 🪙 Groat & 🏛️ History Scroll on the Cutaway Map (M)!',
      cost: 'Trade: 🏅 Ancient Avon Medallion (shoot Willow Island nest)',
      owned: engine.flags.hasSpyglass,
      canBuy: hasMedallion,
    },
  ];

  for (const offer of offers) {
    const row = document.createElement('div');
    row.className = 'shop-item';
    const btn = document.createElement('button');
    btn.className = `shop-buy-btn${offer.owned ? ' owned' : ''}`;
    btn.textContent = offer.owned ? 'OWNED ✓' : 'TRADE';
    btn.disabled = offer.owned || !offer.canBuy;
    btn.addEventListener('click', () => {
      if (engine.buyOrTradeItem(offer.id)) {
        renderShopModal();
      }
    });
    row.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">${offer.title}</div><div class="shop-item-desc">${offer.desc}</div><div class="shop-item-cost">${offer.cost}</div></div>`;
    row.appendChild(btn);
    shopListEl.appendChild(row);
  }
}

function openShopModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  renderShopModal();
  shopOverlay.classList.remove('hidden');
}

// ---- Warwick Town Market Square (Buy & Sell Modal) ----
function renderMarketModal(): void {
  const f = engine.flags;
  marketGroatsEl.textContent = String(engine.groats);
  const readyCount =
    (f.hasSugarplate ? 1 : 0) +
    (f.hasHoneyedMead ? 1 : 0) +
    (f.hasLuteStrings ? 1 : 0) +
    (f.hasMasqueradeAttire ? 1 : 0);
  marketOrderStatusEl.textContent =
    readyCount === 4
      ? 'Royal Ball Supplies: 4/4 READY! Report to Earl Ambrose!'
      : `Royal Ball Supplies: ${readyCount}/4`;

  marketListEl.innerHTML = '';

  // Section 1: Sell Goods to Master Geoffrey
  const sellHeader = document.createElement('div');
  sellHeader.className = 'market-section-title';
  sellHeader.textContent = 'SELL SUPPLIES (MASTER GEOFFREY)';
  marketListEl.appendChild(sellHeader);

  const sellItems: Array<{
    kind: 'rabbit' | 'squirrel' | 'egg';
    title: string;
    desc: string;
    count: number;
    price: string;
  }> = [
    {
      kind: 'rabbit',
      title: `🐇 Forest Rabbit (In Bag: ${f.caughtRabbits})`,
      desc: 'Caught in the Forest of Arden with Slingshot + Aurora.',
      count: f.caughtRabbits,
      price: 'Pays +2 🪙',
    },
    {
      kind: 'squirrel',
      title: `🐿️ Red Squirrel (In Bag: ${f.caughtSquirrels})`,
      desc: 'Caught in the Forest of Arden oak boughs.',
      count: f.caughtSquirrels,
      price: 'Pays +1 🪙',
    },
    {
      kind: 'egg',
      title: `🥚 Fresh Farm Eggs (In Bag: ${f.farmEggs})`,
      desc: "Gathered from Farmer Wat's coop at Tudor Castle Farm.",
      count: f.farmEggs,
      price: 'Pays +1 🪙',
    },
  ];

  for (const s of sellItems) {
    const row = document.createElement('div');
    row.className = 'shop-item';
    const btn = document.createElement('button');
    btn.className = 'shop-buy-btn';
    btn.textContent = s.count > 0 ? 'SELL 1' : 'NONE';
    btn.disabled = s.count <= 0;
    btn.addEventListener('click', () => {
      if (engine.sellMarketGoods(s.kind)) {
        renderMarketModal();
      }
    });
    row.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">${s.title}</div><div class="shop-item-desc">${s.desc}</div><div class="shop-item-cost">${s.price}</div></div>`;
    row.appendChild(btn);
    marketListEl.appendChild(row);
  }

  // Section 2: Buy Royal Ball Supplies & Gear
  const buyHeader = document.createElement('div');
  buyHeader.className = 'market-section-title';
  buyHeader.textContent = 'BUY ROYAL BALL SUPPLIES & GEAR';
  marketListEl.appendChild(buyHeader);

  const buyItems: Array<{
    id:
      | 'sugarplate'
      | 'mead'
      | 'lute_strings'
      | 'masquerade_attire'
      | 'sweet_seeds'
      | 'lantern'
      | 'ranger_outfit'
      | 'knight_outfit';
    title: string;
    desc: string;
    cost: number;
    owned: boolean;
  }> = [
    {
      id: 'sugarplate',
      title: '🍬 Spiced Sugarplate (Baker Cecily)',
      desc: 'Required for the Queen’s Masquerade Ball banquet.',
      cost: 2,
      owned: f.hasSugarplate,
    },
    {
      id: 'mead',
      title: '🍯 Warwickshire Honeyed Mead (Baker Cecily)',
      desc: 'Required for the Queen’s Masquerade Ball royal toast.',
      cost: 2,
      owned: f.hasHoneyedMead,
    },
    {
      id: 'lute_strings',
      title: '🪕 Gilded Lute Strings (Mistress Clara)',
      desc: 'Required so Master Lute can play the Royal Pavane.',
      cost: 2,
      owned: f.hasLuteStrings,
    },
    {
      id: 'masquerade_attire',
      title: '🎭 Court Doublet & Mask (Mistress Clara)',
      desc: 'Required Ball attire — switchable anytime in Pip’s Bag!',
      cost: 3,
      owned: f.hasMasqueradeAttire,
    },
    {
      id: 'sweet_seeds',
      title: '🌾 Sweet-Seed Pouch (Bonus Gear)',
      desc: 'Keeps flushed Forest of Arden wildlife dazed longer for Aurora!',
      cost: 2,
      owned: f.hasSweetSeeds,
    },
    {
      id: 'lantern',
      title: "🔦 Tudor Brass Lantern (Guy's Cliffe Gear)",
      desc: "Illuminates the dark sandstone caves of Guy's Cliffe east of the Market!",
      cost: 3,
      owned: f.hasLantern,
    },
    {
      id: 'ranger_outfit',
      title: '🏹 Arden Ranger Hood & Cloak (Wardrobe)',
      desc: 'Woodland emerald hooded cloak — equip anytime from Pip’s Bag!',
      cost: 3,
      owned: f.hasRangerOutfit,
    },
    {
      id: 'knight_outfit',
      title: "⚔️ Warwick Knight's Tabard (Wardrobe)",
      desc: 'Mail sleeves, crimson tabard & plumed visor — equip anytime from Pip’s Bag!',
      cost: 4,
      owned: f.hasKnightOutfit,
    },
  ];

  for (const item of buyItems) {
    const row = document.createElement('div');
    row.className = 'shop-item';
    const btn = document.createElement('button');
    btn.className = `shop-buy-btn${item.owned ? ' owned' : ''}`;
    btn.textContent = item.owned ? 'OWNED ✓' : `BUY (${item.cost} 🪙)`;
    btn.disabled = item.owned || engine.groats < item.cost;
    btn.addEventListener('click', () => {
      if (engine.buyMarketItem(item.id)) {
        renderMarketModal();
      }
    });
    row.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">${item.title}</div><div class="shop-item-desc">${item.desc}</div><div class="shop-item-cost">Cost: 🪙 ${item.cost} Groats</div></div>`;
    row.appendChild(btn);
    marketListEl.appendChild(row);
  }
}

function openMarketModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  renderMarketModal();
  marketOverlay.classList.remove('hidden');
}

marketClose.addEventListener('click', closeAllModals);

// ---- Queen's Masquerade Ball: Royal Pavane Rhythm Mini-Game ----
interface DanceNote {
  lane: number; // 0..3 (◀ ▲ ▼ ▶)
  y: number;
  hit: boolean;
  missed: boolean;
}
let danceRafId = 0;
let danceNotes: DanceNote[] = [];
let danceScore = 0;
let danceResolved = 0;
let danceLastTs = 0;
let danceFinished = false;
const DANCE_HIT_Y = 148;
const DANCE_LANES = ['◀', '▲', '▼', '▶'];
const DANCE_COLORS = ['#f2c85b', '#e05a6d', '#5bc48a', '#6aa3f2'];

function stopDanceLoop(): void {
  if (danceRafId) {
    cancelAnimationFrame(danceRafId);
    danceRafId = 0;
  }
}

function renderDanceCanvas(): void {
  const ctx = danceCanvas.getContext('2d');
  if (!ctx) return;
  const w = danceCanvas.width;
  const h = danceCanvas.height;
  ctx.imageSmoothingEnabled = false;

  // Candlelit Great Hall dance floor backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1e1026');
  bg.addColorStop(1, '#3b1c2c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const laneW = w / 4;
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = 'rgba(242, 200, 91, 0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(i * laneW + 2, 4, laneW - 4, h - 8);
  }

  // Target hit bar
  ctx.fillStyle = 'rgba(242, 200, 91, 0.2)';
  ctx.fillRect(4, DANCE_HIT_Y - 14, w - 8, 28);
  ctx.strokeStyle = '#f2c85b';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, DANCE_HIT_Y - 14, w - 8, 28);

  // Target lane icons
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
    ctx.fillText(DANCE_LANES[i], i * laneW + laneW / 2, DANCE_HIT_Y);
  }

  // Falling golden lute notes
  for (const note of danceNotes) {
    if (note.hit || note.y < -20 || note.y > h + 20) continue;
    const cx = note.lane * laneW + laneW / 2;
    ctx.fillStyle = note.missed ? '#6e525c' : DANCE_COLORS[note.lane];
    ctx.beginPath();
    ctx.arc(cx, note.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#18101a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#18101a';
    ctx.fillText(DANCE_LANES[note.lane], cx, note.y + 1);
  }
}

function finishDanceIfDone(): void {
  if (danceFinished || danceResolved < danceNotes.length) return;
  danceFinished = true;
  const won = engine.completeDanceRound(danceScore);
  danceBestEl.textContent = String(engine.flags.danceBestScore);
  danceFeedback.textContent = won
    ? `BRAVO! (${danceScore}/10) Her Majesty applauds your Royal Pavane!`
    : `Score: ${danceScore}/10 — match 6+ steps to win the Queen’s applause!`;
  danceRetryBtn.classList.remove('hidden');
}

function tickDance(ts: number): void {
  const dt = danceLastTs ? Math.min(0.05, (ts - danceLastTs) / 1000) : 0.016;
  danceLastTs = ts;

  const speed = 78; // pixels per second (gentle Tudor Pavane tempo)
  for (const note of danceNotes) {
    if (note.hit || note.missed) continue;
    note.y += speed * dt;
    if (note.y > DANCE_HIT_Y + 24) {
      note.missed = true;
      danceResolved += 1;
      danceBeatsEl.textContent = String(Math.max(0, danceNotes.length - danceResolved));
      danceFeedback.textContent = 'Missed a step!';
      sfx.error();
      finishDanceIfDone();
    }
  }

  renderDanceCanvas();
  if (!danceFinished) {
    danceRafId = requestAnimationFrame(tickDance);
  }
}

function triggerDanceLane(lane: number): void {
  if (danceOverlay.classList.contains('hidden') || danceFinished) return;
  const btn = danceLaneBtns[lane];
  if (btn) {
    btn.classList.add('flash');
    setTimeout(() => btn.classList.remove('flash'), 120);
  }

  // Find closest active note in this lane within hit window
  let bestNote: DanceNote | null = null;
  let bestDist = 30;
  for (const note of danceNotes) {
    if (note.hit || note.missed || note.lane !== lane) continue;
    const d = Math.abs(note.y - DANCE_HIT_Y);
    if (d < bestDist) {
      bestDist = d;
      bestNote = note;
    }
  }

  if (bestNote) {
    bestNote.hit = true;
    danceScore += 1;
    danceResolved += 1;
    danceScoreEl.textContent = String(danceScore);
    danceBeatsEl.textContent = String(Math.max(0, danceNotes.length - danceResolved));
    danceFeedback.textContent = bestDist < 12 ? 'PERFECT STEP! ✨' : 'GRACEFUL! 💃';
    sfx.pickup();
    finishDanceIfDone();
  } else {
    sfx.error();
    danceFeedback.textContent = 'Wait for the note to reach the golden bar!';
  }
}

function startDanceRound(): void {
  stopDanceLoop();
  const pattern = [0, 3, 1, 2, 0, 1, 3, 2, 1, 3];
  danceNotes = pattern.map((lane, idx) => ({
    lane,
    y: -24 - idx * 66,
    hit: false,
    missed: false,
  }));
  danceScore = 0;
  danceResolved = 0;
  danceLastTs = 0;
  danceFinished = false;
  danceScoreEl.textContent = '0';
  danceBeatsEl.textContent = String(danceNotes.length);
  danceBestEl.textContent = String(engine.flags.danceBestScore);
  danceFeedback.textContent = 'Match each golden note at the bar (◀ ▲ ▼ ▶ or Arrow/WASD)!';
  danceRetryBtn.classList.add('hidden');
  renderDanceCanvas();
  danceRafId = requestAnimationFrame(tickDance);
}

function openDanceModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  danceOverlay.classList.remove('hidden');
  startDanceRound();
}

danceClose.addEventListener('click', closeAllModals);
danceRetryBtn.addEventListener('click', startDanceRound);
for (const btn of danceLaneBtns) {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerDanceLane(Number(btn.dataset.lane ?? 0));
  });
}
window.addEventListener('keydown', (e) => {
  if (danceOverlay.classList.contains('hidden')) return;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') triggerDanceLane(0);
  else if (e.code === 'ArrowUp' || e.code === 'KeyW') triggerDanceLane(1);
  else if (e.code === 'ArrowDown' || e.code === 'KeyS') triggerDanceLane(2);
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') triggerDanceLane(3);
});

// ---- Day 3 Royal Ring-Tilting Joust Mini-Game ----
let tiltingRafId = 0;
let tiltingPassesLeft = 6;
let tiltingScore = 0;
let tiltingRiderX = 18;
let tiltingLastTs = 0;
let tiltingThrustTimer = 0;
let tiltingRingCaught = false;
let tiltingPassResolved = false;
let tiltingFinished = false;
const TILTING_POST_X = 176;

function stopTiltingLoop(): void {
  if (tiltingRafId) {
    cancelAnimationFrame(tiltingRafId);
    tiltingRafId = 0;
  }
}

function renderTiltingCanvas(): void {
  const ctx = tiltingCanvas.getContext('2d');
  if (!ctx) return;
  const w = tiltingCanvas.width;
  const h = tiltingCanvas.height;
  ctx.imageSmoothingEnabled = false;

  // Sunlit Tudor tournament sky & Warwick Castle silhouette
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#4c8fd1');
  sky.addColorStop(0.62, '#a3d4f5');
  sky.addColorStop(0.62, '#3d6e3a');
  sky.addColorStop(1, '#2d522b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Festive red/gold tournament pavilion flags along the horizon
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#a82234' : '#f2c85b';
    ctx.fillRect(14 + i * 42, 86, 20, 14);
    ctx.fillStyle = '#5c3920';
    ctx.fillRect(12 + i * 42, 82, 2, 22);
  }

  // Tilting sandy track & wooden barrier rail
  ctx.fillStyle = '#b8945a';
  ctx.fillRect(0, 118, w, 34);
  ctx.fillStyle = '#7a4d2c';
  ctx.fillRect(0, 112, w, 5);

  // Wooden Ring-Tilting Post & hanging golden ring!
  ctx.fillStyle = '#5c3920';
  ctx.fillRect(TILTING_POST_X + 10, 48, 8, 70);
  ctx.fillRect(TILTING_POST_X - 10, 50, 28, 5);

  if (!tiltingRingCaught) {
    ctx.strokeStyle = '#d9c5a0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(TILTING_POST_X, 55);
    ctx.lineTo(TILTING_POST_X, 74);
    ctx.stroke();

    // Glowing golden target ring
    ctx.strokeStyle = '#f5c851';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(TILTING_POST_X, 82, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Pip galloping on chestnut Tudor pony!
  const gallopBob = Math.round(Math.sin(tiltingRiderX * 0.25) * 2.5);
  const rx = Math.round(tiltingRiderX);
  const ry = 104 + gallopBob;

  // Pony body & legs
  ctx.fillStyle = '#6e3c1f';
  ctx.fillRect(rx - 14, ry, 28, 13);
  ctx.fillRect(rx + 10, ry - 9, 9, 12); // neck & head
  ctx.fillStyle = '#3b2010';
  ctx.fillRect(rx - 12, ry + 13, 4, 9);
  ctx.fillRect(rx + 8, ry + 13, 4, 9);
  // Crimson saddlecloth
  ctx.fillStyle = '#a82234';
  ctx.fillRect(rx - 7, ry, 14, 7);
  // Pip in forest tunic & golden plume
  ctx.fillStyle = '#2b6b4c';
  ctx.fillRect(rx - 4, ry - 14, 9, 14);
  ctx.fillStyle = '#f4c79e';
  ctx.fillRect(rx - 3, ry - 22, 7, 8);
  ctx.fillStyle = '#f5c851';
  ctx.fillRect(rx - 5, ry - 26, 9, 4);

  // Striped tournament lance!
  const thrustExt = tiltingThrustTimer > 0 ? 18 : 0;
  const lanceY = ry - 21 + (tiltingThrustTimer > 0 ? -1 : 2);
  ctx.fillStyle = '#f2e6cf';
  ctx.fillRect(rx + 4, lanceY, 34 + thrustExt, 3);
  ctx.fillStyle = '#a82234';
  ctx.fillRect(rx + 12, lanceY, 6, 3);
  ctx.fillRect(rx + 24, lanceY, 6, 3);
  // Lance tip glint
  ctx.fillStyle = '#f5c851';
  ctx.fillRect(rx + 36 + thrustExt, lanceY - 1, 5, 5);
}

function finishTiltingIfDone(): void {
  if (tiltingFinished || tiltingPassesLeft > 0) return;
  tiltingFinished = true;
  const won = engine.completeTiltingRound(tiltingScore);
  tiltingBestEl.textContent = String(engine.flags.tiltingBestScore);
  tiltingFeedback.textContent = won
    ? `HUZZAH! (${tiltingScore}/6) Champion of the Tilting Lists! 🐴🪶`
    : `Speared ${tiltingScore}/6 rings — spear 4+ to win the Squire’s Plume!`;
  tiltingThrustBtn.classList.add('hidden');
  tiltingRetryBtn.classList.remove('hidden');
}

function nextTiltingPass(): void {
  tiltingPassesLeft -= 1;
  tiltingLeftEl.textContent = String(Math.max(0, tiltingPassesLeft));
  if (tiltingPassesLeft <= 0) {
    finishTiltingIfDone();
    return;
  }
  tiltingRiderX = 16;
  tiltingRingCaught = false;
  tiltingPassResolved = false;
  tiltingThrustTimer = 0;
}

function tickTilting(ts: number): void {
  const dt = tiltingLastTs ? Math.min(0.05, (ts - tiltingLastTs) / 1000) : 0.016;
  tiltingLastTs = ts;

  const passIndex = 6 - tiltingPassesLeft;
  const gallopSpeed = 108 + passIndex * 14;
  tiltingRiderX += gallopSpeed * dt;
  if (tiltingThrustTimer > 0) {
    tiltingThrustTimer = Math.max(0, tiltingThrustTimer - dt);
  }

  if (tiltingRiderX > tiltingCanvas.width + 24) {
    if (!tiltingPassResolved) {
      tiltingFeedback.textContent = 'Rode right past the ring!';
      sfx.error();
    }
    nextTiltingPass();
  }

  renderTiltingCanvas();
  if (!tiltingFinished) {
    tiltingRafId = requestAnimationFrame(tickTilting);
  }
}

function thrustLance(): void {
  if (tiltingOverlay.classList.contains('hidden') || tiltingFinished || tiltingPassResolved) return;
  tiltingThrustTimer = 0.25;
  tiltingPassResolved = true;
  const lanceTipX = tiltingRiderX + 56;
  const dist = Math.abs(lanceTipX - TILTING_POST_X);
  if (dist <= 20) {
    tiltingRingCaught = true;
    tiltingScore += 1;
    tiltingScoreEl.textContent = String(tiltingScore);
    tiltingFeedback.textContent = dist <= 8 ? 'PERFECT RING SPEAR! ✨🐴' : 'CLEAN CATCH! 💍🐴';
    sfx.secret();
  } else {
    tiltingFeedback.textContent = lanceTipX < TILTING_POST_X ? 'A hair too early!' : 'A hair too late!';
    sfx.error();
  }
}

function startTiltingRound(): void {
  stopTiltingLoop();
  tiltingPassesLeft = 6;
  tiltingScore = 0;
  tiltingRiderX = 16;
  tiltingLastTs = 0;
  tiltingThrustTimer = 0;
  tiltingRingCaught = false;
  tiltingPassResolved = false;
  tiltingFinished = false;
  tiltingLeftEl.textContent = '6';
  tiltingScoreEl.textContent = '0';
  tiltingBestEl.textContent = String(engine.flags.tiltingBestScore);
  tiltingFeedback.textContent = 'Tap Thrust Lance (or Space) right as the lance meets the golden ring!';
  tiltingThrustBtn.classList.remove('hidden');
  tiltingRetryBtn.classList.add('hidden');
  renderTiltingCanvas();
  tiltingRafId = requestAnimationFrame(tickTilting);
}

function openTiltingModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  tiltingOverlay.classList.remove('hidden');
  startTiltingRound();
}

tiltingClose.addEventListener('click', closeAllModals);
tiltingThrustBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  thrustLance();
});
tiltingRetryBtn.addEventListener('click', startTiltingRound);
window.addEventListener('keydown', (e) => {
  if (tiltingOverlay.classList.contains('hidden')) return;
  if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
    e.preventDefault();
    thrustLance();
  }
});

// ---- Grand Forecourt Jousting Tournament Mini-Game ----
const JOUST_RIVALS = [
  { name: 'Sir Cedric of Avon', color: '#2b4d82', targetAim: 1, speed: 62 },
  { name: 'Lady Isolde of Arden', color: '#246b4b', targetAim: 0, speed: 74 },
  { name: 'The Black Knight of Kenilworth', color: '#3b2447', targetAim: 2, speed: 86 },
];
let joustRafId = 0;
let joustBoutIdx = 0;
let joustScore = 0;
let joustPipX = 24;
let joustRivalX = 236;
let joustAim = 1; // 0=High, 1=Mid, 2=Low
let joustLastTs = 0;
let joustResolved = false;
let joustClashFlash = 0;
let joustFinished = false;

function stopJoustLoop(): void {
  if (joustRafId) {
    cancelAnimationFrame(joustRafId);
    joustRafId = 0;
  }
}

function setJoustAim(aim: number): void {
  joustAim = aim;
  joustAimBtns.forEach((b, idx) => b.classList.toggle('active', idx === aim));
}

function renderJoustCanvas(): void {
  const ctx = joustCanvas.getContext('2d');
  if (!ctx) return;
  const w = joustCanvas.width;
  const h = joustCanvas.height;
  ctx.imageSmoothingEnabled = false;

  // Warwick Castle Forecourt Arena backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#4c8fd1');
  sky.addColorStop(0.55, '#a8d6f5');
  sky.addColorStop(0.55, '#625954');
  sky.addColorStop(0.72, '#3b6b38');
  sky.addColorStop(1, '#c9a66b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Striped Royal Spectator Pavilion
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#a82234' : '#f2c85b';
    ctx.fillRect(i * 20, 74, 20, 14);
  }
  // Wooden Jousting Tilt Barrier
  ctx.fillStyle = '#7a4d2c';
  ctx.fillRect(0, 118, w, 6);

  // Center clash zone guide
  ctx.strokeStyle = 'rgba(245, 200, 81, 0.55)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(w / 2, 70);
  ctx.lineTo(w / 2, 160);
  ctx.stroke();
  ctx.setLineDash([]);

  const rival = JOUST_RIVALS[Math.min(joustBoutIdx, JOUST_RIVALS.length - 1)];
  const aimOffsets = [-12, -2, 8];

  // Pip riding Bramble from the left
  const px = Math.round(joustPipX);
  const py = 112 + Math.round(Math.sin(joustPipX * 0.25) * 2);
  ctx.fillStyle = '#8f4d26';
  ctx.fillRect(px - 14, py, 28, 12);
  ctx.fillRect(px + 10, py - 8, 8, 10);
  ctx.fillStyle = '#a82234';
  ctx.fillRect(px - 6, py, 13, 6);
  ctx.fillStyle = '#2b6b4c';
  ctx.fillRect(px - 4, py - 14, 9, 14);
  ctx.fillStyle = '#f5c851';
  ctx.fillRect(px - 4, py - 22, 8, 8);
  // Pip's lance aimed High/Mid/Low
  const pipLanceY = py - 10 + aimOffsets[joustAim];
  ctx.fillStyle = '#f2e6cf';
  ctx.fillRect(px + 4, pipLanceY, 34, 3);
  ctx.fillStyle = '#f5c851';
  ctx.fillRect(px + 36, pipLanceY - 1, 5, 5);

  // Rival Knight charging from the right
  const rx = Math.round(joustRivalX);
  const ry = 112 + Math.round(Math.sin(joustRivalX * 0.25) * 2);
  ctx.fillStyle = '#3b3238';
  ctx.fillRect(rx - 14, ry, 28, 12);
  ctx.fillRect(rx - 18, ry - 8, 8, 10);
  ctx.fillStyle = rival.color;
  ctx.fillRect(rx - 6, ry - 16, 12, 18);
  ctx.fillStyle = '#b5c2d6';
  ctx.fillRect(rx - 5, ry - 25, 10, 9);
  // Rival lance
  ctx.fillStyle = '#d9d9d9';
  ctx.fillRect(rx - 36, ry - 8, 32, 3);
  // Glowing golden shield target showing rival's weak spot (High/Mid/Low)!
  const targetY = ry - 10 + aimOffsets[rival.targetAim];
  ctx.fillStyle = '#ffdf73';
  ctx.beginPath();
  ctx.arc(rx - 8, targetY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a82234';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (joustClashFlash > 0) {
    ctx.fillStyle = `rgba(255, 240, 160, ${joustClashFlash})`;
    ctx.beginPath();
    ctx.arc(w / 2, 106, 26, 0, Math.PI * 2);
    ctx.fill();
  }
}

function advanceJoustBout(): void {
  joustBoutIdx += 1;
  if (joustBoutIdx >= JOUST_RIVALS.length) {
    joustFinished = true;
    const won = engine.completeJoustRound(joustScore);
    joustBestEl.textContent = String(engine.flags.joustBestScore);
    joustFeedback.textContent = won
      ? `HUZZAH! (${joustScore}/9) Grand Jousting Champion of Warwick! 🏆🐴`
      : `Final Score: ${joustScore}/9 — score 6+ to win the Grand Jousting Cup!`;
    joustStrikeBtn.classList.add('hidden');
    joustRetryBtn.classList.remove('hidden');
    return;
  }
  const nextRival = JOUST_RIVALS[joustBoutIdx];
  const labels = ['HIGH ▲', 'MID ◆', 'LOW ▼'];
  joustBoutEl.textContent = `${joustBoutIdx + 1}/3`;
  joustRivalEl.textContent = `Bout ${joustBoutIdx + 1}: ${nextRival.name} (Target: ${labels[nextRival.targetAim]})`;
  joustPipX = 24;
  joustRivalX = 236;
  joustResolved = false;
  joustClashFlash = 0;
}

function tickJoust(ts: number): void {
  const dt = joustLastTs ? Math.min(0.05, (ts - joustLastTs) / 1000) : 0.016;
  joustLastTs = ts;
  const rival = JOUST_RIVALS[Math.min(joustBoutIdx, JOUST_RIVALS.length - 1)];
  joustPipX += rival.speed * dt;
  joustRivalX -= rival.speed * dt;
  if (joustClashFlash > 0) joustClashFlash = Math.max(0, joustClashFlash - dt * 2.5);

  if (joustPipX > joustCanvas.width + 16) {
    if (!joustResolved) {
      joustFeedback.textContent = 'Passed without striking!';
      sfx.error();
    }
    advanceJoustBout();
  }
  renderJoustCanvas();
  if (!joustFinished) {
    joustRafId = requestAnimationFrame(tickJoust);
  }
}

function strikeJoust(): void {
  if (joustOverlay.classList.contains('hidden') || joustFinished || joustResolved) return;
  joustResolved = true;
  const rival = JOUST_RIVALS[joustBoutIdx];
  const dist = Math.abs(joustPipX + 38 - (joustRivalX - 8));
  const aimMatched = joustAim === rival.targetAim;
  if (dist <= 26 && aimMatched) {
    joustScore += 3;
    joustClashFlash = 1;
    joustFeedback.textContent = 'SHATTERED LANCE! PERFECT HIT (+3 pts)! 💥⚔️';
    sfx.fanfare();
  } else if (dist <= 44 && aimMatched) {
    joustScore += 2;
    joustClashFlash = 0.7;
    joustFeedback.textContent = 'SOLID SHIELD STRIKE (+2 pts)! ⚔️';
    sfx.secret();
  } else if (dist <= 44) {
    joustScore += 1;
    joustClashFlash = 0.4;
    joustFeedback.textContent = 'GLANCING BLOW — match rival target height! (+1 pt)';
    sfx.pickup();
  } else {
    joustFeedback.textContent = 'Missed the clash timing!';
    sfx.error();
  }
  joustScoreEl.textContent = String(joustScore);
}

function startJoustTournament(): void {
  stopJoustLoop();
  joustBoutIdx = 0;
  joustScore = 0;
  joustPipX = 24;
  joustRivalX = 236;
  joustLastTs = 0;
  joustResolved = false;
  joustClashFlash = 0;
  joustFinished = false;
  setJoustAim(1);
  const first = JOUST_RIVALS[0];
  joustBoutEl.textContent = '1/3';
  joustScoreEl.textContent = '0';
  joustBestEl.textContent = String(engine.flags.joustBestScore);
  joustRivalEl.textContent = `Bout 1: ${first.name} (Target: MID ◆)`;
  joustFeedback.textContent = 'Match target height (▲/◆/▼) & tap STRIKE as you clash!';
  joustStrikeBtn.classList.remove('hidden');
  joustRetryBtn.classList.add('hidden');
  renderJoustCanvas();
  joustRafId = requestAnimationFrame(tickJoust);
}

function openJoustModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  joustOverlay.classList.remove('hidden');
  startJoustTournament();
}

joustClose.addEventListener('click', closeAllModals);
joustStrikeBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  strikeJoust();
});
joustRetryBtn.addEventListener('click', startJoustTournament);
joustAimBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => setJoustAim(idx));
});
window.addEventListener('keydown', (e) => {
  if (!joustOverlay.classList.contains('hidden')) {
    if (e.code === 'Digit1' || e.code === 'ArrowUp' || e.code === 'KeyW') setJoustAim(0);
    else if (e.code === 'Digit2') setJoustAim(1);
    else if (e.code === 'Digit3' || e.code === 'ArrowDown' || e.code === 'KeyS') setJoustAim(2);
    else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
      e.preventDefault();
      strikeJoust();
    }
    return;
  }
  if (e.code === 'KeyR' && titleOverlay.classList.contains('hidden')) {
    engine.togglePonyRide();
  }
});

btnRide.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sfx.unlock();
  engine.togglePonyRide();
});

// ---- Travelling Players Backstage Cue Mini-Game ----
const STAGE_SCENES: Array<{ line: string; cue: 'thunder' | 'cow' | 'fanfare' | 'confetti' }> = [
  { line: '“Hark! Dark clouds gather — let a mighty STORM roar over Dunsmore Heath!”', cue: 'thunder' },
  { line: '“Behold! Out from the brambles charges the fearsome GIANT DUN COW!”', cue: 'cow' },
  { line: '“Sound the ROYAL TRUMPETS — brave Sir Guy of Warwick rides forth!”', cue: 'fanfare' },
  { line: '“BOOM goes the lightning as Sir Guy leaps onto the mossy boulder!”', cue: 'thunder' },
  { line: '“The GIANT DUN COW bellows one final time and yields to Sir Guy!”', cue: 'cow' },
  { line: '“HUZZAH! Shower the stage with GOLDEN CONFETTI for Queen Elizabeth I!”', cue: 'confetti' },
];
let stageTimerId = 0;
let stageIdx = 0;
let stageScore = 0;
let stageTimeLeft = 1;
let stageFinished = false;

function stopStageLoop(): void {
  if (stageTimerId) {
    window.clearInterval(stageTimerId);
    stageTimerId = 0;
  }
}

function showCurrentStageScene(): void {
  if (stageIdx >= STAGE_SCENES.length) {
    stopStageLoop();
    stageFinished = true;
    const won = engine.completeStageRound(stageScore);
    stageBestEl.textContent = String(engine.flags.stageBestScore);
    stageLineBox.textContent = won
      ? '👏 STANDING OVATION! Queen Elizabeth I and Young Will of Stratford cheer wildly!'
      : 'The curtain falls! Hit 5+ cues to earn a Standing Ovation!';
    stageFeedback.textContent = `Final Cues Hit: ${stageScore}/6`;
    stageTimerBar.style.width = '0%';
    stageRetryBtn.classList.remove('hidden');
    return;
  }
  const s = STAGE_SCENES[stageIdx];
  stageSceneEl.textContent = `${stageIdx + 1}/6`;
  stageLineBox.textContent = s.line;
  stageTimeLeft = 1;
  stageTimerBar.style.width = '100%';
}

function triggerStageCue(cue: string): void {
  if (stageOverlay.classList.contains('hidden') || stageFinished) return;
  const expected = STAGE_SCENES[stageIdx].cue;
  if (cue === expected) {
    stageScore += 1;
    stageScoreEl.textContent = String(stageScore);
    stageFeedback.textContent = 'PERFECT CUE! The crowd roars! 🎭✨';
    if (cue === 'fanfare') sfx.fanfare();
    else if (cue === 'thunder') sfx.bell();
    else sfx.pickup();
  } else {
    stageFeedback.textContent = 'Oops — wrong backstage cue!';
    sfx.error();
  }
  stageIdx += 1;
  showCurrentStageScene();
}

function startStagePlay(): void {
  stopStageLoop();
  stageIdx = 0;
  stageScore = 0;
  stageFinished = false;
  stageScoreEl.textContent = '0';
  stageBestEl.textContent = String(engine.flags.stageBestScore);
  stageFeedback.textContent = 'Tap the matching cue button before time runs out!';
  stageRetryBtn.classList.add('hidden');
  showCurrentStageScene();
  stageTimerId = window.setInterval(() => {
    if (stageFinished) return;
    stageTimeLeft -= 0.025; // ~4 seconds per scene
    stageTimerBar.style.width = `${Math.max(0, stageTimeLeft * 100)}%`;
    if (stageTimeLeft <= 0) {
      stageFeedback.textContent = 'Too slow — missed the cue!';
      sfx.error();
      stageIdx += 1;
      showCurrentStageScene();
    }
  }, 100);
}

function openStageModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  stageOverlay.classList.remove('hidden');
  startStagePlay();
}

stageClose.addEventListener('click', closeAllModals);
stageRetryBtn.addEventListener('click', startStagePlay);
for (const btn of stageCueBtns) {
  btn.addEventListener('click', () => triggerStageCue(btn.dataset.cue ?? ''));
}

// ---- Royal Falcon Training ("Swoop & Lure") Mini-Game ----
let falconRafId = 0;
let falconLuresLeft = 5;
let falconCaught = 0;
let falconBirdX = 130;
let falconBirdY = 44;
let falconLureX = 40;
let falconLureDir = 1;
let falconSwooping = false;
let falconSwoopResult: 'none' | 'hit' | 'miss' = 'none';
let falconPauseTimer = 0;
let falconLastTs = 0;

function stopFalconLoop(): void {
  if (falconRafId) {
    cancelAnimationFrame(falconRafId);
    falconRafId = 0;
  }
}

function resetFalconTraining(): void {
  falconLuresLeft = 5;
  falconCaught = 0;
  falconBirdX = 130;
  falconBirdY = 44;
  falconLureX = 40;
  falconLureDir = 1;
  falconSwooping = false;
  falconSwoopResult = 'none';
  falconPauseTimer = 0;
  falconLastTs = performance.now();
  falconLeftEl.textContent = '5';
  falconScoreEl.textContent = '0';
  falconBestEl.textContent = String(engine.flags.falconBestScore);
  falconFeedback.style.color = '#f5c851';
  falconFeedback.textContent = 'Whistle when the golden silk lure glides beneath Aurora!';
  falconSwoopBtn.classList.remove('hidden');
  falconRetryBtn.classList.add('hidden');
}

function drawFalconTrainingFrame(ts: number): void {
  const dt = Math.min((ts - falconLastTs) / 1000, 0.05);
  falconLastTs = ts;
  const ctx = falconCanvas.getContext('2d');
  if (!ctx) return;

  // Move silk lure back & forth across meadow breeze (speeds up slightly each lure)
  const lureSpeed = 105 + (5 - falconLuresLeft) * 20;
  if (falconLuresLeft > 0 && falconPauseTimer <= 0) {
    falconLureX += falconLureDir * lureSpeed * dt;
    if (falconLureX > 224) {
      falconLureX = 224;
      falconLureDir = -1;
    } else if (falconLureX < 36) {
      falconLureX = 36;
      falconLureDir = 1;
    }
    if (!falconSwooping) {
      falconBirdX = 130 + Math.sin(ts * 0.0022) * 34;
      falconBirdY = 42 + Math.sin(ts * 0.006) * 4;
    } else {
      falconBirdY += 420 * dt;
      if (falconBirdY >= 144) {
        falconBirdY = 144;
        falconSwooping = false;
        falconLuresLeft -= 1;
        falconLeftEl.textContent = String(falconLuresLeft);
        const dist = Math.abs(falconBirdX - falconLureX);
        if (dist <= 27) {
          falconCaught += 1;
          falconSwoopResult = 'hit';
          falconScoreEl.textContent = String(falconCaught);
          sfx.pickup();
          falconFeedback.style.color = '#7df5a8';
          falconFeedback.textContent = 'SPLENDID CATCH! Aurora snatches the golden silk lure! 🦅✨';
        } else {
          falconSwoopResult = 'miss';
          sfx.error();
          falconFeedback.style.color = '#ff8c8c';
          falconFeedback.textContent = 'Just missed the breeze — time the next swoop!';
        }
        falconPauseTimer = 0.65;
        if (falconLuresLeft === 0) {
          const passed = engine.completeFalconTraining(falconCaught);
          falconBestEl.textContent = String(engine.flags.falconBestScore);
          falconSwoopBtn.classList.add('hidden');
          falconRetryBtn.classList.remove('hidden');
          if (passed) {
            falconFeedback.style.color = '#7df5a8';
            falconFeedback.textContent = `TRAINED (${falconCaught}/5)! Aurora will now fly beside you outdoors! 🧤🦅`;
          } else {
            falconFeedback.style.color = '#ff8c8c';
            falconFeedback.textContent = `Caught ${falconCaught}/5 — Catch 4+ lures to earn the Falconer's Gauntlet!`;
          }
        }
      }
    }
  } else if (falconPauseTimer > 0) {
    falconPauseTimer -= dt;
    if (falconPauseTimer <= 0 && falconLuresLeft > 0) {
      falconBirdY = 44;
      falconSwoopResult = 'none';
    }
  }

  ctx.imageSmoothingEnabled = false;
  // Sunlit sky & Warwickshire meadow
  const sky = ctx.createLinearGradient(0, 0, 0, 155);
  sky.addColorStop(0, '#3a78bd');
  sky.addColorStop(1, '#9fd4f5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 260, 155);
  ctx.fillStyle = '#386b3a';
  ctx.fillRect(0, 155, 260, 45);
  ctx.fillStyle = '#4e8a4c';
  ctx.fillRect(0, 155, 260, 6);

  // Distant Warwick Castle turret silhouette
  ctx.fillStyle = 'rgba(42, 46, 66, 0.45)';
  ctx.fillRect(18, 118, 28, 37);
  ctx.fillRect(212, 112, 32, 43);
  ctx.fillRect(46, 132, 166, 23);

  // Subtle vertical aim guide beneath Aurora
  if (!falconSwooping && falconLuresLeft > 0) {
    ctx.strokeStyle = 'rgba(255, 244, 184, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(Math.round(falconBirdX), Math.round(falconBirdY + 12));
    ctx.lineTo(Math.round(falconBirdX), 152);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Golden silk lure swinging in the breeze
  if (falconSwoopResult !== 'hit') {
    const lx = Math.round(falconLureX);
    ctx.fillStyle = '#1b111a';
    ctx.fillRect(lx - 11, 141, 22, 12);
    ctx.fillStyle = '#d93848';
    ctx.fillRect(lx - 10, 142, 20, 10);
    ctx.fillStyle = '#f5c851';
    ctx.fillRect(lx - 6, 144, 12, 6);
    ctx.fillStyle = '#fff4c4';
    ctx.fillRect(lx - 2, 145, 4, 4);
  }

  // Aurora the snowy-white Gyrfalcon soaring / swooping!
  const bx = Math.round(falconBirdX);
  const by = Math.round(falconBirdY);
  const wingFlap = falconSwooping ? -8 : Math.round(Math.sin(ts * 0.015) * 6);
  // Wings
  ctx.fillStyle = '#1b111a';
  ctx.fillRect(bx - 22, by - 4 + wingFlap, 44, 9);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx - 20, by - 3 + wingFlap, 40, 7);
  ctx.fillStyle = '#dce4f0';
  ctx.fillRect(bx - 18, by + wingFlap, 36, 3);
  // Body & golden beak
  ctx.fillStyle = '#1b111a';
  ctx.fillRect(bx - 7, by - 7, 14, 15);
  ctx.fillStyle = '#f7f9fc';
  ctx.fillRect(bx - 6, by - 6, 12, 13);
  ctx.fillStyle = '#f5c851';
  ctx.fillRect(bx - 2, by + 6, 4, 4);

  // Catch sparkle burst
  if (falconSwoopResult === 'hit') {
    ctx.fillStyle = '#fff4b8';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + ts * 0.01;
      ctx.fillRect(Math.round(bx + Math.cos(a) * 18), Math.round(by + Math.sin(a) * 14), 4, 4);
    }
  }

  falconRafId = requestAnimationFrame(drawFalconTrainingFrame);
}

function triggerFalconSwoop(): void {
  if (falconLuresLeft <= 0 || falconSwooping || falconPauseTimer > 0) return;
  falconSwooping = true;
  sfx.jump();
}

function openFalconTrainingModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  resetFalconTraining();
  falconOverlay.classList.remove('hidden');
  stopFalconLoop();
  falconRafId = requestAnimationFrame(drawFalconTrainingFrame);
}

// ---- Royal Tudor Archery Tournament Mini-Game ----
let archeryRafId = 0;
let archeryTime = 0;
let archeryArrowsLeft = 3;
let archeryRoundScore = 0;
let archeryShots: Array<{ x: number; y: number; pts: number }> = [];
let archeryCrossX = 120;
let archeryCrossY = 120;

function stopArcheryLoop(): void {
  if (archeryRafId) {
    cancelAnimationFrame(archeryRafId);
    archeryRafId = 0;
  }
}

function resetArcheryRound(): void {
  archeryArrowsLeft = 3;
  archeryRoundScore = 0;
  archeryShots = [];
  archeryTime = Math.random() * 6;
  archeryArrowsEl.textContent = '3';
  archeryScoreEl.textContent = '0';
  archeryBestEl.textContent = String(engine.flags.archeryBestScore);
  archeryFeedback.style.color = '#f5c851';
  archeryFeedback.textContent = 'Aim for the golden bullseye (10 pts)!';
  archeryShootBtn.classList.remove('hidden');
  archeryRetryBtn.classList.add('hidden');
}

function drawArcheryFrame(ts: number): void {
  const ctx = archeryCanvas.getContext('2d');
  if (!ctx) return;

  // Smooth figure-8 wind-drifting crosshair; gently speeds up with each arrow!
  const speed = 1.65 + (3 - archeryArrowsLeft) * 0.42;
  archeryTime = ts * 0.001 * speed;
  if (archeryArrowsLeft > 0) {
    archeryCrossX = 120 + Math.sin(archeryTime * 1.35) * 76;
    archeryCrossY = 120 + Math.sin(archeryTime * 2.1) * 58;
  }

  ctx.imageSmoothingEnabled = false;
  // Tudor meadow & wooden butt backdrop
  ctx.fillStyle = '#253d2b';
  ctx.fillRect(0, 0, 240, 240);
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(108, 188, 24, 52);
  ctx.fillRect(58, 198, 12, 42);
  ctx.fillRect(170, 198, 12, 42);

  // Concentric straw archery target rings
  const rings: Array<[number, string]> = [
    [94, '#b8945a'], // straw rim
    [84, '#f2e8cf'], // white (1 pt)
    [62, '#2b589c'], // blue (3 pts)
    [40, '#c9303e'], // red (6 pts)
    [18, '#f5c851'], // gold bullseye (10 pts)
  ];
  for (const [r, col] of rings) {
    ctx.beginPath();
    ctx.arc(120, 120, r, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b111a';
    ctx.stroke();
  }

  // Stuck arrows from previous shots
  for (const shot of archeryShots) {
    ctx.fillStyle = '#1b111a';
    ctx.fillRect(shot.x - 3, shot.y - 3, 6, 6);
    ctx.fillStyle = shot.pts === 10 ? '#fff4b8' : '#d9a43b';
    ctx.fillRect(shot.x - 2, shot.y - 2, 4, 4);
    // Fletching feathers
    ctx.strokeStyle = '#f2e8cf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(shot.x, shot.y);
    ctx.lineTo(shot.x + 14, shot.y - 14);
    ctx.stroke();
    ctx.fillStyle = '#d93848';
    ctx.fillRect(shot.x + 11, shot.y - 17, 6, 6);
  }

  // Gliding crosshair reticle while arrows remain
  if (archeryArrowsLeft > 0) {
    const cx = Math.round(archeryCrossX);
    const cy = Math.round(archeryCrossY);
    ctx.strokeStyle = '#1b111a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fff4b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx - 6, cy);
    ctx.moveTo(cx + 6, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy - 6);
    ctx.moveTo(cx, cy + 6);
    ctx.lineTo(cx, cy + 18);
    ctx.stroke();

    ctx.fillStyle = '#ff5964';
    ctx.fillRect(cx - 2, cy - 2, 4, 4);
  }

  archeryRafId = requestAnimationFrame(drawArcheryFrame);
}

function shootArcheryArrow(): void {
  if (archeryArrowsLeft <= 0) return;
  const dist = Math.hypot(archeryCrossX - 120, archeryCrossY - 120);
  let pts = 0;
  let label = 'Miss! (0 pts)';
  if (dist <= 19) {
    pts = 10;
    label = 'GOLD BULLSEYE! +10 pts 🎯';
  } else if (dist <= 41) {
    pts = 6;
    label = 'Red Ring! +6 pts';
  } else if (dist <= 63) {
    pts = 3;
    label = 'Blue Ring! +3 pts';
  } else if (dist <= 85) {
    pts = 1;
    label = 'Outer Ring! +1 pt';
  }

  archeryShots.push({ x: Math.round(archeryCrossX), y: Math.round(archeryCrossY), pts });
  archeryArrowsLeft -= 1;
  archeryRoundScore += pts;
  archeryArrowsEl.textContent = String(archeryArrowsLeft);
  archeryScoreEl.textContent = String(archeryRoundScore);

  if (pts >= 6) sfx.pickup();
  else if (pts > 0) sfx.talk();
  else sfx.error();

  archeryFeedback.style.color = pts === 10 ? '#7df5a8' : pts > 0 ? '#f5c851' : '#ff8c8c';
  archeryFeedback.textContent = label;

  if (archeryArrowsLeft === 0) {
    const won = engine.completeArcheryRound(archeryRoundScore);
    archeryBestEl.textContent = String(engine.flags.archeryBestScore);
    archeryShootBtn.classList.add('hidden');
    archeryRetryBtn.classList.remove('hidden');
    if (won) {
      archeryFeedback.style.color = '#7df5a8';
      archeryFeedback.textContent = `VICTORY! ${archeryRoundScore}/30 — Champion of the Tudor Butts! 🏆`;
    } else {
      archeryFeedback.style.color = '#ff8c8c';
      archeryFeedback.textContent = `Final Score: ${archeryRoundScore}/30 — Score 20+ to win the Golden Arrow!`;
    }
  }
}

function openArcheryModal(): void {
  dialogueOverlay.classList.add('hidden');
  engine.setPaused(true);
  resetArcheryRound();
  archeryOverlay.classList.remove('hidden');
  stopArcheryLoop();
  archeryRafId = requestAnimationFrame(drawArcheryFrame);
}

// ---- Master Ignis's 3x3 Rotating Copper Fuse Pipe Mini-Game ----
type PipeKind = 'straight' | 'corner';
interface FuseCell {
  kind: PipeKind;
  rot: number; // 0, 1, 2, 3 (x90 deg clockwise)
}

// Base openings at rot=0:
// straight: N (0) & S (2) -> [0, 2]
// corner:   N (0) & E (1) -> [0, 1]
function getOpenings(cell: FuseCell): number[] {
  const base = cell.kind === 'straight' ? [0, 2] : [0, 1];
  return base.map((d) => (d + cell.rot) % 4);
}

let fuseCells: FuseCell[] = [];

function resetFuseBoard(): void {
  fuseCells = [
    { kind: 'corner', rot: 0 },   { kind: 'straight', rot: 0 }, { kind: 'corner', rot: 1 },
    { kind: 'corner', rot: 2 },   { kind: 'straight', rot: 1 }, { kind: 'corner', rot: 3 },
    { kind: 'corner', rot: 2 },   { kind: 'straight', rot: 0 }, { kind: 'corner', rot: 1 },
  ];
}

function evaluateFuseBoard(): { lit: Set<number>; solved: boolean } {
  const lit = new Set<number>();
  const queue: number[] = [];

  // Entry is left edge (West = 3) of middle-left cell (index 3 -> row 1, col 0)
  if (getOpenings(fuseCells[3]).includes(3)) {
    lit.add(3);
    queue.push(3);
  }

  const dirs = [
    { dr: -1, dc: 0, dir: 0, opp: 2 }, // N
    { dr: 0, dc: 1, dir: 1, opp: 3 },  // E
    { dr: 1, dc: 0, dir: 2, opp: 0 },  // S
    { dr: 0, dc: -1, dir: 3, opp: 1 }, // W
  ];

  while (queue.length > 0) {
    const idx = queue.shift()!;
    const r = Math.floor(idx / 3);
    const c = idx % 3;
    const opens = getOpenings(fuseCells[idx]);

    for (const d of dirs) {
      if (!opens.includes(d.dir)) continue;
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr < 0 || nr >= 3 || nc < 0 || nc >= 3) continue;
      const nIdx = nr * 3 + nc;
      if (lit.has(nIdx)) continue;
      if (getOpenings(fuseCells[nIdx]).includes(d.opp)) {
        lit.add(nIdx);
        queue.push(nIdx);
      }
    }
  }

  // Solved when middle-right cell (index 5 -> row 1, col 2) is lit AND opens East (1)
  const solved = lit.has(5) && getOpenings(fuseCells[5]).includes(1);
  return { lit, solved };
}

function renderFuseBoard(): void {
  const { lit, solved } = evaluateFuseBoard();
  fuseGrid.innerHTML = '';

  fuseCells.forEach((cell, idx) => {
    const isLit = lit.has(idx);
    const btn = document.createElement('button');
    btn.className = `fuse-tile${isLit ? ' lit' : ''}`;
    const stroke = isLit ? '#f5c851' : '#9c6c46';
    const path =
      cell.kind === 'straight'
        ? `<line x1="33" y1="0" x2="33" y2="66" stroke="${stroke}" stroke-width="12" />`
        : `<path d="M 33 0 L 33 33 L 66 33" fill="none" stroke="${stroke}" stroke-width="12" stroke-linejoin="round" />`;
    btn.innerHTML = `<svg viewBox="0 0 66 66" style="transform: rotate(${cell.rot * 90}deg)">${path}<circle cx="33" cy="33" r="6" fill="${isLit ? '#fff4b8' : '#634229'}" /></svg>`;

    btn.addEventListener('click', () => {
      if (engine.flags.repairedFireworks) return;
      cell.rot = (cell.rot + 1) % 4;
      sfx.talk();
      renderFuseBoard();
    });
    fuseGrid.appendChild(btn);
  });

  if (solved && !engine.flags.repairedFireworks) {
    fuseFeedback.style.color = '#7df5a8';
    fuseFeedback.textContent = 'CONNECTED! The Royal Fireworks Fuse is primed!';
    engine.completeFusePuzzle();
    setTimeout(() => {
      fuseOverlay.classList.add('hidden');
      engine.setPaused(false);
    }, 950);
  }
}

function openDialogue(node: DialogueNode): void {
  engine.setPaused(true);
  dialogueOpenedAt = performance.now();
  drawPortrait(portraitCanvas, node.sprite);
  dialogueSpeaker.textContent = node.speaker;
  dialogueRole.textContent = node.role;
  dialogueText.textContent = node.text;
  dialogueChoices.innerHTML = '';

  node.choices.forEach((choice) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = `▸ ${choice.label}`;
    btn.addEventListener('click', () => {
      // Prevent mobile ghost-click from the ACT button tap that opened this dialogue
      if (performance.now() - dialogueOpenedAt < 350) return;
      sfx.talk();
      choice.action?.();
      if (choice.next) {
        openDialogue(engine.getSecondaryDialogueNode(choice.next));
      } else {
        dialogueOverlay.classList.add('hidden');
        if (
          victoryOverlay.classList.contains('hidden') &&
          archeryOverlay.classList.contains('hidden') &&
          shopOverlay.classList.contains('hidden') &&
          falconOverlay.classList.contains('hidden')
        ) {
          engine.setPaused(false);
        }
      }
    });
    dialogueChoices.appendChild(btn);
  });

  dialogueOverlay.classList.remove('hidden');
}

const engine = new GameEngine(canvas, {
  onRoomChange: (name) => {
    roomNameEl.textContent = name;
  },
  onObjectiveChange: (text) => {
    objectiveTextEl.textContent = text;
  },
  onInventoryChange: renderInventory,
  onCluesChange: renderJournal,
  onHistoryChange: renderHistoryCards,
  onGroatsChange: (count) => {
    groatCountEl.textContent = String(count);
  },
  onGearChange: (hasSlingshot) => {
    btnSling.classList.toggle('hidden', !hasSlingshot);
  },
  onOpenDialogue: openDialogue,
  onOpenCipher: () => {
    engine.setPaused(true);
    cipherFeedback.textContent = '';
    updateCipherDials();
    cipherOverlay.classList.remove('hidden');
  },
  onOpenFusePuzzle: () => {
    engine.setPaused(true);
    fuseFeedback.textContent = '';
    if (fuseCells.length === 0) resetFuseBoard();
    renderFuseBoard();
    fuseOverlay.classList.remove('hidden');
  },
  onOpenArchery: openArcheryModal,
  onOpenShop: openShopModal,
  onOpenMarket: openMarketModal,
  onOpenDance: openDanceModal,
  onOpenTilting: openTiltingModal,
  onOpenJoust: openJoustModal,
  onOpenStage: openStageModal,
  onOpenFalconTraining: openFalconTrainingModal,
  onPonyStateChange: (canRide, riding) => {
    btnRide.classList.toggle('hidden', !canRide);
    btnRide.classList.toggle('riding', riding);
  },
  onOpenDawn: () => {
    engine.setPaused(true);
    if (engine.flags.kenilworthComplete) {
      victoryTitle.textContent = 'HERO OF WARWICK & KENILWORTH!';
      victorySubtitle.textContent = '1572 Royal Progress Grand Finale · Order of the Golden Bear & Rose';
      victoryBlurb.textContent =
        'From Warwick’s Great Hall and Masquerade Ball to Guy’s Cliffe Caves, the Kingmaker’s Vault, the Forecourt Jousting Lists, and Kenilworth’s Great Mere — you escorted Queen Elizabeth I safely across Warwickshire! Long live the Queen!';
      btnKeepExploring.textContent = 'Explore All of 1572 Warwickshire! 🏅👑';
    } else if (engine.flags.day3Complete) {
      victoryTitle.textContent = 'GRAND CHAMPION OF WARWICK!';
      victorySubtitle.textContent = 'Royal Progress Finale · August 14, 1572';
      victoryBlurb.textContent =
        'You won Sir Reginald’s Royal Ring-Tilting Lists, launched the blazing 1572 River Avon Floating Dragon Barge Pageant, and received Queen Elizabeth I’s Royal Progress Keepsake before her departure to Kenilworth Castle!';
      btnKeepExploring.textContent = 'Celebrate & Explore Warwick! 🐉👑';
    } else if (engine.flags.ballFinaleComplete) {
      dawnTitle.textContent = 'MORNING AFTER THE BALL';
      dawnSubtitle.textContent = 'Day 3 · August 14, 1572';
      dawnBlurb.textContent =
        'Pip wakes as the newly honoured Royal Page of Warwick! Sunlight sparkles across the Castle Grounds, Warwick Market Square, and the Forest of Arden. Explore freely, trade at the Market, hunt with Aurora, and collect all 16 History Scrolls!';
      btnWakeUp.textContent = 'Step Out Into Day 3 Morning ☀️';
    } else {
      dawnTitle.textContent = 'DAWN OVER WARWICK';
      dawnSubtitle.textContent = 'Morning · August 13, 1572';
      dawnBlurb.textContent =
        'Pip wakes to bright Tudor sunshine and birdsong! The Castle Grounds Gate east of the Peacock Courtyard is now open. Head outside to repair the broken Outer Royal Gate and recover the missing feast baskets before Queen Elizabeth I arrives!';
      btnWakeUp.textContent = 'Step Out Into the Morning';
    }
    dawnOverlay.classList.remove('hidden');
  },
  onToast: showToast,
  onVictory: () => {
    dialogueOverlay.classList.add('hidden');
    engine.setPaused(true);
    if (engine.flags.kenilworthComplete) {
      victoryTitle.textContent = 'HERO OF WARWICK & KENILWORTH!';
      victorySubtitle.textContent = '1572 Royal Progress Grand Finale · Order of the Golden Bear & Rose';
      victoryBlurb.textContent =
        'From Warwick’s Great Hall and Masquerade Ball to Guy’s Cliffe Caves, the Kingmaker’s Vault, the Forecourt Jousting Lists, and Kenilworth’s Great Mere — you escorted Queen Elizabeth I safely across Warwickshire! Long live the Queen!';
      btnKeepExploring.textContent = 'Explore All of 1572 Warwickshire! 🏅👑';
    } else if (engine.flags.day3Complete) {
      victoryTitle.textContent = 'GRAND CHAMPION OF WARWICK!';
      victorySubtitle.textContent = 'Royal Progress Finale · August 14, 1572';
      victoryBlurb.textContent =
        'You won Sir Reginald’s Royal Ring-Tilting Lists, launched the blazing 1572 River Avon Floating Dragon Barge Pageant, and received Queen Elizabeth I’s Royal Progress Keepsake before her departure to Kenilworth Castle!';
      btnKeepExploring.textContent = 'Celebrate & Explore Warwick! 🐉👑';
    } else if (engine.flags.ballFinaleComplete) {
      victoryTitle.textContent = 'ROYAL PAGE OF WARWICK!';
      victorySubtitle.textContent = '1572 Masquerade Ball Finale · Queen Elizabeth I';
      victoryBlurb.textContent =
        'From the Great Hall to the Forest of Arden and Warwick Market Square, you supplied the Royal Ball, danced the Pavane, unmasked Lord Vane’s Violet Envoy, and earned the Royal Page of Warwick Medal from Queen Elizabeth I!';
      btnKeepExploring.textContent = 'Celebrate at the Ball! 🎭👑';
    } else if (engine.flags.day2Complete) {
      victoryTitle.textContent = 'HER MAJESTY ARRIVES!';
      victorySubtitle.textContent = 'Queen Elizabeth I · August 13, 1572';
      victoryBlurb.textContent =
        'The Outer Royal Gate stands wide, the Royal Feast is saved, and Queen Elizabeth I’s gilded carriage has rolled into the Outer Bailey! Meet Her Majesty beside her carriage and compete in Master Rowan’s Tudor Archery Tournament!';
      btnKeepExploring.textContent = 'Meet Queen Elizabeth I! 👑';
    } else {
      victoryTitle.textContent = 'MYSTERY SOLVED!';
      victorySubtitle.textContent = 'Long Live Queen Elizabeth I!';
      victoryBlurb.textContent =
        'You recovered the Royal Signet Ring, freed Tom the Locksmith from Caesar’s Tower Dungeon, unmasked Lord Vane of Kenilworth, and lit the Barbican Signal Beacon! Watch the 1572 fireworks burst over Warwick Castle, or rest in your Page Bed for Day 2 Morning.';
      btnKeepExploring.textContent = 'Watch Fireworks & Explore';
    }
    victoryOverlay.classList.remove('hidden');
  },
  onZoomChange: (full) => {
    btnZoom.classList.toggle('active', full);
    touchControls.classList.toggle('hidden', full);
    if (full) {
      showToast('Cutaway Map: Drag to pan · Pinch/scroll to zoom · Tap any zone to Fast Travel! ⚡');
    }
  },
  onInteriorChange: (inInterior) => {
    (btnZoom as HTMLButtonElement).disabled = inInterior;
    btnZoom.classList.toggle('disabled', inInterior);
  },
});

// Check for existing auto-save on load
if (engine.hasSave()) {
  btnStart.textContent = 'Continue Adventure';
  btnNewGame.classList.remove('hidden');
}

// Wire HUD buttons & keyboard shortcuts
btnStart.addEventListener('click', () => {
  sfx.unlock();
  sfx.startMusic();
  sfx.pickup();
  const resumed = engine.hasSave() && engine.loadGame();
  titleOverlay.classList.add('hidden');
  engine.start();
  showToast(resumed ? 'Welcome back to Warwick Castle, Pip!' : 'Welcome to Warwick Castle, August 1572!');
});

btnNewGame.addEventListener('click', () => {
  sfx.unlock();
  sfx.startMusic();
  sfx.pickup();
  resetFuseBoard();
  engine.reset();
  titleOverlay.classList.add('hidden');
  engine.start();
  showToast('A fresh mystery begins in Warwick Castle, August 1572!');
});

// Canvas pointer handling:
// - Normal play: tap directly on nearby NPCs & objects
// - Full Cutaway Map mode: 1-finger drag to pan, 2-finger pinch to zoom!
const activePointers = new Map<number, { x: number; y: number }>();
let lastPinchDist = 0;
let mapTapStart: { x: number; y: number; moved: boolean } | null = null;

canvas.addEventListener('pointerdown', (e: PointerEvent) => {
  if (!titleOverlay.classList.contains('hidden')) return;
  sfx.unlock();

  if (engine.showFullCutaway) {
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      mapTapStart = { x: e.clientX, y: e.clientY, moved: false };
    } else {
      mapTapStart = null;
    }
    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
    return;
  }

  engine.handleCanvasTap(e.clientX, e.clientY);
});

canvas.addEventListener('pointermove', (e: PointerEvent) => {
  if (!engine.showFullCutaway || !activePointers.has(e.pointerId)) return;
  e.preventDefault();
  const prev = activePointers.get(e.pointerId)!;
  const dx = e.clientX - prev.x;
  const dy = e.clientY - prev.y;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (mapTapStart && Math.hypot(e.clientX - mapTapStart.x, e.clientY - mapTapStart.y) > 8) {
    mapTapStart.moved = true;
  }

  if (activePointers.size === 1) {
    engine.panMap(dx, dy);
  } else if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    if (lastPinchDist > 8 && dist > 8) {
      engine.zoomMap(dist / lastPinchDist);
    }
    lastPinchDist = dist;
    engine.panMap(dx * 0.5, dy * 0.5);
  }
});

const clearCanvasPointer = (e: PointerEvent) => {
  if (engine.showFullCutaway && mapTapStart && !mapTapStart.moved && activePointers.size === 1) {
    engine.handleCanvasTap(e.clientX, e.clientY);
  }
  mapTapStart = null;
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = 0;
};
canvas.addEventListener('pointerup', clearCanvasPointer);
canvas.addEventListener('pointercancel', clearCanvasPointer);

canvas.addEventListener(
  'wheel',
  (e: WheelEvent) => {
    if (!engine.showFullCutaway) return;
    e.preventDefault();
    engine.zoomMap(e.deltaY < 0 ? 1.12 : 0.89);
  },
  { passive: false }
);

// Save progress automatically when leaving or hiding the tab
window.addEventListener('pagehide', () => {
  if (titleOverlay.classList.contains('hidden')) {
    engine.saveGame();
  }
});

// Register PWA service worker in production only; during local dev, unregister stale SWs
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => reg.update().catch(() => {}))
        .catch(() => {});
    } else {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => {});
    }
  });
}

/**
 * Clears all Service Workers & Cache Storage (while keeping localStorage game save!)
 * and reloads with a fresh cache-busting query string so the latest build always loads.
 */
async function hardRefreshLatest(): Promise<void> {
  if (titleOverlay.classList.contains('hidden')) {
    engine.saveGame();
  }
  showToast('Clearing cache & loading latest build...');
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // Proceed to cache-busted reload even if storage APIs are restricted
  }
  const url = new URL(window.location.href);
  url.searchParams.set('v', String(Date.now()));
  window.location.replace(url.toString());
}

btnRefresh.addEventListener('click', () => {
  void hardRefreshLatest();
});

versionTagBtn.addEventListener('click', () => {
  void hardRefreshLatest();
});

function renderTrophies(): void {
  const f = engine.flags;
  const medals: Array<{ done: boolean; icon: string; title: string; detail: string }> = [
    { done: f.act1Complete, icon: '💍', title: 'Royal Signet Recovered', detail: 'Solved the Great Hall & Priest-Hole mystery' },
    { done: f.litBeacon, icon: '🔥', title: 'Shadow of Kenilworth Unmasked', detail: 'Freed Tom & lit the Barbican Signal Beacon' },
    { done: f.day2Complete, icon: '👑', title: 'Royal Arrival of 1572', detail: 'Mended the Outer Gate & welcomed Queen Elizabeth I' },
    { done: f.ballFinaleComplete, icon: '🎭', title: 'Hero of the Masquerade Ball', detail: 'Supplied the Ball, danced the Pavane & caught the Violet Envoy' },
    { done: f.launchedRiverPageant, icon: '🐉', title: 'River Avon Dragon Pageant', detail: 'Rigged & launched the 1572 Floating Dragon Barge' },
    { done: f.day3Complete, icon: '💎', title: 'Royal Progress Keepsake', detail: 'Earned Queen Elizabeth I’s Day 3 farewell honour' },
    { done: f.foundGuysShield, icon: '🛡️', title: "Relic of Guy's Cliffe", detail: "Solved Brother Cedric's riddle & lit the sandstone caves" },
    { done: f.wonGrandJoust, icon: '🏆', title: 'Grand Jousting Champion', detail: `Defeated all 3 knights on Bramble (${f.joustBestScore}/9 pts)` },
    { done: f.wonStagePlay, icon: '🎭', title: "Backstage Master & Will's Quill", detail: `Standing ovation for Master Kempe (${f.stageBestScore}/6 cues)` },
    { done: f.foundKingmakerSeal, icon: '🐻', title: "Keeper of the Kingmaker's Seal", detail: "Unlocked Richard Neville's 1471 Vault beneath Caesar's Tower" },
    { done: f.kenilworthComplete, icon: '🏅', title: 'Hero of Warwick & Kenilworth', detail: 'Foiled the Great Mere ambush & escorted Queen Elizabeth I to Kenilworth!' },
  ];
  const earned = medals.filter((m) => m.done).length;

  trophiesList.innerHTML = `
    <div class="trophy-summary">
      <div class="trophy-mission"><strong>Current Quest:</strong> ${getCurrentObjective(f)}</div>
      <div class="trophy-grid">
        <div class="trophy-stat">🏛️ Scrolls<br/><strong>${engine.collectedHistoryIds.size}/${HISTORY_CARDS.length}</strong></div>
        <div class="trophy-stat">🪙 Groats<br/><strong>${engine.collectedGroatIds.size}/${SILVER_GROATS.length}</strong></div>
        <div class="trophy-stat">🗺️ Areas<br/><strong>${engine.discoveredRooms.size}/${ROOMS.length}</strong></div>
        <div class="trophy-stat">🏆 Medals<br/><strong>${earned}/${medals.length}</strong></div>
      </div>
      <div class="trophy-grid">
        <div class="trophy-stat">🏹 Archery<br/><strong>${f.archeryBestScore}/30</strong></div>
        <div class="trophy-stat">🦅 Falcon<br/><strong>${f.falconBestScore}/5</strong></div>
        <div class="trophy-stat">💃 Pavane<br/><strong>${f.danceBestScore}/10</strong></div>
        <div class="trophy-stat">🐴 Tilting<br/><strong>${f.tiltingBestScore}/6</strong></div>
      </div>
    </div>
    ${medals
      .map(
        (m) => `
      <div class="journal-entry${m.done ? '' : ' locked-trophy'}">
        <div class="journal-entry-title">${m.done ? '✅' : '🔒'} ${m.icon} ${m.title}</div>
        <div class="journal-entry-text">${m.detail}</div>
      </div>`
      )
      .join('')}
  `;
}

function showJournalTab(tab: 'bag' | 'clues' | 'history' | 'trophies'): void {
  tabBag.classList.toggle('active', tab === 'bag');
  tabClues.classList.toggle('active', tab === 'clues');
  tabHistory.classList.toggle('active', tab === 'history');
  tabTrophies.classList.toggle('active', tab === 'trophies');
  bagList.classList.toggle('hidden', tab !== 'bag');
  journalList.classList.toggle('hidden', tab !== 'clues');
  historyList.classList.toggle('hidden', tab !== 'history');
  trophiesList.classList.toggle('hidden', tab !== 'trophies');
  if (tab === 'trophies') renderTrophies();
}

tabBag.addEventListener('click', () => showJournalTab('bag'));
tabClues.addEventListener('click', () => showJournalTab('clues'));
tabHistory.addEventListener('click', () => showJournalTab('history'));
tabTrophies.addEventListener('click', () => showJournalTab('trophies'));

btnBag.addEventListener('click', () => {
  sfx.unlock();
  const isOpen = !journalOverlay.classList.contains('hidden') && !bagList.classList.contains('hidden');
  if (isOpen) {
    closeAllModals();
  } else {
    closeAllModals();
    showJournalTab('bag');
    engine.setPaused(true);
    journalOverlay.classList.remove('hidden');
  }
});

btnZoom.addEventListener('click', () => {
  sfx.unlock();
  engine.toggleFullCutaway();
});

btnJournal.addEventListener('click', () => {
  sfx.unlock();
  const isOpen = !journalOverlay.classList.contains('hidden') && bagList.classList.contains('hidden');
  if (isOpen) {
    closeAllModals();
  } else {
    closeAllModals();
    showJournalTab('clues');
    engine.setPaused(true);
    journalOverlay.classList.remove('hidden');
  }
});

btnSettings.addEventListener('click', () => {
  sfx.unlock();
  const isOpen = !settingsOverlay.classList.contains('hidden');
  if (isOpen) {
    closeAllModals();
  } else {
    closeAllModals();
    engine.setPaused(true);
    settingsOverlay.classList.remove('hidden');
  }
});

settingsClose.addEventListener('click', closeAllModals);

btnRescue.addEventListener('click', () => {
  sfx.unlock();
  closeAllModals();
  engine.rescuePlayer();
});

btnSound.addEventListener('click', () => {
  sfx.enabled = !sfx.enabled;
  btnSound.innerHTML = `<span id="sound-icon">${sfx.enabled ? '🔊' : '🔇'}</span> Sound &amp; Music: ${sfx.enabled ? 'ON' : 'OFF'}`;
  if (sfx.enabled) {
    sfx.unlock();
    sfx.pickup();
  }
});

dialogueClose.addEventListener('click', closeAllModals);
cipherClose.addEventListener('click', closeAllModals);
fuseClose.addEventListener('click', closeAllModals);
archeryClose.addEventListener('click', closeAllModals);
shopClose.addEventListener('click', closeAllModals);
falconClose.addEventListener('click', closeAllModals);
falconSwoopBtn.addEventListener('click', triggerFalconSwoop);
falconRetryBtn.addEventListener('click', () => {
  sfx.talk();
  resetFalconTraining();
});
window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (!falconOverlay.classList.contains('hidden') && (e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    if (falconLuresLeft > 0) {
      triggerFalconSwoop();
    } else {
      sfx.talk();
      resetFalconTraining();
    }
  }
});
archeryShootBtn.addEventListener('click', shootArcheryArrow);
archeryRetryBtn.addEventListener('click', () => {
  sfx.talk();
  resetArcheryRound();
});
window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (!archeryOverlay.classList.contains('hidden') && (e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    if (archeryArrowsLeft > 0) {
      shootArcheryArrow();
    } else {
      sfx.talk();
      resetArcheryRound();
    }
  }
});
journalClose.addEventListener('click', closeAllModals);
btnWakeUp.addEventListener('click', () => {
  dawnOverlay.classList.add('hidden');
  engine.setPaused(false);
  showToast(
    engine.flags.ballFinaleComplete
      ? 'Good morning, Royal Page Pip! Enjoy Day 3 across Warwick Castle & Market Square! ☀️👑'
      : 'Good morning! Head east through the Peacock Courtyard to the Castle Grounds! ☀️'
  );
});

// Cipher dial arrows
document.querySelectorAll<HTMLButtonElement>('.dial-arrow').forEach((btn) => {
  btn.addEventListener('click', () => {
    const col = btn.closest<HTMLElement>('.dial-col');
    if (!col) return;
    const dial = Number(col.dataset.dial);
    const dir = Number(btn.dataset.dir);
    dialIndices[dial] = (dialIndices[dial] + dir + CIPHER_SYMBOLS.length) % CIPHER_SYMBOLS.length;
    sfx.talk();
    cipherFeedback.textContent = '';
    updateCipherDials();
  });
});

cipherSubmit.addEventListener('click', () => {
  const selected = dialIndices.map((idx) => CIPHER_SYMBOLS[idx].id);
  const solved = engine.attemptCipher(selected);
  if (solved) {
    cipherOverlay.classList.add('hidden');
    engine.setPaused(false);
  } else {
    cipherFeedback.textContent = 'The lock clicks shut — check your Heraldic clues in the Journal!';
  }
});

btnKeepExploring.addEventListener('click', () => {
  victoryOverlay.classList.add('hidden');
  engine.setPaused(false);
  if (!engine.flags.day2Complete && !engine.showFullCutaway) {
    engine.toggleFullCutaway();
  }
});

btnReplay.addEventListener('click', () => {
  victoryOverlay.classList.add('hidden');
  resetFuseBoard();
  engine.reset();
  engine.setPaused(false);
  showToast('A new mystery begins in Warwick Castle!');
});

engine.input.onToggleMap = () => {
  if (titleOverlay.classList.contains('hidden')) {
    engine.toggleFullCutaway();
  }
};

engine.input.onToggleJournal = () => {
  if (titleOverlay.classList.contains('hidden')) {
    btnJournal.click();
  }
};

engine.input.onEscape = () => {
  if (titleOverlay.classList.contains('hidden')) {
    closeAllModals();
  }
};

// Render initial castle frame behind title card
engine.start();
engine.setPaused(true);
renderJournal([]);
renderHistoryCards([]);
