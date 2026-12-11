import { PipOutfit, SpriteId } from './types';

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

export interface DrawCharacterOpts {
  x: number; // feet center X (world units)
  y: number; // feet bottom Y (world units)
  facing: 1 | -1;
  animTime: number;
  moving?: boolean;
  jumping?: boolean;
  onStairs?: boolean;
  crouching?: boolean;
  holdingKey?: boolean;
  masquerade?: boolean;
  outfit?: PipOutfit;
  ridingPony?: boolean;
}

const OUT = '#18101a'; // Crisp warm-dark pixel outline

/**
 * High-resolution 16-bit pixel-art character renderer.
 * Draws on a 0.5 world-unit pixel grid (2x linear / 4x area resolution)
 * so Pip is ~22x40 crisp pixels and Elizabethan adults are ~26x48 crisp pixels.
 */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  sprite: SpriteId,
  opts: DrawCharacterOpts
): void {
  const {
    x,
    y,
    facing,
    animTime,
    moving = false,
    jumping = false,
    onStairs = false,
    crouching = false,
  } = opts;

  ctx.save();
  ctx.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
  ctx.scale(0.5, 0.5); // 2x crisp pixel resolution!

  // Soft elliptical pixel shadow
  if (!jumping) {
    px(ctx, -12, -2, 24, 4, 'rgba(10, 6, 14, 0.42)');
    px(ctx, -9, -3, 18, 6, 'rgba(10, 6, 14, 0.22)');
  }

  ctx.scale(facing, 1);

  if (sprite === 'raven') {
    drawRaven(ctx, animTime, Boolean(opts.holdingKey));
    ctx.restore();
    return;
  }

  if (sprite === 'cat') {
    drawCat(ctx, animTime);
    ctx.restore();
    return;
  }

  if (sprite === 'peacock') {
    drawPeacock(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'falcon') {
    drawFalcon(ctx, animTime, jumping);
    ctx.restore();
    return;
  }

  if (sprite === 'pig') {
    drawPig(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'sheep') {
    drawSheep(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'chicken') {
    drawChicken(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'squirrel') {
    drawSquirrel(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'rabbit') {
    drawRabbit(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'deer') {
    drawDeer(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'boar') {
    drawBoar(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  if (sprite === 'pony') {
    drawPony(ctx, animTime, moving);
    ctx.restore();
    return;
  }

  const walkPhase = moving ? Math.sin(animTime * 13) : 0;
  const bob = moving && !jumping ? Math.round(Math.abs(walkPhase) * -2) : Math.sin(animTime * 2.4) > 0.65 ? -1 : 0;
  const stride = moving ? Math.round(walkPhase * 5) : 0;
  const liftL = moving && walkPhase > 0 ? -2 : 0;
  const liftR = moving && walkPhase < 0 ? -2 : 0;

  switch (sprite) {
    case 'pip':
      if (opts.ridingPony) {
        drawPony(ctx, animTime, moving);
        ctx.save();
        ctx.translate(0, -18);
        drawPip(
          ctx,
          Math.round(bob * 0.5),
          0,
          0,
          0,
          jumping,
          false,
          false,
          animTime,
          opts.outfit ?? (opts.masquerade ? 'masquerade' : 'default')
        );
        ctx.restore();
      } else {
        drawPip(
          ctx,
          bob,
          stride,
          liftL,
          liftR,
          jumping,
          onStairs,
          crouching,
          animTime,
          opts.outfit ?? (opts.masquerade ? 'masquerade' : 'default')
        );
      }
      break;
    case 'earl':
      drawEarl(ctx, bob, stride);
      break;
    case 'herald':
      drawHerald(ctx, bob, stride);
      break;
    case 'eleanor':
      drawEleanor(ctx, bob);
      break;
    case 'barnaby':
      drawBarnaby(ctx, bob, stride);
      break;
    case 'martha':
      drawMartha(ctx, bob);
      break;
    case 'ignis':
      drawIgnis(ctx, bob, animTime);
      break;
    case 'giles':
      drawGiles(ctx, bob, stride, animTime);
      break;
    case 'flora':
      drawFlora(ctx, bob);
      break;
    case 'tom':
      drawTom(ctx, bob);
      break;
    case 'spy':
      drawSpy(ctx, bob, animTime);
      break;
    case 'hal':
      drawHal(ctx, bob);
      break;
    case 'ned':
      drawNed(ctx, bob, stride);
      break;
    case 'queen':
      drawQueen(ctx, bob, animTime);
      break;
    case 'archer':
      drawArcher(ctx, bob);
      break;
    case 'falconer':
      drawFalconer(ctx, bob);
      break;
    case 'pedlar':
      drawPedlar(ctx, bob);
      break;
    case 'owen':
      drawOwen(ctx, bob);
      break;
    case 'farmer':
      drawFarmer(ctx, bob);
      break;
    case 'merchant':
      drawMerchant(ctx, bob);
      break;
    case 'baker':
      drawBaker(ctx, bob);
      break;
    case 'tailor':
      drawTailor(ctx, bob);
      break;
    case 'minstrel':
      drawMinstrel(ctx, bob, animTime);
      break;
    case 'mask_red':
      drawMaskedGuest(ctx, bob, '#a82234', '#f2c85b', '#d93848');
      break;
    case 'mask_green':
      drawMaskedGuest(ctx, bob, '#246b4b', '#f2e09b', '#3cb371');
      break;
    case 'mask_violet':
      drawMaskedGuest(ctx, bob, '#4e276e', '#c9a6e8', '#8a42c4');
      break;
    case 'knight':
      drawKnight(ctx, bob);
      break;
    case 'hermit':
      drawHermit(ctx, bob);
      break;
    case 'stablemaster':
      drawStablemaster(ctx, bob);
      break;
    case 'actor':
      drawActor(ctx, bob);
      break;
    case 'young_will':
      drawYoungWill(ctx, bob);
      break;
    case 'brethren':
      drawBrethren(ctx, bob);
      break;
    case 'dean':
      drawDean(ctx, bob);
      break;
  }

  ctx.restore();
}

function drawPip(
  ctx: CanvasRenderingContext2D,
  bob: number,
  stride: number,
  liftL: number,
  liftR: number,
  jumping: boolean,
  onStairs: boolean,
  crouching: boolean,
  time: number,
  outfit: PipOutfit = 'default'
): void {
  const jOff = jumping ? -2 : crouching ? 7 : 0;
  const legL = jumping ? -3 : crouching ? Math.round(stride * 0.4) : stride;
  const legR = jumping ? 3 : crouching ? Math.round(-stride * 0.4) : -stride;
  const legH = crouching ? 6 : 11;
  const legTop = crouching ? -6 : -11;

  // Back leg & leather boot
  px(ctx, -6 + legR, legTop + liftR, 5, legH, OUT);
  if (!crouching) px(ctx, -5 + legR, -10 + liftR, 3, 5, '#4b3324'); // hose
  px(ctx, -5 + legR, -5 + liftR, 4, 5, '#593622'); // boot
  px(ctx, -4 + legR, -5 + liftR, 2, 2, '#7d4f32'); // highlight

  // Front leg & boot
  px(ctx, 1 + legL, legTop + liftL, 5, legH, OUT);
  if (!crouching) px(ctx, 2 + legL, -10 + liftL, 3, 5, '#5c3f2c');
  px(ctx, 2 + legL, -5 + liftL, 5, 5, '#6e4228');
  px(ctx, 3 + legL, -4 + liftL, 3, 2, '#945d3b');

  // Back arm
  const armSwing = jumping ? -4 : -stride;
  px(ctx, -10, -24 + bob + jOff - Math.round(armSwing * 0.4), 5, 11, OUT);
  px(ctx, -9, -23 + bob + jOff - Math.round(armSwing * 0.4), 3, 7, '#22543c');
  px(ctx, -9, -16 + bob + jOff - Math.round(armSwing * 0.4), 3, 2, '#efc29b'); // hand

  // Tunic / Tabard / Cloak based on Pip's equipped outfit!
  const tunicDark =
    outfit === 'knight'
      ? '#7c1724'
      : outfit === 'masquerade'
        ? '#5c172c'
        : outfit === 'ranger'
          ? '#163826'
          : '#1f4f38';
  const tunicBase =
    outfit === 'knight'
      ? '#a82234'
      : outfit === 'masquerade'
        ? '#8c2240'
        : outfit === 'ranger'
          ? '#205237'
          : '#2b6b4c';
  const tunicLit =
    outfit === 'knight'
      ? '#c93448'
      : outfit === 'masquerade'
        ? '#b03055'
        : outfit === 'ranger'
          ? '#2e704c'
          : '#3a8761';
  const sleeveCol = outfit === 'knight' ? '#9aa7bd' : tunicLit;

  // Forest-green Tudor tunic / outfit with gold belt
  px(ctx, -8, -26 + bob + jOff, 16, 17, OUT);
  px(ctx, -7, -25 + bob + jOff, 14, 15, tunicBase); // tunic base
  px(ctx, -7, -25 + bob + jOff, 4, 15, tunicDark); // shaded side
  px(ctx, 2, -25 + bob + jOff, 4, 14, tunicLit); // lit side
  if (outfit === 'ranger') {
    // Flowing woodland ranger cape behind Pip
    px(ctx, -11, -24 + bob + jOff, 5, 16, '#1a422c');
  }
  // Cream linen shirt V-neck & lacing (or golden knight's cross)
  if (outfit === 'knight') {
    px(ctx, -1, -24 + bob + jOff, 3, 13, '#f7d265');
    px(ctx, -4, -21 + bob + jOff, 9, 3, '#f7d265');
  } else {
    px(ctx, -2, -25 + bob + jOff, 5, 7, '#f2e3c6');
    px(ctx, 0, -24 + bob + jOff, 1, 5, '#c7b08b');
  }
  // Embroidered gold Tudor belt & pouch
  px(ctx, -7, -16 + bob + jOff, 14, 3, '#c78d2e');
  px(ctx, -7, -16 + bob + jOff, 14, 1, '#f7d265');
  px(ctx, -1, -17 + bob + jOff, 4, 4, '#f7d265'); // buckle
  px(ctx, 0, -16 + bob + jOff, 2, 2, '#5e3b1b');
  // Small leather messenger satchel strap
  px(ctx, -5, -24 + bob + jOff, 2, 10, '#6e4026');
  px(ctx, -3, -15 + bob + jOff, 5, 5, '#7a482c');

  // Front arm
  const fArmY = onStairs ? -2 : Math.round(armSwing * 0.4);
  px(ctx, 5, -24 + bob + jOff + fArmY, 5, 11, OUT);
  px(ctx, 6, -23 + bob + jOff + fArmY, 3, 7, sleeveCol);
  px(ctx, 6, -16 + bob + jOff + fArmY, 3, 2, '#f5cca6');

  // Head & expressive face
  px(ctx, -7, -37 + bob + jOff, 14, 12, OUT);
  px(ctx, -6, -36 + bob + jOff, 12, 10, '#f4c79e'); // face
  px(ctx, -6, -36 + bob + jOff, 3, 10, '#dba479'); // cheek shadow
  if (outfit === 'masquerade') {
    // Festive golden Tudor masquerade mask & white ruff!
    px(ctx, -7, -27 + bob + jOff, 14, 3, '#ffffff');
    px(ctx, -5, -34 + bob + jOff, 11, 4, '#f2c85b');
    px(ctx, 2, -33 + bob + jOff, 2, 2, '#1c121c');
  } else if (outfit === 'knight') {
    // Polished steel knight visor & red tournament plume
    px(ctx, -7, -38 + bob + jOff, 14, 7, '#a8b5c9');
    px(ctx, -3, -34 + bob + jOff, 9, 2, '#18101a');
    px(ctx, -9, -43 + bob + jOff, 5, 6, '#d93848');
  } else if (outfit === 'ranger') {
    // Deep forest-green ranger hood over head
    px(ctx, -8, -39 + bob + jOff, 15, 5, '#1e4d33');
    px(ctx, -8, -35 + bob + jOff, 4, 8, '#163826');
    px(ctx, 2, -32 + bob + jOff, 2, 2, '#1c121c');
    px(ctx, 2, -32 + bob + jOff, 1, 1, '#ffffff');
  } else {
    px(ctx, 2, -32 + bob + jOff, 2, 2, '#1c121c'); // eye
    px(ctx, 2, -32 + bob + jOff, 1, 1, '#ffffff'); // eye glint
  }
  px(ctx, 4, -30 + bob + jOff, 2, 1, '#e08b7e'); // rosy cheek
  px(ctx, 1, -28 + bob + jOff, 3, 1, '#b8725b'); // smile

  // Tousled chestnut hair
  px(ctx, -7, -37 + bob + jOff, 11, 4, '#6b3822');
  px(ctx, -7, -35 + bob + jOff, 3, 6, '#522918');
  px(ctx, 2, -36 + bob + jOff, 4, 2, '#8a4c2f');

  // Crimson Tudor flat cap + fluttering gold feather
  const fWag = Math.round(Math.sin(time * 8) * 1);
  px(ctx, -9, -41 + bob + jOff, 18, 5, OUT);
  px(ctx, -8, -40 + bob + jOff, 16, 3, '#a82834');
  px(ctx, -6, -42 + bob + jOff, 12, 2, '#cf3e49');
  px(ctx, -7, -38 + bob + jOff, 14, 1, '#751822');
  // Feather plume
  px(ctx, 4, -44 + bob + jOff + fWag, 5, 3, '#f7d265');
  px(ctx, 7, -45 + bob + jOff + fWag, 3, 2, '#fff4c4');
}

function drawEarl(ctx: CanvasRenderingContext2D, bob: number, stride: number): void {
  // Noble boots & velvet hose
  px(ctx, -6 + stride, -12, 5, 12, OUT);
  px(ctx, -5 + stride, -11, 3, 10, '#2e1f2b');
  px(ctx, 2 - stride, -12, 5, 12, OUT);
  px(ctx, 3 - stride, -11, 3, 10, '#3d2a38');

  // Crimson velvet cape & embroidered gold doublet
  px(ctx, -12, -31 + bob, 24, 21, OUT);
  px(ctx, -11, -30 + bob, 22, 19, '#7a1925'); // outer cape
  px(ctx, -8, -30 + bob, 16, 18, '#a82834'); // doublet
  px(ctx, -8, -30 + bob, 4, 18, '#871e29'); // shade
  px(ctx, 3, -30 + bob, 4, 18, '#c73642'); // highlight
  // Gold brocade trim & chain of office
  px(ctx, -2, -30 + bob, 4, 18, '#e3ad3b');
  px(ctx, -1, -30 + bob, 2, 18, '#fae084');
  px(ctx, -9, -19 + bob, 18, 3, '#d9a43b');
  px(ctx, -6, -28 + bob, 12, 2, '#fae084'); // gold chain
  px(ctx, -3, -26 + bob, 6, 3, '#f5c851');

  // Pleated white Elizabethan ruff
  px(ctx, -10, -35 + bob, 20, 5, OUT);
  px(ctx, -9, -34 + bob, 18, 3, '#f7f1e3');
  for (let rx = -8; rx <= 6; rx += 4) {
    px(ctx, rx, -33 + bob, 2, 2, '#d4c9b4');
  }

  // Head & neatly trimmed Tudor beard
  px(ctx, -7, -45 + bob, 14, 11, OUT);
  px(ctx, -6, -44 + bob, 12, 9, '#f0c097');
  px(ctx, -6, -44 + bob, 3, 9, '#d6a076');
  px(ctx, -4, -38 + bob, 10, 4, '#593622'); // beard
  px(ctx, -2, -36 + bob, 6, 2, '#422616');
  px(ctx, 2, -41 + bob, 2, 2, '#1c121c'); // eye
  px(ctx, 1, -43 + bob, 4, 1, '#593622'); // brow

  // Velvet Tudor bonnet + white ostrich plume
  px(ctx, -10, -49 + bob, 20, 5, OUT);
  px(ctx, -9, -48 + bob, 18, 3, '#2d1725');
  px(ctx, -7, -50 + bob, 14, 2, '#4a253d');
  px(ctx, -7, -46 + bob, 14, 1, '#f5c851'); // jewel band
  // Plume
  px(ctx, 4, -55 + bob, 4, 6, '#f7f1e3');
  px(ctx, 6, -56 + bob, 4, 4, '#ffffff');
}

function drawHerald(ctx: CanvasRenderingContext2D, bob: number, stride: number): void {
  px(ctx, -5 + stride, -12, 4, 12, OUT);
  px(ctx, -4 + stride, -11, 2, 10, '#2e2233');
  px(ctx, 2 - stride, -12, 4, 12, OUT);
  px(ctx, 3 - stride, -11, 2, 10, '#3e2f45');

  // Royal blue & gold heraldic tabard
  px(ctx, -10, -30 + bob, 20, 19, OUT);
  px(ctx, -9, -29 + bob, 18, 17, '#264678');
  px(ctx, -5, -27 + bob, 10, 12, '#e3ad3b'); // gold crest
  px(ctx, -3, -25 + bob, 6, 8, '#a82834'); // crimson quartering
  px(ctx, -1, -24 + bob, 2, 6, '#fae084');
  // White collar
  px(ctx, -8, -32 + bob, 16, 3, '#f7f1e3');

  // Rolled royal proclamation scroll in hand
  px(ctx, 8, -25 + bob, 6, 11, OUT);
  px(ctx, 9, -24 + bob, 4, 9, '#f5e6c8');
  px(ctx, 9, -20 + bob, 4, 2, '#a82834'); // wax ribbon

  // Head
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#f2c59e');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');
  px(ctx, 0, -36 + bob, 4, 1, '#8c5339'); // prim moustache

  // Herald's blue cap & gold feather
  px(ctx, -9, -47 + bob, 18, 5, OUT);
  px(ctx, -8, -46 + bob, 16, 3, '#264678');
  px(ctx, -9, -50 + bob, 5, 4, '#f5c851');
}

function drawEleanor(ctx: CanvasRenderingContext2D, bob: number): void {
  // Wide Elizabethan farthingale gown (emerald & gold brocade)
  px(ctx, -13, -19 + bob, 26, 19, OUT);
  px(ctx, -12, -18 + bob, 24, 17, '#1b574c');
  px(ctx, -12, -18 + bob, 5, 17, '#123d35'); // shade
  px(ctx, -4, -18 + bob, 8, 17, '#d9a43b'); // gold forepart
  px(ctx, -2, -18 + bob, 4, 17, '#f7d674'); // gold highlight
  px(ctx, -12, -4 + bob, 24, 2, '#f5c851'); // hem trim

  // Fitted bodice & puffed sleeves
  px(ctx, -10, -32 + bob, 20, 14, OUT);
  px(ctx, -9, -31 + bob, 18, 12, '#247364');
  px(ctx, -3, -31 + bob, 6, 12, '#32917f');
  px(ctx, -1, -29 + bob, 2, 8, '#fae084'); // pearl stomacher

  // Lace collar ruff
  px(ctx, -10, -35 + bob, 20, 4, OUT);
  px(ctx, -9, -34 + bob, 18, 2, '#ffffff');

  // Head
  px(ctx, -6, -44 + bob, 12, 10, OUT);
  px(ctx, -5, -43 + bob, 10, 8, '#f7ceb2');
  px(ctx, 2, -40 + bob, 2, 2, '#1c121c');
  px(ctx, 3, -38 + bob, 2, 1, '#e89088'); // blush

  // Crimson French hood with pearls
  px(ctx, -8, -48 + bob, 16, 6, OUT);
  px(ctx, -7, -47 + bob, 14, 4, '#8b1e2b');
  px(ctx, -6, -47 + bob, 12, 2, '#f5c851');
  px(ctx, -4, -47 + bob, 2, 2, '#ffffff'); // pearls
  px(ctx, 0, -47 + bob, 2, 2, '#ffffff');
  px(ctx, 4, -47 + bob, 2, 2, '#ffffff');
}

function drawBarnaby(ctx: CanvasRenderingContext2D, bob: number, stride: number): void {
  // Heavy guard boots
  px(ctx, -6 + stride, -12, 5, 12, OUT);
  px(ctx, -5 + stride, -11, 3, 10, '#4f3322');
  px(ctx, 2 - stride, -12, 5, 12, OUT);
  px(ctx, 3 - stride, -11, 3, 10, '#63412c');

  // Polished steel breastplate & crimson sash
  px(ctx, -10, -30 + bob, 20, 19, OUT);
  px(ctx, -9, -29 + bob, 18, 17, '#737f91');
  px(ctx, -6, -28 + bob, 10, 14, '#9aa7ba'); // steel sheen
  px(ctx, -3, -27 + bob, 4, 10, '#c7d3e3'); // specular highlight
  px(ctx, -9, -18 + bob, 18, 4, '#a82834'); // Tudor crimson sash
  px(ctx, -9, -18 + bob, 18, 1, '#f5c851');

  // Head & handlebar moustache
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#ebb891');
  px(ctx, 2, -38 + bob, 2, 2, '#1c121c');
  px(ctx, -3, -35 + bob, 9, 2, '#6b3e22'); // moustache

  // Steel Morion helmet with crest
  px(ctx, -10, -46 + bob, 20, 5, OUT);
  px(ctx, -9, -45 + bob, 18, 3, '#636d7d');
  px(ctx, -6, -51 + bob, 12, 6, '#8f9bad');
  px(ctx, -2, -53 + bob, 4, 8, '#c7d3e3'); // helmet comb

  // Upright Tudor Halberd
  px(ctx, 11, -54, 4, 54, OUT);
  px(ctx, 12, -53, 2, 52, '#784c2b');
  px(ctx, 9, -56, 10, 10, OUT);
  px(ctx, 10, -55, 8, 8, '#a6b3c4');
  px(ctx, 12, -54, 4, 6, '#dce6f2'); // gleaming axe blade
  px(ctx, 10, -46, 6, 3, '#a82834'); // tassel
}

function drawMartha(ctx: CanvasRenderingContext2D, bob: number): void {
  // Warm terracotta wool dress & full white apron
  px(ctx, -12, -18 + bob, 24, 18, OUT);
  px(ctx, -11, -17 + bob, 22, 16, '#7a3e2c');
  px(ctx, -8, -30 + bob, 16, 14, OUT);
  px(ctx, -7, -29 + bob, 14, 13, '#944e38');
  // Crisp white linen apron
  px(ctx, -6, -26 + bob, 12, 24, '#f2ead8');
  px(ctx, -6, -26 + bob, 3, 24, '#d9ceb8');
  px(ctx, -7, -18 + bob, 14, 2, '#e3d9c3'); // apron tie

  // Wooden stew ladle
  px(ctx, 9, -29 + bob, 4, 16, OUT);
  px(ctx, 10, -28 + bob, 2, 14, '#945f36');
  px(ctx, 8, -32 + bob, 6, 4, '#7a4b28');

  // Head & rosy cheeks
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#f5c7a4');
  px(ctx, 2, -38 + bob, 2, 2, '#1c121c');
  px(ctx, 3, -36 + bob, 2, 2, '#e07a7a'); // rosy cheek

  // Starched white Tudor coif
  px(ctx, -9, -48 + bob, 18, 9, OUT);
  px(ctx, -8, -47 + bob, 16, 7, '#f7f1e3');
  px(ctx, -8, -44 + bob, 4, 5, '#dcd2bd');
}

function drawIgnis(ctx: CanvasRenderingContext2D, bob: number, time: number): void {
  // Deep plum alchemist/fireworks master robe
  px(ctx, -11, -30 + bob, 22, 30, OUT);
  px(ctx, -10, -29 + bob, 20, 28, '#3b1f45');
  px(ctx, -5, -29 + bob, 10, 28, '#542d61');
  px(ctx, -10, -18 + bob, 20, 3, '#c98838'); // leather belt
  px(ctx, -8, -16 + bob, 4, 5, '#a82834'); // powder pouch
  px(ctx, 4, -16 + bob, 4, 5, '#2b6b4c'); // vial

  // Head, silver beard & gleaming brass spectacles
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#ecc19d');
  px(ctx, -5, -35 + bob, 11, 7, '#dedad2'); // long silver beard
  px(ctx, -3, -33 + bob, 7, 5, '#c2bdb4');
  px(ctx, 0, -40 + bob, 6, 4, '#f5c851'); // brass spectacles
  px(ctx, 1, -39 + bob, 4, 2, '#8be0ff'); // lens glint

  // Pointed scholar's cap
  px(ctx, -9, -47 + bob, 18, 6, OUT);
  px(ctx, -8, -46 + bob, 16, 4, '#2b1533');
  px(ctx, -5, -51 + bob, 10, 5, '#43214f');

  // Crackling sparkler wand
  px(ctx, 10, -32 + bob, 3, 16, '#754a29');
  const sp = Math.sin(time * 18);
  px(ctx, 8, -36 + bob, 7, 7, sp > 0 ? '#ff7b3a' : '#f5c851');
  px(ctx, 10, -34 + bob, 3, 3, '#ffffff');
}

function drawRaven(ctx: CanvasRenderingContext2D, time: number, holdingKey: boolean): void {
  const hop = Math.sin(time * 4.5) > 0.72 ? -3 : 0;
  // Legs
  px(ctx, -2, -5, 2, 5, '#8c6f46');
  px(ctx, 3, -5, 2, 5, '#8c6f46');
  // Glossy black/indigo feathered body
  px(ctx, -10, -16 + hop, 18, 12, OUT);
  px(ctx, -9, -15 + hop, 16, 10, '#1e2130');
  px(ctx, -6, -13 + hop, 10, 5, '#343b57'); // wing sheen
  px(ctx, -13, -12 + hop, 6, 4, '#1b1d29'); // tail
  // Head & golden beak
  px(ctx, 3, -22 + hop, 10, 9, OUT);
  px(ctx, 4, -21 + hop, 8, 7, '#222638');
  px(ctx, 12, -19 + hop, 7, 4, '#d9a43b');
  px(ctx, 12, -19 + hop, 7, 2, '#f5c851');
  px(ctx, 8, -19 + hop, 2, 2, '#fff4c4'); // bright eye
  if (holdingKey) {
    const glint = Math.sin(time * 9) > 0 ? '#ffffff' : '#b8d8f8';
    px(ctx, 17, -17 + hop, 9, 2, glint);
    px(ctx, 23, -19 + hop, 4, 6, glint);
    px(ctx, 19, -15 + hop, 2, 3, glint);
  }
}

function drawCat(ctx: CanvasRenderingContext2D, time: number): void {
  const tailWag = Math.round(Math.sin(time * 3.5) * 2);
  // Curled tail
  px(ctx, -15, -16 + tailWag, 5, 10, OUT);
  px(ctx, -14, -15 + tailWag, 3, 8, '#d97a32');
  // Ginger tabby body
  px(ctx, -11, -13, 20, 12, OUT);
  px(ctx, -10, -12, 18, 10, '#e3873b');
  px(ctx, -6, -12, 3, 6, '#ab4d1a'); // stripes
  px(ctx, -1, -12, 3, 6, '#ab4d1a');
  px(ctx, 4, -12, 3, 5, '#ab4d1a');
  // Paws
  px(ctx, -8, -3, 4, 3, '#f7dfb9');
  px(ctx, 4, -3, 4, 3, '#f7dfb9');
  // Head & ears
  px(ctx, 3, -22, 12, 11, OUT);
  px(ctx, 4, -21, 10, 9, '#eb9449');
  px(ctx, 4, -25, 4, 4, '#d97a32'); // left ear
  px(ctx, 10, -25, 4, 4, '#d97a32'); // right ear
  px(ctx, 5, -24, 2, 2, '#f4b3a6');
  px(ctx, 11, -24, 2, 2, '#f4b3a6');
  px(ctx, 10, -18, 2, 2, '#1c1518'); // eye
  px(ctx, 13, -16, 2, 1, '#f08a8a'); // pink nose
}

function drawGiles(ctx: CanvasRenderingContext2D, bob: number, stride: number, time: number): void {
  px(ctx, -6 + stride, -12, 5, 12, OUT);
  px(ctx, -5 + stride, -11, 3, 10, '#3a2b22');
  px(ctx, 2 - stride, -12, 5, 12, OUT);
  px(ctx, 3 - stride, -11, 3, 10, '#4d392d');

  // Heavy leather warden jerkin & dark cape
  px(ctx, -11, -30 + bob, 22, 19, OUT);
  px(ctx, -10, -29 + bob, 20, 17, '#4a3529');
  px(ctx, -7, -29 + bob, 14, 17, '#634736');
  px(ctx, -8, -19 + bob, 16, 3, '#c89b46');
  // Brass gatehouse lantern held out
  px(ctx, 9, -24 + bob, 7, 10, OUT);
  const glow = Math.sin(time * 10) > 0 ? '#fff2a6' : '#f5b841';
  px(ctx, 10, -22 + bob, 5, 6, glow);
  px(ctx, 9, -25 + bob, 7, 2, '#8c6932');

  // Head & grey beard
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#ebb891');
  px(ctx, -4, -35 + bob, 9, 5, '#b8b4ad');
  px(ctx, 2, -38 + bob, 2, 2, '#1c121c');

  // Iron-banded warden cap
  px(ctx, -9, -46 + bob, 18, 5, OUT);
  px(ctx, -8, -45 + bob, 16, 3, '#3d424f');
  px(ctx, -6, -48 + bob, 12, 3, '#586073');
}

function drawFlora(ctx: CanvasRenderingContext2D, bob: number): void {
  // Garden green skirt & floral apron
  px(ctx, -12, -18 + bob, 24, 18, OUT);
  px(ctx, -11, -17 + bob, 22, 16, '#2d6342');
  px(ctx, -8, -30 + bob, 16, 14, OUT);
  px(ctx, -7, -29 + bob, 14, 13, '#3d8056');
  px(ctx, -5, -25 + bob, 10, 22, '#e8dec6'); // apron
  // Flower basket
  px(ctx, 7, -20 + bob, 9, 8, OUT);
  px(ctx, 8, -19 + bob, 7, 6, '#9c6b3b');
  px(ctx, 8, -22 + bob, 3, 3, '#d94148'); // Tudor roses!
  px(ctx, 12, -22 + bob, 3, 3, '#f5c851');

  // Head
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#f5c9a6');
  px(ctx, 2, -38 + bob, 2, 2, '#1c121c');
  px(ctx, 3, -36 + bob, 2, 1, '#e68c8c');

  // Wide Tudor straw garden hat with crimson ribbon
  px(ctx, -12, -46 + bob, 24, 4, OUT);
  px(ctx, -11, -45 + bob, 22, 2, '#e3be68');
  px(ctx, -7, -50 + bob, 14, 5, '#d4aa4e');
  px(ctx, -7, -46 + bob, 14, 2, '#a82834');
}

function drawTom(ctx: CanvasRenderingContext2D, bob: number): void {
  px(ctx, -5, -12, 4, 12, OUT);
  px(ctx, -4, -11, 2, 10, '#3d302b');
  px(ctx, 2, -12, 4, 12, OUT);
  px(ctx, 3, -11, 2, 10, '#4f3e38');

  // Shirt & leather locksmith apron + brass keyring
  px(ctx, -10, -30 + bob, 20, 19, OUT);
  px(ctx, -9, -29 + bob, 18, 17, '#c7b89d');
  px(ctx, -6, -27 + bob, 12, 15, '#6e4529'); // leather apron
  px(ctx, 5, -18 + bob, 5, 6, '#f5c851'); // brass keys

  // Head & tousled hair
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#ebb994');
  px(ctx, 2, -38 + bob, 2, 2, '#1c121c');
  px(ctx, -7, -45 + bob, 14, 5, '#543524');
}

function drawSpy(ctx: CanvasRenderingContext2D, bob: number, time: number): void {
  // Swirling midnight-indigo cloak with silver Kenilworth clasp
  const swish = Math.round(Math.sin(time * 4) * 1.5);
  px(ctx, -12 - swish, -31 + bob, 24 + swish, 31, OUT);
  px(ctx, -11 - swish, -30 + bob, 22 + swish, 29, '#1e2138');
  px(ctx, -6, -30 + bob, 12, 28, '#2d3354');
  px(ctx, -2, -28 + bob, 5, 4, '#d2e2f5'); // silver Kenilworth clasp!

  // High collar & shadowed face
  px(ctx, -7, -42 + bob, 14, 12, OUT);
  px(ctx, -6, -41 + bob, 12, 9, '#dfc2a8');
  px(ctx, -6, -36 + bob, 12, 4, '#1e2138'); // high cloak collar
  px(ctx, 2, -39 + bob, 2, 2, '#7ce0ff'); // sharp eyes

  // Wide cavalier spy hat with silver plume
  px(ctx, -12, -46 + bob, 24, 4, OUT);
  px(ctx, -11, -45 + bob, 22, 2, '#1a1c30');
  px(ctx, -7, -51 + bob, 14, 6, '#2a2e4d');
  px(ctx, -10, -52 + bob, 6, 4, '#c7d9ed');
}

function drawPeacock(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const step = moving ? Math.round(Math.sin(time * 10) * 2) : 0;
  const fanShimmer = Math.sin(time * 5) > 0;
  // Legs
  px(ctx, -2 + step, -7, 2, 7, '#a88446');
  px(ctx, 3 - step, -7, 2, 7, '#a88446');
  // Iridescent emerald & gold tail train
  px(ctx, -22, -16, 18, 10, OUT);
  px(ctx, -21, -15, 16, 8, '#1b6e57');
  px(ctx, -19, -14, 12, 5, '#2b9c78');
  // Golden peacock eyespots!
  px(ctx, -19, -13, 3, 3, fanShimmer ? '#f5c851' : '#35a8d9');
  px(ctx, -13, -12, 3, 3, fanShimmer ? '#35a8d9' : '#f5c851');
  px(ctx, -8, -14, 3, 3, '#f5c851');
  // Royal sapphire-blue body & slender neck
  px(ctx, -5, -16, 12, 10, OUT);
  px(ctx, -4, -15, 10, 8, '#1d4d8f');
  px(ctx, 3, -26, 6, 14, OUT);
  px(ctx, 4, -25, 4, 12, '#2768bd');
  // Head, crest & beak
  px(ctx, 4, -29, 7, 6, '#2f78d6');
  px(ctx, 11, -27, 4, 2, '#e3ad3b'); // beak
  px(ctx, 8, -28, 1.5, 1.5, '#ffffff'); // eye
  px(ctx, 5, -33, 2, 4, '#5ce1e6'); // royal crest feathers
  px(ctx, 8, -32, 2, 3, '#f5c851');
}

function drawHal(ctx: CanvasRenderingContext2D, bob: number): void {
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#362721');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#47342c');

  // Heavy leather blacksmith apron & rolled sleeves
  px(ctx, -11, -31 + bob, 22, 20, OUT);
  px(ctx, -10, -30 + bob, 20, 18, '#d9cbb4'); // linen shirt
  px(ctx, -7, -28 + bob, 14, 17, '#54321e'); // dark leather apron
  px(ctx, -5, -26 + bob, 10, 13, '#6e4328');
  // Forging hammer in hand
  px(ctx, 10, -28 + bob, 3, 14, '#7d4f2c');
  px(ctx, 8, -32 + bob, 8, 5, '#697282');

  // Head & stout beard
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#e0ac84');
  px(ctx, -5, -36 + bob, 10, 5, '#3b2518');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');
  px(ctx, -7, -45 + bob, 14, 4, '#3b2518');
}

function drawNed(ctx: CanvasRenderingContext2D, bob: number, stride: number): void {
  px(ctx, -5 + stride, -12, 4, 12, OUT);
  px(ctx, -4 + stride, -11, 2, 10, '#4a3a2c');
  px(ctx, 2 - stride, -12, 4, 12, OUT);
  px(ctx, 3 - stride, -11, 2, 10, '#5e4a38');

  // Miller/Provisioner tunic & flour-dusted apron
  px(ctx, -10, -30 + bob, 20, 19, OUT);
  px(ctx, -9, -29 + bob, 18, 17, '#3b668c');
  px(ctx, -6, -26 + bob, 12, 14, '#efe6d5'); // floury apron

  // Head & straw cap
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#f0c098');
  px(ctx, 2, -38 + bob, 2, 2, '#1c121c');
  px(ctx, -9, -46 + bob, 18, 5, OUT);
  px(ctx, -8, -45 + bob, 16, 3, '#d9b259');
  px(ctx, -6, -48 + bob, 12, 3, '#ebd07a');
}

function drawQueen(ctx: CanvasRenderingContext2D, bob: number, time: number): void {
  // Grand Elizabethan crimson & gold farthingale gown
  px(ctx, -14, -22 + bob, 28, 22, OUT);
  px(ctx, -13, -21 + bob, 26, 20, '#9e1b2d'); // deep Tudor crimson skirt
  px(ctx, -13, -21 + bob, 5, 20, '#781221');  // shaded side
  px(ctx, 7, -21 + bob, 6, 20, '#bf263b');    // lit side
  // Cream & gold embroidered forepart panel
  px(ctx, -5, -21 + bob, 10, 20, '#f2e2b8');
  px(ctx, -4, -18 + bob, 8, 2, '#d9a43b');
  px(ctx, -4, -12 + bob, 8, 2, '#d9a43b');
  px(ctx, -4, -6 + bob, 8, 2, '#d9a43b');
  px(ctx, -1, -20 + bob, 2, 18, '#f7d265');

  // Fitted jeweled bodice & puffed crimson sleeves
  px(ctx, -11, -33 + bob, 22, 13, OUT);
  px(ctx, -10, -32 + bob, 20, 11, '#a82034');
  px(ctx, -5, -32 + bob, 10, 11, '#f5d47a'); // gold stomacher
  px(ctx, -2, -30 + bob, 4, 2, '#ffffff');   // pearl necklace
  px(ctx, -1, -26 + bob, 2, 2, '#d93848');   // ruby brooch

  // Towering white Elizabethan lace fan ruff behind head
  px(ctx, -11, -40 + bob, 22, 9, OUT);
  px(ctx, -10, -39 + bob, 20, 7, '#faf6ec');
  for (let rx = -8; rx <= 6; rx += 4) {
    px(ctx, rx, -38 + bob, 2, 5, '#dfd5c3');
  }

  // Porcelain face & regal expression
  px(ctx, -6, -45 + bob, 12, 11, OUT);
  px(ctx, -5, -44 + bob, 10, 9, '#fce4d4');
  px(ctx, 2, -41 + bob, 2, 2, '#1c121c'); // eye
  px(ctx, 3, -39 + bob, 2, 1, '#e89590'); // rosy cheek
  px(ctx, 1, -37 + bob, 3, 1, '#c74c56'); // Tudor lips

  // Curly auburn-red Elizabethan hair + pearl hairpins
  px(ctx, -7, -46 + bob, 14, 4, '#b8421e');
  px(ctx, -7, -44 + bob, 3, 7, '#993416');
  px(ctx, 4, -44 + bob, 2, 4, '#d1552a');
  px(ctx, -6, -45 + bob, 2, 2, '#ffffff'); // pearl
  px(ctx, 4, -45 + bob, 2, 2, '#ffffff');

  // Jeweled Golden Tudor Crown with shimmering glint
  const glint = Math.sin(time * 6) > 0.3 ? '#ffffff' : '#f7d265';
  px(ctx, -6, -51 + bob, 12, 6, OUT);
  px(ctx, -5, -50 + bob, 10, 4, '#e3ad3b');
  px(ctx, -5, -52 + bob, 2, 3, '#f7d265');
  px(ctx, -1, -53 + bob, 2, 4, '#f7d265');
  px(ctx, 3, -52 + bob, 2, 3, '#f7d265');
  px(ctx, -1, -50 + bob, 2, 2, '#d93848'); // crown ruby
  px(ctx, 3, -52 + bob, 1, 1, glint);
}

function drawArcher(ctx: CanvasRenderingContext2D, bob: number): void {
  // Tall leather archer boots
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#4d321f');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#5e3e27');

  // Quiver of arrows on back
  px(ctx, -12, -32 + bob, 5, 15, OUT);
  px(ctx, -11, -31 + bob, 3, 13, '#6e4326');
  px(ctx, -11, -35 + bob, 2, 4, '#f2e8d5'); // fletching
  px(ctx, -9, -34 + bob, 2, 3, '#d93848');

  // Forest-green & scarlet Royal Archer doublet
  px(ctx, -9, -31 + bob, 18, 20, OUT);
  px(ctx, -8, -30 + bob, 16, 18, '#286140');
  px(ctx, -8, -30 + bob, 4, 18, '#1e4a31');
  px(ctx, -3, -30 + bob, 6, 18, '#a82834'); // scarlet royal stripe
  px(ctx, -8, -19 + bob, 16, 3, '#d9a43b'); // gold belt

  // Yew longbow held upright in front hand
  px(ctx, 9, -40 + bob, 3, 28, '#8a5832');
  px(ctx, 8, -38 + bob, 2, 4, '#b8824d');
  px(ctx, 8, -16 + bob, 2, 4, '#b8824d');
  px(ctx, 7, -38 + bob, 1, 24, '#e6dcc8'); // bowstring

  // Head & trim moustache
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#f0be96');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');
  px(ctx, 0, -36 + bob, 5, 2, '#593622');

  // Feathered Tudor archer cap
  px(ctx, -8, -47 + bob, 16, 5, OUT);
  px(ctx, -7, -46 + bob, 14, 3, '#286140');
  px(ctx, 3, -51 + bob, 4, 5, '#f5c851'); // gold plume
  px(ctx, 5, -52 + bob, 3, 3, '#fff3c4');
}

function drawFalconer(ctx: CanvasRenderingContext2D, bob: number): void {
  // Muddy leather hunting boots
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#422c1f');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#543828');

  // Russet leather & navy Royal Falconer jerkin
  px(ctx, -10, -31 + bob, 20, 20, OUT);
  px(ctx, -9, -30 + bob, 18, 18, '#7a4526');
  px(ctx, -9, -30 + bob, 5, 18, '#5c321a');
  px(ctx, -2, -30 + bob, 6, 18, '#2b4d82'); // royal blue sash
  px(ctx, -9, -19 + bob, 18, 3, '#c7953b'); // brass belt
  // Thick leather falconer's gauntlet held out in front
  px(ctx, 8, -26 + bob, 8, 6, OUT);
  px(ctx, 9, -25 + bob, 6, 4, '#a66b3c');
  px(ctx, 13, -25 + bob, 3, 4, '#c78c52');

  // Head & weathered Tudor beard
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#ebb890');
  px(ctx, -4, -36 + bob, 9, 4, '#70492e');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');

  // Wide-brimmed hunting cap with white falcon feather
  px(ctx, -9, -47 + bob, 18, 5, OUT);
  px(ctx, -8, -46 + bob, 16, 3, '#4f2c1d');
  px(ctx, -5, -49 + bob, 10, 3, '#693c28');
  px(ctx, 4, -52 + bob, 3, 6, '#f7f4ec');
}

function drawPedlar(ctx: CanvasRenderingContext2D, bob: number): void {
  // Pedlar's overflowing wicker pack on back
  px(ctx, -14, -32 + bob, 9, 18, OUT);
  px(ctx, -13, -31 + bob, 7, 16, '#9c6838');
  px(ctx, -12, -34 + bob, 5, 4, '#f5c851'); // glinting wares poking out

  // Plum & saffron traveling dress & apron
  px(ctx, -10, -24 + bob, 20, 24, OUT);
  px(ctx, -9, -23 + bob, 18, 22, '#6e2e5c'); // plum skirt
  px(ctx, -5, -21 + bob, 10, 19, '#e3ad3b'); // saffron apron
  px(ctx, -9, -32 + bob, 18, 11, OUT);
  px(ctx, -8, -31 + bob, 16, 9, '#873b71');
  px(ctx, -4, -31 + bob, 8, 9, '#f2e6d0');  // shawl

  // Head & friendly smile
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#f2c49b');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');
  px(ctx, 1, -35 + bob, 3, 1, '#b8685c');

  // Cream Tudor coif & green merchant hat
  px(ctx, -7, -45 + bob, 14, 4, '#f5eedc');
  px(ctx, -9, -48 + bob, 18, 4, OUT);
  px(ctx, -8, -47 + bob, 16, 2, '#2d6b4e');
}

function drawFalcon(ctx: CanvasRenderingContext2D, time: number, flying = false): void {
  if (flying) {
    // Active soaring & wing-flapping animation for Aurora in flight!
    const flap = Math.sin(time * 15);
    const wingY = Math.round(flap * 8);
    const wingH = Math.max(4, Math.round(8 - Math.abs(flap) * 3));
    const bodyBob = Math.round(-flap * 2);

    // Back outstretched wing
    px(ctx, -18, -16 + bodyBob - Math.round(wingY * 0.7), 14, wingH, OUT);
    px(ctx, -17, -15 + bodyBob - Math.round(wingY * 0.7), 12, Math.max(2, wingH - 2), '#dce3ed');
    px(ctx, -17, -15 + bodyBob - Math.round(wingY * 0.7), 4, Math.max(2, wingH - 2), '#7b879c');

    // Streamlined tail feathers
    px(ctx, -15, -10 + bodyBob, 10, 4, OUT);
    px(ctx, -14, -9 + bodyBob, 8, 2, '#d8e0eb');
    px(ctx, -14, -9 + bodyBob, 3, 2, '#7b879c');

    // Sleek snowy-white gyrfalcon torso
    px(ctx, -7, -15 + bodyBob, 15, 10, OUT);
    px(ctx, -6, -14 + bodyBob, 13, 8, '#f7f9fc');
    px(ctx, -4, -10 + bodyBob, 9, 3, '#dce3ed');

    // Front flapping wing (sweeps cleanly up & down!)
    px(ctx, -10, -17 + bodyBob + wingY, 16, wingH, OUT);
    px(ctx, -9, -16 + bodyBob + wingY, 14, Math.max(2, wingH - 2), '#ffffff');
    px(ctx, -9, -16 + bodyBob + wingY, 4, Math.max(2, wingH - 2), '#8d99ad');

    // Keen head & hooked golden beak
    px(ctx, 4, -19 + bodyBob, 9, 8, OUT);
    px(ctx, 5, -18 + bodyBob, 7, 6, '#ffffff');
    px(ctx, 9, -17 + bodyBob, 2, 2, '#18101a');
    px(ctx, 12, -16 + bodyBob, 4, 3, '#f5c851');
    return;
  }

  const flutter = Math.sin(time * 7) > 0.72 ? -2 : 0;
  // Golden talons perched on branch/gloved perch
  px(ctx, -4, -3, 3, 3, '#e3ad3b');
  px(ctx, 2, -3, 3, 3, '#e3ad3b');
  // Tail feathers (snowy white with slate tips)
  px(ctx, -12, -8, 9, 5, OUT);
  px(ctx, -11, -7, 7, 3, '#d8e0eb');
  px(ctx, -11, -7, 3, 3, '#7b879c');
  // Plump snowy-white Gyrfalcon body & speckled wing
  px(ctx, -7, -19 + flutter, 14, 15, OUT);
  px(ctx, -6, -18 + flutter, 12, 13, '#f7f9fc');
  px(ctx, -6, -17 + flutter, 7, 10, '#dce3ed'); // folded wing
  px(ctx, -5, -14 + flutter, 2, 2, '#6c778a');  // gyrfalcon speckles
  px(ctx, -2, -11 + flutter, 2, 2, '#6c778a');
  // Regal head, dark eye & hooked golden beak
  px(ctx, -2, -25 + flutter, 9, 8, OUT);
  px(ctx, -1, -24 + flutter, 7, 6, '#ffffff');
  px(ctx, 3, -23 + flutter, 2, 2, '#18101a');   // keen eye
  px(ctx, 6, -22 + flutter, 4, 3, '#f5c851');   // hooked gold beak
  px(ctx, 9, -20 + flutter, 1.5, 2, '#d99b26');
}

function drawOwen(ctx: CanvasRenderingContext2D, bob: number): void {
  // Heavy leather hill-watch boots
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#3d2a1e');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#4f3626');

  // Mail & crimson-tabard Hill Fort lookout cloak
  px(ctx, -11, -31 + bob, 22, 20, OUT);
  px(ctx, -10, -30 + bob, 20, 18, '#5c6678'); // chainmail hauberk
  px(ctx, -6, -30 + bob, 12, 18, '#9e2632');  // Warwick crimson surcoat
  px(ctx, -10, -19 + bob, 20, 3, '#c7953b');  // brass belt
  // Tall ashwood spear held at side
  px(ctx, 10, -48 + bob, 2, 48, '#7a4e2a');
  px(ctx, 9, -54 + bob, 4, 7, '#cfd9e6');

  // Head & weathered grey-brown beard
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#ebb890');
  px(ctx, -5, -36 + bob, 10, 5, '#6e6560');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');

  // Iron kettle-helm
  px(ctx, -9, -47 + bob, 18, 5, OUT);
  px(ctx, -8, -46 + bob, 16, 3, '#7e8899');
  px(ctx, -6, -50 + bob, 12, 4, '#9aa5b8');
}

function drawFarmer(ctx: CanvasRenderingContext2D, bob: number): void {
  // Heavy mud boots
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#4a3222');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#5c3f2b');

  // Homespun Tudor wool tunic & pitchfork
  px(ctx, -10, -31 + bob, 20, 20, OUT);
  px(ctx, -9, -30 + bob, 18, 18, '#6e5236');
  px(ctx, -5, -30 + bob, 10, 18, '#b8945a');
  px(ctx, -9, -19 + bob, 18, 3, '#4a2e1b');
  // Wooden pitchfork
  px(ctx, 10, -44 + bob, 2, 44, '#7a4e2a');
  px(ctx, 7, -48 + bob, 8, 2, '#697282');
  px(ctx, 7, -54 + bob, 2, 7, '#697282');
  px(ctx, 10, -54 + bob, 2, 7, '#697282');
  px(ctx, 13, -54 + bob, 2, 7, '#697282');

  // Head & straw hat
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#ebb890');
  px(ctx, -4, -36 + bob, 8, 4, '#7a5230');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');
  px(ctx, -11, -46 + bob, 22, 4, OUT);
  px(ctx, -10, -45 + bob, 20, 2, '#d9b259');
  px(ctx, -6, -49 + bob, 12, 4, '#ebd07a');
}

function drawPig(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const step = moving ? Math.round(Math.sin(time * 10) * 2) : 0;
  // Tudor ginger-red Tamworth pig!
  px(ctx, -9 + step, -5, 4, 5, OUT);
  px(ctx, 4 - step, -5, 4, 5, OUT);
  px(ctx, -11, -15, 22, 12, OUT);
  px(ctx, -10, -14, 20, 10, '#c96f4a');
  px(ctx, -10, -14, 20, 4, '#de8762');
  px(ctx, -13, -12, 3, 3, '#c96f4a'); // curly tail
  // Snout & ear
  px(ctx, 9, -12, 5, 5, OUT);
  px(ctx, 10, -11, 3, 3, '#e89d8a');
  px(ctx, 5, -18, 4, 4, '#b55c38');
  px(ctx, 7, -12, 2, 2, '#18101a');
}

function drawSheep(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const step = moving ? Math.round(Math.sin(time * 9) * 2) : 0;
  px(ctx, -8 + step, -7, 3, 7, '#262129');
  px(ctx, 5 - step, -7, 3, 7, '#262129');
  // Fluffy Cotswold fleece
  px(ctx, -12, -20, 24, 15, OUT);
  px(ctx, -11, -19, 22, 13, '#f2ede0');
  px(ctx, -9, -21, 18, 5, '#ffffff');
  // Dark face & ear
  px(ctx, 9, -18, 7, 8, OUT);
  px(ctx, 10, -17, 5, 6, '#3b353d');
  px(ctx, 13, -16, 1.5, 1.5, '#ffffff');
}

function drawChicken(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const bob = moving ? Math.round(Math.abs(Math.sin(time * 14)) * -2) : 0;
  px(ctx, -2, -4, 2, 4, '#d99b26');
  px(ctx, 2, -4, 2, 4, '#d99b26');
  px(ctx, -7, -11 + bob, 13, 8, OUT);
  px(ctx, -6, -10 + bob, 11, 6, '#b57b4a');
  px(ctx, -4, -9 + bob, 5, 3, '#f0e2c8');
  px(ctx, 4, -15 + bob, 5, 6, '#c78c56');
  px(ctx, 5, -17 + bob, 3, 2, '#d93848'); // red comb
  px(ctx, 9, -13 + bob, 3, 2, '#f5c851'); // beak
  px(ctx, 7, -14 + bob, 1.5, 1.5, '#18101a');
}

function drawSquirrel(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const hop = moving ? Math.round(Math.abs(Math.sin(time * 16)) * -3) : 0;
  // Big bushy red squirrel tail!
  px(ctx, -12, -16 + hop, 8, 12, OUT);
  px(ctx, -11, -15 + hop, 6, 10, '#c75228');
  px(ctx, -10, -14 + hop, 3, 6, '#e07243');
  // Plump russet body & white belly
  px(ctx, -5, -10 + hop, 11, 9, OUT);
  px(ctx, -4, -9 + hop, 9, 7, '#b8461f');
  px(ctx, 1, -6 + hop, 4, 4, '#f2e6d5');
  // Ears & bright eye
  px(ctx, 3, -13 + hop, 3, 4, '#b8461f');
  px(ctx, 5, -9 + hop, 2, 2, '#18101a');
}

function drawRabbit(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const hop = moving ? Math.round(Math.abs(Math.sin(time * 15)) * -5) : 0;
  // Fluffy white cottontail
  px(ctx, -9, -8 + hop, 4, 4, '#ffffff');
  // Warm brown rabbit body
  px(ctx, -7, -10 + hop, 14, 10, OUT);
  px(ctx, -6, -9 + hop, 12, 8, '#a68262');
  px(ctx, -3, -6 + hop, 8, 5, '#c9ab8d');
  // Tall rabbit ears & pink nose
  px(ctx, 2, -19 + hop, 3, 10, OUT);
  px(ctx, 3, -18 + hop, 1.5, 8, '#a68262');
  px(ctx, 5, -18 + hop, 3, 9, OUT);
  px(ctx, 6, -17 + hop, 1.5, 7, '#e8a8a8');
  px(ctx, 6, -8 + hop, 2, 2, '#18101a');
  px(ctx, 8, -6 + hop, 2, 2, '#f09ca8');
}

function drawDeer(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const step = moving ? Math.round(Math.sin(time * 8) * 3) : 0;
  // Slender legs
  px(ctx, -10 + step, -14, 3, 14, '#704427');
  px(ctx, -5 - step, -14, 3, 14, '#5e3820');
  px(ctx, 6 - step, -14, 3, 14, '#704427');
  px(ctx, 10 + step, -14, 3, 14, '#5e3820');
  // Graceful russet stag body & white tail
  px(ctx, -12, -26, 26, 14, OUT);
  px(ctx, -11, -25, 24, 12, '#9c5a32');
  px(ctx, -9, -24, 18, 5, '#b86f42');
  px(ctx, -14, -23, 3, 4, '#f2e8d5');
  // Tall neck, noble head & branching golden antlers!
  px(ctx, 8, -36, 7, 13, '#9c5a32');
  px(ctx, 10, -40, 10, 7, OUT);
  px(ctx, 11, -39, 8, 5, '#b0683c');
  px(ctx, 15, -38, 2, 2, '#18101a');
  // Antlers
  px(ctx, 11, -48, 2, 9, '#d4bc8b');
  px(ctx, 8, -46, 5, 2, '#d4bc8b');
  px(ctx, 13, -49, 4, 2, '#d4bc8b');
  px(ctx, 15, -52, 2, 5, '#d4bc8b');
}

function drawBoar(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const step = moving ? Math.round(Math.sin(time * 11) * 2) : 0;
  px(ctx, -10 + step, -6, 4, 6, '#241c1a');
  px(ctx, 6 - step, -6, 4, 6, '#241c1a');
  // Bristling dark brown-grey wild boar body
  px(ctx, -13, -18, 27, 14, OUT);
  px(ctx, -12, -17, 25, 12, '#4f3d35');
  px(ctx, -10, -19, 18, 4, '#362924'); // spiky ridge bristles
  // Heavy snout & sharp white tusks!
  px(ctx, 11, -15, 7, 8, OUT);
  px(ctx, 12, -14, 5, 6, '#634d43');
  px(ctx, 10, -14, 2, 2, '#d93848'); // fierce eye
  px(ctx, 16, -13, 3, 5, '#f7f4ec'); // curved white tusk!
  px(ctx, 18, -15, 2, 3, '#ffffff');
}

function drawMerchant(ctx: CanvasRenderingContext2D, bob: number): void {
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#3e291d');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#4d3325');
  // Rich russet Tudor merchant apron & leather belt
  px(ctx, -11, -32 + bob, 22, 21, OUT);
  px(ctx, -10, -31 + bob, 20, 19, '#7a3529');
  px(ctx, -6, -31 + bob, 12, 19, '#e8dec8'); // clean provisioner apron
  px(ctx, -10, -20 + bob, 20, 3, '#4a2c1b');
  px(ctx, -2, -20 + bob, 4, 3, '#f2c85b'); // brass buckle
  // Head & Tudor flat cap
  px(ctx, -6, -44 + bob, 12, 11, OUT);
  px(ctx, -5, -43 + bob, 10, 9, '#ebb890');
  px(ctx, -4, -37 + bob, 8, 4, '#5e3c24');
  px(ctx, 2, -40 + bob, 2, 2, '#1c121c');
  px(ctx, -9, -48 + bob, 18, 5, OUT);
  px(ctx, -8, -47 + bob, 16, 3, '#3b5734');
}

function drawBaker(ctx: CanvasRenderingContext2D, bob: number): void {
  // Warm Tudor dress & flour-dusted apron
  px(ctx, -11, -30 + bob, 22, 30, OUT);
  px(ctx, -10, -29 + bob, 20, 28, '#9e3b3b');
  px(ctx, -6, -27 + bob, 12, 26, '#f7f1e3');
  px(ctx, -10, -21 + bob, 20, 2, '#d9a441');
  // Head & white Tudor coif
  px(ctx, -6, -42 + bob, 12, 11, OUT);
  px(ctx, -5, -41 + bob, 10, 9, '#f0c4a0');
  px(ctx, 2, -38 + bob, 2, 2, '#1c121c');
  px(ctx, -8, -46 + bob, 16, 6, OUT);
  px(ctx, -7, -45 + bob, 14, 4, '#ffffff');
}

function drawTailor(ctx: CanvasRenderingContext2D, bob: number): void {
  // Royal sapphire velvet gown & gold trim
  px(ctx, -11, -30 + bob, 22, 30, OUT);
  px(ctx, -10, -29 + bob, 20, 28, '#284578');
  px(ctx, -5, -29 + bob, 10, 28, '#d9b259');
  px(ctx, -3, -29 + bob, 6, 28, '#385c9c');
  // White Elizabethan ruff
  px(ctx, -8, -33 + bob, 16, 4, '#ffffff');
  // Head & velvet French hood
  px(ctx, -6, -44 + bob, 12, 11, OUT);
  px(ctx, -5, -43 + bob, 10, 9, '#f0c4a0');
  px(ctx, 2, -40 + bob, 2, 2, '#1c121c');
  px(ctx, -8, -48 + bob, 16, 5, OUT);
  px(ctx, -7, -47 + bob, 14, 3, '#1e325c');
  px(ctx, -6, -47 + bob, 12, 1, '#f2c85b');
}

function drawMinstrel(ctx: CanvasRenderingContext2D, bob: number, time: number): void {
  const strum = Math.round(Math.sin(time * 10) * 1.5);
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#6e283b');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#2b4d82');
  // Festive striped doublet
  px(ctx, -10, -31 + bob, 20, 20, OUT);
  px(ctx, -9, -30 + bob, 18, 18, '#b53445');
  px(ctx, -3, -30 + bob, 6, 18, '#f2c85b');
  // Tudor Lute held across chest!
  px(ctx, -5, -23 + bob + strum, 12, 9, OUT);
  px(ctx, -4, -22 + bob + strum, 10, 7, '#c7813c');
  px(ctx, 0, -20 + bob + strum, 3, 3, '#3b2010');
  px(ctx, 6, -26 + bob + strum, 9, 3, '#8a5222');
  // Head & feathered cap
  px(ctx, -6, -43 + bob, 12, 11, OUT);
  px(ctx, -5, -42 + bob, 10, 9, '#f0c4a0');
  px(ctx, 2, -39 + bob, 2, 2, '#1c121c');
  px(ctx, -8, -47 + bob, 16, 5, OUT);
  px(ctx, -7, -46 + bob, 14, 3, '#b53445');
  px(ctx, -10, -52 + bob, 4, 6, '#f5e195'); // jaunty plume
}

function drawMaskedGuest(
  ctx: CanvasRenderingContext2D,
  bob: number,
  robeColor: string,
  trimColor: string,
  maskColor: string
): void {
  px(ctx, -11, -31 + bob, 22, 31, OUT);
  px(ctx, -10, -30 + bob, 20, 29, robeColor);
  px(ctx, -4, -30 + bob, 8, 29, trimColor);
  px(ctx, -2, -30 + bob, 4, 29, robeColor);
  // Crisp white ruff
  px(ctx, -9, -34 + bob, 18, 4, '#ffffff');
  // Head
  px(ctx, -6, -45 + bob, 12, 11, OUT);
  px(ctx, -5, -44 + bob, 10, 9, '#f0c4a0');
  // Venetian-style Tudor Masquerade Mask!
  px(ctx, -5, -42 + bob, 10, 4, maskColor);
  px(ctx, -3, -41 + bob, 2, 2, '#18101a');
  px(ctx, 2, -41 + bob, 2, 2, '#18101a');
  // Velvet hat with gold plume
  px(ctx, -9, -49 + bob, 18, 5, OUT);
  px(ctx, -8, -48 + bob, 16, 3, robeColor);
  px(ctx, -9, -54 + bob, 3, 6, trimColor);
}

function drawKnight(ctx: CanvasRenderingContext2D, bob: number): void {
  // Polished steel sabatons & greaves
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#8d99ab');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#a6b3c7');
  // Steel breastplate & crimson-gold Warwick tilting tabard
  px(ctx, -11, -32 + bob, 22, 21, OUT);
  px(ctx, -10, -31 + bob, 20, 19, '#9ba8bd');
  px(ctx, -6, -31 + bob, 12, 19, '#a82234');
  px(ctx, -2, -29 + bob, 4, 15, '#f2c85b');
  // Striped tournament lance held upright!
  px(ctx, 10, -56 + bob, 3, 54, '#f2e6cf');
  for (let y = -52; y < -8; y += 8) {
    px(ctx, 10, y + bob, 3, 4, '#a82234');
  }
  px(ctx, 8, -22 + bob, 7, 4, '#f2c85b'); // vamplate handguard
  // Visored knight's helm & scarlet plume
  px(ctx, -7, -45 + bob, 14, 13, OUT);
  px(ctx, -6, -44 + bob, 12, 11, '#b5c2d6');
  px(ctx, -4, -40 + bob, 10, 2, '#18101a'); // visor slit
  px(ctx, -10, -52 + bob, 6, 8, '#d93848'); // red feather plume
  px(ctx, -8, -54 + bob, 4, 4, '#f2c85b');
}

function drawHermit(ctx: CanvasRenderingContext2D, bob: number): void {
  // Humble hooded brown Franciscan robe & knotted rope belt
  px(ctx, -10, -32 + bob, 20, 32, OUT);
  px(ctx, -9, -31 + bob, 18, 30, '#5e4332');
  px(ctx, -6, -31 + bob, 12, 30, '#73533e');
  px(ctx, -9, -18 + bob, 18, 2, '#d4c29a'); // rope cord
  px(ctx, 2, -16 + bob, 2, 10, '#d4c29a');
  // Wooden pilgrim's staff with glowing lantern hook
  px(ctx, 10, -48 + bob, 3, 48, '#4a2f1d');
  px(ctx, 12, -46 + bob, 5, 2, '#4a2f1d');
  px(ctx, 14, -44 + bob, 4, 5, '#ffdf73');
  // Wise bearded face & cowl
  px(ctx, -6, -44 + bob, 12, 12, OUT);
  px(ctx, -5, -43 + bob, 10, 10, '#e8be96');
  px(ctx, -5, -37 + bob, 10, 7, '#e3e0d8'); // long silver-white beard
  px(ctx, 2, -40 + bob, 2, 2, '#1c121c');
  px(ctx, -8, -47 + bob, 16, 6, OUT);
  px(ctx, -7, -46 + bob, 14, 4, '#5e4332');
}

function drawStablemaster(ctx: CanvasRenderingContext2D, bob: number): void {
  // Tall leather riding boots
  px(ctx, -6, -13, 5, 13, OUT);
  px(ctx, -5, -12, 3, 11, '#4a2c1a');
  px(ctx, 2, -13, 5, 13, OUT);
  px(ctx, 3, -12, 3, 11, '#5e3922');
  // Tan leather jerkin over linen shirt
  px(ctx, -10, -32 + bob, 20, 20, OUT);
  px(ctx, -9, -31 + bob, 18, 18, '#8f5a30');
  px(ctx, -4, -31 + bob, 8, 18, '#e8dcc4');
  px(ctx, -9, -20 + bob, 18, 3, '#3d2415');
  px(ctx, -2, -20 + bob, 4, 3, '#f2c85b');
  // Coiled bridle rope in hand
  px(ctx, 9, -22 + bob, 5, 8, '#c79b52');
  px(ctx, 10, -20 + bob, 3, 4, '#5e3922');
  // Friendly bearded face & wide-brimmed felt riding hat
  px(ctx, -6, -44 + bob, 12, 11, OUT);
  px(ctx, -5, -43 + bob, 10, 9, '#ebb890');
  px(ctx, -4, -37 + bob, 8, 4, '#6b4226');
  px(ctx, 2, -40 + bob, 2, 2, '#1c121c');
  px(ctx, -11, -47 + bob, 22, 4, OUT);
  px(ctx, -10, -46 + bob, 20, 2, '#593c28');
  px(ctx, -6, -51 + bob, 12, 4, '#6e4b32');
}

function drawPony(ctx: CanvasRenderingContext2D, time: number, moving: boolean): void {
  const stride = moving ? Math.round(Math.sin(time * 16) * 5) : 0;
  const bob = moving ? Math.round(Math.abs(Math.sin(time * 16)) * -2) : 0;

  // Back legs (darker chestnut for depth) & iron-shod dark hooves
  px(ctx, -13 - stride, -13, 4, 11, OUT);
  px(ctx, -12 - stride, -12, 2, 8, '#5c2e16');
  px(ctx, -13 - stride, -3, 4, 3, '#1e171c');
  px(ctx, 8 + stride, -13, 4, 11, OUT);
  px(ctx, 9 + stride, -12, 2, 8, '#5c2e16');
  px(ctx, 8 + stride, -3, 4, 3, '#1e171c');

  // Flowing arched horse tail (swishes slightly when galloping!)
  const swish = moving ? Math.round(Math.sin(time * 14) * 2) : 0;
  px(ctx, -21, -24 + bob, 6, 5, OUT);
  px(ctx, -23 + swish, -20 + bob, 6, 11, OUT);
  px(ctx, -20, -23 + bob, 4, 4, '#2b160c');
  px(ctx, -22 + swish, -19 + bob, 4, 9, '#3d2012');

  // Muscular chestnut horse barrel, rounded rump & strong chest
  px(ctx, -17, -27 + bob, 34, 15, OUT);
  px(ctx, -16, -26 + bob, 32, 13, '#8f4a24');
  px(ctx, -15, -26 + bob, 30, 5, '#ab5d30'); // sunlit back highlight
  px(ctx, -14, -15 + bob, 28, 2, '#6b3417'); // belly shading

  // Front legs (brighter chestnut) & hooves
  px(ctx, -15 + stride, -14, 4, 12, OUT);
  px(ctx, -14 + stride, -13, 2, 9, '#854421');
  px(ctx, -15 + stride, -3, 4, 3, '#1e171c');
  px(ctx, 10 - stride, -14, 4, 12, OUT);
  px(ctx, 11 - stride, -13, 2, 9, '#854421');
  px(ctx, 10 - stride, -3, 4, 3, '#1e171c');

  // Royal Crimson & Gold Tudor Saddlecloth + Leather Saddle & Stirrup
  px(ctx, -8, -27 + bob, 16, 10, '#a82234');
  px(ctx, -8, -18 + bob, 16, 2, '#f2c85b');
  px(ctx, -6, -28 + bob, 12, 4, '#4a2614'); // leather saddle seat
  px(ctx, -1, -24 + bob, 2, 7, '#3b1e10');  // stirrup leather
  px(ctx, -2, -17 + bob, 4, 2, '#c8d2de');  // steel stirrup

  // Forward-sloping muscular horse neck (proper horse angle, not vertical!)
  px(ctx, 10, -34 + bob, 11, 12, OUT);
  px(ctx, 11, -33 + bob, 9, 10, '#8f4a24');
  px(ctx, 14, -36 + bob, 9, 8, OUT);
  px(ctx, 15, -35 + bob, 7, 6, '#9c5229');
  // Flowing dark mane along neck crest
  px(ctx, 9, -35 + bob, 5, 10, '#2b160c');
  px(ctx, 12, -37 + bob, 5, 4, '#2b160c');

  // Tapered horse head, white blaze, perked ears & leather bridle!
  px(ctx, 17, -38 + bob, 12, 7, OUT);
  px(ctx, 18, -37 + bob, 10, 5, '#9c5229');
  px(ctx, 24, -36 + bob, 8, 6, OUT); // extended tapered horse muzzle!
  px(ctx, 25, -35 + bob, 6, 4, '#854421');
  px(ctx, 28, -35 + bob, 3, 3, '#e8dcc8'); // soft white blaze & muzzle tip
  px(ctx, 21, -36 + bob, 2, 2, '#18101a'); // bright horse eye
  px(ctx, 16, -42 + bob, 3, 5, OUT);       // perked horse ear
  px(ctx, 17, -41 + bob, 1.5, 3, '#7a3d1d');
  // Leather bridle & golden bit ring
  px(ctx, 20, -37 + bob, 2, 6, '#3b1e10');
  px(ctx, 25, -35 + bob, 2, 4, '#3b1e10');
  px(ctx, 25, -32 + bob, 2, 2, '#f2c85b');
}

function drawActor(ctx: CanvasRenderingContext2D, bob: number): void {
  // Flamboyant Elizabethan player's hose & buckled shoes
  px(ctx, -6, -12, 5, 12, OUT);
  px(ctx, -5, -11, 3, 10, '#8c2240');
  px(ctx, 2, -12, 5, 12, OUT);
  px(ctx, 3, -11, 3, 10, '#2b4d82');
  // Theatrical purple & gold doublet + white ruff
  px(ctx, -11, -32 + bob, 22, 21, OUT);
  px(ctx, -10, -31 + bob, 20, 19, '#612b78');
  px(ctx, -4, -31 + bob, 8, 19, '#f2c85b');
  px(ctx, -8, -34 + bob, 16, 4, '#ffffff');
  // Dramatic theatre mask held in hand
  px(ctx, 10, -24 + bob, 6, 7, '#f5ebd6');
  px(ctx, 11, -22 + bob, 1.5, 1.5, '#18101a');
  px(ctx, 14, -22 + bob, 1.5, 1.5, '#18101a');
  // Head & grand feathered cap
  px(ctx, -6, -45 + bob, 12, 11, OUT);
  px(ctx, -5, -44 + bob, 10, 9, '#f0c4a0');
  px(ctx, 2, -41 + bob, 2, 2, '#1c121c');
  px(ctx, -9, -49 + bob, 18, 5, OUT);
  px(ctx, -8, -48 + bob, 16, 3, '#a82234');
  px(ctx, -11, -55 + bob, 5, 7, '#fff2b2');
}

function drawYoungWill(ctx: CanvasRenderingContext2D, bob: number): void {
  // Young 8-year-old boy (slightly shorter than adults, like Pip!)
  px(ctx, -5, -10, 4, 10, OUT);
  px(ctx, -4, -9, 2, 8, '#4a3222');
  px(ctx, 2, -10, 4, 10, OUT);
  px(ctx, 3, -9, 2, 8, '#5c3f2b');
  // Warm Stratford wool doublet & white collar
  px(ctx, -8, -26 + bob, 16, 17, OUT);
  px(ctx, -7, -25 + bob, 14, 15, '#3b5978');
  px(ctx, -4, -25 + bob, 8, 5, '#f2e8cf');
  // Parchment notebook & white goose-feather quill!
  px(ctx, 6, -21 + bob, 6, 7, '#f5ebd6');
  px(ctx, 9, -28 + bob, 2, 9, '#ffffff');
  // Bright curious face & curly auburn-brown hair
  px(ctx, -6, -37 + bob, 12, 11, OUT);
  px(ctx, -5, -36 + bob, 10, 9, '#f4c79e');
  px(ctx, -6, -39 + bob, 12, 5, '#6e3d20');
  px(ctx, 2, -33 + bob, 2, 2, '#1c121c');
  px(ctx, 2, -33 + bob, 1, 1, '#ffffff');
}

function drawBrethren(ctx: CanvasRenderingContext2D, bob: number): void {
  // Iconic Lord Leycester Hospital "Brethren" ceremonial royal-blue Tudor gown & silver Bear badge!
  px(ctx, -10, -32 + bob, 20, 32, OUT);
  px(ctx, -9, -31 + bob, 18, 30, '#1e355e');
  px(ctx, -6, -31 + bob, 12, 30, '#294880');
  // Silver Bear & Ragged Staff badge pinned on left sleeve!
  px(ctx, 4, -24 + bob, 5, 6, '#e6eef8');
  px(ctx, 5, -23 + bob, 3, 4, '#b5c4d8');
  // Crisp white Elizabethan collar
  px(ctx, -7, -34 + bob, 14, 3, '#ffffff');
  // Distinguished silver-bearded veteran soldier face & flat black Tudor cap
  px(ctx, -6, -45 + bob, 12, 11, OUT);
  px(ctx, -5, -44 + bob, 10, 9, '#ebb890');
  px(ctx, -5, -38 + bob, 10, 5, '#d9d9e0');
  px(ctx, 2, -41 + bob, 2, 2, '#1c121c');
  px(ctx, -9, -49 + bob, 18, 5, OUT);
  px(ctx, -8, -48 + bob, 16, 3, '#1f1c24');
}

function drawDean(ctx: CanvasRenderingContext2D, bob: number): void {
  // Traditional Elizabethan Collegiate Dean cassock & crisp white surplice
  px(ctx, -10, -32 + bob, 20, 32, OUT);
  px(ctx, -9, -31 + bob, 18, 30, '#221e28');
  px(ctx, -8, -31 + bob, 16, 18, '#f5f2ea'); // white choir surplice
  px(ctx, -2, -31 + bob, 4, 24, '#8c2234'); // crimson collegiate stole
  px(ctx, -1, -24 + bob, 2, 4, '#f2c85b');  // gold cross detail
  // Gentle bearded scholar face & Tudor square cap
  px(ctx, -6, -44 + bob, 12, 11, OUT);
  px(ctx, -5, -43 + bob, 10, 9, '#ebb890');
  px(ctx, -4, -37 + bob, 8, 4, '#b8b4bd');
  px(ctx, 2, -40 + bob, 2, 2, '#1c121c');
  px(ctx, -9, -48 + bob, 18, 5, OUT);
  px(ctx, -8, -47 + bob, 16, 3, '#1e1a24');
}

/**
 * Renders a crisp high-res 48x48 pixel portrait for the dialogue overlay
 */
export function drawPortrait(canvas: HTMLCanvasElement, sprite: SpriteId): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Framed Tudor velvet portrait backdrop
  ctx.fillStyle = '#1b111d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#331e30';
  ctx.fillRect(3, 3, canvas.width - 6, canvas.height - 6);
  ctx.fillStyle = '#472a40';
  ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.save();
  if (sprite === 'raven' || sprite === 'cat' || sprite === 'peacock' || sprite === 'falcon') {
    ctx.translate(22, 42);
    ctx.scale(2.5, 2.5);
  } else {
    ctx.translate(24, 68);
    ctx.scale(2.3, 2.3);
  }
  drawCharacter(ctx, sprite, {
    x: 0,
    y: 0,
    facing: 1,
    animTime: 0,
  });
  ctx.restore();
}
