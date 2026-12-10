import {
  CASTLE_BOTTOM,
  CASTLE_LEFT,
  CASTLE_RIGHT,
  CASTLE_TOP,
  FORECOURT_HOTSPOTS,
  FORECOURT_NPCS,
  HOTSPOTS,
  PLATFORMS,
  PRESSURE_PLATES,
  ROOMS,
  SILVER_GROATS,
  SLINGSHOT_TARGETS,
  STAIRCASES,
  WORLD_HEIGHT,
  WORLD_MIN_X,
  WORLD_WIDTH,
} from './world';
import { drawCharacter } from './sprites';
import { HISTORY_CARDS } from './story';
import { Firework, GameFlags, InteriorId, NPC, PebbleProjectile, PlayerState, PushCrate, RoomDef, RoomId, Staircase, WildlifeAnimal } from './types';

const HI_SCALE = 2; // 2x pixel density (1680x1000 crisp pixel art)

// Cached static castle masonry/woodwork canvas for locked 60fps on mobile
let staticCastleCache: HTMLCanvasElement | null = null;
// Cached exterior stone facades for undiscovered rooms (peels away smoothly on visit!)
const roomFacadeCache = new Map<RoomId, HTMLCanvasElement>();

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

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export interface RenderState {
  player: PlayerState;
  npcs: NPC[];
  wildlife: WildlifeAnimal[];
  crates: PushCrate[];
  flags: GameFlags;
  collectedHistoryIds: Set<string>;
  collectedGroatIds: Set<string>;
  pebbles: PebbleProjectile[];
  bookcaseSlide: number; // 0 = closed, 1 = slid open
  time: number;
  cameraX: number;
  cameraY: number;
  zoom: number;
  showFullCutaway: boolean;
  roomFacadeAlpha: Record<RoomId, number>;
  nearbyTarget: { x: number; y: number; label: string } | null;
  fireworks: Firework[];
  boatX: number;
  sailing: boolean;
  companion: { x: number; y: number; facing: 1 | -1 } | null;
  onForecourt: boolean;
  ridingPony: boolean;
  activeInterior: InteriorId | null;
}

function getStaticCastleCanvas(): HTMLCanvasElement {
  if (staticCastleCache) return staticCastleCache;

  const totalWidth = WORLD_WIDTH - WORLD_MIN_X;
  const c = document.createElement('canvas');
  c.width = totalWidth * HI_SCALE;
  c.height = WORLD_HEIGHT * HI_SCALE;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(HI_SCALE, HI_SCALE);
  ctx.translate(-WORLD_MIN_X, 0);

  drawStaticExterior(ctx);
  drawStaticCastleShell(ctx);
  for (const room of ROOMS) {
    drawStaticRoomWalls(ctx, room);
  }
  drawStaticPlatforms(ctx);
  drawStaircases(ctx);

  staticCastleCache = c;
  return c;
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  state: RenderState
): void {
  ctx.imageSmoothingEnabled = false;

  // Dedicated Enterable Interior Scene (Guy's Cliffe Cave, Mill House, Barn, Kenilworth Hall)
  if (state.activeInterior) {
    ctx.fillStyle = '#120d16';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.save();
    ctx.translate(Math.round(canvasWidth / 2), Math.round(canvasHeight / 2));
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-Math.round(state.cameraX), -Math.round(state.cameraY));

    drawInteriorScene(ctx, state.activeInterior, state.time, state.flags, state.player);

    // Draw Pip inside the interior!
    drawCharacter(ctx, 'pip', {
      x: state.player.x + state.player.w / 2,
      y: state.player.y + state.player.h,
      facing: state.player.facing,
      animTime: state.player.animTime,
      moving: Math.abs(state.player.vx) > 6,
      jumping: !state.player.onGround,
      onStairs: false,
      crouching: state.player.crouching,
      outfit: state.flags.equippedOutfit,
      ridingPony: false,
    });

    if (state.nearbyTarget) {
      drawPromptBubble(
        ctx,
        state.nearbyTarget.x,
        state.nearbyTarget.y,
        state.nearbyTarget.label,
        state.time
      );
    }
    ctx.restore();
    return;
  }

  // Sky backdrop: Starlit Twilight (Day 1 & Ball Night) vs Golden Elizabethan Morning (Day 2)
  const isDaylight = state.flags.isMorning && !state.flags.isBallNight;
  const grad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  if (isDaylight) {
    grad.addColorStop(0, '#3a78bd');
    grad.addColorStop(0.55, '#78b8e8');
    grad.addColorStop(0.86, '#f2d9a2');
    grad.addColorStop(1, '#4b7048');
  } else if (state.flags.isBallNight) {
    grad.addColorStop(0, '#130c24');
    grad.addColorStop(0.5, '#2b1940');
    grad.addColorStop(0.84, '#592940');
    grad.addColorStop(1, '#1b1322');
  } else {
    grad.addColorStop(0, '#0f0b1c');
    grad.addColorStop(0.5, '#201633');
    grad.addColorStop(0.82, '#3b2338');
    grad.addColorStop(1, '#181320');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  ctx.save();
  ctx.translate(Math.round(canvasWidth / 2), Math.round(canvasHeight / 2));
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-Math.round(state.cameraX), -Math.round(state.cameraY));

  // Animated sky elements (stars/moon on Day 1 & Ball Night, golden sun & white clouds on Day 2)
  drawAnimatedSky(ctx, state.time, isDaylight);
  drawAmbientBirds(ctx, state.time, isDaylight);

  // Blit pre-baked 2x high-res cutaway castle architecture & staircases
  const castleBg = getStaticCastleCanvas();
  ctx.drawImage(castleBg, WORLD_MIN_X, 0, WORLD_WIDTH - WORLD_MIN_X, WORLD_HEIGHT);

  // Animated River Avon shimmer & reflections
  drawAnimatedRiver(ctx, state.time, isDaylight);

  // Festive candlelit chandeliers & golden bunting inside the Great Hall during the Queen's Ball!
  if (state.flags.isBallNight) {
    drawBallDecorations(ctx, state.time);
  }

  // Dynamic Royal River Avon Boat (glides between Mill Wharf & Avon Willow Island!)
  drawRiverBoat(ctx, state.boatX, state.time, state.sailing);

  // Day 3 Royal Tilting Ring Post (Bailey) & 1572 Floating Dragon Barge (River Avon)!
  if (state.flags.isDay3) {
    drawDay3PageantProps(ctx, state.time, state.flags);
  }

  if (state.onForecourt && !state.showFullCutaway) {
    // ---- FRONT-OF-CASTLE FORECOURT LAYER (Stables & Grand Jousting Arena!) ----
    drawForecourtScene(ctx, state.time, state.flags);
    drawHistoryScrolls(ctx, state.collectedHistoryIds, state.time, true);
    drawSilverGroats(ctx, state.collectedGroatIds, state.time, true);
    drawForecourtHotspots(ctx, state.flags, state.time);
    drawPebbles(ctx, state.pebbles);

    for (const npc of FORECOURT_NPCS) {
      if (npc.id === 'pony' && state.ridingPony) continue;
      drawCharacter(ctx, npc.sprite, {
        x: npc.x,
        y: npc.y,
        facing: npc.facing,
        animTime: state.time + npc.x * 0.05,
        moving: false,
      });
    }
  } else {
    // Dynamic room decor (hearth flames, cauldron steam, swinging bell, torches, light shafts)
    for (const room of ROOMS) {
      drawAnimatedRoomDecor(ctx, room, state.time, state.flags);
    }

    // Secret sliding bookcase in Queen's Solar + hidden Tudor relic alcove
    drawSlidingBookcase(ctx, state.bookcaseSlide);

    // Pressure-plate flagstones & pushable oak crates
    drawPressurePlatesAndCrates(ctx, state.crates, state.flags);

    // Secret doors & iron portcullis grate (dynamic state)
    drawDynamicDoors(ctx, state.flags, state.time);

    // Secret priest-hole shadow veil until grate is unlocked
    if (!state.flags.unlockedGrate) {
      px(ctx, 350, 332, 86, 108, 'rgba(12, 8, 18, 0.62)');
    }
    // Secret Kingmaker's Vault shadow veil until Dungeon wall is opened
    if (!state.flags.openedVaultWall) {
      px(ctx, 422, 452, 326, 104, 'rgba(12, 8, 18, 0.78)');
    }

    // Interactive hotspots (Saffron tin, Cipher chest, Sconce, Royal Signet, Archery Target)
    drawHotspots(ctx, state.flags, state.time);

    // Queen Elizabeth I's Gilded Royal Carriage & Tournament Bunting in Outer Bailey
    if (state.flags.isMorning) {
      drawTournamentBunting(ctx, state.time);
    }
    if (state.flags.day2Complete && !state.flags.kenilworthComplete) {
      drawRoyalCarriage(ctx, state.time, 1192);
    } else if (state.flags.kenilworthComplete) {
      drawRoyalCarriage(ctx, state.time, 4324);
    }

    // Collectible 1572 Warwick Historical Fact Scrolls & Tudor Silver Groats
    drawHistoryScrolls(ctx, state.collectedHistoryIds, state.time, false);
    drawSilverGroats(ctx, state.collectedGroatIds, state.time, false);
    if (state.flags.isMorning) {
      drawSlingshotTargets(ctx, state.flags, state.time);
    }
    drawPebbles(ctx, state.pebbles);

    // High-res 16-bit NPCs
    for (const npc of state.npcs) {
      if (npc.id === 'spy' && state.flags.confrontedSpy) continue;
      if (npc.id === 'tom' && state.flags.freedTom && state.flags.gotFlintFuse) continue;
      if (npc.id === 'queen' && !state.flags.day2Complete) continue;
      if (npc.id === 'archer' && !state.flags.isMorning) continue;
      if (npc.id === 'falconer' && !state.flags.isMorning) continue;
      if (npc.id === 'pedlar' && !state.flags.isMorning) continue;
      if (npc.id === 'owen' && !state.flags.isMorning) continue;
      if (npc.id === 'farmer' && !state.flags.isMorning) continue;
      if (npc.id === 'knight' && !state.flags.isDay3) continue;
      if (npc.id === 'hermit' && !state.flags.isMorning) continue;
      if (npc.id === 'brethren' && !state.flags.isMorning) continue;
      if (npc.id === 'dean' && !state.flags.isMorning) continue;
      if ((npc.id === 'kenilworth_guard' || npc.id === 'leicester') && !state.flags.isMorning) continue;
      if ((npc.id === 'baker' || npc.id === 'tailor' || npc.id === 'butcher') && !state.flags.isMorning) continue;
      if (
        (npc.id === 'minstrel' || npc.id === 'mask_red' || npc.id === 'mask_green' || npc.id === 'mask_violet') &&
        !state.flags.isBallNight
      ) {
        continue;
      }
      if (npc.id === 'mask_violet' && state.flags.unmaskedSaboteur) continue;
      if (
        npc.id === 'falcon' &&
        (!state.flags.isMorning ||
          state.flags.trainedFalcon ||
          (state.flags.rescuedFalcon && !state.flags.returnedFalcon))
      ) {
        continue;
      }
      const drawX =
        npc.id === 'falcon' && state.flags.returnedFalcon
          ? -124
          : npc.id === 'queen' && state.flags.kenilworthComplete
            ? 4496
            : npc.id === 'queen' && state.flags.isBallNight
              ? 644
              : npc.x;
      const drawY =
        npc.id === 'falcon' && state.flags.returnedFalcon
          ? 416
          : npc.id === 'queen' && state.flags.kenilworthComplete
            ? 440
            : npc.id === 'queen' && state.flags.isBallNight
              ? 320
              : npc.y;
      if (npc.id === 'falcon' && state.flags.returnedFalcon) {
        // Wooden falconer's hawk perch beside Aldous
        px(ctx, -126, 416, 4, 24, '#5e3a22');
        px(ctx, -132, 415, 16, 3, '#7d4f2c');
      }
      drawCharacter(ctx, npc.sprite, {
        x: drawX,
        y: drawY,
        facing: npc.facing,
        animTime: state.time + npc.x * 0.05,
        moving: Boolean(npc.patrolSpeed),
        holdingKey: npc.id === 'raven' && !state.flags.fedRaven,
      });
    }

    // Tudor Farm livestock & Forest of Arden wildlife!
    if (state.flags.isMorning) {
      for (const animal of state.wildlife) {
        if (animal.respawnTimer > 0) continue;
        drawCharacter(ctx, animal.kind, {
          x: animal.x,
          y: animal.y,
          facing: animal.facing,
          animTime: state.time + animal.x * 0.08,
          moving: animal.stunTimer <= 0,
        });
        // Spinning golden stars above flushed Squirrel/Rabbit ready for Aurora's swoop!
        if (animal.stunTimer > 0) {
          for (let s = 0; s < 3; s++) {
            const a = state.time * 7 + (s * Math.PI * 2) / 3;
            px(
              ctx,
              animal.x + Math.cos(a) * 8 - 1,
              animal.y - 16 + Math.sin(a) * 3,
              2.5,
              2.5,
              '#fff4b8'
            );
          }
        }
      }
    }
  }

  // Occasional subtle ambient Tudor chatter above NPCs in the active room (only inside Castle/Grounds)
  if (!state.showFullCutaway && !state.onForecourt) {
    drawNpcChatter(ctx, state.npcs, state.roomFacadeAlpha, state.nearbyTarget, state.time, state.flags);
  }

  // High-res 16-bit Player (Pip)
  drawCharacter(ctx, 'pip', {
    x: state.player.x + state.player.w / 2,
    y: state.player.y + state.player.h,
    facing: state.player.facing,
    animTime: state.player.animTime,
    moving: Math.abs(state.player.vx) > 6,
    jumping: !state.player.onGround && !state.player.onStairs,
    onStairs: state.player.onStairs,
    crouching: state.player.crouching,
    outfit: state.flags.equippedOutfit,
    ridingPony: state.ridingPony,
  });

  // Trained Royal Gyrfalcon companion (Aurora) soaring beside Pip outdoors!
  if (state.companion) {
    drawCharacter(ctx, 'falcon', {
      x: state.companion.x,
      y: state.companion.y,
      facing: state.companion.facing,
      animTime: state.time * 1.4,
      jumping: true,
    });
  }

  // Subtle staircase prompt hint if Pip is standing at bottom/top of stairs (only inside Castle!)
  if (!state.player.onStairs && !state.showFullCutaway && !state.onForecourt) {
    drawStairHint(ctx, state.player, state.time);
  }

  // Warm flickering torchlight & stained glass shafts + drifting dust motes
  drawAtmosphereAndLighting(ctx, state.time);

  // Guy's Cliffe Cave darkness veil (lifted by Pip's Tudor Brass Lantern!)
  if (state.flags.isMorning) {
    if (!state.flags.hasLantern) {
      px(ctx, -1796, 276, 176, 82, 'rgba(14, 10, 18, 0.72)');
    } else if (state.player.x < -1600) {
      const lx = state.player.x + state.player.w / 2;
      const ly = state.player.y + state.player.h / 2 - 4;
      const halo = ctx.createRadialGradient(lx, ly, 4, lx, ly, 52);
      halo.addColorStop(0, 'rgba(255, 224, 128, 0.36)');
      halo.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, 52, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Exterior Warwick Castle stone facades covering undiscovered rooms/floors!
  if (!state.onForecourt || state.showFullCutaway) {
    drawRoomFacades(ctx, state.roomFacadeAlpha, state.time);
  }

  // Celebratory 1572 fireworks over the castle sky
  drawFireworks(ctx, state.fireworks);

  // Interaction prompt bubble above closest NPC or hotspot
  if (state.nearbyTarget && !state.showFullCutaway) {
    drawPromptBubble(
      ctx,
      state.nearbyTarget.x,
      state.nearbyTarget.y,
      state.nearbyTarget.label,
      state.time
    );
  }

  // Full cutaway overview room labels (only for discovered rooms; '?' for hidden ones)
  if (state.showFullCutaway) {
    drawCutawayLabels(ctx, state.flags, state.roomFacadeAlpha);
    if (state.flags.hasSpyglass) {
      drawSpyglassMarkers(ctx, state.collectedHistoryIds, state.collectedGroatIds, state.time);
    }
  }

  ctx.restore();
}

function drawAmbientBirds(ctx: CanvasRenderingContext2D, time: number, isDaylight: boolean): void {
  // Graceful flocks of swallows & woodland birds soaring across the Warwickshire sky!
  const span = WORLD_WIDTH - WORLD_MIN_X + 200;
  const col = isDaylight ? '#2a2230' : '#8b82a8';
  for (let i = 0; i < 16; i++) {
    const speed = 18 + (i % 4) * 7;
    const dir = i % 3 === 0 ? -1 : 1;
    const rawX = (i * 340 + time * speed * dir) % span;
    const bx = WORLD_MIN_X - 100 + (rawX < 0 ? rawX + span : rawX);
    const by = 42 + (i % 5) * 24 + Math.sin(time * 2.2 + i * 1.3) * 8;
    const flap = Math.sin(time * 10 + i * 2.1) > 0;
    px(ctx, bx, by, 2, 1.5, col);
    if (flap) {
      px(ctx, bx - 3, by - 2, 3, 1.5, col);
      px(ctx, bx + 2, by - 2, 3, 1.5, col);
    } else {
      px(ctx, bx - 3, by + 1, 3, 1.5, col);
      px(ctx, bx + 2, by + 1, 3, 1.5, col);
    }
  }
}

function drawAnimatedSky(ctx: CanvasRenderingContext2D, time: number, isMorning: boolean): void {
  if (isMorning) {
    // Radiant golden morning sun & halo
    const sunGrad = ctx.createRadialGradient(1320, 92, 8, 1320, 92, 90);
    sunGrad.addColorStop(0, 'rgba(255, 248, 196, 0.72)');
    sunGrad.addColorStop(0.5, 'rgba(255, 224, 130, 0.28)');
    sunGrad.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(1220, 0, 200, 190);

    px(ctx, 1304, 76, 32, 32, '#fff4b8');
    px(ctx, 1308, 72, 24, 40, '#fff4b8');
    px(ctx, 1300, 80, 40, 24, '#fff4b8');

    // Bright fluffy white morning clouds drifting across the entire sky
    const totalSkyW = WORLD_WIDTH - WORLD_MIN_X + 140;
    for (let i = 0; i < 10; i++) {
      const cx = WORLD_MIN_X + ((i * 250 + time * (5 + (i % 3) * 1.4)) % totalSkyW) - 70;
      const cy = 26 + (i % 3) * 28;
      px(ctx, cx, cy, 56, 8, 'rgba(255, 252, 242, 0.82)');
      px(ctx, cx + 10, cy - 5, 36, 6, 'rgba(255, 255, 255, 0.9)');
    }
  } else {
    // Subtle moon halo
    const moonGrad = ctx.createRadialGradient(34, 48, 4, 34, 48, 38);
    moonGrad.addColorStop(0, 'rgba(255, 240, 190, 0.25)');
    moonGrad.addColorStop(1, 'rgba(255, 240, 190, 0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(0, 10, 80, 80);

    // Crescent Tudor Moon (2x crisp)
    ctx.save();
    ctx.scale(0.5, 0.5);
    px(ctx, 52, 82, 26, 26, '#fae8ad');
    px(ctx, 56, 78, 18, 34, '#fae8ad');
    px(ctx, 64, 78, 20, 24, '#161028');
    px(ctx, 68, 84, 18, 20, '#161028');
    ctx.restore();

    // Twinkling stars
    const stars = [
      [18, 20], [64, 34], [116, 18], [174, 32], [238, 14], [306, 38], [374, 18],
      [452, 20], [528, 14], [612, 30], [696, 18], [776, 34], [818, 62], [44, 78],
      [146, 54], [280, 52], [352, 46], [798, 22], [940, 24], [1060, 18], [1220, 32],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const pulse = Math.sin(time * 2.8 + i * 1.9);
      const col = pulse > 0.35 ? '#fff6d6' : pulse > -0.2 ? '#b8b0d4' : '#6c658a';
      px(ctx, sx, sy, 1.5, 1.5, col);
      if (pulse > 0.7 && i % 3 === 0) {
        px(ctx, sx - 1, sy, 3.5, 0.5, '#fff6d6');
        px(ctx, sx + 0.5, sy - 1, 0.5, 3.5, '#fff6d6');
      }
    }

    // Slowly drifting twilight pixel clouds
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 270 + time * (3 + i * 0.6)) % (WORLD_WIDTH + 120)) - 60;
      const cy = 28 + (i % 2) * 26;
      px(ctx, cx, cy, 46, 5, 'rgba(65, 48, 86, 0.45)');
      px(ctx, cx + 8, cy - 3, 28, 4, 'rgba(78, 56, 98, 0.45)');
    }
  }

  // Rising pixel smoke from Great Hall chimney (x = 474, y = 20)
  for (let i = 0; i < 6; i++) {
    const t = (time * 0.45 + i / 6) % 1;
    const sx = 474 + Math.sin(t * 5 + i) * 6 + t * 14;
    const sy = 20 - t * 24;
    const sz = 4 + t * 5;
    ctx.fillStyle = isMorning
      ? `rgba(240, 236, 232, ${(1 - t) * 0.42})`
      : `rgba(175, 165, 185, ${(1 - t) * 0.35})`;
    ctx.fillRect(Math.round(sx), Math.round(sy), Math.round(sz), Math.round(sz * 0.7));
  }
}

