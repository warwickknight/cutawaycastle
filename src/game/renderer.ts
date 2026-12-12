import {
  CASTLE_BOTTOM,
  CASTLE_LEFT,
  CASTLE_RIGHT,
  CASTLE_TOP,
  FORECOURT_NPCS,
  HOTSPOTS,
  PLATFORMS,
  PRESSURE_PLATES,
  ROOMS,
  SILVER_GROATS,
  LEYCESTER_GALLERY_STAIR,
  SLINGSHOT_TARGETS,
  STAIRCASES,
  STMARYS_CRYPT_STAIR,
  WORLD_HEIGHT,
  WORLD_MIN_X,
  WORLD_WIDTH,
} from './world';
import { drawCharacter } from './sprites';
import { drawInteriorScene } from './interiors';
import { drawStaticRoomDecor } from './rendering/decor';
import { drawForecourtHotspots, drawForecourtScene } from './rendering/forecourt';
import { drawAshlarBlockArea, px } from './rendering/primitives';
import { HISTORY_CARDS } from './story';
import { Firework, GameFlags, InteriorId, NPC, PebbleProjectile, PlayerState, PushCrate, RoomDef, RoomId, Staircase, WildlifeAnimal } from './types';

const HI_SCALE = 2; // 2x pixel density (1680x1000 crisp pixel art)

