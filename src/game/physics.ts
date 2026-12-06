import { CITY_PLATFORMS, CITY_RAILS, CITY_RAMPS, WORLD_BOUNDS } from './cityData';
import { ComboEngine } from './tricks';
import type {
  BoardPreset,
  GameInputState,
  LandingQuality,
  PhysicsEvents,
  RailSpline,
  RampSurface,
  SkateboardPhysicsState,
} from './types';

export const FIXED_DT = 1 / 120;
const GRAVITY = 22.0;
const BASE_TOP_SPEED = 25.0;
const PUSH_TOP_SPEED = 32.5;
const BASE_OLLIE_VEL = 8.6;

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
    onRamp: false,
    lastSafePos: [...pos],
    lastSafeYaw: yaw,
    crouchPreload: 0,
    impactCompression: 0,
    celebrationTimer: 0,
    airSpinAccum: 0,
    airFlipRoll: 0,
    airFlipYaw: 0,
    airFlipTimer: 0,
    airFlipDuration: 0.42,
    flickSide: 0,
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

export function clonePhysicsState(s: SkateboardPhysicsState): SkateboardPhysicsState {
  return {
    ...s,
    groundNormal: [...s.groundNormal],
    lastSafePos: [...s.lastSafePos],
  };
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export function interpolatePhysicsState(
  prev: SkateboardPhysicsState,
  curr: SkateboardPhysicsState,
  alpha: number
): SkateboardPhysicsState {
  return {
    ...curr,
    x: prev.x + (curr.x - prev.x) * alpha,
    y: prev.y + (curr.y - prev.y) * alpha,
    z: prev.z + (curr.z - prev.z) * alpha,
    yaw: lerpAngle(prev.yaw, curr.yaw, alpha),
    pitch: prev.pitch + (curr.pitch - prev.pitch) * alpha,
    roll: prev.roll + (curr.roll - prev.roll) * alpha,
    manualPitch: prev.manualPitch + (curr.manualPitch - prev.manualPitch) * alpha,
    impactCompression: prev.impactCompression + (curr.impactCompression - prev.impactCompression) * alpha,
    crouchPreload: prev.crouchPreload + (curr.crouchPreload - prev.crouchPreload) * alpha,
  };
}

function evalRamp(
  ramp: RampSurface,
  wx: number,
  wz: number
): { y: number; normal: [number, number, number]; onRamp: boolean; isTransition: boolean } | null {
  const dx = wx - ramp.x;
  const dz = wz - ramp.z;
  const cosY = Math.cos(-ramp.yaw);
  const sinY = Math.sin(-ramp.yaw);
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;

  const halfW = ramp.width * 0.5;
  const halfL = ramp.length * 0.5;
  if (Math.abs(lx) > halfW || Math.abs(lz) > halfL) return null;

  const t = Math.max(0, Math.min(1, (lz + halfL) / ramp.length));
  let h = 0;
  let slopeLocalZ = 0;

  if (ramp.shape === 'wedge') {
    h = ramp.height * t;
    slopeLocalZ = ramp.height / ramp.length;
  } else {
    h = ramp.height * Math.pow(t, 1.85);
    slopeLocalZ = (ramp.height * 1.85 * Math.pow(Math.max(0.02, t), 0.85)) / ramp.length;
  }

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
    isTransition: ramp.shape !== 'wedge',
  };
}

export function sampleGround(
  x: number,
  z: number,
  currentY: number
): { groundY: number; normal: [number, number, number]; onRamp: boolean; isTransition: boolean } {
  // Underground parking floor fallback when inside garage footprint and below roof
  let bestY = -0.1;
  if (x >= -75 && x <= -29 && z >= -75 && z <= -29 && currentY < -0.2) {
    bestY = -3.8;
  }
  let bestNormal: [number, number, number] = [0, 1, 0];
  let onRamp = false;
  let isTransition = false;

  for (let i = 0; i < CITY_PLATFORMS.length; i++) {
    const p = CITY_PLATFORMS[i];
    if (!p.rideableTop) continue;
    const halfW = p.w * 0.5;
    const halfD = p.d * 0.5;
    if (Math.abs(x - p.x) <= halfW && Math.abs(z - p.z) <= halfD) {
      const topY = p.y + p.h;
      if (topY <= currentY + 0.85 && topY > bestY) {
        bestY = topY;
        bestNormal = [0, 1, 0];
        onRamp = false;
        isTransition = false;
      }
    }
  }

  for (let i = 0; i < CITY_RAMPS.length; i++) {
    const r = CITY_RAMPS[i];
    const hit = evalRamp(r, x, z);
    if (hit && hit.y <= currentY + 1.35 && hit.y >= bestY - 0.14) {
      bestY = hit.y;
      bestNormal = hit.normal;
      onRamp = true;
      isTransition = hit.isTransition;
    }
  }

  return { groundY: bestY < -0.05 && currentY >= -0.2 ? 0 : bestY, normal: bestNormal, onRamp, isTransition };
}