function drawStaticExterior(ctx: CanvasRenderingContext2D): void {
  // Distant Warwickshire rolling hills across the entire extended world
  for (let hx = WORLD_MIN_X; hx < WORLD_WIDTH; hx += 4) {
    const h1 = Math.sin(hx * 0.012) * 14 + Math.cos(hx * 0.025) * 6;
    px(ctx, hx, 386 + h1, 5, 114, '#1b1d2a');
    const h2 = Math.sin(hx * 0.018 + 1.5) * 10;
    px(ctx, hx, 404 + h2, 5, 96, '#1e2629');
  }

  // Distant Warwick trees on Hill Fort, West Gardens, East Bailey, Avon Island & Warwickshire Fields flanks
  const treeXs = [-756, -734, -412, -348, -320, -296, 14, 30, 46, 1116, 1134, 1152, 1166, 1834, 1862, 2092, 3616, 3768, 3902, 4028];
  for (const tx of treeXs) {
    px(ctx, tx + 3, 424, 3, 18, '#2b1f1c');
    px(ctx, tx - 3, 412, 15, 14, '#1c3326');
    px(ctx, tx - 1, 406, 11, 8, '#264532');
  }

  // Deep bedrock & subterranean earth cross-section under Castle, Dungeon & Kingmaker's Vault (x=56..766)
  px(ctx, WORLD_MIN_X, 452, WORLD_WIDTH - WORLD_MIN_X, 158, '#1a1621');
  drawAshlarBlockArea(ctx, 56, 452, 710, 128, '#2c2733', '#383242', '#211d26', '#15121a', 18, 9);

  // River Avon base water on East (past Vault bedrock at x=766) & far West bends
  px(ctx, WORLD_MIN_X, 454, 56 - WORLD_MIN_X, 156, '#162638');
  px(ctx, WORLD_MIN_X, 454, 56 - WORLD_MIN_X, 4, '#213952');
  px(ctx, 766, 454, WORLD_WIDTH - 766, 156, '#162638');
  px(ctx, 766, 454, WORLD_WIDTH - 766, 4, '#213952');

  // Open shimmering River Avon water channel between Avon Mill Wharf (1740) and Willow Island (1800)!
  px(ctx, 1740, 436, 62, 24, '#162638');
  px(ctx, 1740, 438, 62, 4, '#2c5478');

  // Castle, West Gardens, Hill Fort, Farm, Forest of Arden & Guy's Cliffe grassy embankment
  px(ctx, -2050, 440, 3794, 12, '#2b4a2e');
  px(ctx, -2046, 439, 3786, 3, '#477a48');
  px(ctx, -2048, 448, 2104, 8, '#3f3a47');
  px(ctx, 424, 448, 1318, 8, '#3f3a47');
  for (let rx = 426; rx < 1740; rx += 12) {
    px(ctx, rx, 449, 10, 3, '#524b5c');
    px(ctx, rx + 5, 453, 10, 2, '#322e3a');
  }

  // Avon Willow Island grassy bank & mossy stone shore
  px(ctx, 1800, 440, 320, 12, '#2b4a2e');
  px(ctx, 1802, 439, 316, 3, '#477a48');
  px(ctx, 1800, 448, 320, 8, '#3f3a47');
  for (let rx = 1804; rx < 2114; rx += 12) {
    px(ctx, rx, 449, 10, 3, '#524b5c');
  }
}

function drawAnimatedRiver(ctx: CanvasRenderingContext2D, time: number, isMorning: boolean): void {
  if (isMorning) {
    // Bright sunlit turquoise tint over the River Avon (kept clear of Dungeon & Kingmaker's Vault!)
    px(ctx, WORLD_MIN_X, 454, 56 - WORLD_MIN_X, 156, 'rgba(42, 130, 178, 0.48)');
    px(ctx, 766, 454, WORLD_WIDTH - 766, 156, 'rgba(42, 130, 178, 0.48)');
    px(ctx, 1740, 436, 62, 24, 'rgba(42, 130, 178, 0.56)');
  }
  for (let i = 0; i < 46; i++) {
    const rx = WORLD_MIN_X + 12 + ((i * 54 + Math.floor(time * (8 + (i % 3) * 2))) % (WORLD_WIDTH - WORLD_MIN_X - 24));
    if (rx > 54 && rx < 766) continue; // Under Caesar's Tower & Kingmaker's Vault bedrock
    const ry = 464 + (i % 6) * 14;
    const w = 10 + (i % 3) * 6;
    const col = isMorning
      ? i % 3 === 0 ? '#c4f0ff' : '#5cb6db'
      : i % 4 === 0 ? '#4d7599' : '#2a4866';
    px(ctx, rx, ry, w, 1.5, col);
  }
}

function drawRiverBoat(
  ctx: CanvasRenderingContext2D,
  boatX: number,
  time: number,
  sailing: boolean
): void {
  const bob = Math.round(Math.sin(time * (sailing ? 7 : 3)) * 1.5);
  const bx = Math.round(boatX);
  const by = 432 + bob;

  // Water ripples under keel
  px(ctx, bx - 4, 449, 60, 2, 'rgba(196, 240, 255, 0.55)');
  if (sailing) {
    px(ctx, bx - 12, 447, 14, 2, 'rgba(255, 255, 255, 0.72)');
  }
  // Curved oak Tudor ferry boat hull
  px(ctx, bx, by + 4, 52, 12, '#1a1118');
  px(ctx, bx + 1, by + 5, 50, 10, '#6e4226');
  px(ctx, bx + 4, by + 13, 44, 3, '#4a2b17');
  px(ctx, bx + 2, by + 5, 48, 2, '#9c633b'); // gunwale highlight
  // Wooden rowing bench & coiled rope
  px(ctx, bx + 18, by + 7, 16, 3, '#8a5632');
  // Small wooden mast & crimson Tudor pennant
  px(ctx, bx + 25, by - 14, 2, 20, '#5e3a22');
  const flap = Math.round(Math.sin(time * 8) * 1.5);
  px(ctx, bx + 27, by - 14, 12, 5, '#a82834');
  px(ctx, bx + 36, by - 13 + flap, 5, 3, '#f5c851');
}

