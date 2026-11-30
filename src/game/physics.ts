/**
 * Solid-body collision and movement for the on-foot player, vehicles and pedestrians.
 *
 * Design notes:
 *  - Colliders are axis-aligned boxes (buildings, walls, fences, props) stored in a
 *    uniform spatial hash so a query only touches nearby cells.
 *  - Movement is substepped: a fast sprint (or a car at speed) can never move further
 *    than a fraction of the body radius per step, so nothing tunnels through a wall.
 *  - Cars use oriented boxes (they rotate), so their collision shape follows the model
 *    instead of a loose circle.
 *  - `supportHeightAt` reports the top surface of any low collider under the body, which
 *    gives real step-up / stand-on-a-ledge ground detection.
 */
import type { ColliderBox } from './types';

const HASH_OFFSET = 2048;
const HASH_SPAN = 8192;

/** Height (m) the player can step up without jumping. */
export const STEP_HEIGHT = 0.55;

export interface PushResult {
  x: number;
  z: number;
  hit: boolean;
}

export interface MoveResult extends PushResult {
  hitX: boolean;
  hitZ: boolean;
}

export interface OrientedBody {
  x: number;
  z: number;
  heading: number;
  halfLength: number;
  halfWidth: number;
}

export class ColliderGrid {
  readonly cellSize: number;
  private readonly buckets = new Map<number, ColliderBox[]>();
  private queryId = 0;
  private readonly count: number;

  constructor(colliders: ColliderBox[], cellSize = 14) {
    this.cellSize = cellSize;
    this.count = colliders.length;
    for (const box of colliders) this.insert(box);
  }

  get size(): number {
    return this.count;
  }

  private key(cx: number, cz: number): number {
    return (cx + HASH_OFFSET) * HASH_SPAN + (cz + HASH_OFFSET);
  }

  private insert(box: ColliderBox): void {
    const cs = this.cellSize;
    const x0 = Math.floor(box.minX / cs);
    const x1 = Math.floor(box.maxX / cs);
    const z0 = Math.floor(box.minZ / cs);
    const z1 = Math.floor(box.maxZ / cs);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const k = this.key(cx, cz);
        let arr = this.buckets.get(k);
        if (!arr) {
          arr = [];
          this.buckets.set(k, arr);
        }
        arr.push(box);
      }
    }
  }

  /** Visit every collider overlapping the XZ rectangle exactly once (no allocation). */
  forEachNear(
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    visit: (box: ColliderBox) => void,
  ): void {
    const cs = this.cellSize;
    const id = ++this.queryId;
    const x0 = Math.floor(minX / cs);
    const x1 = Math.floor(maxX / cs);
    const z0 = Math.floor(minZ / cs);
    const z1 = Math.floor(maxZ / cs);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const arr = this.buckets.get(this.key(cx, cz));
        if (!arr) continue;
        for (let i = 0; i < arr.length; i++) {
          const box = arr[i];
          if (box._q === id) continue;
          box._q = id;
          // Buckets are coarse, so a bucket hit is not a real hit: only report
          // boxes that genuinely overlap the query rectangle.
          if (box.minX > maxX || box.maxX < minX || box.minZ > maxZ || box.maxZ < minZ) continue;
          visit(box);
        }
      }
    }
  }

  /** True when the rectangle overlaps any collider taller than `aboveY`. */
  isBlocked(minX: number, maxX: number, minZ: number, maxZ: number, aboveY: number): boolean {
    let blocked = false;
    this.forEachNear(minX, maxX, minZ, maxZ, (box) => {
      if (blocked) return;
      if (box.height > aboveY) blocked = true;
    });
    return blocked;
  }
}

/**
 * Push a circle out of every overlapping box.
 * Boxes whose top is at or below `feetY + stepHeight` are steppable and do not block.
 */
export function resolveCircleAgainstBoxes(
  x: number,
  z: number,
  radius: number,
  grid: ColliderGrid,
  feetY: number,
  stepHeight = STEP_HEIGHT,
  iterations = 3,
): PushResult {
  let px = x;
  let pz = z;
  let hit = false;

  for (let iter = 0; iter < iterations; iter++) {
    let moved = false;
    grid.forEachNear(px - radius, px + radius, pz - radius, pz + radius, (box) => {
      if (box.height <= feetY + stepHeight) return;

      const closestX = Math.min(box.maxX, Math.max(px, box.minX));
      const closestZ = Math.min(box.maxZ, Math.max(pz, box.minZ));
      const dx = px - closestX;
      const dz = pz - closestZ;
      const d2 = dx * dx + dz * dz;
      if (d2 > radius * radius) return;

      if (d2 < 1e-8) {
        // Centre is inside the box: escape along the shallowest face.
        const toMinX = px - box.minX;
        const toMaxX = box.maxX - px;
        const toMinZ = pz - box.minZ;
        const toMaxZ = box.maxZ - pz;
        const minPen = Math.min(toMinX, toMaxX, toMinZ, toMaxZ);
        if (minPen === toMinX) px = box.minX - radius;
        else if (minPen === toMaxX) px = box.maxX + radius;
        else if (minPen === toMinZ) pz = box.minZ - radius;
        else pz = box.maxZ + radius;
        hit = true;
        moved = true;
        return;
      }

      const d = Math.sqrt(d2);
      const overlap = radius - d;
      px += (dx / d) * overlap;
      pz += (dz / d) * overlap;
      hit = true;
      moved = true;
    });
    if (!moved) break;
  }

  return { x: px, z: pz, hit };
}