function resolveWallCollisions(state: SkateboardPhysicsState): boolean {
  let hitHard = false;
  const radius = 0.55;

  for (let i = 0; i < CITY_PLATFORMS.length; i++) {
    const p = CITY_PLATFORMS[i];
    if (!p.collidableSides) continue;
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
      if (impact > 24) hitHard = true;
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

      if (horizDist < 1.1 && vertDist < 0.85 && horizDist + vertDist < bestDist) {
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
): PhysicsEvents {
  const events: PhysicsEvents = {
    popped: false,
    landedImpact: 0,
    landingQuality: null,
    bailed: false,
    reverted: false,
    flipped: false,
    pushed: false,
  };

  const clampedDt = Math.min(dt, 0.025);

  if (state.grindCooldown > 0) state.grindCooldown -= clampedDt;
  if (state.revertCooldown > 0) state.revertCooldown -= clampedDt;
  if (state.celebrationTimer > 0) state.celebrationTimer -= clampedDt;
  if (state.impactCompression > 0) {
    state.impactCompression = Math.max(0, state.impactCompression - clampedDt * 4.5);
  }

  // Out of bounds check
  if (Math.abs(state.x) > WORLD_BOUNDS || Math.abs(state.z) > WORLD_BOUNDS || state.y < -12) {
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
    events.bailed = true;
    return events;
  }

  // Falling & Recovery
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
      state.recoverTimer = 0.42;
      state.speed = 0;
      state.vx = 0;
      state.vz = 0;
      state.pitch = 0;
      state.roll = 0;
      state.airFlipRoll = 0;
      state.airFlipYaw = 0;
    }
    return events;
  }

  if (state.recoverTimer > 0) {
    state.recoverTimer -= clampedDt;
    state.actionState = 'recovering';
    return events;
  }

  const steerInput =
    input.steerAxis !== 0
      ? input.steerAxis
      : (input.left ? 1 : 0) - (input.right ? 1 : 0);

  const throttleInput =
    input.throttleAxis !== 0
      ? input.throttleAxis
      : (input.accelerate ? 1 : 0) - (input.brake ? 1 : 0);

  // Grinding
  if (state.grinding && state.grindRailId) {
    const rail = CITY_RAILS.find((r) => r.id === state.grindRailId);
    if (!rail) {
      state.grinding = false;
    } else {
      const a = rail.points[state.grindSegIndex];
      const b = rail.points[state.grindSegIndex + 1];
      const segLen = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const grindSpeed = Math.max(11.5, Math.abs(state.speed));
      state.grindT += (state.grindDir * grindSpeed * clampedDt) / Math.max(0.5, segLen);

      if (state.grindT > 1) {
        if (state.grindSegIndex < rail.points.length - 2) {
          state.grindSegIndex += 1;
          state.grindT = 0;
        } else {
          state.grinding = false;
          state.grindRailId = null;
          state.grindCooldown = 0.28;
          state.vy = 2.2;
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
          state.vy = 2.2;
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

        const wobble = Math.sin(performance.now() * 0.0045) * 0.45 + state.grindBalance * 0.55;
        state.grindBalance += (wobble - steerInput * 1.9) * clampedDt;
        state.roll = state.grindBalance * 0.35;
        state.actionState = 'grinding';

        combo.addContinuousPoints(clampedDt * 230);

        if (Math.abs(state.grindBalance) > 1.05) {
          state.grinding = false;
          state.grindRailId = null;
          state.falling = true;
          state.fallTimer = 0.95;
          combo.failCombo('LOST GRIND BALANCE!');
          events.bailed = true;
          return events;
        }

        if (input.olliePressed || input.ollieReleased) {
          state.grinding = false;
          state.grindRailId = null;
          state.grindCooldown = 0.25;
          state.grounded = false;
          state.vy = BASE_OLLIE_VEL + 1.0 + board.popBonus;
          state.airTime = 0;
          state.airSpinAccum = 0;
          state.actionState = 'ollie';
          combo.addTrick({ name: 'Ollie Out', basePoints: 100, category: 'air' });
          events.popped = true;
        }
        return events;
      }
    }
  }

  const topSpeed = (input.push ? PUSH_TOP_SPEED : BASE_TOP_SPEED) + board.speedBonus;

  if (state.grounded) {
    const gNow = sampleGround(state.x, state.z, state.y);
    state.onRamp = gNow.onRamp;
    if (!gNow.onRamp && gNow.groundY > -0.2 && gNow.groundY < 0.2) {
      state.lastSafePos = [state.x, gNow.groundY + 0.1, state.z];
      state.lastSafeYaw = state.yaw;
    }

    // Acceleration, Pushing & Transition Pumping
    if (throttleInput > 0) {
      const pumpBoost = gNow.isTransition ? 8.5 : 0;
      const accel = (input.push ? 22.5 : 15.0) + pumpBoost;
      state.speed += accel * throttleInput * clampedDt;
      if (input.push) {
        const prevPhase = Math.floor(state.pushTimer / Math.PI);
        state.pushing = true;
        state.pushTimer += clampedDt * 6.5;
        if (Math.floor(state.pushTimer / Math.PI) !== prevPhase) {
          events.pushed = true;
        }
      } else {
        state.pushing = false;
      }
    } else if (throttleInput < 0) {
      state.pushing = false;
      if (state.speed > 1.0) {
        state.speed -= 25.0 * clampedDt;
      } else {
        state.speed += 9.5 * throttleInput * clampedDt;
      }
    } else {
      state.pushing = false;
      const rollingResistance = state.manualing ? 2.0 : 3.1;
      if (Math.abs(state.speed) > 0.1) {
        state.speed -= Math.sign(state.speed) * rollingResistance * clampedDt;
      } else {
        state.speed = 0;
      }
    }

    // Slope gravity along forward vector
    const fwdX = Math.sin(state.yaw);
    const fwdZ = Math.cos(state.yaw);
    const slopeAccel = (state.groundNormal[0] * fwdX + state.groundNormal[2] * fwdZ) * 21.0;
    state.speed += slopeAccel * clampedDt;
    state.speed = Math.max(-10, Math.min(topSpeed, state.speed));

    // Carving & steering
    const speedFactor = Math.min(1, Math.abs(state.speed) / 6.0);
    const turnRate = (state.manualing ? 1.8 : 2.45) * (0.35 + 0.65 * speedFactor);
    const turnDir = state.speed >= -0.2 ? 1 : -1;
    state.yaw += steerInput * turnRate * turnDir * clampedDt;
    state.roll += (steerInput * 0.28 * speedFactor - state.roll) * Math.min(1, clampedDt * 11);

    // Revert powerslide
    if (
      throttleInput < -0.5 &&
      Math.abs(steerInput) > 0.5 &&
      Math.abs(state.speed) > 10 &&
      state.revertCooldown <= 0 &&
      !state.manualing
    ) {
      state.yaw += Math.PI * steerInput * 0.55;
      state.speed *= 0.8;
      state.revertCooldown = 0.75;
      combo.addTrick({ name: 'Revert', basePoints: 180, category: 'revert' });
      events.reverted = true;
    }

    // Manual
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
      combo.addContinuousPoints(clampedDt * 145);
      if (Math.abs(state.manualBalance) > 1.08) {
        state.manualing = false;
        state.falling = true;
        state.fallTimer = 0.85;
        combo.failCombo('MANUAL SCRAPED!');
        events.bailed = true;
        return events;
      }
    } else {
      state.manualPitch += (0 - state.manualPitch) * Math.min(1, clampedDt * 12);
    }

    // Horizontal motion
    state.vx = Math.sin(state.yaw) * state.speed;
    state.vz = Math.cos(state.yaw) * state.speed;
    state.x += state.vx * clampedDt;
    state.z += state.vz * clampedDt;

    if (resolveWallCollisions(state)) {
      state.falling = true;
      state.fallTimer = 0.9;
      combo.failCombo('CRASHED!');
      events.bailed = true;
      return events;
    }

    const nextG = sampleGround(state.x, state.z, state.y);
    const heightDiff = nextG.groundY - state.y;

    if (heightDiff < -0.45 && Math.abs(state.speed) > 8.5) {
      state.grounded = false;
      state.manualing = false;
      state.vy = Math.max(3.8, Math.abs(state.speed) * 0.38);
      state.airTime = 0;
      state.airSpinAccum = 0;
      state.crouchPreload = 0;
    } else if (nextG.groundY < state.y - 0.35) {
      state.grounded = false;
      state.manualing = false;
      state.vy = 0;
      state.airTime = 0;
      state.airSpinAccum = 0;
      state.crouchPreload = 0;
    } else {
      state.y = nextG.groundY;
      state.groundY = nextG.groundY;
      state.groundNormal = nextG.normal;
      state.onRamp = nextG.onRamp;
      const slopeDot =
        nextG.normal[0] * Math.sin(state.yaw) + nextG.normal[2] * Math.cos(state.yaw);
      const targetPitch = -Math.asin(Math.max(-0.8, Math.min(0.8, slopeDot)));
      state.pitch += (targetPitch - state.pitch) * Math.min(1, clampedDt * 14);
    }

    // Ollie Crouch Pre-load & Pop!
    if (input.ollieHeld && !input.ollieReleased) {
      state.crouchPreload = Math.min(1, state.crouchPreload + clampedDt * 3.8);
    }
    const shouldPop = input.ollieReleased || (input.olliePressed && state.crouchPreload === 0);
    if (shouldPop && state.grounded) {
      const chargeBonus = state.crouchPreload * 2.2;
      state.crouchPreload = 0;
      state.grounded = false;
      state.manualing = false;
      state.manualPitch = 0;
      const rampBoost = nextG.onRamp ? Math.max(0, Math.abs(state.speed) * 0.24) : 0;
      state.vy = BASE_OLLIE_VEL + chargeBonus + board.popBonus + rampBoost;
      state.airTime = 0;
      state.airSpinAccum = 0;
      state.airFlipTimer = 0;
      state.airFlipRoll = 0;
      state.airFlipYaw = 0;
      state.flickSide = 0;
      state.actionState = 'ollie';
      combo.addTrick({
        name: nextG.onRamp ? 'Ramp Ollie' : 'Ollie',
        basePoints: nextG.onRamp ? 140 : 100,
        category: 'air',
      });
      events.popped = true;
    } else if (state.grounded) {
      if (state.celebrationTimer > 0) {
        state.actionState = 'celebrating';
      } else if (state.crouchPreload > 0.08) {
        state.actionState = 'crouching';
      } else if (state.manualing) {
        state.actionState = 'manual';
      } else if (state.pushing) {
        state.actionState = 'pushing';
      } else if (Math.abs(state.speed) > 0.6) {
        state.actionState = 'riding';
      } else {
        state.actionState = 'idle';
      }

      if (!state.manualing && combo.multiplier > 0 && state.revertCooldown <= 0) {
        const res = combo.bankCombo('clean');
        if (res.banked >= 1500) state.celebrationTimer = 1.2;
      }
    }
  } else {
    // Airborne
    state.airTime += clampedDt;
    state.vy -= GRAVITY * clampedDt;

    const spinRate = 5.5;
    const dYaw = steerInput * spinRate * clampedDt;
    state.yaw += dYaw;
    state.airSpinAccum += Math.abs(dYaw);

    state.vx += Math.sin(state.yaw) * throttleInput * 2.5 * clampedDt;
    state.vz += Math.cos(state.yaw) * throttleInput * 2.5 * clampedDt;

    if (state.airFlipTimer <= 0) {
      if (input.kickflipPressed) {
        state.airFlipTimer = 0.4;
        state.airFlipDuration = 0.4;
        state.airFlipRoll = Math.PI * 2;
        state.airFlipYaw = 0;
        state.flickSide = 1;
        combo.addTrick({ name: 'Kickflip', basePoints: 250, category: 'flip' });
        events.flipped = true;
      } else if (input.heelflipPressed) {
        state.airFlipTimer = 0.4;
        state.airFlipDuration = 0.4;
        state.airFlipRoll = -Math.PI * 2;
        state.airFlipYaw = 0;
        state.flickSide = -1;
        combo.addTrick({ name: 'Heelflip', basePoints: 250, category: 'flip' });
        events.flipped = true;
      } else if (input.shoveItPressed) {
        state.airFlipTimer = 0.36;
        state.airFlipDuration = 0.36;
        state.airFlipRoll = 0;
        state.airFlipYaw = Math.PI;
        state.flickSide = 1;
        combo.addTrick({ name: 'Pop Shove-it', basePoints: 220, category: 'flip' });
        events.flipped = true;
      } else if (input.shove360Pressed) {
        state.airFlipTimer = 0.46;
        state.airFlipDuration = 0.46;
        state.airFlipRoll = 0;
        state.airFlipYaw = Math.PI * 2;
        state.flickSide = 1;
        combo.addTrick({ name: '360 Shove-it', basePoints: 340, category: 'flip' });
        events.flipped = true;
      } else if (input.varialPressed) {
        state.airFlipTimer = 0.46;
        state.airFlipDuration = 0.46;
        state.airFlipRoll = Math.PI * 2;
        state.airFlipYaw = Math.PI;
        state.flickSide = 1;
        combo.addTrick({ name: 'Varial Kickflip', basePoints: 380, category: 'flip' });
        events.flipped = true;
      }
    } else {
      state.airFlipTimer = Math.max(0, state.airFlipTimer - clampedDt);
      if (state.airFlipTimer === 0) state.flickSide = 0;
    }

    state.actionState = state.airFlipTimer > 0 ? 'air_trick' : 'ollie';

    state.x += state.vx * clampedDt;
    state.y += state.vy * clampedDt;
    state.z += state.vz * clampedDt;

    resolveWallCollisions(state);

    // Grind snap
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
        state.flickSide = 0;

        const velDot = state.vx * railHit.tangent[0] + state.vz * railHit.tangent[2];
        state.grindDir = velDot >= 0 ? 1 : -1;

        const railYaw = Math.atan2(
          railHit.tangent[0] * state.grindDir,
          railHit.tangent[2] * state.grindDir
        );
        const angleDiff = Math.abs(normalizeAngle(state.yaw - railYaw));
        const isBoardslide = angleDiff > 0.65 && angleDiff < 2.45;
        state.grindAngleOffset = isBoardslide ? Math.PI * 0.5 : 0;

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
        events.landedImpact = 0.45;
        return events;
      }
    }

    // Ground landing
    const g = sampleGround(state.x, state.z, state.y);
    if (state.y <= g.groundY && state.vy <= 0) {
      const impactVel = Math.abs(state.vy);
      state.y = g.groundY;
      state.vy = 0;
      state.grounded = true;
      state.groundY = g.groundY;
      state.groundNormal = g.normal;
      state.impactCompression = Math.min(1, impactVel / 13.5);
      events.landedImpact = state.impactCompression;

      if (state.airFlipTimer > 0.14) {
        state.falling = true;
        state.fallTimer = 0.95;
        combo.failCombo('LANDED PRIMO — BAIL!');
        events.bailed = true;
        events.landingQuality = 'bail';
        return events;
      }

      if (state.airTime > 0.85 && state.onRamp) {
        combo.addTrick({ name: 'Big Ramp Air', basePoints: 260, category: 'air' });
      }

      let quality: LandingQuality = 'clean';
      const horizSpeed = Math.hypot(state.vx, state.vz);
      if (horizSpeed > 6.0) {
        const moveYaw = Math.atan2(state.vx, state.vz);
        const yawDiff = Math.abs(normalizeAngle(state.yaw - moveYaw));
        const offAxis = Math.min(yawDiff, Math.abs(Math.PI - yawDiff));
        if (offAxis > 1.05) {
          state.falling = true;
          state.fallTimer = 0.95;
          combo.failCombo('LANDED SIDEWAYS — BAIL!');
          events.bailed = true;
          events.landingQuality = 'bail';
          return events;
        } else if (offAxis > 0.36) {
          quality = 'sketchy';
        }
        state.speed = yawDiff > Math.PI * 0.5 ? -horizSpeed : horizSpeed;
      } else {
        state.speed = horizSpeed;
      }
      events.landingQuality = quality;

      awardAirSpins(state, combo);

      if (input.manualHeld && Math.abs(state.speed) > 2.5) {
        state.manualing = true;
        state.manualBalance = 0;
        combo.addTrick({ name: 'Manual', basePoints: 150, category: 'manual' });
      } else {
        const res = combo.bankCombo(quality);
        if (res.banked >= 1500) state.celebrationTimer = 1.2;
      }
    }
  }

  return events;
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
