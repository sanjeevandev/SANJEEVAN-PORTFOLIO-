export type DistrictId =
  | 'downtown'
  | 'skatepark'
  | 'campus'
  | 'coastal'
  | 'creative'
  | 'residential'
  | 'underground';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';
export type TimeOfDay = 'noon' | 'golden' | 'sunset' | 'night';
export type WeatherMode = 'clear' | 'overcast' | 'rain';
export type GameMode = 'free_roam' | 'stunt' | 'escape' | 'spots' | 'combo';
export type LandingQuality = 'clean' | 'sketchy' | 'bail';

export interface DistrictDef {
  id: DistrictId;
  name: string;
  subtitle: string;
  center: [number, number];
  radius: number;
  spawn: [number, number, number];
  spawnYaw: number;
  accentColor: string;
}

export interface PlatformBox {
  id: string;
  district: DistrictId;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color?: string;
  material?: 'concrete' | 'ivory' | 'champagne' | 'asphalt' | 'wood' | 'brick' | 'glass' | 'dark';
  rideableTop?: boolean;
  collidableSides?: boolean;
}

export type RampShape = 'wedge' | 'quarterpipe' | 'bowl_wall';

export interface RampSurface {
  id: string;
  district: DistrictId;
  shape: RampShape;
  x: number;
  y: number;
  z: number;
  width: number;
  length: number;
  height: number;
  yaw: number;
  color?: string;
}

export interface RailSpline {
  id: string;
  district: DistrictId;
  name: string;
  points: [number, number, number][];
  radius?: number;
  kind?: 'rail' | 'ledge';
  color?: string;
}

export interface CollectibleItem {
  id: string;
  district: DistrictId;
  position: [number, number, number];
  xp: number;
}

export interface SkateSpot {
  id: string;
  district: DistrictId;
  name: string;
  description: string;
  position: [number, number, number];
  radius: number;
  xpReward: number;
}

export interface PortfolioLandmark {
  id: string;
  district: DistrictId;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
  linkLabel?: string;
  linkUrl?: string;
  position: [number, number, number];
}

export type ChallengeKind =
  | 'score'
  | 'combo'
  | 'grind_chain'
  | 'time_trial'
  | 'spot_discovery';

export interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  district: DistrictId;
  kind: ChallengeKind;
  target: number;
  xpReward: number;
  checkpoints?: [number, number, number][];
  timeLimitSec?: number;
}

export interface BoardPreset {
  id: string;
  name: string;
  unlockLevel: number;
  deckColor: string;
  stripeColor: string;
  wheelColor: string;
  truckColor: string;
  speedBonus: number;
  popBonus: number;
}

export interface OutfitPreset {
  id: string;
  name: string;
  hoodieColor: string;
  pantsColor: string;
  shoeColor: string;
  capColor: string;
}

export interface KeyBindings {
  accelerate: string;
  brake: string;
  left: string;
  right: string;
  ollie: string;
  push: string;
  kickflip: string;
  heelflip: string;
  shoveIt: string;
  shove360: string;
  varial: string;
  manual: string;
  interact: string;
  respawn: string;
  replay: string;
}

export type SkaterActionState =
  | 'idle'
  | 'pushing'
  | 'riding'
  | 'crouching'
  | 'ollie'
  | 'air_trick'
  | 'grinding'
  | 'manual'
  | 'falling'
  | 'recovering'
  | 'celebrating';

export interface ActiveTrick {
  name: string;
  basePoints: number;
  category: 'flip' | 'spin' | 'grind' | 'manual' | 'air' | 'revert';
}

export interface SkateboardPhysicsState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number;
  yaw: number;
  pitch: number;
  roll: number;

  grounded: boolean;
  airTime: number;
  groundY: number;
  groundNormal: [number, number, number];
  onRamp: boolean;
  lastSafePos: [number, number, number];
  lastSafeYaw: number;

  // Crouch preload & impact absorption
  crouchPreload: number; // 0..1 when holding ollie
  impactCompression: number; // 0..1 landing squash
  celebrationTimer: number;

  // Air spin & flick tracking
  airSpinAccum: number;
  airFlipRoll: number;
  airFlipYaw: number;
  airFlipTimer: number;
  airFlipDuration: number;
  flickSide: -1 | 0 | 1;

  // Grind state
  grinding: boolean;
  grindRailId: string | null;
  grindSegIndex: number;
  grindT: number;
  grindDir: 1 | -1;
  grindBalance: number;
  grindAngleOffset: number;
  grindCooldown: number;

  // Manual state
  manualing: boolean;
  manualBalance: number;
  manualPitch: number;

  // Fall & recovery
  falling: boolean;
  fallTimer: number;
  recoverTimer: number;

  // Push & revert
  pushTimer: number;
  pushing: boolean;
  revertCooldown: number;

  actionState: SkaterActionState;
  crouchAmount: number;
}

export interface PhysicsEvents {
  popped: boolean;
  landedImpact: number; // > 0 when landed this tick
  landingQuality: LandingQuality | null;
  bailed: boolean;
  reverted: boolean;
  flipped: boolean;
  pushed: boolean;
}

export interface ReplayFrame {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  airFlipRoll: number;
  airFlipYaw: number;
  airFlipTimer: number;
  airFlipDuration: number;
  manualPitch: number;
  grindBalance: number;
  manualBalance: number;
  impactCompression: number;
  crouchPreload: number;
  pushTimer: number;
  actionState: SkaterActionState;
}

export interface GameInputState {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  olliePressed: boolean;
  ollieHeld: boolean;
  ollieReleased: boolean;
  push: boolean;
  kickflipPressed: boolean;
  heelflipPressed: boolean;
  shoveItPressed: boolean;
  shove360Pressed: boolean;
  varialPressed: boolean;
  manualPressed: boolean;
  manualHeld: boolean;
  steerAxis: number;
  throttleAxis: number;
}
