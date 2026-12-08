import { Hotspot, NPC, Platform, PressurePlate, PushCrate, RoomDef, RoomId, Staircase } from './types';

export const WORLD_WIDTH = 1760;
export const WORLD_HEIGHT = 610;

export const CASTLE_LEFT = 80;
export const CASTLE_RIGHT = 1100;
export const CASTLE_TOP = 92;
export const CASTLE_BOTTOM = 452;

export const ROOMS: RoomDef[] = [
  {
    id: 'battlements',
    name: "Guy's Tower Battlements",
    subtitle: 'West Watch & Bell-Loft',
    bounds: { x: 92, y: 92, w: 316, h: 108 },
    wallColor: '#2a2235',
    wallAccent: '#3c314b',
    floorColor: '#594f5e',
    ambientLight: 'rgba(130, 150, 210, 0.08)',
    torches: [{ x: 186, y: 172 }],
    decor: [
      { kind: 'brazier', x: 186, y: 198 },
      { kind: 'bell', x: 300, y: 118 },
      { kind: 'banner', x: 378, y: 136, color: '#a82834' },
    ],
  },
  {
    id: 'solar',
    name: "The Queen's Solar",
    subtitle: 'Royal State Chamber',
    bounds: { x: 422, y: 100, w: 326, h: 100 },
    wallColor: '#48222e',
    wallAccent: '#5f2e3d',
    floorColor: '#6b452b',
    ambientLight: 'rgba(255, 195, 110, 0.12)',
    torches: [
      { x: 450, y: 144 },
      { x: 668, y: 144 },
    ],
    decor: [
      { kind: 'stained_glass', x: 548, y: 110, w: 48, h: 58 },
      { kind: 'four_poster', x: 464, y: 144, w: 70, h: 56 },
      { kind: 'tapestry', x: 682, y: 124, w: 22, h: 48, color: '#2b4d82' },
    ],
  },
  {
    id: 'ramparts',
    name: 'Barbican Watch Ramparts',
    subtitle: 'East Gatehouse Beacon',
    bounds: { x: 762, y: 92, w: 326, h: 108 },
    wallColor: '#282236',
    wallAccent: '#3a324d',
    floorColor: '#594f5e',
    ambientLight: 'rgba(140, 160, 220, 0.08)',
    torches: [{ x: 804, y: 172 }],
    decor: [
      { kind: 'banner', x: 786, y: 136, color: '#2b4d82' },
      { kind: 'beacon', x: 938, y: 146 },
    ],
  },
  {
    id: 'armoury',
    name: 'The Tudor Armoury',
    subtitle: 'Guardroom & Munitions',
    bounds: { x: 92, y: 212, w: 316, h: 108 },
    wallColor: '#36303b',
    wallAccent: '#484050',
    floorColor: '#5b525c',
    ambientLight: 'rgba(255, 170, 95, 0.1)',
    torches: [
      { x: 184, y: 254 },
      { x: 382, y: 254 },
    ],
    decor: [
      { kind: 'tapestry', x: 254, y: 222, w: 34, h: 54, color: '#9e2632' },
      { kind: 'armour_stand', x: 320, y: 280 },
      { kind: 'armour_stand', x: 356, y: 280 },
      { kind: 'weapon_rack', x: 198, y: 236, w: 42, h: 38 },
      { kind: 'crate', x: 192, y: 294, w: 46, h: 26 },
      { kind: 'crate', x: 246, y: 268, w: 54, h: 52 },
    ],
  },
  {
    id: 'great_hall',
    name: 'The Great Hall',
    subtitle: 'Prepared for Queen Elizabeth I',
    bounds: { x: 422, y: 212, w: 326, h: 108 },
    wallColor: '#483027',
    wallAccent: '#5f4034',
    floorColor: '#69472e',
    ambientLight: 'rgba(255, 190, 100, 0.15)',
    torches: [
      { x: 446, y: 252 },
      { x: 642, y: 252 },
    ],
    decor: [
      { kind: 'page_bed', x: 426, y: 304, w: 26, h: 16 },
      { kind: 'hearth', x: 452, y: 266, w: 54, h: 54 },
      { kind: 'banner', x: 522, y: 218, color: '#a82834' },
      { kind: 'banner', x: 566, y: 218, color: '#2b4d82' },
      { kind: 'banner', x: 610, y: 218, color: '#a82834' },
      { kind: 'banquet_table', x: 514, y: 296, w: 116, h: 24 },
    ],
  },
  {
    id: 'barbican',
    name: 'The Barbican Gatehouse',
    subtitle: 'Portcullis Winch & Royal Approach',
    bounds: { x: 762, y: 212, w: 326, h: 108 },
    wallColor: '#37313d',
    wallAccent: '#494152',
    floorColor: '#564e5c',
    ambientLight: 'rgba(255, 175, 100, 0.1)',
    torches: [
      { x: 792, y: 254 },
      { x: 984, y: 254 },
    ],
    decor: [
      { kind: 'portcullis_winch', x: 886, y: 226, w: 70, h: 42 },
      { kind: 'crate', x: 816, y: 294, w: 46, h: 26 },
      { kind: 'banner', x: 834, y: 222, color: '#a82834' },
      { kind: 'armour_stand', x: 966, y: 280 },
    ],
  },
  {
    id: 'undercroft',
    name: 'The Undercroft Vault',
    subtitle: 'Norman Cellars & Fireworks Store',
    bounds: { x: 92, y: 332, w: 248, h: 108 },
    wallColor: '#272933',
    wallAccent: '#363a48',
    floorColor: '#464954',
    ambientLight: 'rgba(255, 150, 80, 0.11)',
    torches: [
      { x: 186, y: 374 },
      { x: 306, y: 374 },
    ],
    decor: [
      { kind: 'arch', x: 176, y: 344, w: 68, h: 96 },
      { kind: 'arch', x: 254, y: 344, w: 68, h: 96 },
      { kind: 'barrel', x: 192, y: 416 },
      { kind: 'barrel', x: 210, y: 416 },
      { kind: 'rockets', x: 274, y: 404 },
    ],
  },
  {
    id: 'priest_hole',
    name: 'The Secret Priest-Hole',
    subtitle: 'Hidden Chamber Beneath the Hearth',
    bounds: { x: 350, y: 332, w: 86, h: 108 },
    wallColor: '#201a27',
    wallAccent: '#2f2639',
    floorColor: '#3f3947',
    ambientLight: 'rgba(245, 200, 81, 0.12)',
    torches: [{ x: 394, y: 370 }],
    decor: [{ kind: 'crate', x: 382, y: 418, w: 28, h: 22 }],
  },
  {
    id: 'kitchens',
    name: 'The Great Kitchens',
    subtitle: 'Royal Banquet Preparations',
    bounds: { x: 446, y: 332, w: 302, h: 108 },
    wallColor: '#432d25',
    wallAccent: '#583c31',
    floorColor: '#59483e',
    ambientLight: 'rgba(255, 165, 80, 0.14)',
    torches: [
      { x: 466, y: 372 },
      { x: 650, y: 372 },
    ],
    decor: [
      { kind: 'spit', x: 472, y: 404, w: 56, h: 36 },
      { kind: 'cauldron', x: 616, y: 412 },
      { kind: 'herbs', x: 548, y: 334, w: 80, h: 18 },
      { kind: 'barrel', x: 452, y: 416 },
    ],
  },
  {
    id: 'courtyard',
    name: 'The Peacock Courtyard',
    subtitle: 'Moonlit Tudor Gardens & Fountain',
    bounds: { x: 762, y: 332, w: 326, h: 108 },
    wallColor: '#1f2536',
    wallAccent: '#2b344a',
    floorColor: '#39523b',
    ambientLight: 'rgba(130, 175, 225, 0.1)',
    torches: [
      { x: 786, y: 378 },
      { x: 978, y: 378 },
    ],
    decor: [
      { kind: 'topiary', x: 804, y: 388, w: 48, h: 52 },
      { kind: 'fountain', x: 868, y: 412, w: 56, h: 28 },
      { kind: 'topiary', x: 938, y: 396, w: 34, h: 44 },
    ],
  },
  {
    id: 'dungeon',
    name: "Caesar's Tower Dungeon",
    subtitle: 'Deep Norman Cells & Oubliette',
    bounds: { x: 92, y: 452, w: 316, h: 104 },
    wallColor: '#1e2129',
    wallAccent: '#2b2f3b',
    floorColor: '#383c47',
    ambientLight: 'rgba(255, 145, 70, 0.09)',
    torches: [
      { x: 186, y: 492 },
      { x: 376, y: 492 },
    ],
    decor: [
      { kind: 'arch', x: 196, y: 464, w: 72, h: 92 },
      { kind: 'chains', x: 224, y: 464 },
      { kind: 'chains', x: 356, y: 464 },
      { kind: 'cell_bars', x: 294, y: 452, w: 10, h: 104 },
      { kind: 'barrel', x: 204, y: 532 },
    ],
  },
  // ---- Day 2 Sunlit Warwick Castle Grounds (East of Barbican) ----
  {
    id: 'bailey',
    name: "Outer Bailey & Ethelfleda's Mound",
    subtitle: 'Tournament Pavilion & Castle Forge',
    bounds: { x: 1100, y: 200, w: 320, h: 240 },
    wallColor: '#2d4732',
    wallAccent: '#3d6143',
    floorColor: '#3d6338',
    ambientLight: 'rgba(255, 235, 160, 0.08)',
    torches: [],
    decor: [
      { kind: 'forge', x: 1132, y: 400, w: 46, h: 40 },
      { kind: 'pavilion', x: 1226, y: 368, w: 86, h: 72 },
      { kind: 'banner', x: 1364, y: 382, color: '#a82834' },
    ],
  },
  {
    id: 'mill',
    name: 'The Avon Castle Mill & Wharf',
    subtitle: 'Waterwheel & Royal Provision Barge',
    bounds: { x: 1420, y: 200, w: 320, h: 240 },
    wallColor: '#28404a',
    wallAccent: '#355663',
    floorColor: '#5c4734',
    ambientLight: 'rgba(255, 235, 160, 0.08)',
    torches: [],
    decor: [
      { kind: 'mill_house', x: 1468, y: 344, w: 96, h: 96 },
      { kind: 'waterwheel', x: 1584, y: 416 },
      { kind: 'barge', x: 1650, y: 432, w: 72, h: 20 },
    ],
  },
];

