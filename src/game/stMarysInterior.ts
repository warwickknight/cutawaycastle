import { drawCharacter } from './sprites';
import { GameFlags, PlayerState } from './types';

const HI = 2; // 2x sub-pixel density (0.5 world-unit crisp heritage pixel art!)
const SCENE_W = 920;
const SCENE_H = 580;

let cachedStMarysCanvas: HTMLCanvasElement | null = null;

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function drawStoneAshlar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  light: string,
  dark: string,
  mortar: string,
  bw = 12,
  bh = 6
): void {
  px(ctx, x, y, w, h, mortar);
  for (let by = y; by < y + h; by += bh) {
    const row = Math.floor((by - y) / bh);
    const off = (row % 2) * (bw / 2);
    for (let bx = x - off; bx < x + w; bx += bw) {
      const rx = Math.max(x, bx + 0.5);
      const rw = Math.min(x + w, bx + bw - 0.5) - rx;
      const rh = Math.min(y + h, by + bh - 0.5) - (by + 0.5);
      if (rw <= 0 || rh <= 0) continue;
      const r = hash2d(bx, by);
      const col = r > 0.72 ? light : r < 0.25 ? dark : base;
      px(ctx, rx, by + 0.5, rw, rh, col);
      px(ctx, rx, by + 0.5, rw, 0.5, 'rgba(255,248,230,0.09)');
    }
  }
}

function drawPointedWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lights: number,
  colors: string[]
): void {
  // Deep chamfered Warwick limestone window reveal
  px(ctx, x - 4, y - 4, w + 8, h + 8, '#36302a');
  px(ctx, x - 2, y - 2, w + 4, h + 4, '#595046');
  px(ctx, x, y, w, h, '#17121e');

  // Pointed Gothic arch crown
  for (let row = 0; row < 12; row++) {
    const inset = Math.floor(((12 - row) * (12 - row)) / 14);
    px(ctx, x - 4, y + row, inset + 4, 1, '#4f473e');
    px(ctx, x + w - inset, y + row, inset + 4, 1, '#4f473e');
  }

  // Individual stained-glass lancet lights
  const lightW = (w - (lights + 1) * 2) / lights;
  for (let i = 0; i < lights; i++) {
    const lx = x + 2 + i * (lightW + 2);
    const col = colors[i % colors.length];
    px(ctx, lx, y + 10, lightW, h - 12, col);
    // Diamond leaded glass lattice
    for (let gy = y + 14; gy < y + h - 4; gy += 6) {
      for (let gx = lx + 1; gx < lx + lightW - 2; gx += 4) {
        px(ctx, gx, gy, 2.5, 4, (gx + gy) % 8 < 4 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)');
      }
    }
    // Golden saint/heraldic medallion mid-lancet
    px(ctx, lx + lightW * 0.22, y + h * 0.34, lightW * 0.56, 12, '#f2c85b');
    px(ctx, lx + lightW * 0.32, y + h * 0.34 + 3, lightW * 0.36, 6, '#a82234');
  }

  // Stone Perpendicular transoms & tracery mullions
  px(ctx, x, y + Math.round(h * 0.28), w, 2.5, '#4f473e');
  px(ctx, x, y + Math.round(h * 0.64), w, 2.5, '#4f473e');
  // Upper tracery rose & musical angel quatrefoils
  for (let q = 0; q < Math.max(2, lights - 1); q++) {
    const qx = x + 8 + q * ((w - 16) / Math.max(2, lights - 1));
    px(ctx, qx, y + 8, 7, 7, '#f5d47a');
    px(ctx, qx + 2, y + 10, 3, 3, '#fff6d1');
  }
}