/** Move a circle by (dx, dz), substepping and resolving so it cannot tunnel. */
export function moveCircle(
  x0: number,
  z0: number,
  dx: number,
  dz: number,
  radius: number,
  grid: ColliderGrid,
  feetY: number,
  stepHeight = STEP_HEIGHT,
): MoveResult {
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-6) return { x: x0, z: z0, hit: false, hitX: false, hitZ: false };

  const maxStep = Math.max(radius * 0.45, 0.08);
  // Deliberately no small cap: clamping the substep count is exactly what lets a
  // fast body tunnel through thin geometry. 1024 substeps covers any real delta.
  const steps = Math.min(1024, Math.max(1, Math.ceil(dist / maxStep)));
  const stepX = dx / steps;
  const stepZ = dz / steps;

  let px = x0;
  let pz = z0;
  let hit = false;

  for (let i = 0; i < steps; i++) {
    px += stepX;
    pz += stepZ;
    const res = resolveCircleAgainstBoxes(px, pz, radius, grid, feetY, stepHeight);
    if (res.hit) hit = true;
    px = res.x;
    pz = res.z;
  }

  const lostX = Math.abs(px - x0 - dx) > 0.02;
  const lostZ = Math.abs(pz - z0 - dz) > 0.02;
  return { x: px, z: pz, hit, hitX: hit && lostX, hitZ: hit && lostZ };
}

/** Highest steppable collider top under the circle, or -Infinity when on terrain only. */
export function supportHeightAt(
  x: number,
  z: number,
  radius: number,
  grid: ColliderGrid,
  feetY: number,
  stepHeight = STEP_HEIGHT,
): number {
  let best = -Infinity;
  grid.forEachNear(x - radius, x + radius, z - radius, z + radius, (box) => {
    if (box.height > feetY + stepHeight) return;
    const closestX = Math.min(box.maxX, Math.max(x, box.minX));
    const closestZ = Math.min(box.maxZ, Math.max(z, box.minZ));
    const dx = x - closestX;
    const dz = z - closestZ;
    if (dx * dx + dz * dz <= radius * radius && box.height > best) best = box.height;
  });
  return best;
}

/** Push a circle out of an oriented box (a rotated car body). */
export function resolveCircleAgainstOriented(
  px: number,
  pz: number,
  radius: number,
  body: OrientedBody,
): PushResult {
  const sinH = Math.sin(body.heading);
  const cosH = Math.cos(body.heading);
  const dx = px - body.x;
  const dz = pz - body.z;

  // Local axes: forward = (sin, cos), right = (cos, -sin)
  const localFwd = dx * sinH + dz * cosH;
  const localRight = dx * cosH - dz * sinH;

  const halfL = body.halfLength;
  const halfR = body.halfWidth;
  const clampedFwd = Math.min(halfL, Math.max(-halfL, localFwd));
  const clampedRight = Math.min(halfR, Math.max(-halfR, localRight));

  let dFwd = localFwd - clampedFwd;
  let dRight = localRight - clampedRight;
  const d2 = dFwd * dFwd + dRight * dRight;
  if (d2 > radius * radius) return { x: px, z: pz, hit: false };

  let nFwd: number;
  let nRight: number;
  let penetration: number;

  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    nFwd = dFwd / d;
    nRight = dRight / d;
    penetration = radius - d;
  } else {
    // Centre inside the body: escape on the shallowest local axis.
    const penFwd = halfL - Math.abs(localFwd);
    const penRight = halfR - Math.abs(localRight);
    if (penFwd < penRight) {
      nFwd = localFwd >= 0 ? 1 : -1;
      nRight = 0;
      penetration = penFwd + radius;
    } else {
      nFwd = 0;
      nRight = localRight >= 0 ? 1 : -1;
      penetration = penRight + radius;
    }
  }

  const worldX = sinH * nFwd + cosH * nRight;
  const worldZ = cosH * nFwd - sinH * nRight;
  return { x: px + worldX * penetration, z: pz + worldZ * penetration, hit: true };
}

/** True when a point sits inside an oriented body's footprint (expanded by `pad`). */
export function pointInOriented(
  px: number,
  pz: number,
  body: OrientedBody,
  pad = 0,
): boolean {
  const sinH = Math.sin(body.heading);
  const cosH = Math.cos(body.heading);
  const dx = px - body.x;
  const dz = pz - body.z;
  const localFwd = dx * sinH + dz * cosH;
  const localRight = dx * cosH - dz * sinH;
  return (
    Math.abs(localFwd) <= body.halfLength + pad && Math.abs(localRight) <= body.halfWidth + pad
  );
}