function drawAshlarBlockArea(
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

function drawStaticCastleShell(ctx: CanvasRenderingContext2D): void {
  // Left & right exterior fortress turrets (Guy's Tower with West Postern Arch & Barbican Tower)
  drawAshlarBlockArea(ctx, 64, 76, 16, 318, '#484252', '#575063', '#3a3542', '#26222c', 8, 6);
  drawAshlarBlockArea(ctx, 64, 440, 16, 132, '#484252', '#575063', '#3a3542', '#26222c', 8, 6);
  drawAshlarBlockArea(ctx, 1100, 76, 16, 376, '#484252', '#575063', '#3a3542', '#26222c', 8, 6);

  // Turret crowns & machicolations
  px(ctx, 60, 68, 24, 9, '#595266');
  px(ctx, 60, 68, 24, 2, '#787087');
  px(ctx, 1096, 68, 24, 9, '#595266');
  px(ctx, 1096, 68, 24, 2, '#787087');

  // Detailed Battlement Crenellations along Guy's Tower (left) AND Barbican Ramparts (right)!
  for (let cx = 60; cx <= 398; cx += 22) {
    drawAshlarBlockArea(ctx, cx, 77, 13, 15, '#5b5466', '#6e667a', '#494352', '#2a2530', 6, 5);
    px(ctx, cx - 1, 76, 15, 2, '#827991');
  }
  for (let cx = 762; cx <= 1094; cx += 22) {
    drawAshlarBlockArea(ctx, cx, 77, 13, 15, '#5b5466', '#6e667a', '#494352', '#2a2530', 6, 5);
    px(ctx, cx - 1, 76, 15, 2, '#827991');
  }

  // Pitched Tudor slate roof over Queen's Solar with individual shingles
  for (let row = 0; row < 7; row++) {
    const ry = 82 - row * 6;
    const rx = 404 + row * 7;
    const rw = 362 - row * 14;
    px(ctx, rx, ry, rw, 6, row % 2 === 0 ? '#572831' : '#69313b');
    for (let sx = rx; sx < rx + rw - 6; sx += 8) {
      px(ctx, sx, ry, 7, 5, (sx + row) % 16 === 0 ? '#783a44' : '#4a2129');
      px(ctx, sx, ry + 5, 7, 1, '#2b1218');
    }
  }
  px(ctx, 446, 44, 278, 2, '#c99742');

  // Brick Tudor chimney rising from Great Hall hearth
  drawAshlarBlockArea(ctx, 466, 22, 20, 38, '#7a493e', '#8f584b', '#633930', '#381e19', 7, 4);
  px(ctx, 462, 19, 28, 4, '#945d4f');
  px(ctx, 464, 17, 24, 2, '#b07464');

  // Outer cutaway cross-section border frame
  ctx.strokeStyle = '#857b91';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(CASTLE_LEFT, CASTLE_TOP, CASTLE_RIGHT - CASTLE_LEFT, CASTLE_BOTTOM - CASTLE_TOP);
}

function drawStaticRoomWalls(ctx: CanvasRenderingContext2D, room: RoomDef): void {
  const { x, y, w, h } = room.bounds;

  if (room.id === 'battlements' || room.id === 'ramparts') {
    // Low stone rear parapet wall (open to twilight sky above!)
    drawAshlarBlockArea(ctx, x, y + 62, w, h - 62, '#3d374a', '#4b4459', '#312c3b', '#221e29', 14, 7);
    px(ctx, x, y + 60, w, 3, '#6e667d');
    if (room.id === 'battlements') {
      // Timber belfry frame supporting the brass Watch Bell
      px(ctx, 258, 110, 5, 90, '#593822');
      px(ctx, 259, 110, 2, 90, '#784d30');
      px(ctx, 360, 110, 5, 90, '#593822');
      px(ctx, 361, 110, 2, 90, '#784d30');
      px(ctx, 252, 106, 118, 7, '#6b4429');
      px(ctx, 252, 106, 118, 2, '#8f5e3b');
    } else {
      // Watchtower timber beacon frame on Barbican Ramparts
      px(ctx, 892, 148, 5, 52, '#593822');
      px(ctx, 982, 148, 5, 52, '#593822');
    }
  } else if (room.id === 'courtyard') {
    // Open-air moonlit Peacock Garden Courtyard with cloister arches!
    px(ctx, x, y, w, h, '#192136');
    // Distant garden wall & moonlit hedge silhouettes
    px(ctx, x, y + 54, w, h - 54, '#24362c');
    drawAshlarBlockArea(ctx, x, y + 72, w, h - 72, '#3c3a47', '#4d4a5c', '#2e2c38', '#1d1b24', 16, 8);
    // Cloister garden arches along top
    for (let ax = x + 16; ax < x + w - 40; ax += 62) {
      px(ctx, ax, y + 10, 6, 98, '#4f4b5e');
      px(ctx, ax + 6, y + 8, 42, 6, '#5c586e');
    }
  } else if (
    room.id === 'bailey' ||
    room.id === 'mill' ||
    room.id === 'west_grounds' ||
    room.id === 'hill_fort' ||
    room.id === 'farm' ||
    room.id === 'woods' ||
    room.id === 'kenilworth_fields' ||
    room.id === 'island' ||
    room.id === 'market' ||
    room.id === 'guys_cliffe' ||
    room.id === 'leycester_hospital' ||
    room.id === 'st_marys' ||
    room.id === 'kenilworth'
  ) {
    // Open-air sunlit outdoor areas (sky shines straight through — no giant stone wall!)
    if (room.id === 'bailey') {
      // Ethelfleda's Mound (1068 grassy Norman Motte hill!)
      for (let mx = 0; mx < 116; mx += 4) {
        const mh = Math.sin((mx / 116) * Math.PI) * 74;
        px(ctx, 1296 + mx, 440 - mh, 5, mh, '#2d5431');
        px(ctx, 1296 + mx, 440 - mh, 5, 4, '#477d46');
      }
      // Low stone bailey fence
      drawAshlarBlockArea(ctx, x, 426, w, 14, '#595366', '#6e677d', '#433e4d', '#2b2733', 12, 6);
    } else if (room.id === 'mill') {
      // Timber wharf pilings along the Avon Mill
      px(ctx, x, 432, w, 8, '#6e472b');
      px(ctx, x, 432, w, 2, '#9c6840');
      for (let wx = x + 14; wx < x + w - 10; wx += 36) {
        px(ctx, wx, 438, 6, 20, '#4a2e1b');
      }
    } else if (room.id === 'west_grounds') {
      // Low Tudor garden wall & blooming rose hedges
      drawAshlarBlockArea(ctx, x, 426, w, 14, '#595366', '#6e677d', '#433e4d', '#2b2733', 12, 6);
      for (let hx = x + 18; hx < x + w - 30; hx += 48) {
        px(ctx, hx, 418, 28, 10, '#2a5934');
        px(ctx, hx + 4, 420, 3, 3, '#d93848'); // Tudor red roses
        px(ctx, hx + 16, 422, 3, 3, '#f598a8');
      }
    } else if (room.id === 'hill_fort') {
      // Sweeping grassy Saxon-Norman Hill Fort Earthwork Mound rising up to summit plateau at y=312!
      for (let hx = -760; hx < -370; hx += 4) {
        let mh = 128; // Summit plateau (-760..-592)
        if (hx > -592) {
          const t = (hx - -592) / 222;
          mh = Math.max(0, Math.round((1 - t * t) * 128));
        }
        if (mh > 2) {
          px(ctx, hx, 440 - mh, 5, mh, '#2a522e');
          px(ctx, hx, 440 - mh, 5, 5, '#467d44');
          if (mh > 46) {
            px(ctx, hx, 440 - mh + 18, 5, 3, '#234527'); // earthwork rampart shadow
          }
        }
      }
    } else if (room.id === 'farm') {
      // Split-rail wooden Tudor farm paddock fence
      px(ctx, x + 8, 422, w - 16, 3, '#7a4e2e');
      px(ctx, x + 8, 431, w - 16, 3, '#633e24');
      for (let fx = x + 12; fx < x + w - 8; fx += 34) {
        px(ctx, fx, 416, 4, 24, '#54331d');
      }
    } else if (room.id === 'woods') {
      // Deep Forest of Arden undergrowth, woodland ferns & bluebells
      for (let fx = x + 14; fx < x + w - 14; fx += 28) {
        px(ctx, fx, 428, 14, 12, '#1f4726');
        px(ctx, fx + 3, 425, 8, 6, '#2e6637');
        if (fx % 56 === 0) {
          px(ctx, fx + 5, 434, 3, 3, '#6ba6e8'); // woodland bluebells
        }
      }
    } else if (room.id === 'kenilworth_fields') {
      // Sunlit Warwickshire dry-stone hedgerows, wildflowers & country lane verge
      drawAshlarBlockArea(ctx, x + 6, 428, w - 12, 12, '#69625c', '#7d756e', '#524c47', '#332f2c', 12, 6);
      for (let hx = x + 18; hx < x + w - 24; hx += 44) {
        px(ctx, hx, 418, 26, 12, '#2d6134');
        px(ctx, hx + 4, 414, 18, 6, '#3d7d44');
        px(ctx, hx + 8, 422, 3, 3, '#f5d965'); // buttercups
        px(ctx, hx + 18, 424, 3, 3, '#f7f2e8'); // hawthorn blossom
      }
    } else if (room.id === 'market' || room.id === 'leycester_hospital' || room.id === 'st_marys') {
      // Low Tudor cobblestone town curbing along the street — open sky above!
      drawAshlarBlockArea(ctx, x + 4, 430, w - 8, 10, '#625b69', '#756e7d', '#4b4552', '#2e2a33', 10, 5);
    } else if (room.id === 'guys_cliffe' || room.id === 'kenilworth') {
      // Low natural grass/moss riverbank verge — open sky above!
      for (let rx = x + 12; rx < x + w - 16; rx += 28) {
        px(ctx, rx, 431, 10, 9, '#2c5933');
        px(ctx, rx + 3, 428, 5, 4, '#3f7846');
      }
    } else {
      // Avon Willow Island mossy river boulders & tall riverbank reeds
      for (let rx = x + 12; rx < x + w - 16; rx += 22) {
        px(ctx, rx, 428, 2, 12, '#3d7042');
        px(ctx, rx + 5, 431, 2, 9, '#4c8550');
      }
    }
  } else if (room.id === 'solar') {
    // Rich crimson Tudor damask wallpaper + dark oak wainscoting!
    px(ctx, x, y, w, h, '#471e2b');
    for (let dy = y + 8; dy < y + h - 26; dy += 12) {
      for (let dx = x + 6; dx < x + w - 8; dx += 12) {
        px(ctx, dx + 4, dy + 2, 3, 6, '#5c2637');
        px(ctx, dx + 2, dy + 4, 7, 2, '#5c2637');
      }
    }
    // Lower carved oak wainscot paneling
    px(ctx, x, y + h - 28, w, 28, '#4a2e1d');
    px(ctx, x, y + h - 29, w, 2, '#c79544'); // gold chair rail
    for (let wx = x + 6; wx < x + w - 10; wx += 18) {
      px(ctx, wx, y + h - 24, 14, 20, '#3a2315');
      px(ctx, wx + 2, y + h - 22, 10, 16, '#593824');
    }
  } else if (room.id === 'great_hall') {
    // Warm Tudor stone + oak wainscoting + vaulted ceiling beams
    drawAshlarBlockArea(ctx, x, y, w, h - 24, '#4d362d', '#5c4136', '#3f2c24', '#2b1d18', 16, 8);
    px(ctx, x, y + h - 26, w, 26, '#472d1e');
    px(ctx, x, y + h - 27, w, 2, '#8f5d38');
    for (let wx = x + 8; wx < x + w - 12; wx += 20) {
      px(ctx, wx, y + h - 22, 16, 18, '#382216');
      px(ctx, wx + 2, y + h - 20, 12, 14, '#543624');
    }
  } else if (room.id === 'kitchens') {
    // Warm Tudor kitchen plaster & brickwork
    drawAshlarBlockArea(ctx, x, y, w, h, '#4a3228', '#593d31', '#3b271f', '#291b16', 14, 7);
    // Wooden spice & copper pot shelf molding
    px(ctx, x, y + 6, w, 3, '#633f26');
  } else {
    // Norman/Medieval ashlar stone walls (Armoury, Undercroft, Priest-Hole)
    drawAshlarBlockArea(
      ctx,
      x,
      y,
      w,
      h,
      room.wallColor,
      room.wallAccent,
      '#24222c',
      '#1a1721',
      15,
      8
    );
  }

  // Timber ceiling joists (classic cutaway dollhouse cross-section!)
  if (
    room.id !== 'battlements' &&
    room.id !== 'ramparts' &&
    room.id !== 'courtyard' &&
    room.id !== 'bailey' &&
    room.id !== 'mill' &&
    room.id !== 'west_grounds' &&
    room.id !== 'hill_fort' &&
    room.id !== 'farm' &&
    room.id !== 'woods' &&
    room.id !== 'kenilworth_fields' &&
    room.id !== 'island' &&
    room.id !== 'market' &&
    room.id !== 'guys_cliffe' &&
    room.id !== 'leycester_hospital' &&
    room.id !== 'st_marys' &&
    room.id !== 'kenilworth'
  ) {
    px(ctx, x, y, w, 4.5, '#291a14');
    px(ctx, x, y + 4.5, w, 1, '#543624');
    for (let jx = x + 10; jx < x + w - 8; jx += 24) {
      px(ctx, jx, y, 4, 8, '#3b251c');
      px(ctx, jx + 1, y, 1.5, 7, '#59392a');
    }
  }

  // Draw static high-res room furniture & decor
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
        // Castle Forge stone furnace & iron anvil
        drawAshlarBlockArea(ctx, d.x, d.y, 32, 40, '#4f4959', '#625b6e', '#3a3542', '#231f29', 8, 5);
        px(ctx, d.x + 6, d.y + 18, 20, 14, '#1c1218');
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
        // Earl Robert Dudley's iconic Red-Sandstone Kenilworth Gatehouse (built 1570–1572)!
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
        // Lower 12th-century dressed sandstone West Gate piers & vaulted arch (Pip walks right through!)
        px(ctx, gx, gy + 128, gw, gh - 128, '#8a7a65');
        px(ctx, gx + 4, gy + 128, gw - 8, 6, '#a3927a'); // stringcourse ledge
        px(ctx, gx + 18, gy + 150, gw - 36, gh - 150, '#292226'); // deep arched gateway tunnel
        px(ctx, gx + 24, gy + 144, gw - 48, 12, '#292226');
        // Stone voussoirs framing the West Gate arch
        px(ctx, gx + 14, gy + 146, 5, gh - 146, '#6e604f');
        px(ctx, gx + gw - 19, gy + 146, 5, gh - 146, '#6e604f');
        px(ctx, gx + 18, gy + 140, gw - 36, 5, '#a8977e');
        // Upper Chantry Chapel of St James (perched right on top of the West Gate!)
        px(ctx, gx + 4, gy + 38, gw - 8, 90, '#968670');
        px(ctx, gx + 4, gy + 38, 10, 90, '#7d6e5b'); // west sandstone buttress
        px(ctx, gx + gw - 14, gy + 38, 10, 90, '#7d6e5b'); // east sandstone buttress
        // Crenellated chapel parapet battlements
        for (let bx = gx + 4; bx < gx + gw - 4; bx += 14) {
          px(ctx, bx, gy + 30, 9, 8, '#aba08b');
        }
        // Tall Gothic stained-glass lancet chapel window!
        px(ctx, gx + 31, gy + 54, 32, 54, '#241c29');
        px(ctx, gx + 34, gy + 57, 26, 48, '#36558f');
        px(ctx, gx + 40, gy + 64, 14, 24, '#f2c85b'); // glowing golden rose pane
        px(ctx, gx + 46, gy + 57, 2, 48, '#1c1521'); // stone mullion
        px(ctx, gx + 34, gy + 80, 26, 2, '#1c1521');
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
        // Ground-floor sandstone plinth & timber arcade
        px(ctx, hx, hy + 126, hw, hh - 126, '#dfd3bc');
        px(ctx, hx, hy + hh - 16, hw, 16, '#877a68'); // sandstone base plinth
        // First overhanging jettied upper story (extends outward with dark oak corbels!)
        px(ctx, hx - 4, hy + 68, hw + 8, 60, '#f2ead9');
        px(ctx, hx - 4, hy + 124, hw + 8, 5, '#332218'); // heavy oak jetty beam
        for (let cx = hx + 6; cx < hx + hw; cx += 24) {
          px(ctx, cx, hy + 129, 5, 7, '#332218'); // carved oak jetty corbels
        }
        // Authentic dense vertical Tudor close-studding & dark-oak timber framing!
        for (let tx = hx; tx <= hx + hw; tx += 18) {
          px(ctx, tx, hy + 68, 4, 58, '#2b1c14');
          px(ctx, tx + 2, hy + 129, 4, 42, '#332218');
        }
        px(ctx, hx - 4, hy + 68, hw + 8, 5, '#2b1c14');
        px(ctx, hx - 4, hy + 96, hw + 8, 4, '#2b1c14');
        // Diagonal herringbone oak braces
        for (let bx = hx + 20; bx < hx + hw - 24; bx += 54) {
          px(ctx, bx, hy + 74, 4, 18, '#3b261b');
          px(ctx, bx + 6, hy + 78, 4, 14, '#3b261b');
        }
        // Glowing diamond-leaded Tudor bay windows!
        for (const wx of [hx + 34, hx + 104, hx + 196, hx + 266]) {
          px(ctx, wx, hy + 76, 26, 20, '#241a18');
          px(ctx, wx + 2, hy + 78, 22, 16, '#f5d27a');
          px(ctx, wx + 12, hy + 78, 2, 16, '#2b1c14');
          px(ctx, wx + 2, hy + 85, 22, 2, '#2b1c14');
        }
        // Three steep gabled terracotta Tudor roofs & carved bargeboards!
        const gables = [
          { gx: hx + 2, gw: 102 },
          { gx: hx + 112, gw: 108 },
          { gx: hx + 226, gw: 102 },
        ];
        for (const g of gables) {
          for (let r = 0; r < 14; r++) {
            const inset = r * 3.5;
            px(ctx, g.gx + inset, hy + 64 - r * 4.5, g.gw - inset * 2, 5, r % 2 === 0 ? '#7a332a' : '#8f3e34');
          }
          // Cream half-timbered gable triangle inside roof
          px(ctx, g.gx + 22, hy + 38, g.gw - 44, 30, '#f2ead9');
          px(ctx, g.gx + g.gw / 2 - 2, hy + 24, 4, 44, '#2b1c14');
          px(ctx, g.gx + 22, hy + 52, g.gw - 44, 3, '#2b1c14');
        }
        // Tall twisted red-brick Tudor chimneys!
        px(ctx, hx + 96, hy - 8, 12, 42, '#8c3b30');
        px(ctx, hx + 94, hy - 10, 16, 4, '#a64b3e');
        px(ctx, hx + 216, hy - 6, 12, 40, '#8c3b30');
        px(ctx, hx + 214, hy - 8, 16, 4, '#a64b3e');
        // Gilded Bear & Ragged Staff Heraldic Plaque on central gable!
        px(ctx, hx + 152, hy + 42, 28, 18, '#2b4d82');
        px(ctx, hx + 156, hy + 45, 20, 12, '#f2c85b');
        // Arched Carved Oak Entrance Archway into the famous Courtyard (x=2864, y=396)
        px(ctx, 2858, 386, 48, 54, '#332218');
        px(ctx, 2864, 394, 36, 46, '#1c1416');
        px(ctx, 2870, 390, 24, 4, '#f2c85b');
        break;
      }
      case 'st_marys_church': {
        // Collegiate Church of St Mary, Warwick (Founded 1123 · Beauchamp Chapel 1464)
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
          px(ctx, wx, sy + 174, 22, 48, '#241c29');
          px(ctx, wx + 3, sy + 177, 16, 42, '#3b5c9c'); // stained-glass nave lancets
          px(ctx, wx + 7, sy + 184, 8, 14, '#f2c85b');
          px(ctx, wx + 10, sy + 177, 2, 42, '#1c1521');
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
        // Radiant Great East Stained-Glass Window of the Beauchamp Chapel!
        px(ctx, sx + 300, sy + 198, 56, 72, '#241c29');
        px(ctx, sx + 304, sy + 202, 48, 64, '#2b4d82');
        px(ctx, sx + 314, sy + 210, 28, 24, '#a82234');
        px(ctx, sx + 322, sy + 216, 12, 12, '#f5c851');
        px(ctx, sx + 327, sy + 202, 2, 64, '#1c1521');
        px(ctx, sx + 304, sy + 234, 48, 2, '#1c1521');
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
        // Striped crimson & gold Tudor Jousting Pavilion Tent!
        const pw = d.w ?? 86;
        const ph = d.h ?? 72;
        px(ctx, d.x + 4, d.y + 22, pw - 8, ph - 22, '#f2e6cf');
        for (let sx = d.x + 4; sx < d.x + pw - 8; sx += 16) {
          px(ctx, sx, d.y + 22, 8, ph - 22, '#a82834');
        }
        // Conical striped roof
        for (let r = 0; r < 11; r++) {
          const rw = pw - r * 7;
          px(ctx, d.x + (pw - rw) / 2, d.y + 20 - r * 2, rw, 2.5, r % 2 === 0 ? '#a82834' : '#f5c851');
        }
        // Pennant flag at peak
        px(ctx, d.x + pw / 2 - 1, d.y - 12, 2, 14, '#c89b46');
        px(ctx, d.x + pw / 2 + 1, d.y - 12, 12, 5, '#f5c851');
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

function drawStaticPlatforms(ctx: CanvasRenderingContext2D): void {
  for (const p of PLATFORMS) {
    if (p.solidFlag) continue; // Dynamic doors rendered live

    if (p.style === 'stone') {
      drawAshlarBlockArea(ctx, p.x, p.y, p.w, p.h, '#524b5e', '#655d73', '#3e3847', '#26212e', 14, 6);
      px(ctx, p.x, p.y, p.w, 1.5, '#867d96');
      px(ctx, p.x, p.y + p.h - 1.5, p.w, 1.5, '#26212e');
    } else if (p.style === 'wood' || p.style === 'rafter' || p.style === 'battlement') {
      px(ctx, p.x, p.y, p.w, p.h, '#6e4426');
      px(ctx, p.x, p.y, p.w, 2, '#a36c41');
      px(ctx, p.x, p.y + p.h - 1, p.w, 1, '#3b2313');
      // Subtle oak plank joints
      for (let bx = p.x + 12; bx < p.x + p.w - 4; bx += 16) {
        px(ctx, bx, p.y + 1, 1, p.h - 2, '#4a2d18');
      }
    } else if (p.style === 'table' || p.style === 'crate') {
      px(ctx, p.x, p.y, p.w, 2.5, '#a87043');
    }
  }
}

/**
 * Draws authentic medieval stone & grand Tudor oak staircases!
 */
function drawStaircases(ctx: CanvasRenderingContext2D): void {
  for (const s of STAIRCASES) {
    const dx = s.topX - s.bottomX;
    const dy = s.topY - s.bottomY;
    const dir = Math.sign(dx); // +1 = up-right (oak), -1 = up-left (stone)

    // Back shadow / structural stringer support under steps
    ctx.strokeStyle = s.style === 'oak' ? '#3d2415' : '#2a2633';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(s.bottomX, s.bottomY + 2);
    ctx.lineTo(s.topX, s.topY + 4);
    ctx.stroke();

    // Individual shaded stair treads & risers
    for (let i = 0; i <= s.steps; i++) {
      const t = i / s.steps;
      const sx = s.bottomX + dx * t;
      const sy = s.bottomY + dy * t;
      const stepW = 13;
      const stepH = 8.5;

      if (s.style === 'stone') {
        // Norman cut-stone castle steps
        px(ctx, sx - stepW / 2, sy, stepW, stepH, '#4f4959');
        px(ctx, sx - stepW / 2, sy, stepW, 2.5, '#867f94'); // lit stone tread
        px(ctx, sx - stepW / 2, sy + 2.5, stepW, 1.5, '#645d70');
        px(ctx, sx - stepW / 2, sy + stepH - 1.5, stepW, 1.5, '#2b2633');
      } else {
        // Grand Tudor carved oak steps with crimson stair runner!
        px(ctx, sx - stepW / 2, sy, stepW, stepH, '#694024');
        px(ctx, sx - stepW / 2, sy, stepW, 2.5, '#a86e42'); // polished oak tread
        px(ctx, sx - 3.5, sy, 7, 3, '#9e2632'); // royal crimson carpet runner
        px(ctx, sx - 3.5, sy, 1, 3, '#f5c851'); // gold trim
        px(ctx, sx + 2.5, sy, 1, 3, '#f5c851');
        px(ctx, sx - stepW / 2, sy + stepH - 1.5, stepW, 1.5, '#3b2213');
      }

      // Turned wooden balusters / wrought-iron handrail posts every 2 steps
      if (i % 2 === 0 && i < s.steps) {
        const postX = sx + dir * 2;
        if (s.style === 'oak') {
          px(ctx, postX, sy - 16, 2, 16, '#875431');
          px(ctx, postX + 0.5, sy - 15, 1, 14, '#b87a4b');
        } else {
          px(ctx, postX, sy - 15, 1.5, 15, '#3b3e4a');
        }
      }
    }

    // Sloped handrail along the staircase
    ctx.strokeStyle = s.style === 'oak' ? '#b87a4b' : '#6c7285';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(s.bottomX + dir * 2, s.bottomY - 15);
    ctx.lineTo(s.topX + dir * 2, s.topY - 15);
    ctx.stroke();

    // Carved Newel Posts with golden finials at top & bottom of oak staircases
    if (s.style === 'oak') {
      drawNewelPost(ctx, s.bottomX + dir * 2, s.bottomY);
      drawNewelPost(ctx, s.topX + dir * 2, s.topY);
    }
  }
}

function drawNewelPost(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x - 2, y - 19, 4, 19, '#5e3920');
  px(ctx, x - 1, y - 18, 2, 17, '#8f5a36');
  px(ctx, x - 2.5, y - 22, 5, 3, '#d9a43b');
  px(ctx, x - 1.5, y - 24, 3, 2, '#fae084');
}

function drawAnimatedRoomDecor(
  ctx: CanvasRenderingContext2D,
  room: RoomDef,
  time: number,
  flags: GameFlags
): void {
  for (const d of room.decor) {
    if (d.kind === 'hearth') {
      const flick = Math.sin(time * 13) * 1.8;
      px(ctx, d.x + 12, d.y + 39, 30, 12, '#c94322');
      px(ctx, d.x + 16, d.y + 32 + flick, 22, 17, '#f58c2c');
      px(ctx, d.x + 21, d.y + 36 - flick * 0.5, 12, 11, '#fff3a1');
      // Rising fireplace embers
      const eY = ((time * 22) % 18);
      px(ctx, d.x + 24 + Math.sin(time * 7) * 4, d.y + 34 - eY, 1.5, 1.5, '#ffe082');
    } else if (d.kind === 'spit') {
      const sw = d.w ?? 56;
      px(ctx, d.x, d.y + 24, sw, 12, '#3a221d');
      const fl = Math.sin(time * 11) * 1.5;
      px(ctx, d.x + 7, d.y + 22 + fl, sw - 14, 10, '#e86826');
      px(ctx, d.x + 14, d.y + 24, sw - 28, 6, '#ffd25a');
      px(ctx, d.x + 2, d.y + 10, sw - 4, 2, '#9ca6b5');
      px(ctx, d.x + 16, d.y + 5, 24, 11, '#a85225');
      px(ctx, d.x + 18, d.y + 6, 18, 4, '#cc6e37');
    } else if (d.kind === 'cauldron') {
      px(ctx, d.x, d.y + 8, 26, 20, '#22242b');
      px(ctx, d.x + 3, d.y + 10, 8, 14, '#353842');
      px(ctx, d.x - 2, d.y + 6, 30, 4, '#3d404a');
      const b1 = (time * 15) % 16;
      px(ctx, d.x + 6, d.y + 4 - b1, 4, 4, 'rgba(230,240,220,0.48)');
      px(ctx, d.x + 15, d.y + 2 - ((b1 + 8) % 16), 3.5, 3.5, 'rgba(230,240,220,0.38)');
    } else if (d.kind === 'brazier') {
      const fl = Math.sin(time * 14) * 2;
      px(ctx, d.x - 6, d.y - 25 + fl, 12, 9, '#f57c24');
      px(ctx, d.x - 3.5, d.y - 22, 7, 6, '#fff099');
    } else if (d.kind === 'bell') {
      const swing = flags.rangBell ? Math.sin(time * 10) * 1.8 : 0;
      px(ctx, d.x - 8 + swing, d.y, 16, 16, '#c9932c');
      px(ctx, d.x - 5 + swing, d.y + 2, 5, 12, '#f5c851');
      px(ctx, d.x - 11 + swing, d.y + 14, 22, 5, '#e8b643');
      px(ctx, d.x - 2 + swing, d.y + 18, 4, 4, '#5e4117');
    } else if (d.kind === 'fountain') {
      const fw = d.w ?? 56;
      const spray = Math.sin(time * 12) * 2;
      px(ctx, d.x + fw / 2 - 2, d.y - 10 + spray, 4, 10 - spray, '#8be0ff');
      px(ctx, d.x + fw / 2 - 8, d.y - 4, 5, 12, 'rgba(139,224,255,0.65)');
      px(ctx, d.x + fw / 2 + 3, d.y - 4, 5, 12, 'rgba(139,224,255,0.65)');
    } else if (d.kind === 'beacon' && flags.litBeacon) {
      const fl = Math.sin(time * 15) * 3;
      px(ctx, d.x - 11, d.y - 38 + fl, 22, 16, '#f56e24');
      px(ctx, d.x - 7, d.y - 44 - fl * 0.5, 14, 18, '#ffd24d');
      px(ctx, d.x - 3, d.y - 36, 6, 10, '#ffffff');
    } else if (d.kind === 'forge') {
      const fl = Math.sin(time * 12) * 1.5;
      px(ctx, d.x + 8, d.y + 24 + fl, 16, 8, '#f57c24');
      px(ctx, d.x + 11, d.y + 26, 10, 5, '#fff099');
    } else if (d.kind === 'waterwheel') {
      // Animated turning wooden waterwheel splashing in the River Avon!
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(time * 1.1);
      ctx.strokeStyle = '#6e4426';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24);
        ctx.stroke();
      }
      ctx.restore();
      px(ctx, d.x - 4, d.y - 4, 8, 8, '#3d2415');
    } else if (d.kind === 'barge') {
      const bob = Math.round(Math.sin(time * 2.5) * 2);
      px(ctx, d.x, d.y + 8 + bob, 72, 12, '#5e3b22');
      px(ctx, d.x + 4, d.y + 10 + bob, 64, 5, '#8c5a32');
      px(ctx, d.x + 12, d.y + 2 + bob, 16, 8, '#d9a43b'); // supply crate
      px(ctx, d.x + 36, d.y + 1 + bob, 14, 9, '#a82834'); // royal wine cask
    }
  }

  // Animated wall torches
  for (const t of room.torches) {
    px(ctx, t.x - 2, t.y, 4, 10, '#4f331e');
    px(ctx, t.x - 3, t.y - 1, 6, 2, '#787e8f'); // iron sconce ring
    const flick = Math.sin(time * 14 + t.x) > 0 ? 1.5 : 0;
    px(ctx, t.x - 3, t.y - 7 - flick, 6, 6 + flick, '#f57c24');
    px(ctx, t.x - 1.5, t.y - 5, 3, 4, '#fff4ad');
  }
}