export const PLATFORMS: Platform[] = [
  // Outer castle walls (left & Barbican east wall with Day 2 Grounds Gate at y=394..440!)
  { x: 80, y: 80, w: 12, h: 492, style: 'stone' },
  { x: 1088, y: 80, w: 12, h: 314, style: 'stone' },
  // Castle Grounds Gate (opens when Pip wakes up on Day 2 Morning!)
  { x: 1088, y: 394, w: 12, h: 46, style: 'secret_door', solidFlag: 'isMorning' },
  // Far-east riverbank boundary at edge of Avon Mill Wharf
  { x: 1740, y: 200, w: 12, h: 252, style: 'stone' },

  // Roof ceiling over Queen's Solar (Battlements & Ramparts are open to the sky!)
  { x: 408, y: 88, w: 354, h: 12, style: 'stone' },

  // Ground foundation slab (y = 440..452) extending all the way through the Outer Grounds!
  { x: 136, y: 440, w: 1616, h: 12, style: 'stone' },
  { x: 92, y: 440, w: 44, h: 6, oneWay: true, style: 'stone' },

  // Caesar's Tower Dungeon bottom floor & right wall
  { x: 80, y: 556, w: 342, h: 16, style: 'stone' },
  { x: 408, y: 452, w: 14, h: 104, style: 'stone' },
  // Dungeon cell door bars (solid until freedTom === true)
  { x: 294, y: 452, w: 10, h: 56, style: 'stone' },
  { x: 294, y: 508, w: 10, h: 48, style: 'secret_door', solidFlag: 'freedTom' },

  // Floor between Story 2 & Story 3 (y = 200..212)
  // Openings: West x=92..136 | East Keep x=702..748 | Barbican x=1042..1088
  { x: 136, y: 200, w: 566, h: 12, style: 'stone' },
  { x: 748, y: 200, w: 294, h: 12, style: 'stone' },
  { x: 92, y: 200, w: 44, h: 6, oneWay: true, style: 'stone' },
  { x: 702, y: 200, w: 46, h: 6, oneWay: true, style: 'wood' },
  { x: 1042, y: 200, w: 46, h: 6, oneWay: true, style: 'wood' },

  // Floor between Story 1 & Story 2 (y = 320..332)
  // Openings: West x=92..136 | East Keep x=702..748 | Barbican x=1042..1088
  { x: 136, y: 320, w: 566, h: 12, style: 'stone' },
  { x: 748, y: 320, w: 294, h: 12, style: 'stone' },
  { x: 92, y: 320, w: 44, h: 6, oneWay: true, style: 'stone' },
  { x: 702, y: 320, w: 46, h: 6, oneWay: true, style: 'wood' },
  { x: 1042, y: 320, w: 46, h: 6, oneWay: true, style: 'stone' },

  // Interior dividing walls with doorways
  // Story 3 West divider (Battlements <-> Queen's Solar) archway at y=156..200
  { x: 408, y: 100, w: 14, h: 56, style: 'stone' },
  // Story 3 East wall (Queen's Solar | Barbican Ramparts — solid exterior keep wall)
  { x: 748, y: 100, w: 14, h: 100, style: 'stone' },

  // Story 2 West divider (Armoury <-> Great Hall) archway at y=274..320
  { x: 408, y: 212, w: 14, h: 62, style: 'stone' },
  // Story 2 East divider (Great Hall <-> Barbican Gatehouse) archway at y=274..320
  { x: 748, y: 212, w: 14, h: 62, style: 'stone' },

  // Story 1 East divider (Great Kitchens <-> Peacock Courtyard) archway at y=394..440
  { x: 748, y: 332, w: 14, h: 62, style: 'stone' },

  // Story 1 Priest-Hole dividers:
  { x: 436, y: 332, w: 10, h: 108, style: 'stone' },
  { x: 340, y: 332, w: 10, h: 62, style: 'stone' },
  { x: 340, y: 394, w: 10, h: 46, style: 'secret_door', solidFlag: 'unlockedGrate' },
  { x: 368, y: 332, w: 10, h: 108, style: 'secret_door', solidFlag: 'pulledSconce' },

  // ---- Interactive / Platforming Ledges (One-Way) ----

  // Battlements: step crate + Belfry timber deck
  { x: 204, y: 174, w: 46, h: 6, oneWay: true, style: 'wood' },
  { x: 256, y: 148, w: 112, h: 6, oneWay: true, style: 'battlement' },

  // Queen's Solar: royal canopy beam
  { x: 464, y: 146, w: 70, h: 6, oneWay: true, style: 'wood' },

  // Barbican Ramparts: step + Beacon deck
  { x: 836, y: 174, w: 46, h: 6, oneWay: true, style: 'wood' },
  { x: 890, y: 148, w: 98, h: 6, oneWay: true, style: 'battlement' },

  // Armoury: crates leading up to the Loose Torch Sconce
  { x: 192, y: 294, w: 46, h: 6, oneWay: true, style: 'crate' },
  { x: 246, y: 268, w: 54, h: 6, oneWay: true, style: 'crate' },

  // Great Hall: banquet table + oak gallery beam
  { x: 514, y: 296, w: 116, h: 6, oneWay: true, style: 'table' },
  { x: 530, y: 264, w: 94, h: 6, oneWay: true, style: 'rafter' },

  // Barbican Gatehouse: crate + Portcullis Winch catwalk (holds Dungeon Iron Key!)
  { x: 816, y: 294, w: 46, h: 6, oneWay: true, style: 'crate' },
  { x: 874, y: 268, w: 94, h: 6, oneWay: true, style: 'rafter' },

  // Great Kitchens: jump puzzle to reach Saffron Tin
  { x: 540, y: 414, w: 62, h: 6, oneWay: true, style: 'table' },
  { x: 472, y: 388, w: 60, h: 6, oneWay: true, style: 'rafter' },
  { x: 546, y: 362, w: 94, h: 6, oneWay: true, style: 'rafter' },

  // Peacock Courtyard: fountain rim -> topiary arch -> cloister balcony (holds Silver Clasp!)
  { x: 868, y: 414, w: 56, h: 6, oneWay: true, style: 'stone' },
  { x: 804, y: 388, w: 52, h: 6, oneWay: true, style: 'wood' },
  { x: 866, y: 362, w: 76, h: 6, oneWay: true, style: 'stone' },

  // Day 2 Outer Bailey & Ethelfleda's Mound: forge -> pavilion beam -> Mound crest (holds Forged Winch Pin!)
  { x: 1188, y: 414, w: 54, h: 6, oneWay: true, style: 'wood' },
  { x: 1244, y: 386, w: 68, h: 6, oneWay: true, style: 'rafter' },
  { x: 1316, y: 358, w: 72, h: 6, oneWay: true, style: 'stone' },

  // Day 2 Avon Castle Mill: mill porch -> waterwheel pier -> high grain loft (holds Royal Feast Basket!)
  { x: 1472, y: 414, w: 54, h: 6, oneWay: true, style: 'wood' },
  { x: 1538, y: 386, w: 62, h: 6, oneWay: true, style: 'rafter' },
  { x: 1478, y: 358, w: 78, h: 6, oneWay: true, style: 'rafter' },
];