function drawVaultRibs(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  topY: number,
  bayW: number,
  ribColor: string,
  bossColor: string,
  ceilingTint?: string
): void {
  if (ceilingTint) {
    px(ctx, startX, topY, endX - startX, 52, ceilingTint);
  }
  for (let bx = startX; bx < endX; bx += bayW) {
    const mid = bx + bayW / 2;
    // Vertical clustered stone pier
    px(ctx, bx - 4, topY + 26, 8, 440 - (topY + 26), '#6b6257');
    px(ctx, bx - 2, topY + 26, 3, 440 - (topY + 26), '#857a6d');
    px(ctx, bx + 2, topY + 26, 2, 440 - (topY + 26), '#4a433b');
    // Carved stone capital
    px(ctx, bx - 7, topY + 46, 14, 5, '#8f8375');
    px(ctx, bx - 6, topY + 51, 12, 3, '#574f46');
    // Sweeping Gothic diagonal vault ribs
    ctx.strokeStyle = ribColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bx, topY + 48);
    ctx.quadraticCurveTo(bx + bayW * 0.2, topY + 8, mid, topY + 6);
    ctx.quadraticCurveTo(bx + bayW * 0.8, topY + 8, bx + bayW, topY + 48);
    ctx.stroke();
    // Secondary tierceron flying rib
    ctx.strokeStyle = 'rgba(242, 200, 91, 0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, topY + 48);
    ctx.quadraticCurveTo(mid, topY + 20, bx + bayW, topY + 48);
    ctx.stroke();
    // Gilded heraldic roof boss at vault apex
    px(ctx, mid - 3.5, topY + 3, 7, 7, '#1c1518');
    px(ctx, mid - 2.5, topY + 4, 5, 5, bossColor);
    px(ctx, mid - 1, topY + 5.5, 2, 2, '#fff4cc');
  }
}