function drawDynamicDoors(ctx: CanvasRenderingContext2D, flags: GameFlags, time: number): void {
  for (const p of PLATFORMS) {
    if (!p.solidFlag || flags[p.solidFlag as keyof GameFlags]) continue;

    if (p.solidFlag === 'unlockedGrate' || p.solidFlag === 'freedTom' || p.solidFlag === 'isMorning') {
      px(ctx, p.x, p.y, p.w, p.h, '#1c1e26');
      for (let gy = p.y; gy < p.y + p.h; gy += 7) {
        px(ctx, p.x, gy, p.w, 2, '#697282');
      }
      px(ctx, p.x + 2, p.y, 2, p.h, '#8f99ab');
      px(ctx, p.x + 6, p.y, 2, p.h, '#8f99ab');
    } else {
      drawAshlarBlockArea(ctx, p.x, p.y, p.w, p.h, '#4a4354', '#5c5469', '#383240', '#231f29', 6, 8);
      const pulse = Math.sin(time * 3.5) > 0.4 ? '#f5c851' : '#7a6f87';
      px(ctx, p.x + 1, p.y + 4, 1.5, p.h - 8, pulse);
    }
  }
}

function drawHotspots(ctx: CanvasRenderingContext2D, flags: GameFlags, time: number): void {
  const bob = Math.round(Math.sin(time * 4.5) * 1.5);

  for (const h of HOTSPOTS) {
    if (h.removedWhenFlag && flags[h.removedWhenFlag as keyof GameFlags]) continue;
    if (h.hiddenUntilFlag && !flags[h.hiddenUntilFlag as keyof GameFlags]) continue;

    if (h.id === 'saffron_tin') {
      px(ctx, h.x + 2, h.y + 3 + bob, 12, 11, '#1a1118');
      px(ctx, h.x + 3, h.y + 4 + bob, 10, 9, '#d9a43b');
      px(ctx, h.x + 4, h.y + 2 + bob, 8, 3, '#a82834');
      px(ctx, h.x + 6, h.y + 6 + bob, 4, 4, '#fff4b8');
    } else if (h.id === 'cipher_chest') {
      const opened = flags.openedCipherChest;
      px(ctx, h.x - 1, h.y + 3, 28, 18, '#1a1118');
      px(ctx, h.x, h.y + 4, 26, 16, '#6e4323');
      px(ctx, h.x + 2, h.y + (opened ? 0 : 4), 22, 6, '#945d33');
      // Brass bands & heraldic lockplate
      px(ctx, h.x + 4, h.y + 4, 2, 16, '#c89b46');
      px(ctx, h.x + 20, h.y + 4, 2, 16, '#c89b46');
      px(ctx, h.x + 10, h.y + 9, 6, 6, opened ? '#42a868' : '#f5c851');
    } else if (h.id === 'loose_sconce') {
      const pulled = flags.pulledSconce;
      px(ctx, h.x + 7, h.y + 6, 6, 12, pulled ? '#4a9e68' : '#b88446');
      px(ctx, h.x + 5, h.y + (pulled ? 11 : 2), 10, 5, '#f5c851');
    } else if (h.id === 'royal_signet') {
      const glow = Math.sin(time * 8) > 0 ? '#ffffff' : '#f5c851';
      px(ctx, h.x + 3, h.y + 5 + bob, 12, 10, '#1a1118');
      px(ctx, h.x + 4, h.y + 6 + bob, 10, 8, '#f5c851');
      px(ctx, h.x + 6, h.y + 8 + bob, 6, 4, '#221c29');
      px(ctx, h.x + 6, h.y + 3 + bob, 6, 5, '#d93848');
      px(ctx, h.x + 8, h.y + 1 + bob, 2, 2, glow);
    } else if (h.id === 'silver_clasp') {
      const glint = Math.sin(time * 7) > 0 ? '#ffffff' : '#b8d8f8';
      px(ctx, h.x + 3, h.y + 4 + bob, 10, 10, '#1a1118');
      px(ctx, h.x + 4, h.y + 5 + bob, 8, 8, '#c2d4e8');
      px(ctx, h.x + 6, h.y + 7 + bob, 4, 4, '#2b4d82');
      px(ctx, h.x + 7, h.y + 4 + bob, 2, 2, glint);
    } else if (h.id === 'dungeon_key') {
      const glint = Math.sin(time * 7) > 0 ? '#ffffff' : '#9ca8ba';
      px(ctx, h.x + 2, h.y + 6 + bob, 12, 4, '#1a1118');
      px(ctx, h.x + 3, h.y + 7 + bob, 10, 2, glint);
      px(ctx, h.x + 10, h.y + 5 + bob, 4, 6, glint);
      px(ctx, h.x + 4, h.y + 9 + bob, 2, 3, glint);
    } else if (h.id === 'rose_brooch') {
      const glint = Math.sin(time * 8) > 0 ? '#ffffff' : '#f5c851';
      px(ctx, h.x + 2, h.y + 2 + bob, 12, 12, '#1a1118');
      px(ctx, h.x + 3, h.y + 3 + bob, 10, 10, '#f5c851');
      px(ctx, h.x + 5, h.y + 5 + bob, 6, 6, '#d93848');
      px(ctx, h.x + 7, h.y + 7 + bob, 2, 2, glint);
    } else if (h.id === 'fireworks_fuse_box') {
      const powered = flags.undercroftPlatePressed;
      const fixed = flags.repairedFireworks;
      px(ctx, h.x + 2, h.y + 2, 20, 20, '#1a1118');
      px(ctx, h.x + 3, h.y + 3, 18, 18, powered ? '#6e4e26' : '#3d3745');
      px(ctx, h.x + 5, h.y + 5, 14, 14, '#241c29');
      // Status indicator LED / brass dial
      const col = fixed ? '#4cd97b' : powered ? '#f5c851' : '#d94148';
      px(ctx, h.x + 9, h.y + 9, 6, 6, col);
      px(ctx, h.x + 11, h.y + 11, 2, 2, '#ffffff');
    } else if (h.id === 'gate_pin') {
      const glint = Math.sin(time * 7) > 0 ? '#ffffff' : '#b8c4d4';
      px(ctx, h.x + 2, h.y + 2 + bob, 12, 12, '#1a1118');
      px(ctx, h.x + 4, h.y + 4 + bob, 8, 8, '#8f9bad');
      px(ctx, h.x + 6, h.y + 6 + bob, 4, 4, glint);
    } else if (h.id === 'feast_basket') {
      px(ctx, h.x + 1, h.y + 5 + bob, 16, 10, '#1a1118');
      px(ctx, h.x + 2, h.y + 6 + bob, 14, 8, '#b87d4b');
      px(ctx, h.x + 4, h.y + 3 + bob, 10, 4, '#f5c851'); // golden pies!
      px(ctx, h.x + 6, h.y + 1 + bob, 6, 3, '#a82834');
    } else if (h.id === 'outer_royal_gate') {
      const fixed = flags.repairedOuterGate;
      px(ctx, h.x + 4, h.y, 20, 44, '#4d2f1c');
      px(ctx, h.x + 6, h.y + 4, 16, 36, fixed ? '#6e472b' : '#2e1d16');
      px(ctx, h.x + 10, h.y + 18, 8, 8, fixed ? '#4cd97b' : '#d94148');
    } else if (h.id === 'archery_target') {
      // Wooden tripod legs
      px(ctx, h.x + 4, h.y + 20, 2, 10, '#5c3a21');
      px(ctx, h.x + 16, h.y + 20, 2, 10, '#5c3a21');
      px(ctx, h.x + 10, h.y + 22, 2, 8, '#422816');
      // Concentric Tudor straw target butt
      px(ctx, h.x + 2, h.y + 4, 18, 18, '#1a1118');
      px(ctx, h.x + 3, h.y + 5, 16, 16, '#f2e8cf'); // white outer
      px(ctx, h.x + 5, h.y + 7, 12, 12, '#2b589c'); // blue ring
      px(ctx, h.x + 7, h.y + 9, 8, 8, '#c9303e');   // red ring
      px(ctx, h.x + 9, h.y + 11, 4, 4, '#f5c851');  // gold bullseye!
      // Stuck golden arrow if Pip won the tournament!
      if (flags.wonArchery) {
        px(ctx, h.x + 11, h.y + 12, 9, 1.5, '#f5c851');
        px(ctx, h.x + 18, h.y + 10, 3, 2, '#d93848');
        px(ctx, h.x + 18, h.y + 13, 3, 2, '#d93848');
      }
    } else if (h.id === 'falcon_lure') {
      const glint = Math.sin(time * 7) > 0 ? '#ffffff' : '#c4e0ff';
      px(ctx, h.x + 2, h.y + 3 + bob, 12, 10, '#1a1118');
      px(ctx, h.x + 3, h.y + 4 + bob, 10, 8, '#d4e2f2');
      px(ctx, h.x + 5, h.y + 6 + bob, 6, 4, '#2b4d82');
      px(ctx, h.x + 7, h.y + 2 + bob, 3, 3, glint);
    } else if (h.id === 'yew_branch') {
      px(ctx, h.x + 2, h.y + 6 + bob, 12, 5, '#1a1118');
      px(ctx, h.x + 3, h.y + 7 + bob, 10, 3, '#7a4b2a');
      px(ctx, h.x + 9, h.y + 3 + bob, 5, 5, '#3d8a4b');
      px(ctx, h.x + 11, h.y + 2 + bob, 3, 3, '#63bf70');
    } else if (h.id === 'avon_medallion') {
      const glint = Math.sin(time * 8) > 0 ? '#ffffff' : '#f5c851';
      px(ctx, h.x + 2, h.y + 2 + bob, 12, 12, '#1a1118');
      px(ctx, h.x + 3, h.y + 3 + bob, 10, 10, '#e3ad3b');
      px(ctx, h.x + 5, h.y + 5 + bob, 6, 6, '#f7d265');
      px(ctx, h.x + 7, h.y + 6 + bob, 2, 2, glint);
    } else if (h.id === 'hill_fort_horn') {
      // Curved brass Saxon Watch Horn resting on carved oak stand
      px(ctx, h.x + 6, h.y + 14, 10, 8, '#5e3a22');
      px(ctx, h.x + 2, h.y + 6 + bob, 16, 8, '#1a1118');
      px(ctx, h.x + 3, h.y + 7 + bob, 14, 6, '#e3ad3b');
      px(ctx, h.x + 13, h.y + 5 + bob, 5, 10, '#f7d265');
    } else if (h.id === 'farm_eggs') {
      // Woven wicker basket brimming with speckled fresh farm eggs!
      px(ctx, h.x + 2, h.y + 8, 16, 10, '#1a1118');
      px(ctx, h.x + 3, h.y + 9, 14, 8, '#a66b38');
      px(ctx, h.x + 4, h.y + 11, 12, 2, '#7d4d24');
      px(ctx, h.x + 4, h.y + 4 + bob * 0.5, 5, 6, '#f7f1e1');
      px(ctx, h.x + 10, h.y + 3 + bob * 0.5, 5, 6, '#ebd9b4');
      px(ctx, h.x + 7, h.y + 5 + bob * 0.5, 5, 5, '#ffffff');
    } else if (h.id === 'dragon_sail') {
      // Rolled crimson silk Dragon Sail with golden Tudor emblem!
      const glow = 0.25 + Math.sin(time * 5) * 0.1;
      ctx.fillStyle = `rgba(255, 200, 100, ${glow})`;
      ctx.beginPath();
      ctx.arc(h.x + 9, h.y + 8 + bob, 12, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 1, h.y + 2 + bob, 16, 13, '#1a1118');
      px(ctx, h.x + 2, h.y + 3 + bob, 14, 11, '#a82234');
      px(ctx, h.x + 4, h.y + 5 + bob, 10, 7, '#c93042');
      px(ctx, h.x + 6, h.y + 6 + bob, 6, 5, '#f5c851');
    } else if (h.id === 'dragon_lantern') {
      // Glowing Brass Dragon Lantern atop Warwick Market Cross!
      const glow = 0.32 + Math.sin(time * 7) * 0.12;
      ctx.fillStyle = `rgba(255, 224, 110, ${glow})`;
      ctx.beginPath();
      ctx.arc(h.x + 9, h.y + 9 + bob, 14, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 5, h.y + 1 + bob, 8, 3, '#c79b42');
      px(ctx, h.x + 3, h.y + 4 + bob, 12, 12, '#1a1118');
      px(ctx, h.x + 4, h.y + 5 + bob, 10, 10, '#d9a441');
      px(ctx, h.x + 6, h.y + 7 + bob, 6, 6, '#fff6bd');
      px(ctx, h.x + 7, h.y + 8 + bob, 4, 4, '#ffffff');
    } else if (h.id === 'guys_shield') {
      // Gleaming medieval Shield Relic of Guy of Warwick in the upper sandstone grotto!
      const glint = Math.sin(time * 7) > 0 ? '#ffffff' : '#f5c851';
      ctx.fillStyle = 'rgba(245, 200, 81, 0.28)';
      ctx.beginPath();
      ctx.arc(h.x + 9, h.y + 9 + bob, 13, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 2, h.y + 1 + bob, 14, 16, '#1a1118');
      px(ctx, h.x + 3, h.y + 2 + bob, 12, 11, '#b5c4d8');
      px(ctx, h.x + 5, h.y + 13 + bob, 8, 3, '#b5c4d8');
      px(ctx, h.x + 4, h.y + 3 + bob, 10, 9, '#a82234');
      px(ctx, h.x + 8, h.y + 3 + bob, 2, 11, '#f5c851');
      px(ctx, h.x + 4, h.y + 7 + bob, 10, 2, '#f5c851');
      px(ctx, h.x + 8, h.y + 4 + bob, 2, 2, glint);
    } else if (h.id === 'forecourt_from_courtyard') {
      // Visible Arched Stone Forecourt Gatehouse Portal in the Peacock Courtyard!
      px(ctx, h.x - 4, h.y - 6, 38, 50, '#59504c');
      px(ctx, h.x - 2, h.y - 4, 34, 48, '#756a64');
      px(ctx, h.x + 3, h.y + 4, 24, 40, '#8cc8eb'); // bright sunlit sky outside!
      px(ctx, h.x + 3, h.y + 30, 24, 14, '#4c8046'); // green forecourt lawn glimpse!
      // Crimson & gold tournament pennant over the arch
      const wave = Math.round(Math.sin(time * 4) * 1.5);
      px(ctx, h.x + 8, h.y - 12, 14, 8, '#a82234');
      px(ctx, h.x + 11 + wave, h.y - 10, 8, 4, '#f5c851');
    } else if (h.id === 'forecourt_from_west' || h.id === 'forecourt_from_east') {
      // Timber-framed Tudor Forecourt Entry Archway with tournament pennant!
      px(ctx, h.x + 2, h.y, 5, 44, '#5e3a1f');
      px(ctx, h.x + 25, h.y, 5, 44, '#5e3a1f');
      px(ctx, h.x, h.y - 2, 32, 7, '#7a4b29');
      px(ctx, h.x + 4, h.y + 5, 24, 5, '#a82234');
      px(ctx, h.x + 10, h.y + 6, 12, 3, '#f5c851');
    } else if (h.id === 'dance_floor') {
      // Subtle glowing golden Tudor rose floor marker during the Masquerade Ball
      const pulse = 0.25 + Math.sin(time * 5) * 0.12;
      ctx.fillStyle = `rgba(245, 200, 81, ${pulse})`;
      ctx.fillRect(h.x, h.y + 18, h.w, 6);
    } else if (h.id === 'prop_dun_cow') {
      // Paper-mâché Giant Dun Cow theatre mask!
      ctx.fillStyle = 'rgba(245, 200, 81, 0.25)';
      ctx.beginPath();
      ctx.arc(h.x + 9, h.y + 8 + bob, 12, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 2, h.y + 3 + bob, 14, 11, '#1a1118');
      px(ctx, h.x + 3, h.y + 4 + bob, 12, 9, '#9e7a56');
      px(ctx, h.x, h.y + 1 + bob, 4, 4, '#f5ebd6'); // curved horn L
      px(ctx, h.x + 14, h.y + 1 + bob, 4, 4, '#f5ebd6'); // curved horn R
      px(ctx, h.x + 5, h.y + 7 + bob, 2, 2, '#18101a');
      px(ctx, h.x + 11, h.y + 7 + bob, 2, 2, '#18101a');
    } else if (h.id === 'prop_script') {
      // Rolled Travelling Players Prompt Script with crimson ribbon!
      ctx.fillStyle = 'rgba(245, 200, 81, 0.25)';
      ctx.beginPath();
      ctx.arc(h.x + 8, h.y + 8 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 2, h.y + 2 + bob, 12, 12, '#1a1118');
      px(ctx, h.x + 3, h.y + 3 + bob, 10, 10, '#f5ebd6');
      px(ctx, h.x + 3, h.y + 7 + bob, 10, 2, '#a82234');
    } else if (h.id === 'prop_drum') {
      // Brass-rimmed Stage Thunder-Drum!
      ctx.fillStyle = 'rgba(245, 200, 81, 0.25)';
      ctx.beginPath();
      ctx.arc(h.x + 9, h.y + 8 + bob, 12, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 1, h.y + 3 + bob, 16, 12, '#1a1118');
      px(ctx, h.x + 2, h.y + 4 + bob, 14, 10, '#a82234');
      px(ctx, h.x + 2, h.y + 4 + bob, 14, 3, '#f5ebd6'); // drumhead
      px(ctx, h.x + 4, h.y + 7 + bob, 2, 6, '#f2c85b');
      px(ctx, h.x + 12, h.y + 7 + bob, 2, 6, '#f2c85b');
    } else if (h.id === 'vault_seal_switch') {
      // Carved 1471 Warwick Bear & Ragged Staff wall crest in Caesar's Tower Dungeon!
      const glow = flags.hasLantern ? '#f5c851' : '#85788f';
      px(ctx, h.x + 1, h.y + 2, 22, 24, '#1a1118');
      px(ctx, h.x + 2, h.y + 3, 20, 22, '#4a4154');
      px(ctx, h.x + 5, h.y + 6, 14, 16, glow);
      px(ctx, h.x + 8, h.y + 9, 8, 10, '#2a2233');
    } else if (h.id === 'kingmaker_seal') {
      // Kingmaker's Golden Bear Seal on stone pedestal (caged by iron lattice until hitVaultBell!)
      const glint = Math.sin(time * 8) > 0 ? '#ffffff' : '#f5c851';
      ctx.fillStyle = 'rgba(245, 200, 81, 0.3)';
      ctx.beginPath();
      ctx.arc(h.x + 9, h.y + 9 + bob, 14, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, h.x + 2, h.y + 2 + bob, 14, 14, '#1a1118');
      px(ctx, h.x + 3, h.y + 3 + bob, 12, 12, '#e3ad3b');
      px(ctx, h.x + 5, h.y + 5 + bob, 8, 8, '#a82234');
      px(ctx, h.x + 7, h.y + 6 + bob, 4, 5, glint);
      if (!flags.hitVaultBell) {
        // Golden iron lattice bars locking the pedestal until Pip shoots the ceiling Vault Bell!
        px(ctx, h.x - 2, h.y - 4, 22, 2, '#9ca8ba');
        px(ctx, h.x - 2, h.y - 4, 2, 24, '#9ca8ba');
        px(ctx, h.x + 8, h.y - 4, 2, 24, '#9ca8ba');
        px(ctx, h.x + 18, h.y - 4, 2, 24, '#9ca8ba');
      }
    } else if (h.id === 'kenilworth_lookout') {
      // Brass Spyglass Stand on the Kenilworth Causeway Lookout!
      px(ctx, h.x + 10, h.y + 12, 4, 16, '#5e3a1f');
      px(ctx, h.x + 4, h.y + 6 + bob * 0.5, 16, 6, '#1a1118');
      px(ctx, h.x + 5, h.y + 7 + bob * 0.5, 14, 4, '#f5c851');
    } else if (h.id === 'kenilworth_signal') {
      // Royal Falcon Signal Perch for Aurora!
      px(ctx, h.x + 10, h.y + 12, 4, 28, '#5e3a1f');
      px(ctx, h.x + 4, h.y + 10, 16, 4, '#8a5934');
      px(ctx, h.x + 8, h.y + 2 + bob, 8, 8, '#f5c851');
      px(ctx, h.x + 10, h.y + 4 + bob, 4, 4, '#a82234');
    } else if (h.id === 'enter_guys_cave') {
      // Inviting arched Sandstone Cave Entrance Mouth!
      px(ctx, h.x - 2, h.y - 4, 40, 48, '#6e4c36');
      px(ctx, h.x + 3, h.y + 2, 30, 42, '#171014');
      px(ctx, h.x + 7, h.y + 6, 22, 38, '#0c080a');
      const flick = Math.sin(time * 10) > 0 ? 0 : 1;
      px(ctx, h.x - 6, h.y + 14, 4, 10, '#5e3a1f');
      px(ctx, h.x - 6, h.y + 10 + flick, 4, 4, '#ffcf54');
    }
  }
}

