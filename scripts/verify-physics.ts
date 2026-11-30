/**
 * Solid-collision regression test.
 *
 * Exercises the physics module directly (no rendering) so the behaviour the
 * player feels is asserted deterministically:
 *   - a body cannot end up inside a wall, even after a large single step
 *   - thin geometry (fences) cannot be tunnelled through at speed
 *   - low kerbs/benches are steppable while tall walls still block
 *   - car bodies are solid oriented boxes, not loose circles
 *   - the spatial hash agrees with brute force
 *
 * Exits non-zero on failure.
 */
import {
  ColliderGrid,
  moveCircle,
  pointInOriented,
  resolveCircleAgainstBoxes,
  resolveCircleAgainstOriented,
  STEP_HEIGHT,
  supportHeightAt,
} from '../src/game/physics';
import type { ColliderBox } from '../src/game/types';

const failures: string[] = [];
let passed = 0;

function check(name: string, cond: boolean, detail = '') {
  if (cond) {
    passed++;
    console.log(`PASS  ${name}`);
  } else {
    failures.push(`${name}${detail ? ` (${detail})` : ''}`);
    console.error(`FAIL  ${name}${detail ? ` (${detail})` : ''}`);
  }
}

const PLAYER_R = 0.48;

// --- 1. Solid building wall blocks a normal walk -----------------------------
{
  const wall: ColliderBox = {
    minX: 5,
    maxX: 9,
    minZ: -12,
    maxZ: 12,
    height: 12,
    kind: 'building',
  };
  const grid = new ColliderGrid([wall]);
  let x = 0;
  let z = 0;
  // Walk 30 frames of 1/60s at sprint speed.
  for (let i = 0; i < 30; i++) {
    const res = moveCircle(x, z, 0.16, 0, PLAYER_R, grid, 0, STEP_HEIGHT);
    x = res.x;
    z = res.z;
  }
  check('player stops before a building wall', x <= 5 - PLAYER_R + 0.02, `x=${x.toFixed(3)}`);
}

// --- 2. Lag spike: one huge step must not tunnel through a thin fence --------
{
  const fence: ColliderBox = {
    minX: 5,
    maxX: 5.08,
    minZ: -12,
    maxZ: 12,
    height: 2.2,
    kind: 'wall',
  };
  const grid = new ColliderGrid([fence]);
  const res = moveCircle(0, 0, 40, 0, PLAYER_R, grid, 0, STEP_HEIGHT);
  check('thin fence stops a 40-unit single step', res.x < 5, `x=${res.x.toFixed(3)}`);
  check('thin fence reports the block', res.hit === true);
}

// --- 3. Low kerb is steppable, tall wall is not ------------------------------
{
  const kerb: ColliderBox = {
    minX: 3,
    maxX: 6,
    minZ: -6,
    maxZ: 6,
    height: 0.35,
    kind: 'prop',
  };
  const grid = new ColliderGrid([kerb]);
  const res = moveCircle(0, 0, 8, 0, PLAYER_R, grid, 0, STEP_HEIGHT);
  check('low kerb does not block movement', res.x > 6, `x=${res.x.toFixed(3)}`);
  check(
    'kerb top is detected as ground',
    Math.abs(supportHeightAt(4.5, 0, PLAYER_R, grid, 0.4, STEP_HEIGHT) - 0.35) < 1e-6,
  );
}

{
  const tower: ColliderBox = {
    minX: 3,
    maxX: 6,
    minZ: -6,
    maxZ: 6,
    height: 14,
    kind: 'building',
  };
  const grid = new ColliderGrid([tower]);
  check(
    // supportHeightAt returns -Infinity when nothing steppable is under the body.
    'tall wall is not standable',
    supportHeightAt(4.5, 0, PLAYER_R, grid, 0, STEP_HEIGHT) === -Infinity,
  );
  const res = resolveCircleAgainstBoxes(4.5, 0, PLAYER_R, grid, 0, STEP_HEIGHT);
  check('tall wall pushes the body out', res.hit === true);
}

// --- 4. Vehicle bodies are solid oriented boxes ------------------------------
{
  const car = { x: 0, z: 0, heading: Math.PI / 2, halfLength: 2.15, halfWidth: 0.98 };
  // Directly inside the car's footprint.
  check('point inside car footprint detected', pointInOriented(0, 0, car) === true);
  check('point outside car footprint rejected', pointInOriented(6, 0, car) === false);

  const res = resolveCircleAgainstOriented(0, 0.2, PLAYER_R, car);
  check('player is ejected from a car body', res.hit === true);
  const outside = !pointInOriented(res.x, res.z, {
    x: 0,
    z: 0,
    heading: car.heading,
    halfLength: car.halfLength + PLAYER_R * 0.6,
    halfWidth: car.halfWidth + PLAYER_R * 0.6,
  });
  check('ejected player ends up clear of the car', outside, `x=${res.x.toFixed(2)} z=${res.z.toFixed(2)}`);
}

// --- 5. Walking around a corner is not blocked -------------------------------
{
  const wall: ColliderBox = {
    minX: 5,
    maxX: 9,
    minZ: -12,
    maxZ: 12,
    height: 12,
    kind: 'building',
  };
  const grid = new ColliderGrid([wall]);
  let x = 0;
  let z = 0;
  for (let i = 0; i < 40; i++) {
    const res = moveCircle(x, z, 0, 0.16, PLAYER_R, grid, 0, STEP_HEIGHT);
    x = res.x;
    z = res.z;
  }
  check('open ground movement is unrestricted', z > 5, `z=${z.toFixed(2)}`);
  check('no false collision in open ground', Math.abs(x) < 1e-9);
}

// --- 6. Spatial hash agrees with brute force --------------------------------
{
  const boxes: ColliderBox[] = [];
  for (let i = 0; i < 200; i++) {
    const bx = -300 + (i % 20) * 30;
    const bz = -300 + Math.floor(i / 20) * 30;
    boxes.push({
      minX: bx,
      maxX: bx + 12,
      minZ: bz,
      maxZ: bz + 12,
      height: 10,
      kind: 'building',
    });
  }
  const grid = new ColliderGrid(boxes);
  let mismatch = 0;
  for (let t = 0; t < 400; t++) {
    const px = -320 + (t * 37) % 640;
    const pz = -320 + (t * 71) % 640;
    const brute = boxes.some(
      (b) => px >= b.minX - 1 && px <= b.maxX + 1 && pz >= b.minZ - 1 && pz <= b.maxZ + 1,
    );
    const hashed = grid.isBlocked(px - 1, px + 1, pz - 1, pz + 1, 0.5);
    if (brute !== hashed) mismatch++;
  }
  check('spatial hash matches brute force', mismatch === 0, `${mismatch} mismatches`);
}

// --- 7. Helicopter flying above buildings is not blocked ---------------------
{
  const roof: ColliderBox = {
    minX: -10,
    maxX: 10,
    minZ: -10,
    maxZ: 10,
    height: 20,
    kind: 'building',
  };
  const grid = new ColliderGrid([roof]);
  check('aircraft above a roof is not blocked', grid.isBlocked(-2, 2, -2, 2, 25) === false);
  check('aircraft below a roof is blocked', grid.isBlocked(-2, 2, -2, 2, 5) === true);
}

console.log(`\n${passed} checks passed`);
if (failures.length) {
  console.error(`${failures.length} check(s) failed`);
  process.exit(1);
}