export const INITIAL_CRATES: PushCrate[] = [
  {
    id: 'undercroft_crate',
    x: 204,
    y: 418,
    w: 22,
    h: 22,
    minX: 180,
    maxX: 312,
    roomId: 'undercroft',
  },
  {
    id: 'barbican_crate',
    x: 804,
    y: 298,
    w: 22,
    h: 22,
    minX: 770,
    maxX: 980,
    roomId: 'barbican',
  },
];

export const PRESSURE_PLATES: PressurePlate[] = [
  {
    id: 'undercroft_plate',
    x: 266,
    y: 437,
    w: 24,
    roomId: 'undercroft',
    flag: 'undercroftPlatePressed',
    label: 'Stone Flagstone',
  },
  {
    id: 'barbican_plate',
    x: 942,
    y: 317,
    w: 24,
    roomId: 'barbican',
    flag: 'barbicanPlatePressed',
    label: 'Gatehouse Flagstone',
  },
];

export const STAIRCASES: Staircase[] = [
  // West Norman Stone Turret Staircases (climb up-left)
  {
    id: 'west_dungeon',
    bottomX: 178,
    bottomY: 556,
    topX: 102,
    topY: 440,
    style: 'stone',
    steps: 14,
  },
  {
    id: 'west_lower',
    bottomX: 178,
    bottomY: 440,
    topX: 102,
    topY: 320,
    style: 'stone',
    steps: 14,
  },
  {
    id: 'west_upper',
    bottomX: 178,
    bottomY: 320,
    topX: 102,
    topY: 200,
    style: 'stone',
    steps: 14,
  },
  // East Keep Grand Tudor Oak Staircases (climb up-right)
  {
    id: 'east_lower',
    bottomX: 660,
    bottomY: 440,
    topX: 736,
    topY: 320,
    style: 'oak',
    steps: 14,
  },
  {
    id: 'east_upper',
    bottomX: 660,
    bottomY: 320,
    topX: 736,
    topY: 200,
    style: 'oak',
    steps: 14,
  },
  // Barbican Wing Staircases (climb up-right)
  {
    id: 'gate_lower',
    bottomX: 1004,
    bottomY: 440,
    topX: 1076,
    topY: 320,
    style: 'stone',
    steps: 14,
  },
  {
    id: 'gate_upper',
    bottomX: 1004,
    bottomY: 320,
    topX: 1076,
    topY: 200,
    style: 'oak',
    steps: 14,
  },
];

