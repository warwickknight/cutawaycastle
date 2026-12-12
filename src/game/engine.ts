import { sfx } from './audio';
import { InputManager } from './input';
import { renderWorld } from './renderer';
import {
  CIPHER_SOLUTION,
  createInitialFlags,
  getCurrentObjective,
  getNpcDialogue,
  getSecondaryDialogue,
  HISTORY_CARDS,
  ITEMS,
  StoryContext,
} from './story';
import {
  Clue,
  DialogueNode,
  Firework,
  GameFlags,
  HistoryCard,
  Hotspot,
  InteriorId,
  InventoryItem,
  NPC,
  PebbleProjectile,
  PipOutfit,
  PlayerState,
  PushCrate,
  RoomId,
  WildlifeAnimal,
} from './types';
import {
  FORECOURT_HOTSPOTS,
  FORECOURT_NPCS,
  FORECOURT_PLATFORMS,
  getRoomAt,
  getRoomById,
  HOTSPOTS,
  INTERIORS,
  INITIAL_CRATES,
  INITIAL_NPCS,
  INITIAL_WILDLIFE,
  PLATFORMS,
  PRESSURE_PLATES,
  ROOMS,
  SILVER_GROATS,
  SLINGSHOT_TARGETS,
  LEYCESTER_GALLERY_STAIR,
  STAIRCASES,
  STMARYS_CRYPT_STAIR,
  WORLD_HEIGHT,
  WORLD_MIN_X,
  WORLD_WIDTH,
} from './world';
import { Staircase } from './types';

const GRAVITY = 680;
const MOVE_SPEED = 112;
const STAIR_SPEED = 104;
const JUMP_VELOCITY = -255;
const SAVE_KEY = 'warwick_1572_save_v1';

interface SavedGameData {
  playerX: number;
  playerY: number;
  playerFacing: 1 | -1;
  flags: GameFlags;
  inventoryIds: string[];
  clues: Clue[];
  collectedHistoryIds: string[];
  collectedGroatIds?: string[];
  groats?: number;
  discoveredRooms: RoomId[];
  cratePositions: Array<{ id: string; x: number }>;
}

export interface EngineCallbacks {
  onRoomChange: (name: string) => void;
  onObjectiveChange: (text: string) => void;
  onInventoryChange: (items: InventoryItem[]) => void;
  onCluesChange: (clues: Clue[]) => void;
  onHistoryChange: (cards: HistoryCard[]) => void;
  onGroatsChange: (count: number) => void;
  onGearChange: (hasSlingshot: boolean) => void;
  onOpenDialogue: (node: DialogueNode) => void;
  onOpenCipher: () => void;
  onOpenFusePuzzle: () => void;
  onOpenArchery: () => void;
  onOpenShop: () => void;
  onOpenMarket: () => void;
  onOpenDance: () => void;
  onOpenTilting: () => void;
  onOpenJoust: () => void;
  onOpenStage: () => void;
  onOpenFalconTraining: () => void;
  onPonyStateChange: (canRide: boolean, riding: boolean) => void;
  onOpenDawn: () => void;
  onToast: (msg: string) => void;
  onVictory: () => void;
  onZoomChange: (fullCutaway: boolean) => void;
  onInteriorChange?: (inInterior: boolean) => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public input: InputManager;
  private cb: EngineCallbacks;

  public player: PlayerState;
  public npcs: NPC[];
  public wildlife: WildlifeAnimal[];
  public crates: PushCrate[];
  public flags: GameFlags;
  public inventory: InventoryItem[] = [];
  public clues: Clue[] = [];
  public collectedHistoryIds = new Set<string>();
  public collectedGroatIds = new Set<string>();
  public groats = 0;
  public pebbles: PebbleProjectile[] = [];
  public fireworks: Firework[] = [];

  private time = 0;
  private lastTimestamp = 0;
  private rafId = 0;
  private paused = true;
  private currentRoomName = '';
  private lastObjective = '';
  private fireworkTimer = 0;
  private dropThroughTimer = 0;
  private shootCooldown = 0;
  private bookcaseSlide = 0;
  private companionX = -124;
  private companionY = 400;
  private companionFacing: 1 | -1 = 1;
  private companionActive = false;
  private boatX = 1680;
  private boatCrossing: {
    fromX: number;
    toX: number;
    progress: number;
    destPlayerX: number;
    toIsland: boolean;
  } | null = null;

  public showFullCutaway = false;
  public onForecourt = false;
  public ridingPony = false;
  public activeInterior: InteriorId | null = null;
  public discoveredRooms = new Set<RoomId>(['great_hall']);
  private roomFacadeAlpha: Record<RoomId, number> = {
    battlements: 1,
    solar: 1,
    ramparts: 1,
    armoury: 1,
    great_hall: 0,
    barbican: 1,
    undercroft: 1,
    kitchens: 1,
    priest_hole: 1,
    courtyard: 1,
    dungeon: 1,
    bailey: 0,
    mill: 0,
    west_grounds: 0,
    hill_fort: 0,
    farm: 0,
    woods: 0,
    island: 0,
    market: 0,
    guys_cliffe: 0,
    leycester_hospital: 0,
    st_marys: 0,
    kenilworth_fields: 0,
    forecourt: 0,
    kingmaker_vault: 1,
    kenilworth: 0,
  };
  private cameraX = 560;
  private cameraY = 285;
  private zoom = 2.6;
  private mapZoomScale = 1;
  private mapPanX = 0;
  private mapPanY = 0;

  private nearbyTarget: {
    x: number;
    y: number;
    label: string;
    type: 'npc' | 'hotspot';
    id: string;
  } | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not acquire 2D canvas context');
    this.ctx = context;
    this.cb = callbacks;
    this.input = new InputManager();

    this.flags = createInitialFlags();
    this.npcs = this.cloneNpcs();
    this.wildlife = this.cloneWildlife();
    this.crates = this.cloneCrates();
    this.player = this.createInitialPlayer();

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  private cloneNpcs(): NPC[] {
    return INITIAL_NPCS.map((n) => ({ ...n }));
  }

  private cloneWildlife(): WildlifeAnimal[] {
    return INITIAL_WILDLIFE.map((w) => ({ ...w }));
  }

  private cloneCrates(): PushCrate[] {
    return INITIAL_CRATES.map((c) => ({ ...c }));
  }

  private createInitialPlayer(): PlayerState {
    // Spawn Pip right in the Great Hall!
    return {
      x: 560,
      y: 300,
      w: 10,
      h: 20,
      vx: 0,
      vy: 0,
      facing: -1,
      onGround: false,
      onStairs: false,
      crouching: false,
      activeStairId: null,
      stairProgress: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      animTime: 0,
      stepTimer: 0,
    };
  }

