import { GameFlags, PlayerState } from './types';
import { drawCharacter } from './sprites';

/**
 * Dedicated 2x-supersampled (0.5px sub-pixel precision!) architectural interior renderer
 * for LORD LEYCESTER HOSPITAL, WARWICK (Founded 1571 by Robert Dudley, Earl of Leicester).
 *
 * Authentic 4-zone historical layout (900px wide, y = 120..468):
 *  1. St James's Chantry Chapel & West Gate Undercroft (x = 16..210)
 *  2. Half-Timbered Tudor Quadrangle Courtyard & Heraldic Gallery (x = 210..560)
 *  3. 1383 Medieval Guildhall & Brethren Great Hall (x = 560..750)
 *  4. Master's Old Kitchen & Elizabethan Knot Garden (x = 750..884)
 */

const SCENE_W = 900;
const SCENE_H = 472;
const HI = 2; // 2x pixel density (1800x944 crisp architectural detail!)

let cachedLeycesterCanvas: HTMLCanvasElement | null = null;

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
): void {
  ctx.fillStyle = col;
  ctx.fillRect(x, y, w, h);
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
  bw = 14,
  bh = 7
): void {
  px(ctx, x, y, w, h, mortar);
  for (let row = 0; row * bh < h; row++) {
    const ry = y + row * bh;
    const rh = Math.min(bh - 0.5, y + h - ry);
    const offset = (row % 2) * (bw / 2);
    for (let cx = x - offset; cx < x + w; cx += bw) {
      const rx = Math.max(x, cx + 0.5);
      const rw = Math.min(x + w, cx + bw - 0.5) - rx;
      if (rw <= 0 || rh <= 0) continue;
      const hash = Math.sin(cx * 12.9898 + ry * 78.233) * 43758.5453;
      const frac = hash - Math.floor(hash);
      const col = frac > 0.72 ? light : frac < 0.25 ? dark : base;
      px(ctx, rx, ry + 0.5, rw, rh, col);
      px(ctx, rx, ry + 0.5, rw, 0.5, 'rgba(255,248,230,0.08)');
    }
  }
}

function drawLeadedWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  glassCol = '#f2d07a'
): void {
  px(ctx, x - 2, y - 2, w + 4, h + 4, '#2b1c14');
  px(ctx, x, y, w, h, glassCol);
  // Diamond-leaded Tudor lattice mullions
  ctx.strokeStyle = 'rgba(43, 28, 20, 0.55)';
  ctx.lineWidth = 0.7;
  for (let gx = x + 6; gx < x + w; gx += 6) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y + 6; gy < y + h; gy += 6) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }
  // Heavy central oak mullion & transom
  px(ctx, x + w / 2 - 1, y, 2, h, '#2b1c14');
  px(ctx, x, y + h / 2 - 1, w, 2, '#2b1c14');
}

