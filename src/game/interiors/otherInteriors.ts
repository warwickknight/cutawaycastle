import { drawCharacter } from '../sprites';
import { GameFlags, InteriorId, PlayerState } from '../types';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawOtherInterior(
  ctx: CanvasRenderingContext2D,
  id: Exclude<InteriorId, 'st_marys_chapel'>,
  time: number,
  flags: GameFlags,
  player: PlayerState
): void {
  const bob = Math.round(Math.sin(time * 4.5) * 1.5);

  if (id === 'guys_cave') {
    px(ctx, 0, 180, 380, 278, '#2b1d18');
    px(ctx, 16, 194, 348, 246, '#3d2921');
    for (let sy = 212; sy < 436; sy += 28) {
      px(ctx, 16, sy, 348, 4, '#2e1f19');
    }
    for (let sx = 44; sx < 340; sx += 38) {
      px(ctx, sx, 194, 8, 18, '#593d30');
      px(ctx, sx + 2, 210, 4, 10, '#4a3227');
    }
    px(ctx, 24, 392, 32, 48, '#7cb8e0');
    px(ctx, 24, 424, 32, 16, '#487a44');
    px(ctx, 0, 440, 380, 18, '#5c4234');
    px(ctx, 112, 408, 66, 6, '#7a5946');
    px(ctx, 194, 374, 68, 6, '#7a5946');
    px(ctx, 272, 340, 84, 6, '#8c6650');

    if (!flags.foundGuysShield) {
      const hx = 306;
      const hy = 322;
      ctx.fillStyle = 'rgba(245, 200, 81, 0.32)';
      ctx.beginPath();
      ctx.arc(hx + 9, hy + 9 + bob, 14, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, hx + 2, hy + 1 + bob, 14, 16, '#1a1118');
      px(ctx, hx + 3, hy + 2 + bob, 12, 11, '#b5c4d8');
      px(ctx, hx + 5, hy + 13 + bob, 8, 3, '#b5c4d8');
      px(ctx, hx + 4, hy + 3 + bob, 10, 9, '#a82234');
      px(ctx, hx + 8, hy + 3 + bob, 2, 11, '#f5c851');
      px(ctx, hx + 4, hy + 7 + bob, 10, 2, '#f5c851');
    }

    if (!flags.hasLantern) {
      px(ctx, 170, 194, 194, 246, 'rgba(10, 7, 14, 0.78)');
    } else {
      const lx = player.x + player.w / 2;
      const ly = player.y + player.h / 2 - 4;
      const halo = ctx.createRadialGradient(lx, ly, 6, lx, ly, 76);
      halo.addColorStop(0, 'rgba(255, 224, 128, 0.34)');
      halo.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, 76, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (id === 'mill_house') {
    px(ctx, 0, 180, 380, 278, '#3b2b20');
    px(ctx, 16, 194, 348, 246, '#594433');
    for (let tx = 60; tx < 340; tx += 70) {
      px(ctx, tx, 194, 8, 246, '#422f22');
    }
    px(ctx, 24, 392, 32, 48, '#87c4eb');
    px(ctx, 24, 392, 32, 4, '#422f22');
    ctx.save();
    ctx.translate(184, 344);
    ctx.rotate(time * 0.9);
    px(ctx, -26, -5, 52, 10, '#8a5934');
    px(ctx, -5, -26, 10, 52, '#8a5934');
    px(ctx, -18, -18, 36, 36, '#7a7570');
    px(ctx, -6, -6, 12, 12, '#422f22');
    ctx.restore();
    px(ctx, 0, 440, 380, 18, '#6e4d32');
    px(ctx, 148, 408, 64, 6, '#8a5934');
    px(ctx, 236, 376, 102, 6, '#8a5934');
    px(ctx, 94, 416, 22, 24, '#e8dec8');
    px(ctx, 118, 422, 20, 18, '#ded2b8');
    if (!flags.foundMillStash) {
      px(ctx, 288, 360 + bob, 16, 14, '#e3ad3b');
      px(ctx, 291, 363 + bob, 10, 8, '#fff4b8');
    }
    return;
  }

  if (id === 'farm_barn') {
    px(ctx, 0, 180, 380, 278, '#422d1e');
    px(ctx, 16, 194, 348, 246, '#61432b');
    for (let tx = 56; tx < 340; tx += 64) {
      px(ctx, tx, 194, 8, 246, '#4a311e');
    }
    px(ctx, 24, 392, 32, 48, '#87c4eb');
    px(ctx, 24, 428, 32, 12, '#4b7a44');
    px(ctx, 0, 440, 380, 18, '#7a5432');
    px(ctx, 140, 408, 62, 6, '#cfa64c');
    px(ctx, 226, 374, 112, 6, '#8a5934');
    px(ctx, 142, 414, 42, 26, '#cfa64c');
    px(ctx, 284, 362, 24, 12, '#b88838');
    px(ctx, 288, 358, 5, 5, '#ffffff');
    px(ctx, 296, 358, 5, 5, '#f5ebd6');
    drawCharacter(ctx, 'chicken', { x: 274, y: 374, facing: 1, animTime: time, moving: false });
    drawCharacter(ctx, 'pig', { x: 210, y: 440, facing: -1, animTime: time, moving: false });
    return;
  }

  if (id === 'leycester_courtyard') {
    // Iconic two-story Tudor Black-and-White Timber Galleried Courtyard of Lord Leycester Hospital!
    px(ctx, 0, 180, 380, 278, '#3b281c');
    px(ctx, 16, 194, 348, 246, '#efe6d4');
    for (let tx = 20; tx < 360; tx += 20) {
      px(ctx, tx, 194, 4, 246, '#2b1c14');
    }
    px(ctx, 16, 384, 348, 8, '#4a2f1d');
    for (let gx = 80; gx < 310; gx += 12) {
      px(ctx, gx, 368, 3, 16, '#6e4526');
    }
    px(ctx, 76, 366, 236, 4, '#5c3920');
    for (const sx of [104, 184, 264]) {
      px(ctx, sx, 384, 16, 16, '#2b4d82');
      px(ctx, sx + 3, 387, 10, 10, '#f2c85b');
    }
    for (const wx of [96, 176, 256]) {
      px(ctx, wx, 250, 28, 32, '#241a18');
      px(ctx, wx + 2, 252, 24, 28, '#f5d27a');
      px(ctx, wx + 13, 252, 2, 28, '#2b1c14');
    }
    px(ctx, 24, 392, 32, 48, '#87c4eb');
    px(ctx, 0, 440, 380, 18, '#6e645b');
    px(ctx, 144, 344, 100, 6, '#5c3920');
    if (!flags.visitedLeycester) {
      ctx.fillStyle = 'rgba(245, 200, 81, 0.32)';
      ctx.beginPath();
      ctx.arc(194, 334 + bob, 14, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, 184, 326 + bob, 20, 16, '#1a1118');
      px(ctx, 185, 327 + bob, 18, 14, '#e6eef8');
      px(ctx, 189, 330 + bob, 10, 8, '#2b4d82');
    }
    return;
  }

  // Kenilworth Castle Grand Red-Sandstone State Hall!
  px(ctx, 0, 180, 380, 278, '#4a2424');
  px(ctx, 16, 194, 348, 246, '#633232');
  for (const wx of [100, 184, 268]) {
    px(ctx, wx, 222, 28, 62, '#241a26');
    px(ctx, wx + 3, 225, 22, 56, '#4a70ab');
    px(ctx, wx + 10, 238, 8, 16, '#f5c851');
  }
  px(ctx, 64, 232, 18, 54, '#a82234');
  px(ctx, 69, 244, 8, 26, '#f5c851');
  px(ctx, 314, 232, 18, 54, '#2b4d82');
  px(ctx, 319, 244, 8, 26, '#f5c851');
  px(ctx, 24, 392, 32, 48, '#87c4eb');
  px(ctx, 0, 440, 380, 18, '#544642');
  px(ctx, 144, 398, 116, 6, '#7a4b29');
  px(ctx, 152, 404, 10, 36, '#5c3920');
  px(ctx, 242, 404, 10, 36, '#5c3920');
  px(ctx, 294, 420, 6, 20, '#5c3920');
  px(ctx, 286, 414, 22, 8, '#a82234');
  px(ctx, 289, 412 + bob * 0.3, 16, 6, '#f5ebd6');
  if (flags.kenilworthComplete) {
    drawCharacter(ctx, 'queen', { x: 204, y: 440, facing: -1, animTime: time, moving: false });
  }
}