function drawTournamentBunting(ctx: CanvasRenderingContext2D, time: number): void {
  // Festive crimson & gold pennants strung across the Outer Bailey Pavilion
  const colors = ['#a82834', '#f5c851', '#2b589c', '#f5c851'];
  for (let i = 0; i < 12; i++) {
    const bx = 1136 + i * 22;
    const sag = Math.round(Math.sin((i / 11) * Math.PI) * 8);
    const sway = Math.round(Math.sin(time * 4 + i * 0.7) * 1);
    px(ctx, bx, 338 + sag, 22, 1, '#5e3c24');
    px(ctx, bx + 4 + sway, 339 + sag, 8, 6, colors[i % colors.length]);
    px(ctx, bx + 6 + sway, 345 + sag, 4, 3, colors[i % colors.length]);
  }
}

function drawRoyalCarriage(ctx: CanvasRenderingContext2D, time: number, cx = 1192): void {
  const cy = 398;
  // Soft ground shadow
  px(ctx, cx + 2, cy + 40, 56, 4, 'rgba(12, 8, 16, 0.38)');
  // Ornate gilded carriage body
  px(ctx, cx + 6, cy + 6, 48, 26, '#1a1118');
  px(ctx, cx + 7, cy + 7, 46, 24, '#8f1928');  // royal crimson lacquer
  px(ctx, cx + 7, cy + 7, 46, 4, '#d9a43b');   // gold roof trim
  px(ctx, cx + 7, cy + 27, 46, 4, '#d9a43b');  // gold lower sill
  // Arched carriage window with velvet curtains
  px(ctx, cx + 19, cy + 12, 22, 13, '#2b1b29');
  px(ctx, cx + 20, cy + 13, 20, 11, '#f5d47a'); // warm interior
  px(ctx, cx + 20, cy + 13, 5, 11, '#b52236');  // left curtain
  px(ctx, cx + 35, cy + 13, 5, 11, '#b52236');  // right curtain
  // Royal crown finial on top of coach
  px(ctx, cx + 26, cy + 1, 8, 5, '#e3ad3b');
  px(ctx, cx + 29, cy - 1, 2, 3, Math.sin(time * 5) > 0 ? '#ffffff' : '#f7d265');
  // Coach lanterns (glowing gold)
  px(ctx, cx + 4, cy + 13, 3, 5, '#fae084');
  px(ctx, cx + 53, cy + 13, 3, 5, '#fae084');
  // Gilded spoked carriage wheels
  for (const wx of [cx + 12, cx + 44]) {
    px(ctx, wx - 6, cy + 28, 12, 12, '#1a1118');
    px(ctx, wx - 5, cy + 29, 10, 10, '#d9a43b');
    px(ctx, wx - 3, cy + 31, 6, 6, '#3b241d');
    px(ctx, wx - 1, cy + 29, 2, 10, '#f7d265'); // vertical spoke
    px(ctx, wx - 5, cy + 33, 10, 2, '#f7d265'); // horizontal spoke
  }
}

