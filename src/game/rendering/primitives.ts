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