function getStMarysStaticCanvas(): HTMLCanvasElement {
  if (cachedStMarysCanvas) return cachedStMarysCanvas;

  const c = document.createElement('canvas');
  c.width = SCENE_W * HI;
  c.height = SCENE_H * HI;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(HI, HI);

  // Dark cutaway earth & stone border backdrop
  px(ctx, 0, 0, SCENE_W, SCENE_H, '#16121a');

  // =========================================================================
  // MAIN CHURCH WALLS (Warm Warwick Honey-Limestone Ashlar, x=16..904, y=134..440)
  // =========================================================================
  drawStoneAshlar(ctx, 16, 134, 888, 306, '#4d453d', '#5c534a', '#3f3832', '#2c2723', 14, 7);

  // Beauchamp Chapel warmer golden-limestone wall tint (1464 east wing, x=570..904)
  drawStoneAshlar(ctx, 570, 148, 334, 292, '#594e42', '#6b5e50', '#4a4036', '#332c25', 13, 6.5);

  // Carved stone horizontal stringcourse & dado panelling along lower walls
  px(ctx, 16, 368, 888, 4, '#6e6459');
  px(ctx, 16, 372, 888, 68, '#3b332c');
  for (let ax = 22; ax < 896; ax += 18) {
    px(ctx, ax, 376, 14, 58, '#4a4037');
    px(ctx, ax + 2, 378, 10, 54, '#362e27');
    px(ctx, ax + 5, 380, 4, 4, '#6b5e50'); // blind Gothic trefoil carving
  }

  // =========================================================================
  // ZONE 1: WEST NAVE & MEDIEVAL BELFRY TOWER (x = 16..270)
  // =========================================================================
  drawVaultRibs(ctx, 20, 270, 134, 82, '#7d7265', '#d9a441');

  // Clerestory Gothic Nave windows
  drawPointedWindow(ctx, 68, 174, 42, 74, 2, ['#3b6399', '#8a3242']);
  drawPointedWindow(ctx, 212, 174, 42, 74, 2, ['#8a3242', '#3b6399']);

  // Sunlit West Churchyard Portal (Gothic pointed stone archway, x=22..58)
  px(ctx, 18, 376, 44, 64, '#6e6459');
  px(ctx, 24, 386, 32, 54, '#87c4eb');
  px(ctx, 24, 386, 32, 12, '#b8e2fc');
  px(ctx, 24, 422, 32, 18, '#4a7a48'); // glimpse of green churchyard outside!
  // Iron-studded oak door swung open beside portal
  px(ctx, 56, 386, 8, 54, '#4d2e1b');
  px(ctx, 57, 396, 6, 2, '#7a8291');
  px(ctx, 57, 424, 6, 2, '#7a8291');

  // West Tower Oak Belfry Gallery & Pipe Organ Loft (y=282)
  px(ctx, 148, 224, 98, 58, '#3b2416'); // carved oak organ case
  px(ctx, 152, 228, 90, 50, '#4f321e');
  // Gilded Tudor Organ Pipes!
  for (let i = 0; i < 15; i++) {
    const pxX = 156 + i * 5.5;
    const distCenter = Math.abs(i - 7);
    const pipeH = 38 - distCenter * 2.5;
    px(ctx, pxX, 274 - pipeH, 3.5, pipeH, '#e3b852');
    px(ctx, pxX + 1, 274 - pipeH, 1, pipeH, '#fff1b8');
  }
  // Oak belfry gallery railings & timber stair supports
  for (const [lx, ly, lw] of [
    [112, 404, 52],
    [168, 364, 58],
    [108, 324, 62],
    [152, 282, 92],
  ]) {
    px(ctx, lx, ly, lw, 6, '#6e4527');
    px(ctx, lx, ly, lw, 2, '#9c6840');
    for (let rx = lx + 4; rx < lx + lw - 4; rx += 10) {
      px(ctx, rx, ly - 8, 2, 8, '#54331d');
    }
    px(ctx, lx, ly - 9, lw, 2, '#7d4f2c');
  }

  // Carved Oak Nave Box Pews (x=70..162)
  for (let bx = 72; bx <= 140; bx += 22) {
    px(ctx, bx, 418, 18, 22, '#54331d');
    px(ctx, bx + 2, 420, 14, 18, '#6e4527');
    px(ctx, bx, 414, 4, 26, '#7a4d2c'); // poppyhead bench end
    px(ctx, bx + 1, 411, 2, 3, '#c99742');
  }

  // =========================================================================
  // ZONE 2: 1394 CHOIR & CHANCEL (x = 270..570)
  // =========================================================================
  drawVaultRibs(ctx, 270, 570, 134, 75, '#8c8070', '#f2c85b', 'rgba(30, 26, 40, 0.25)');

  // Tall Perpendicular 1394 Chancel Windows
  drawPointedWindow(ctx, 324, 166, 54, 92, 3, ['#2b4d82', '#a82234', '#2d6b4c']);
  drawPointedWindow(ctx, 416, 166, 54, 92, 3, ['#a82234', '#d99b26', '#2b4d82']);
  drawPointedWindow(ctx, 498, 162, 56, 98, 4, ['#2b4d82', '#a82234', '#f2c85b', '#2b4d82']);

  // Carved Oak Choir Stalls & Misericords (x=344..416)
  px(ctx, 344, 384, 72, 56, '#472a18');
  px(ctx, 346, 386, 68, 52, '#5e3922');
  for (let sx = 350; sx < 410; sx += 12) {
    px(ctx, sx, 378, 3, 62, '#75492c');
    px(ctx, sx + 0.5, 374, 2, 4, '#d9a441'); // gilded canopy finials
    px(ctx, sx + 4, 418, 7, 6, '#8a5934');   // choir seat ledge
  }

  // Brass Eagle Lectern with Open Illuminated Tudor Psalter (x=358)
  px(ctx, 358, 424, 12, 16, '#b8882e');
  px(ctx, 362, 404, 4, 22, '#d9a441');
  px(ctx, 354, 398, 20, 7, '#f2c85b'); // outspread brass eagle wings
  px(ctx, 357, 394, 14, 5, '#f7eed8'); // illuminated parchment book
  px(ctx, 363, 394, 2, 5, '#a82234');  // crimson ribbon bookmark

  // Thomas & Katherine Beauchamp's 1369 Alabaster Tomb (clasping hands in Chancel, x=426..492!)
  px(ctx, 424, 412, 70, 28, '#26211e');
  px(ctx, 426, 414, 66, 26, '#c9bfb0'); // pale carved alabaster chest
  px(ctx, 426, 414, 66, 4, '#e6dfd3');  // top slab bevel
  // Tiny carved alabaster mourning arcade niches
  for (let nx = 430; nx < 488; nx += 9) {
    px(ctx, nx, 420, 6, 17, '#9e9384');
    px(ctx, nx + 1.5, 422, 3, 13, '#d9d0c1');
  }
  // Twin alabaster effigies (Thomas Beauchamp & Katherine Mortimer clasping hands!)
  px(ctx, 434, 405, 50, 9, '#ebe4d8');
  px(ctx, 436, 402, 10, 7, '#f7f2e8'); // sculpted pillow & heads
  px(ctx, 452, 404, 14, 5, '#d9cfc1'); // clasping hands detail
  px(ctx, 476, 406, 8, 6, '#c7b89c');  // carved bear at Earl's feet

  // High Altar, Crimson Velvet Antependium & Carved Stone Reredos (x=512..564)
  px(ctx, 514, 344, 48, 88, '#6e6459'); // Gothic stone reredos screen
  for (let rx = 518; rx < 558; rx += 10) {
    px(ctx, rx, 350, 7, 36, '#4f473e');
    px(ctx, rx + 2, 354, 3, 28, '#d9a441'); // gilded saints in niches
  }
  px(ctx, 518, 432, 46, 8, '#857a6d'); // altar dais step
  px(ctx, 522, 402, 38, 30, '#8f1b2b'); // crimson velvet altar cloth
  px(ctx, 522, 402, 38, 4, '#f5eedc');  // white linen fair-cloth
  px(ctx, 524, 408, 34, 2, '#f2c85b');  // gold embroidery fringe
  px(ctx, 538, 412, 6, 14, '#f2c85b');  // embroidered golden cross
  px(ctx, 534, 416, 14, 4, '#f2c85b');
  // Brass Altar Cross & Candlesticks (flames drawn dynamically!)
  px(ctx, 540, 384, 2, 18, '#f2c85b');
  px(ctx, 536, 388, 10, 2, '#f2c85b');
  px(ctx, 526, 392, 3, 10, '#d9a441');
  px(ctx, 553, 392, 3, 10, '#d9a441');

  // =========================================================================
  // ZONE 3: THE 1123 NORMAN CRYPT (Beneath Chancel, x=222..580, y=456..540)
  // =========================================================================
  drawStoneAshlar(ctx, 222, 456, 358, 84, '#363230', '#45403d', '#292624', '#1c1a18', 14, 7);
  // Heavy Romanesque semicircular Norman groin-vault arches & stout cylindrical piers!
  for (let nx = 240; nx <= 560; nx += 80) {
    // Thick Norman drum column
    px(ctx, nx - 6, 480, 12, 60, '#59524c');
    px(ctx, nx - 3, 480, 4, 60, '#706860');
    px(ctx, nx + 3, 480, 3, 60, '#3d3834');
    // Scalloped Norman capital & square abacus
    px(ctx, nx - 9, 474, 18, 6, '#756d65');
    px(ctx, nx - 7, 480, 14, 3, '#4a443f');
    // Semicircular Norman arch rib
    if (nx < 560) {
      ctx.strokeStyle = '#69615a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(nx + 40, 480, 40, Math.PI, 0);
      ctx.stroke();
    }
  }
  // =========================================================================
  // CARVED MEDIEVAL STONE CRYPT STAIRCASE ENTRANCE (x=270..342, y=404..540)
  // =========================================================================
  // 1. Carved limestone Gothic stair surround & wrought-iron balustrade on the Chancel floor (y=406..440)
  px(ctx, 280, 404, 62, 36, '#5c534a');     // recessed stone portal surround on back wall
  px(ctx, 285, 410, 52, 30, '#262120');     // shadowy Gothic arch heading down
  px(ctx, 290, 407, 42, 6, '#262120');
  px(ctx, 282, 402, 58, 4, '#857a6d');      // dressed stone hood-moulding
  px(ctx, 299, 403, 24, 2, '#d9a441');      // gilded "1123" lintel accent
  // Wrought-iron Tudor safety balustrade & brass finial posts framing the stairwell opening
  px(ctx, 282, 422, 3, 18, '#262229');      // left newel post
  px(ctx, 281.5, 420, 4, 3, '#d9a441');     // brass finial
  px(ctx, 337, 422, 3, 18, '#262229');      // right newel post
  px(ctx, 336.5, 420, 4, 3, '#d9a441');     // brass finial
  px(ctx, 282, 424, 58, 2, '#3a3440');      // top wrought-iron rail
  for (let bx = 290; bx <= 330; bx += 8) {
    px(ctx, bx, 426, 1.5, 14, '#3a3440');   // slender iron balusters
  }

  // 2. Open stairwell shaft through floor slab with dressed stone coping curbs
  px(ctx, 286, 440, 50, 18, '#1c1818');
  px(ctx, 282, 440, 4, 16, '#857a6d');      // west stone curb
  px(ctx, 336, 440, 4, 16, '#857a6d');      // east stone curb

  // 3. Continuous stepped limestone staircase descending diagonally into the 1123 Norman Crypt!
  const stepCount = 10;
  for (let i = 0; i < stepCount; i++) {
    const t = i / (stepCount - 1);
    const sx = Math.round(316 - t * 44);    // descends smoothly from x=316 down-left to x=272
    const sy = Math.round(446 + t * 88);    // y=446 down to y=534
    const sw = 28;
    // Solid masonry spandrel support beneath step
    px(ctx, sx, sy + 6, sw, 540 - (sy + 6), '#3d3733');
    // Carved limestone step riser & sunlit tread bevel
    px(ctx, sx - 1, sy, sw + 2, 7, '#24201e');
    px(ctx, sx, sy, sw, 6, '#6e655c');
    px(ctx, sx, sy, sw, 2, '#968b7e');      // bright worn limestone tread edge
  }
  // Diagonal carved oak handrail & balusters following the descent
  ctx.strokeStyle = '#6e4527';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(338, 434);
  ctx.lineTo(274, 520);
  ctx.stroke();
  ctx.strokeStyle = '#9c6840';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(338, 433);
  ctx.lineTo(274, 519);
  ctx.stroke();
  for (let b = 0; b < 5; b++) {
    const bt = b / 4;
    const bx = Math.round(332 - bt * 52);
    const by = Math.round(442 + bt * 70);
    px(ctx, bx, by, 2, 16, '#54331d');
  }

  // Warwick's Famous Historic Medieval Ducking Stool (preserved in St Mary's Crypt, x=436..494!)
  px(ctx, 456, 518, 8, 22, '#54331d'); // central oak fulcrum post
  px(ctx, 434, 526, 48, 5, '#6e4527'); // seesaw beam
  px(ctx, 472, 506, 16, 22, '#7a4d2c'); // wooden ducking chair
  px(ctx, 474, 514, 12, 3, '#54331d');  // restraint bar
  // 1123 Norman Foundation Stone Plaque beside it
  px(ctx, 376, 504, 34, 24, '#59524c');
  px(ctx, 379, 507, 28, 18, '#7d746b');
  px(ctx, 383, 511, 20, 2, '#2b2623');
  px(ctx, 383, 516, 16, 2, '#2b2623');
  px(ctx, 383, 521, 12, 2, '#d9a441');

  // =========================================================================
  // ZONE 4: THE EXQUISITE BEAUCHAMP CHAPEL (Completed 1464, x = 570..904)
  // =========================================================================
  // Delicate Pierced Stone Perpendicular Chantry Screen separating Chancel & Beauchamp Chapel (x=566..576)
  px(ctx, 566, 148, 10, 238, '#7a6f62');
  px(ctx, 568, 148, 3, 238, '#968a7b');
  for (let sy = 166; sy < 370; sy += 24) {
    px(ctx, 568, sy, 6, 14, '#241e26'); // pierced tracery openings
  }
  px(ctx, 562, 384, 18, 5, '#d9a441'); // gilded screen cornice above archway

  // Blue-and-Gold Painted Fan-Vaulted Ceiling (Beauchamp Chapel!)
  drawVaultRibs(ctx, 574, 904, 148, 82, '#c9a659', '#f7d265', 'rgba(26, 48, 86, 0.34)');

  // Wall Heraldic Shields & Dudley Tudor Wall Monuments (north wall of Beauchamp Chapel)
  for (const [mx, col] of [
    [608, '#a82234'],
    [664, '#2b4d82'],
    [720, '#a82234'],
  ] as Array<[number, string]>) {
    px(ctx, mx - 2, 244, 26, 36, '#75685a');
    px(ctx, mx, 246, 22, 32, '#473e36');
    px(ctx, mx + 4, 252, 14, 18, col);
    px(ctx, mx + 7, 256, 8, 10, '#f2c85b'); // Bear & Ragged Staff heraldry
    px(ctx, mx + 6, 240, 10, 5, '#d9a441'); // gilded crest crown
  }

  // THE GREAT EAST STAINED-GLASS WINDOW OF THE BEAUCHAMP CHAPEL (John Prudde, 1447, x=782..888!)
  drawPointedWindow(ctx, 782, 174, 104, 152, 5, ['#2b5499', '#b82538', '#f2c85b', '#2b6b4c', '#7a3585']);
  // Extra 0.5px golden angel-musician details in the upper tracery lights
  for (let a = 0; a < 4; a++) {
    const ax = 796 + a * 22;
    px(ctx, ax, 188, 6, 10, '#fff4cc');     // angel robes
    px(ctx, ax - 3, 190, 12, 3, '#f5c851'); // golden wings
    px(ctx, ax + 1.5, 185, 3, 3, '#f7d265'); // halo
  }

  // RICHARD BEAUCHAMP'S 1464 GILDED BRONZE EFFIGY TOMB (Centerpiece of the Beauchamp Chapel, x=648..768!)
  // Stepped Purbeck marble plinth
  px(ctx, 642, 435, 132, 5, '#59524c');
  px(ctx, 646, 431, 124, 4, '#6e665f');
  // Purbeck grey marble tomb chest with 7 Gothic niches visible on south face
  px(ctx, 650, 402, 116, 29, '#241f1c');
  px(ctx, 652, 404, 112, 27, '#5e5854');
  px(ctx, 650, 401, 116, 4, '#7a726c'); // polished Purbeck marble top ledger slab
  // 14 Miniature Gilded Bronze Weepers & Angels in Gothic Canopied Niches (0.5px precision!)
  for (let i = 0; i < 7; i++) {
    const nx = 656 + i * 15.5;
    px(ctx, nx, 408, 12, 21, '#3d3836');     // recessed marble niche
    px(ctx, nx + 1, 406, 10, 3, '#857d76');  // Gothic ogee canopy
    // Gilded bronze weeper figure
    px(ctx, nx + 3.5, 412, 5, 15, '#d9a441');
    px(ctx, nx + 4.5, 410, 3, 3, '#f7d265'); // head
    px(ctx, nx + 4.5, 413, 2, 12, '#fff0a6'); // gold specular sheen
    // Miniature gilded angel between niches
    if (i < 6) {
      px(ctx, nx + 12.5, 411, 2.5, 8, '#f2c85b');
    }
  }
  // Gilded Bronze Armoured Effigy of Richard Beauchamp (hands raised in prayer!)
  px(ctx, 660, 394, 94, 7, '#1c1518');
  px(ctx, 661, 395, 92, 5.5, '#e3ad3b');   // gleaming gilded bronze armour
  px(ctx, 664, 395, 86, 2, '#fff2b0');     // bright gold highlight along breastplate & greaves
  px(ctx, 662, 391, 11, 6, '#f2c85b');     // sculpted tilting helm pillow & head
  px(ctx, 686, 389, 8, 7, '#f7d265');      // hands raised in eternal prayer!
  px(ctx, 744, 391, 9, 8, '#d9a441');      // muzzled Warwick Bear & Griffin at feet!
  // Iconic Curved Gilded Bronze Hearse-Frame Canopy arching over the effigy!
  ctx.strokeStyle = '#f2c85b';
  ctx.lineWidth = 1.5;
  for (const hx of [662, 686, 710, 734, 754]) {
    ctx.beginPath();
    ctx.moveTo(hx, 401);
    ctx.quadraticCurveTo(hx, 376, hx + 2, 376);
    ctx.stroke();
  }
  px(ctx, 660, 375, 96, 2, '#e3ad3b'); // horizontal hearse-frame rail
  px(ctx, 660, 382, 96, 1.5, '#c9973b');

  // =========================================================================
  // CHEQUERED PURBECK MARBLE & LIMESTONE FLOOR SLAB (y = 440..456)
  // =========================================================================
  for (let fx = 0; fx < SCENE_W; fx += 12) {
    const isStairOpening = fx >= 286 && fx < 336;
    const isChapel = fx >= 570;
    const even = Math.floor(fx / 12) % 2 === 0;
    const col = isChapel
      ? even
        ? '#e3dac8'
        : '#3d3938' // Beauchamp Chapel black-and-white Purbeck marble chequer!
      : even
        ? '#6e655c'
        : '#59514a';
    if (isStairOpening) {
      // Thin continuous flagstone landing beam across the stair opening (just like Warwick Castle's stairs!)
      px(ctx, fx, 440, 12, 4, col);
      px(ctx, fx, 444, 12, 1.5, '#36302c');
      continue;
    }
    px(ctx, fx, 440, 12, 6, col);
    px(ctx, fx, 446, 12, 10, '#36302c');
  }
  // Crypt floor flagstones (y=540..560)
  drawStoneAshlar(ctx, 208, 540, 386, 20, '#4a433d', '#5c544d', '#38332f', '#24201e', 14, 7);

  // Outer stone walls & ceiling roof border
  drawStoneAshlar(ctx, 0, 120, 16, 336, '#36302c', '#453e39', '#292421', '#1c1816', 8, 6);
  drawStoneAshlar(ctx, 904, 120, 16, 336, '#36302c', '#453e39', '#292421', '#1c1816', 8, 6);
  drawStoneAshlar(ctx, 0, 120, SCENE_W, 14, '#36302c', '#453e39', '#292421', '#1c1816', 14, 7);
  drawStoneAshlar(ctx, 208, 440, 14, 120, '#36302c', '#453e39', '#292421', '#1c1816', 8, 6);
  drawStoneAshlar(ctx, 580, 440, 14, 120, '#36302c', '#453e39', '#292421', '#1c1816', 8, 6);

  // Subtle carved architectural zone titles for heritage presentation!
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  const labels: Array<[number, number, string]> = [
    [140, 152, 'WEST NAVE & BELFRY'],
    [420, 152, '1394 CHOIR & CHANCEL'],
    [400, 466, '1123 NORMAN CRYPT'],
    [736, 162, '1464 BEAUCHAMP CHAPEL'],
  ];
  for (const [lx, ly, text] of labels) {
    const tw = ctx.measureText(text).width + 10;
    px(ctx, lx - tw / 2, ly - 8, tw, 11, 'rgba(22, 16, 24, 0.72)');
    ctx.fillStyle = '#f2d07a';
    ctx.fillText(text, lx, ly);
  }

  cachedStMarysCanvas = c;
  return c;
}