function getLeycesterStaticCanvas(): HTMLCanvasElement {
  if (cachedLeycesterCanvas) return cachedLeycesterCanvas;

  const c = document.createElement('canvas');
  c.width = SCENE_W * HI;
  c.height = SCENE_H * HI;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(HI, HI);

  // Dark cutaway outer framing backdrop
  px(ctx, 0, 0, SCENE_W, SCENE_H, '#120d16');

  // =========================================================================
  // ZONE 1: ST JAMES'S CHANTRY CHAPEL & WEST GATE UNDERCROFT (x = 16..210)
  // =========================================================================
  // Lower 12th-century Warwick sandstone West Gate undercroft (y = 330..440)
  drawStoneAshlar(ctx, 16, 330, 194, 110, '#6e6253', '#827462', '#594f43', '#383129', 14, 7);
  // Groined stone undercroft ribs
  px(ctx, 16, 330, 194, 6, '#8f806c');
  px(ctx, 96, 336, 12, 104, '#594f43');

  // West Gate Exit Archway (back to High Street & West Gate, x = 24..64)
  px(ctx, 22, 386, 44, 54, '#3d3328');
  px(ctx, 26, 392, 36, 48, '#8cc8eb'); // bright sunlit High Street outside!
  px(ctx, 26, 424, 36, 16, '#9c8f7d'); // cobbled street glimpse
  px(ctx, 26, 392, 10, 48, '#6e4526'); // half-open oak gate leaf
  px(ctx, 35, 392, 1.5, 48, '#9e693e');
  px(ctx, 28, 388, 32, 4, '#f2c85b'); // 1571 gilded lintel

  // Upper St James's Chantry Chapel (x = 16..210, y = 134..330)
  drawStoneAshlar(ctx, 16, 134, 194, 196, '#877a68', '#9c8d78', '#706556', '#473f36', 14, 7);
  // Carved oak chapel roof rafters
  px(ctx, 16, 134, 194, 16, '#3b2416');
  for (let rx = 28; rx < 204; rx += 22) {
    px(ctx, rx, 148, 5, 20, '#54351e');
    px(ctx, rx - 3, 148, 11, 4, '#6e4526');
  }
  // Pointed Gothic Stained-Glass Window of St James (x = 58..106, y = 178..274)
  px(ctx, 56, 178, 52, 96, '#3d352e');
  px(ctx, 62, 170, 40, 12, '#3d352e');
  px(ctx, 60, 182, 44, 88, '#2b5094');
  px(ctx, 66, 175, 32, 10, '#2b5094');
  px(ctx, 68, 192, 28, 34, '#a82234'); // crimson pilgrim cloak of St James
  px(ctx, 74, 200, 16, 16, '#f5c851'); // golden scallop shell & halo
  px(ctx, 81, 176, 2, 94, '#241d1c');  // central stone mullion
  px(ctx, 60, 224, 44, 2, '#241d1c');
  // Carved oak Chantry Altar, Crimson Frontal & Gilded Cross (x = 128..178, y = 294..330)
  px(ctx, 128, 304, 52, 26, '#4d2f1c');
  px(ctx, 132, 308, 44, 22, '#9c1f2e'); // crimson Tudor velvet altar cloth
  px(ctx, 132, 308, 44, 3, '#f2c85b');  // gold braid
  px(ctx, 152, 284, 4, 20, '#f2c85b');  // gilded altar cross
  px(ctx, 146, 290, 16, 3, '#f2c85b');
  // Brass candlesticks on altar (flames animated in drawLeycesterInterior)
  px(ctx, 138, 294, 3, 10, '#d9a43b');
  px(ctx, 168, 294, 3, 10, '#d9a43b');
  // Oak Brethren Chapel Pew Bench
  px(ctx, 34, 314, 48, 16, '#5c3920');
  px(ctx, 34, 312, 48, 4, '#7d4f2b');

  // =========================================================================
  // ZONE 2: HALF-TIMBERED TUDOR QUADRANGLE COURTYARD (x = 210..560)
  // =========================================================================
  // Open-air sunny Warwickshire blue sky shining down into the Quadrangle!
  const skyGrad = ctx.createLinearGradient(0, 120, 0, 240);
  skyGrad.addColorStop(0, '#4482c4');
  skyGrad.addColorStop(1, '#9cd0f0');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(210, 120, 350, 126);

  // Iconic Half-Timbered Tudor Courtyard Gables & Twisted Brick Chimneys (y = 148..246)
  // Twisted red-brick Tudor chimneys rising into the blue sky
  for (const chX of [258, 376, 496]) {
    px(ctx, chX, 136, 12, 46, '#8c3b30');
    px(ctx, chX + 2, 138, 4, 42, '#a84c3e');
    px(ctx, chX - 2, 134, 16, 4, '#a84c3e');
  }
  // Three black-and-white overhanging courtyard gables with terracotta tile roofs
  for (const gx of [214, 326, 438]) {
    const gw = 116;
    for (let r = 0; r < 11; r++) {
      const inset = r * 4;
      px(ctx, gx + inset, 212 - r * 4, gw - inset * 2, 4.5, r % 2 === 0 ? '#7a332a' : '#914035');
    }
    for (let r = 0; r < 8; r++) {
      const inset = 12 + r * 4;
      const span = gw - inset * 2;
      if (span > 4) {
        px(ctx, gx + inset, 212 - r * 4, span, 4.5, '#f5eee0');
        px(ctx, gx + inset - 2, 212 - r * 4, 2.5, 4.5, '#2b1c14');
        px(ctx, gx + inset + span, 212 - r * 4, 2.5, 4.5, '#2b1c14');
      }
    }
    px(ctx, gx + gw / 2 - 1.5, 180, 3, 34, '#2b1c14');
  }

  // Upper Story Black-and-White Half-Timbered Gallery Facade (y = 214..330)
  px(ctx, 210, 214, 350, 116, '#f2ead8');
  // Dense authentic Tudor close-studding & dark-oak beams
  for (let tx = 210; tx <= 560; tx += 16) {
    px(ctx, tx, 214, 3.5, 116, '#2b1c14');
  }
  px(ctx, 210, 214, 350, 5, '#2b1c14');
  px(ctx, 210, 266, 350, 4, '#2b1c14');
  // Diamond-leaded upper gallery windows looking down into the Courtyard
  for (const wx of [234, 304, 412, 488]) {
    drawLeadedWindow(ctx, wx, 230, 32, 30, '#e8c468');
  }
  // Carved Gilded Bear & Ragged Staff Plaque above the center of the Courtyard!
  px(ctx, 362, 224, 34, 24, '#2b4d82');
  px(ctx, 366, 228, 26, 16, '#f2c85b');
  px(ctx, 374, 231, 10, 10, '#f5eee0'); // white Bear & Ragged Staff emblem!

  // ICONIC LORD LEYCESTER HERALDIC SHIELD GALLERY FASCIA (y = 324..342)
  // Famous row of painted Dudley, Warwick, Sidney & Beauchamp coats of arms along the timber gallery!
  px(ctx, 210, 324, 350, 18, '#3b2416');
  px(ctx, 210, 324, 350, 2, '#6e4526');
  px(ctx, 210, 340, 350, 2, '#1f120b');
  const shieldColors = ['#a82234', '#2b4d82', '#2d6e41', '#783380', '#b86924', '#a82234'];
  for (let i = 0; i < 19; i++) {
    const sx = 218 + i * 18;
    px(ctx, sx, 327, 10, 10, shieldColors[i % shieldColors.length]);
    px(ctx, sx + 2, 329, 6, 5, i % 2 === 0 ? '#f5c851' : '#f5eee0');
    px(ctx, sx + 3, 337, 4, 2, shieldColors[i % shieldColors.length]);
  }
  // Carved wooden gallery balustrade posts along the upper walkway (y = 312..324)
  px(ctx, 210, 312, 350, 3, '#5c3920');
  for (let bx = 216; bx < 556; bx += 10) {
    px(ctx, bx, 315, 2.5, 9, '#4a2d18');
  }

  // Ground-Floor Open Cloister Arcade beneath the Gallery (y = 342..440)
  px(ctx, 210, 342, 350, 98, '#d9cdb4');
  // Recessed shaded cloister bays & heavy chamfered oak pillars
  for (let bx = 214; bx < 552; bx += 56) {
    px(ctx, bx + 8, 354, 42, 86, '#362620'); // warm shaded cloister arch bay
    px(ctx, bx + 12, 348, 34, 8, '#362620');
    px(ctx, bx, 342, 8, 98, '#3b2416');      // heavy oak cloister pillar
    px(ctx, bx + 2, 342, 3, 98, '#54351e');
    // Curved oak knee braces at pillar tops
    px(ctx, bx + 8, 344, 6, 4, '#3b2416');
    px(ctx, bx + 50, 344, 6, 4, '#3b2416');
  }
  // Carved Stone Courtyard Sundial & Blooming Elizabethan Rose Planters (x = 420..490)
  px(ctx, 434, 412, 20, 28, '#8c806f'); // sundial pedestal
  px(ctx, 430, 410, 28, 4, '#aba08b');
  px(ctx, 443, 404, 2, 6, '#f2c85b');   // brass gnomon
  for (const pxX of [380, 486]) {
    px(ctx, pxX, 426, 24, 14, '#7d4a2a'); // terracotta herb planter
    px(ctx, pxX - 2, 420, 28, 8, '#2d6336');
    px(ctx, pxX + 4, 421, 3, 3, '#d93848'); // Tudor red rose
    px(ctx, pxX + 16, 422, 3, 3, '#f5eee0'); // white York rose
  }

  // WALKABLE TUDOR OAK GALLERY STAIRCASE (bottom x=240, y=440 -> top x=312, y=330!)
  // Draws 11 crisp oak treads, diagonal stringer & carved handrail matching LEYCESTER_STAIR!
  for (let s = 0; s < 11; s++) {
    const t = s / 10;
    const sx = 240 + t * 72;
    const sy = 440 - t * 110;
    px(ctx, sx - 10, sy - 4, 20, 4, '#7a4d2a');
    px(ctx, sx - 10, sy - 4, 20, 1.5, '#a66e3f');
    px(ctx, sx - 9, sy, 18, 6, '#4a2d18');
  }
  // Oak stair handrail & balusters
  ctx.strokeStyle = '#9e683b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(234, 424);
  ctx.lineTo(306, 314);
  ctx.stroke();
  for (let s = 0; s <= 10; s += 2) {
    const t = s / 10;
    const bx = 234 + t * 72;
    const by = 424 - t * 110;
    px(ctx, bx, by, 2, 14, '#5c3920');
  }

  // =========================================================================
  // ZONE 3: THE 1383 MEDIEVAL GUILDHALL & GREAT HALL (x = 560..750)
  // =========================================================================
  // Warm aged limewashed plaster & heavy dark-oak medieval wall framing
  px(ctx, 560, 134, 190, 306, '#d6c7a9');
  // Carved dark-oak Guildhall screen divider (x = 556..568, open archway y = 382..440 & gallery arch y = 276..330)
  px(ctx, 556, 134, 12, 142, '#3b2416');
  px(ctx, 556, 330, 12, 52, '#3b2416');
  px(ctx, 558, 134, 4, 142, '#5c3920');
  // Soaring 1383 Medieval Arched Oak Hammerbeam Roof Trusses (y = 134..226)!
  px(ctx, 560, 134, 190, 22, '#2e1c12');
  for (const tx of [596, 654, 712]) {
    px(ctx, tx - 3, 152, 6, 68, '#4a2d18'); // vertical queen/king post
    px(ctx, tx - 24, 174, 48, 6, '#5c3920'); // heavy tie-beam
    px(ctx, tx - 26, 178, 8, 14, '#3b2416'); // curved hammerbeam corbel L
    px(ctx, tx + 18, 178, 8, 14, '#3b2416'); // curved hammerbeam corbel R
  }
  // Tall Guildhall Mullioned Windows (y = 228..294)
  drawLeadedWindow(ctx, 588, 228, 36, 56, '#e8c468');
  drawLeadedWindow(ctx, 688, 228, 36, 56, '#e8c468');
  // Robert Dudley's Grand Crimson & Gold Bear Banner + Tudor Halberds & Breastplate Display!
  px(ctx, 642, 232, 28, 54, '#a82234');
  px(ctx, 646, 238, 20, 32, '#f2c85b');
  px(ctx, 642, 286, 28, 6, '#871826');
  // Crossed halberds & steel breastplate flanking the banner
  px(ctx, 634, 238, 2, 48, '#7a5230');
  px(ctx, 676, 238, 2, 48, '#7a5230');
  px(ctx, 631, 232, 8, 8, '#a4b2c4');
  px(ctx, 673, 232, 8, 8, '#a4b2c4');
  // Stone Tudor Fireplace Hearth on the Guildhall back wall (x = 584..632, y = 382..440)
  drawStoneAshlar(ctx, 584, 382, 48, 58, '#6e645a', '#82776b', '#574f47', '#332e29', 10, 6);
  px(ctx, 580, 378, 56, 6, '#8a7e72'); // carved stone mantelpiece
  px(ctx, 594, 404, 28, 36, '#1a1216'); // hearth fire recess (fire animated below!)
  // Long Oak Brethren Refectory Table & Pewter Tankards (x = 648..738, y = 416..440)
  px(ctx, 648, 416, 90, 5, '#6e4526');
  px(ctx, 648, 416, 90, 2, '#946138');
  px(ctx, 656, 421, 6, 19, '#4a2d18');
  px(ctx, 724, 421, 6, 19, '#4a2d18');
  for (const tkX of [662, 686, 712]) {
    px(ctx, tkX, 409, 5, 7, '#a8b3c2'); // pewter tankards
    px(ctx, tkX + 5, 411, 2, 4, '#8a94a3');
  }

  // =========================================================================
  // ZONE 4: MASTER'S OLD KITCHEN & ELIZABETHAN KNOT GARDEN (x = 750..884)
  // =========================================================================
  // Dividing half-timbered kitchen screen (open archway y = 384..440)
  px(ctx, 748, 134, 10, 250, '#3b2416');
  // Warm plaster kitchen wall & timber ceiling rafters
  px(ctx, 758, 134, 126, 306, '#e0d3ba');
  px(ctx, 758, 134, 126, 18, '#3b2416');
  for (let tx = 776; tx < 880; tx += 28) {
    px(ctx, tx, 152, 4, 288, '#4a2d18');
  }
  // Copper Kettle Shelf & Hanging Dried Warwickshire Herbs (y = 264..340)
  px(ctx, 766, 312, 54, 4, '#5c3920');
  px(ctx, 772, 300, 14, 12, '#c96f36'); // gleaming copper kettle
  px(ctx, 792, 302, 12, 10, '#b85f2c');
  for (const hx of [772, 786, 800]) {
    px(ctx, hx, 282, 4, 14, '#3d6e3f'); // hanging rosemary & sage bundles
    px(ctx, hx + 1, 280, 2, 4, '#c7a463');
  }
  // Wide Mullioned Garden Window looking straight out onto the sunlit Master's Knot Garden!
  px(ctx, 818, 274, 58, 74, '#2b1c14');
  px(ctx, 822, 278, 50, 66, '#87c5eb'); // sunlit garden sky
  px(ctx, 822, 316, 50, 28, '#396e3b'); // clipped boxwood knot-garden hedges!
  px(ctx, 828, 322, 14, 14, '#4d8c4f');
  px(ctx, 850, 322, 14, 14, '#4d8c4f');
  px(ctx, 833, 327, 4, 4, '#e35664');   // blooming knot-garden roses
  px(ctx, 855, 327, 4, 4, '#f5d47a');
  px(ctx, 846, 278, 2, 66, '#2b1c14');
  px(ctx, 822, 310, 50, 2, '#2b1c14');
  // Stone Kitchen Dresser & Wooden Garden Bench
  px(ctx, 766, 412, 48, 28, '#6e4526');
  px(ctx, 764, 410, 52, 4, '#8f5d36');
  px(ctx, 824, 422, 48, 18, '#5c3920'); // oak bench beneath garden window

  // =========================================================================
  // CONTINUOUS FLAGSTONE & OAK FLOORING (y = 440..468) + OUTER FRAME
  // =========================================================================
  for (let fx = 0; fx < SCENE_W; fx += 12) {
    const isGuildhall = fx >= 560 && fx < 750;
    const even = Math.floor(fx / 12) % 2 === 0;
    const col = isGuildhall
      ? even
        ? '#734b2b'
        : '#5e3b20' // polished 1383 oak floorboards in Guildhall!
      : even
        ? '#8a7e6e'
        : '#756a5c'; // warm Warwick sandstone flagstones in Courtyard & West Gate!
    px(ctx, fx, 440, 12, 6, col);
    px(ctx, fx, 446, 12, 22, '#362e29');
  }
  // Outer framing walls & roof lintel
  drawStoneAshlar(ctx, 0, 120, 16, 348, '#36302c', '#453e39', '#292421', '#1c1816', 8, 6);
  drawStoneAshlar(ctx, 884, 120, 16, 348, '#36302c', '#453e39', '#292421', '#1c1816', 8, 6);
  px(ctx, 0, 120, SCENE_W, 14, '#241a18');

  // Subtle carved architectural zone plaques
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  const labels: Array<[number, number, string]> = [
    [112, 152, "ST JAMES'S CHAPEL"],
    [384, 150, '1571 TUDOR QUADRANGLE'],
    [654, 152, '1383 MEDIEVAL GUILDHALL'],
    [820, 152, "MASTER'S KITCHEN & GARDEN"],
  ];
  for (const [lx, ly, text] of labels) {
    const tw = ctx.measureText(text).width + 10;
    px(ctx, lx - tw / 2, ly - 8, tw, 11, 'rgba(22, 16, 24, 0.72)');
    ctx.fillStyle = '#f2d07a';
    ctx.fillText(text, lx, ly);
  }

  cachedLeycesterCanvas = c;
  return c;
}