// Cached static castle masonry/woodwork canvas for locked 60fps on mobile
let staticCastleCache: HTMLCanvasElement | null = null;
// Cached exterior stone facades for undiscovered rooms (peels away smoothly on visit!)
const roomFacadeCache = new Map<RoomId, HTMLCanvasElement>();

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
      moving: Math.abs(state.player.vx) > 6 || (state.player.onStairs && Math.abs(state.player.vy) > 6),
      jumping: !state.player.onGround && !state.player.onStairs,
      onStairs: state.player.onStairs,
      crouching: state.player.crouching,
      outfit: state.flags.equippedOutfit,
      ridingPony: false,
    });

    if (state.activeInterior === 'st_marys_chapel' && !state.player.onStairs) {
      drawStairHint(ctx, state.player, state.time, [STMARYS_CRYPT_STAIR]);
    } else if (state.activeInterior === 'leycester_courtyard' && !state.player.onStairs) {
      drawStairHint(ctx, state.player, state.time, [LEYCESTER_GALLERY_STAIR]);
    }

    if (state.nearbyTarget) {
      const halfViewW = canvasWidth / (2 * state.zoom);
      drawPromptBubble(
        ctx,
        state.nearbyTarget.x,
        state.nearbyTarget.y,
        state.nearbyTarget.label,
        state.time,
        state.cameraX - halfViewW,
        state.cameraX + halfViewW
      );
    }
    ctx.restore();
    return;
  }

  const playerCenterX = state.player.x + state.player.w / 2;
  const isInsideCastle =
    !state.onForecourt &&
    !state.showFullCutaway &&
    playerCenterX >= CASTLE_LEFT &&
    playerCenterX <= CASTLE_RIGHT;
  const showCastleExterior =
    !state.showFullCutaway &&
    (state.onForecourt ||
      (state.flags.isMorning && (playerCenterX < CASTLE_LEFT || playerCenterX > CASTLE_RIGHT)));

  // Sky backdrop: Containerised dark cutaway frame when inside Warwick Castle, sunlit/twilight sky outdoors!
  const isDaylight = state.flags.isMorning && !state.flags.isBallNight;
  if (isInsideCastle) {
    ctx.fillStyle = '#120d16';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  } else {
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
  }

  ctx.save();
  ctx.translate(Math.round(canvasWidth / 2), Math.round(canvasHeight / 2));
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-Math.round(state.cameraX), -Math.round(state.cameraY));

  if (isInsideCastle) {
    // Clip strictly to Warwick Castle's own cutaway container (just like St Mary's Church & interiors!)
    ctx.beginPath();
    ctx.rect(56, 0, 1068, WORLD_HEIGHT);
    ctx.clip();
    // Draw sky only above the open-air battlements inside the castle bounds
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 212);
    if (isDaylight) {
      skyGrad.addColorStop(0, '#3a78bd');
      skyGrad.addColorStop(1, '#8cc8eb');
    } else {
      skyGrad.addColorStop(0, '#0f0b1c');
      skyGrad.addColorStop(1, '#2b1d3d');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(56, 0, 1068, 212);
    drawAnimatedSky(ctx, state.time, isDaylight);
  } else {
    // Animated sky elements (stars/moon on Day 1 & Ball Night, golden sun & white clouds on Day 2)
    drawAnimatedSky(ctx, state.time, isDaylight);
    drawAmbientBirds(ctx, state.time, isDaylight);
  }

  // Blit pre-baked 2x high-res cutaway castle architecture & staircases
  const castleBg = getStaticCastleCanvas();
  ctx.drawImage(castleBg, WORLD_MIN_X, 0, WORLD_WIDTH - WORLD_MIN_X, WORLD_HEIGHT);

  // When containerised inside the Castle, mask the outdoor river below Peacock Courtyard (x=762..1124)
  if (isInsideCastle) {
    px(ctx, 762, 452, 362, WORLD_HEIGHT - 452, '#120d16');
  }

  // Animated River Avon shimmer & reflections (outdoors only)
  if (!isInsideCastle) {
    drawAnimatedRiver(ctx, state.time, isDaylight);
  }

  // Festive candlelit chandeliers & golden bunting inside the Great Hall during the Queen's Ball!
  if (state.flags.isBallNight) {
    drawBallDecorations(ctx, state.time);
  }

  // Dynamic Royal River Avon Boat & Day 3 outdoor props (outdoors only)
  if (!isInsideCastle) {
    drawRiverBoat(ctx, state.boatX, state.time, state.sailing);
    if (state.flags.isDay3) {
      drawDay3PageantProps(ctx, state.time, state.flags);
    }
  }

  // Dynamic room decor (hearth flames, forge fire, cauldron steam, swinging bell, torches, light shafts)
  for (const room of ROOMS) {
    if (showCastleExterior && room.bounds.x >= CASTLE_LEFT && room.bounds.x < CASTLE_RIGHT) continue;
    drawAnimatedRoomDecor(ctx, room, state.time, state.flags);
  }

  if (showCastleExterior) {
    // Realistic Warwick Castle Exterior, Courtyard, Stables, Stage & Live Jousting Arena!
    drawForecourtScene(ctx, state.time, state.flags);
    if (state.onForecourt) {
      drawHistoryScrolls(ctx, state.collectedHistoryIds, state.time, true);
      drawSilverGroats(ctx, state.collectedGroatIds, state.time, true);
    }
    drawForecourtHotspots(ctx, state.flags, state.time);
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
  }

  // Interactive hotspots (skip castle-interior hotspots when showing Castle exterior!)
  drawHotspots(ctx, state.flags, state.time, showCastleExterior);

  // Queen Elizabeth I's Gilded Royal Carriage & Tournament Bunting in Outer Bailey
  if (state.flags.isMorning && !isInsideCastle) {
    drawTournamentBunting(ctx, state.time);
  }
  if (!isInsideCastle) {
    if (state.flags.day2Complete && !state.flags.kenilworthComplete) {
      drawRoyalCarriage(ctx, state.time, 1192);
    } else if (state.flags.kenilworthComplete) {
      drawRoyalCarriage(ctx, state.time, 4324);
    }
  }

  // Collectible 1572 Warwick Historical Fact Scrolls & Tudor Silver Groats
  if (!state.onForecourt) {
    drawHistoryScrolls(ctx, state.collectedHistoryIds, state.time, false, showCastleExterior);
    drawSilverGroats(ctx, state.collectedGroatIds, state.time, false, showCastleExterior);
  }
  if (state.flags.isMorning && !isInsideCastle) {
    drawSlingshotTargets(ctx, state.flags, state.time);
  }
  drawPebbles(ctx, state.pebbles);

  // High-res 16-bit NPCs (includes neighboring Outer Bailey & West Rose Gardens NPCs when standing near Forecourt edges!)
  for (const npc of state.npcs) {
    if (showCastleExterior && npc.x >= CASTLE_LEFT && npc.x <= CASTLE_RIGHT) continue;
    if (isInsideCastle && (npc.x < CASTLE_LEFT || npc.x > CASTLE_RIGHT)) continue;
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

    // Master Rowan live archery routine: draw longbow -> loose arrow into bullseye -> walk over & collect -> walk back!
    if (npc.id === 'archer') {
      const arch = getArcherCycle(state.time);
      drawCharacter(ctx, 'archer', {
        x: arch.x,
        y: npc.y,
        facing: arch.facing,
        animTime: state.time * (arch.moving ? 1.5 : 0.8),
        moving: arch.moving,
      });
      drawArcherBowAndArrow(ctx, arch, state.time);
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
  if (state.flags.isMorning && !isInsideCastle) {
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

  // Occasional subtle ambient Tudor chatter above NPCs in the active room (only inside Castle/Grounds)
  const halfViewW = canvasWidth / (2 * state.zoom);
  const viewMinX = state.cameraX - halfViewW;
  const viewMaxX = state.cameraX + halfViewW;
  if (!state.showFullCutaway && !state.onForecourt) {
    drawNpcChatter(ctx, state.npcs, state.roomFacadeAlpha, state.nearbyTarget, state.time, state.flags, viewMinX, viewMaxX);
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
  if (!showCastleExterior || state.showFullCutaway) {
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
      state.time,
      viewMinX,
      viewMaxX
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
  const by = 442 + bob;

  // Water ripples under keel (aligned with y=454 River Avon waterline!)
  px(ctx, bx - 4, 456, 60, 2, 'rgba(196, 240, 255, 0.55)');
  if (sailing) {
    px(ctx, bx - 12, 455, 14, 2, 'rgba(255, 255, 255, 0.72)');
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


function drawStaticCastleShell(ctx: CanvasRenderingContext2D): void {
  // Left & right solid exterior fortress walls in warm Warwick honey-sandstone
  drawAshlarBlockArea(ctx, 64, 76, 16, 496, '#877660', '#9e8b72', '#6e5f4d', '#453b30', 8, 6);
  drawAshlarBlockArea(ctx, 1100, 76, 16, 376, '#877660', '#9e8b72', '#6e5f4d', '#453b30', 8, 6);

  // Turret crowns & machicolations
  px(ctx, 60, 68, 24, 9, '#9c8970');
  px(ctx, 60, 68, 24, 2, '#bda88b');
  px(ctx, 1096, 68, 24, 9, '#9c8970');
  px(ctx, 1096, 68, 24, 2, '#bda88b');

  // Detailed Battlement Crenellations along Guy's Tower (left) AND Barbican Ramparts (right)!
  for (let cx = 60; cx <= 398; cx += 22) {
    drawAshlarBlockArea(ctx, cx, 77, 13, 15, '#948168', '#ab977a', '#7a6953', '#473d31', 6, 5);
    px(ctx, cx - 1, 76, 15, 2, '#c4b092');
  }
  for (let cx = 762; cx <= 1094; cx += 22) {
    drawAshlarBlockArea(ctx, cx, 77, 13, 15, '#948168', '#ab977a', '#7a6953', '#473d31', 6, 5);
    px(ctx, cx - 1, 76, 15, 2, '#c4b092');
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
  ctx.strokeStyle = '#b39f82';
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
    // Open-air sunlit outdoor areas (sky shines straight through â€” no giant stone wall!)
    if (room.id === 'bailey') {
      // Ethelfleda's Mound (914 AD Saxon-Norman flat-topped grassy Motte hill — plateau seamlessly meets y=358!)
      for (let mx = 0; mx <= 140; mx += 2) {
        const worldX = 1278 + mx;
        // Flat summit plateau across x=1314..1390 (mx=36..112), smooth curved slopes on left & right!
        let mh = 82;
        if (mx < 36) {
          mh = Math.sin((mx / 36) * (Math.PI / 2)) * 82;
        } else if (mx > 112) {
          mh = Math.cos(((mx - 112) / 28) * (Math.PI / 2)) * 82;
        }
        const topY = Math.round(440 - mh);
        px(ctx, worldX, topY, 3, 440 - topY, '#294f2e');
        px(ctx, worldX, topY, 3, Math.min(18, 440 - topY), '#386b3a');
        px(ctx, worldX, topY, 3, 4, '#52914c');
        if (mx % 8 === 0 && mh > 18) {
          px(ctx, worldX, topY + 12 + (mx % 16), 4, 2, '#1f3d23'); // subtle turf contour shadow
        }
      }
      // Natural limestone outcrops & wildflowers embedded in Ethelfleda's Mound slope
      px(ctx, 1300, 404, 14, 7, '#6b656e');
      px(ctx, 1302, 403, 10, 3, '#8a828e');
      px(ctx, 1368, 392, 16, 8, '#6b656e');
      px(ctx, 1370, 391, 11, 3, '#8a828e');
      for (const [fx, fy, fc] of [
        [1308, 386, '#f5e076'],
        [1326, 374, '#f7f2dc'],
        [1352, 380, '#f5e076'],
        [1378, 372, '#f29cb0'],
        [1396, 398, '#f7f2dc'],
      ] as [number, number, string][]) {
        px(ctx, fx, fy, 2, 2, fc);
      }
      // Low Saxon timber lookout fence along summit edge & tall grounded banner pole at x=1372!
      for (let pxX = 1318; pxX <= 1364; pxX += 11) {
        px(ctx, pxX, 349, 3, 10, '#5c3b22');
        px(ctx, pxX, 349, 3, 2, '#855835');
      }
      px(ctx, 1317, 352, 50, 2, '#734a2b');
      // Tall grounded timber tournament banner standard planted firmly into Ethelfleda's Mound!
      px(ctx, 1371, 322, 4, 38, '#54351e');
      px(ctx, 1372, 322, 2, 38, '#7d5230');
      px(ctx, 1369, 319, 8, 4, '#d9a43b'); // gilded finial spearhead
      px(ctx, 1360, 332, 26, 3, '#6b4326'); // carved wooden cross-arm for banner & bunting!
      // Low warm Warwick sandstone bailey kerb wall (matches Castle East Gate & Outer Royal Gate!)
      drawAshlarBlockArea(ctx, x, 428, w, 12, '#877660', '#9e8b72', '#6e5f4d', '#453b30', 12, 6);
    } else if (room.id === 'mill') {
      // Timber wharf pilings along the Avon Mill
      px(ctx, x, 432, w, 8, '#6e472b');
      px(ctx, x, 432, w, 2, '#9c6840');
      for (let wx = x + 14; wx < x + w - 10; wx += 36) {
        px(ctx, wx, 438, 6, 20, '#4a2e1b');
      }
    } else if (room.id === 'west_grounds') {
      // Low warm Warwick sandstone garden wall & blooming rose hedges
      drawAshlarBlockArea(ctx, x, 426, w, 14, '#877660', '#9e8b72', '#6e5f4d', '#453b30', 12, 6);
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
      // Low Tudor cobblestone town curbing along the street â€” open sky above!
      drawAshlarBlockArea(ctx, x + 4, 430, w - 8, 10, '#625b69', '#756e7d', '#4b4552', '#2e2a33', 10, 5);
    } else if (room.id === 'guys_cliffe' || room.id === 'kenilworth') {
      // Low natural grass/moss riverbank verge â€” open sky above!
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

  // Draw static high-res room furniture & landmark decor
  drawStaticRoomDecor(ctx, room);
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
    } else if (p.style === 'branch') {
      // Natural gnarled oak/willow tree branch with bark shading & leaf tufts!
      px(ctx, p.x + 3, p.y + 1, p.w - 6, 4.5, '#4a2f1d');
      px(ctx, p.x + 5, p.y, p.w - 10, 2, '#734b2e'); // sunlit upper bark
      px(ctx, p.x + 1, p.y + 2, 4, 2.5, '#593923'); // tapered left twig
      px(ctx, p.x + p.w - 5, p.y + 2, 4, 2.5, '#593923'); // tapered right twig
      // Subtle bark knots & emerald leaf clusters sprouting along the bough
      for (let lx = p.x + 8; lx < p.x + p.w - 12; lx += 20) {
        px(ctx, lx, p.y - 2, 8, 3, '#2d6b38');
        px(ctx, lx + 2, p.y - 3, 5, 2, '#479452');
        px(ctx, lx + 9, p.y + 4, 6, 3, '#24572d');
      }
    } else if (p.style === 'roof_eave') {
      // Sloped terracotta Tudor house eave / small roof overhang with timber brackets!
      px(ctx, p.x + 2, p.y - 2, p.w - 4, 3, '#7a332a'); // upper tile course
      px(ctx, p.x, p.y, p.w, 3.5, '#964035'); // lower shingle eave
      for (let sx = p.x + 4; sx < p.x + p.w - 4; sx += 8) {
        px(ctx, sx, p.y, 4, 3, '#ab4d40'); // individual terracotta tiles
      }
      px(ctx, p.x + 1, p.y + 3.5, p.w - 2, 2.5, '#3d2518'); // dark oak fascia beam
      // Carved wooden support brackets underneath
      px(ctx, p.x + 8, p.y + 6, 4, 4, '#4d2f1c');
      px(ctx, p.x + p.w - 12, p.y + 6, 4, 4, '#4d2f1c');
    } else if (p.style === 'window_ledge') {
      // Carved stone/timber window sill or balcony ledge supported by sculpted corbels!
      px(ctx, p.x - 1, p.y, p.w + 2, 2.5, '#b5ac9c'); // crisp top sill highlight
      px(ctx, p.x, p.y + 2.5, p.w, 3, '#787064');     // molded sill body
      px(ctx, p.x + 1, p.y + 5.5, p.w - 2, 1.5, '#47423c');
      // Sculpted stone corbel brackets underneath
      for (let cx = p.x + 8; cx < p.x + p.w - 8; cx += Math.max(22, Math.floor((p.w - 16) / 2))) {
        px(ctx, cx, p.y + 6, 5, 5, '#635c52');
        px(ctx, cx + 1, p.y + 10, 3, 2, '#47423c');
      }
    } else if (p.style === 'awning') {
      // Striped scalloped Tudor market stall / pavilion canvas awning!
      for (let ax = p.x; ax < p.x + p.w; ax += 8) {
        const aw = Math.min(8, p.x + p.w - ax);
        const isAlt = Math.floor((ax - p.x) / 8) % 2 === 0;
        px(ctx, ax, p.y, aw, 4.5, isAlt ? '#a82834' : '#f2e6cf');
        px(ctx, ax, p.y, aw, 1.5, isAlt ? '#c93846' : '#ffffff');
        // Scalloped fabric fringe tab
        px(ctx, ax + 1, p.y + 4.5, Math.max(2, aw - 2), 2, isAlt ? '#7a1b24' : '#d9caa8');
      }
    } else if (p.style === 'grass_ledge') {
      if (p.y >= 404) {
        // Low riverbank / island mossy earth & boulder mound anchored all the way to the ground (y=440)!
        const dropH = Math.max(8, 440 - p.y);
        px(ctx, p.x - 4, p.y + 4, p.w + 8, dropH - 4, '#4b4752'); // mossy boulder base
        px(ctx, p.x, p.y + 2, p.w, dropH - 2, '#5c5763');
        px(ctx, p.x + 2, p.y + 6, p.w - 4, dropH - 8, '#3d3942');
        px(ctx, p.x - 2, p.y, p.w + 4, 4, '#3b733c');             // lush mossy turf cap
        px(ctx, p.x, p.y, p.w, 2, '#599c56');
      } else {
        // Hillside turf terrace step embedded naturally into the mound/hill slope (no floating block!)
        px(ctx, p.x + 2, p.y + 2, p.w - 4, 3, '#3b2b1d');         // tucked timber/earth retaining lip
        px(ctx, p.x, p.y, p.w, 2.5, '#468245');                   // blended grass tread
        px(ctx, p.x + 2, p.y, p.w - 4, 1.5, '#63ab5e');
        for (let sx = p.x + 8; sx < p.x + p.w - 8; sx += 16) {
          px(ctx, sx, p.y + 2, 3, 4, '#543822');                  // wooden terrace stakes
        }
      }
    } else if (p.style === 'hay') {
      // Soft rounded golden haystack / straw bale top!
      px(ctx, p.x + 3, p.y, p.w - 6, 2.5, '#e8c56b');
      px(ctx, p.x + 1, p.y + 2, p.w - 2, 3.5, '#c9a049');
      px(ctx, p.x + 4, p.y + 5, p.w - 8, 1.5, '#9c7830');
    } else if (p.style === 'sandstone') {
      // Layered warm Warwickshire sandstone cliff terrace (Guy's Cliffe)!
      px(ctx, p.x, p.y, p.w, 2, '#c99b6b');
      px(ctx, p.x + 1, p.y + 2, p.w - 2, 3.5, '#9e6f46');
      px(ctx, p.x + 3, p.y + 5.5, p.w - 6, 2, '#6e4a2c');
      for (let sx = p.x + 10; sx < p.x + p.w - 10; sx += 18) {
        px(ctx, sx, p.y, 6, 1.5, '#3d7042'); // tiny cliff-moss tufts
      }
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

function drawHotspots(
  ctx: CanvasRenderingContext2D,
  flags: GameFlags,
  time: number,
  skipCastleInterior = false
): void {
  const bob = Math.round(Math.sin(time * 4.5) * 1.5);

  for (const h of HOTSPOTS) {
    if (skipCastleInterior && h.x >= CASTLE_LEFT && h.x <= CASTLE_RIGHT) continue;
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
      // Ornate Warwick sandstone archway gate piers & crenellated stone lintel (x=1378..1418)
      drawAshlarBlockArea(ctx, h.x - 6, h.y - 12, 10, 56, '#877660', '#9e8b72', '#6e5f4d', '#453b30', 6, 6);
      drawAshlarBlockArea(ctx, h.x + 24, h.y - 12, 10, 56, '#877660', '#9e8b72', '#6e5f4d', '#453b30', 6, 6);
      // Stone archway lintel & crenellations
      drawAshlarBlockArea(ctx, h.x - 8, h.y - 18, 44, 12, '#917f68', '#a8947a', '#756653', '#453b30', 8, 6);
      for (let cx = h.x - 8; cx <= h.x + 28; cx += 11) {
        px(ctx, cx, h.y - 24, 7, 6, '#a38f74');
        px(ctx, cx, h.y - 24, 7, 2, '#bfb095');
      }
      // Warwick crimson-and-gold keystone shield
      px(ctx, h.x + 10, h.y - 16, 8, 8, '#a82234');
      px(ctx, h.x + 12, h.y - 14, 4, 4, '#f5c851');
      // Arched gateway opening
      px(ctx, h.x + 4, h.y - 6, 20, 50, '#1c151f');
      if (fixed) {
        // Repaired: iron-studded oak doors swung neatly open + raised portcullis teeth + warm gate lantern!
        px(ctx, h.x + 4, h.y - 2, 5, 46, '#6e4526');
        px(ctx, h.x + 19, h.y - 2, 5, 46, '#6e4526');
        for (let tx = h.x + 6; tx < h.x + 22; tx += 4) {
          px(ctx, tx, h.y - 6, 2, 7, '#7e8a9c');
        }
        // Warm glowing pier lantern confirming the Royal Gate is repaired & open!
        const lGlow = Math.sin(time * 8) > 0 ? '#fff2a6' : '#f5c851';
        px(ctx, h.x - 3, h.y + 4, 4, 6, '#3b291a');
        px(ctx, h.x - 2, h.y + 5, 2, 4, lGlow);
      } else {
        // Broken: jammed oak gate leaves with iron straps, crooked cross-beam & dangling snapped winch chain!
        px(ctx, h.x + 4, h.y - 2, 20, 46, '#4d2f1c');
        px(ctx, h.x + 6, h.y, 7, 42, '#5e3a22');
        px(ctx, h.x + 15, h.y + 1, 7, 41, '#54331d');
        // Iron strap hinges & crooked wooden cross-bar
        px(ctx, h.x + 4, h.y + 8, 20, 3, '#383d47');
        px(ctx, h.x + 4, h.y + 28, 20, 3, '#383d47');
        px(ctx, h.x + 5, h.y + 16, 18, 4, '#7a4b29');
        // Dangling broken winch chain & subtle amber pulse on the missing pin socket
        px(ctx, h.x + 13, h.y - 4, 2, 12, '#8b95a6');
        const pulse = Math.sin(time * 5) > 0 ? '#f5c851' : '#d96b38';
        px(ctx, h.x + 12, h.y + 17, 4, 4, pulse);
      }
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
      // Paper-mÃ¢chÃ© Giant Dun Cow theatre mask!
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

function getArcherCycle(time: number): {
  x: number;
  facing: 1 | -1;
  moving: boolean;
  phase: 'aim' | 'flight' | 'stuck' | 'walk_to' | 'pull' | 'walk_back';
  t: number;
} {
  const cyc = time % 5.4;
  if (cyc < 1.3) {
    return { x: 1294, facing: 1, moving: false, phase: 'aim', t: cyc / 1.3 };
  }
  if (cyc < 1.75) {
    return { x: 1294, facing: 1, moving: false, phase: 'flight', t: (cyc - 1.3) / 0.45 };
  }
  if (cyc < 2.8) {
    return { x: 1294, facing: 1, moving: false, phase: 'stuck', t: (cyc - 1.75) / 1.05 };
  }
  if (cyc < 3.75) {
    const p = (cyc - 2.8) / 0.95;
    return { x: 1294 + p * 38, facing: 1, moving: true, phase: 'walk_to', t: p };
  }
  if (cyc < 4.2) {
    return { x: 1332, facing: 1, moving: false, phase: 'pull', t: (cyc - 3.75) / 0.45 };
  }
  const p = (cyc - 4.2) / 1.2;
  return { x: 1332 - p * 38, facing: -1, moving: true, phase: 'walk_back', t: p };
}

function drawArcherBowAndArrow(
  ctx: CanvasRenderingContext2D,
  arch: ReturnType<typeof getArcherCycle>,
  time: number
): void {
  // Draw Master Rowan's Tudor yew longbow when aiming / shooting
  if (arch.phase === 'aim' || arch.phase === 'flight') {
    const bx = Math.round(arch.x + 7);
    const by = 420;
    // Curved yew bow stave
    px(ctx, bx, by - 8, 2, 16, '#8a582c');
    px(ctx, bx - 1, by - 9, 2, 3, '#b57b43');
    px(ctx, bx - 1, by + 6, 2, 3, '#b57b43');
    // Pulled bowstring (taut during aim, straight on release!)
    const pull = arch.phase === 'aim' ? Math.round(arch.t * 4) : 0;
    ctx.strokeStyle = '#e8dcc4';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by - 8);
    ctx.lineTo(bx - 1 - pull, by);
    ctx.lineTo(bx, by + 8);
    ctx.stroke();
    // Nocked arrow being drawn back!
    if (arch.phase === 'aim') {
      px(ctx, bx - 1 - pull, by - 0.5, 11, 1.5, '#d9b57e');
      px(ctx, bx + 9 - pull, by - 1, 2, 2.5, '#d5e0ed'); // steel arrowhead
      px(ctx, bx - 2 - pull, by - 1.5, 3, 3, '#f5f2e6'); // white goose-feather fletching
    }
  }

  // Arrow flying smoothly into the Tudor Archery Target bullseye (x=1350, y=420)!
  if (arch.phase === 'flight') {
    const ax = 1304 + arch.t * 46;
    const ay = 420 - Math.sin(arch.t * Math.PI) * 4;
    px(ctx, ax - 8, ay - 0.5, 11, 1.5, '#d9b57e');
    px(ctx, ax + 2, ay - 1, 2.5, 2.5, '#d5e0ed');
    px(ctx, ax - 10, ay - 1.5, 3, 3, '#f5f2e6');
  } else if (arch.phase === 'stuck' || arch.phase === 'walk_to') {
    // Arrow embedded in the target bullseye with subtle impact quiver!
    const quiver = arch.phase === 'stuck' && arch.t < 0.25 ? Math.round(Math.sin(time * 48) * 1) : 0;
    px(ctx, 1341, 419.5 + quiver * 0.4, 10, 1.5, '#d9b57e');
    px(ctx, 1339, 418.5 + quiver * 0.6, 3, 3, '#f5f2e6');
    // Tiny golden impact spark right on hit!
    if (arch.phase === 'stuck' && arch.t < 0.18) {
      px(ctx, 1350, 417, 2, 2, '#fff4a3');
      px(ctx, 1352, 421, 2, 2, '#f5c851');
    }
  } else if (arch.phase === 'pull' || arch.phase === 'walk_back') {
    // Arrow held in Rowan's hand as he pulls it free and walks back to his mark!
    const hx = arch.facing === 1 ? arch.x + 5 : arch.x - 11;
    px(ctx, hx, 424, 9, 1.5, '#d9b57e');
    px(ctx, hx + (arch.facing === 1 ? 0 : 7), 423, 2.5, 3, '#f5f2e6');
  }
}

function drawTournamentBunting(ctx: CanvasRenderingContext2D, time: number): void {
  // Anchored festive bunting in two catenary arcs:
  // Arc 1: Castle East Gate wall bracket (1105, 344) -> Pavilion peak finial (1269, 346)
  // Arc 2: Pavilion peak finial (1269, 346) -> Ethelfleda's Mound timber banner pole (1372, 334)
  const colors = ['#a82834', '#f5c851', '#2b589c', '#f5c851'];

  // Carved oak wall bracket & iron ring flush on the outer Castle East Gate wall (x=1116)
  px(ctx, 1112, 342, 6, 4, '#54351e');
  px(ctx, 1116, 343, 3, 3, '#8f99a8');

  const drawBuntingArc = (x1: number, y1: number, x2: number, y2: number, count: number, maxSag: number, seed: number) => {
    const step = (x2 - x1) / count;
    for (let i = 0; i < count; i++) {
      const t0 = i / count;
      const t1 = (i + 1) / count;
      const tm = (t0 + t1) / 2;
      const sx0 = x1 + i * step;
      const sy0 = y1 + (y2 - y1) * t0 + Math.sin(t0 * Math.PI) * maxSag;
      const sy1 = y1 + (y2 - y1) * t1 + Math.sin(t1 * Math.PI) * maxSag;
      const sym = y1 + (y2 - y1) * tm + Math.sin(tm * Math.PI) * maxSag;
      const sway = Math.round(Math.sin(time * 4 + (i + seed) * 0.7) * 1);
      // Crisp rope segment connecting anchor-to-anchor
      px(ctx, sx0, (sy0 + sy1) / 2, step + 1, 1.5, '#5e3c24');
      // Pennant triangle hanging cleanly from rope
      const col = colors[(i + seed) % colors.length];
      px(ctx, sx0 + step * 0.25 + sway, sym + 1, 7, 5, col);
      px(ctx, sx0 + step * 0.25 + 2 + sway, sym + 6, 3, 3, col);
    }
  };

  drawBuntingArc(1118, 344, 1269, 346, 8, 12, 0);
  drawBuntingArc(1269, 346, 1372, 334, 5, 9, 8);

  // Fluttering Warwick crimson-and-gold banner hanging from the Mound standard cross-arm (x=1372, y=335)!
  const bWave = Math.round(Math.sin(time * 3.2) * 1.5);
  px(ctx, 1365, 335, 16, 22, '#a82834');
  px(ctx, 1367, 335, 12, 20, '#c4323f');
  px(ctx, 1369 + bWave, 339, 8, 10, '#f5c851');
  px(ctx, 1367, 357, 12, 4, '#a82834');
  px(ctx, 1371, 361, 4, 3, '#a82834');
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

function drawStairHint(
  ctx: CanvasRenderingContext2D,
  p: PlayerState,
  time: number,
  stairs: Staircase[] = STAIRCASES
): void {
  const pxCenter = p.x + p.w / 2;
  const pyBot = p.y + p.h;
  const bob = Math.sin(time * 6) * 1.5;

  for (const s of stairs) {
    if (Math.abs(pxCenter - s.bottomX) <= 20 && Math.abs(pyBot - s.bottomY) <= 10) {
      drawMiniBadge(ctx, s.bottomX, s.bottomY - 28 + bob, '\u25B2 Stairs');
      return;
    }
    if (Math.abs(pxCenter - s.topX) <= 22 && Math.abs(pyBot - s.topY) <= 10) {
      drawMiniBadge(ctx, s.topX, s.topY - 28 + bob, '\u25BC Stairs');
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
  onlyForecourt = false,
  skipCastleInterior = false
): void {
  for (const card of HISTORY_CARDS) {
    if (collected.has(card.id)) continue;
    const isForecourt = card.roomId === 'forecourt';
    if (isForecourt !== onlyForecourt) continue;
    if (skipCastleInterior && card.x >= CASTLE_LEFT && card.x <= CASTLE_RIGHT) continue;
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
  onlyForecourt = false,
  skipCastleInterior = false
): void {
  for (const g of SILVER_GROATS) {
    if (collected.has(g.id)) continue;
    const isForecourt = g.roomId === 'forecourt';
    if (isForecourt !== onlyForecourt) continue;
    if (skipCastleInterior && g.x >= CASTLE_LEFT && g.x <= CASTLE_RIGHT) continue;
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

function wrapTwoLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  if (ctx.measureText(text).width <= maxWidth) return [text];
  const words = text.split(' ');
  if (words.length < 2) return [text];
  let bestIdx = 1;
  let bestMax = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(' ');
    const l2 = words.slice(i).join(' ');
    const m = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width);
    if (m < bestMax) {
      bestMax = m;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
}

function drawNpcChatter(
  ctx: CanvasRenderingContext2D,
  npcs: NPC[],
  alphas: Record<RoomId, number>,
  nearby: { x: number; y: number; label: string } | null,
  time: number,
  flags: GameFlags,
  viewMinX?: number,
  viewMaxX?: number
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
    let line = NPC_CHATTER[npc.id];
    if (npc.id === 'falconer' && (flags.returnedFalcon || flags.trainedFalcon)) {
      line = 'Aurora flies true and proud!';
    }
    if (!line) continue;
    if (alphas[npc.roomId] > 0.3) continue; // Only show in currently open room
    if (nearby && Math.abs(nearby.x - npc.x) < 12) continue; // Don't overlap interact bubble
    if ((cycle + i) % 2 !== 0) continue;

    ctx.font = 'italic 7px monospace';
    const maxBubbleW = viewMinX !== undefined && viewMaxX !== undefined
      ? Math.min(92, Math.max(60, viewMaxX - viewMinX - 18))
      : 92;
    const lines = wrapTwoLines(ctx, line, maxBubbleW);
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const tw = Math.ceil(maxLineW) + 8;
    const th = lines.length === 2 ? 19 : 11;
    let bx = Math.round(npc.x - tw / 2);
    if (viewMinX !== undefined && viewMaxX !== undefined) {
      bx = Math.max(Math.round(viewMinX + 4), Math.min(Math.round(viewMaxX - tw - 4), bx));
    }
    const by = Math.round(npc.y - 36 - (lines.length === 2 ? 8 : 0));
    px(ctx, bx, by, tw, th, 'rgba(26, 17, 25, 0.78)');
    ctx.fillStyle = '#e8d9bd';
    ctx.textAlign = 'center';
    const textCx = Math.round(bx + tw / 2);
    if (lines.length === 2) {
      ctx.fillText(lines[0], textCx, by + 8);
      ctx.fillText(lines[1], textCx, by + 16);
    } else {
      ctx.fillText(lines[0], textCx, by + 8);
    }
  }
}

function drawPromptBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  time: number,
  viewMinX?: number,
  viewMaxX?: number
): void {
  const floatY = y - 36 + Math.round(Math.sin(time * 6) * 2);
  ctx.font = 'bold 8px monospace';
  const text = `\u25C6 ${label}`;
  const maxBubbleW = viewMinX !== undefined && viewMaxX !== undefined
    ? Math.min(114, Math.max(72, viewMaxX - viewMinX - 18))
    : 114;
  const lines = wrapTwoLines(ctx, text, maxBubbleW);
  const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const tw = Math.ceil(maxLineW) + 10;
  const th = lines.length === 2 ? 22 : 13;
  let bx = Math.round(x - tw / 2);
  if (viewMinX !== undefined && viewMaxX !== undefined) {
    bx = Math.max(Math.round(viewMinX + 4), Math.min(Math.round(viewMaxX - tw - 4), bx));
  }
  const by = Math.round(floatY - th);

  px(ctx, bx, by, tw, th, 'rgba(20, 13, 24, 0.92)');
  ctx.strokeStyle = '#f5c851';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, th - 1);

  ctx.fillStyle = '#f5c851';
  ctx.textAlign = 'center';
  const textCx = Math.round(bx + tw / 2);
  if (lines.length === 2) {
    ctx.fillText(lines[0], textCx, by + 9);
    ctx.fillText(lines[1], textCx, by + 18);
  } else {
    ctx.fillText(lines[0], textCx, by + 9);
  }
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

  // Solid medieval Warwick Castle exterior honey-sandstone wall
  drawAshlarBlockArea(ctx, 0, 0, w, h, '#877660', '#9e8b72', '#6e5f4d', '#453b30', 14, 7);

  // Top & bottom recessed sandstone stringcourse trim
  px(ctx, 0, 0, w, 3, '#b5a184');
  px(ctx, 0, h - 3, w, 3, '#54483a');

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
    const maxW = Math.max(76, Math.min(room.bounds.w - 14, 148));
    const lines = wrapTwoLines(ctx, label, maxW);
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const tw = Math.ceil(maxLineW) + 12;
    const th = lines.length === 2 ? 24 : 14;
    px(ctx, cx - tw / 2, cy - 10, tw, th, 'rgba(18, 12, 22, 0.88)');
    ctx.strokeStyle = isHidden ? '#6c6278' : '#b88446';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - tw / 2 + 0.5, cy - 9.5, tw - 1, th - 1);
    ctx.fillStyle = isHidden ? '#b5a8c4' : '#f5c851';
    if (lines.length === 2) {
      ctx.fillText(lines[0], cx, cy);
      ctx.fillText(lines[1], cx, cy + 10);
    } else {
      ctx.fillText(lines[0], cx, cy);
    }
  }
}