function drawSlidingBookcase(ctx: CanvasRenderingContext2D, slide: number): void {
  const bx = 604;
  const by = 146;
  const sw = 36;
  const sh = 54;

  // Dark secret stone alcove behind the bookcase
  px(ctx, bx + 2, by + 4, sw - 4, sh - 4, '#1b1421');
  px(ctx, bx + 4, by + 6, sw - 8, sh - 8, '#281d30');
  px(ctx, bx + 6, by + 42, sw - 12, 4, '#b88446'); // velvet relic plinth

  // Bookcase slides smoothly left as `slide` goes 0 -> 1
  const sx = bx - Math.round(slide * 34);
  px(ctx, sx, by, sw, sh, '#4a2d1b');
  px(ctx, sx + 1, by + 1, sw - 2, 2, '#73482c');
  for (let row = 0; row < 3; row++) {
    const ry = by + 5 + row * 15;
    px(ctx, sx + 3, ry, sw - 6, 12, '#241612');
    const colors = ['#a82834', '#2b5876', '#d9a43b', '#2e6b4e', '#6e3b6e'];
    for (let b = 0; b < 6; b++) {
      const bh2 = 8 + ((b + row) % 3);
      px(ctx, sx + 4 + b * 4.5, ry + 12 - bh2, 3.5, bh2, colors[(b + row) % colors.length]);
      px(ctx, sx + 4 + b * 4.5, ry + 12 - bh2 + 2, 3.5, 1, '#f5c851');
    }
  }
}

