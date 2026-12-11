export type PipOutfit = 'default' | 'masquerade' | 'ranger' | 'knight';

export type InteriorId =
  | 'guys_cave'
  | 'mill_house'
  | 'farm_barn'
  | 'kenilworth_hall'
  | 'leycester_courtyard'
  | 'st_marys_chapel';

export type RoomId =
  | 'battlements'
  | 'solar'
  | 'armoury'
  | 'great_hall'
  | 'undercroft'
  | 'kitchens'
  | 'priest_hole'
  | 'dungeon'
  | 'courtyard'
  | 'barbican'
  | 'ramparts'
  | 'bailey'
  | 'mill'
  | 'west_grounds'
  | 'hill_fort'
  | 'farm'
  | 'woods'
  | 'island'
  | 'market'
  | 'guys_cliffe'
  | 'leycester_hospital'
  | 'st_marys'
  | 'kenilworth_fields'
  | 'forecourt'
  | 'kingmaker_vault'
  | 'kenilworth';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Platform extends Rect {
  oneWay?: boolean;
  style?:
    | 'stone'
    | 'wood'
    | 'rafter'
    | 'table'
    | 'crate'
    | 'battlement'
    | 'secret_door'
    | 'branch'
    | 'roof_eave'
    | 'window_ledge'
    | 'awning'
    | 'grass_ledge'
    | 'hay'
    | 'sandstone';
  solidFlag?: string; // If set, platform is solid ONLY when this flag is false (e.g. secret door)
}

export interface PushCrate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minX: number;
  maxX: number;
  roomId: RoomId;
}

export interface PressurePlate {
  id: string;
  x: number;
  y: number;
  w: number;
  roomId: RoomId;
  flag: keyof GameFlags;
  label: string;
}

export interface Staircase {
  id: string;
  bottomX: number;
  bottomY: number;
  topX: number;
  topY: number;
  style: 'stone' | 'oak';
  steps: number;
}

export interface RoomDef {
  id: RoomId;
  name: string;
  subtitle: string;
  bounds: Rect;
  wallColor: string;
  wallAccent: string;
  floorColor: string;
  ambientLight: string;
  torches: Array<{ x: number; y: number }>;
  decor: Array<{
    kind:
      | 'tapestry'
      | 'hearth'
      | 'banquet_table'
      | 'stained_glass'
      | 'four_poster'
      | 'armour_stand'
      | 'weapon_rack'
      | 'cauldron'
      | 'spit'
      | 'herbs'
      | 'barrel'
      | 'crate'
      | 'rockets'
      | 'bell'
      | 'brazier'
      | 'arch'
      | 'bookshelf'
      | 'banner'
      | 'cell_bars'
      | 'chains'
      | 'fountain'
      | 'topiary'
      | 'portcullis_winch'
      | 'beacon'
      | 'page_bed'
      | 'pavilion'
      | 'forge'
      | 'waterwheel'
      | 'mill_house'
      | 'barge'
      | 'mews'
      | 'rose_arbour'
      | 'willow'
      | 'ruin_arch'
      | 'merchant_stall'
      | 'hill_watchtower'
      | 'palisade'
      | 'barn'
      | 'haystack'
      | 'oak_tree'
      | 'stone_bridge'
      | 'market_cross'
      | 'bakery_stall'
      | 'tailor_stall'
      | 'order_board'
      | 'sandstone_cliff'
      | 'hermit_chapel'
      | 'cave_grotto'
      | 'kenilworth_causeway'
      | 'kenilworth_gatehouse'
      | 'leycester_westgate'
      | 'leycester_hospital'
      | 'st_marys_church'
      | 'wheat_field'
      | 'country_milestone';
    x: number;
    y: number;
    w?: number;
    h?: number;
    color?: string;
  }>;
}

export type SpriteId =
  | 'pip'
  | 'earl'
  | 'herald'
  | 'eleanor'
  | 'barnaby'
  | 'martha'
  | 'ignis'
  | 'raven'
  | 'cat'
  | 'tom'
  | 'giles'
  | 'flora'
  | 'spy'
  | 'peacock'
  | 'hal'
  | 'ned'
  | 'queen'
  | 'archer'
  | 'falconer'
  | 'falcon'
  | 'pedlar'
  | 'owen'
  | 'farmer'
  | 'pig'
  | 'sheep'
  | 'chicken'
  | 'squirrel'
  | 'rabbit'
  | 'deer'
  | 'boar'
  | 'merchant'
  | 'baker'
  | 'tailor'
  | 'minstrel'
  | 'mask_red'
  | 'mask_green'
  | 'mask_violet'
  | 'knight'
  | 'hermit'
  | 'stablemaster'
  | 'pony'
  | 'actor'
  | 'young_will'
  | 'brethren'
  | 'dean';

export interface NPC {
  id: string;
  name: string;
  role: string;
  sprite: SpriteId;
  x: number;
  y: number;
  facing: 1 | -1;
  patrolMinX?: number;
  patrolMaxX?: number;
  patrolSpeed?: number;
  roomId: RoomId;
}

export interface Hotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  roomId: RoomId;
  kind: 'item' | 'chest' | 'lever' | 'bell' | 'grate' | 'signet' | 'clue';
  icon?: string;
  hiddenUntilFlag?: string;
  removedWhenFlag?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Clue {
  id: string;
  title: string;
  text: string;
}