export function drawStMarysInterior(
  ctx: CanvasRenderingContext2D,
  time: number,
  flags: GameFlags,
  player: PlayerState
): void {
  // 1. Blit pre-baked 2x sub-pixel St Mary's architectural masterpiece!
  const bg = getStMarysStaticCanvas();
  ctx.drawImage(bg, 0, 0, SCENE_W, SCENE_H);

  // 2. Three Cast-Bronze Medieval Bells in the West Belfry Loft (swinging when rung!)
  const swingAmp = flags.rangStMarysBells ? 0.34 : 0.04;
  for (let b = 0; b < 3; b++) {
    const bx = 166 + b * 28;
    const by = 186;
    const ang = Math.sin(time * (flags.rangStMarysBells ? 5.5 : 1.5) + b * 1.1) * swingAmp;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ang);
    px(ctx, -9, -3, 18, 5, '#5e3a22'); // oak headstock
    px(ctx, -6, 2, 12, 10, '#c7963e'); // bronze bell waist
    px(ctx, -9, 11, 18, 6, '#e3b852'); // bell flare
    px(ctx, -2, 16, 4, 4, '#59422a');  // iron clapper
    ctx.restore();
  }

  // Hanging Medieval Bell-Rope & Crimson Wool Sally Grip (x=198)
  const ropeSway = flags.rangStMarysBells ? Math.round(Math.sin(time * 6) * 2) : 0;
  px(ctx, 198 + ropeSway, 194, 3, 224, '#d9c598');
  px(ctx, 195 + ropeSway, 404, 9, 16, '#a82234');
  px(ctx, 196 + ropeSway, 407, 7, 3, '#f2c85b');

  // 3. Multi-Coloured Jewel-Toned Stained-Glass Light Shafts (Additive Glow!)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beamPulse = 0.09 + Math.sin(time * 1.6) * 0.025;

  // Beauchamp Chapel Great East Window rainbow sunbeams (gold, sapphire, ruby)
  const beams: Array<[number, number, string]> = [
    [784, 822, `rgba(92, 165, 255, ${beamPulse})`],
    [818, 856, `rgba(255, 210, 105, ${beamPulse * 1.25})`],
    [850, 886, `rgba(235, 78, 102, ${beamPulse})`],
    [498, 552, `rgba(255, 220, 130, ${beamPulse * 0.9})`],
    [324, 378, `rgba(140, 190, 255, ${beamPulse * 0.75})`],
  ];
  for (const [x1, x2, col] of beams) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x1, 258);
    ctx.lineTo(x2, 258);
    ctx.lineTo(x2 - 58, 440);
    ctx.lineTo(x1 - 72, 440);
    ctx.closePath();
    ctx.fill();
  }

  // Flickering High Altar Beeswax Candles & Norman Crypt Wall-Sconces
  const flames: Array<[number, number, number]> = [
    [527, 389, 24],
    [554, 389, 24],
    [258, 492, 32], // Norman Crypt west sconce
    [400, 492, 34], // Norman Crypt center sconce
    [542, 492, 32], // Norman Crypt east sconce
  ];
  for (const [fx, fy, rad] of flames) {
    const r = rad + Math.sin(time * 9 + fx) * 2.5;
    const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, r);
    g.addColorStop(0, 'rgba(255, 225, 128, 0.36)');
    g.addColorStop(0.55, 'rgba(255, 160, 64, 0.12)');
    g.addColorStop(1, 'rgba(255, 120, 32, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(fx - r, fy - r, r * 2, r * 2);
  }

  // Peaceful drifting golden dust motes in the sunbeams
  for (let i = 0; i < 22; i++) {
    const mx = 60 + ((i * 41 + time * 3.5) % 820);
    const my = 190 + ((i * 29) % 230) + Math.sin(time * 1.4 + i) * 5;
    const alpha = 0.14 + Math.sin(time * 2.2 + i) * 0.08;
    ctx.fillStyle = `rgba(255, 238, 178, ${Math.max(0, alpha)})`;
    ctx.fillRect(Math.round(mx), Math.round(my), 1.5, 1.5);
  }
  ctx.restore();

  // Crisp candle flame pixels (normal blend)
  for (const [fx, fy] of [
    [527, 389],
    [554, 389],
    [258, 492],
    [400, 492],
    [542, 492],
  ]) {
    const fl = Math.sin(time * 14 + fx) > 0 ? '#fff6bd' : '#ff9f43';
    px(ctx, fx - 1, fy - 2, 2.5, 4, '#e85d2a');
    px(ctx, fx - 0.5, fy - 1, 1.5, 2.5, fl);
  }

  // 4. Dean Thomas greeting visitors near the West Churchyard Entrance (x=96, y=440)!
  drawCharacter(ctx, 'dean', {
    x: 96,
    y: 440,
    facing: -1,
    animTime: time,
    moving: false,
  });

  // Subtle gilded heritage sparkle over uninspected monuments!
  const inCrypt = player.y + player.h > 446 || player.onStairs;
  const monuments: Array<[boolean, number, number]> = [
    [flags.inspectedThomasTomb, 458, 392],
    [flags.inspectedNormanCrypt || !inCrypt, 464, 494],
    [flags.inspectedBeauchampTomb, 708, 368],
    [flags.inspectedStainedGlass, 834, 376],
  ];
  for (const [done, mx, my] of monuments) {
    if (done) continue;
    const bob = Math.sin(time * 5 + mx) * 2;
    const pulse = Math.sin(time * 7 + mx) > 0 ? '#ffffff' : '#f5c851';
    px(ctx, mx - 2, my + bob, 4, 4, '#1c1518');
    px(ctx, mx - 1, my + 1 + bob, 2, 2, pulse);
  }

  // Hide the 1123 Norman Crypt behind solid stone masonry until Pip walks down the stairs into it!
  if (!inCrypt) {
    drawStoneAshlar(ctx, 208, 456, 386, 104, '#241f26', '#2e2830', '#1c181e', '#141117', 16, 8);
  }
}
