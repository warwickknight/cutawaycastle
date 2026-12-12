import { GameFlags } from '../types';
import { FORECOURT_HOTSPOTS } from '../world';
import { drawAshlarBlockArea, drawHalfOpenOakDoor, px } from './primitives';

export function drawForecourtScene(
  ctx: CanvasRenderingContext2D,
  time: number,
  _flags: GameFlags
): void {
  // 1. Iconic Real-World Exterior of WARWICK CASTLE standing BEHIND Pip (x=-24..1106)!
  // Palette: Warm Warwick honey-sandstone (#948168 base, #ab977a highlight, #7a6953 shadow, #4f4437 mortar)
  const cWave = Math.round(Math.sin(time * 4) * 2);
  const tFlick = Math.sin(time * 12) > 0 ? '#fff2a6' : '#ff9f43';

  // ---- A) LEFT WING: Grand Barbican Gatehouse, West Curtain Wall & Guy's Tower (x=-20..208) ----

  // Lush Warwickshire trees rising behind the West Curtain Wall (just like real Warwick Castle!)
  for (const [tx, ty, tw, th] of [
    [70, 82, 26, 76],
    [94, 96, 22, 62],
    [60, 108, 18, 48],
  ]) {
    px(ctx, tx, ty, tw, th, '#27472b');
    px(ctx, tx + 3, ty + 4, tw - 6, th - 14, '#36613b');
    px(ctx, tx + 6, ty + 2, tw - 12, 16, '#487a4a');
  }

  // A1. Grand Barbican Gatehouse (Main Entrance into Courtyard from West, x=-20..62)
  // Recessed central gatehouse shaft
  drawAshlarBlockArea(ctx, -4, 78, 50, 362, '#8c7a62', '#a38f74', '#73634e', '#4c4135', 12, 7);
  // Twin flanking projecting square Gatehouse turrets
  drawAshlarBlockArea(ctx, -20, 66, 20, 374, '#99866c', '#b09b7e', '#7d6c56', '#524638', 10, 7);
  drawAshlarBlockArea(ctx, 42, 66, 20, 374, '#99866c', '#b09b7e', '#7d6c56', '#524638', 10, 7);
  // Gatehouse turret crowns & battlements
  for (const tx of [-22, 40]) {
    px(ctx, tx, 62, 24, 6, '#ab9679');
    for (let cx = tx; cx < tx + 22; cx += 10) {
      px(ctx, cx, 54, 6, 8, '#b8a386');
      px(ctx, cx, 54, 6, 2, '#cfc0a5');
    }
  }
  for (let cx = 2; cx < 40; cx += 12) {
    px(ctx, cx, 70, 8, 8, '#a69276');
  }
  // Gatehouse upper diamond heraldic plaque / clock & mullioned lancet windows
  px(ctx, 15, 114, 12, 14, '#241d26');
  px(ctx, 17, 116, 8, 10, '#809ab8');
  px(ctx, 14, 148, 14, 14, '#4c4135');
  px(ctx, 16, 150, 10, 10, '#c7b89c');
  px(ctx, 19, 153, 4, 4, '#a82234');
  // Narrow defensive arrow loops on both Gatehouse turrets
  for (const ay of [110, 168, 228, 288]) {
    px(ctx, -12, ay, 4, 18, '#1d1822');
    px(ctx, 50, ay, 4, 18, '#1d1822');
  }
  // Tall pointed Gothic Gatehouse Archway (walk-through portal to West Rose Gardens, x=2..40)
  px(ctx, -2, 362, 46, 78, '#5e5245');
  px(ctx, 4, 354, 34, 12, '#5e5245');
  px(ctx, 2, 370, 38, 70, '#18131c');
  px(ctx, 8, 362, 26, 10, '#18131c');
  // Raised iron portcullis grid inside Gatehouse Arch
  for (let pxX = 6; pxX < 38; pxX += 6) {
    px(ctx, pxX, 370, 2, 16, '#7a8494');
  }
  px(ctx, 2, 380, 38, 2, '#7a8494');
  // Gatehouse archway wall torches
  for (const tx of [-7, 45]) {
    px(ctx, tx, 388, 3, 10, '#4a3525');
    px(ctx, tx - 1, 382, 5, 6, '#e85d2a');
    px(ctx, tx, 383, 3, 4, tFlick);
  }

  // A2. West Curtain Wall & Rampart Walk connecting Gatehouse <-> Guy's Tower (x=62..118)
  drawAshlarBlockArea(ctx, 62, 152, 56, 288, '#8f7c64', '#a69277', '#756550', '#4d4236', 14, 8);
  px(ctx, 62, 150, 56, 4, '#b5a184');
  for (let cx = 64; cx < 118; cx += 16) {
    px(ctx, cx, 140, 10, 10, '#a38f74');
    px(ctx, cx, 140, 10, 2, '#c2ae91');
  }
  px(ctx, 88, 208, 4, 20, '#1d1822');
  px(ctx, 88, 286, 4, 20, '#1d1822');

  // A3. Guy's Tower (Towering 12-sided 1394 crenellated drum tower, x=118..208)
  drawAshlarBlockArea(ctx, 118, 42, 90, 398, '#96836a', '#ad987c', '#7c6b55', '#4f4437', 14, 8);
  // 12-sided cylindrical faceted lighting (shadowed outer flanks, sunlit warm center)
  px(ctx, 118, 42, 16, 398, 'rgba(28, 20, 18, 0.24)');
  px(ctx, 192, 42, 16, 398, 'rgba(28, 20, 18, 0.28)');
  px(ctx, 146, 42, 28, 398, 'rgba(255, 244, 214, 0.12)');
  // Corbelled machicolation ring & crenellated crown
  px(ctx, 112, 34, 102, 10, '#ad997c');
  px(ctx, 112, 44, 102, 4, '#5c4f40');
  for (let mx = 114; mx < 212; mx += 10) {
    px(ctx, mx, 44, 5, 5, '#42382e'); // machicolation corbel shadows
  }
  for (let cx = 112; cx < 214; cx += 16) {
    px(ctx, cx, 22, 10, 12, '#b8a386');
    px(ctx, cx, 22, 10, 3, '#d1be9f');
  }
  // Guy's Tower narrow arrow slits & high Warwick flagpole
  for (const ay of [82, 148, 214, 280]) {
    px(ctx, 161, ay, 5, 22, '#1d1822');
    px(ctx, 158, ay + 9, 11, 3, '#1d1822');
  }
  px(ctx, 162, 0, 3, 22, '#5e4c3b');
  px(ctx, 165, 2, 24, 11, '#a82234');
  px(ctx, 171 + cWave, 5, 10, 5, '#f2c85b');

  // ---- B) CENTER: Main Warwick Castle Residential Building (Great Hall & State Rooms, x=208..934) ----

  // B1. West State Wing & Flanking Square Turret (x=208..336)
  drawAshlarBlockArea(ctx, 208, 86, 56, 354, '#8f7d65', '#a69277', '#756550', '#4d4236', 12, 7);
  px(ctx, 204, 80, 64, 7, '#ab977a');
  for (let cx = 204; cx < 268; cx += 14) {
    px(ctx, cx, 70, 9, 10, '#b5a184');
  }
  px(ctx, 234, 118, 5, 18, '#1d1822');
  px(ctx, 234, 174, 5, 18, '#1d1822');
  // Stepped honey-sandstone residential wing (x=264..336)
  drawAshlarBlockArea(ctx, 264, 124, 72, 316, '#96836a', '#ad997c', '#7c6b55', '#4f4437', 14, 8);
  for (let cx = 266; cx < 336; cx += 18) {
    px(ctx, cx, 114, 10, 10, '#ad997c');
    px(ctx, cx, 114, 10, 2, '#c7b395');
  }
  // Tall Gothic window on West State Wing + lush green ivy climbing the corner (like Photo 1!)
  px(ctx, 286, 158, 28, 52, '#574c40');
  px(ctx, 290, 162, 20, 44, '#c79748');
  px(ctx, 299, 162, 2, 44, '#3d332a');
  px(ctx, 290, 182, 20, 2, '#3d332a');
  px(ctx, 256, 250, 16, 110, '#2a522d');
  px(ctx, 260, 264, 12, 92, '#3b703d');

  // B2. Central Great Hall & Main Castle Entrance Range (x=336..696)
  drawAshlarBlockArea(ctx, 336, 132, 360, 308, '#96836a', '#ad997c', '#7c6b55', '#4f4437', 16, 8);
  // Pitched dark slate roof & Tudor brick chimneys behind crenellated parapet
  px(ctx, 352, 106, 328, 26, '#4a3d45');
  px(ctx, 366, 98, 300, 10, '#5c4c57');
  for (const chX of [394, 476, 622]) {
    px(ctx, chX, 76, 14, 34, '#7d463b');
    px(ctx, chX - 2, 74, 18, 4, '#99594b');
  }
  for (let cx = 338; cx < 696; cx += 22) {
    px(ctx, cx, 120, 12, 12, '#ad997c');
    px(ctx, cx, 120, 12, 3, '#c7b395');
  }
  // Grand tall pointed Gothic lancet & mullioned Great Hall windows with warm candlelight glow!
  for (const wx of [362, 424, 608, 650]) {
    px(ctx, wx - 2, 166, 30, 62, '#574c40');
    px(ctx, wx + 4, 158, 18, 10, '#574c40');
    px(ctx, wx + 2, 170, 22, 54, '#2a3c5c');
    px(ctx, wx + 4, 174, 18, 48, '#c79748');
    px(ctx, wx + 12, 170, 2, 54, '#362e2a');
    px(ctx, wx + 2, 194, 22, 2, '#362e2a');
    px(ctx, wx + 2, 210, 22, 2, '#362e2a');
  }

  // Grand Central Main Castle Doorway (x=504..604 — sole entrance into the Cutaway Castle!)
  drawAshlarBlockArea(ctx, 504, 114, 100, 326, '#8a775f', '#a18c72', '#70604c', '#4a3f34', 14, 8);
  for (let cx = 504; cx < 604; cx += 18) {
    px(ctx, cx, 102, 11, 12, '#ab977a');
    px(ctx, cx, 102, 11, 3, '#c7b395');
  }
  // Upper State Window & Gilded Bear & Ragged Staff Crest above Main Doorway
  px(ctx, 536, 156, 36, 56, '#574c40');
  px(ctx, 540, 160, 28, 48, '#c79748');
  px(ctx, 553, 160, 2, 48, '#362e2a');
  px(ctx, 540, 182, 28, 2, '#362e2a');
  px(ctx, 540, 326, 28, 22, '#3b241c');
  px(ctx, 542, 328, 24, 18, '#a82234');
  px(ctx, 548, 331, 12, 12, '#f2c85b');
  // Grand Arched Main Castle Portal (x=518..590) with half-open oak doors, raised portcullis & wall torches
  px(ctx, 518, 362, 72, 78, '#574c40');
  drawHalfOpenOakDoor(ctx, 526, 372, 56, 68, true, '#d99a42');
  for (let pxX = 530; pxX < 580; pxX += 8) {
    px(ctx, pxX, 372, 3, 14, '#757f8f');
  }
  px(ctx, 526, 381, 56, 3, '#757f8f');
  for (const tx of [512, 594]) {
    px(ctx, tx, 386, 4, 10, '#4a3525');
    px(ctx, tx - 1, 380, 6, 6, '#e85d2a');
    px(ctx, tx, 381, 4, 4, tFlick);
  }

  // B3. East State Apartments Wing & Gothic Mullioned Bay Windows (x=696..934)
  drawAshlarBlockArea(ctx, 696, 134, 192, 306, '#948168', '#ab977a', '#7a6953', '#4d4236', 16, 8);
  for (let cx = 698; cx < 888; cx += 22) {
    px(ctx, cx, 122, 12, 12, '#ab977a');
    px(ctx, cx, 122, 12, 3, '#c7b395');
  }
  // Two-story Gothic mullioned bay windows (like the right-hand range in Photo 1!)
  for (const bx of [722, 804]) {
    px(ctx, bx - 4, 162, 46, 56, '#574c40');
    px(ctx, bx, 166, 38, 48, '#c79748');
    px(ctx, bx + 12, 166, 2, 48, '#362e2a');
    px(ctx, bx + 24, 166, 2, 48, '#362e2a');
    px(ctx, bx, 190, 38, 2, '#362e2a');
    // Lower story bay window
    px(ctx, bx - 4, 240, 46, 48, '#574c40');
    px(ctx, bx, 244, 38, 40, '#a8803c');
    px(ctx, bx + 12, 244, 2, 40, '#362e2a');
    px(ctx, bx + 24, 244, 2, 40, '#362e2a');
  }
  // East corner turret of main building (x=886..934)
  drawAshlarBlockArea(ctx, 886, 98, 48, 342, '#8c7a62', '#a38f74', '#73634e', '#4a3f34', 12, 7);
  px(ctx, 882, 92, 56, 7, '#ab977a');
  for (let cx = 882; cx < 936; cx += 14) {
    px(ctx, cx, 82, 8, 10, '#b5a184');
  }
  px(ctx, 908, 134, 4, 20, '#1d1822');

  // ---- C) RIGHT WING: East Curtain Wall, Octagonal Turret & East Stone Gate (x=934..1106) ----

  // C1. East Curtain Wall (x=934..996)
  drawAshlarBlockArea(ctx, 934, 154, 62, 286, '#8c7a62', '#a38f74', '#73634e', '#4c4135', 14, 8);
  px(ctx, 934, 152, 62, 4, '#b5a184');
  for (let cx = 936; cx < 996; cx += 16) {
    px(ctx, cx, 142, 10, 10, '#a38f74');
    px(ctx, cx, 142, 10, 2, '#c2ae91');
  }
  // Royal Dudley & Warwick banners on East Curtain Wall
  for (const [bx, col] of [
    [950, '#a82234'],
    [974, '#2b4d82'],
  ] as [number, string][]) {
    const wave = Math.round(Math.sin(time * 3 + bx) * 1.5);
    px(ctx, bx, 184, 12, 34, col);
    px(ctx, bx + 2 + wave, 190, 8, 18, '#f2c85b');
  }

  // C2. Octagonal Curtain-Wall Turret (inspired by Photo 2's foreground turret, x=996..1040)
  drawAshlarBlockArea(ctx, 996, 106, 44, 334, '#96836a', '#ad997c', '#7c6b55', '#4f4437', 10, 7);
  px(ctx, 996, 106, 10, 334, 'rgba(24, 18, 24, 0.22)');
  px(ctx, 1030, 106, 10, 334, 'rgba(24, 18, 24, 0.24)');
  px(ctx, 992, 100, 52, 7, '#b09b7e');
  for (let cx = 992; cx < 1044; cx += 13) {
    px(ctx, cx, 90, 8, 10, '#bdab8e');
  }
  px(ctx, 1016, 146, 4, 20, '#1d1822');
  px(ctx, 1016, 214, 4, 20, '#1d1822');
  // Blue-and-gold pennant atop East Turret
  px(ctx, 1017, 68, 3, 22, '#5e4c3b');
  px(ctx, 1020, 70, 20, 9, '#2b4d82');
  px(ctx, 1025 - cWave, 72, 8, 4, '#f2c85b');

  // C3. East Courtyard Stone Gate (walk-through portal to Outer Bailey, x=1040..1116 — flush with Bailey edge!)
  drawAshlarBlockArea(ctx, 1040, 146, 76, 294, '#8f7d65', '#a69277', '#756550', '#4d4236', 14, 8);
  px(ctx, 1040, 144, 76, 4, '#b5a184');
  for (let cx = 1042; cx < 1114; cx += 16) {
    px(ctx, cx, 134, 10, 10, '#ab977a');
    px(ctx, cx, 134, 10, 2, '#c7b395');
  }
  // Pointed Gothic East Gate Archway (x=1054..1094)
  px(ctx, 1050, 364, 48, 76, '#5e5245');
  px(ctx, 1056, 356, 36, 12, '#5e5245');
  px(ctx, 1054, 372, 40, 68, '#18131c');
  px(ctx, 1060, 364, 28, 10, '#18131c');
  for (let pxX = 1058; pxX < 1090; pxX += 6) {
    px(ctx, pxX, 372, 2, 14, '#7a8494');
  }
  px(ctx, 1054, 381, 40, 2, '#7a8494');
  for (const tx of [1045, 1098]) {
    px(ctx, tx, 388, 3, 10, '#4a3525');
    px(ctx, tx - 1, 382, 5, 6, '#e85d2a');
    px(ctx, tx, 383, 3, 4, tFlick);
  }

  // 2. Seamless River Embankment Foundation (y=442..454, matches Outer Bailey stone slab!) + Sunlit Courtyard Lawn (y=438..442)
  drawAshlarBlockArea(ctx, -24, 440, 1140, 14, '#524b5e', '#655d73', '#3e3847', '#26212e', 14, 6);
  px(ctx, -24, 438, 1140, 5, '#3b6b38');
  px(ctx, -24, 438, 1140, 2, '#528f4d');
  px(ctx, -24, 438, 76, 5, '#9c8f7d'); // cobbled approach through West Gatehouse
  px(ctx, 1046, 438, 70, 5, '#9c8f7d'); // cobbled approach through East Gate
  px(ctx, 604, 438, 416, 5, '#c9a66b');

  // 2b. 100% Opaque River Avon flowing in front of the Castle — exact same colour & y=454 waterline as Outer Bailey!
  const isDaylight = _flags.isMorning && !_flags.isBallNight;
  px(ctx, -24, 454, 1140, 156, '#162638');
  px(ctx, -24, 454, 1140, 4, '#213952');
  if (isDaylight) {
    px(ctx, -24, 454, 1140, 156, 'rgba(42, 130, 178, 0.48)');
  }
  for (let i = 0; i < 30; i++) {
    const rx = -24 + ((i * 42 + Math.floor(time * (10 + (i % 3) * 3))) % 1140);
    const ry = 464 + (i % 6) * 18;
    const col = isDaylight ? (i % 3 === 0 ? '#c4f0ff' : '#5cb6db') : '#2a4866';
    px(ctx, rx, ry, 14, 1.5, col);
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

  // 4. Grand Jousting Arena & Spectator Pavilions (Center-East, x=614..1010 — aligned cleanly with the lists!)
  px(ctx, 614, 374, 396, 66, '#5c3920');
  px(ctx, 622, 382, 380, 58, '#2b1b24');
  // Vertical oak grandstand support posts
  for (const postX of [618, 714, 810, 906, 1002]) {
    px(ctx, postX, 374, 5, 66, '#6e4526');
  }
  // Striped crimson & gold tournament grandstand canopy (evenly overhanging x=603..1021)
  for (let i = 0; i < 22; i++) {
    px(ctx, 603 + i * 19, 356, 19, 18, i % 2 === 0 ? '#a82234' : '#f2c85b');
  }
  // Jousting Lists wooden barrier / tilt fence (exact match x=614..1010!)
  px(ctx, 614, 420, 396, 6, '#8a5934');
  px(ctx, 614, 426, 396, 14, '#5e3a1f');
  for (let sx = 636; sx <= 976; sx += 56) {
    px(ctx, sx, 422, 12, 14, (sx - 636) % 112 === 0 ? '#a82234' : '#2b4d82');
    px(ctx, sx + 3, 425, 6, 8, '#f2c85b');
  }

  // LIVE FULL-SIZE MOUNTED KNIGHTS JOUSTING BACK & FORTH (with breaking shields & lances!)
  drawLiveForecourtJoust(ctx, time);
}

function drawLiveForecourtJoust(ctx: CanvasRenderingContext2D, time: number): void {
  // 4.6-second joust pass cycle: charge -> center clash & shield shatter -> pass through -> wheel around!
  const cycle = 4.6;
  const raw = (time % (cycle * 2)) / cycle;
  const reverse = raw >= 1;
  const p = reverse ? raw - 1 : raw; // 0..1 across the lists (x=638..986, center x=812)
  const leftX = reverse ? 986 - p * 348 : 638 + p * 348;
  const rightX = reverse ? 638 + p * 348 : 986 - p * 348;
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
