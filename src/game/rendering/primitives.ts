export function px(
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

export function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function drawAshlarBlockArea(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  light: string,
  dark: string,
  mortar: string,
  blockW = 12,
  blockH = 6
): void {
  px(ctx, x, y, w, h, mortar);
  for (let by = y; by < y + h; by += blockH) {
    const row = Math.floor((by - y) / blockH);
    const offset = (row % 2) * (blockW / 2);
    for (let bx = x - offset; bx < x + w; bx += blockW) {
      const rx = Math.max(x, bx + 0.5);
      const rw = Math.min(x + w, bx + blockW - 0.5) - rx;
      const rh = Math.min(y + h, by + blockH - 0.5) - (by + 0.5);
      if (rw <= 0 || rh <= 0) continue;
      const r = hash2d(bx, by);
      const col = r > 0.7 ? light : r < 0.28 ? dark : base;
      px(ctx, rx, by + 0.5, rw, rh, col);
      // Subtle top bevel highlight
      px(ctx, rx, by + 0.5, rw, 0.5, 'rgba(255,255,255,0.08)');
    }
  }
}

/**
 * Draws an inviting half-open Tudor oak exterior doorway (single or double doors)
 * with plank grain, wrought-iron strap hinges, brass ring handle & warm interior glow
 * so enterable buildings look welcoming instead of a flat black hole!
 */
export function drawHalfOpenOakDoor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  doubleDoor = true,
  glowColor = '#c98e40'
): void {
  // Warm candlelit/hearth interior backdrop (instead of a stark black void)
  px(ctx, x, y, w, h, '#24181c');
  const innerPad = Math.max(3, Math.floor(w * 0.14));
  px(ctx, x + innerPad, y + 4, w - innerPad * 2, h - 4, '#362322');
  // Soft warm lantern light pooling near the threshold floor
  px(ctx, x + innerPad + 2, y + Math.floor(h * 0.55), w - (innerPad + 2) * 2, Math.ceil(h * 0.45), glowColor);
  px(ctx, x + innerPad + 2, y + Math.floor(h * 0.55), w - (innerPad + 2) * 2, Math.ceil(h * 0.45), 'rgba(36, 24, 28, 0.55)');

  const drawLeaf = (lx: number, ly: number, lw: number, lh: number, hingeOnLeft: boolean) => {
    // Oak door leaf body & plank grain
    px(ctx, lx, ly, lw, lh, '#6b4224');
    px(ctx, lx + 1, ly + 1, Math.max(1, lw - 2), lh - 2, '#7d4e2b');
    for (let pxOff = 4; pxOff < lw - 1; pxOff += 4) {
      px(ctx, lx + pxOff, ly + 1, 1, lh - 2, '#4a2c17');
    }
    // Foreshortened sunlit inner bevel edge (shows the door is swung partway open!)
    const edgeX = hingeOnLeft ? lx + lw - 2 : lx;
    px(ctx, edgeX, ly, 2, lh, '#9e693e');
    // Wrought-iron strap hinges
    const h1 = ly + Math.floor(lh * 0.24);
    const h2 = ly + Math.floor(lh * 0.72);
    const hingeLen = Math.max(4, Math.floor(lw * 0.65));
    const hx = hingeOnLeft ? lx : lx + lw - hingeLen;
    px(ctx, hx, h1, hingeLen, 2, '#2d323b');
    px(ctx, hx, h2, hingeLen, 2, '#2d323b');
    // Brass ring door-pull
    const ringX = hingeOnLeft ? lx + lw - 5 : lx + 3;
    px(ctx, ringX, ly + Math.floor(lh * 0.52), 2.5, 3, '#f2c85b');
  };

  if (doubleDoor) {
    const leftW = Math.max(6, Math.round(w * 0.34));
    const rightW = Math.max(5, Math.round(w * 0.26));
    drawLeaf(x, y, leftW, h, true);
    drawLeaf(x + w - rightW, y, rightW, h, false);
  } else {
    const leafW = Math.max(7, Math.round(w * 0.54));
    drawLeaf(x, y, leafW, h, true);
  }
}