  public start(): void {
    this.paused = false;
    this.syncHud();
    if (!this.rafId) {
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public reset(): void {
    this.clearSave();
    this.flags = createInitialFlags();
    this.npcs = this.cloneNpcs();
    this.wildlife = this.cloneWildlife();
    this.crates = this.cloneCrates();
    this.player = this.createInitialPlayer();
    this.bookcaseSlide = 0;
    this.boatX = 1680;
    this.boatCrossing = null;
    this.inventory = [];
    this.clues = [];
    this.collectedHistoryIds = new Set<string>();
    this.collectedGroatIds = new Set<string>();
    this.groats = 0;
    this.pebbles = [];
    this.fireworks = [];
    this.showFullCutaway = false;
    this.onForecourt = false;
    this.ridingPony = false;
    this.activeInterior = null;
    this.discoveredRooms = new Set<RoomId>(['great_hall']);
    this.roomFacadeAlpha = {
      battlements: 1,
      solar: 1,
      ramparts: 1,
      armoury: 1,
      great_hall: 0,
      barbican: 1,
      undercroft: 1,
      kitchens: 1,
      priest_hole: 1,
      courtyard: 1,
      dungeon: 1,
      bailey: 0,
      mill: 0,
      west_grounds: 0,
      hill_fort: 0,
      farm: 0,
      woods: 0,
      island: 0,
      market: 0,
      guys_cliffe: 0,
      leycester_hospital: 0,
      st_marys: 0,
      kenilworth_fields: 0,
      forecourt: 0,
      kingmaker_vault: 1,
      kenilworth: 0,
    };
    this.cb.onZoomChange(false);
    this.currentRoomName = '';
    this.lastObjective = '';
    this.syncHud();
  }

  public hasSave(): boolean {
    try {
      return Boolean(localStorage.getItem(SAVE_KEY));
    } catch {
      return false;
    }
  }

  public clearSave(): void {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  public saveGame(): void {
    try {
      const data: SavedGameData = {
        playerX: this.player.x,
        playerY: this.player.y,
        playerFacing: this.player.facing,
        flags: { ...this.flags },
        inventoryIds: this.inventory.map((i) => i.id),
        clues: this.clues,
        collectedHistoryIds: Array.from(this.collectedHistoryIds),
        collectedGroatIds: Array.from(this.collectedGroatIds),
        groats: this.groats,
        discoveredRooms: Array.from(this.discoveredRooms),
        cratePositions: this.crates.map((c) => ({ id: c.id, x: c.x })),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }

  public loadGame(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw) as Partial<SavedGameData>;
      this.flags = { ...createInitialFlags(), ...(data.flags ?? {}) };
      if (this.flags.mysterySolved) {
        this.flags.act1Complete = true;
      }
      if (this.flags.ballFinaleComplete && !this.flags.isBallNight) {
        this.flags.isDay3 = true;
      }
      this.player.x = typeof data.playerX === 'number' ? data.playerX : 560;
      this.player.y = typeof data.playerY === 'number' ? data.playerY : 300;
      // Rescue Pip if an earlier save got stuck past the castle walls / river or fell off the map!
      const minValidX = this.flags.isMorning ? WORLD_MIN_X + 12 : 92;
      const maxValidX = this.flags.isMorning ? WORLD_WIDTH - 24 - this.player.w : 1086 - this.player.w;
      const inDungeon =
        this.player.x >= 90 &&
        this.player.x <= (this.flags.openedVaultWall ? 744 : 406) &&
        this.player.y >= 450 &&
        this.player.y <= 548;
      if (
        this.player.x > maxValidX ||
        this.player.x < minValidX ||
        this.player.y < 60 ||
        (this.player.y > 432 && !inDungeon)
      ) {
        this.player.x = 560;
        this.player.y = 298;
      }
      this.boatX = this.player.x >= 1790 ? 1798 : 1680;
      this.boatCrossing = null;
      this.player.facing = data.playerFacing === 1 ? 1 : -1;
      this.player.onStairs = false;
      this.player.activeStairId = null;

      this.inventory = (data.inventoryIds ?? [])
        .map((id) => ITEMS[id])
        .filter((item): item is InventoryItem => Boolean(item));
      this.clues = Array.isArray(data.clues) ? data.clues : [];
      this.collectedHistoryIds = new Set(data.collectedHistoryIds ?? []);
      this.collectedGroatIds = new Set(data.collectedGroatIds ?? []);
      this.groats = typeof data.groats === 'number' ? data.groats : 0;
      this.pebbles = [];
      this.discoveredRooms = new Set(data.discoveredRooms ?? ['great_hall']);
      if (this.flags.isMorning) {
        this.discoveredRooms.add('bailey');
        this.discoveredRooms.add('mill');
        this.discoveredRooms.add('west_grounds');
        this.discoveredRooms.add('hill_fort');
        this.discoveredRooms.add('farm');
        this.discoveredRooms.add('woods');
        this.discoveredRooms.add('island');
        this.discoveredRooms.add('market');
        this.discoveredRooms.add('guys_cliffe');
        this.discoveredRooms.add('leycester_hospital');
        this.discoveredRooms.add('st_marys');
        this.discoveredRooms.add('kenilworth_fields');
        this.discoveredRooms.add('kenilworth');
      }
      this.bookcaseSlide = this.flags.bookcaseOpened ? 1 : 0;

      if (Array.isArray(data.cratePositions)) {
        for (const cp of data.cratePositions) {
          const crate = this.crates.find((c) => c.id === cp.id);
          if (crate && typeof cp.x === 'number') {
            crate.x = Math.max(crate.minX, Math.min(crate.maxX - crate.w, cp.x));
          }
        }
      }

      const curRoom = getRoomAt(
        this.player.x + this.player.w / 2,
        this.player.y + this.player.h / 2
      );
      for (const r of ROOMS) {
        this.roomFacadeAlpha[r.id] = r.id === curRoom.id ? 0 : 1;
      }
      this.currentRoomName = '';
      this.lastObjective = '';
      this.syncHud();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Direct tap-to-interact on canvas: converts screen coordinates to world coordinates
   * and interacts with a nearby NPC or hotspot if tapped!
   */
  public handleCanvasTap(clientX: number, clientY: number): void {
    if (this.paused) return;
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;

    const worldX = (sx - rect.width / 2) / this.zoom + this.cameraX;
    const worldY = (sy - rect.height / 2) / this.zoom + this.cameraY;

    // Fast Travel when tapping a discovered room on the Full Cutaway Map!
    if (this.showFullCutaway) {
      const tappedRoom = getRoomAt(worldX, worldY);
      const b = tappedRoom.bounds;
      if (worldX >= b.x && worldX <= b.x + b.w && worldY >= b.y && worldY <= b.y + b.h) {
        this.fastTravelToRoom(tappedRoom.id);
      }
      return;
    }

    const px = this.player.x + this.player.w / 2;
    const py = this.player.y + this.player.h / 2;

    if (this.activeInterior) {
      const def = INTERIORS[this.activeInterior];
      for (const h of def.hotspots) {
        if (h.removedWhenFlag && this.flags[h.removedWhenFlag as keyof GameFlags]) continue;
        const hx = h.x + h.w / 2;
        const hy = h.y + h.h / 2;
        const tapDist = Math.hypot(worldX - hx, worldY - hy);
        const playerDist = Math.hypot(px - hx, py - hy);
        if (tapDist <= 24 && playerDist <= 56) {
          this.interactWith({ x: hx, y: h.y + h.h, label: h.label, type: 'hotspot', id: h.id });
          return;
        }
      }
      if (this.activeInterior === 'kenilworth_hall' && this.flags.kenilworthComplete) {
        const tapDist = Math.hypot(worldX - 204, worldY - 428);
        const playerDist = Math.hypot(px - 204, py - 430);
        if (tapDist <= 24 && playerDist <= 56) {
          this.interactWith({ x: 204, y: 440, label: 'Queen Elizabeth I', type: 'npc', id: 'queen' });
        }
      }
      if (this.activeInterior === 'st_marys_chapel') {
        const tapDist = Math.hypot(worldX - 96, worldY - 428);
        const playerDist = Math.hypot(px - 96, py - 430);
        if (tapDist <= 24 && playerDist <= 56) {
          this.interactWith({ x: 96, y: 440, label: 'Dean Thomas', type: 'npc', id: 'dean' });
        }
      }
      if (this.activeInterior === 'leycester_courtyard') {
        const tapDist = Math.hypot(worldX - 128, worldY - 428);
        const playerDist = Math.hypot(px - 128, py - 430);
        if (tapDist <= 24 && playerDist <= 56) {
          this.interactWith({ x: 128, y: 440, label: 'Master Brother Hugh', type: 'npc', id: 'brethren' });
        }
      }
      return;
    }

    if (this.onForecourt) {
      for (const npc of FORECOURT_NPCS) {
        if (npc.id === 'pony' && this.ridingPony) continue;
        const tapDist = Math.hypot(worldX - npc.x, worldY - (npc.y - 12));
        const playerDist = Math.hypot(px - npc.x, py - (npc.y - 10));
        if (tapDist <= 24 && playerDist <= 56) {
          this.interactWith({ x: npc.x, y: npc.y, label: npc.name, type: 'npc', id: npc.id });
          return;
        }
      }
      for (const h of FORECOURT_HOTSPOTS) {
        if (h.removedWhenFlag && this.flags[h.removedWhenFlag as keyof GameFlags]) continue;
        const hx = h.x + h.w / 2;
        const hy = h.y + h.h / 2;
        const tapDist = Math.hypot(worldX - hx, worldY - hy);
        const playerDist = Math.hypot(px - hx, py - hy);
        if (tapDist <= 24 && playerDist <= 56) {
          this.interactWith({ x: hx, y: h.y + h.h, label: h.label, type: 'hotspot', id: h.id });
          return;
        }
      }
      return;
    }

    // Check tapped NPCs within generous reach
    for (const npc of this.npcs) {
      if (npc.id === 'spy' && this.flags.confrontedSpy) continue;
      if (npc.id === 'tom' && this.flags.freedTom && this.flags.gotFlintFuse) continue;
      if (npc.id === 'queen' && !this.flags.day2Complete) continue;
      if (npc.id === 'archer' && !this.flags.isMorning) continue;
      if (npc.id === 'falconer' && !this.flags.isMorning) continue;
      if (npc.id === 'pedlar' && !this.flags.isMorning) continue;
      if (npc.id === 'owen' && !this.flags.isMorning) continue;
      if (npc.id === 'farmer' && !this.flags.isMorning) continue;
      if (npc.id === 'knight' && !this.flags.isDay3) continue;
      if (npc.id === 'hermit' && !this.flags.isMorning) continue;
      if (npc.id === 'brethren' && !this.flags.isMorning) continue;
      if (npc.id === 'dean' && !this.flags.isMorning) continue;
      if ((npc.id === 'kenilworth_guard' || npc.id === 'leicester') && !this.flags.isMorning) continue;
      if ((npc.id === 'baker' || npc.id === 'tailor' || npc.id === 'butcher') && !this.flags.isMorning) continue;
      if (
        (npc.id === 'minstrel' || npc.id === 'mask_red' || npc.id === 'mask_green' || npc.id === 'mask_violet') &&
        !this.flags.isBallNight
      ) {
        continue;
      }
      if (npc.id === 'mask_violet' && this.flags.unmaskedSaboteur) continue;
      if (
        npc.id === 'falcon' &&
        (!this.flags.isMorning ||
          this.flags.trainedFalcon ||
          (this.flags.rescuedFalcon && !this.flags.returnedFalcon))
      ) {
        continue;
      }
      const nx =
        npc.id === 'falcon' && this.flags.returnedFalcon
          ? -124
          : npc.id === 'queen' && this.flags.kenilworthComplete
            ? 4496
            : npc.id === 'queen' && this.flags.isBallNight
              ? 644
              : npc.x;
      const ny =
        npc.id === 'falcon' && this.flags.returnedFalcon
          ? 416
          : npc.id === 'queen' && this.flags.kenilworthComplete
            ? 440
            : npc.id === 'queen' && this.flags.isBallNight
              ? 320
              : npc.y;
      const tapDist = Math.hypot(worldX - nx, worldY - (ny - 12));
      const playerDist = Math.hypot(px - nx, py - (ny - 10));
      if (tapDist <= 24 && playerDist <= 56) {
        this.interactWith({ x: nx, y: ny, label: npc.name, type: 'npc', id: npc.id });
        return;
      }
    }

    // Check tapped hotspots within generous reach
    for (const h of HOTSPOTS) {
      if (h.removedWhenFlag && this.flags[h.removedWhenFlag as keyof GameFlags]) continue;
      if (h.hiddenUntilFlag && !this.flags[h.hiddenUntilFlag as keyof GameFlags]) continue;
      const hx = h.x + h.w / 2;
      const hy = h.y + h.h / 2;
      const tapDist = Math.hypot(worldX - hx, worldY - hy);
      const playerDist = Math.hypot(px - hx, py - hy);
      if (tapDist <= 24 && playerDist <= 56) {
        this.interactWith({ x: hx, y: h.y + h.h, label: h.label, type: 'hotspot', id: h.id });
        return;
      }
    }
  }

  public toggleFullCutaway(): void {
    if (this.activeInterior) return;
    this.showFullCutaway = !this.showFullCutaway;
    this.mapZoomScale = 1;
    const totalW = WORLD_WIDTH - WORLD_MIN_X;
    const worldCenterX = WORLD_MIN_X + totalW / 2;
    this.mapPanX = this.showFullCutaway ? this.player.x + this.player.w / 2 - worldCenterX : 0;
    this.mapPanY = 0;
    this.cb.onZoomChange(this.showFullCutaway);
  }

  public panMap(dxScreen: number, dyScreen: number): void {
    if (!this.showFullCutaway) return;
    this.mapPanX -= dxScreen / this.zoom;
    this.mapPanY -= dyScreen / this.zoom;
    const maxPanX = (WORLD_WIDTH - WORLD_MIN_X) * 0.48;
    const maxPanY = WORLD_HEIGHT * 0.42;
    this.mapPanX = Math.max(-maxPanX, Math.min(maxPanX, this.mapPanX));
    this.mapPanY = Math.max(-maxPanY, Math.min(maxPanY, this.mapPanY));
  }

  public zoomMap(factor: number): void {
    if (!this.showFullCutaway) return;
    this.mapZoomScale = Math.max(0.85, Math.min(3.5, this.mapZoomScale * factor));
  }

  private handleResize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private loop = (timestamp: number): void => {
    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;
    this.time += dt;

    if (!this.paused) {
      this.update(dt);
    }
    this.updateCamera(dt);
    this.updateFireworks(dt);
    this.render();
    this.input.endFrame();

    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    this.updateNpcs(dt);
    if (this.boatCrossing) {
      this.boatCrossing.progress = Math.min(1, this.boatCrossing.progress + dt * 0.72);
      const t = this.boatCrossing.progress;
      const ease = t * t * (3 - 2 * t);
      this.boatX = this.boatCrossing.fromX + (this.boatCrossing.toX - this.boatCrossing.fromX) * ease;
      this.player.x = this.boatX + 20;
      this.player.y = 428;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.onGround = true;
      this.player.facing = this.boatCrossing.toIsland ? 1 : -1;
      this.nearbyTarget = null;
      if (t >= 1) {
        const toIsland = this.boatCrossing.toIsland;
        this.player.x = this.boatCrossing.destPlayerX;
        this.player.y = 420;
        this.boatCrossing = null;
        sfx.pickup();
        this.cb.onToast(
          toIsland ? 'Arrived at Avon Willow Island! ⛵🌿' : 'Docked back at the Avon Mill Wharf! ⛵'
        );
        this.saveGame();
      }
    } else {
      this.updatePlayer(dt);
      this.updateWildlife(dt);
      this.updatePressurePlates();
      this.checkHistoryScrollPickups();
      this.checkGroatPickups();
      this.updatePebbles(dt);
      this.updateFalconCompanion(dt);
    }
    if (this.flags.bookcaseOpened && this.bookcaseSlide < 1) {
      this.bookcaseSlide = Math.min(1, this.bookcaseSlide + dt * 2.2);
    }
    if (!this.boatCrossing) {
      this.findNearbyTarget();
      if (this.input.justPressed('interact') && this.nearbyTarget) {
        this.interactWith(this.nearbyTarget);
      }
    }

    const room = this.activeInterior
      ? { id: 'great_hall' as RoomId, name: INTERIORS[this.activeInterior].name }
      : this.onForecourt
        ? { id: 'forecourt' as RoomId, name: 'Castle Forecourt · Stables & Jousting' }
        : getRoomAt(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2);
    if (!this.activeInterior && !this.discoveredRooms.has(room.id)) {
      this.discoveredRooms.add(room.id);
    }
    if (room.name !== this.currentRoomName) {
      this.currentRoomName = room.name;
      this.cb.onRoomChange(room.name);
      if (this.activeInterior) {
        sfx.setMood(INTERIORS[this.activeInterior].mood);
      } else {
        this.updateMusicMood(room.id);
      }
      this.saveGame();
    }
    const pxCenter = this.player.x + this.player.w / 2;
    const isOutdoorNow =
      !this.activeInterior &&
      (this.onForecourt ||
        pxCenter < 80 ||
        pxCenter > 1100 ||
        room.id === 'bailey' ||
        room.id === 'mill' ||
        room.id === 'west_grounds' ||
        room.id === 'hill_fort' ||
        room.id === 'farm' ||
        room.id === 'woods' ||
        room.id === 'island' ||
        room.id === 'market' ||
        room.id === 'guys_cliffe' ||
        room.id === 'leycester_hospital' ||
        room.id === 'st_marys' ||
        room.id === 'kenilworth_fields' ||
        room.id === 'kenilworth');
    if (!isOutdoorNow && this.ridingPony) {
      this.ridingPony = false;
    }
    this.cb.onPonyStateChange(Boolean(this.flags.hasPony && isOutdoorNow), this.ridingPony);

    // Determine which room(s) should be peeled open right now:
    // - In Full Cutaway Map mode, show all discovered rooms.
    // - During normal play, peel open ONLY Pip's current room (and both connected
    //   floors while Pip is walking on a staircase), smoothly re-covering all others!
    const openRooms = new Set<RoomId>();
    if (this.showFullCutaway) {
      this.discoveredRooms.forEach((id) => openRooms.add(id));
    } else {
      openRooms.add(room.id);
      if (this.player.onStairs && this.player.activeStairId) {
        const stair = STAIRCASES.find((s) => s.id === this.player.activeStairId);
        if (stair) {
          openRooms.add(getRoomAt(stair.bottomX, stair.bottomY - 12).id);
          openRooms.add(getRoomAt(stair.topX, stair.topY - 12).id);
        }
      }
    }

    for (const r of ROOMS) {
      const target = openRooms.has(r.id) ? 0 : 1;
      const cur = this.roomFacadeAlpha[r.id];
      this.roomFacadeAlpha[r.id] = cur + (target - cur) * Math.min(1, dt * 4.5);
      if (Math.abs(this.roomFacadeAlpha[r.id] - target) < 0.01) {
        this.roomFacadeAlpha[r.id] = target;
      }
    }

    const obj = getCurrentObjective(this.flags);
    if (obj !== this.lastObjective) {
      this.lastObjective = obj;
      this.cb.onObjectiveChange(obj);
    }
  }

  private updateNpcs(dt: number): void {
    for (const npc of this.npcs) {
      if (npc.patrolMinX !== undefined && npc.patrolMaxX !== undefined && npc.patrolSpeed) {
        npc.x += npc.facing * npc.patrolSpeed * dt;
        if (npc.x <= npc.patrolMinX) {
          npc.x = npc.patrolMinX;
          npc.facing = 1;
        } else if (npc.x >= npc.patrolMaxX) {
          npc.x = npc.patrolMaxX;
          npc.facing = -1;
        }
      }
    }
  }

  private isPlatformSolid(solidFlag?: string): boolean {
    if (!solidFlag) return true;
    return !this.flags[solidFlag as keyof GameFlags];
  }

  private getActiveStaircases(): Staircase[] {
    if (this.activeInterior === 'st_marys_chapel') return [STMARYS_CRYPT_STAIR];
    if (this.activeInterior === 'leycester_courtyard') return [LEYCESTER_GALLERY_STAIR];
    if (this.activeInterior || this.onForecourt) return [];
    return STAIRCASES;
  }

  private findStaircaseToEnter(wantUp: boolean, wantDown: boolean): { stair: Staircase; progress: number } | null {
    const px = this.player.x + this.player.w / 2;
    const py = this.player.y + this.player.h;

    for (const s of this.getActiveStaircases()) {
      // Bottom entry (press Up to ascend)
      if (wantUp && Math.abs(px - s.bottomX) <= 22 && Math.abs(py - s.bottomY) <= 12) {
        return { stair: s, progress: 0.02 };
      }
      // Top entry (press Down to descend)
      if (wantDown && Math.abs(px - s.topX) <= 24 && Math.abs(py - s.topY) <= 12) {
        return { stair: s, progress: 0.98 };
      }
      // Mid-air catch if overlapping the diagonal line
      if ((wantUp || wantDown) && !this.player.onGround) {
        const dx = s.topX - s.bottomX;
        const dy = s.topY - s.bottomY;
        const lenSq = dx * dx + dy * dy;
        const t = Math.max(0, Math.min(1, ((px - s.bottomX) * dx + (py - s.bottomY) * dy) / lenSq));
        const projX = s.bottomX + dx * t;
        const projY = s.bottomY + dy * t;
        if (Math.hypot(px - projX, py - projY) <= 14) {
          return { stair: s, progress: t };
        }
      }
    }
    return null;
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    const left = this.input.isDown('left');
    const right = this.input.isDown('right');
    const up = this.input.isDown('up');
    const down = this.input.isDown('down');
    const jumpPressed = this.input.justPressed('jump');

    if (this.dropThroughTimer > 0) {
      this.dropThroughTimer -= dt;
    }

    // Enter staircase first if Up or Down is pressed at a stair entry (Castle or St Mary's Crypt!)
    if (!p.onStairs && (up || down) && this.getActiveStaircases().length > 0) {
      const entry = this.findStaircaseToEnter(up, down);
      if (entry) {
        p.onStairs = true;
        p.crouching = false;
        p.activeStairId = entry.stair.id;
        p.stairProgress = entry.progress;
        p.vx = 0;
        p.vy = 0;
        p.onGround = true;
      }
    }

    // Jump button ONLY (no accidental jump from joystick up!)
    if (jumpPressed) {
      if (down && p.onGround && !p.onStairs) {
        // Drop through one-way platforms
        this.dropThroughTimer = 0.22;
        p.y += 2;
        p.onGround = false;
        p.crouching = false;
      } else {
        p.jumpBufferTimer = 0.12;
      }
    } else if (p.jumpBufferTimer > 0) {
      p.jumpBufferTimer -= dt;
    }

    if (p.onStairs) {
      const stair = this.getActiveStaircases().find((s) => s.id === p.activeStairId);
      if (!stair) {
        p.onStairs = false;
        p.activeStairId = null;
      } else {
        const dx = stair.topX - stair.bottomX;
        const dy = stair.topY - stair.bottomY;
        const totalLen = Math.hypot(dx, dy);
        const dirX = Math.sign(dx) as 1 | -1;

        let moveDir = 0;
        if (up) moveDir = 1;
        else if (down) moveDir = -1;
        else if (right) moveDir = dirX > 0 ? 1 : -1;
        else if (left) moveDir = dirX < 0 ? 1 : -1;

        if (p.jumpBufferTimer > 0) {
          p.onStairs = false;
          p.activeStairId = null;
          p.vy = JUMP_VELOCITY * 0.92;
          p.onGround = false;
          p.jumpBufferTimer = 0;
          sfx.jump();
        } else {
          if (moveDir !== 0) {
            p.stairProgress += (moveDir * STAIR_SPEED * dt) / totalLen;
            p.facing = (moveDir > 0 ? dirX : -dirX) as 1 | -1;
            p.vx = moveDir * dirX * STAIR_SPEED * 0.7;
            p.animTime += dt * 1.15;

            p.stepTimer -= dt;
            if (p.stepTimer <= 0) {
              sfx.step();
              p.stepTimer = 0.2;
            }
          } else {
            p.vx = 0;
          }

          if (p.stairProgress >= 1) {
            p.stairProgress = 1;
            p.x = stair.topX - p.w / 2;
            p.y = stair.topY - p.h;
            p.onStairs = false;
            p.activeStairId = null;
            p.onGround = true;
            p.vy = 0;
          } else if (p.stairProgress <= 0) {
            p.stairProgress = 0;
            p.x = stair.bottomX - p.w / 2;
            p.y = stair.bottomY - p.h;
            p.onStairs = false;
            p.activeStairId = null;
            p.onGround = true;
            p.vy = 0;
          } else {
            p.x = stair.bottomX + dx * p.stairProgress - p.w / 2;
            p.y = stair.bottomY + dy * p.stairProgress - p.h;
            p.onGround = true;
            p.vy = 0;
          }
          return;
        }
      }
    }

    // Crouch when holding Down on the ground (away from stairs)
    p.crouching = p.onGround && down && !p.onStairs;

    // Horizontal movement (stealthier speed while crouching; swift gallop while riding Bramble!)
    const baseSpeed =
      (this.flags.hasClimbingBoots ? MOVE_SPEED * 1.16 : MOVE_SPEED) *
      (this.ridingPony ? 1.55 : 1);
    const speed = p.crouching && !this.ridingPony ? baseSpeed * 0.52 : baseSpeed;
    let targetVx = 0;
    if (left) {
      targetVx = -speed;
      p.facing = -1;
    } else if (right) {
      targetVx = speed;
      p.facing = 1;
    }
    p.vx += (targetVx - p.vx) * Math.min(1, dt * 18);
    if (Math.abs(p.vx) < 2) p.vx = 0;

    // Coyote time
    if (p.onGround) {
      p.coyoteTimer = 0.12;
    } else if (p.coyoteTimer > 0) {
      p.coyoteTimer -= dt;
    }

    // Execute buffered jump
    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = this.flags.hasClimbingBoots ? JUMP_VELOCITY * 1.14 : JUMP_VELOCITY;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      sfx.jump();
    }

    // Gravity
    p.vy = Math.min(p.vy + GRAVITY * dt, 380);

    // Move & collide X (Interior vs Forecourt vs Castle/Grounds)
    const prevX = p.x;
    p.x += p.vx * dt;
    const activePlatforms = this.activeInterior
      ? INTERIORS[this.activeInterior].platforms
      : this.onForecourt
        ? FORECOURT_PLATFORMS
        : PLATFORMS;
    for (const plat of activePlatforms) {
      if (plat.oneWay || !this.isPlatformSolid(plat.solidFlag)) continue;
      if (this.aabbOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
        // Only resolve horizontally if Pip crossed the side edge (prevents floor/ceiling slabs from ever teleporting Pip!)
        if (p.vx > 0 && prevX + p.w <= plat.x + 2) {
          p.x = plat.x - p.w;
          p.vx = 0;
        } else if (p.vx < 0 && prevX >= plat.x + plat.w - 2) {
          p.x = plat.x + plat.w;
          p.vx = 0;
        }
      }
    }

    // Interior X bounds (respects wide interiors like 920px St Mary's & Beauchamp Chapel!)
    if (this.activeInterior) {
      const interiorW = INTERIORS[this.activeInterior].width ?? 380;
      if (p.x < 18) p.x = 18;
      if (p.x > interiorW - 18 - p.w) p.x = interiorW - 18 - p.w;
    } else if (this.onForecourt) {
      if (p.x < -8) {
        this.onForecourt = false;
        this.cb.onToast('Passed through the Main Gatehouse to West Rose Gardens! 🌹');
        this.saveGame();
      } else if (p.x > 1104) {
        this.onForecourt = false;
        p.x = 1106;
        this.cb.onToast('Passed through the East Gate to Outer Bailey! 🏰');
        this.saveGame();
      }
    } else if (prevX >= 1790) {
      // On Avon Willow Island, Stone Bridge & Warwick Market Square
      if (p.x < 1800) {
        p.x = 1800;
        p.vx = 0;
      } else if (p.x > WORLD_WIDTH - 24 - p.w) {
        p.x = WORLD_WIDTH - 24 - p.w;
        p.vx = 0;
      }
    } else {
      // On Mainland (Castle, West Rose Gardens, Hill Fort, Farm, Forest of Arden, Guy's Cliffe, Bailey & Avon Mill Wharf)
      // When approaching Warwick Castle from West Rose Gardens or Outer Bailey on Day 2+,
      // walk seamlessly through the Grand Gatehouse (left) or East Gate (right) into the Castle Courtyard!
      if (this.flags.isMorning && prevX <= 0 && p.x > -4 && p.vx > 0) {
        this.onForecourt = true;
        this.cb.onToast('Entered Warwick Castle Courtyard via the Grand Gatehouse! 🏰');
        this.saveGame();
      } else if (this.flags.isMorning && prevX >= 1100 && p.x < 1102 && p.vx < 0) {
        this.onForecourt = true;
        p.x = 1096;
        this.cb.onToast('Entered Warwick Castle Courtyard via the East Gate! 🏰');
        this.saveGame();
      } else {
        const minWorldX = this.flags.isMorning ? -2036 : 92;
        const maxWorldX = this.flags.isMorning ? 1740 - p.w : 1088 - p.w;
        if (p.x < minWorldX) {
          p.x = minWorldX;
          p.vx = 0;
        } else if (p.x > maxWorldX) {
          p.x = maxWorldX;
          p.vx = 0;
        }
      }
    }

    if (!this.onForecourt && !this.activeInterior) {
      for (const crate of this.crates) {
        // Once a crate's pressure plate is locked in place, let Pip walk right past it!
        const isLocked = PRESSURE_PLATES.some(
          (pl) => pl.roomId === crate.roomId && Boolean(this.flags[pl.flag])
        );
        if (isLocked) continue;

        if (this.aabbOverlap(p.x, p.y, p.w, p.h, crate.x, crate.y, crate.w, crate.h)) {
          if (p.y + p.h > crate.y + 6) {
            const pushSpeed = 62;
            if (p.vx > 0) {
              crate.x = Math.min(crate.maxX - crate.w, crate.x + pushSpeed * dt);
              p.x = crate.x - p.w;
            } else if (p.vx < 0) {
              crate.x = Math.max(crate.minX, crate.x - pushSpeed * dt);
              p.x = crate.x + crate.w;
            }
          }
        }
      }
    }

    // Move & collide Y
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;

    if (!this.onForecourt && !this.activeInterior) {
      for (const crate of this.crates) {
        if (
          p.vy >= 0 &&
          prevBottom <= crate.y + 6 &&
          p.y + p.h >= crate.y &&
          p.x + p.w > crate.x + 1 &&
          p.x < crate.x + crate.w - 1
        ) {
          p.y = crate.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }
    }

    // Re-evaluate activePlatforms in case Pip just crossed into/out of the Forecourt on X-move!
    const yPlatforms = this.activeInterior
      ? INTERIORS[this.activeInterior].platforms
      : this.onForecourt
        ? FORECOURT_PLATFORMS
        : PLATFORMS;
    for (const plat of yPlatforms) {
      if (!this.isPlatformSolid(plat.solidFlag)) continue;

      if (plat.oneWay) {
        if (
          this.dropThroughTimer <= 0 &&
          p.vy >= 0 &&
          prevBottom <= plat.y + 5 &&
          p.y + p.h >= plat.y &&
          p.x + p.w > plat.x + 1 &&
          p.x < plat.x + plat.w - 1
        ) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
        continue;
      }

      if (this.aabbOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
        if (p.vy > 0) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
        } else if (p.vy < 0) {
          p.y = plat.y + plat.h;
          p.vy = 0;
        }
      }
    }

    // Safety clamp on Forecourt so Pip can never fall below the lawn
    if (this.onForecourt && p.y + p.h > 442) {
      p.y = 440 - p.h;
      p.vy = 0;
      p.onGround = true;
    }

    // Animation & footstep audio
    p.animTime += dt;
    if (p.onGround && Math.abs(p.vx) > 20) {
      p.stepTimer -= dt;
      if (p.stepTimer <= 0) {
        sfx.step();
        p.stepTimer = 0.25;
      }
    }
  }

  private checkHistoryScrollPickups(): void {
    const p = this.player;
    for (const card of HISTORY_CARDS) {
      if (this.collectedHistoryIds.has(card.id)) continue;
      if ((card.roomId === 'forecourt') !== this.onForecourt) continue;
      if (this.aabbOverlap(p.x - 2, p.y - 2, p.w + 4, p.h + 4, card.x, card.y, 12, 12)) {
        this.collectedHistoryIds.add(card.id);
        sfx.pickup();
        this.cb.onToast(`🏛️ History Card (${this.collectedHistoryIds.size}/${HISTORY_CARDS.length}): ${card.title}`);
        this.cb.onHistoryChange(HISTORY_CARDS.filter((c) => this.collectedHistoryIds.has(c.id)));
        this.saveGame();
      }
    }
  }

  private updateWildlife(dt: number): void {
    if (!this.flags.isMorning) return;
    for (const a of this.wildlife) {
      if (a.respawnTimer > 0) {
        a.respawnTimer = Math.max(0, a.respawnTimer - dt);
        continue;
      }
      if (a.stunTimer > 0) {
        a.stunTimer = Math.max(0, a.stunTimer - dt);
        continue;
      }
      a.x += a.facing * a.speed * dt;
      if (a.x <= a.minX) {
        a.x = a.minX;
        a.facing = 1;
      } else if (a.x >= a.maxX) {
        a.x = a.maxX;
        a.facing = -1;
      }
    }
  }

  private checkGroatPickups(): void {
    const p = this.player;
    for (const g of SILVER_GROATS) {
      if (this.collectedGroatIds.has(g.id)) continue;
      if ((g.roomId === 'forecourt') !== this.onForecourt) continue;
      if (this.aabbOverlap(p.x - 2, p.y - 2, p.w + 4, p.h + 4, g.x, g.y, 10, 10)) {
        this.collectedGroatIds.add(g.id);
        this.groats += 1;
        sfx.pickup();
        this.cb.onGroatsChange(this.groats);
        this.cb.onToast(`Found a Tudor Silver Groat! (🪙 ${this.groats})`);
        this.saveGame();
      }
    }
  }

  private updatePebbles(dt: number): void {
    if (this.shootCooldown > 0) {
      this.shootCooldown -= dt;
    }

    if (this.flags.hasSlingshot && this.input.justPressed('shoot') && this.shootCooldown <= 0) {
      this.shootCooldown = 0.34;
      const p = this.player;
      const aimHigh = this.input.isDown('up');
      this.pebbles.push({
        x: p.x + p.w / 2 + p.facing * 6,
        y: p.y + 6,
        vx: p.facing * (aimHigh ? 195 : 265),
        vy: aimHigh ? -210 : -118,
        life: 1.6,
      });
      sfx.jump();
    }

    for (const peb of this.pebbles) {
      peb.x += peb.vx * dt;
      peb.vy += 290 * dt;
      peb.y += peb.vy * dt;
      peb.life -= dt;

      // Hit Guy's Tower Watch Bell from afar!
      if (this.aabbOverlap(peb.x - 3, peb.y - 3, 6, 6, 286, 118, 28, 28)) {
        peb.life = 0;
        this.flags.rangBell = true;
        sfx.bell();
        this.cb.onToast('BONG! Bullseye on the Warwick Watch Bell! 🔔🎯');
        continue;
      }

      // Hit high Slingshot Targets!
      for (const target of SLINGSHOT_TARGETS) {
        if (this.flags[target.flag]) continue;
        if (this.aabbOverlap(peb.x - 4, peb.y - 4, 8, 8, target.x - 3, target.y - 3, target.w + 6, target.h + 6)) {
          peb.life = 0;
          (this.flags[target.flag] as boolean) = true;
          sfx.secret();
          if (target.id === 'target_west' || target.id === 'target_bailey' || target.id === 'target_hill') {
            this.groats += 3;
            this.cb.onGroatsChange(this.groats);
          }
          this.cb.onToast(target.rewardText);
          this.saveGame();
          break;
        }
      }

      // Hit Farm livestock or Forest of Arden wildlife!
      if (peb.life > 0 && this.flags.isMorning) {
        for (const a of this.wildlife) {
          if (a.respawnTimer > 0) continue;
          if (this.aabbOverlap(peb.x - 4, peb.y - 4, 8, 8, a.x - 10, a.y - 16, 20, 16)) {
            peb.life = 0;
            if (a.catchable) {
              a.stunTimer = this.flags.hasSweetSeeds ? 6.5 : 4.0;
              sfx.talk();
              if (this.flags.trainedFalcon) {
                this.cb.onToast(`Flushed the ${a.name}! Aurora is swooping in! 🦅`);
              } else {
                this.cb.onToast(`Flushed the ${a.name}! Train Aurora with Falconer Aldous to swoop & catch it! 🦅`);
              }
            } else {
              sfx.error();
              if (a.kind === 'deer') {
                this.cb.onToast("The Royal Red Deer belongs to Queen Elizabeth I's chase — admire it from afar!");
              } else if (a.kind === 'boar') {
                this.cb.onToast('Too fierce for a pebble! Only Squirrels & Rabbits can be caught with Slingshot + Falcon!');
              } else {
                this.cb.onToast(`Don't startle Farmer Wat's ${a.name}!`);
              }
            }
            break;
          }
        }
      }
    }

    this.pebbles = this.pebbles.filter((peb) => peb.life > 0 && peb.y < WORLD_HEIGHT);
  }

  public buyOrTradeItem(offerId: 'satchel' | 'slingshot' | 'boots' | 'spyglass'): boolean {
    const ctx = this.makeStoryContext();
    switch (offerId) {
      case 'satchel': {
        if (this.flags.hasSatchel || this.groats < 4) {
          sfx.error();
          return false;
        }
        this.groats -= 4;
        this.flags.hasSatchel = true;
        ctx.addItem(ITEMS.explorer_satchel);
        this.cb.onGroatsChange(this.groats);
        sfx.secret();
        ctx.toast("Purchased Explorer's Leather Satchel! 🎒");
        this.saveGame();
        return true;
      }
      case 'slingshot': {
        if (this.flags.hasSlingshot || this.groats < 4 || !ctx.hasItem('yew_branch')) {
          sfx.error();
          return false;
        }
        this.groats -= 4;
        ctx.removeItem('yew_branch');
        this.flags.hasSlingshot = true;
        ctx.addItem(ITEMS.slingshot);
        this.cb.onGroatsChange(this.groats);
        this.cb.onGearChange(true);
        sfx.fanfare();
        ctx.toast('Crafted Tudor Yew Slingshot! Press F or tap SLING to shoot high targets! 🎯');
        this.saveGame();
        return true;
      }
      case 'boots': {
        if (this.flags.hasClimbingBoots || this.groats < 6) {
          sfx.error();
          return false;
        }
        this.groats -= 6;
        this.flags.hasClimbingBoots = true;
        ctx.addItem(ITEMS.climbing_boots);
        this.cb.onGroatsChange(this.groats);
        sfx.secret();
        ctx.toast('Equipped Sturdy Climbing Boots! Jump height & speed boosted! 🥾✨');
        this.saveGame();
        return true;
      }
      case 'spyglass': {
        if (this.flags.hasSpyglass || !ctx.hasItem('avon_medallion')) {
          sfx.error();
          return false;
        }
        ctx.removeItem('avon_medallion');
        this.flags.hasSpyglass = true;
        ctx.addItem(ITEMS.spyglass);
        ctx.addClue({
          id: 'clue_spyglass_trade',
          title: 'Master Trader of Warwick',
          text: 'You traded the Ancient Avon Medallion to Pedlar Bess for her Royal Brass Spyglass! Open the Cutaway Map (M) to spot every remaining Groat & History Scroll.',
        });
        sfx.fanfare();
        ctx.toast('Traded for Royal Brass Spyglass! Reveals all treasures on the Map (M)! 🔭');
        this.saveGame();
        return true;
      }
    }
  }

  private updateFalconCompanion(dt: number): void {
    if (!this.flags.trainedFalcon) {
      this.companionActive = false;
      return;
    }
    const p = this.player;
    const room = getRoomAt(p.x + p.w / 2, p.y + p.h / 2);
    const isOutdoors =
      this.onForecourt ||
      room.id === 'west_grounds' ||
      room.id === 'hill_fort' ||
      room.id === 'farm' ||
      room.id === 'woods' ||
      room.id === 'bailey' ||
      room.id === 'mill' ||
      room.id === 'island' ||
      room.id === 'market' ||
      room.id === 'guys_cliffe' ||
      room.id === 'leycester_hospital' ||
      room.id === 'st_marys' ||
      room.id === 'kenilworth_fields' ||
      room.id === 'kenilworth' ||
      room.id === 'battlements' ||
      room.id === 'ramparts' ||
      room.id === 'courtyard';

    if (!isOutdoors) {
      this.companionActive = false;
      return;
    }

    if (!this.companionActive) {
      this.companionActive = true;
      this.companionX = p.x - p.facing * 24;
      this.companionY = p.y - 24;
    }

    // Priority 1: Swoop in and catch any Squirrel or Rabbit flushed by Pip's Slingshot!
    let targetX = p.x + p.w / 2 - p.facing * 18;
    let targetY = p.y - 12 + Math.sin(this.time * 4) * 4;
    let targetAnimal: WildlifeAnimal | null = null;
    let targetGroat: (typeof SILVER_GROATS)[number] | null = null;

    for (const a of this.wildlife) {
      if (!a.catchable || a.respawnTimer > 0 || a.stunTimer <= 0) continue;
      if (Math.hypot(a.x - (p.x + p.w / 2), a.y - (p.y + p.h / 2)) <= 240) {
        targetAnimal = a;
        targetX = a.x;
        targetY = a.y - 4;
        break;
      }
    }

    // Priority 2: Look for a nearby uncollected Silver Groat for Aurora to swoop & fetch!
    if (!targetAnimal) {
      for (const g of SILVER_GROATS) {
        if (this.collectedGroatIds.has(g.id)) continue;
        if (Math.hypot(g.x - (p.x + p.w / 2), g.y - (p.y + p.h / 2)) <= 84) {
          targetGroat = g;
          targetX = g.x + 5;
          targetY = g.y + 8;
          break;
        }
      }
    }

    const dx = targetX - this.companionX;
    const dy = targetY - this.companionY;
    const speed = targetAnimal ? 9.5 : targetGroat ? 7.5 : 4.5;
    this.companionX += dx * Math.min(1, dt * speed);
    this.companionY += dy * Math.min(1, dt * speed);
    if (Math.abs(dx) > 2) {
      this.companionFacing = dx >= 0 ? 1 : -1;
    }

    if (targetAnimal && Math.hypot(targetX - this.companionX, targetY - this.companionY) <= 12) {
      targetAnimal.respawnTimer = 14;
      targetAnimal.stunTimer = 0;
      if (targetAnimal.kind === 'squirrel') this.flags.caughtSquirrels += 1;
      else if (targetAnimal.kind === 'rabbit') this.flags.caughtRabbits += 1;
      this.groats += 2;
      this.cb.onGroatsChange(this.groats);
      sfx.secret();
      const ctx = this.makeStoryContext();
      if (this.flags.caughtSquirrels + this.flags.caughtRabbits === 1) {
        ctx.addClue({
          id: 'clue_arden_hunt',
          title: 'Slingshot & Falcon Mastery',
          text: 'You teamed up with Aurora in the Forest of Arden — flushing nimble Squirrels & Rabbits with your Yew Slingshot so Aurora can swoop in and catch them (+2 Groats each)!',
        });
      }
      this.cb.onToast(`SWOOP CATCH! Aurora caught the ${targetAnimal.name}! (+2 Groats 🪙) 🦅`);
      this.saveGame();
      return;
    }

    if (targetGroat && Math.hypot(targetX - this.companionX, targetY - this.companionY) <= 10) {
      this.collectedGroatIds.add(targetGroat.id);
      this.groats += 1;
      sfx.pickup();
      this.cb.onGroatsChange(this.groats);
      this.cb.onToast(`Aurora swooped in and fetched a Silver Groat! (🪙 ${this.groats}) 🦅`);
      this.saveGame();
    }
  }

  public completeFalconTraining(caught: number): boolean {
    const ctx = this.makeStoryContext();
    if (caught > this.flags.falconBestScore) {
      this.flags.falconBestScore = caught;
    }
    const passed = caught >= 4;
    if (passed && !this.flags.trainedFalcon) {
      this.flags.trainedFalcon = true;
      ctx.addItem(ITEMS.falcon_gauntlet);
      ctx.addClue({
        id: 'clue_falcon_trained',
        title: 'Royal Master Falconer',
        text: `You caught ${caught}/5 silk lures with Aurora! Equipped with the Falconer's Gauntlet, Aurora now flies beside you outdoors and swoops to fetch nearby Silver Groats.`,
      });
      sfx.fanfare();
      this.spawnFireworkBurst();
      ctx.toast("FALCON TRAINED! Earned Falconer's Gauntlet — Aurora flies with you outdoors! 🧤🦅");
    } else if (passed) {
      sfx.fanfare();
      ctx.toast(`Splendid falconry drill (${caught}/5)! Best: ${this.flags.falconBestScore}/5 🦅`);
    }
    this.saveGame();
    return passed;
  }

  private updatePressurePlates(): void {
    for (const plate of PRESSURE_PLATES) {
      const wasPressed = Boolean(this.flags[plate.flag]);
      const isPressed = this.crates.some(
        (c) =>
          c.roomId === plate.roomId &&
          c.x + c.w > plate.x + 4 &&
          c.x < plate.x + plate.w - 4
      );
      if (isPressed && !wasPressed) {
        (this.flags[plate.flag] as boolean) = true;
        sfx.secret();
        if (plate.id === 'undercroft_plate') {
          this.cb.onToast('CLICK! The Undercroft Flagstone unlocked Master Ignis’s Fireworks Fuse Panel! 🧨');
        } else {
          this.cb.onToast('CLICK! The Gatehouse Flagstone locked into place! ⚙️');
        }
      } else if (!isPressed && wasPressed && !this.flags.repairedFireworks && plate.id === 'undercroft_plate') {
        (this.flags[plate.flag] as boolean) = false;
      }
    }
  }

  private aabbOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  private findNearbyTarget(): void {
    const px = this.player.x + this.player.w / 2;
    const py = this.player.y + this.player.h / 2;

    if (this.activeInterior) {
      let best: typeof this.nearbyTarget = null;
      let bestDist = 32;
      const def = INTERIORS[this.activeInterior];
      for (const h of def.hotspots) {
        if (h.removedWhenFlag && this.flags[h.removedWhenFlag as keyof GameFlags]) continue;
        const hx = h.x + h.w / 2;
        const hy = h.y + h.h / 2;
        const d = Math.hypot(hx - px, hy - py);
        if (d < bestDist) {
          bestDist = d;
          best = { x: hx, y: h.y + h.h, label: h.label, type: 'hotspot', id: h.id };
        }
      }
      if (this.activeInterior === 'kenilworth_hall' && this.flags.kenilworthComplete) {
        const d = Math.hypot(204 - px, 430 - py);
        if (d < bestDist) {
          best = { x: 204, y: 440, label: 'Queen Elizabeth I', type: 'npc', id: 'queen' };
        }
      }
      if (this.activeInterior === 'st_marys_chapel') {
        const d = Math.hypot(96 - px, 430 - py);
        if (d < bestDist) {
          best = { x: 96, y: 440, label: 'Dean Thomas', type: 'npc', id: 'dean' };
        }
      }
      if (this.activeInterior === 'leycester_courtyard') {
        const d = Math.hypot(128 - px, 430 - py);
        if (d < bestDist) {
          best = { x: 128, y: 440, label: 'Master Brother Hugh', type: 'npc', id: 'brethren' };
        }
      }
      this.nearbyTarget = best;
      return;
    }

    if (this.onForecourt) {
      let best: typeof this.nearbyTarget = null;
      let bestDist = 30;
      for (const npc of FORECOURT_NPCS) {
        if (npc.id === 'pony' && this.ridingPony) continue;
        const d = Math.hypot(npc.x - px, npc.y - 10 - py);
        if (d < bestDist) {
          bestDist = d;
          best = { x: npc.x, y: npc.y, label: npc.name, type: 'npc', id: npc.id };
        }
      }
      for (const h of FORECOURT_HOTSPOTS) {
        if (h.removedWhenFlag && this.flags[h.removedWhenFlag as keyof GameFlags]) continue;
        const hx = h.x + h.w / 2;
        const hy = h.y + h.h / 2;
        const d = Math.hypot(hx - px, hy - py);
        if (d < bestDist + 6) {
          bestDist = d;
          best = { x: hx, y: h.y + h.h, label: h.label, type: 'hotspot', id: h.id };
        }
      }
      this.nearbyTarget = best;
      return;
    }
    let best: typeof this.nearbyTarget = null;
    let bestDist = 30;

    for (const npc of this.npcs) {
      if (npc.id === 'spy' && this.flags.confrontedSpy) continue;
      if (npc.id === 'tom' && this.flags.freedTom && this.flags.gotFlintFuse) continue;
      if (npc.id === 'queen' && !this.flags.day2Complete) continue;
      if (npc.id === 'archer' && !this.flags.isMorning) continue;
      if (npc.id === 'falconer' && !this.flags.isMorning) continue;
      if (npc.id === 'pedlar' && !this.flags.isMorning) continue;
      if (npc.id === 'owen' && !this.flags.isMorning) continue;
      if (npc.id === 'farmer' && !this.flags.isMorning) continue;
      if (npc.id === 'knight' && !this.flags.isDay3) continue;
      if (npc.id === 'hermit' && !this.flags.isMorning) continue;
      if (npc.id === 'brethren' && !this.flags.isMorning) continue;
      if (npc.id === 'dean' && !this.flags.isMorning) continue;
      if ((npc.id === 'kenilworth_guard' || npc.id === 'leicester') && !this.flags.isMorning) continue;
      if ((npc.id === 'baker' || npc.id === 'tailor' || npc.id === 'butcher') && !this.flags.isMorning) continue;
      if (
        (npc.id === 'minstrel' || npc.id === 'mask_red' || npc.id === 'mask_green' || npc.id === 'mask_violet') &&
        !this.flags.isBallNight
      ) {
        continue;
      }
      if (npc.id === 'mask_violet' && this.flags.unmaskedSaboteur) continue;
      if (
        npc.id === 'falcon' &&
        (!this.flags.isMorning ||
          this.flags.trainedFalcon ||
          (this.flags.rescuedFalcon && !this.flags.returnedFalcon))
      ) {
        continue;
      }
      const nx =
        npc.id === 'falcon' && this.flags.returnedFalcon
          ? -124
          : npc.id === 'queen' && this.flags.kenilworthComplete
            ? 4496
            : npc.id === 'queen' && this.flags.isBallNight
              ? 644
              : npc.x;
      const ny =
        npc.id === 'falcon' && this.flags.returnedFalcon
          ? 416
          : npc.id === 'queen' && this.flags.kenilworthComplete
            ? 440
            : npc.id === 'queen' && this.flags.isBallNight
              ? 320
              : npc.y;
      const dx = nx - px;
      const dy = ny - 10 - py;
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        bestDist = d;
        best = {
          x: nx,
          y: ny,
          label: npc.name,
          type: 'npc',
          id: npc.id,
        };
      }
    }

    for (const h of HOTSPOTS) {
      if (h.removedWhenFlag && this.flags[h.removedWhenFlag as keyof GameFlags]) continue;
      if (h.hiddenUntilFlag && !this.flags[h.hiddenUntilFlag as keyof GameFlags]) continue;
      const hx = h.x + h.w / 2;
      const hy = h.y + h.h / 2;
      const d = Math.hypot(hx - px, hy - py);
      if (d < bestDist + 4) {
        bestDist = d;
        best = {
          x: hx,
          y: h.y + h.h,
          label: h.label,
          type: 'hotspot',
          id: h.id,
        };
      }
    }

    this.nearbyTarget = best;
  }

  private makeStoryContext(): StoryContext {
    return {
      flags: this.flags,
      hasItem: (id) => this.inventory.some((i) => i.id === id),
      addItem: (item) => {
        if (!this.inventory.some((i) => i.id === item.id)) {
          this.inventory.push(item);
          this.cb.onInventoryChange([...this.inventory]);
          this.saveGame();
        }
      },
      removeItem: (id) => {
        this.inventory = this.inventory.filter((i) => i.id !== id);
        this.cb.onInventoryChange([...this.inventory]);
        this.saveGame();
      },
      addClue: (clue) => {
        if (!this.clues.some((c) => c.id === clue.id)) {
          this.clues.push(clue);
          this.cb.onCluesChange([...this.clues]);
          this.saveGame();
        }
      },
      toast: (msg) => this.cb.onToast(msg),
      triggerVictory: () => {
        sfx.fanfare();
        this.spawnFireworkBurst();
        this.cb.onVictory();
      },
      openArchery: () => {
        this.cb.onOpenArchery();
      },
      openShop: () => {
        this.cb.onOpenShop();
      },
      openMarket: () => {
        this.cb.onOpenMarket();
      },
      openDance: () => {
        this.cb.onOpenDance();
      },
      openTilting: () => {
        this.cb.onOpenTilting();
      },
      openJoust: () => {
        this.cb.onOpenJoust();
      },
      openStage: () => {
        this.cb.onOpenStage();
      },
      startBallNight: () => {
        this.startBallNight();
      },
      openFalconTraining: () => {
        this.cb.onOpenFalconTraining();
      },
      playSound: (kind) => sfx[kind](),
    };
  }

  public getSecondaryDialogueNode(key: string): DialogueNode {
    return getSecondaryDialogue(key);
  }

  private interactWith(target: NonNullable<typeof this.nearbyTarget>): void {
    const storyCtx = this.makeStoryContext();

    if (target.type === 'npc') {
      const npc = this.npcs.find((n) => n.id === target.id);
      if (npc) {
        npc.facing = this.player.x + this.player.w / 2 < npc.x ? -1 : 1;
      }
      sfx.talk();
      const node = getNpcDialogue(target.id, storyCtx);
      this.cb.onOpenDialogue(node);
      return;
    }

    // Hotspot interactions
    const h = (
      this.activeInterior
        ? INTERIORS[this.activeInterior].hotspots
        : this.onForecourt
          ? FORECOURT_HOTSPOTS
          : HOTSPOTS
    ).find((item) => item.id === target.id);
    if (!h) return;
    this.handleHotspot(h, storyCtx);
  }

  private handleHotspot(h: Hotspot, ctx: StoryContext): void {
    switch (h.id) {
      case 'saffron_tin': {
        this.flags.foundSaffron = true;
        ctx.addItem(ITEMS.saffron);
        sfx.pickup();
        ctx.toast("Found Cook Martha's Saffron Tin! 🧂");
        break;
      }

      case 'signal_bell': {
        this.flags.rangBell = true;
        sfx.bell();
        ctx.toast('BONG! The Warwick Watch Bell echoes across the River Avon! 🔔');
        break;
      }

      case 'cipher_chest': {
        if (this.flags.openedCipherChest) {
          ctx.toast('The Oak Cipher Chest is already open.');
        } else {
          sfx.talk();
          this.cb.onOpenCipher();
        }
        break;
      }

      case 'loose_sconce': {
        if (this.flags.pulledSconce) {
          ctx.toast('The secret stone wall below is already open!');
        } else {
          this.flags.pulledSconce = true;
          sfx.secret();
          ctx.toast('CLUNK! A secret stone wall slides open in the Undercroft! 🔥');
          ctx.addClue({
            id: 'clue_sconce_pulled',
            title: 'Secret Door Opened',
            text: 'Pulling the Armoury Red Tapestry sconce opened the inner stone wall inside the Undercroft Priest-Hole!',
          });
        }
        break;
      }

      case 'iron_grate': {
        if (ctx.hasItem('turret_key')) {
          ctx.removeItem('turret_key');
          this.flags.unlockedGrate = true;
          sfx.secret();
          ctx.toast('Unlocked the Iron Vault Grate with the Silver Vault Key! 🗝️');
        } else {
          sfx.error();
          ctx.toast('Locked! You need the Silver Vault Key (ask Cook Martha about the raven).');
        }
        break;
      }

      case 'royal_signet': {
        this.flags.foundSignet = true;
        ctx.addItem(ITEMS.signet);
        sfx.secret();
        ctx.toast('You found the ROYAL SIGNET RING! Return to Earl Ambrose! 💍');
        break;
      }

      case 'silver_clasp': {
        this.flags.foundClasp = true;
        ctx.addItem(ITEMS.silver_clasp);
        sfx.pickup();
        ctx.toast('Found the Kenilworth Silver Clasp! Proof of the spy! 📌');
        break;
      }

      case 'dungeon_key': {
        this.flags.foundDungeonKey = true;
        ctx.addItem(ITEMS.dungeon_key);
        sfx.pickup();
        ctx.toast("Found the Dungeon Iron Key! Head to Caesar's Tower Dungeon! 🔑");
        break;
      }

      case 'dungeon_cell': {
        if (ctx.hasItem('dungeon_key')) {
          ctx.removeItem('dungeon_key');
          this.flags.freedTom = true;
          sfx.secret();
          ctx.toast('Unlocked Tom the Locksmith’s dungeon cell! ⛓️');
        } else {
          sfx.error();
          ctx.toast('Locked! Grab the Dungeon Iron Key on the Barbican Gatehouse winch catwalk.');
        }
        break;
      }

      case 'gatehouse_beacon': {
        if (this.flags.litBeacon) {
          ctx.toast('The Royal Signal Beacon blazes brightly over Warwick!');
        } else if (!this.flags.confrontedSpy) {
          sfx.error();
          ctx.toast('Lord Vane is still lurking here! Expose him with proof from the Peacock Courtyard first!');
        } else if (!ctx.hasItem('flint_fuse')) {
          sfx.error();
          ctx.toast("You need Tom the Locksmith's Master Flint & Fuse from Caesar's Tower Dungeon!");
        } else {
          ctx.removeItem('flint_fuse');
          this.flags.litBeacon = true;
          this.flags.mysterySolved = true;
          ctx.toast('THE ROYAL BEACON IS LIT! Welcome, Queen Elizabeth I! 🔥👑');
          ctx.triggerVictory();
        }
        break;
      }

      case 'secret_bookcase': {
        this.flags.bookcaseOpened = true;
        sfx.secret();
        ctx.toast('RUMBLE! The carved oak bookcase slides aside, revealing a hidden alcove! 📚');
        break;
      }

      case 'rose_brooch': {
        this.flags.foundRoseBrooch = true;
        ctx.addItem(ITEMS.rose_brooch);
        sfx.secret();
        ctx.addClue({
          id: 'clue_rose_brooch',
          title: 'Secret Treasure: Golden Tudor Rose',
          text: 'You uncovered Queen Elizabeth I’s hidden Golden Tudor Rose Brooch behind the sliding Solar bookcase!',
        });
        ctx.toast('Found Secret Treasure: Golden Tudor Rose Brooch! 🌹');
        break;
      }

      case 'fireworks_fuse_box': {
        if (this.flags.repairedFireworks) {
          ctx.toast('Master Ignis’s Royal Fireworks Fuse Panel is repaired and primed! 🎆');
        } else if (!this.flags.undercroftPlatePressed) {
          sfx.error();
          ctx.toast('Locked! Push the heavy oak crate onto the Undercroft Stone Flagstone first!');
        } else {
          sfx.talk();
          this.cb.onOpenFusePuzzle();
        }
        break;
      }

      case 'page_bed': {
        if (this.flags.ballFinaleComplete) {
          if (this.flags.isBallNight) {
            this.flags.isBallNight = false;
            this.flags.isDay3 = true;
            sfx.secret();
            this.syncHud();
            this.saveGame();
            this.cb.onOpenDawn();
          } else {
            ctx.toast('No time for napping, Royal Page Pip — the Day 3 sun is shining over Warwick! ☀️👑');
          }
        } else if (this.flags.isBallNight) {
          ctx.toast('The Masquerade Ball is in full swing! Finish the Royal Pavane & unmask the saboteur first! 🎭');
        } else if (this.flags.day2Complete) {
          ctx.toast('No time for napping — gather the 4 Royal Ball Supplies from Warwick Market Square! 🏪');
        } else if (this.flags.isMorning) {
          ctx.toast('No time for napping — Queen Elizabeth I arrives this morning! ☀️');
        } else if (!this.flags.act1Complete && !this.flags.mysterySolved) {
          sfx.error();
          ctx.toast('Finish finding the Royal Signet Ring for Earl Ambrose before going to bed!');
        } else {
          this.flags.act1Complete = true;
          this.flags.isMorning = true;
          this.discoveredRooms.add('bailey');
          this.discoveredRooms.add('mill');
          this.discoveredRooms.add('west_grounds');
          this.discoveredRooms.add('hill_fort');
          this.discoveredRooms.add('farm');
          this.discoveredRooms.add('woods');
          this.discoveredRooms.add('island');
          this.discoveredRooms.add('market');
          this.discoveredRooms.add('guys_cliffe');
          this.discoveredRooms.add('leycester_hospital');
          this.discoveredRooms.add('st_marys');
          this.discoveredRooms.add('kenilworth');
          sfx.secret();
          this.saveGame();
          this.cb.onOpenDawn();
        }
        break;
      }

      case 'grounds_gate': {
        sfx.error();
        ctx.toast("The Castle Grounds open at dawn! Solve Act 1 and sleep in Pip's Page Bed (Great Hall).");
        break;
      }

      case 'gate_pin': {
        this.flags.foundGatePin = true;
        ctx.addItem(ITEMS.gate_pin);
        sfx.pickup();
        ctx.toast('Found the Forged Iron Winch Pin! Repair the Broken Outer Royal Gate! ⚙️');
        break;
      }

      case 'outer_royal_gate': {
        if (this.flags.repairedOuterGate) {
          ctx.toast('The Outer Royal Gate is repaired and ready for Queen Elizabeth I! 🏰');
        } else if (!ctx.hasItem('gate_pin')) {
          sfx.error();
          ctx.toast("Jammed! Climb Ethelfleda's Mound above the Pavilion for Hal's Forged Winch Pin.");
        } else {
          ctx.removeItem('gate_pin');
          this.flags.repairedOuterGate = true;
          sfx.secret();
          ctx.addClue({
            id: 'clue_gate_repaired',
            title: 'Outer Royal Gate Mended',
            text: 'You fitted the Forged Iron Winch Pin into the Outer Royal Gate — Queen Elizabeth I’s carriage can now enter Warwick Castle!',
          });
          ctx.toast('CLANG! The Outer Royal Gate is repaired and swings wide! 🏰✨');
        }
        break;
      }

      case 'feast_basket': {
        this.flags.foundFeastBasket = true;
        ctx.addItem(ITEMS.feast_basket);
        sfx.pickup();
        ctx.toast('Rescued the Royal Feast Basket! Bring it to Provisioner Ned! 🥧');
        break;
      }

      case 'archery_target': {
        sfx.talk();
        this.cb.onOpenArchery();
        break;
      }

      case 'west_postern_gate': {
        sfx.error();
        ctx.toast("The West Rose Gardens & Falconer's Mews open at dawn! Rest in Pip's Page Bed after Act 1.");
        break;
      }

      case 'falcon_lure': {
        this.flags.foundFalconLure = true;
        ctx.addItem(ITEMS.falcon_lure);
        sfx.pickup();
        ctx.toast("Found Aldous's Silver Falconry Lure! Sail the Avon Boat at the Mill Wharf! 🪶⛵");
        break;
      }

      case 'avon_boat_wharf': {
        if (this.boatCrossing) break;
        sfx.talk();
        this.boatCrossing = {
          fromX: this.boatX,
          toX: 1798,
          progress: 0,
          destPlayerX: 1824,
          toIsland: true,
        };
        ctx.toast('Setting sail across the River Avon to Willow Island! ⛵');
        break;
      }

      case 'avon_boat_island': {
        if (this.boatCrossing) break;
        sfx.talk();
        this.boatCrossing = {
          fromX: this.boatX,
          toX: 1680,
          progress: 0,
          destPlayerX: 1704,
          toIsland: false,
        };
        ctx.toast('Sailing back across the River Avon to the Mill Wharf! ⛵');
        break;
      }

      case 'yew_branch': {
        this.flags.foundYewBranch = true;
        ctx.addItem(ITEMS.yew_branch);
        sfx.pickup();
        ctx.toast('Found a Seasoned Yew Branch! Bring it to Pedlar Bess to craft a Slingshot! 🌿');
        break;
      }

      case 'avon_medallion': {
        this.flags.foundAvonMedallion = true;
        ctx.addItem(ITEMS.avon_medallion);
        sfx.secret();
        ctx.toast('Found the Ancient Avon Medallion! Trade it with Pedlar Bess! 🏅');
        break;
      }

      case 'hill_fort_horn': {
        sfx.bell();
        if (!this.flags.blewHillHorn) {
          this.flags.blewHillHorn = true;
          this.groats += 3;
          this.cb.onGroatsChange(this.groats);
          sfx.fanfare();
          ctx.addClue({
            id: 'clue_hill_fort_horn',
            title: 'Salute from the Old Hill Fort',
            text: 'You climbed Warwick’s ancient 914 AD Hill Fort Watchtower and sounded the Saxon Watch Horn across the Avon valley (+3 Silver Groats)!',
          });
          ctx.toast('BWOOOOM! The Saxon Watch Horn echoes over Warwick! (+3 Silver Groats 🪙) 📯');
          this.saveGame();
        } else {
          ctx.toast('BWOOOOM! The ancient Saxon Watch Horn echoes proudly across the Avon valley! 📯');
        }
        break;
      }

      case 'farm_eggs': {
        if (this.flags.farmEggs >= 6) {
          sfx.error();
          ctx.toast('Your basket is full of 6 Fresh Farm Eggs! Sell them in Warwick Market Square! 🥚');
        } else {
          this.flags.farmEggs = Math.min(6, this.flags.farmEggs + 2);
          sfx.pickup();
          ctx.toast(`Gathered Fresh Farm Eggs (${this.flags.farmEggs} in satchel)! Sell at Warwick Market! 🥚`);
          this.saveGame();
        }
        break;
      }

      case 'market_order_board': {
        sfx.talk();
        this.cb.onOpenMarket();
        break;
      }

      case 'dance_floor': {
        sfx.talk();
        this.cb.onOpenDance();
        break;
      }

      case 'tilting_post': {
        sfx.talk();
        this.cb.onOpenTilting();
        break;
      }

      case 'dragon_sail': {
        this.flags.foundSilkSail = true;
        ctx.addItem(ITEMS.dragon_sail);
        sfx.pickup();
        ctx.toast('Found the Crimson Dragon Sail! Bring it to the River Avon Dragon Barge! 🚩');
        this.syncHud();
        this.saveGame();
        break;
      }

      case 'dragon_lantern': {
        this.flags.foundDragonLantern = true;
        ctx.addItem(ITEMS.dragon_lantern);
        sfx.pickup();
        ctx.toast('Found the Brass Dragon Lantern! Bring it to the River Avon Dragon Barge! 🏮');
        this.syncHud();
        this.saveGame();
        break;
      }

      case 'dragon_barge': {
        if (this.flags.launchedRiverPageant) {
          sfx.fanfare();
          this.spawnFireworkBurst();
          ctx.toast('The 1572 Floating Dragon Barge glides proudly across the River Avon! 🐉🎆');
        } else if (this.flags.foundSilkSail && this.flags.foundDragonLantern) {
          ctx.removeItem('dragon_sail');
          ctx.removeItem('dragon_lantern');
          this.flags.launchedRiverPageant = true;
          this.groats += 4;
          this.cb.onGroatsChange(this.groats);
          sfx.fanfare();
          this.spawnFireworkBurst();
          ctx.addClue({
            id: 'clue_river_pageant',
            title: 'The 1572 River Avon Dragon Pageant',
            text: 'You rigged the Floating Dragon Barge with the Crimson Silk Sail and Brass Lantern and launched the dazzling water pageant across the River Avon (+4 Silver Groats)!',
          });
          ctx.toast('HUZZAH! The 1572 Floating Dragon Barge sets sail across the River Avon! (+4 🪙) 🐉🎆');
          this.syncHud();
          this.saveGame();
        } else {
          sfx.error();
          const missing = !this.flags.foundSilkSail
            ? 'Crimson Dragon Sail (Avon Mill rafters)'
            : 'Brass Dragon Lantern (Warwick Market Cross roof)';
          ctx.toast(`To launch the Dragon Barge, first fetch the ${missing}! 🐉`);
        }
        break;
      }

      case 'guys_shield': {
        if (!this.flags.hasLantern) {
          sfx.error();
          ctx.toast('Too dark in the upper grotto! Buy a Tudor Brass Lantern (3 🪙) in Warwick Market Square! 🔦');
        } else {
          this.flags.foundGuysShield = true;
          this.groats += 4;
          this.cb.onGroatsChange(this.groats);
          ctx.addItem(ITEMS.guys_shield);
          sfx.fanfare();
          ctx.addClue({
            id: 'clue_guys_shield',
            title: "Relic of Guy's Cliffe",
            text: "With your Tudor Brass Lantern lighting the sandstone caves, you discovered Guy of Warwick's legendary Shield Relic (+4 Silver Groats)!",
          });
          ctx.toast("Discovered Guy of Warwick's Shield Relic in the sandstone grotto! (+4 🪙) 🛡️✨");
          this.syncHud();
          this.saveGame();
        }
        break;
      }

      case 'forecourt_from_courtyard': {
        this.onForecourt = true;
        this.player.x = 548;
        this.player.y = 418;
        this.cameraX = 554;
        this.cameraY = 385;
        sfx.pickup();
        ctx.toast('Stepped out through the Main Doorway into Warwick Castle Courtyard! 🏰');
        this.saveGame();
        break;
      }

      case 'forecourt_enter_castle': {
        this.onForecourt = false;
        this.ridingPony = false;
        this.player.x = 924;
        this.player.y = 418;
        this.cameraX = 930;
        this.cameraY = 385;
        sfx.pickup();
        ctx.toast('Entered Warwick Castle (Peacock Courtyard)! 🏰');
        this.saveGame();
        break;
      }

      case 'stable_bridle': {
        this.flags.foundBridle = true;
        ctx.addItem(ITEMS.stable_bridle);
        sfx.pickup();
        ctx.toast('Found the Tudor Leather Bridle! Bring Oats & Bridle to Stablemaster Hugh! 🐴');
        this.saveGame();
        break;
      }

      case 'stable_oats': {
        this.flags.foundStableOats = true;
        ctx.addItem(ITEMS.stable_oats);
        sfx.pickup();
        ctx.toast('Found a Sack of Sweet Oats! Bring Oats & Bridle to Stablemaster Hugh! 🌾');
        this.saveGame();
        break;
      }

      case 'prop_dun_cow': {
        this.flags.foundPropDunCow = true;
        ctx.addItem(ITEMS.prop_dun_cow);
        sfx.pickup();
        ctx.toast('Found the Paper-Mâché Dun Cow Mask! Bring it to Master Kempe on the Forecourt! 🐄');
        this.saveGame();
        break;
      }

      case 'prop_script': {
        this.flags.foundPropScript = true;
        ctx.addItem(ITEMS.prop_script);
        sfx.pickup();
        ctx.toast('Found the Travelling Players Script! Bring it to Master Kempe on the Forecourt! 📜');
        this.saveGame();
        break;
      }

      case 'prop_drum': {
        this.flags.foundPropDrum = true;
        ctx.addItem(ITEMS.prop_drum);
        sfx.pickup();
        ctx.toast('Found the Stage Thunder-Drum! Bring it to Master Kempe on the Forecourt! 🥁');
        this.saveGame();
        break;
      }

      case 'vault_seal_switch': {
        if (!this.flags.hasLantern) {
          sfx.error();
          ctx.toast('Too dim to read the carved 1471 Bear Crest! Bring a Tudor Brass Lantern from Warwick Market! 🔦');
        } else {
          this.flags.openedVaultWall = true;
          sfx.secret();
          ctx.addClue({
            id: 'clue_kingmaker_vault',
            title: "The Kingmaker's Forgotten Vault",
            text: 'Your Tudor Brass Lantern revealed Richard Neville’s 1471 Bear & Ragged Staff crest in Caesar’s Tower Dungeon, sliding open a secret underground vault! Shoot the high Brass Vault Bell with your Slingshot to unlock the pedestal.',
          });
          ctx.toast('RUMBLE! The 1471 stone wall slides open into the Kingmaker’s Forgotten Vault! 🐻🔦');
          this.saveGame();
        }
        break;
      }

      case 'kingmaker_seal': {
        if (!this.flags.hitVaultBell) {
          sfx.error();
          ctx.toast('Locked behind golden iron bars! Shoot the Brass Vault Bell high on the ceiling with your Slingshot (F / SLING)! 🎯');
        } else {
          this.flags.foundKingmakerSeal = true;
          this.groats += 6;
          this.cb.onGroatsChange(this.groats);
          ctx.addItem(ITEMS.kingmaker_seal);
          sfx.fanfare();
          ctx.addClue({
            id: 'clue_kingmaker_seal',
            title: "Keeper of the Kingmaker's Seal",
            text: 'You unlocked the Kingmaker’s Forgotten Vault beneath Caesar’s Tower and recovered Richard Neville’s priceless 1471 Golden Bear Seal (+6 Silver Groats)!',
          });
          ctx.toast('Recovered the KINGMAKER’S GOLDEN BEAR SEAL (+6 🪙)! 🐻✨');
          this.syncHud();
          this.saveGame();
        }
        break;
      }

      case 'kenilworth_lookout': {
        this.flags.spottedAmbush = true;
        sfx.clue();
        const note = this.flags.hasSpyglass
          ? 'Through your Royal Brass Spyglass, you spot the jammed Drawbridge Chain Pulley high above the gate!'
          : 'You spot Lord Vane’s jammed Drawbridge Chain Pulley high above the Kenilworth bridge!';
        ctx.toast(`${note} Shoot it with your Slingshot (F / SLING)! 🎯`);
        this.saveGame();
        break;
      }

      case 'kenilworth_signal': {
        this.flags.sentAuroraSignal = true;
        this.groats += 10;
        this.cb.onGroatsChange(this.groats);
        sfx.fanfare();
        this.spawnFireworkBurst();
        ctx.toast('SKREEE! Aurora soars back to Warwick with the All-Clear! (+10 🪙) Speak to Earl Robert Dudley! 🦅✨');
        this.saveGame();
        break;
      }

      case 'enter_guys_cave':
        this.enterInterior('guys_cave');
        break;
      case 'enter_mill_house':
        this.enterInterior('mill_house');
        break;
      case 'enter_farm_barn':
        this.enterInterior('farm_barn');
        break;
      case 'enter_kenilworth_hall':
        this.enterInterior('kenilworth_hall');
        break;
      case 'enter_leycester_courtyard':
        this.enterInterior('leycester_courtyard');
        break;
      case 'enter_st_marys':
        this.enterInterior('st_marys_chapel');
        break;
      case 'exit_interior':
        this.exitInterior();
        break;

      case 'st_marys_bells': {
        sfx.bell();
        if (!this.flags.rangStMarysBells) {
          this.flags.rangStMarysBells = true;
          this.groats += 4;
          this.cb.onGroatsChange(this.groats);
          sfx.fanfare();
          ctx.addClue({
            id: 'clue_st_marys_bells',
            title: "The Bells of St Mary's (1572)",
            text: "You visited the 1123 Collegiate Church of St Mary and Richard Beauchamp's 1464 Chapel, ringing a joyful peal of medieval bells across Warwick (+4 Silver Groats)!",
          });
          ctx.toast("BONG! BONG! St Mary's medieval bells ring joyfully across Warwick! (+4 🪙) 🔔⛪");
          this.saveGame();
        } else {
          ctx.toast("BONG! St Mary's historic bells echo proudly across Warwick! 🔔");
        }
        break;
      }

      case 'st_marys_thomas_tomb': {
        this.flags.inspectedThomasTomb = true;
        sfx.pickup();
        this.saveGame();
        this.cb.onOpenDialogue({
          speaker: '1369 Alabaster Tomb · Chancel',
          role: 'Thomas Beauchamp (11th Earl) & Katherine Mortimer',
          sprite: 'dean',
          text: 'Carved from luminous English alabaster in the heart of St Mary’s 1394 Chancel, Thomas Beauchamp — veteran of Crécy and Poitiers — and his wife Katherine Mortimer are sculpted holding hands for eternity, surrounded by 36 miniature alabaster weepers.',
          choices: [{ label: 'Remarkable medieval craftsmanship! 🏛️' }],
        });
        break;
      }

      case 'st_marys_crypt_down': {
        this.player.x = 304;
        this.player.y = 518;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.onGround = true;
        sfx.step();
        this.cb.onToast('Descended into the 1123 Norman Crypt! 🕯️');
        break;
      }

      case 'st_marys_crypt_up': {
        this.player.x = 304;
        this.player.y = 418;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.onGround = true;
        sfx.step();
        this.cb.onToast("Climbed back up to St Mary's Chancel! ⛪");
        break;
      }

      case 'st_marys_crypt_stone': {
        this.flags.inspectedNormanCrypt = true;
        sfx.pickup();
        this.saveGame();
        this.cb.onOpenDialogue({
          speaker: '1123 Norman Crypt & Ducking Stool',
          role: "Oldest Surviving Fabric of St Mary's",
          sprite: 'dean',
          text: 'Built by Roger de Newburgh in 1123, these stout scalloped Norman columns and groin vaults survived the Great Fire of Warwick in 1694! Preserved right beside them is Warwick’s rare medieval wooden Ducking Stool — once used on the River Avon.',
          choices: [{ label: 'Fascinating Warwick history! 🕯️' }],
        });
        break;
      }

      case 'st_marys_beauchamp_tomb': {
        this.flags.inspectedBeauchampTomb = true;
        sfx.secret();
        this.saveGame();
        this.cb.onOpenDialogue({
          speaker: "Richard Beauchamp's Tomb (1464)",
          role: '13th Earl of Warwick · The Beauchamp Chapel',
          sprite: 'dean',
          text: 'Considered one of Europe’s finest medieval monuments! Atop a Purbeck marble chest lined with 14 gilded bronze weepers and angels lies the life-size gilded bronze armoured effigy of Richard Beauchamp, hands raised in prayer beneath a curved bronze hearse-frame, with the Bear & Muzzled Griffin at his feet.',
          choices: [{ label: 'Truly fit for a great Earl! 👑' }],
        });
        break;
      }

      case 'st_marys_stained_glass': {
        this.flags.inspectedStainedGlass = true;
        sfx.pickup();
        this.saveGame();
        this.cb.onOpenDialogue({
          speaker: '1447 John Prudde Stained Glass',
          role: 'Great East Window of the Beauchamp Chapel',
          sprite: 'dean',
          text: 'Commissioned in 1447 from John Prudde, Chief Glazier to King Henry VI at Westminster! Its upper tracery preserves rare medieval stained-glass angels playing lutes, organs, and shawms — casting jewel-toned gold, ruby, and sapphire light across the chequered marble floor.',
          choices: [{ label: 'The colours are breathtaking! ✨' }],
        });
        break;
      }

      case 'leycester_chapel': {
        sfx.pickup();
        this.cb.onOpenDialogue({
          speaker: "St James's Chantry Chapel",
          role: 'Perched Atop the 12th-Century West Gate',
          sprite: 'brethren',
          text: "Built directly over Warwick's 1123 West Gate archway, St James's Chapel has been the private chapel of the Lord Leycester Brethren since 1571. The Brethren gather here each morning in their Tudor blue cloaks & silver Bear-and-Ragged-Staff badges for daily prayer!",
          choices: [{ label: 'What a peaceful sanctuary! ⛪' }],
        });
        break;
      }

      case 'leycester_guildhall': {
        sfx.pickup();
        this.cb.onOpenDialogue({
          speaker: '1383 Medieval Guildhall',
          role: 'Great Hall of the Warwick Guilds',
          sprite: 'brethren',
          text: 'Built in 1383 from towering Warwickshire oak beams, this soaring Guildhall was granted by Queen Elizabeth I to Robert Dudley in 1571. King James I himself will later dine in this very hall at a royal feast in 1617!',
          choices: [{ label: 'Magnificent medieval timberwork! 🏛️' }],
        });
        break;
      }

      case 'leycester_garden': {
        sfx.pickup();
        this.cb.onOpenDialogue({
          speaker: "Master's Old Kitchen & Knot Garden",
          role: 'Lord Leycester Hospital · 1571',
          sprite: 'brethren',
          text: 'Copper kettles simmer rosemary and sage grown just outside in the Master’s walled Elizabethan Knot Garden — a tranquil oasis tucked behind Warwick’s medieval town walls.',
          choices: [{ label: 'Smells of fresh Tudor herbs! 🌿' }],
        });
        break;
      }

      case 'leycester_charter': {
        this.flags.visitedLeycester = true;
        this.groats += 4;
        this.cb.onGroatsChange(this.groats);
        ctx.addItem(ITEMS.leycester_badge);
        sfx.fanfare();
        ctx.addClue({
          id: 'clue_leycester_hospital',
          title: 'Honorary Brother of Lord Leycester Hospital',
          text: 'You visited Earl Robert Dudley’s 1571 Lord Leycester Hospital & West Gate Chapel and received an honorary Silver Bear & Ragged Staff badge (+4 Silver Groats)!',
        });
        ctx.toast('Received Lord Leycester’s Silver Bear Badge (+4 🪙)! 🎖️🏛️');
        this.saveGame();
        break;
      }

      case 'mill_stash': {
        this.flags.foundMillStash = true;
        this.groats += 3;
        this.cb.onGroatsChange(this.groats);
        sfx.pickup();
        ctx.toast('Found the Miller’s hidden Silver Coin Pouch (+3 Silver Groats 🪙)! 🏠');
        this.saveGame();
        break;
      }

      case 'barn_eggs': {
        if (this.flags.farmEggs >= 6) {
          sfx.error();
          ctx.toast('Your basket already holds 6 Fresh Farm Eggs! Sell them at Warwick Market! 🥚');
        } else {
          this.flags.farmEggs = Math.min(6, this.flags.farmEggs + 2);
          sfx.pickup();
          ctx.toast(`Gathered Warm Barn Eggs (${this.flags.farmEggs} in satchel)! 🥚`);
          this.saveGame();
        }
        break;
      }

      case 'kenilworth_guestbook': {
        if (!this.flags.signedKenilworthBook) {
          this.flags.signedKenilworthBook = true;
          this.groats += 4;
          this.cb.onGroatsChange(this.groats);
          sfx.fanfare();
          ctx.toast('Signed Pip’s name in the Royal 1572 Kenilworth Guestbook (+4 Silver Groats 🪙)! 📖👑');
          this.saveGame();
        } else {
          sfx.talk();
          ctx.toast('“Pip, Royal Page of Warwick · August 1572” gleams in gold ink! 📖');
        }
        break;
      }

      case 'joust_arena': {
        if (!this.flags.hasPony) {
          sfx.error();
          ctx.toast('Visit Stablemaster Hugh at the Royal Stables (west) to learn to ride Bramble first! 🐴');
        } else {
          sfx.talk();
          this.cb.onOpenJoust();
        }
        break;
      }
    }
  }

  public enterInterior(id: InteriorId): void {
    this.activeInterior = id;
    this.onForecourt = false;
    this.ridingPony = false;
    this.showFullCutaway = false;
    this.cb.onZoomChange(false);
    this.cb.onInteriorChange?.(true);
    this.player.x = 44;
    this.player.y = 418;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onStairs = false;
    this.player.facing = 1;
    sfx.pickup();
    this.cb.onToast(`Entered ${INTERIORS[id].name}!`);
  }

  public exitInterior(): void {
    if (!this.activeInterior) return;
    const def = INTERIORS[this.activeInterior];
    this.activeInterior = null;
    this.cb.onInteriorChange?.(false);
    this.player.x = def.returnX;
    this.player.y = def.returnY;
    this.player.vx = 0;
    this.player.vy = 0;
    sfx.pickup();
    this.saveGame();
  }

  public rescuePlayer(): void {
    this.activeInterior = null;
    this.onForecourt = false;
    this.ridingPony = false;
    this.boatCrossing = null;
    this.boatX = 1680;
    this.showFullCutaway = false;
    this.cb.onZoomChange(false);
    this.cb.onInteriorChange?.(false);
    this.player.x = 560;
    this.player.y = 298;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onStairs = false;
    this.player.activeStairId = null;
    this.player.crouching = false;
    this.player.onGround = true;
    sfx.pickup();
    this.cb.onToast('Rescued Pip safely back to the Great Hall! 🛟🏰');
    this.saveGame();
  }

  public togglePonyRide(): void {
    if (!this.flags.hasPony) return;
    if (this.ridingPony) {
      this.ridingPony = false;
      sfx.step();
      this.cb.onToast('Dismounted Bramble the Pony. 🐴');
      return;
    }
    const pxCenter = this.player.x + this.player.w / 2;
    const room = getRoomAt(pxCenter, this.player.y + this.player.h / 2);
    const isOutdoor =
      !this.activeInterior &&
      (this.onForecourt ||
        pxCenter < 80 ||
        pxCenter > 1100 ||
        room.id === 'bailey' ||
        room.id === 'mill' ||
        room.id === 'west_grounds' ||
        room.id === 'hill_fort' ||
        room.id === 'farm' ||
        room.id === 'woods' ||
        room.id === 'island' ||
        room.id === 'market' ||
        room.id === 'guys_cliffe' ||
        room.id === 'leycester_hospital' ||
        room.id === 'st_marys' ||
        room.id === 'kenilworth_fields' ||
        room.id === 'kenilworth');
    if (!isOutdoor) {
      sfx.error();
      this.cb.onToast('Step outside onto the Forecourt or Castle Grounds to ride Bramble! 🐴');
      return;
    }
    this.ridingPony = true;
    sfx.pickup();
    this.cb.onToast('Mounted Bramble the Tudor Pony — giddy-up! 🐴💨');
  }

  public completeJoustRound(score: number): boolean {
    const ctx = this.makeStoryContext();
    if (score > this.flags.joustBestScore) {
      this.flags.joustBestScore = score;
    }
    const won = score >= 6;
    if (won && !this.flags.wonGrandJoust) {
      this.flags.wonGrandJoust = true;
      this.groats += 6;
      this.cb.onGroatsChange(this.groats);
      ctx.addItem(ITEMS.joust_trophy);
      ctx.addClue({
        id: 'clue_grand_joust',
        title: 'Grand Jousting Champion of Warwick',
        text: `Riding Bramble the Tudor Pony in front of Warwick Castle, you defeated all 3 knights (${score}/9 pts) and won the Grand Jousting Champion Cup (+6 Silver Groats)!`,
      });
      sfx.fanfare();
      this.spawnFireworkBurst();
      ctx.toast(`GRAND JOUSTING CHAMPION (${score}/9)! Won the Champion Cup (+6 🪙)! 🏆🐴`);
    } else if (won) {
      sfx.fanfare();
      ctx.toast(`Glorious Joust! Score: ${score}/9 (Best: ${this.flags.joustBestScore}/9) ⚔️🐴`);
    }
    this.syncHud();
    this.saveGame();
    return won;
  }

  public completeStageRound(score: number): boolean {
    const ctx = this.makeStoryContext();
    if (score > this.flags.stageBestScore) {
      this.flags.stageBestScore = score;
    }
    const won = score >= 5;
    if (won && !this.flags.wonStagePlay) {
      this.flags.wonStagePlay = true;
      this.groats += 5;
      this.cb.onGroatsChange(this.groats);
      ctx.removeItem('prop_dun_cow');
      ctx.removeItem('prop_script');
      ctx.removeItem('prop_drum');
      ctx.addItem(ITEMS.wills_quill);
      ctx.addClue({
        id: 'clue_stage_play',
        title: 'Standing Ovation & Young Will’s Quill',
        text: `You ran the backstage cue board (${score}/6) for Master Kempe’s play "The Legend of Guy of Warwick"! Young Will of Stratford gifted you his lucky goose-feather quill (+5 Silver Groats)!`,
      });
      sfx.fanfare();
      this.spawnFireworkBurst();
      ctx.toast(`STANDING OVATION (${score}/6)! Young Will gifts you his Lucky Quill (+5 🪙)! 🎭🪶`);
    } else if (won) {
      sfx.fanfare();
      ctx.toast(`Encore Ovation! Score: ${score}/6 (Best: ${this.flags.stageBestScore}/6) 🎭`);
    }
    this.syncHud();
    this.saveGame();
    return won;
  }

  public fastTravelToRoom(roomId: RoomId): boolean {
    const outdoorRooms: RoomId[] = ['bailey', 'mill', 'west_grounds', 'hill_fort', 'farm', 'woods', 'island', 'leycester_hospital', 'market', 'guys_cliffe', 'st_marys', 'kenilworth_fields', 'kenilworth'];
    if (outdoorRooms.includes(roomId) && !this.flags.isMorning) {
      sfx.error();
      this.cb.onToast('Castle grounds open on Day 2 Morning!');
      return false;
    }
    if (roomId === 'priest_hole' && !this.flags.unlockedGrate) {
      sfx.error();
      return false;
    }
    if (roomId === 'kingmaker_vault' && !this.flags.openedVaultWall) {
      sfx.error();
      return false;
    }
    const isOpenAir = outdoorRooms.includes(roomId);
    if (!isOpenAir && !this.discoveredRooms.has(roomId)) {
      sfx.error();
      this.cb.onToast('Explore that castle room on foot first to unlock Fast Travel!');
      return false;
    }

    const spots: Record<RoomId, { x: number; y: number }> = {
      battlements: { x: 164, y: 178 },
      solar: { x: 540, y: 178 },
      ramparts: { x: 856, y: 178 },
      armoury: { x: 172, y: 298 },
      great_hall: { x: 560, y: 298 },
      barbican: { x: 860, y: 298 },
      undercroft: { x: 210, y: 418 },
      priest_hole: { x: 386, y: 418 },
      kitchens: { x: 560, y: 418 },
      courtyard: { x: 890, y: 418 },
      dungeon: { x: 196, y: 534 },
      bailey: { x: 1210, y: 418 },
      mill: { x: 1520, y: 418 },
      west_grounds: { x: -160, y: 418 },
      hill_fort: { x: -500, y: 418 },
      farm: { x: -950, y: 418 },
      woods: { x: -1320, y: 418 },
      island: { x: 1890, y: 418 },
      leycester_hospital: { x: 2300, y: 418 },
      market: { x: 2800, y: 418 },
      guys_cliffe: { x: -1940, y: 418 },
      st_marys: { x: 3200, y: 418 },
      kenilworth_fields: { x: 3740, y: 418 },
      forecourt: { x: 520, y: 418 },
      kingmaker_vault: { x: 460, y: 534 },
      kenilworth: { x: 4140, y: 418 },
    };

    const dest = spots[roomId];
    this.activeInterior = null;
    this.onForecourt = roomId === 'forecourt';
    this.player.x = dest.x;
    this.player.y = dest.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onStairs = false;
    this.player.activeStairId = null;
    this.boatCrossing = null;
    this.boatX = dest.x >= 1790 ? 1798 : 1680;
    this.discoveredRooms.add(roomId);
    this.showFullCutaway = false;
    this.cb.onZoomChange(false);
    sfx.pickup();
    const room = getRoomById(roomId);
    this.cb.onToast(`Fast-traveled to ${room.name}! ⚡`);
    this.saveGame();
    return true;
  }

  public sellMarketGoods(kind: 'rabbit' | 'squirrel' | 'egg'): boolean {
    if (kind === 'rabbit') {
      if (this.flags.caughtRabbits <= 0) {
        sfx.error();
        return false;
      }
      this.flags.caughtRabbits -= 1;
      this.flags.soldGameTotal += 1;
      this.groats += 2;
      this.cb.onGroatsChange(this.groats);
      sfx.pickup();
      this.cb.onToast('Sold Wild Rabbit to Master Geoffrey for +2 Silver Groats! 🪙');
      this.saveGame();
      return true;
    }
    if (kind === 'squirrel') {
      if (this.flags.caughtSquirrels <= 0) {
        sfx.error();
        return false;
      }
      this.flags.caughtSquirrels -= 1;
      this.flags.soldGameTotal += 1;
      this.groats += 1;
      this.cb.onGroatsChange(this.groats);
      sfx.pickup();
      this.cb.onToast('Sold Red Squirrel to Master Geoffrey for +1 Silver Groat! 🪙');
      this.saveGame();
      return true;
    }
    if (this.flags.farmEggs <= 0) {
      sfx.error();
      return false;
    }
    this.flags.farmEggs -= 1;
    this.flags.soldGameTotal += 1;
    this.groats += 1;
    this.cb.onGroatsChange(this.groats);
    sfx.pickup();
    this.cb.onToast('Sold Fresh Farm Egg at Warwick Market for +1 Silver Groat! 🪙');
    this.saveGame();
    return true;
  }

  public buyMarketItem(
    itemId:
      | 'sugarplate'
      | 'mead'
      | 'lute_strings'
      | 'masquerade_attire'
      | 'sweet_seeds'
      | 'lantern'
      | 'ranger_outfit'
      | 'knight_outfit'
  ): boolean {
    const ctx = this.makeStoryContext();
    const catalog = {
      sugarplate: { cost: 2, flag: 'hasSugarplate' as const, item: ITEMS.spiced_sugarplate },
      mead: { cost: 2, flag: 'hasHoneyedMead' as const, item: ITEMS.honeyed_mead },
      lute_strings: { cost: 2, flag: 'hasLuteStrings' as const, item: ITEMS.lute_strings },
      masquerade_attire: { cost: 3, flag: 'hasMasqueradeAttire' as const, item: ITEMS.masquerade_attire },
      sweet_seeds: { cost: 2, flag: 'hasSweetSeeds' as const, item: ITEMS.sweet_seeds },
      lantern: { cost: 3, flag: 'hasLantern' as const, item: ITEMS.tudor_lantern },
      ranger_outfit: { cost: 3, flag: 'hasRangerOutfit' as const, item: ITEMS.ranger_outfit },
      knight_outfit: { cost: 4, flag: 'hasKnightOutfit' as const, item: ITEMS.knight_outfit },
    }[itemId];

    if (this.flags[catalog.flag]) return false;
    if (this.groats < catalog.cost) {
      sfx.error();
      ctx.toast(`Need ${catalog.cost} Silver Groats 🪙 — sell game/eggs or collect Groats!`);
      return false;
    }
    this.groats -= catalog.cost;
    this.cb.onGroatsChange(this.groats);
    this.flags[catalog.flag] = true;
    if (itemId === 'ranger_outfit') this.flags.equippedOutfit = 'ranger';
    if (itemId === 'knight_outfit') this.flags.equippedOutfit = 'knight';
    ctx.addItem(catalog.item);
    sfx.secret();
    ctx.toast(`Bought ${catalog.item.name}! ${catalog.item.icon}`);
    this.syncHud();
    this.saveGame();
    return true;
  }

  public equipOutfit(outfit: PipOutfit): void {
    this.flags.equippedOutfit = outfit;
    sfx.pickup();
    const names: Record<PipOutfit, string> = {
      default: 'Castle Page Tunic 🧥',
      masquerade: 'Royal Masquerade Attire 🎭',
      ranger: 'Arden Ranger Hood & Cloak 🏹',
      knight: "Warwick Knight's Tabard ⚔️",
    };
    this.cb.onToast(`Pip equipped: ${names[outfit]}`);
    this.cb.onInventoryChange([...this.inventory]);
    this.saveGame();
  }

  public startBallNight(): void {
    this.flags.isBallNight = true;
    this.flags.deliveredBallSupplies = true;
    if (this.flags.hasMasqueradeAttire) {
      this.flags.equippedOutfit = 'masquerade';
    }
    this.player.x = 560;
    this.player.y = 298;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onStairs = false;
    sfx.setMood('ball');
    sfx.fanfare();
    this.spawnFireworkBurst();
    this.cb.onToast('Candlelight fills the Great Hall — Queen Elizabeth I’s Masquerade Ball has begun! 🎭🕯️');
    this.syncHud();
    this.saveGame();
  }

  public completeDanceRound(score: number): boolean {
    const ctx = this.makeStoryContext();
    if (score > this.flags.danceBestScore) {
      this.flags.danceBestScore = score;
    }
    const won = score >= 6;
    if (won && !this.flags.wonDance) {
      this.flags.wonDance = true;
      this.groats += 3;
      this.cb.onGroatsChange(this.groats);
      ctx.addClue({
        id: 'clue_royal_pavane',
        title: 'Master of the Royal Pavane',
        text: `You danced the Tudor Pavane (${score}/10) before Queen Elizabeth I at Warwick’s Masquerade Ball and earned +3 Silver Groats!`,
      });
      sfx.fanfare();
      this.spawnFireworkBurst();
      ctx.toast(`BRAVO (${score}/10)! Queen Elizabeth I applauds your Royal Pavane! (+3 🪙) 💃✨`);
    } else if (won) {
      sfx.fanfare();
      ctx.toast(`Graceful Pavane! Score: ${score}/10 (Best: ${this.flags.danceBestScore}/10) 💃`);
    }
    this.syncHud();
    this.saveGame();
    return won;
  }

  public completeTiltingRound(score: number): boolean {
    const ctx = this.makeStoryContext();
    if (score > this.flags.tiltingBestScore) {
      this.flags.tiltingBestScore = score;
    }
    const won = score >= 4;
    if (won && !this.flags.wonTilting) {
      this.flags.wonTilting = true;
      this.groats += 4;
      this.cb.onGroatsChange(this.groats);
      ctx.addItem(ITEMS.squire_plume);
      ctx.addClue({
        id: 'clue_tilting_champ',
        title: 'Champion of the Tilting Lists',
        text: `You speared ${score}/6 golden rings in Sir Reginald’s Royal Ring-Tilting Tournament and won the Squire’s Golden Plume (+4 Silver Groats)!`,
      });
      sfx.fanfare();
      this.spawnFireworkBurst();
      ctx.toast(`CHAMPION LANCER (${score}/6)! Won the Squire’s Golden Plume (+4 🪙)! 🐴🪶`);
    } else if (won) {
      sfx.fanfare();
      ctx.toast(`Splendid tilting! Score: ${score}/6 (Best: ${this.flags.tiltingBestScore}/6) 🐴`);
    }
    this.syncHud();
    this.saveGame();
    return won;
  }

  public completeArcheryRound(score: number): boolean {
    const ctx = this.makeStoryContext();
    if (score > this.flags.archeryBestScore) {
      this.flags.archeryBestScore = score;
    }
    const won = score >= 20;
    if (won && !this.flags.wonArchery) {
      this.flags.wonArchery = true;
      ctx.addItem(ITEMS.golden_arrow);
      ctx.addClue({
        id: 'clue_archery_champ',
        title: 'Champion Archer of Warwick',
        text: `You scored ${score}/30 at Master Rowan's Royal Tudor Archery Butts and won the Golden Arrow Trophy!`,
      });
      sfx.fanfare();
      this.spawnFireworkBurst();
      ctx.toast(`BULLSEYE CHAMPION (${score}/30)! Won the Golden Arrow Trophy! 🏹✨`);
    } else if (won) {
      sfx.fanfare();
      ctx.toast(`Splendid shooting, Pip! Score: ${score}/30 (Best: ${this.flags.archeryBestScore}/30) 🏹`);
    }
    this.saveGame();
    return won;
  }

  public completeFusePuzzle(): void {
    const ctx = this.makeStoryContext();
    this.flags.repairedFireworks = true;
    ctx.addClue({
      id: 'clue_fireworks_repaired',
      title: 'Master Pyrotechnician',
      text: 'You repaired Master Ignis’s sabotaged copper fuse panel! Tonight’s 1572 fireworks over the Avon will be doubly grand!',
    });
    sfx.fanfare();
    ctx.toast('Fireworks Fuse Repaired! Grand Double Fireworks Ready! 🎆');
  }

  public attemptCipher(selectedIds: string[]): boolean {
    const ok = CIPHER_SOLUTION.every((id, idx) => selectedIds[idx] === id);
    if (!ok) {
      sfx.error();
      return false;
    }

    const ctx = this.makeStoryContext();
    this.flags.openedCipherChest = true;
    ctx.addItem(ITEMS.spy_note);
    ctx.addClue({
      id: 'clue_spy_note',
      title: 'Coded Spy Note',
      text: '"The Signet lies in the Priest-Hole behind the Undercroft grate. Pull the Loose Sconce by the Red Tapestry in the Armoury to slide open the inner stone wall!"',
    });
    sfx.secret();
    ctx.toast('Cipher Unlocked! Found Coded Spy Note 📜');
    return true;
  }

  private updateCamera(dt: number): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let targetZoom: number;
    let targetX: number;
    let targetY: number;

    if (this.activeInterior) {
      // Match the exact same punchy gameplay zoom as outdoor/castle play and follow Pip smoothly!
      const isMobilePortrait = vw < 640 && vh > vw;
      const isMobileLandscape = vh < 500;
      if (isMobilePortrait) {
        targetZoom = Math.max(2.05, Math.min(vw / 175, 2.85));
      } else if (isMobileLandscape) {
        targetZoom = Math.max(2.15, Math.min(vh / 150, 2.85));
      } else {
        targetZoom = Math.max(2.2, Math.min(Math.min(vw / 300, vh / 200), 3.2));
      }
      const def = INTERIORS[this.activeInterior];
      const intW = def.width ?? 380;
      const intTop = def.topY ?? 180;
      const intBot = def.bottomY ?? 458;
      const halfW = vw / (2 * targetZoom);
      const halfH = vh / (2 * targetZoom);
      targetX = this.player.x + this.player.w / 2;
      // Anchor Pip ~65% down the viewport so tall architecture & upper floors get more screen space
      targetY = this.player.y + this.player.h / 2 - halfH * 0.3;
      targetX = halfW >= intW / 2 ? intW / 2 : Math.max(halfW, Math.min(intW - halfW, targetX));
      targetY =
        halfH >= (intBot - intTop) / 2
          ? (intTop + intBot) / 2
          : Math.max(intTop + halfH, Math.min(intBot - halfH, targetY));
    } else if (this.showFullCutaway) {
      // Show a comfortable regional slice (~1080px wide) centered near Pip so the map stays readable as it grows!
      const totalW = WORLD_WIDTH - WORLD_MIN_X;
      const sliceW = 1080;
      const fitZoom = Math.min((vw - 24) / sliceW, (vh - 110) / WORLD_HEIGHT);
      targetZoom = Math.max(0.36, Math.min(fitZoom * this.mapZoomScale, 3.2));
      targetX = WORLD_MIN_X + totalW / 2 + this.mapPanX;
      targetY = WORLD_HEIGHT / 2 - 4 + this.mapPanY;
    } else {
      // Closer, punchier zoom — especially on mobile portrait & landscape!
      const isMobilePortrait = vw < 640 && vh > vw;
      const isMobileLandscape = vh < 500;
      if (isMobilePortrait) {
        targetZoom = Math.max(2.05, Math.min(vw / 175, 2.85));
      } else if (isMobileLandscape) {
        targetZoom = Math.max(2.15, Math.min(vh / 150, 2.85));
      } else {
        targetZoom = Math.max(2.2, Math.min(Math.min(vw / 300, vh / 200), 3.2));
      }

      const halfW = vw / (2 * targetZoom);
      const halfH = vh / (2 * targetZoom);
      targetX = this.player.x + this.player.w / 2;
      // Anchor Pip ~65% down the viewport so castle towers, roofs & sky get more vertical room
      targetY = this.player.y + this.player.h / 2 - halfH * 0.3;
      const isInsideCastle = !this.onForecourt && targetX >= 80 && targetX <= 1100;
      if (isInsideCastle) {
        // Containerise Warwick Castle cutaway camera (never peek outside castle walls into Bailey/Gardens!)
        const cLeft = 56;
        const cRight = 1124;
        targetX = halfW >= (cRight - cLeft) / 2
          ? (cLeft + cRight) / 2
          : Math.max(cLeft + halfW, Math.min(cRight - halfW, targetX));
      } else {
        targetX = Math.max(WORLD_MIN_X + halfW, Math.min(WORLD_WIDTH - halfW, targetX));
      }
      targetY = Math.max(halfH, Math.min(WORLD_HEIGHT - halfH, targetY));
    }

    const smooth = Math.min(1, dt * 7);
    this.zoom += (targetZoom - this.zoom) * smooth;
    this.cameraX += (targetX - this.cameraX) * smooth;
    this.cameraY += (targetY - this.cameraY) * smooth;
  }

  private spawnFireworkBurst(silent = false): void {
    const colors = ['#f5c851', '#ff5964', '#5ce1e6', '#b8ff70', '#ff9f43'];
    const fx = 110 + Math.random() * 960;
    const fy = 26 + Math.random() * 44;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const particles = [];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + Math.random() * 0.2;
      const speed = 28 + Math.random() * 42;
      particles.push({
        x: fx,
        y: fy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.9 + Math.random() * 0.5,
        maxLife: 1.4,
        color,
      });
    }
    this.fireworks.push({
      x: fx,
      y: fy,
      vx: 0,
      vy: 0,
      exploded: true,
      color,
      particles,
    });
    if (!silent) {
      sfx.firework();
    }
  }

  private updateFireworks(dt: number): void {
    // Only launch continuous sky fireworks during Night Victory or after Day 2 Arrival
    const showFireworks =
      (this.flags.mysterySolved && !this.flags.isMorning) || this.flags.day2Complete;
    if (showFireworks) {
      this.fireworkTimer -= dt;
      if (this.fireworkTimer <= 0) {
        // Keep background fireworks silent so they never interrupt the calm lute soundtrack!
        this.spawnFireworkBurst(true);
        if (this.flags.repairedFireworks) {
          this.spawnFireworkBurst(true);
        }
        this.fireworkTimer = this.flags.repairedFireworks ? 0.55 + Math.random() * 0.6 : 0.75 + Math.random() * 0.9;
      }
    }

    for (const fw of this.fireworks) {
      for (const p of fw.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 35 * dt;
        p.life -= dt;
      }
      fw.particles = fw.particles.filter((p) => p.life > 0);
    }
    this.fireworks = this.fireworks.filter((fw) => fw.particles.length > 0);
  }

  private syncHud(): void {
    const room = getRoomAt(
      this.player.x + this.player.w / 2,
      this.player.y + this.player.h / 2
    );
    this.currentRoomName = room.name;
    this.cb.onRoomChange(room.name);
    this.lastObjective = getCurrentObjective(this.flags);
    this.cb.onObjectiveChange(this.lastObjective);
    this.cb.onInventoryChange([...this.inventory]);
    this.cb.onCluesChange([...this.clues]);
    this.cb.onHistoryChange(HISTORY_CARDS.filter((c) => this.collectedHistoryIds.has(c.id)));
    this.cb.onGroatsChange(this.groats);
    this.cb.onGearChange(this.flags.hasSlingshot);
    this.cb.onInteriorChange?.(Boolean(this.activeInterior));
  }

  private updateMusicMood(roomId: RoomId): void {
    if (this.flags.isBallNight && roomId === 'great_hall') {
      sfx.setMood('ball');
    } else if (roomId === 'market') {
      sfx.setMood('market');
    } else if (
      roomId === 'undercroft' ||
      roomId === 'dungeon' ||
      roomId === 'priest_hole' ||
      roomId === 'kingmaker_vault' ||
      roomId === 'guys_cliffe'
    ) {
      sfx.setMood('dungeon');
    } else if (
      roomId === 'forecourt' ||
      roomId === 'bailey' ||
      roomId === 'mill' ||
      roomId === 'west_grounds' ||
      roomId === 'hill_fort' ||
      roomId === 'farm' ||
      roomId === 'woods' ||
      roomId === 'island' ||
      roomId === 'leycester_hospital' ||
      roomId === 'st_marys' ||
      roomId === 'kenilworth_fields' ||
      roomId === 'kenilworth'
    ) {
      sfx.setMood('grounds');
    } else {
      sfx.setMood('court');
    }
  }

  private render(): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    renderWorld(this.ctx, vw, vh, {
      player: this.player,
      npcs: this.npcs,
      wildlife: this.wildlife,
      crates: this.crates,
      flags: this.flags,
      collectedHistoryIds: this.collectedHistoryIds,
      collectedGroatIds: this.collectedGroatIds,
      pebbles: this.pebbles,
      bookcaseSlide: this.bookcaseSlide,
      time: this.time,
      cameraX: this.cameraX,
      cameraY: this.cameraY,
      zoom: this.zoom,
      showFullCutaway: this.showFullCutaway,
      roomFacadeAlpha: this.roomFacadeAlpha,
      nearbyTarget: this.nearbyTarget,
      fireworks: this.fireworks,
      boatX: this.boatX,
      sailing: Boolean(this.boatCrossing),
      companion: this.companionActive
        ? { x: this.companionX, y: this.companionY, facing: this.companionFacing }
        : null,
      onForecourt: this.onForecourt,
      ridingPony: this.ridingPony,
      activeInterior: this.activeInterior,
    });
  }
}