export const INITIAL_NPCS: NPC[] = [
  {
    id: 'earl',
    name: 'Earl Ambrose Dudley',
    role: 'Earl of Warwick · Host of the Queen',
    sprite: 'earl',
    x: 492,
    y: 320,
    facing: 1,
    roomId: 'great_hall',
  },
  {
    id: 'herald',
    name: 'Master Cedric',
    role: 'Royal Herald',
    sprite: 'herald',
    x: 642,
    y: 320,
    facing: -1,
    patrolMinX: 626,
    patrolMaxX: 656,
    patrolSpeed: 12,
    roomId: 'great_hall',
  },
  {
    id: 'eleanor',
    name: 'Mistress Eleanor',
    role: 'Lady-in-Waiting',
    sprite: 'eleanor',
    x: 544,
    y: 200,
    facing: 1,
    patrolMinX: 526,
    patrolMaxX: 576,
    patrolSpeed: 12,
    roomId: 'solar',
  },
  {
    id: 'barnaby',
    name: 'Captain Barnaby',
    role: 'Captain of the Guard',
    sprite: 'barnaby',
    x: 344,
    y: 320,
    facing: -1,
    patrolMinX: 316,
    patrolMaxX: 382,
    patrolSpeed: 15,
    roomId: 'armoury',
  },
  {
    id: 'martha',
    name: 'Cook Martha',
    role: 'Head Kitchen Cook',
    sprite: 'martha',
    x: 598,
    y: 440,
    facing: -1,
    roomId: 'kitchens',
  },
  {
    id: 'ignis',
    name: 'Master Ignis',
    role: 'Royal Fireworks Master',
    sprite: 'ignis',
    x: 244,
    y: 440,
    facing: 1,
    roomId: 'undercroft',
  },
  {
    id: 'raven',
    name: 'Barnacle the Raven',
    role: 'Mischievous Castle Rook',
    sprite: 'raven',
    x: 346,
    y: 148,
    facing: -1,
    roomId: 'battlements',
  },
  {
    id: 'cat',
    name: 'Bramble',
    role: 'Scullery Cat',
    sprite: 'cat',
    x: 522,
    y: 440,
    facing: 1,
    roomId: 'kitchens',
  },
  // ---- Act 2 New Wings NPCs ----
  {
    id: 'giles',
    name: 'Gatekeeper Giles',
    role: 'Warden of the Barbican',
    sprite: 'giles',
    x: 916,
    y: 320,
    facing: -1,
    patrolMinX: 896,
    patrolMaxX: 952,
    patrolSpeed: 13,
    roomId: 'barbican',
  },
  {
    id: 'flora',
    name: 'Gardener Flora',
    role: 'Keeper of the Peacock Gardens',
    sprite: 'flora',
    x: 794,
    y: 440,
    facing: 1,
    roomId: 'courtyard',
  },
  {
    id: 'peacock1',
    name: 'Lord Featherstone',
    role: 'Royal Warwick Peacock',
    sprite: 'peacock',
    x: 944,
    y: 440,
    facing: -1,
    patrolMinX: 924,
    patrolMaxX: 974,
    patrolSpeed: 10,
    roomId: 'courtyard',
  },
  {
    id: 'tom',
    name: 'Tom the Locksmith',
    role: 'Castle Master Locksmith',
    sprite: 'tom',
    x: 348,
    y: 556,
    facing: -1,
    roomId: 'dungeon',
  },
  {
    id: 'spy',
    name: 'Lord Vane',
    role: 'The Shadow of Kenilworth',
    sprite: 'spy',
    x: 822,
    y: 200,
    facing: 1,
    roomId: 'ramparts',
  },
  // ---- Day 2 Castle Grounds NPCs ----
  {
    id: 'hal',
    name: 'Blacksmith Hal',
    role: 'Master Castle Smith',
    sprite: 'hal',
    x: 1170,
    y: 440,
    facing: 1,
    roomId: 'bailey',
  },
  {
    id: 'ned',
    name: 'Provisioner Ned',
    role: 'Avon Mill & Feast Keeper',
    sprite: 'ned',
    x: 1456,
    y: 440,
    facing: 1,
    patrolMinX: 1444,
    patrolMaxX: 1482,
    patrolSpeed: 10,
    roomId: 'mill',
  },
  {
    id: 'archer',
    name: 'Master Rowan',
    role: 'Royal Master of Archery',
    sprite: 'archer',
    x: 1308,
    y: 440,
    facing: 1,
    roomId: 'bailey',
  },
  {
    id: 'queen',
    name: 'Queen Elizabeth I',
    role: 'Queen of England & Ireland · 1572',
    sprite: 'queen',
    x: 1262,
    y: 440,
    facing: -1,
    roomId: 'bailey',
  },
];

