/// <reference types="vite/client" />
import './style.css';
import { sfx } from './game/audio';
import { GameEngine } from './game/engine';
import { drawPortrait } from './game/sprites';
import { CIPHER_SYMBOLS, HISTORY_CARDS } from './game/story';
import { Clue, DialogueNode, HistoryCard, InventoryItem } from './game/types';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const roomNameEl = document.getElementById('room-name')!;
const objectiveTextEl = document.getElementById('objective-text')!;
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
const btnSound = document.getElementById('btn-sound')!;
const soundIcon = document.getElementById('sound-icon')!;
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

const falconOverlay = document.getElementById('falcon-overlay')!;
const falconClose = document.getElementById('falcon-close')!;
const falconCanvas = document.getElementById('falcon-canvas') as HTMLCanvasElement;
const falconLeftEl = document.getElementById('falcon-left')!;
const falconScoreEl = document.getElementById('falcon-score')!;
const falconBestEl = document.getElementById('falcon-best')!;
const falconFeedback = document.getElementById('falcon-feedback')!;
const falconSwoopBtn = document.getElementById('falcon-swoop')!;
const falconRetryBtn = document.getElementById('falcon-retry')!;

const journalOverlay = document.getElementById('journal-overlay')!;
const journalClose = document.getElementById('journal-close')!;
const bagList = document.getElementById('bag-list')!;
const journalList = document.getElementById('journal-list')!;
const historyList = document.getElementById('history-list')!;
const tabBag = document.getElementById('tab-bag')!;
const tabClues = document.getElementById('tab-clues')!;
const tabHistory = document.getElementById('tab-history')!;
const historyCountEl = document.getElementById('history-count')!;

const victoryOverlay = document.getElementById('victory-overlay')!;
const victoryTitle = document.getElementById('victory-title')!;
const victorySubtitle = document.getElementById('victory-subtitle')!;
const victoryBlurb = document.getElementById('victory-blurb')!;
const dawnOverlay = document.getElementById('dawn-overlay')!;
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
  falconOverlay.classList.add('hidden');
  stopArcheryLoop();
  stopFalconLoop();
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
  onOpenFalconTraining: openFalconTrainingModal,
  onOpenDawn: () => {
    engine.setPaused(true);
    dawnOverlay.classList.remove('hidden');
  },
  onToast: showToast,
  onVictory: () => {
    dialogueOverlay.classList.add('hidden');
    engine.setPaused(true);
    if (engine.flags.day2Complete) {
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
      showToast('Cutaway Map: Pinch to zoom & drag to pan!');
    }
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

function showJournalTab(tab: 'bag' | 'clues' | 'history'): void {
  tabBag.classList.toggle('active', tab === 'bag');
  tabClues.classList.toggle('active', tab === 'clues');
  tabHistory.classList.toggle('active', tab === 'history');
  bagList.classList.toggle('hidden', tab !== 'bag');
  journalList.classList.toggle('hidden', tab !== 'clues');
  historyList.classList.toggle('hidden', tab !== 'history');
}

tabBag.addEventListener('click', () => showJournalTab('bag'));
tabClues.addEventListener('click', () => showJournalTab('clues'));
tabHistory.addEventListener('click', () => showJournalTab('history'));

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

btnSound.addEventListener('click', () => {
  sfx.enabled = !sfx.enabled;
  soundIcon.textContent = sfx.enabled ? '🔊' : '🔇';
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
  showToast('Good morning! Head east through the Peacock Courtyard to the Castle Grounds! ☀️');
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
