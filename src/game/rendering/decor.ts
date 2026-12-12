import { RoomDef } from '../types';
import { drawAshlarBlockArea, px } from './primitives';

export function drawStaticRoomDecor(ctx: CanvasRenderingContext2D, room: RoomDef): void {
  for (const d of room.decor) {
    switch (d.kind) {
      case 'stained_glass': {
        const dw = d.w ?? 48;
        const dh = d.h ?? 58;
        // Carved Gothic stone lancet frame
        px(ctx, d.x - 4, d.y - 4, dw + 8, dh + 8, '#3d333d');
        px(ctx, d.x - 2, d.y - 2, dw + 4, dh + 4, '#594b59');
        px(ctx, d.x, d.y, dw, dh, '#1a325c');
        // Diamond leaded glass lattice
        for (let gy = d.y + 4; gy < d.y + dh - 4; gy += 8) {
          for (let gx = d.x + 4; gx < d.x + dw - 4; gx += 8) {
            px(ctx, gx, gy, 5, 5, (gx + gy) % 16 === 0 ? '#274c8a' : '#1f3d70');
          }
        }
        // Radiant Tudor Rose medallion in center
        px(ctx, d.x + 12, d.y + 14, 24, 24, '#8c1d2b');
        px(ctx, d.x + 15, d.y + 17, 18, 18, '#c93444');
        px(ctx, d.x + 18, d.y + 20, 12, 12, '#f5c851');
        px(ctx, d.x + 21, d.y + 23, 6, 6, '#fff4cc');
        // Lead mullions
        px(ctx, d.x + dw / 2 - 1, d.y, 2, dh, '#1c1521');
        px(ctx, d.x, d.y + dh / 2 - 1, dw, 2, '#1c1521');
        break;
      }
      case 'four_poster': {
        const bw = d.w ?? 70;
        const bh = d.h ?? 56;
        // Carved oak bedposts
        px(ctx, d.x, d.y, 4, bh, '#4d2d1a');
        px(ctx, d.x + 1, d.y, 1.5, bh, '#78482b');
        px(ctx, d.x + bw - 4, d.y, 4, bh, '#4d2d1a');
        px(ctx, d.x + bw - 3, d.y, 1.5, bh, '#78482b');
        // Royal crimson velvet canopy & gold fringe
        px(ctx, d.x - 1, d.y, bw + 2, 7, '#871b28');
        px(ctx, d.x, d.y + 6, bw, 3, '#e8b948');
        // Draped side curtains
        px(ctx, d.x + 3, d.y + 9, 8, 28, '#6e1621');
        px(ctx, d.x + bw - 11, d.y + 9, 8, 28, '#6e1621');
        // Mattress, embroidered quilt & pillows
        px(ctx, d.x + 4, d.y + 34, bw - 8, 15, '#a82834');
        px(ctx, d.x + 4, d.y + 34, bw - 8, 3, '#f5c851');
        px(ctx, d.x + 7, d.y + 27, 16, 8, '#f5ead6');
        px(ctx, d.x + 8, d.y + 28, 12, 4, '#ffffff');
        break;
      }
      case 'bookshelf': {
        const sw = d.w ?? 36;
        const sh = d.h ?? 54;
        px(ctx, d.x, d.y, sw, sh, '#4a2d1b');
        px(ctx, d.x + 1, d.y + 1, sw - 2, 2, '#73482c');
        for (let row = 0; row < 3; row++) {
          const ry = d.y + 5 + row * 15;
          px(ctx, d.x + 3, ry, sw - 6, 12, '#241612');
          const colors = ['#a82834', '#2b5876', '#d9a43b', '#2e6b4e', '#6e3b6e'];
          for (let b = 0; b < 6; b++) {
            const bh2 = 8 + ((b + row) % 3);
            px(ctx, d.x + 4 + b * 4.5, ry + 12 - bh2, 3.5, bh2, colors[(b + row) % colors.length]);
            px(ctx, d.x + 4 + b * 4.5, ry + 12 - bh2 + 2, 3.5, 1, '#f5c851');
          }
        }
        break;
      }
      case 'tapestry': {
        const tw = d.w ?? 34;
        const th = d.h ?? 54;
        px(ctx, d.x - 3, d.y, tw + 6, 3, '#c89b46');
        px(ctx, d.x - 4, d.y - 0.5, 3, 4, '#f5c851');
        px(ctx, d.x + tw + 1, d.y - 0.5, 3, 4, '#f5c851');
        px(ctx, d.x, d.y + 3, tw, th, d.color ?? '#9e2632');
        px(ctx, d.x + 3, d.y + 6, tw - 6, th - 10, '#d9a43b');
        px(ctx, d.x + 5, d.y + 8, tw - 10, th - 14, d.color ?? '#9e2632');
        // Woven heraldic motif inside tapestry
        px(ctx, d.x + tw / 2 - 4, d.y + 18, 8, 14, '#f5c851');
        px(ctx, d.x + tw / 2 - 2, d.y + 20, 4, 10, '#781d26');
        // Bottom gold fringe
        for (let fx = d.x + 1; fx < d.x + tw - 1; fx += 3) {
          px(ctx, fx, d.y + 3 + th, 1.5, 3, '#e8b948');
        }
        break;
      }
      case 'hearth': {
        const hw = d.w ?? 54;
        const hh = d.h ?? 54;
        drawAshlarBlockArea(ctx, d.x, d.y, hw, hh, '#5e5663', '#736a7a', '#4a434f', '#2b252e', 9, 6);
        px(ctx, d.x - 4, d.y, hw + 8, 5, '#7c7385'); // carved stone mantle
        px(ctx, d.x - 4, d.y, hw + 8, 1.5, '#9d93a8');
        // Hearth crest above fire
        px(ctx, d.x + hw / 2 - 5, d.y + 6, 10, 7, '#a82834');
        px(ctx, d.x + hw / 2 - 3, d.y + 8, 6, 3, '#f5c851');
        // Dark fire opening
        px(ctx, d.x + 8, d.y + 16, hw - 16, hh - 16, '#171016');
        break;
      }
      case 'banquet_table': {
        const tw = d.w ?? 116;
        // Carved oak trestle legs
        px(ctx, d.x + 10, d.y + 10, 6, 14, '#4d2f1c');
        px(ctx, d.x + tw - 16, d.y + 10, 6, 14, '#4d2f1c');
        px(ctx, d.x + 12, d.y + 19, tw - 24, 3, '#3d2415');
        // Tabletop & embroidered ivory linen runner
        px(ctx, d.x, d.y, tw, 5, '#8c5a32');
        px(ctx, d.x, d.y, tw, 1.5, '#b87d4b');
        px(ctx, d.x + 4, d.y + 4, tw - 8, 8, '#f2e8d4');
        px(ctx, d.x + 4, d.y + 10, tw - 8, 2, '#d9a43b');
        // Royal feast spread: golden goblets, roast platter, candelabrum, fruit bowl
        px(ctx, d.x + 14, d.y - 6, 4, 6, '#f5c851');
        px(ctx, d.x + 24, d.y - 5, 4, 5, '#e0ac3a');
        px(ctx, d.x + 44, d.y - 7, 24, 7, '#a85324'); // roast boar
        px(ctx, d.x + 42, d.y - 2, 28, 2, '#c8d2de'); // silver platter
        px(ctx, d.x + 78, d.y - 9, 8, 9, '#f5c851'); // candelabrum
        px(ctx, d.x + 94, d.y - 5, 10, 5, '#8c2332'); // fruit bowl
        break;
      }
      case 'banner': {
        px(ctx, d.x - 2, d.y, 22, 2.5, '#c89b46');
        px(ctx, d.x, d.y + 2, 18, 28, d.color ?? '#a82834');
        px(ctx, d.x + 2, d.y + 4, 14, 24, d.color === '#2b4d82' ? '#365e9c' : '#bf303d');
        px(ctx, d.x + 5, d.y + 8, 8, 12, '#f5c851');
        px(ctx, d.x + 3, d.y + 30, 12, 4, d.color ?? '#a82834');
        px(ctx, d.x + 6, d.y + 34, 6, 4, d.color ?? '#a82834');
        break;
      }
      case 'armour_stand': {
        px(ctx, d.x + 2, d.y + 35, 12, 5, '#593a22');
        px(ctx, d.x + 5, d.y + 12, 6, 23, '#6e7a8c');
        px(ctx, d.x + 2, d.y + 13, 12, 12, '#919eb0');
        px(ctx, d.x + 4, d.y + 14, 5, 9, '#c7d3e3'); // steel glint
        px(ctx, d.x + 4, d.y + 4, 8, 8, '#8592a6');
        px(ctx, d.x + 5, d.y + 7, 6, 1.5, '#252933'); // visor slit
        px(ctx, d.x + 7, d.y, 3, 4, '#a82834'); // crimson plume
        break;
      }
      case 'weapon_rack': {
        px(ctx, d.x, d.y + 30, d.w ?? 42, 5, '#5e3b22');
        px(ctx, d.x, d.y + 14, d.w ?? 42, 3, '#5e3b22');
        for (let i = 0; i < 4; i++) {
          px(ctx, d.x + 5 + i * 9, d.y + 5, 2, 28, '#875734');
          px(ctx, d.x + 3.5 + i * 9, d.y, 5, 7, '#b5c2d4');
          px(ctx, d.x + 4.5 + i * 9, d.y + 1, 2, 5, '#e2ebf5');
        }
        break;
      }
      case 'crate': {
        const cw = d.w ?? 46;
        const ch = d.h ?? 26;
        px(ctx, d.x, d.y, cw, ch, '#59381f');
        px(ctx, d.x + 2, d.y + 2, cw - 4, ch - 4, '#805330');
        px(ctx, d.x + 2, d.y + ch / 2 - 1.5, cw - 4, 3, '#59381f');
        // Iron corner brackets
        px(ctx, d.x, d.y, 4, 4, '#474c59');
        px(ctx, d.x + cw - 4, d.y, 4, 4, '#474c59');
        px(ctx, d.x, d.y + ch - 4, 4, 4, '#474c59');
        px(ctx, d.x + cw - 4, d.y + ch - 4, 4, 4, '#474c59');
        break;
      }
      case 'arch': {
        const aw = d.w ?? 68;
        const ah = d.h ?? 96;
        // Ribbed Norman stone arch
        px(ctx, d.x, d.y + 12, 6, ah - 12, '#474c5c');
        px(ctx, d.x + aw - 6, d.y + 12, 6, ah - 12, '#474c5c');
        px(ctx, d.x + 4, d.y + 8, aw - 8, 6, '#565c70');
        px(ctx, d.x + 12, d.y + 4, aw - 24, 5, '#62687d');
        break;
      }
      case 'barrel': {
        px(ctx, d.x, d.y, 16, 24, '#6e4527');
        px(ctx, d.x + 2, d.y + 1, 5, 22, '#8a5834');
        px(ctx, d.x, d.y + 5, 16, 2.5, '#3b3e4a');
        px(ctx, d.x, d.y + 17, 16, 2.5, '#3b3e4a');
        break;
      }
      case 'rockets': {
        px(ctx, d.x, d.y + 24, 34, 12, '#5c3c24');
        const cols = ['#d94148', '#f5c851', '#4aa8d8'];
        for (let i = 0; i < 3; i++) {
          px(ctx, d.x + 5 + i * 10, d.y + 8, 5, 18, cols[i]);
          px(ctx, d.x + 6 + i * 10, d.y + 4, 3, 4, '#fff2c2');
          px(ctx, d.x + 7 + i * 10, d.y + 2, 1, 2, '#f59831');
        }
        break;
      }
      case 'herbs': {
        px(ctx, d.x - 4, d.y, (d.w ?? 80) + 8, 2.5, '#6e472b');
        for (let hx = d.x; hx < d.x + (d.w ?? 80); hx += 13) {
          px(ctx, hx + 4, d.y + 2, 1, 5, '#b8976a');
          px(ctx, hx + 1, d.y + 7, 7, 9, '#3d6b3b');
          px(ctx, hx + 3, d.y + 8, 3, 6, '#629456');
        }
        break;
      }
      case 'brazier': {
        px(ctx, d.x - 6, d.y - 12, 12, 12, '#34333d');
        px(ctx, d.x - 9, d.y - 17, 18, 5, '#4f4e5c');
        px(ctx, d.x - 7, d.y - 17, 14, 2, '#6f6e80');
        break;
      }
      case 'topiary': {
        const tw = d.w ?? 48;
        const th = d.h ?? 52;
        px(ctx, d.x + tw / 2 - 4, d.y + th - 14, 8, 14, '#4f3524');
        px(ctx, d.x + 4, d.y + 8, tw - 8, th - 18, '#1f4f32');
        px(ctx, d.x + 8, d.y + 2, tw - 16, th - 16, '#2d6e45');
        px(ctx, d.x + 12, d.y + 6, tw - 24, 8, '#3f8f5a');
        break;
      }
      case 'fountain': {
        const fw = d.w ?? 56;
        px(ctx, d.x, d.y + 12, fw, 16, '#696678');
        px(ctx, d.x - 2, d.y + 10, fw + 4, 4, '#8a869c');
        px(ctx, d.x + 4, d.y + 13, fw - 8, 5, '#3b7ea8'); // basin water
        px(ctx, d.x + fw / 2 - 4, d.y - 2, 8, 16, '#7a778a'); // center pedestal
        break;
      }
      case 'portcullis_winch': {
        const pw = d.w ?? 70;
        px(ctx, d.x, d.y + 24, pw, 6, '#593822');
        px(ctx, d.x + 12, d.y + 8, 46, 16, '#754b2c'); // oak windlass drum
        px(ctx, d.x + 16, d.y + 10, 38, 12, '#474c59'); // wrapped iron chains
        px(ctx, d.x + 4, d.y + 2, 8, 34, '#6e4527');
        px(ctx, d.x + pw - 12, d.y + 2, 8, 34, '#6e4527');
        break;
      }
      case 'chains': {
        for (let cy = d.y; cy < d.y + 42; cy += 6) {
          px(ctx, d.x, cy, 3, 4, '#595f6e');
          px(ctx, d.x + 1, cy + 3, 2, 3, '#3b3f4a');
        }
        break;
      }
      case 'beacon': {
        px(ctx, d.x - 10, d.y - 16, 20, 16, '#383842');
        px(ctx, d.x - 14, d.y - 24, 28, 9, '#4f4e5c');
        for (let bx = d.x - 12; bx <= d.x + 10; bx += 5) {
          px(ctx, bx, d.y - 24, 2, 9, '#23232b');
        }
        break;
      }
      case 'page_bed': {
        // Pip's cozy timber page pallet & crimson quilt beside the Great Hall hearth!
        px(ctx, d.x, d.y + 8, 26, 8, '#5e3b22');
        px(ctx, d.x + 2, d.y + 4, 22, 6, '#a82834');
        px(ctx, d.x + 2, d.y + 4, 22, 2, '#f5c851');
        px(ctx, d.x + 3, d.y + 1, 8, 4, '#f4ead5'); // plump pillow
        break;
      }
      case 'forge': {
        // Castle Forge stone furnace, timber lean-to shelter posts (supports roof eave at x=1188..1242!), iron anvil & quench barrel
        drawAshlarBlockArea(ctx, d.x, d.y, 32, 40, '#4f4959', '#625b6e', '#3a3542', '#231f29', 8, 5);
        px(ctx, d.x + 6, d.y + 18, 20, 14, '#1c1218');
        // Sturdy timber lean-to shelter posts holding up the terracotta forge canopy (x=1188..1242, y=414..440)
        px(ctx, d.x + 38, d.y + 16, 4, 24, '#4d2f1c');
        px(ctx, d.x + 39, d.y + 16, 2, 24, '#6e4526');
        px(ctx, d.x + 80, d.y + 16, 4, 24, '#4d2f1c');
        px(ctx, d.x + 81, d.y + 16, 2, 24, '#6e4526');
        // Diagonal timber knee-braces & oak quenching barrel under the lean-to
        px(ctx, d.x + 42, d.y + 18, 6, 3, '#5c3920');
        px(ctx, d.x + 74, d.y + 18, 6, 3, '#5c3920');
        px(ctx, d.x + 60, d.y + 26, 12, 14, '#5e3a22');
        px(ctx, d.x + 60, d.y + 29, 12, 2, '#474f5c'); // iron barrel hoop
        px(ctx, d.x + 60, d.y + 36, 12, 2, '#474f5c');
        px(ctx, d.x + 36, d.y + 28, 14, 12, '#3d424f'); // anvil
        px(ctx, d.x + 33, d.y + 25, 20, 5, '#697282');
        break;
      }
      case 'merchant_stall': {
        // Pedlar Bess's colorful Tudor Trading Post stall
        const sw = d.w ?? 42;
        const sh = d.h ?? 48;
        // Wooden support posts & counter
        px(ctx, d.x + 2, d.y + 12, 4, sh - 12, '#5e3a22');
        px(ctx, d.x + sw - 6, d.y + 12, 4, sh - 12, '#5e3a22');
        px(ctx, d.x, d.y + sh - 16, sw, 16, '#6e4527');
        px(ctx, d.x, d.y + sh - 16, sw, 3, '#9c6840');
        // Striped emerald & gold Tudor market awning
        for (let sx = 0; sx < sw; sx += 7) {
          px(ctx, d.x + sx, d.y + 4, 7, 10, (sx / 7) % 2 === 0 ? '#2b6b4c' : '#e3ad3b');
        }
        px(ctx, d.x - 2, d.y + 13, sw + 4, 2, '#1c1218');
        // Tiny wares on counter (satchel, boots, spyglass)
        px(ctx, d.x + 6, d.y + sh - 21, 7, 5, '#7a482c');
        px(ctx, d.x + 17, d.y + sh - 20, 6, 4, '#f5c851');
        px(ctx, d.x + 28, d.y + sh - 21, 7, 5, '#3b5882');
        break;
      }
      case 'palisade': {
        // Sharpened oak Saxon-Norman Hill Fort palisade stakes along the summit ridge!
        const pw = d.w ?? 196;
        for (let sx = d.x; sx < d.x + pw; sx += 8) {
          px(ctx, sx, d.y - 18, 6, 20, '#5e3b22');
          px(ctx, sx + 1, d.y - 22, 4, 4, '#7a4e2e');
          px(ctx, sx + 2, d.y - 24, 2, 2, '#9c6840');
        }
        px(ctx, d.x, d.y - 8, pw, 3, '#422816');
        break;
      }
      case 'hill_watchtower': {
        // Ancient Saxon-Norman Timber Keep Watchtower crowning the Hill Fort!
        const tw = d.w ?? 84;
        const th = d.h ?? 98;
        // Heavy corner timber posts & cross-bracing
        px(ctx, d.x + 6, d.y + 22, 7, th - 22, '#59371f');
        px(ctx, d.x + tw - 13, d.y + 22, 7, th - 22, '#59371f');
        px(ctx, d.x + 13, d.y + 58, tw - 26, 6, '#6e4527');
        // Upper wooden lookout cabin
        px(ctx, d.x + 2, d.y + 24, tw - 4, 36, '#704729');
        px(ctx, d.x + 4, d.y + 26, tw - 8, 32, '#8a5935');
        px(ctx, d.x + 14, d.y + 34, 18, 14, '#241812'); // lookout window
        px(ctx, d.x + tw - 32, d.y + 34, 18, 14, '#241812');
        // Steep pitched shingle roof & flagpole
        for (let r = 0; r < 9; r++) {
          px(ctx, d.x - 2 + r * 4, d.y + 22 - r * 2.5, tw + 4 - r * 8, 3, r % 2 === 0 ? '#4d3024' : '#633e2f');
        }
        px(ctx, d.x + tw / 2 - 1, d.y - 14, 2, 16, '#8a5e3b');
        px(ctx, d.x + tw / 2 + 1, d.y - 14, 16, 6, '#a82834');
        px(ctx, d.x + tw / 2 + 5, d.y - 12, 4, 2, '#f5c851');
        break;
      }
      case 'barn': {
        // Tudor Half-Timbered Thatched Castle Barn
        const bw = d.w ?? 118;
        const bh = d.h ?? 96;
        px(ctx, d.x + 6, d.y + 26, bw - 12, bh - 26, '#dfd0b4');
        px(ctx, d.x + 6, d.y + 26, 6, bh - 26, '#54331d');
        px(ctx, d.x + bw - 12, d.y + 26, 6, bh - 26, '#54331d');
        px(ctx, d.x + 6, d.y + 58, bw - 12, 5, '#54331d');
        // Double wooden barn doors & hayloft window
        px(ctx, d.x + bw / 2 - 18, d.y + 62, 36, 34, '#6e4527');
        px(ctx, d.x + bw / 2 - 1, d.y + 62, 2, 34, '#362113');
        px(ctx, d.x + bw / 2 - 10, d.y + 34, 20, 18, '#2b1b12');
        px(ctx, d.x + bw / 2 - 8, d.y + 46, 16, 6, '#d9b259'); // hay peeking out!
        // Golden thatched roof
        for (let r = 0; r < 10; r++) {
          px(ctx, d.x + r * 3, d.y + 24 - r * 2.4, bw - r * 6, 3.5, r % 2 === 0 ? '#b88f42' : '#cfa655');
        }
        break;
      }
      case 'haystack': {
        const hw = d.w ?? 42;
        const hh = d.h ?? 28;
        px(ctx, d.x + 4, d.y + 8, hw - 8, hh - 8, '#c9a049');
        px(ctx, d.x + 10, d.y + 2, hw - 20, 8, '#e3be68');
        px(ctx, d.x, d.y + hh - 8, hw, 8, '#a67f35');
        break;
      }
      case 'oak_tree': {
        // Towering ancient Forest of Arden Oak Tree!
        const ow = d.w ?? 96;
        const oh = d.h ?? 140;
        px(ctx, d.x + ow / 2 - 10, d.y + 48, 20, oh - 48, '#4a3121');
        px(ctx, d.x + ow / 2 - 6, d.y + 48, 8, oh - 48, '#63432e');
        // Broad layered emerald oak canopy
        px(ctx, d.x + 6, d.y + 18, ow - 12, 38, '#1e4d29');
        px(ctx, d.x, d.y + 30, ow, 30, '#286335');
        px(ctx, d.x + 16, d.y + 4, ow - 32, 24, '#367d44');
        px(ctx, d.x + 24, d.y + 10, ow - 48, 12, '#489956');
        break;
      }
      case 'wheat_field': {
        // Golden Warwickshire harvest wheat & barley stalks
        const ww = d.w ?? 120;
        const wh = d.h ?? 28;
        px(ctx, d.x, d.y + wh - 10, ww, 10, '#a68232');
        for (let sx = d.x + 2; sx < d.x + ww - 2; sx += 5) {
          const h = wh - 4 + ((sx * 3) % 6);
          px(ctx, sx, d.y + wh - h, 3, h, sx % 10 === 0 ? '#e6c25a' : '#cfa642');
          px(ctx, sx, d.y + wh - h - 2, 3, 3, '#f7dd86');
        }
        break;
      }
      case 'country_milestone': {
        // Wooden & stone Tudor country signpost ("To Kenilworth")
        px(ctx, d.x + 10, d.y + 4, 4, 32, '#5e3a22');
        px(ctx, d.x + 2, d.y + 8, 22, 9, '#b88446');
        px(ctx, d.x + 22, d.y + 9, 4, 7, '#d9a452'); // arrow tip pointing east to Kenilworth!
        px(ctx, d.x + 4, d.y + 11, 14, 2, '#3b2416');
        break;
      }
      case 'stone_bridge': {
        // Arched Tudor Stone Bridge over the River Avon into Warwick Market Square
        const bw = d.w ?? 68;
        px(ctx, d.x, d.y + 20, bw, 8, '#7a736e');
        px(ctx, d.x, d.y + 16, bw, 4, '#968e88'); // stone parapet wall
        // Parapet crenellations
        for (let bx = d.x + 2; bx < d.x + bw - 4; bx += 10) {
          px(ctx, bx, d.y + 13, 6, 3, '#a89f98');
        }
        // Stone bridge piers & arch shadow
        px(ctx, d.x + 4, d.y + 28, 10, 14, '#59534f');
        px(ctx, d.x + bw - 14, d.y + 28, 10, 14, '#59534f');
        px(ctx, d.x + 14, d.y + 28, bw - 28, 4, '#383330');
        break;
      }
      case 'market_cross': {
        // Historic Warwick Tudor Market Cross & Bell-Lantern
        const cx = d.x;
        const cy = d.y;
        const cw = d.w ?? 56;
        const ch = d.h ?? 92;
        // Stepped stone base
        px(ctx, cx, cy + ch - 8, cw, 8, '#7d756e');
        px(ctx, cx + 4, cy + ch - 14, cw - 8, 6, '#8f867e');
        // Open stone arcade pillars
        px(ctx, cx + 8, cy + 28, 6, ch - 42, '#9c9288');
        px(ctx, cx + cw - 14, cy + 28, 6, ch - 42, '#9c9288');
        px(ctx, cx + cw / 2 - 3, cy + 28, 6, ch - 42, '#857c73');
        // Tudor pitched stone canopy & gilded finial cross
        px(ctx, cx + 2, cy + 22, cw - 4, 7, '#63534b');
        px(ctx, cx + 10, cy + 14, cw - 20, 8, '#78655c');
        px(ctx, cx + 18, cy + 8, cw - 36, 6, '#8c776d');
        px(ctx, cx + cw / 2 - 1, cy - 2, 3, 12, '#f2c85b');
        px(ctx, cx + cw / 2 - 5, cy + 2, 11, 2, '#f2c85b');
        break;
      }
      case 'bakery_stall': {
        // Baker Cecily's Spice & Sugarplate Stall
        const sw = d.w ?? 58;
        const sh = d.h ?? 50;
        px(ctx, d.x + 4, d.y + 10, 4, sh - 10, '#6e4526');
        px(ctx, d.x + sw - 8, d.y + 10, 4, sh - 10, '#6e4526');
        px(ctx, d.x + 2, d.y + sh - 16, sw - 4, 16, '#8a5934');
        px(ctx, d.x + 2, d.y + sh - 18, sw - 4, 3, '#b57b4a');
        // Pastries & honey jars on counter
        px(ctx, d.x + 10, d.y + sh - 23, 9, 5, '#e8b054');
        px(ctx, d.x + 24, d.y + sh - 24, 8, 6, '#f2d98d');
        px(ctx, d.x + 38, d.y + sh - 23, 8, 5, '#d96b43');
        // Crimson & cream striped awning
        for (let i = 0; i < 6; i++) {
          px(ctx, d.x + i * (sw / 6), d.y, sw / 6 + 1, 11, i % 2 === 0 ? '#a82834' : '#f2e6cf');
        }
        break;
      }
      case 'tailor_stall': {
        // Mistress Clara's Royal Velvet & Masquerade Stall
        const sw = d.w ?? 58;
        const sh = d.h ?? 50;
        px(ctx, d.x + 4, d.y + 10, 4, sh - 10, '#5c3920');
        px(ctx, d.x + sw - 8, d.y + 10, 4, sh - 10, '#5c3920');
        px(ctx, d.x + 2, d.y + sh - 16, sw - 4, 16, '#754829');
        px(ctx, d.x + 2, d.y + sh - 18, sw - 4, 3, '#a66b3d');
        // Velvet bolts & golden masks on counter
        px(ctx, d.x + 10, d.y + sh - 24, 10, 6, '#2b4d82');
        px(ctx, d.x + 25, d.y + sh - 23, 9, 5, '#f2c85b');
        px(ctx, d.x + 39, d.y + sh - 24, 9, 6, '#8a2be2');
        // Royal sapphire & gold striped awning
        for (let i = 0; i < 6; i++) {
          px(ctx, d.x + i * (sw / 6), d.y, sw / 6 + 1, 11, i % 2 === 0 ? '#2b4d82' : '#f2c85b');
        }
        break;
      }
      case 'order_board': {
        // Wooden Royal Banquet Order Noticeboard
        px(ctx, d.x + 6, d.y + 20, 4, 20, '#5c3920');
        px(ctx, d.x + 24, d.y + 20, 4, 20, '#5c3920');
        px(ctx, d.x, d.y + 2, 34, 24, '#6e4526');
        px(ctx, d.x + 3, d.y + 5, 28, 18, '#a87c4f');
        // Pinned royal parchment scroll with wax seal
        px(ctx, d.x + 7, d.y + 7, 10, 13, '#f5ebd6');
        px(ctx, d.x + 19, d.y + 8, 9, 11, '#f0e2c4');
        px(ctx, d.x + 11, d.y + 16, 3, 3, '#b82534');
        break;
      }
      case 'sandstone_cliff': {
        // Towering Warwickshire red-ochre sandstone cliff face!
        const sw = d.w ?? 432;
        const sh = d.h ?? 234;
        px(ctx, d.x + 18, d.y + 24, sw - 26, sh - 24, '#7d563c');
        px(ctx, d.x + 40, d.y + 10, sw - 54, 24, '#8f6346');
        // Mossy grass & ivy cap atop the sandstone bluff
        px(ctx, d.x + 32, d.y + 4, sw - 40, 10, '#366b38');
        px(ctx, d.x + 14, d.y + 18, 30, 8, '#3d7840');
        // Horizontal sedimentary sandstone striations
        for (let sy = d.y + 34; sy < d.y + sh - 12; sy += 22) {
          px(ctx, d.x + 22, sy, sw - 34, 4, '#694630');
          px(ctx, d.x + 30, sy + 9, sw - 50, 3, '#9c6e4e');
        }
        break;
      }
      case 'hermit_chapel': {
        // Carved Gothic sandstone chapel arch of Guy's Cliffe (c. 1423)
        const cw = d.w ?? 108;
        const ch = d.h ?? 84;
        px(ctx, d.x, d.y + 10, cw, ch - 10, '#5e4332');
        px(ctx, d.x + 8, d.y + 18, cw - 16, ch - 18, '#2b1e1b'); // recessed chapel nave
        // Stone archway ribs & leaded lancet window
        px(ctx, d.x + 4, d.y + 10, 8, ch - 10, '#9c785c');
        px(ctx, d.x + cw - 12, d.y + 10, 8, ch - 10, '#9c785c');
        px(ctx, d.x + cw / 2 - 8, d.y + 26, 16, 26, '#3a4d78');
        px(ctx, d.x + cw / 2 - 6, d.y + 28, 12, 22, '#698cd4'); // stained chapel lancet
        // Carved altar & twin glowing candles
        px(ctx, d.x + 34, d.y + ch - 18, 40, 18, '#876952');
        px(ctx, d.x + 40, d.y + ch - 24, 3, 6, '#fff6db');
        px(ctx, d.x + 65, d.y + ch - 24, 3, 6, '#fff6db');
        px(ctx, d.x + 40, d.y + ch - 27, 3, 3, '#ffcf54');
        px(ctx, d.x + 65, d.y + ch - 27, 3, 3, '#ffcf54');
        break;
      }
      case 'cave_grotto': {
        // Deep cutaway sandstone cavern & upper relic grotto
        const gw = d.w ?? 176;
        const gh = d.h ?? 160;
        px(ctx, d.x, d.y + 14, gw, gh - 14, '#241815');
        px(ctx, d.x + 12, d.y, gw - 24, 18, '#2e201c');
        // Hanging sandstone stalactites
        for (let gx = d.x + 18; gx < d.x + gw - 18; gx += 26) {
          px(ctx, gx, d.y + 4, 6, 14, '#6e4c36');
          px(ctx, gx + 1, d.y + 16, 4, 7, '#593c2a');
        }
        break;
      }
      case 'kenilworth_causeway': {
        // Kenilworth Castle's famous stone causeway across the Great Mere Lake!
        const cw = d.w ?? 280;
        px(ctx, d.x, d.y + 24, cw, 20, '#6e443d'); // red-sandstone causeway wall
        px(ctx, d.x, d.y + 20, cw, 5, '#8c584f');
        for (let cx = d.x + 4; cx < d.x + cw - 8; cx += 20) {
          px(ctx, cx, d.y + 15, 10, 5, '#9e665c'); // crenellated parapet
        }
        // Timber Lookout Tower at x=3168
        px(ctx, d.x + 84, d.y, 5, 44, '#5e3a1f');
        px(ctx, d.x + 134, d.y, 5, 44, '#5e3a1f');
        px(ctx, d.x + 78, d.y, 68, 6, '#7a4b29');
        break;
      }
      case 'kenilworth_gatehouse': {
        // Earl Robert Dudley's iconic Red-Sandstone Kenilworth Gatehouse (built 1570â€“1572)!
        const gw = d.w ?? 196;
        const gh = d.h ?? 230;
        // Twin red-sandstone corner turrets
        px(ctx, d.x, d.y + 12, 46, gh - 12, '#8c443c');
        px(ctx, d.x + gw - 46, d.y + 12, 46, gh - 12, '#8c443c');
        // Central gatehouse block
        px(ctx, d.x + 36, d.y + 26, gw - 72, gh - 26, '#7a3b34');
        // Crenellated sandstone parapets & Tudor finials
        for (let bx = d.x; bx < d.x + gw; bx += 16) {
          px(ctx, bx, d.y + 6, 10, 8, '#a3544b');
        }
        // Tall Elizabethan mullioned windows
        for (const wx of [d.x + 14, d.x + 70, d.x + 106, d.x + gw - 30]) {
          px(ctx, wx, d.y + 52, 18, 34, '#241a26');
          px(ctx, wx + 2, d.y + 54, 14, 30, '#4f73a8');
          px(ctx, wx + 8, d.y + 54, 2, 30, '#1c141e');
          px(ctx, wx + 2, d.y + 68, 14, 2, '#1c141e');
        }
        // Grand arched Kenilworth Castle Entrance Portal
        px(ctx, d.x + 68, d.y + gh - 72, 60, 72, '#592924');
        px(ctx, d.x + 76, d.y + gh - 64, 44, 64, '#1f151c');
        px(ctx, d.x + 86, d.y + gh - 84, 24, 14, '#f2c85b'); // Leicester's gilded Bear crest!
        break;
      }
      case 'leycester_westgate': {
        // 12th-Century Warwick West Gate Archway with St James's Chantry Chapel perched atop!
        const gx = d.x;
        const gy = d.y;
        const gw = d.w ?? 94;
        const gh = d.h ?? 218;
        // Lower 12th-century dressed sandstone West Gate piers
        px(ctx, gx, gy + 128, gw, gh - 128, '#8a7a65');
        // Upper Chantry Chapel of St James (perched right on top of the West Gate!)
        px(ctx, gx + 4, gy + 38, gw - 8, 90, '#968670');
        // Subtle sandstone ashlar course lines across Gate & Chapel
        for (let sy = gy + 48; sy < gy + gh - 8; sy += 14) {
          px(ctx, sy < gy + 128 ? gx + 4 : gx, sy, sy < gy + 128 ? gw - 8 : gw, 1.5, '#7a6b58');
        }
        // Corner sandstone buttresses
        px(ctx, gx + 4, gy + 38, 10, 90, '#7d6e5b');
        px(ctx, gx + gw - 14, gy + 38, 10, 90, '#7d6e5b');
        px(ctx, gx, gy + 128, 10, gh - 128, '#736452');
        px(ctx, gx + gw - 10, gy + 128, 10, gh - 128, '#736452');
        // Stringcourse stone ledge separating Gate & Chapel (y = 350)
        px(ctx, gx + 2, gy + 128, gw - 4, 5, '#b0a087');
        px(ctx, gx + 2, gy + 133, gw - 4, 2, '#695b4b');
        // Pointed medieval Gothic West Gate archway tunnel (Pip walks right through!)
        px(ctx, gx + 18, gy + 158, gw - 36, gh - 158, '#261f24');
        px(ctx, gx + 22, gy + 150, gw - 44, 10, '#261f24');
        px(ctx, gx + 28, gy + 144, gw - 56, 8, '#261f24');
        px(ctx, gx + 36, gy + 140, gw - 72, 6, '#261f24');
        // Dressed stone voussoir arch surround
        px(ctx, gx + 14, gy + 156, 4, gh - 156, '#695b4b');
        px(ctx, gx + gw - 18, gy + 156, 4, gh - 156, '#695b4b');
        px(ctx, gx + 18, gy + 148, 5, 8, '#aba08b');
        px(ctx, gx + gw - 23, gy + 148, 5, 8, '#aba08b');
        px(ctx, gx + 26, gy + 141, gw - 52, 4, '#aba08b');
        // Crenellated chapel parapet battlements (neatly fitted inside gx+4..gx+gw-4!)
        for (let i = 0; i < 6; i++) {
          px(ctx, gx + 5 + i * 15, gy + 30, 9, 8, '#aba08b');
        }
        // Tall Gothic stained-glass lancet chapel window!
        px(ctx, gx + 31, gy + 54, 32, 56, '#241c29');
        px(ctx, gx + 35, gy + 49, 24, 6, '#241c29'); // pointed Gothic lancet top
        px(ctx, gx + 34, gy + 56, 26, 51, '#36558f');
        px(ctx, gx + 37, gy + 52, 20, 6, '#36558f');
        px(ctx, gx + 40, gy + 64, 14, 24, '#f2c85b'); // glowing golden rose pane
        px(ctx, gx + 46, gy + 53, 2, 54, '#1c1521'); // stone mullion
        px(ctx, gx + 34, gy + 82, 26, 2, '#1c1521');
        // Gothic Bell-Cote Turret & gilded cross finial!
        px(ctx, gx + 36, gy + 10, 22, 22, '#8c7d68');
        px(ctx, gx + 41, gy + 14, 12, 14, '#292126');
        px(ctx, gx + 45, gy + 18, 4, 6, '#f2c85b'); // hanging bronze chapel bell
        px(ctx, gx + 46, gy, 2, 12, '#f2c85b');
        px(ctx, gx + 42, gy + 3, 10, 2, '#f2c85b');
        break;
      }
      case 'leycester_hospital': {
        // Iconic Black-and-White Jettied Tudor Half-Timbered Lord Leycester Hospital & Guildhall (1571)!
        const hx = d.x;
        const hy = d.y;
        const hw = d.w ?? 332;
        const hh = d.h ?? 186;
        // Ground-floor limewashed plaster & sandstone plinth
        px(ctx, hx, hy + 126, hw, hh - 126, '#e3d8c1');
        px(ctx, hx, hy + hh - 14, hw, 14, '#877a68'); // sandstone base plinth
        px(ctx, hx, hy + hh - 16, hw, 2, '#a39580');
        // Overhanging jettied upper story (projects outward with heavy oak jetty beam & carved corbels!)
        px(ctx, hx - 4, hy + 68, hw + 8, 58, '#f5eee0');
        px(ctx, hx - 4, hy + 124, hw + 8, 5, '#332218'); // heavy oak jetty beam (y = 378)
        for (let cx = hx + 6; cx < hx + hw; cx += 22) {
          px(ctx, cx, hy + 129, 5, 6, '#332218'); // carved oak jetty corbels
        }
        // Authentic dense vertical Tudor close-studding & dark-oak timber framing!
        for (let tx = hx; tx <= hx + hw; tx += 18) {
          px(ctx, tx, hy + 68, 4, 58, '#2b1c14');
          px(ctx, tx + 2, hy + 129, 4, 41, '#332218');
        }
        px(ctx, hx - 4, hy + 68, hw + 8, 5, '#2b1c14'); // upper wall plate
        px(ctx, hx - 4, hy + 96, hw + 8, 4, '#2b1c14'); // mid-rail (y = 350)
        // Diagonal Tudor corner braces under upper wall plate
        for (const bx of [hx + 18, hx + 126, hx + 234]) {
          px(ctx, bx + 4, hy + 74, 4, 4, '#3b261b');
          px(ctx, bx + 8, hy + 78, 4, 4, '#3b261b');
          px(ctx, bx + 12, hy + 82, 4, 4, '#3b261b');
        }
        // Glowing diamond-leaded upper Tudor bay windows (aligned neatly on the y=350 mid-rail!)
        for (const wx of [hx + 34, hx + 104, hx + 196, hx + 266]) {
          px(ctx, wx, hy + 74, 28, 22, '#241a18');
          px(ctx, wx + 2, hy + 76, 24, 18, '#f5d27a');
          px(ctx, wx + 13, hy + 76, 2, 18, '#2b1c14');
          px(ctx, wx + 2, hy + 84, 24, 2, '#2b1c14');
        }
        // Glowing ground-floor Tudor mullioned windows flanking the central oak archway!
        for (const wx of [hx + 34, hx + 266]) {
          px(ctx, wx, hy + 136, 30, 22, '#241a18');
          px(ctx, wx + 2, hy + 138, 26, 18, '#e8bf68');
          px(ctx, wx + 14, hy + 138, 2, 18, '#2b1c14');
          px(ctx, wx + 2, hy + 146, 26, 2, '#2b1c14');
        }
        // Tall twisted red-brick Tudor chimneys rising solidly out of the roof valleys!
        px(ctx, hx + 100, hy + 8, 12, 62, '#8c3b30');
        px(ctx, hx + 102, hy + 10, 4, 58, '#a64b3e');
        px(ctx, hx + 98, hy + 6, 16, 4, '#a64b3e');
        px(ctx, hx + 216, hy + 10, 12, 60, '#8c3b30');
        px(ctx, hx + 218, hy + 12, 4, 56, '#a64b3e');
        px(ctx, hx + 214, hy + 8, 16, 4, '#a64b3e');
        // Three steep triangular half-timbered gables with terracotta tile roofs & oak bargeboards!
        const gables = [
          { gx: hx + 2, gw: 102 },
          { gx: hx + 112, gw: 108 },
          { gx: hx + 226, gw: 102 },
        ];
        for (const g of gables) {
          // Outer pitched terracotta roof
          for (let r = 0; r < 14; r++) {
            const inset = r * 3.5;
            px(ctx, g.gx + inset, hy + 64 - r * 4.5, g.gw - inset * 2, 5, r % 2 === 0 ? '#7a332a' : '#8f3e34');
          }
          // True triangular cream plaster gable nestled cleanly INSIDE the roof pitch!
          for (let r = 0; r < 10; r++) {
            const inset = 12 + r * 3.6;
            const span = g.gw - inset * 2;
            if (span > 4) {
              px(ctx, g.gx + inset, hy + 64 - r * 4.5, span, 5, '#f5eee0');
              // Dark-oak bargeboard trim framing the sloped gable edges!
              px(ctx, g.gx + inset - 3, hy + 64 - r * 4.5, 3, 5, '#2b1c14');
              px(ctx, g.gx + inset + span, hy + 64 - r * 4.5, 3, 5, '#2b1c14');
            }
          }
          // Crisp vertical king-post & tie-beam inside each triangular gable
          px(ctx, g.gx + g.gw / 2 - 2, hy + 24, 4, 44, '#2b1c14');
          px(ctx, g.gx + 22, hy + 48, g.gw - 44, 3, '#2b1c14');
        }
        // Gilded Bear & Ragged Staff Heraldic Plaque centered on the middle gable!
        px(ctx, hx + 152, hy + 42, 28, 18, '#2b4d82');
        px(ctx, hx + 156, hy + 45, 20, 12, '#f2c85b');
        // Grand Carved Oak Entrance Archway into the famous Courtyard (aligned at hx+134 = 2418!)
        const doorX = hx + 134;
        px(ctx, doorX, hy + 132, 48, 54, '#2b1c14');       // heavy carved oak surround
        px(ctx, doorX + 6, hy + 140, 36, 46, '#1a1216');   // recessed dark archway opening
        px(ctx, doorX + 10, hy + 136, 28, 6, '#1a1216');   // arched top
        px(ctx, doorX + 12, hy + 133, 24, 3, '#f2c85b');   // gilded 1571 lintel crest!
        px(ctx, doorX - 2, hy + 182, 52, 4, '#a39580');    // worn stone threshold step
        break;
      }
      case 'st_marys_church': {
        // Collegiate Church of St Mary, Warwick (Founded 1123 Â· Beauchamp Chapel 1464)
        const sx = d.x;
        const sy = d.y;
        // 1. Soaring Medieval Bell Tower & Pointed Stone Spire (left side, x=sx+8..sx+96)
        px(ctx, sx + 8, sy + 96, 88, 224, '#9c907b');
        px(ctx, sx + 8, sy + 96, 12, 224, '#857a67');  // west tower buttress
        px(ctx, sx + 84, sy + 96, 12, 224, '#857a67'); // east tower buttress
        // Tiered horizontal stringcourses & corner pinnacles
        px(ctx, sx + 4, sy + 168, 96, 5, '#b3a68f');
        px(ctx, sx + 4, sy + 244, 96, 5, '#b3a68f');
        px(ctx, sx + 10, sy + 72, 10, 24, '#aba08b');  // left pinnacle
        px(ctx, sx + 84, sy + 72, 10, 24, '#aba08b');  // right pinnacle
        // Tall pointed medieval spire rising into the sky!
        for (let r = 0; r < 24; r++) {
          const w = Math.max(4, 60 - r * 2.4);
          px(ctx, sx + 52 - w / 2, sy + 96 - r * 4, w, 4.5, r % 2 === 0 ? '#7d7363' : '#8c816f');
        }
        px(ctx, sx + 51, sy - 4, 2, 10, '#f2c85b'); // gilded weathervane cross
        px(ctx, sx + 48, sy, 8, 2, '#f2c85b');
        // Louvred Gothic belfry windows & gilded church clock face!
        px(ctx, sx + 30, sy + 118, 16, 32, '#241e26');
        px(ctx, sx + 58, sy + 118, 16, 32, '#241e26');
        px(ctx, sx + 40, sy + 184, 24, 24, '#241e26');
        px(ctx, sx + 43, sy + 187, 18, 18, '#2b4d82');
        px(ctx, sx + 51, sy + 189, 2, 8, '#f2c85b'); // clock hands
        px(ctx, sx + 51, sy + 195, 7, 2, '#f2c85b');

        // 2. Gothic Stone Nave & Clerestory (center, x=sx+96..sx+272)
        px(ctx, sx + 96, sy + 148, 176, 172, '#a39781');
        // Crenellated roof parapet & buttress piers
        for (let bx = sx + 96; bx < sx + 272; bx += 16) {
          px(ctx, bx, sy + 140, 10, 8, '#b5a891');
        }
        for (const wx of [sx + 112, sx + 154, sx + 196, sx + 236]) {
          const isPorchAbove = wx === sx + 154 || wx === sx + 196;
          const wh = isPorchAbove ? 56 : 100; // Tall lancets reach down to sill at y=394; center pair clears South Porch!
          px(ctx, wx, sy + 174, 22, wh, '#241c29');
          px(ctx, wx + 3, sy + 177, 16, wh - 6, '#3b5c9c'); // stained-glass nave lancets
          px(ctx, wx + 7, sy + 184, 8, 14, '#f2c85b');
          px(ctx, wx + 10, sy + 177, 2, wh - 6, '#1c1521');
        }
        // Carved South Porch Entrance Doorway (x=3266, y=396)
        px(ctx, 3260, 384, 50, 56, '#7a705f');
        px(ctx, 3266, 392, 38, 48, '#241a1d');
        px(ctx, 3272, 388, 26, 4, '#f2c85b');

        // 3. The Exquisite Beauchamp Chapel (east wing, x=sx+272..sx+436, completed 1464!)
        px(ctx, sx + 272, sy + 176, 164, 144, '#ad9f87');
        for (let pxX = sx + 276; pxX < sx + 434; pxX += 32) {
          px(ctx, pxX, sy + 156, 6, 20, '#c2b49b'); // ornate Perpendicular pinnacles!
          px(ctx, pxX + 2, sy + 150, 2, 6, '#f2c85b');
        }
        // Radiant Great East Stained-Glass Window of the Beauchamp Chapel (bottom sits flush on sill at y=394!)
        px(ctx, sx + 300, sy + 198, 56, 76, '#241c29');
        px(ctx, sx + 304, sy + 202, 48, 68, '#2b4d82');
        px(ctx, sx + 314, sy + 210, 28, 24, '#a82234');
        px(ctx, sx + 322, sy + 216, 12, 12, '#f5c851');
        px(ctx, sx + 327, sy + 202, 2, 68, '#1c1521');
        px(ctx, sx + 304, sy + 236, 48, 2, '#1c1521');
        break;
      }
      case 'mews': {
        // Tudor Half-Timbered Falconer's Mews Lodge
        const mw = d.w ?? 112;
        const mh = d.h ?? 84;
        px(ctx, d.x + 4, d.y + 22, mw - 8, mh - 22, '#e3d4b8');
        px(ctx, d.x + 4, d.y + 22, 5, mh - 22, '#4d2f1c');
        px(ctx, d.x + mw - 9, d.y + 22, 5, mh - 22, '#4d2f1c');
        px(ctx, d.x + mw / 2 - 2, d.y + 22, 4, mh - 22, '#4d2f1c');
        px(ctx, d.x + 4, d.y + 52, mw - 8, 4, '#4d2f1c');
        // Arched wooden mews doorway & hawk perch bays
        px(ctx, d.x + 18, d.y + 56, 22, 28, '#3b2418');
        px(ctx, d.x + 66, d.y + 32, 24, 16, '#281a14'); // hawk loft opening
        px(ctx, d.x + 64, d.y + 47, 28, 3, '#8a5934');  // perch bar
        // Pitched slate Tudor roof
        for (let r = 0; r < 10; r++) {
          px(ctx, d.x + r * 3, d.y + 20 - r * 2, mw - r * 6, 3, r % 2 === 0 ? '#572831' : '#6e343f');
        }
        break;
      }
      case 'rose_arbour': {
        // Tudor Wooden Climbing Rose Arbour
        const aw = d.w ?? 84;
        const ah = d.h ?? 64;
        px(ctx, d.x + 4, d.y + 10, 6, ah - 10, '#5e3b22');
        px(ctx, d.x + aw - 10, d.y + 10, 6, ah - 10, '#5e3b22');
        px(ctx, d.x, d.y + 6, aw, 8, '#6e4527');
        // Lush leafy rose canopy
        px(ctx, d.x - 2, d.y, aw + 4, 14, '#295932');
        px(ctx, d.x + 6, d.y - 4, aw - 12, 8, '#397843');
        for (let rx = d.x + 6; rx < d.x + aw - 8; rx += 14) {
          px(ctx, rx, d.y + 2 + ((rx * 3) % 7), 4, 4, '#d93848');
          px(ctx, rx + 5, d.y + 5, 3, 3, '#f7a6b4');
        }
        break;
      }
      case 'ruin_arch': {
        // Mossy Norman Bridge Ruin Archway on Avon Willow Island
        const rw = d.w ?? 72;
        const rh = d.h ?? 54;
        drawAshlarBlockArea(ctx, d.x, d.y, 16, rh, '#595566', '#6c687a', '#43404d', '#2b2833', 8, 6);
        drawAshlarBlockArea(ctx, d.x + rw - 16, d.y, 16, rh, '#595566', '#6c687a', '#43404d', '#2b2833', 8, 6);
        drawAshlarBlockArea(ctx, d.x, d.y, rw, 14, '#595566', '#6c687a', '#43404d', '#2b2833', 10, 6);
        // Draping river moss
        px(ctx, d.x + 8, d.y, 26, 4, '#3c7341');
        px(ctx, d.x + 44, d.y, 18, 5, '#4c8a50');
        break;
      }
      case 'willow': {
        // Ancient Weeping Willow Tree on Avon Willow Island
        const ww = d.w ?? 96;
        const wh = d.h ?? 114;
        // Gnarled trunk
        px(ctx, d.x + ww / 2 - 8, d.y + 38, 16, wh - 38, '#4f3524');
        px(ctx, d.x + ww / 2 - 4, d.y + 38, 6, wh - 38, '#694731');
        // Sweeping willow canopy
        px(ctx, d.x + 8, d.y + 8, ww - 16, 32, '#2a5e36');
        px(ctx, d.x, d.y + 18, ww, 26, '#357343');
        px(ctx, d.x + 16, d.y, ww - 32, 16, '#488f56');
        // Hanging weeping willow tendrils
        for (let vx = d.x + 4; vx < d.x + ww - 6; vx += 10) {
          const vlen = 26 + ((vx * 7) % 24);
          px(ctx, vx, d.y + 36, 3, vlen, '#3f804c');
          px(ctx, vx + 1, d.y + 42, 1.5, vlen - 6, '#5ca368');
        }
        break;
      }
      case 'pavilion': {
        // Striped crimson & gold Tudor Jousting Pavilion Tent with timber stakes, guy-ropes & draped entrance!
        const pw = d.w ?? 86;
        const ph = d.h ?? 72;
        // Grounded guy-ropes & oak tent pegs flanking the pavilion
        px(ctx, d.x - 4, d.y + ph - 6, 3, 6, '#5c3a21');
        px(ctx, d.x + pw + 1, d.y + ph - 6, 3, 6, '#5c3a21');
        ctx.strokeStyle = 'rgba(130, 102, 72, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(d.x + 4, d.y + 22);
        ctx.lineTo(d.x - 3, d.y + ph - 4);
        ctx.moveTo(d.x + pw - 4, d.y + 22);
        ctx.lineTo(d.x + pw + 2, d.y + ph - 4);
        ctx.stroke();

        // Striped canvas tent walls
        px(ctx, d.x + 4, d.y + 22, pw - 8, ph - 22, '#f2e6cf');
        for (let sx = d.x + 4; sx < d.x + pw - 8; sx += 16) {
          px(ctx, sx, d.y + 22, 8, ph - 22, '#a82834');
        }
        // Shadowed draped tent entrance opening with gold cord tie-backs
        px(ctx, d.x + pw / 2 - 12, d.y + 34, 24, ph - 34, '#24151e');
        px(ctx, d.x + pw / 2 - 13, d.y + 34, 4, ph - 34, '#8c1d28');
        px(ctx, d.x + pw / 2 + 9, d.y + 34, 4, ph - 34, '#8c1d28');
        px(ctx, d.x + pw / 2 - 13, d.y + 52, 4, 2, '#f5c851');
        px(ctx, d.x + pw / 2 + 9, d.y + 52, 4, 2, '#f5c851');

        // Conical striped roof & scalloped gold valance trim
        for (let r = 0; r < 11; r++) {
          const rw = pw - r * 7;
          px(ctx, d.x + (pw - rw) / 2, d.y + 20 - r * 2, rw, 2.5, r % 2 === 0 ? '#a82834' : '#f5c851');
        }
        for (let vx = d.x + 2; vx < d.x + pw - 4; vx += 8) {
          px(ctx, vx, d.y + 22, 6, 3, vx % 16 === 0 ? '#f5c851' : '#a82834');
        }
        // Tall gilded spire finial pole (anchors center of tournament bunting at x=1269, y=346!)
        px(ctx, d.x + pw / 2 - 1, d.y - 24, 2, 26, '#c89b46');
        px(ctx, d.x + pw / 2 - 2, d.y - 26, 4, 4, '#f5c851');
        px(ctx, d.x + pw / 2 + 1, d.y - 22, 13, 5, '#f5c851');
        break;
      }
      case 'mill_house': {
        // Half-timbered Tudor Castle Mill on the River Avon!
        const mw = d.w ?? 96;
        const mh = d.h ?? 96;
        px(ctx, d.x, d.y + 24, mw, mh - 24, '#e6d8be'); // wattle & daub plaster
        // Dark Tudor oak timber framing
        px(ctx, d.x, d.y + 24, 5, mh - 24, '#4d2f1c');
        px(ctx, d.x + mw - 5, d.y + 24, 5, mh - 24, '#4d2f1c');
        px(ctx, d.x + mw / 2 - 2, d.y + 24, 4, mh - 24, '#4d2f1c');
        px(ctx, d.x, d.y + 56, mw, 4, '#4d2f1c');
        // Pitched slate roof
        for (let r = 0; r < 10; r++) {
          px(ctx, d.x - 4 + r * 4, d.y + 22 - r * 2.4, mw + 8 - r * 8, 3, r % 2 === 0 ? '#572831' : '#6e343f');
        }
        // Mill window & arched doorway
        px(ctx, d.x + 14, d.y + 34, 18, 16, '#2b2029');
        px(ctx, d.x + 16, d.y + 36, 14, 12, '#d9a43b');
        px(ctx, d.x + 62, d.y + 64, 20, 32, '#3d2415');
        break;
      }
    }
  }
}
