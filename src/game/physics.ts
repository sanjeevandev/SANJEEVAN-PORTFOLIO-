import { CITY_PLATFORMS, CITY_RAILS, CITY_RAMPS, WORLD_BOUNDS } from './cityData';
import { ComboEngine } from './tricks';
import type {
  BoardPreset,
  GameInputState,
  RailSpline,
  RampSurface,
  SkateboardPhysicsState,
} from './types';

const GRAVITY = 22.0;
const BASE_TOP_SPEED = 24.5;
const PUSH_TOP_SPEED = 31.5;
const BASE_OLLIE_VEL = 9.4;

export function createInitialPhysicsState(
  pos: [number, number, number] = [0, 0.25, 10],
  yaw = Math.PI
): SkateboardPhysicsState {
  return {
    x: pos[0],
    y: pos[1],
    z: pos[2],
    vx: 0,
    vy: 0,
    vz: 0,
    speed: 0,
    yaw,
    pitch: 0,
    roll: 0,
    grounded: true,
    airTime: 0,
    groundY: 0,
    groundNormal: [0, 1, 0],
    lastSafePos: [...pos],
    lastSafeYaw: yaw,
    airSpinAccum: 0,
    airFlipRoll: 0,
    airFlipYaw: 0,
    airFlipTimer: 0,
    airFlipDuration: 0.42,
    grinding: false,
    grindRailId: null,
    grindSegIndex: 0,
    grindT: 0,
    grindDir: 1,
    grindBalance: 0,
    grindAngleOffset: 0,
    grindCooldown: 0,
    manualing: false,
    manualBalance: 0,
    manualPitch: 0,
    falling: false,
    fallTimer: 0,
    recoverTimer: 0,
    pushTimer: 0,
    pushing: false,
    revertCooldown: 0,
    actionState: 'idle',
    crouchAmount: 0,
  };
}

function evalRamp(
  ramp: RampSurface,
  wx: number,
  wz: number
): { y: number; normal: [number, number, number]; onRamp: boolean } | null {
  const dx = wx - ramp.x;
  const dz = wz - ramp.z;
  const cosY = Math.cos(-ramp.yaw);
  const sinY = Math.sin(-ramp.yaw);
  // Local coordinates: lx in [-width/2, width/2], lz in [-length/2, length/2]
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;

  const halfW = ramp.width * 0.5;
  const halfL = ramp.length * 0.5;

  if (Math.abs(lx) > halfW || Math.abs(lz) > halfL) {
    return null;
  }

  // t goes 0 (low edge at -halfL) -> 1 (high edge at +halfL)
  const t = Math.max(0, Math.min(1, (lz + halfL) / ramp.length));
  let h = 0;
  let slopeLocalZ = 0;

  if (ramp.shape === 'wedge') {
    h = ramp.height * t;
    slopeLocalZ = ramp.height / ramp.length;
  } else {
    // quarterpipe / bowl_wall concave curve
    h = ramp.height * Math.pow(t, 1.85);
    slopeLocalZ = (ramp.height * 1.85 * Math.pow(Math.max(0.02, t), 0.85)) / ramp.length;
  }

  // Local normal: (0, 1, -slopeLocalZ) normalized, rotated back by +ramp.yaw
  const ny = 1;
  const nz = -slopeLocalZ;
  const len = Math.hypot(ny, nz);
  const lny = ny / len;
  const lnz = nz / len;

  const cosP = Math.cos(ramp.yaw);
  const sinP = Math.sin(ramp.yaw);
  const wnx = -lnz * sinP;
  const wnz = lnz * cosP;

  return {
    y: ramp.y + h,
    normal: [wnx, lny, wnz],
    onRamp: true,
  };
}

