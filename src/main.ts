import './style.css';
import { sfx } from './game/audio';
import { GameEngine } from './game/engine';
import { drawPortrait } from './game/sprites';
import { CIPHER_SYMBOLS } from './game/story';
import { Clue, DialogueNode, InventoryItem } from './game/types';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const roomNameEl = document.getElementById('room-name')!;
const objectiveTextEl = document.getElementById('objective-text')!;
const inventoryBarEl = document.getElementById('inventory-bar')!;
const clueCountEl = document.getElementById('clue-count')!;
const toastContainerEl = document.getElementById('toast-container')!;

const titleOverlay = document.getElementById('title-overlay')!;
const btnStart = document.getElementById('btn-start')!;
const btnJournal = document.getElementById('btn-journal')!;
const btnZoom = document.getElementById('btn-zoom')!;
const btnSound = document.getElementById('btn-sound')!;
const soundIcon = document.getElementById('sound-icon')!;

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

const journalOverlay = document.getElementById('journal-overlay')!;
const journalClose = document.getElementById('journal-close')!;
const journalList = document.getElementById('journal-list')!;

const victoryOverlay = document.getElementById('victory-overlay')!;
const btnKeepExploring = document.getElementById('btn-keep-exploring')!;
const btnReplay = document.getElementById('btn-replay')!;

let dialIndices = [0, 2, 0]; // Start on Crown, Lion, Crown

function showToast(msg: string): void {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastContainerEl.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function renderInventory(items: InventoryItem[]): void {
  inventoryBarEl.innerHTML = '';
  for (const item of items) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot';
    slot.title = item.description;
    slot.innerHTML = `<span class="inv-icon">${item.icon}</span><span>${item.name}</span>`;
    inventoryBarEl.appendChild(slot);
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
  journalOverlay.classList.add('hidden');
  victoryOverlay.classList.add('hidden');
  if (titleOverlay.classList.contains('hidden')) {
    engine.setPaused(false);
  }
}

function openDialogue(node: DialogueNode): void {
  engine.setPaused(true);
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
      sfx.talk();
      choice.action?.();
      if (choice.next) {
        openDialogue(engine.getSecondaryDialogueNode(choice.next));
      } else {
        dialogueOverlay.classList.add('hidden');
        if (victoryOverlay.classList.contains('hidden')) {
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
  onOpenDialogue: openDialogue,
  onOpenCipher: () => {
    engine.setPaused(true);
    cipherFeedback.textContent = '';
    updateCipherDials();
    cipherOverlay.classList.remove('hidden');
  },
  onToast: showToast,
  onVictory: () => {
    dialogueOverlay.classList.add('hidden');
    engine.setPaused(true);
    victoryOverlay.classList.remove('hidden');
  },
  onZoomChange: (full) => {
    btnZoom.classList.toggle('active', full);
  },
});

// Wire HUD buttons & keyboard shortcuts
btnStart.addEventListener('click', () => {
  sfx.unlock();
  sfx.pickup();
  titleOverlay.classList.add('hidden');
  engine.start();
  showToast('Welcome to Warwick Castle, August 1572!');
});

btnZoom.addEventListener('click', () => {
  sfx.unlock();
  engine.toggleFullCutaway();
});

btnJournal.addEventListener('click', () => {
  sfx.unlock();
  const isHidden = journalOverlay.classList.contains('hidden');
  if (isHidden) {
    closeAllModals();
    engine.setPaused(true);
    journalOverlay.classList.remove('hidden');
  } else {
    closeAllModals();
  }
});

btnSound.addEventListener('click', () => {
  sfx.enabled = !sfx.enabled;
  soundIcon.textContent = sfx.enabled ? '🔊' : '🔇';
});

dialogueClose.addEventListener('click', closeAllModals);
cipherClose.addEventListener('click', closeAllModals);
journalClose.addEventListener('click', closeAllModals);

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
  if (!engine.showFullCutaway) {
    engine.toggleFullCutaway();
  }
});

btnReplay.addEventListener('click', () => {
  victoryOverlay.classList.add('hidden');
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