export const HOTSPOTS: Hotspot[] = [
  {
    id: 'saffron_tin',
    label: 'Saffron Tin',
    x: 598,
    y: 346,
    w: 16,
    h: 16,
    roomId: 'kitchens',
    kind: 'item',
    icon: '🧂',
    removedWhenFlag: 'foundSaffron',
  },
  {
    id: 'signal_bell',
    label: 'Watch Bell',
    x: 286,
    y: 118,
    w: 28,
    h: 28,
    roomId: 'battlements',
    kind: 'bell',
    icon: '🔔',
  },
  {
    id: 'cipher_chest',
    label: 'Oak Cipher Chest',
    x: 646,
    y: 180,
    w: 26,
    h: 20,
    roomId: 'solar',
    kind: 'chest',
    icon: '🧰',
  },
  {
    id: 'loose_sconce',
    label: 'Red Tapestry Sconce',
    x: 260,
    y: 244,
    w: 20,
    h: 24,
    roomId: 'armoury',
    kind: 'lever',
    icon: '🔥',
  },
  {
    id: 'iron_grate',
    label: 'Iron Vault Grate',
    x: 326,
    y: 398,
    w: 24,
    h: 42,
    roomId: 'undercroft',
    kind: 'grate',
    icon: '🗝️',
    removedWhenFlag: 'unlockedGrate',
  },
  {
    id: 'royal_signet',
    label: 'Royal Signet Ring',
    x: 398,
    y: 400,
    w: 18,
    h: 18,
    roomId: 'priest_hole',
    kind: 'signet',
    icon: '💍',
    removedWhenFlag: 'foundSignet',
  },
  // ---- Act 2 New Wings Hotspots ----
  {
    id: 'silver_clasp',
    label: 'Kenilworth Silver Clasp',
    x: 898,
    y: 346,
    w: 16,
    h: 16,
    roomId: 'courtyard',
    kind: 'item',
    icon: '📌',
    removedWhenFlag: 'foundClasp',
  },
  {
    id: 'dungeon_key',
    label: 'Dungeon Iron Key',
    x: 916,
    y: 252,
    w: 16,
    h: 16,
    roomId: 'barbican',
    kind: 'item',
    icon: '🔑',
    removedWhenFlag: 'foundDungeonKey',
  },
  {
    id: 'dungeon_cell',
    label: "Tom's Cell Lock",
    x: 280,
    y: 512,
    w: 26,
    h: 44,
    roomId: 'dungeon',
    kind: 'grate',
    icon: '⛓️',
    removedWhenFlag: 'freedTom',
  },
  {
    id: 'gatehouse_beacon',
    label: 'Royal Signal Beacon',
    x: 924,
    y: 118,
    w: 28,
    h: 30,
    roomId: 'ramparts',
    kind: 'lever',
    icon: '🔥',
  },
  // ---- Milestone 2 Interactive Puzzle Hotspots ----
  {
    id: 'secret_bookcase',
    label: 'Suspicious Bookcase',
    x: 604,
    y: 156,
    w: 36,
    h: 44,
    roomId: 'solar',
    kind: 'lever',
    icon: '📚',
    removedWhenFlag: 'bookcaseOpened',
  },
  {
    id: 'rose_brooch',
    label: 'Golden Tudor Rose Brooch',
    x: 614,
    y: 178,
    w: 16,
    h: 16,
    roomId: 'solar',
    kind: 'item',
    icon: '🌹',
    hiddenUntilFlag: 'bookcaseOpened',
    removedWhenFlag: 'foundRoseBrooch',
  },
  {
    id: 'fireworks_fuse_box',
    label: 'Fireworks Fuse Panel',
    x: 278,
    y: 400,
    w: 24,
    h: 24,
    roomId: 'undercroft',
    kind: 'chest',
    icon: '🧨',
  },
  // ---- Day 1 -> Day 2 Sleep & Castle Grounds Hotspots ----
  {
    id: 'page_bed',
    label: "Pip's Page Bed (Sleep)",
    x: 424,
    y: 298,
    w: 28,
    h: 22,
    roomId: 'great_hall',
    kind: 'lever',
    icon: '🛏️',
  },
  {
    id: 'grounds_gate',
    label: 'Castle Grounds Gate',
    x: 1074,
    y: 396,
    w: 26,
    h: 44,
    roomId: 'courtyard',
    kind: 'grate',
    icon: '🚪',
    removedWhenFlag: 'isMorning',
  },
  {
    id: 'gate_pin',
    label: 'Forged Iron Winch Pin',
    x: 1344,
    y: 342,
    w: 16,
    h: 16,
    roomId: 'bailey',
    kind: 'item',
    icon: '⚙️',
    removedWhenFlag: 'foundGatePin',
  },
  {
    id: 'outer_royal_gate',
    label: 'Broken Outer Royal Gate',
    x: 1384,
    y: 396,
    w: 28,
    h: 44,
    roomId: 'bailey',
    kind: 'lever',
    icon: '🏰',
  },
  {
    id: 'feast_basket',
    label: 'Royal Feast Basket',
    x: 1506,
    y: 342,
    w: 18,
    h: 16,
    roomId: 'mill',
    kind: 'item',
    icon: '🥧',
    removedWhenFlag: 'foundFeastBasket',
  },
  {
    id: 'archery_target',
    label: 'Tudor Archery Target',
    x: 1340,
    y: 410,
    w: 22,
    h: 30,
    roomId: 'bailey',
    kind: 'chest',
    icon: '🏹',
    hiddenUntilFlag: 'isMorning',
  },
];

export function getRoomAt(x: number, y: number): RoomDef {
  for (const room of ROOMS) {
    const b = room.bounds;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      return room;
    }
  }
  return ROOMS[4]; // Great Hall fallback
}

export function getRoomById(id: RoomId): RoomDef {
  return ROOMS.find((r) => r.id === id) ?? ROOMS[4];
}
