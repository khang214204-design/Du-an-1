// Pure real-time ARPG combat math & collision utilities (shared between client & future M3 server)

import { TILE_SIZE } from './gameData.js';

export const MAX_DMG_REDUCTION = 0.75; // Hard cap from GDD 02 §3.2
export const MAX_DODGE_CHANCE = 0.4;

export function normalizeAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export function angleToDir(angle) {
  const a = normalizeAngle(angle);
  if (a >= -Math.PI * 0.25 && a <= Math.PI * 0.25) return 'E';
  if (a > Math.PI * 0.25 && a < Math.PI * 0.75) return 'S';
  if (a < -Math.PI * 0.25 && a > -Math.PI * 0.75) return 'N';
  return 'W';
}

export function dirToAngle(dir) {
  if (dir === 'E') return 0;
  if (dir === 'W') return Math.PI;
  if (dir === 'N') return -Math.PI / 2;
  return Math.PI / 2;
}

export function circleOverlap(ax, ay, ar, bx, by, br) {
  const dx = ax - bx;
  const dy = ay - by;
  const r = ar + br;
  return dx * dx + dy * dy <= r * r;
}

export function isPointInArc(ox, oy, aimAngle, range, arcDeg, tx, ty, targetRadius = 0) {
  const dx = tx - ox;
  const dy = ty - oy;
  const dist = Math.hypot(dx, dy);
  if (dist > range + targetRadius) return false;
  if (dist <= targetRadius + 4) return true;
  if (arcDeg >= 360) return true;
  const toTarget = Math.atan2(dy, dx);
  const diff = Math.abs(normalizeAngle(toTarget - aimAngle));
  const halfRad = (arcDeg * 0.5 * Math.PI) / 180;
  return diff <= halfRad + Math.atan2(targetRadius, Math.max(1, dist));
}

export function calcDamageReduction(def, armorPen = 0) {
  const effDef = Math.max(0, def * (1 - Math.max(0, Math.min(0.9, armorPen))));
  return Math.min(MAX_DMG_REDUCTION, effDef / (effDef + 45));
}

export function calcRealTimeDamage({
  atk,
  def,
  mult = 1,
  critChance = 10,
  armorPen = 0,
  bonusPct = 0,
  rng = Math.random,
}) {
  const red = calcDamageReduction(def, armorPen);
  const isCrit = rng() * 100 < critChance;
  const variance = 0.94 + rng() * 0.12;
  const critMult = isCrit ? 1.55 : 1;
  const raw = Math.max(1, atk * mult * (1 + bonusPct) * (1 - red) * critMult * variance);
  return {
    dmg: Math.max(1, Math.round(raw)),
    isCrit,
    reduction: red,
  };
}

export function resolveWorldCollision(x, y, radius, mapW, mapH, isSolidTileFn, propCircles = []) {
  let nx = Math.max(radius + 8, Math.min(mapW - radius - 8, x));
  let ny = Math.max(radius + 16, Math.min(mapH - radius - 8, y));

  // Tile collision push-out (check 3x3 surrounding tiles, two passes for smooth sliding)
  if (typeof isSolidTileFn === 'function') {
    for (let pass = 0; pass < 2; pass++) {
      const minC = Math.max(0, Math.floor((nx - radius) / TILE_SIZE));
      const maxC = Math.min(Math.floor(mapW / TILE_SIZE) - 1, Math.floor((nx + radius) / TILE_SIZE));
      const minR = Math.max(0, Math.floor((ny - radius) / TILE_SIZE));
      const maxR = Math.min(Math.floor(mapH / TILE_SIZE) - 1, Math.floor((ny + radius) / TILE_SIZE));
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          if (!isSolidTileFn(c, r)) continue;
          const rx0 = c * TILE_SIZE;
          const ry0 = r * TILE_SIZE;
          const rx1 = rx0 + TILE_SIZE;
          const ry1 = ry0 + TILE_SIZE;
          const closestX = Math.max(rx0, Math.min(rx1, nx));
          const closestY = Math.max(ry0, Math.min(ry1, ny));
          const dx = nx - closestX;
          const dy = ny - closestY;
          const d2 = dx * dx + dy * dy;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2);
            if (d > 0.0001) {
              const push = radius - d;
              nx += (dx / d) * push;
              ny += (dy / d) * push;
            } else {
              // Inside tile center: push out along nearest edge
              const dL = Math.abs(nx - rx0);
              const dR = Math.abs(rx1 - nx);
              const dT = Math.abs(ny - ry0);
              const dB = Math.abs(ry1 - ny);
              const m = Math.min(dL, dR, dT, dB);
              if (m === dL) nx = rx0 - radius;
              else if (m === dR) nx = rx1 + radius;
              else if (m === dT) ny = ry0 - radius;
              else ny = ry1 + radius;
            }
          }
        }
      }
    }
  }

  // Circle prop collisions (trunks, houses, wells, boulders)
  for (let i = 0; i < propCircles.length; i++) {
    const p = propCircles[i];
    const minDist = radius + (p.r || 6);
    const dx = nx - p.x;
    const dy = ny - p.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < minDist * minDist) {
      const d = Math.sqrt(d2);
      if (d > 0.0001) {
        const push = minDist - d;
        nx += (dx / d) * push;
        ny += (dy / d) * push;
      } else {
        ny += minDist;
      }
    }
  }

  nx = Math.max(radius + 8, Math.min(mapW - radius - 8, nx));
  ny = Math.max(radius + 16, Math.min(mapH - radius - 8, ny));
  return { x: nx, y: ny };
}
