import { GameFlags } from '../types';
import { FORECOURT_HOTSPOTS } from '../world';
import { drawAshlarBlockArea, px } from './primitives';

export function drawForecourtScene(
  ctx: CanvasRenderingContext2D,
  time: number,
  _flags: GameFlags
): void {
  // 1. Iconic Real-World Exterior Silhouette of WARWICK CASTLE standing BEHIND Pip (x=80..1100)!
  // A) Caesar's Tower (Far Left/West, x=80..186 â€” towering 147ft tri-lobed medieval stone tower!)
  drawAshlarBlockArea(ctx, 84, 52, 98, 388, '#6e645c', '#82776d', '#59504a', '#3b3430', 14, 8);
  // Tri-lobed rounded tower shading (darker outer flanks, brighter central lobe)
  px(ctx, 84, 52, 20, 388, 'rgba(24, 18, 24, 0.24)');
  px(ctx, 162, 52, 20, 388, 'rgba(24, 18, 24, 0.2)');
  px(ctx, 118, 52, 28, 388, 'rgba(255, 240, 210, 0.08)');
  // Double-tiered corbelled machicolations & crenellated crown
  px(ctx, 76, 46, 114, 10, '#857a70');
  px(ctx, 76, 56, 114, 4, '#47403b');
  for (let cx = 76; cx < 188; cx += 18) {
    px(ctx, cx, 34, 10, 12, '#8f8479');
    px(ctx, cx, 34, 10, 3, '#a89c90');
  }
  // Caesar's Tower narrow medieval arrow loops & high flagpole
  for (const ay of [96, 164, 232]) {
    px(ctx, 130, ay, 5, 22, '#1d1822');
    px(ctx, 127, ay + 9, 11, 3, '#1d1822');
  }
  px(ctx, 131, 6, 3, 28, '#5e4c3b');
  const cWave = Math.round(Math.sin(time * 4) * 2);
  px(ctx, 134, 8, 24, 11, '#a82234');
  px(ctx, 140 + cWave, 11, 10, 5, '#f2c85b');

  // B) The Great Hall & State Apartments Range (x=182..492 â€” warm Warwick honey-sandstone & Gothic windows!)
  drawAshlarBlockArea(ctx, 182, 132, 310, 308, '#756a5f', '#8a7e71', '#5e554d', '#3e3732', 16, 8);
  // Pitched dark slate roof & Tudor brick chimneys behind parapet
  px(ctx, 200, 106, 276, 26, '#4a3d45');
  px(ctx, 212, 98, 252, 10, '#594a54');
  for (const chX of [254, 348, 434]) {
    px(ctx, chX, 76, 14, 34, '#7d463b');
    px(ctx, chX - 2, 74, 18, 4, '#99594b');
  }
  // Crenellated curtain parapet along Great Hall range
  for (let cx = 186; cx < 490; cx += 22) {
    px(ctx, cx, 120, 12, 12, '#877b6f');
    px(ctx, cx, 120, 12, 3, '#a19486');
  }
  // Grand tall pointed Gothic lancet & mullioned Great Hall windows with warm candlelight glow!
  for (const wx of [220, 286, 352, 418]) {
    px(ctx, wx - 2, 166, 32, 62, '#4f4640');
    px(ctx, wx + 4, 158, 20, 10, '#4f4640');
    px(ctx, wx + 2, 170, 24, 54, '#2a3c5c');
    px(ctx, wx + 4, 174, 20, 48, '#c79748'); // warm candlelit interior glass!
    px(ctx, wx + 13, 170, 2, 54, '#362e2a');
    px(ctx, wx + 2, 194, 24, 2, '#362e2a');
    px(ctx, wx + 2, 210, 24, 2, '#362e2a');
  }

  // C) The Grand Barbican Gatehouse (Center, x=492..616 â€” Twin projecting turrets & arched portcullis!)
  drawAshlarBlockArea(ctx, 492, 96, 124, 344, '#6b6158', '#80756b', '#544c45', '#36302c', 14, 8);
  // Twin flanking octagonal Gatehouse turrets
  drawAshlarBlockArea(ctx, 484, 78, 34, 362, '#786d63', '#8c8075', '#5e554d', '#3a3430', 10, 7);
  drawAshlarBlockArea(ctx, 590, 78, 34, 362, '#786d63', '#8c8075', '#5e554d', '#3a3430', 10, 7);
  for (const tx of [480, 586]) {
    px(ctx, tx, 72, 42, 8, '#8f8378');
    for (let cx = tx; cx < tx + 40; cx += 14) {
      px(ctx, cx, 62, 8, 10, '#9c8f83');
    }
  }
  // Gatehouse center crenellations & Gilded Bear & Ragged Staff Crest above the main portal!
  for (let cx = 522; cx < 588; cx += 16) {
    px(ctx, cx, 86, 10, 10, '#8a7e73');
  }
  px(ctx, 540, 326, 28, 22, '#3b241c');
  px(ctx, 542, 328, 24, 18, '#a82234');
  px(ctx, 548, 331, 12, 12, '#f2c85b'); // Warwick heraldic crest!
  // Grand Arched Main Gatehouse Portal (x=518..590) with raised iron portcullis teeth & wall torches!
  px(ctx, 518, 362, 72, 78, '#47403c');
  px(ctx, 526, 372, 56, 68, '#1a141c');
  for (let pxX = 530; pxX < 580; pxX += 8) {
    px(ctx, pxX, 372, 3, 16, '#757f8f');
  }
  px(ctx, 526, 382, 56, 3, '#757f8f');
  // Flickering gatehouse entrance torches
  const tFlick = Math.sin(time * 12) > 0 ? '#fff2a6' : '#ff9f43';
  for (const tx of [512, 594]) {
    px(ctx, tx, 386, 4, 10, '#4a3525');
    px(ctx, tx - 1, 380, 6, 6, '#e85d2a');
    px(ctx, tx, 381, 4, 4, tFlick);
  }

  // D) East Curtain Wall & Clarence Tower (x=624..974)
  drawAshlarBlockArea(ctx, 624, 138, 350, 302, '#6b6159', '#7d7269', '#574e48', '#38322e', 16, 8);
  for (let cx = 626; cx < 972; cx += 22) {
    px(ctx, cx, 126, 12, 12, '#82776d');
    px(ctx, cx, 126, 12, 3, '#9c9084');
  }
  // Projecting Clarence Tower midway along curtain wall
  drawAshlarBlockArea(ctx, 766, 104, 72, 336, '#756a61', '#8a7e73', '#5c534b', '#38322e', 12, 7);
  for (let cx = 764; cx < 838; cx += 16) {
    px(ctx, cx, 92, 10, 12, '#8f8378');
  }
  // Royal crimson & gold banners along the East Curtain Wall
  for (const bx of [684, 796, 902]) {
    const wave = Math.round(Math.sin(time * 3 + bx) * 1.5);
    px(ctx, bx, 178, 12, 36, '#a82234');
    px(ctx, bx + 2 + wave, 184, 8, 20, '#f2c85b');
  }

  // E) Guy's Tower (Far Right/East, x=974..1100 â€” Iconic 12-sided 1394 stone tower!)
  drawAshlarBlockArea(ctx, 974, 62, 122, 378, '#70665e', '#857a70', '#59504a', '#38322e', 14, 8);
  // 12-sided faceted shading stripes
  px(ctx, 974, 62, 22, 378, 'rgba(24, 18, 24, 0.22)');
  px(ctx, 1074, 62, 22, 378, 'rgba(24, 18, 24, 0.26)');
  px(ctx, 1018, 62, 34, 378, 'rgba(255, 240, 210, 0.08)');
  px(ctx, 968, 56, 134, 10, '#8a7e73');
  for (let cx = 968; cx < 1100; cx += 18) {
    px(ctx, cx, 44, 10, 12, '#968a7e');
    px(ctx, cx, 44, 10, 3, '#b0a396');
  }
  for (const ay of [106, 178, 250]) {
    px(ctx, 1032, ay, 5, 22, '#1d1822');
  }
  // Dudley blue-and-gold pennant atop Guy's Tower
  px(ctx, 1033, 18, 3, 26, '#5e4c3b');
  px(ctx, 1036, 20, 24, 11, '#2b4d82');
  px(ctx, 1042 - cWave, 23, 10, 5, '#f2c85b');

  // 2. Lush Sunlit Forecourt Lawn & Sandy Jousting Track (y=440)
  px(ctx, 70, 438, 1040, 16, '#3b6b38');
  px(ctx, 70, 438, 1040, 4, '#528f4d');
  px(ctx, 580, 438, 470, 8, '#c9a66b');

  // 2b. 100% Opaque River Avon flowing in front of the Castle (hides underground Dungeon & Vault!)
  const isDaylight = _flags.isMorning && !_flags.isBallNight;
  px(ctx, 50, 452, 1080, 158, isDaylight ? '#286f99' : '#162638');
  px(ctx, 50, 452, 1080, 5, isDaylight ? '#4298c4' : '#213952');
  for (let i = 0; i < 28; i++) {
    const rx = 60 + ((i * 42 + Math.floor(time * (10 + (i % 3) * 3))) % 1040);
    const ry = 464 + (i % 6) * 18;
    const col = isDaylight ? (i % 3 === 0 ? '#c4f0ff' : '#5cb6db') : '#2a4866';
    px(ctx, rx, ry, 14, 2, col);
  }

  // 3. The Royal Castle Stables (West side of Forecourt, x=144..394)
  px(ctx, 156, 356, 214, 84, '#d9c8aa');
  px(ctx, 156, 356, 7, 84, '#54351e');
  px(ctx, 260, 356, 7, 84, '#54351e');
  px(ctx, 363, 356, 7, 84, '#54351e');
  px(ctx, 156, 388, 214, 5, '#54351e');
  px(ctx, 176, 396, 34, 44, '#3b2214');
  px(ctx, 176, 418, 34, 22, '#7a4b29');
  px(ctx, 290, 396, 34, 44, '#3b2214');
  px(ctx, 290, 418, 34, 22, '#7a4b29');
  px(ctx, 276, 362, 28, 20, '#2e1d12');
  px(ctx, 280, 374, 20, 8, '#d9b04c');
  for (let r = 0; r < 10; r++) {
    px(ctx, 148 + r * 4, 354 - r * 2.5, 230 - r * 8, 4, r % 2 === 0 ? '#8c372b' : '#a64437');
  }
  px(ctx, 144, 412, 34, 28, '#cfa64c');
  px(ctx, 144, 422, 34, 3, '#9c7328');
  for (let fx = 376; fx <= 456; fx += 20) {
    px(ctx, fx, 418, 4, 22, '#6e4526');
  }
  px(ctx, 372, 422, 92, 3, '#8a5934');
  px(ctx, 372, 431, 92, 3, '#8a5934');

  // 3b. Travelling Players Wooden Pageant Stage Wagon (between Stables & Gatehouse, x=410..502)
  px(ctx, 412, 392, 86, 48, '#5c3920');
  px(ctx, 416, 396, 78, 34, '#241422'); // dark stage recess
  // Crimson velvet stage curtains pulled to the sides!
  px(ctx, 416, 396, 12, 34, '#a82234');
  px(ctx, 482, 396, 12, 34, '#a82234');
  px(ctx, 416, 396, 78, 7, '#a82234');
  px(ctx, 416, 402, 78, 2, '#f2c85b'); // gold stage valance
  // Painted starry backdrop inside the wagon
  px(ctx, 434, 406, 42, 22, '#28365e');
  px(ctx, 444, 411, 2, 2, '#ffdf73');
  px(ctx, 464, 414, 2, 2, '#ffdf73');

  // LIVE ANIMATED PLAY ON STAGE ("The Legend of Guy of Warwick"!)
  const playActive = _flags.wonStagePlay || (_flags.foundPropDunCow && _flags.foundPropScript && _flags.foundPropDrum);
  const stageBeat = time * 3.2;
  const guyX = 442 + Math.round(Math.sin(stageBeat) * 5);
  const cowX = 468 - Math.round(Math.sin(stageBeat) * 5);
  // Actor Sir Guy waving a glinting wooden stage sword!
  px(ctx, guyX - 3, 418, 6, 12, '#a82234');
  px(ctx, guyX - 2, 412, 5, 6, '#f4c79e');
  px(ctx, guyX + 3, 416 + Math.round(Math.sin(stageBeat * 2) * 3), 9, 2, '#e6eef8');
  // Actor in the Paper-MÃ¢chÃ© Giant Dun Cow Mask charging playfully!
  px(ctx, cowX - 4, 419, 8, 11, '#7a5a3a');
  px(ctx, cowX - 5, 413, 10, 7, '#a67d53');
  px(ctx, cowX - 7, 411, 3, 3, '#f5ebd6'); // curved white horn L
  px(ctx, cowX + 4, 411, 3, 3, '#f5ebd6'); // curved white horn R
  // Rattling Stage Thunder-Drum on stage left & lightning flash!
  if (playActive) {
    const rattle = Math.round(Math.sin(time * 22));
    px(ctx, 429, 423 + rattle * 0.5, 7, 7, '#a82234');
    px(ctx, 429, 423 + rattle * 0.5, 7, 2, '#f5ebd6');
    if (Math.sin(time * 4.5) > 0.85) {
      px(ctx, 454, 407, 2, 9, '#fff6ad');
      px(ctx, 456, 412, 2, 7, '#fff6ad');
    }
    // Fluttering golden stage confetti!
    for (let c = 0; c < 6; c++) {
      const cx = 432 + ((c * 11 + Math.floor(time * 9)) % 46);
      const cy = 404 + ((Math.floor(time * 18) + c * 7) % 24);
      px(ctx, cx, cy, 2, 2, c % 2 === 0 ? '#f5c851' : '#ff7b89');
    }
  }

  // Stage wooden apron & painted comedy/tragedy crest
  px(ctx, 408, 430, 94, 10, '#7a4b29');
  px(ctx, 448, 386, 14, 7, '#f2c85b');

  // 4. Grand Jousting Arena & Spectator Pavilions (Center-East, x=596..1026)
  px(ctx, 606, 376, 288, 64, '#5c3920');
  px(ctx, 616, 384, 268, 56, '#2b1b24');
  for (let i = 0; i < 16; i++) {
    px(ctx, 598 + i * 19, 356, 19, 18, i % 2 === 0 ? '#a82234' : '#f2c85b');
  }
  px(ctx, 620, 420, 390, 6, '#8a5934');
  px(ctx, 620, 426, 390, 14, '#5e3a1f');
  for (let sx = 640; sx <= 980; sx += 56) {
    px(ctx, sx, 422, 12, 14, sx % 112 === 0 ? '#a82234' : '#2b4d82');
    px(ctx, sx + 3, 425, 6, 8, '#f2c85b');
  }

  // LIVE FULL-SIZE MOUNTED KNIGHTS JOUSTING BACK & FORTH (with breaking shields & lances!)
  drawLiveForecourtJoust(ctx, time);

  // West & East Edge Signposts connecting to West Rose Gardens & Outer Bailey
  px(ctx, 88, 408, 4, 32, '#5e3a1f');
  px(ctx, 74, 410, 28, 9, '#b88446');
  px(ctx, 1084, 408, 4, 32, '#5e3a1f');
  px(ctx, 1072, 410, 28, 9, '#b88446');
}