function drawPressurePlatesAndCrates(
  ctx: CanvasRenderingContext2D,
  crates: PushCrate[],
  flags: GameFlags
): void {
  // Stone pressure-plate flagstones
  for (const plate of PRESSURE_PLATES) {
    const pressed = Boolean(flags[plate.flag]);
    const h = pressed ? 2 : 4;
    const py = plate.y + (pressed ? 2 : 0);
    px(ctx, plate.x - 2, plate.y + 2, plate.w + 4, 2, '#26212e');
    px(ctx, plate.x, py, plate.w, h, pressed ? '#4cd97b' : '#b88446');
    px(ctx, plate.x + 2, py, plate.w - 4, 1.5, pressed ? '#9ff5bc' : '#f5c851');
  }

  // Pushable iron-banded oak crates (recede cleanly into the background once locked on their plate!)
  for (const c of crates) {
    const isLocked = PRESSURE_PLATES.some(
      (pl) => pl.roomId === c.roomId && Boolean(flags[pl.flag])
    );
    ctx.save();
    if (isLocked) ctx.globalAlpha = 0.72;
    px(ctx, c.x, c.y, c.w, c.h, '#1c1218');
    px(ctx, c.x + 1, c.y + 1, c.w - 2, c.h - 2, '#7d4f2c');
    px(ctx, c.x + 2, c.y + 2, c.w - 4, c.h - 4, '#9c663b');
    // Diagonal wooden cross-brace
    px(ctx, c.x + 3, c.y + c.h / 2 - 1, c.w - 6, 2.5, '#59361c');
    px(ctx, c.x + c.w / 2 - 1, c.y + 3, 2.5, c.h - 6, '#59361c');
    // Corner studs (emerald when locked in place, brass when pushable)
    const stud = isLocked ? '#4cd97b' : '#f5c851';
    px(ctx, c.x + 1, c.y + 1, 3, 3, stud);
    px(ctx, c.x + c.w - 4, c.y + 1, 3, 3, stud);
    px(ctx, c.x + 1, c.y + c.h - 4, 3, 3, stud);
    px(ctx, c.x + c.w - 4, c.y + c.h - 4, 3, 3, stud);
    ctx.restore();
  }
}

function drawStairHint(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): void {
  const pxCenter = p.x + p.w / 2;
  const pyBot = p.y + p.h;
  const bob = Math.sin(time * 6) * 1.5;

  for (const s of STAIRCASES) {
    if (Math.abs(pxCenter - s.bottomX) <= 20 && Math.abs(pyBot - s.bottomY) <= 10) {
      drawMiniBadge(ctx, s.bottomX, s.bottomY - 28 + bob, '▲ Stairs');
      return;
    }
    if (Math.abs(pxCenter - s.topX) <= 22 && Math.abs(pyBot - s.topY) <= 10) {
      drawMiniBadge(ctx, s.topX, s.topY - 28 + bob, '▼ Stairs');
      return;
    }
  }
}

function drawMiniBadge(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
  ctx.font = 'bold 7px monospace';
  const tw = ctx.measureText(text).width + 8;
  px(ctx, x - tw / 2, y - 9, tw, 11, 'rgba(20, 13, 24, 0.85)');
  ctx.fillStyle = '#fae084';
  ctx.textAlign = 'center';
  ctx.fillText(text, Math.round(x), Math.round(y - 1));
}

function drawAtmosphereAndLighting(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Soft colored moonlight shaft from the Queen's Solar stained-glass window
  ctx.fillStyle = 'rgba(130, 170, 255, 0.07)';
  ctx.beginPath();
  ctx.moveTo(552, 168);
  ctx.lineTo(592, 168);
  ctx.lineTo(618, 200);
  ctx.lineTo(532, 200);
  ctx.closePath();
  ctx.fill();

  // Warm flickering torchlight pools
  for (const room of ROOMS) {
    for (const t of room.torches) {
      const radius = 38 + Math.sin(time * 10 + t.x) * 3;
      const g = ctx.createRadialGradient(t.x, t.y - 3, 2, t.x, t.y - 3, radius);
      g.addColorStop(0, 'rgba(255, 195, 95, 0.24)');
      g.addColorStop(0.55, 'rgba(255, 145, 55, 0.08)');
      g.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(t.x - radius, t.y - radius, radius * 2, radius * 2);
    }
  }

  // Gentle floating dust motes in warm halls
  for (let i = 0; i < 16; i++) {
    const mx = 120 + ((i * 43 + time * 4) % 600);
    const my = 120 + ((i * 29) % 300) + Math.sin(time * 1.5 + i) * 6;
    const alpha = 0.14 + Math.sin(time * 2 + i) * 0.08;
    ctx.fillStyle = `rgba(255, 232, 168, ${Math.max(0, alpha)})`;
    ctx.fillRect(Math.round(mx), Math.round(my), 1.5, 1.5);
  }

  ctx.restore();
}

function drawFireworks(ctx: CanvasRenderingContext2D, fireworks: Firework[]): void {
  for (const fw of fireworks) {
    for (const p of fw.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      px(ctx, p.x, p.y, 2, 2, p.color);
    }
    ctx.globalAlpha = 1;
  }
}

function drawHistoryScrolls(
  ctx: CanvasRenderingContext2D,
  collected: Set<string>,
  time: number,
  onlyForecourt = false
): void {
  for (const card of HISTORY_CARDS) {
    if (collected.has(card.id)) continue;
    const isForecourt = card.roomId === 'forecourt';
    if (isForecourt !== onlyForecourt) continue;
    const bob = Math.round(Math.sin(time * 4 + card.x * 0.1) * 2);
    const sx = card.x;
    const sy = card.y + bob;
    // Soft golden aura
    const pulse = 0.25 + Math.sin(time * 6 + card.x) * 0.12;
    ctx.fillStyle = `rgba(245, 200, 81, ${pulse})`;
    ctx.fillRect(sx - 3, sy - 3, 18, 18);
    // Rolled parchment scroll + crimson wax ribbon
    px(ctx, sx, sy, 12, 12, '#1c1218');
    px(ctx, sx + 1, sy + 1, 10, 10, '#f5e6c4');
    px(ctx, sx + 1, sy + 1, 10, 2, '#d4bc8b');
    px(ctx, sx + 1, sy + 9, 10, 2, '#d4bc8b');
    px(ctx, sx + 1, sy + 5, 10, 2, '#a82834');
    px(ctx, sx + 5, sy + 4, 3, 4, '#f5c851');
  }
}

function drawSilverGroats(
  ctx: CanvasRenderingContext2D,
  collected: Set<string>,
  time: number,
  onlyForecourt = false
): void {
  for (const g of SILVER_GROATS) {
    if (collected.has(g.id)) continue;
    const isForecourt = g.roomId === 'forecourt';
    if (isForecourt !== onlyForecourt) continue;
    const bob = Math.round(Math.sin(time * 5 + g.x * 0.08) * 2);
    const gx = g.x;
    const gy = g.y + bob;
    const glint = Math.sin(time * 7 + g.x) > 0.4 ? '#ffffff' : '#d8e6f5';
    px(ctx, gx + 1, gy + 1, 8, 8, '#1a1118');
    px(ctx, gx + 2, gy + 2, 6, 6, '#b8c8db');
    px(ctx, gx + 3, gy + 3, 4, 4, '#e6f0fa');
    px(ctx, gx + 4, gy + 3, 2, 2, glint);
  }
}

function drawSlingshotTargets(
  ctx: CanvasRenderingContext2D,
  flags: GameFlags,
  time: number
): void {
  for (const t of SLINGSHOT_TARGETS) {
    if (flags[t.flag]) continue;
    const sway = Math.round(Math.sin(time * 3.2 + t.x * 0.05) * 2);
    const tx = t.x + sway;
    const ty = t.y;
    // Hanging rope from above
    px(ctx, tx + 8, ty - 16, 2, 16, '#8a623c');
    // Concentric red & gold hanging slingshot target
    px(ctx, tx + 1, ty + 1, 16, 16, '#1a1118');
    px(ctx, tx + 2, ty + 2, 14, 14, '#f2e8cf');
    px(ctx, tx + 4, ty + 4, 10, 10, '#c9303e');
    px(ctx, tx + 7, ty + 7, 4, 4, '#f5c851');
  }
}

function drawPebbles(ctx: CanvasRenderingContext2D, pebbles: PebbleProjectile[]): void {
  for (const p of pebbles) {
    px(ctx, p.x - 2, p.y - 2, 5, 5, '#1a1118');
    px(ctx, p.x - 1, p.y - 1, 3, 3, '#d9e3f0');
  }
}

function drawSpyglassMarkers(
  ctx: CanvasRenderingContext2D,
  collectedHistory: Set<string>,
  collectedGroats: Set<string>,
  time: number
): void {
  const pulse = 0.55 + Math.sin(time * 6) * 0.35;
  ctx.save();
  ctx.globalAlpha = pulse;
  for (const g of SILVER_GROATS) {
    if (collectedGroats.has(g.id)) continue;
    px(ctx, g.x - 2, g.y - 2, 14, 14, '#5ce1e6');
  }
  for (const c of HISTORY_CARDS) {
    if (collectedHistory.has(c.id)) continue;
    px(ctx, c.x - 2, c.y - 2, 16, 16, '#f5c851');
  }
  ctx.restore();
}

const NPC_CHATTER: Record<string, string> = {
  martha: 'Mind the stew!',
  raven: '*Caw! Shiny!*',
  cat: '*Purrrr~*',
  peacock1: '*Squawk!*',
  herald: 'Hear ye, hear ye!',
  ignis: 'Steady the powder...',
  tom: 'Anyone out there?!',
  archer: 'Step up to the butts!',
  queen: 'Splendid Warwick Castle!',
  falconer: 'Where did Aurora fly?!',
  falcon: '*Skreee!*',
  pedlar: 'Fine wares to trade!',
  owen: 'All clear to the west!',
  farmer: 'Mind the Tamworth pigs!',
};

function drawNpcChatter(
  ctx: CanvasRenderingContext2D,
  npcs: NPC[],
  alphas: Record<RoomId, number>,
  nearby: { x: number; y: number; label: string } | null,
  time: number,
  flags: GameFlags
): void {
  const cycle = Math.floor(time / 4.5);
  const phase = (time % 4.5) / 4.5;
  if (phase > 0.58) return; // Brief pause between ambient whispers

  for (let i = 0; i < npcs.length; i++) {
    const npc = npcs[i];
    if (npc.id === 'spy' && flags.confrontedSpy) continue;
    if (npc.id === 'tom' && flags.freedTom && flags.gotFlintFuse) continue;
    if (npc.id === 'queen' && (!flags.day2Complete || flags.isBallNight || flags.kenilworthComplete)) continue;
    if (
      npc.id === 'falcon' &&
      (!flags.isMorning || flags.rescuedFalcon || flags.returnedFalcon || flags.trainedFalcon)
    ) {
      continue;
    }
    if (
      (npc.id === 'archer' || npc.id === 'falconer' || npc.id === 'pedlar' || npc.id === 'owen' || npc.id === 'farmer') &&
      !flags.isMorning
    ) {
      continue;
    }
    const line = NPC_CHATTER[npc.id];
    if (!line) continue;
    if (alphas[npc.roomId] > 0.3) continue; // Only show in currently open room
    if (nearby && Math.abs(nearby.x - npc.x) < 12) continue; // Don't overlap interact bubble
    if ((cycle + i) % 2 !== 0) continue;

    ctx.font = 'italic 7px monospace';
    const tw = ctx.measureText(line).width + 8;
    const bx = Math.round(npc.x - tw / 2);
    const by = Math.round(npc.y - 36);
    px(ctx, bx, by, tw, 11, 'rgba(26, 17, 25, 0.78)');
    ctx.fillStyle = '#e8d9bd';
    ctx.textAlign = 'center';
    ctx.fillText(line, Math.round(npc.x), by + 8);
  }
}

function drawPromptBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  time: number
): void {
  const floatY = y - 36 + Math.round(Math.sin(time * 6) * 2);
  ctx.font = 'bold 8px monospace';
  const text = `◆ ${label}`;
  const tw = ctx.measureText(text).width + 10;
  const bx = Math.round(x - tw / 2);
  const by = Math.round(floatY - 12);

  px(ctx, bx, by, tw, 13, 'rgba(20, 13, 24, 0.92)');
  ctx.strokeStyle = '#f5c851';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 12);

  ctx.fillStyle = '#f5c851';
  ctx.textAlign = 'center';
  ctx.fillText(text, Math.round(x), by + 9);
}

