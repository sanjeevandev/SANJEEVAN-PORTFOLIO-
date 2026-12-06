import type { ActiveTrick, LandingQuality, ReplayFrame, SkateboardPhysicsState } from './types';

export interface TrickSnapshot {
  totalScore: number;
  bestCombo: number;
  comboPoints: number;
  multiplier: number;
  activeTricks: ActiveTrick[];
  latestBanner: string;
  statusBanner: { text: string; kind: 'land' | 'bail' | 'info'; id: number } | null;
  totalGrinds: number;
  totalTricksLanded: number;
}

export class ComboEngine {
  totalScore = 0;
  bestCombo = 0;
  comboPoints = 0;
  multiplier = 0;
  activeTricks: ActiveTrick[] = [];
  latestBanner = '';
  statusBanner: { text: string; kind: 'land' | 'bail' | 'info'; id: number } | null = null;
  totalGrinds = 0;
  totalTricksLanded = 0;
  private bannerCounter = 1;
  private lastTrickName = '';

  addTrick(trick: ActiveTrick): void {
    if (
      (trick.category === 'manual' || trick.category === 'grind') &&
      this.lastTrickName === trick.name &&
      this.activeTricks.length > 0
    ) {
      this.comboPoints += Math.round(trick.basePoints * 0.1);
      return;
    }

    this.activeTricks.push(trick);
    if (this.activeTricks.length > 9) {
      this.activeTricks.shift();
    }
    this.comboPoints += trick.basePoints;
    this.multiplier += 1;
    this.latestBanner = trick.name;
    this.lastTrickName = trick.name;

    if (trick.category === 'grind') {
      this.totalGrinds += 1;
    }
  }

  addContinuousPoints(pts: number): void {
    if (this.multiplier > 0) {
      this.comboPoints += pts;
    }
  }

  bankCombo(quality: LandingQuality = 'clean'): { banked: number; multiplier: number } {
    if (this.multiplier === 0 || this.comboPoints === 0) {
      return { banked: 0, multiplier: 0 };
    }
    const mult = this.multiplier;
    const qualityMult = quality === 'clean' ? 1.25 : 0.75;
    const banked = Math.round(this.comboPoints * mult * qualityMult);
    this.totalScore += banked;
    this.totalTricksLanded += mult;
    if (banked > this.bestCombo) {
      this.bestCombo = banked;
    }
    const tag = quality === 'clean' ? 'CLEAN +25%' : 'SKETCHY';
    this.statusBanner = {
      text: `${tag} · +${banked.toLocaleString()} (${mult}×)`,
      kind: 'land',
      id: this.bannerCounter++,
    };
    this.comboPoints = 0;
    this.multiplier = 0;
    this.activeTricks = [];
    this.lastTrickName = '';
    return { banked, multiplier: mult };
  }

  failCombo(reason = 'BAIL! Combo Lost'): void {
    if (this.multiplier > 0) {
      this.statusBanner = {
        text: reason,
        kind: 'bail',
        id: this.bannerCounter++,
      };
    }
    this.comboPoints = 0;
    this.multiplier = 0;
    this.activeTricks = [];
    this.lastTrickName = '';
  }

  notifyInfo(text: string): void {
    this.statusBanner = {
      text,
      kind: 'info',
      id: this.bannerCounter++,
    };
  }

  getSnapshot(): TrickSnapshot {
    return {
      totalScore: this.totalScore,
      bestCombo: this.bestCombo,
      comboPoints: Math.round(this.comboPoints),
      multiplier: this.multiplier,
      activeTricks: [...this.activeTricks],
      latestBanner: this.latestBanner,
      statusBanner: this.statusBanner,
      totalGrinds: this.totalGrinds,
      totalTricksLanded: this.totalTricksLanded,
    };
  }
}

export class ReplayBuffer {
  private frames: ReplayFrame[] = [];
  private maxFrames = 420; // ~7 seconds at 60fps

  push(st: SkateboardPhysicsState): void {
    this.frames.push({
      x: st.x,
      y: st.y,
      z: st.z,
      yaw: st.yaw,
      pitch: st.pitch,
      roll: st.roll,
      speed: st.speed,
      airFlipRoll: st.airFlipRoll,
      airFlipYaw: st.airFlipYaw,
      airFlipTimer: st.airFlipTimer,
      airFlipDuration: st.airFlipDuration,
      manualPitch: st.manualPitch,
      grindBalance: st.grindBalance,
      manualBalance: st.manualBalance,
      impactCompression: st.impactCompression,
      crouchPreload: st.crouchPreload,
      pushTimer: st.pushTimer,
      actionState: st.actionState,
    });
    if (this.frames.length > this.maxFrames) {
      this.frames.shift();
    }
  }

  getFrames(): ReplayFrame[] {
    return [...this.frames];
  }
}