export function sampleGround(
  x: number,
  z: number,
  currentY: number
): { groundY: number; normal: [number, number, number]; onRamp: boolean } {
  let bestY = 0;
  let bestNormal: [number, number, number] = [0, 1, 0];
  let onRamp = false;

  // 1. Check rideable platform tops
  for (let i = 0; i < CITY_PLATFORMS.length; i++) {
    const p = CITY_PLATFORMS[i];
    if (!p.rideableTop) continue;
    const halfW = p.w * 0.5;
    const halfD = p.d * 0.5;
    if (Math.abs(x - p.x) <= halfW && Math.abs(z - p.z) <= halfD) {
      const topY = p.y + p.h;
      // Only snap onto elevated platform tops if skater is near or above them
      if (topY <= currentY + 0.85 && topY > bestY) {
        bestY = topY;
        bestNormal = [0, 1, 0];
        onRamp = false;
      }
    }
  }

  // 2. Check ramps (ramps take priority if higher or matching smoothly)
  for (let i = 0; i < CITY_RAMPS.length; i++) {
    const r = CITY_RAMPS[i];
    const hit = evalRamp(r, x, z);
    if (hit && hit.y <= currentY + 1.25 && hit.y >= bestY - 0.12) {
      bestY = hit.y;
      bestNormal = hit.normal;
      onRamp = true;
    }
  }

  return { groundY: bestY, normal: bestNormal, onRamp };
}

function resolveWallCollisions(state: SkateboardPhysicsState): boolean {
  let hitHard = false;
  const radius = 0.55;

  for (let i = 0; i < CITY_PLATFORMS.length; i++) {
    const p = CITY_PLATFORMS[i];
    if (!p.collidableSides) continue;
    // Skip if skater is above the top edge
    const topY = p.y + p.h;
    if (state.y >= topY - 0.35 || state.y + 1.5 < p.y) continue;

    const minX = p.x - p.w * 0.5 - radius;
    const maxX = p.x + p.w * 0.5 + radius;
    const minZ = p.z - p.d * 0.5 - radius;
    const maxZ = p.z + p.d * 0.5 + radius;

    if (state.x > minX && state.x < maxX && state.z > minZ && state.z < maxZ) {
      const penLeft = Math.abs(state.x - minX);
      const penRight = Math.abs(maxX - state.x);
      const penFront = Math.abs(state.z - minZ);
      const penBack = Math.abs(maxZ - state.z);
      const minPen = Math.min(penLeft, penRight, penFront, penBack);

      let nx = 0;
      let nz = 0;
      if (minPen === penLeft) {
        state.x = minX;
        nx = -1;
      } else if (minPen === penRight) {
        state.x = maxX;
        nx = 1;
      } else if (minPen === penFront) {
        state.z = minZ;
        nz = -1;
      } else {
        state.z = maxZ;
        nz = 1;
      }

      const impact = -(state.vx * nx + state.vz * nz);
      if (impact > 24) {
        hitHard = true;
      }
      if (impact > 0) {
        state.vx += nx * impact * 1.1;
        state.vz += nz * impact * 1.1;
        state.speed = Math.hypot(state.vx, state.vz) * (state.speed >= 0 ? 1 : -1) * 0.65;
      }
    }
  }
  return hitHard;
}

function findGrindRail(
  x: number,
  y: number,
  z: number
): { rail: RailSpline; segIndex: number; t: number; point: [number, number, number]; tangent: [number, number, number] } | null {
  let bestDist = Infinity;
  let bestHit: {
    rail: RailSpline;
    segIndex: number;
    t: number;
    point: [number, number, number];
    tangent: [number, number, number];
  } | null = null;

  for (let i = 0; i < CITY_RAILS.length; i++) {
    const rail = CITY_RAILS[i];
    for (let s = 0; s < rail.points.length - 1; s++) {
      const a = rail.points[s];
      const b = rail.points[s + 1];
      const abx = b[0] - a[0];
      const aby = b[1] - a[1];
      const abz = b[2] - a[2];
      const abLenSq = abx * abx + aby * aby + abz * abz;
      if (abLenSq < 0.001) continue;

      const apx = x - a[0];
      const apy = y - a[1];
      const apz = z - a[2];
      const t = Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / abLenSq));

      const px = a[0] + abx * t;
      const py = a[1] + aby * t;
      const pz = a[2] + abz * t;

      const horizDist = Math.hypot(x - px, z - pz);
      const vertDist = Math.abs(y - py);

      if (horizDist < 1.1 && vertDist < 0.8 && horizDist + vertDist < bestDist) {
        bestDist = horizDist + vertDist;
        const len = Math.sqrt(abLenSq);
        bestHit = {
          rail,
          segIndex: s,
          t,
          point: [px, py, pz],
          tangent: [abx / len, aby / len, abz / len],
        };
      }
    }
  }

  return bestHit;
}