export function drawLeycesterInterior(
  ctx: CanvasRenderingContext2D,
  time: number,
  flags: GameFlags,
  _player: PlayerState
): void {
  // 1. Blit pre-baked 2x sub-pixel Lord Leycester architectural canvas!
  const bg = getLeycesterStaticCanvas();
  ctx.drawImage(bg, 0, 0, SCENE_W, SCENE_H);

  // 2. Soft drifting white clouds across the open-air Courtyard sky (x = 212..558, y = 128..168)
  for (let i = 0; i < 3; i++) {
    const cx = 216 + ((i * 118 + Math.floor(time * 4)) % 316);
    const cy = 132 + (i % 2) * 14;
    px(ctx, cx, cy, 28, 7, 'rgba(255, 255, 255, 0.72)');
    px(ctx, cx + 6, cy - 4, 16, 5, 'rgba(255, 255, 255, 0.72)');
  }

  // 3. Fluttering blue-and-gold Dudley pennants in the Quadrangle Courtyard
  for (const [bx, by] of [
    [224, 244],
    [536, 244],
  ]) {
    const wave = Math.round(Math.sin(time * 3.5 + bx) * 1.5);
    px(ctx, bx, by, 10, 28, '#2b4d82');
    px(ctx, bx + 2 + wave, by + 4, 6, 14, '#f2c85b');
  }

  // 4. Crackling Tudor Fireplace Hearth in the 1383 Guildhall (x = 594..622, y = 418..438)
  const f1 = Math.sin(time * 14) > 0 ? '#fff2a6' : '#ff9f43';
  const f2 = Math.sin(time * 11 + 1.2) > 0 ? '#ff9f43' : '#e85d2a';
  px(ctx, 598, 434, 20, 4, '#54351e'); // burning oak logs
  px(ctx, 601, 422, 14, 12, '#e85d2a');
  px(ctx, 604, 424, 8, 10, f2);
  px(ctx, 606, 427, 4, 6, f1);
  // Warm additive hearth & altar candle glow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createRadialGradient(608, 426, 4, 608, 426, 44);
  hg.addColorStop(0, 'rgba(255, 180, 82, 0.34)');
  hg.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = hg;
  ctx.fillRect(564, 382, 88, 60);

  // St James's Chantry Chapel altar candle flames & soft halos
  for (const [cx, cy] of [
    [139, 291],
    [169, 291],
  ]) {
    const cg = ctx.createRadialGradient(cx, cy, 1, cx, cy, 18);
    cg.addColorStop(0, 'rgba(255, 224, 130, 0.38)');
    cg.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(cx - 18, cy - 18, 36, 36);
  }
  ctx.restore();

  for (const [cx, cy] of [
    [139, 291],
    [169, 291],
  ]) {
    const fl = Math.sin(time * 13 + cx) > 0 ? '#fff6bd' : '#ff9f43';
    px(ctx, cx - 1, cy - 2, 2.5, 4, '#e85d2a');
    px(ctx, cx - 0.5, cy - 1, 1.5, 2.5, fl);
  }

  // 5. Veteran Brother greeting visitors in the West Gate Undercroft (x = 128, y = 440)
  drawCharacter(ctx, 'brethren', {
    x: 128,
    y: 440,
    facing: -1,
    animTime: time,
    moving: false,
  });

  // 6. Subtle golden heritage sparkles over uncollected charter & monuments!
  const bob = Math.sin(time * 5) * 2;
  if (!flags.visitedLeycester) {
    // 1571 Brethren Charter & Silver Bear Badge resting on the upper Tudor Gallery (x = 384, y = 312)!
    px(ctx, 376, 314 + bob, 16, 12, '#f2e6cf');
    px(ctx, 378, 316 + bob, 12, 2, '#a82234');
    px(ctx, 382, 320 + bob, 4, 4, '#f5c851');
  }
}