function getRoomFacadeCanvas(room: RoomDef): HTMLCanvasElement {
  const cached = roomFacadeCache.get(room.id);
  if (cached) return cached;

  const { w, h } = room.bounds;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * HI_SCALE);
  c.height = Math.ceil(h * HI_SCALE);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(HI_SCALE, HI_SCALE);

  // Solid medieval Warwick Castle exterior stone wall
  drawAshlarBlockArea(ctx, 0, 0, w, h, '#4c4557', '#5e566b', '#3a3545', '#231f2b', 14, 7);

  // Top & bottom recessed stone stringcourse trim
  px(ctx, 0, 0, w, 3, '#6e667d');
  px(ctx, 0, h - 3, w, 3, '#2d2836');

  // Room-appropriate exterior windows / arrow slits / ivy
  if (room.id === 'battlements' || room.id === 'ramparts') {
    // Tall stone curtain wall with crenellated top & watch slits
    for (let sx = 46; sx < w - 36; sx += 76) {
      px(ctx, sx, 34, 6, 26, '#1a1524');
      px(ctx, sx - 2, 43, 10, 4, '#1a1524');
    }
  } else if (room.id === 'solar') {
    // Grand mullioned Elizabethan leaded windows with warm candlelight glow
    for (const wx of [76, 178, 256]) {
      if (wx + 32 > w) continue;
      px(ctx, wx - 3, 22, 34, 44, '#362e3d');
      px(ctx, wx, 25, 28, 38, '#543b24');
      px(ctx, wx + 2, 27, 24, 34, '#c78c3a'); // warm candlelit glass
      px(ctx, wx + 13, 25, 2, 38, '#2d2533'); // mullion
      px(ctx, wx, 43, 28, 2, '#2d2533');
    }
  } else if (room.id === 'armoury' || room.id === 'kitchens' || room.id === 'barbican') {
    // Medieval recessed stone windows with iron bars
    for (let wx = 54; wx < w - 50; wx += 94) {
      px(ctx, wx - 2, 30, 26, 34, '#2f2a38');
      px(ctx, wx, 32, 22, 30, room.id === 'kitchens' ? '#a8652c' : '#2c2538');
      px(ctx, wx + 7, 32, 2, 30, '#3e3a47');
      px(ctx, wx + 14, 32, 2, 30, '#3e3a47');
      px(ctx, wx, 46, 22, 2, '#3e3a47');
    }
  } else if (room.id === 'courtyard') {
    // Arched Tudor garden wall with peeking moonlight & ivy
    for (let wx = 52; wx < w - 48; wx += 88) {
      px(ctx, wx, 24, 28, 42, '#1f2c42');
      px(ctx, wx + 13, 24, 2, 42, '#4c4557');
    }
  } else if (room.id === 'undercroft' || room.id === 'dungeon') {
    // Heavy Norman dungeon stonework + iron-grated cellar vents
    for (const wx of [62, 166]) {
      px(ctx, wx, 24, 24, 16, '#1c1824');
      for (let gx = wx + 4; gx < wx + 22; gx += 6) {
        px(ctx, gx, 24, 2, 16, '#525766');
      }
    }
  }

  // Subtle climbing ivy vines on exterior stonework
  if (room.id !== 'priest_hole') {
    for (let i = 0; i < 6; i++) {
      const ix = 16 + ((i * 53) % Math.max(20, w - 32));
      const iy = 6 + ((i * 19) % 24);
      px(ctx, ix, iy, 5, 4, '#28452c');
      px(ctx, ix + 3, iy + 4, 6, 4, '#365e38');
      px(ctx, ix + 1, iy + 8, 5, 4, '#28452c');
    }
  }

  roomFacadeCache.set(room.id, c);
  return c;
}

function drawRoomFacades(
  ctx: CanvasRenderingContext2D,
  alphas: Record<RoomId, number>,
  time: number
): void {
  for (const room of ROOMS) {
    // Outdoor sunlit Castle Grounds & Avon Island never get covered by indoor castle stonework!
    if (
      room.id === 'bailey' ||
      room.id === 'mill' ||
      room.id === 'west_grounds' ||
      room.id === 'hill_fort' ||
      room.id === 'farm' ||
      room.id === 'woods' ||
      room.id === 'island' ||
      room.id === 'market' ||
      room.id === 'guys_cliffe' ||
      room.id === 'leycester_hospital' ||
      room.id === 'st_marys' ||
      room.id === 'kenilworth_fields' ||
      room.id === 'kenilworth'
    ) {
      continue;
    }
    const alpha = alphas[room.id];
    if (alpha <= 0.01) continue;

    const { x, y, w, h } = room.bounds;
    const facade = getRoomFacadeCanvas(room);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(facade, x, y, w, h);

    // Subtle warm window flicker on undiscovered Tudor rooms
    if (room.id === 'solar' || room.id === 'kitchens') {
      const flick = 0.06 + Math.sin(time * 8 + x) * 0.03;
      ctx.fillStyle = `rgba(255, 200, 110, ${flick * alpha})`;
      ctx.fillRect(x + 40, y + 20, w - 80, h - 40);
    }
    ctx.restore();
  }
}

function drawInteriorScene(
  ctx: CanvasRenderingContext2D,
  id: InteriorId,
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
    // Dense vertical dark-oak half-timbering across both stories!
    for (let tx = 20; tx < 360; tx += 20) {
      px(ctx, tx, 194, 4, 246, '#2b1c14');
    }
    // Upper wooden gallery walkway & carved balustrade (y=384)
    px(ctx, 16, 384, 348, 8, '#4a2f1d');
    for (let gx = 80; gx < 310; gx += 12) {
      px(ctx, gx, 368, 3, 16, '#6e4526');
    }
    px(ctx, 76, 366, 236, 4, '#5c3920');
    // Heraldic Dudley & Warwick shields mounted along the gallery!
    for (const sx of [104, 184, 264]) {
      px(ctx, sx, 384, 16, 16, '#2b4d82');
      px(ctx, sx + 3, 387, 10, 10, '#f2c85b');
    }
    // Upper Tudor mullioned windows & sunlit archway exit
    for (const wx of [96, 176, 256]) {
      px(ctx, wx, 250, 28, 32, '#241a18');
      px(ctx, wx + 2, 252, 24, 28, '#f5d27a');
      px(ctx, wx + 13, 252, 2, 28, '#2b1c14');
    }
    px(ctx, 24, 392, 32, 48, '#87c4eb');
    px(ctx, 0, 440, 380, 18, '#6e645b'); // cobbled courtyard floor
    px(ctx, 144, 344, 100, 6, '#5c3920');
    // 1571 Brethren Charter & Silver Bear Badge gleaming on upper gallery!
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

  if (id === 'st_marys_chapel') {
    // Inside St Mary's & The Beauchamp Chapel (1464) — Vaulted stone, stained glass & Gilded Tomb!
    px(ctx, 0, 180, 380, 278, '#2b2622');
    px(ctx, 16, 194, 348, 246, '#423c36');
    // Vaulted Gothic stone ribs
    for (let ax = 64; ax < 340; ax += 84) {
      px(ctx, ax, 194, 8, 246, '#5c544b');
    }
    // Radiant Great East Stained-Glass Window casting jewel-toned light!
    px(ctx, 146, 214, 96, 108, '#1c1521');
    px(ctx, 152, 220, 84, 96, '#2b4d82');
    px(ctx, 168, 232, 52, 36, '#a82234');
    px(ctx, 182, 242, 24, 18, '#f5c851');
    px(ctx, 193, 220, 2, 96, '#1c1521');
    px(ctx, 152, 268, 84, 2, '#1c1521');
    // Coloured stained-glass light shaft across the chapel floor
    ctx.fillStyle = 'rgba(245, 200, 100, 0.12)';
    ctx.beginPath();
    ctx.moveTo(152, 316);
    ctx.lineTo(236, 316);
    ctx.lineTo(276, 440);
    ctx.lineTo(116, 440);
    ctx.closePath();
    ctx.fill();
    // Sunlit churchyard exit portal
    px(ctx, 24, 392, 32, 48, '#87c4eb');
    // Flagstone floor & Richard Beauchamp's Gilded Bronze Effigy Tomb (1464)!
    px(ctx, 0, 440, 380, 18, '#5c544b');
    px(ctx, 146, 406, 96, 34, '#6e655c'); // Purbeck marble chest tomb
    px(ctx, 150, 412, 88, 24, '#544d46');
    for (let wx = 156; wx < 232; wx += 14) {
      px(ctx, wx, 416, 6, 16, '#d9a441'); // gilded bronze weepers
    }
    px(ctx, 154, 398, 80, 8, '#f2c85b');  // gilded bronze knight effigy atop tomb!
    // Hanging Medieval Bell-Rope (x=306)
    px(ctx, 306, 194, 4, 224, '#d4bc8b');
    px(ctx, 303, 404, 10, 14, '#a82234'); // crimson wool sally grip!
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

function drawForecourtScene(
  ctx: CanvasRenderingContext2D,
  time: number,
  _flags: GameFlags
): void {
  // 1. Iconic Real-World Exterior Silhouette of WARWICK CASTLE standing BEHIND Pip (x=80..1100)!
  // A) Caesar's Tower (Far Left/West, x=80..186 — towering 147ft tri-lobed medieval stone tower!)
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

  // B) The Great Hall & State Apartments Range (x=182..492 — warm Warwick honey-sandstone & Gothic windows!)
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

  // C) The Grand Barbican Gatehouse (Center, x=492..616 — Twin projecting turrets & arched portcullis!)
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

  // E) Guy's Tower (Far Right/East, x=974..1100 — Iconic 12-sided 1394 stone tower!)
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
  // Actor in the Paper-Mâché Giant Dun Cow Mask charging playfully!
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

function drawForecourtHotspots(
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

function drawDay3PageantProps(
  ctx: CanvasRenderingContext2D,
  time: number,
  flags: GameFlags
): void {
  // 1. Royal Ring-Tilting Post in the Outer Bailey (x=1384, y=396)
  px(ctx, 1394, 396, 5, 44, '#5c3920');
  px(ctx, 1384, 398, 22, 4, '#7a4d2c');
  // Hanging golden tilting ring swinging gently
  const swing = Math.round(Math.sin(time * 3.5) * 1.5);
  px(ctx, 1388 + swing, 402, 1, 7, '#d9c5a0');
  px(ctx, 1385 + swing, 409, 7, 7, '#f2c85b');
  px(ctx, 1387 + swing, 411, 3, 3, '#2d4732');

  // 2. 1572 Floating River Avon Dragon Barge (sails away once the Day 3 party is over!)
  if (flags.day3Complete) return;
  const bob = Math.sin(time * 2.6) * 2;
  const bx = flags.launchedRiverPageant
    ? 1720 + Math.sin(time * 0.45) * 70
    : 1626;
  const by = 450 + bob;

  // Timber barge hull & gilded dragon prow
  px(ctx, bx, by, 48, 10, '#4a2b18');
  px(ctx, bx + 4, by - 2, 40, 4, '#784828');
  px(ctx, bx + 2, by + 2, 44, 3, '#a82234'); // royal crimson trim
  // Carved golden dragon head prow!
  px(ctx, bx + 46, by - 10, 7, 12, '#d9a441');
  px(ctx, bx + 51, by - 12, 6, 6, '#f2c85b');
  px(ctx, bx + 54, by - 11, 2, 2, '#d93848'); // ruby dragon eye
  // Mast
  px(ctx, bx + 23, by - 30, 3, 30, '#5c3920');

  // Crimson Dragon Sail (shown once rigged/launched)
  if (flags.foundSilkSail || flags.launchedRiverPageant) {
    px(ctx, bx + 11, by - 26, 26, 18, '#a82234');
    px(ctx, bx + 13, by - 24, 22, 14, '#c72c3f');
    px(ctx, bx + 19, by - 21, 10, 8, '#f2c85b'); // golden Tudor crest
  }

  // Glowing Brass Dragon Lantern on the prow
  if (flags.foundDragonLantern || flags.launchedRiverPageant) {
    const glow = 0.25 + Math.sin(time * 8) * 0.1;
    ctx.fillStyle = `rgba(255, 220, 110, ${glow})`;
    ctx.beginPath();
    ctx.arc(bx + 49, by - 14, 10, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, bx + 47, by - 17, 5, 6, '#ffdf73');
    px(ctx, bx + 48, by - 16, 3, 4, '#ffffff');
  }

  // Celebratory sparkling fountain once launched!
  if (flags.launchedRiverPageant) {
    for (let s = 0; s < 4; s++) {
      const spX = bx + 24 + Math.cos(time * 5 + s * 1.6) * 14;
      const spY = by - 32 - ((time * 24 + s * 9) % 18);
      px(ctx, spX, spY, 2, 2, s % 2 === 0 ? '#ffdf73' : '#ff7b54');
    }
  }
}

function drawBallDecorations(ctx: CanvasRenderingContext2D, time: number): void {
  // Warm golden candlelight glow & twin Tudor chandeliers in the Great Hall (x=422..748, y=212..320)
  const glow = 0.14 + Math.sin(time * 4) * 0.03;
  ctx.fillStyle = `rgba(255, 210, 110, ${glow})`;
  ctx.fillRect(422, 212, 326, 108);

  // Festive crimson & gold bunting garlands strung across the Great Hall ceiling
  const colors = ['#f2c85b', '#c92a3e', '#f2e6cf', '#3b6cb7'];
  for (let i = 0; i < 16; i++) {
    const bx = 434 + i * 19;
    const sag = Math.round(Math.sin((i / 15) * Math.PI) * 6);
    px(ctx, bx, 216 + sag, 10, 5, colors[i % colors.length]);
  }

  // Twin wrought-iron & gold candle chandeliers
  for (const cx of [520, 646]) {
    px(ctx, cx - 1, 212, 2, 18, '#8a6936');
    px(ctx, cx - 18, 229, 36, 3, '#c79b42');
    for (const off of [-14, -5, 5, 14]) {
      px(ctx, cx + off - 1, 224, 2, 5, '#fff8e0');
      const flick = Math.sin(time * 12 + cx + off) > 0 ? 0 : 1;
      px(ctx, cx + off - 1, 220 + flick, 2, 4, '#ffcf54');
      px(ctx, cx + off, 221 + flick, 1, 2, '#ffffff');
    }
  }
}

function drawCutawayLabels(
  ctx: CanvasRenderingContext2D,
  flags: GameFlags,
  alphas: Record<RoomId, number>
): void {
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  for (const room of ROOMS) {
    if (room.id === 'priest_hole' && !flags.unlockedGrate) continue;
    if (room.id === 'kingmaker_vault' && !flags.openedVaultWall) continue;
    const cx = room.bounds.x + room.bounds.w / 2;
    const cy = room.bounds.y + 18;
    const isHidden = alphas[room.id] > 0.5;
    const label = isHidden ? '??? UNEXPLORED ???' : room.name.toUpperCase();
    const tw = ctx.measureText(label).width + 12;
    px(ctx, cx - tw / 2, cy - 10, tw, 14, 'rgba(18, 12, 22, 0.88)');
    ctx.strokeStyle = isHidden ? '#6c6278' : '#b88446';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - tw / 2 + 0.5, cy - 9.5, tw - 1, 13);
    ctx.fillStyle = isHidden ? '#b5a8c4' : '#f5c851';
    ctx.fillText(label, cx, cy);
  }
}
