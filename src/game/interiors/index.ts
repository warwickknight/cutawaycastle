import { GameFlags, InteriorId, PlayerState } from '../types';
import { drawLeycesterInterior } from '../leycesterInterior';
import { drawStMarysInterior } from '../stMarysInterior';
import { drawOtherInterior } from './otherInteriors';

export function drawInteriorScene(
  ctx: CanvasRenderingContext2D,
  id: InteriorId,
  time: number,
  flags: GameFlags,
  player: PlayerState
): void {
  if (id === 'st_marys_chapel') {
    drawStMarysInterior(ctx, time, flags, player);
    return;
  }
  if (id === 'leycester_courtyard') {
    drawLeycesterInterior(ctx, time, flags, player);
    return;
  }
  drawOtherInterior(ctx, id, time, flags, player);
}