export interface HistoryCard {
  id: string;
  title: string;
  year: string;
  fact: string;
  x: number;
  y: number;
  roomId: RoomId;
}

export interface SilverGroat {
  id: string;
  x: number;
  y: number;
  roomId: RoomId;
}

export interface SlingshotTarget {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  roomId: RoomId;
  flag: keyof GameFlags;
  rewardText: string;
}

export interface PebbleProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export interface WildlifeAnimal {
  id: string;
  kind: 'pig' | 'sheep' | 'chicken' | 'squirrel' | 'rabbit' | 'deer' | 'boar';
  name: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  facing: 1 | -1;
  roomId: RoomId;
  catchable: boolean;
  stunTimer: number;   // > 0 when flushed by Slingshot pebble!
  respawnTimer: number; // > 0 after being caught by Aurora
}

export interface DialogueChoice {
  label: string;
  next?: string;
  action?: () => void;
}

export interface DialogueNode {
  speaker: string;
  role: string;
  sprite: SpriteId;
  text: string;
  choices: DialogueChoice[];
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  onStairs: boolean;
  crouching: boolean;
  activeStairId: string | null;
  stairProgress: number; // 0 = bottom, 1 = top
  coyoteTimer: number;
  jumpBufferTimer: number;
  animTime: number;
  stepTimer: number;
}

export interface Firework {
  x: number;
  y: number;
  vx: number;
  vy: number;
  exploded: boolean;
  color: string;
  particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    color: string;
  }>;
}

export interface GameFlags {
  metEarl: boolean;
  askedMartha: boolean;
  foundSaffron: boolean;
  gotHerring: boolean;
  fedRaven: boolean;
  gotTurretKey: boolean;
  heardBearClue: boolean;
  heardRoseClue: boolean;
  heardPeacockClue: boolean;
  openedCipherChest: boolean;
  pulledSconce: boolean;
  unlockedGrate: boolean;
  foundSignet: boolean;
  act1Complete: boolean;
  foundClasp: boolean;
  foundDungeonKey: boolean;
  freedTom: boolean;
  gotFlintFuse: boolean;
  confrontedSpy: boolean;
  litBeacon: boolean;
  undercroftPlatePressed: boolean;
  barbicanPlatePressed: boolean;
  bookcaseOpened: boolean;
  foundRoseBrooch: boolean;
  repairedFireworks: boolean;
  isMorning: boolean;
  foundGatePin: boolean;
  repairedOuterGate: boolean;
  foundFeastBasket: boolean;
  deliveredFeast: boolean;
  day2Complete: boolean;
  wonArchery: boolean;
  archeryBestScore: number;
  presentedBrooch: boolean;
  metQueen: boolean;
  foundFalconLure: boolean;
  rescuedFalcon: boolean;
  returnedFalcon: boolean;
  trainedFalcon: boolean;
  falconBestScore: number;
  foundYewBranch: boolean;
  hasSatchel: boolean;
  hasSlingshot: boolean;
  hasClimbingBoots: boolean;
  hasSpyglass: boolean;
  hitWestTarget: boolean;
  hitBaileyTarget: boolean;
  hitIslandTarget: boolean;
  hitHillTarget: boolean;
  blewHillHorn: boolean;
  caughtSquirrels: number;
  caughtRabbits: number;
  foundAvonMedallion: boolean;
  farmEggs: number;
  soldGameTotal: number;
  hasSugarplate: boolean;
  hasHoneyedMead: boolean;
  hasLuteStrings: boolean;
  hasMasqueradeAttire: boolean;
  hasSweetSeeds: boolean;
  deliveredBallSupplies: boolean;
  isBallNight: boolean;
  wonDance: boolean;
  danceBestScore: number;
  inspectedMaskRed: boolean;
  inspectedMaskGreen: boolean;
  inspectedMaskViolet: boolean;
  unmaskedSaboteur: boolean;
  ballFinaleComplete: boolean;
  isDay3: boolean;
  wonTilting: boolean;
  tiltingBestScore: number;
  foundSilkSail: boolean;
  foundDragonLantern: boolean;
  launchedRiverPageant: boolean;
  day3Complete: boolean;
  hasLantern: boolean;
  solvedHermitRiddle: boolean;
  foundGuysShield: boolean;
  hasRangerOutfit: boolean;
  hasKnightOutfit: boolean;
  equippedOutfit: PipOutfit;
  foundStableOats: boolean;
  foundBridle: boolean;
  hasPony: boolean;
  wonGrandJoust: boolean;
  joustBestScore: number;
  foundPropDunCow: boolean;
  foundPropScript: boolean;
  foundPropDrum: boolean;
  wonStagePlay: boolean;
  stageBestScore: number;
  openedVaultWall: boolean;
  hitVaultBell: boolean;
  foundKingmakerSeal: boolean;
  spottedAmbush: boolean;
  droppedKenilworthBridge: boolean;
  sentAuroraSignal: boolean;
  kenilworthComplete: boolean;
  foundMillStash: boolean;
  signedKenilworthBook: boolean;
  visitedLeycester: boolean;
  rangStMarysBells: boolean;
  inspectedBeauchampTomb: boolean;
  inspectedThomasTomb: boolean;
  inspectedNormanCrypt: boolean;
  inspectedStainedGlass: boolean;
  stMarysHeritageComplete: boolean;
  mysterySolved: boolean;
  rangBell: boolean;
  petCat: boolean;
}