function normalizeAngle(a: number): number {
  let res = a;
  while (res > Math.PI) res -= Math.PI * 2;
  while (res < -Math.PI) res += Math.PI * 2;
  return res;
}

export function stepSkateboardPhysics(
  state: SkateboardPhysicsState,
  input: GameInputState,
  dt: number,
  board: BoardPreset,
  combo: ComboEngine
): void {
  const clampedDt = Math.min(dt, 0.045);

  if (state.grindCooldown > 0) state.grindCooldown -= clampedDt;
  if (state.revertCooldown > 0) state.revertCooldown -= clampedDt;

  // 1. Out of bounds check -> respawn
  if (
    Math.abs(state.x) > WORLD_BOUNDS ||
    Math.abs(state.z) > WORLD_BOUNDS ||
    state.y < -8
  ) {
    state.x = state.lastSafePos[0];
    state.y = state.lastSafePos[1] + 0.5;
    state.z = state.lastSafePos[2];
    state.vx = 0;
    state.vy = 0;
    state.vz = 0;
    state.speed = 0;
    state.yaw = state.lastSafeYaw;
    state.grinding = false;
    state.manualing = false;
    state.falling = false;
    combo.failCombo('Out of Bounds — Respawned');
    return;
  }

  // 2. Handle Falling & Recovery state
  if (state.falling) {
    state.fallTimer -= clampedDt;
    state.vx *= Math.pow(0.08, clampedDt);
    state.vz *= Math.pow(0.08, clampedDt);
    state.vy -= GRAVITY * clampedDt;
    state.x += state.vx * clampedDt;
    state.z += state.vz * clampedDt;
    state.y += state.vy * clampedDt;
    const g = sampleGround(state.x, state.z, state.y);
    if (state.y <= g.groundY) {
      state.y = g.groundY;
      state.vy = 0;
    }
    state.actionState = 'falling';
    if (state.fallTimer <= 0) {
      state.falling = false;
      state.recoverTimer = 0.45;
      state.speed = 0;
      state.vx = 0;
      state.vz = 0;
      state.pitch = 0;
      state.roll = 0;
      state.airFlipRoll = 0;
      state.airFlipYaw = 0;
    }
    return;
  }

  if (state.recoverTimer > 0) {
    state.recoverTimer -= clampedDt;
    state.actionState = 'recovering';
    return;
  }

  const steerInput =
    input.steerAxis !== 0
      ? input.steerAxis
      : (input.left ? 1 : 0) - (input.right ? 1 : 0);

  const throttleInput =
    input.throttleAxis !== 0
      ? input.throttleAxis
      : (input.accelerate ? 1 : 0) - (input.brake ? 1 : 0);

  // 3. Handle Grinding state
  if (state.grinding && state.grindRailId) {
    const rail = CITY_RAILS.find((r) => r.id === state.grindRailId);
    if (!rail) {
      state.grinding = false;
    } else {
      const a = rail.points[state.grindSegIndex];
      const b = rail.points[state.grindSegIndex + 1];
      const segLen = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const grindSpeed = Math.max(11, Math.abs(state.speed));
      state.grindT += (state.grindDir * grindSpeed * clampedDt) / Math.max(0.5, segLen);

      // Advance to next segment or exit rail
      if (state.grindT > 1) {
        if (state.grindSegIndex < rail.points.length - 2) {
          state.grindSegIndex += 1;
          state.grindT = 0;
        } else {
          // Exited end of rail cleanly
          state.grinding = false;
          state.grindRailId = null;
          state.grindCooldown = 0.28;
          state.vy = 2.0;
          state.grounded = false;
        }
      } else if (state.grindT < 0) {
        if (state.grindSegIndex > 0) {
          state.grindSegIndex -= 1;
          state.grindT = 1;
        } else {
          state.grinding = false;
          state.grindRailId = null;
          state.grindCooldown = 0.28;
          state.vy = 2.0;
          state.grounded = false;
        }
      }

      if (state.grinding) {
        const curA = rail.points[state.grindSegIndex];
        const curB = rail.points[state.grindSegIndex + 1];
        state.x = curA[0] + (curB[0] - curA[0]) * state.grindT;
        state.y = curA[1] + (curB[1] - curA[1]) * state.grindT + 0.05;
        state.z = curA[2] + (curB[2] - curA[2]) * state.grindT;

        const tx = (curB[0] - curA[0]) / Math.max(0.1, segLen);
        const ty = (curB[1] - curA[1]) / Math.max(0.1, segLen);
        const tz = (curB[2] - curA[2]) / Math.max(0.1, segLen);
        state.vx = tx * state.grindDir * grindSpeed;
        state.vy = ty * state.grindDir * grindSpeed;
        state.vz = tz * state.grindDir * grindSpeed;
        state.speed = grindSpeed;
        state.yaw = Math.atan2(state.vx, state.vz) + state.grindAngleOffset;

        // Grind balance wobble + player counter-steering
        const wobble = Math.sin(performance.now() * 0.0045) * 0.45 + state.grindBalance * 0.55;
        state.grindBalance += (wobble - steerInput * 1.85) * clampedDt;
        state.roll = state.grindBalance * 0.35;
        state.actionState = 'grinding';

        combo.addContinuousPoints(clampedDt * 220);

        if (Math.abs(state.grindBalance) > 1.05) {
          // Lost balance on rail -> bail!
          state.grinding = false;
          state.grindRailId = null;
          state.falling = true;
          state.fallTimer = 0.95;
          combo.failCombo('LOST GRIND BALANCE!');
          return;
        }

        // Ollie out of grind
        if (input.olliePressed) {
          state.grinding = false;
          state.grindRailId = null;
          state.grindCooldown = 0.25;
          state.grounded = false;
          state.vy = BASE_OLLIE_VEL + board.popBonus;
          state.airTime = 0;
          state.airSpinAccum = 0;
          state.actionState = 'ollie';
          combo.addTrick({ name: 'Ollie Out', basePoints: 100, category: 'air' });
        }
        return;
      }
    }
  }

  // 4. Ground vs Air physics
  const topSpeed = (input.push ? PUSH_TOP_SPEED : BASE_TOP_SPEED) + board.speedBonus;

  if (state.grounded) {
    // Save safe position occasionally on flat ground
    const gNow = sampleGround(state.x, state.z, state.y);
    if (!gNow.onRamp && gNow.groundY < 0.2) {
      state.lastSafePos = [state.x, gNow.groundY + 0.1, state.z];
      state.lastSafeYaw = state.yaw;
    }

    // Acceleration & Braking
    if (throttleInput > 0) {
      const accel = input.push ? 22.0 : 14.5;
      state.speed += accel * throttleInput * clampedDt;
      if (input.push) {
        state.pushing = true;
        state.pushTimer += clampedDt * 6;
      } else {
        state.pushing = false;
      }
    } else if (throttleInput < 0) {
      state.pushing = false;
      if (state.speed > 1.0) {
        // Braking
        state.speed -= 24.0 * clampedDt;
      } else {
        // Reverse
        state.speed += 9.0 * throttleInput * clampedDt;
      }
    } else {
      state.pushing = false;
      // Natural rolling friction
      const friction = state.manualing ? 2.1 : 3.2;
      if (Math.abs(state.speed) > 0.1) {
        state.speed -= Math.sign(state.speed) * friction * clampedDt;
      } else {
        state.speed = 0;
      }
    }

    // Slope gravity influence along forward vector
    const fwdX = Math.sin(state.yaw);
    const fwdZ = Math.cos(state.yaw);
    const slopeAccel =
      (state.groundNormal[0] * fwdX + state.groundNormal[2] * fwdZ) * 20.0;
    state.speed += slopeAccel * clampedDt;

    state.speed = Math.max(-10, Math.min(topSpeed, state.speed));

    // Steering (speed-sensitive carving)
    const speedFactor = Math.min(1, Math.abs(state.speed) / 6.0);
    const turnRate = (state.manualing ? 1.75 : 2.35) * (0.35 + 0.65 * speedFactor);
    const turnDir = state.speed >= -0.2 ? 1 : -1;
    state.yaw += steerInput * turnRate * turnDir * clampedDt;
    state.roll += (steerInput * 0.26 * speedFactor - state.roll) * Math.min(1, clampedDt * 10);

    // Revert detection (sharp brake + steer while rolling fast)
    if (
      throttleInput < -0.5 &&
      Math.abs(steerInput) > 0.5 &&
      Math.abs(state.speed) > 10 &&
      state.revertCooldown <= 0 &&
      !state.manualing
    ) {
      state.yaw += Math.PI * steerInput * 0.55;
      state.speed *= 0.78;
      state.revertCooldown = 0.75;
      combo.addTrick({ name: 'Revert', basePoints: 180, category: 'revert' });
    }

    // Manual toggle/hold
    if ((input.manualPressed || input.manualHeld) && Math.abs(state.speed) > 2.2) {
      if (!state.manualing) {
        state.manualing = true;
        state.manualBalance = 0;
        combo.addTrick({
          name: throttleInput > 0 ? 'Nose Manual' : 'Manual',
          basePoints: 150,
          category: 'manual',
        });
      }
    } else if (state.manualing && !input.manualHeld && Math.abs(state.speed) < 1.8) {
      state.manualing = false;
    }

    if (state.manualing) {
      const mWobble = Math.sin(performance.now() * 0.004) * 0.35 + state.manualBalance * 0.45;
      state.manualBalance += (mWobble - throttleInput * 1.45) * clampedDt;
      state.manualPitch = -0.22 + state.manualBalance * 0.16;
      combo.addContinuousPoints(clampedDt * 140);
      if (Math.abs(state.manualBalance) > 1.08) {
        state.manualing = false;
        state.falling = true;
        state.fallTimer = 0.85;
        combo.failCombo('MANUAL SCRAPED!');
        return;
      }
    } else {
      state.manualPitch += (0 - state.manualPitch) * Math.min(1, clampedDt * 12);
    }

    // Move horizontally
    state.vx = Math.sin(state.yaw) * state.speed;
    state.vz = Math.cos(state.yaw) * state.speed;
    state.x += state.vx * clampedDt;
    state.z += state.vz * clampedDt;

    const hitHard = resolveWallCollisions(state);
    if (hitHard) {
      state.falling = true;
      state.fallTimer = 0.9;
      combo.failCombo('CRASHED!');
      return;
    }

    // Sample new ground height
    const nextG = sampleGround(state.x, state.z, state.y);
    const heightDiff = nextG.groundY - state.y;

    // Launch off ramp lip if going fast and ramp suddenly drops
    if (heightDiff < -0.45 && Math.abs(state.speed) > 8.5) {
      state.grounded = false;
      state.manualing = false;
      state.vy = Math.max(3.5, Math.abs(state.speed) * 0.36);
      state.airTime = 0;
      state.airSpinAccum = 0;
    } else if (nextG.groundY < state.y - 0.35) {
      // Rolled off a ledge or stair -> airborne
      state.grounded = false;
      state.manualing = false;
      state.vy = 0;
      state.airTime = 0;
      state.airSpinAccum = 0;
    } else {
      state.y = nextG.groundY;
      state.groundY = nextG.groundY;
      state.groundNormal = nextG.normal;
      // Align pitch to ground slope
      const slopeDot =
        nextG.normal[0] * Math.sin(state.yaw) + nextG.normal[2] * Math.cos(state.yaw);
      const targetPitch = -Math.asin(Math.max(-0.8, Math.min(0.8, slopeDot)));
      state.pitch += (targetPitch - state.pitch) * Math.min(1, clampedDt * 14);
    }

    // Ollie!
    if (input.olliePressed) {
      state.grounded = false;
      state.manualing = false;
      state.manualPitch = 0;
      const rampBoost = nextG.onRamp ? Math.max(0, Math.abs(state.speed) * 0.22) : 0;
      state.vy = BASE_OLLIE_VEL + board.popBonus + rampBoost;
      state.airTime = 0;
      state.airSpinAccum = 0;
      state.airFlipTimer = 0;
      state.airFlipRoll = 0;
      state.airFlipYaw = 0;
      state.actionState = 'ollie';
      combo.addTrick({ name: 'Ollie', basePoints: 100, category: 'air' });
    } else if (state.grounded) {
      if (state.manualing) {
        state.actionState = 'manual';
      } else if (state.pushing) {
        state.actionState = 'pushing';
      } else if (Math.abs(state.speed) > 0.6) {
        state.actionState = 'riding';
      } else {
        state.actionState = 'idle';
      }
      // Bank combo if we are simply cruising on ground without manualing
      if (!state.manualing && combo.multiplier > 0 && state.revertCooldown <= 0) {
        combo.bankCombo();
      }
    }
  } else {
    // 5. Airborne Physics
    state.airTime += clampedDt;
    state.vy -= GRAVITY * clampedDt;

    // Air spin steering
    const spinRate = 5.4;
    const dYaw = steerInput * spinRate * clampedDt;
    state.yaw += dYaw;
    state.airSpinAccum += Math.abs(dYaw);

    // Slight air drift control
    state.vx += Math.sin(state.yaw) * throttleInput * 2.5 * clampedDt;
    state.vz += Math.cos(state.yaw) * throttleInput * 2.5 * clampedDt;

    // Trigger Air Flip Tricks!
    if (state.airFlipTimer <= 0) {
      if (input.kickflipPressed) {
        state.airFlipTimer = 0.42;
        state.airFlipDuration = 0.42;
        state.airFlipRoll = Math.PI * 2;
        state.airFlipYaw = 0;
        combo.addTrick({ name: 'Kickflip', basePoints: 250, category: 'flip' });
      } else if (input.heelflipPressed) {
        state.airFlipTimer = 0.42;
        state.airFlipDuration = 0.42;
        state.airFlipRoll = -Math.PI * 2;
        state.airFlipYaw = 0;
        combo.addTrick({ name: 'Heelflip', basePoints: 250, category: 'flip' });
      } else if (input.shoveItPressed) {
        state.airFlipTimer = 0.38;
        state.airFlipDuration = 0.38;
        state.airFlipRoll = 0;
        state.airFlipYaw = Math.PI;
        combo.addTrick({ name: 'Pop Shove-it', basePoints: 220, category: 'flip' });
      } else if (input.varialPressed) {
        state.airFlipTimer = 0.48;
        state.airFlipDuration = 0.48;
        state.airFlipRoll = Math.PI * 2;
        state.airFlipYaw = Math.PI;
        combo.addTrick({ name: 'Varial Kickflip', basePoints: 380, category: 'flip' });
      }
    } else {
      state.airFlipTimer = Math.max(0, state.airFlipTimer - clampedDt);
    }

    state.actionState = state.airFlipTimer > 0 ? 'air_trick' : 'ollie';

    // Integrate air position
    state.x += state.vx * clampedDt;
    state.y += state.vy * clampedDt;
    state.z += state.vz * clampedDt;

    resolveWallCollisions(state);

    // Check Grind Snap while airborne & not rising fast
    if (state.vy <= 4.5 && state.grindCooldown <= 0) {
      const railHit = findGrindRail(state.x, state.y, state.z);
      if (railHit) {
        state.grinding = true;
        state.grindRailId = railHit.rail.id;
        state.grindSegIndex = railHit.segIndex;
        state.grindT = railHit.t;
        state.grindBalance = 0;
        state.airFlipTimer = 0;
        state.airFlipRoll = 0;
        state.airFlipYaw = 0;

        const velDot =
          state.vx * railHit.tangent[0] + state.vz * railHit.tangent[2];
        state.grindDir = velDot >= 0 ? 1 : -1;

        const railYaw = Math.atan2(
          railHit.tangent[0] * state.grindDir,
          railHit.tangent[2] * state.grindDir
        );
        const angleDiff = Math.abs(normalizeAngle(state.yaw - railYaw));
        const isBoardslide = angleDiff > 0.65 && angleDiff < 2.45;
        state.grindAngleOffset = isBoardslide ? Math.PI * 0.5 : 0;

        // Award spin trick before grind if spun in air
        awardAirSpins(state, combo);

        const grindName =
          railHit.rail.kind === 'ledge'
            ? isBoardslide
              ? 'Lipslide'
              : '50-50 Ledge Grind'
            : isBoardslide
              ? 'Boardslide'
              : '50-50 Grind';
        combo.addTrick({ name: grindName, basePoints: 320, category: 'grind' });
        return;
      }
    }

    // Check Ground Landing
    const g = sampleGround(state.x, state.z, state.y);
    if (state.y <= g.groundY && state.vy <= 0) {
      state.y = g.groundY;
      state.vy = 0;
      state.grounded = true;
      state.groundY = g.groundY;
      state.groundNormal = g.normal;

      // Did we land mid-flip?
      if (state.airFlipTimer > 0.14) {
        state.falling = true;
        state.fallTimer = 0.95;
        combo.failCombo('LANDED PRIMO — BAIL!');
        return;
      }

      // Check yaw alignment with horizontal velocity
      const horizSpeed = Math.hypot(state.vx, state.vz);
      if (horizSpeed > 6.5) {
        const moveYaw = Math.atan2(state.vx, state.vz);
        const yawDiff = Math.abs(normalizeAngle(state.yaw - moveYaw));
        // Allow regular (0) or fakie/switch (PI), penalize sideways > 55 deg (unless holding manual)
        const offAxis = Math.min(yawDiff, Math.abs(Math.PI - yawDiff));
        if (offAxis > 1.05) {
          state.falling = true;
          state.fallTimer = 0.95;
          combo.failCombo('LANDED SIDEWAYS — BAIL!');
          return;
        }
        state.speed = yawDiff > Math.PI * 0.5 ? -horizSpeed : horizSpeed;
      } else {
        state.speed = horizSpeed;
      }

      awardAirSpins(state, combo);

      // Landing into Manual!
      if (input.manualHeld && Math.abs(state.speed) > 2.5) {
        state.manualing = true;
        state.manualBalance = 0;
        combo.addTrick({ name: 'Manual', basePoints: 150, category: 'manual' });
      } else {
        combo.bankCombo();
      }
    }
  }
}

function awardAirSpins(state: SkateboardPhysicsState, combo: ComboEngine): void {
  const deg = (state.airSpinAccum * 180) / Math.PI;
  if (deg >= 490) {
    combo.addTrick({ name: '540 Spin', basePoints: 650, category: 'spin' });
  } else if (deg >= 310) {
    combo.addTrick({ name: '360 Spin', basePoints: 420, category: 'spin' });
  } else if (deg >= 145) {
    combo.addTrick({ name: '180 Spin', basePoints: 200, category: 'spin' });
  }
  state.airSpinAccum = 0;
}