function drawLiveForecourtJoust(ctx: CanvasRenderingContext2D, time: number): void {
  // 4.6-second joust pass cycle: charge -> center clash & shield shatter -> pass through -> wheel around!
  const cycle = 4.6;
  const raw = (time % (cycle * 2)) / cycle;
  const reverse = raw >= 1;
  const p = reverse ? raw - 1 : raw; // 0..1 across the lists
  const leftX = reverse ? 980 - p * 340 : 640 + p * 340;
  const rightX = reverse ? 640 + p * 340 : 980 - p * 340;
  const clashDist = Math.abs(leftX - rightX);
  const broken = p > 0.48;

  const drawMountedKnight = (
    x: number,
    facing: 1 | -1,
    horseCol: string,
    tabardCol: string,
    shieldBroken: boolean
  ) => {
    const bob = Math.round(Math.sin(time * 18 + x * 0.1) * 1.5);
    ctx.save();
    ctx.translate(Math.round(x), 438 + bob);
    ctx.scale(facing, 1);
    // Galloping destrier warhorse
    const stride = Math.round(Math.sin(time * 18 + x * 0.1) * 3);
    px(ctx, -11 + stride, -9, 3, 9, '#2b1b14');
    px(ctx, 7 - stride, -9, 3, 9, '#2b1b14');
    px(ctx, -13, -19, 26, 12, '#18101a');
    px(ctx, -12, -18, 24, 10, horseCol);
    px(ctx, -8, -18, 16, 9, tabardCol); // heraldic caparison cloth
    px(ctx, 9, -27, 8, 11, horseCol);   // neck & head
    px(ctx, 13, -29, 7, 5, horseCol);
    // Armored Tudor Knight in saddle
    px(ctx, -5, -31, 10, 13, '#9ba8bd');
    px(ctx, -3, -30, 6, 11, tabardCol);
    px(ctx, -4, -39, 8, 8, '#b5c2d6'); // visored helm
    px(ctx, -7, -43, 5, 5, '#f5c851'); // helm plume
    // Shield (intact before clash, cracked after clash!)
    if (!shieldBroken) {
      px(ctx, 3, -29, 6, 9, tabardCol);
      px(ctx, 4, -27, 4, 5, '#f5c851');
    } else {
      px(ctx, 3, -27, 4, 5, tabardCol);
    }
    // Jousting Lance (full length before clash, snapped stub after!)
    const lanceLen = shieldBroken ? 10 : 28;
    px(ctx, 5, -26, lanceLen, 2.5, '#f2e6cf');
    px(ctx, 5 + lanceLen - 3, -27, 4, 4, '#f5c851');
    ctx.restore();
  };

  drawMountedKnight(leftX, reverse ? -1 : 1, '#7a4020', '#a82234', broken);
  drawMountedKnight(rightX, reverse ? 1 : -1, '#3b333b', '#2b4d82', broken);

  // Dramatic splintering lance & breaking shield sparks at midpoint clash!
  if (clashDist < 52 && p >= 0.45 && p <= 0.62) {
    const burst = (p - 0.45) / 0.17;
    const midX = 810;
    const midY = 412;
    ctx.fillStyle = `rgba(255, 236, 150, ${Math.max(0, 1 - burst)})`;
    ctx.beginPath();
    ctx.arc(midX, midY, 10 + burst * 12, 0, Math.PI * 2);
    ctx.fill();
    for (let s = 0; s < 8; s++) {
      const ang = (s / 8) * Math.PI * 2 + 0.3;
      const dist = 6 + burst * 28;
      const sx = midX + Math.cos(ang) * dist;
      const sy = midY + Math.sin(ang) * dist + burst * 10;
      const col = s % 3 === 0 ? '#f5c851' : s % 3 === 1 ? '#f2e6cf' : '#a82234';
      px(ctx, sx, sy, 3.5, 2.5, col);
    }
  }
}

export function drawForecourtHotspots(
  ctx: CanvasRenderingContext2D,
  flags: GameFlags,
  time: number
): void {
  const bob = Math.round(Math.sin(time * 4.5) * 2);
  for (const h of FORECOURT_HOTSPOTS) {
    if (h.removedWhenFlag && flags[h.removedWhenFlag as keyof GameFlags]) continue;
    if (h.id === 'stable_oats' || h.id === 'stable_bridle') {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2 + bob;
      ctx.fillStyle = 'rgba(255, 224, 120, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 2, h.y + 2 + bob, 14, 12, h.id === 'stable_oats' ? '#e3b852' : '#7a4826');
      px(ctx, h.x + 5, h.y + 5 + bob, 8, 6, '#f7e4b2');
    }
  }
}
