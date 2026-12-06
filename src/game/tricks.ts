import type { ActiveTrick } from './types';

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
    // Prevent spamming identical continuous trick name (e.g. holding manual)
    if (
      (trick.category === 'manual' || trick.category === 'grind') &&
      this.lastTrickName === trick.name &&
      this.activeTricks.length > 0
    ) {
      this.comboPoints += Math.round(trick.basePoints * 0.1);
      return;
    }

    this.activeTricks.push(trick);
    if (this.activeTricks.length > 8) {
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

  bankCombo(): { banked: number; multiplier: number } {
    if (this.multiplier === 0 || this.comboPoints === 0) {
      return { banked: 0, multiplier: 0 };
    }
    const mult = this.multiplier;
    const banked = Math.round(this.comboPoints * mult);
    this.totalScore += banked;
    this.totalTricksLanded += mult;
    if (banked > this.bestCombo) {
      this.bestCombo = banked;
    }
    this.statusBanner = {
      text: `LANDED +${banked.toLocaleString()} (${mult}×)`,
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
