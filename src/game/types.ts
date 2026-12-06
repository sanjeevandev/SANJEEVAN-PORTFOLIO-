export type DistrictId =
  | 'downtown'
  | 'skatepark'
  | 'campus'
  | 'coastal'
  | 'creative'
  | 'residential';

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
  y: number; // bottom y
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
  y: number; // base y
  z: number;
  width: number;  // local X span
  length: number; // local Z span (direction of climb: -Z to +Z)
  height: number;
  yaw: number;    // rotation around Y in radians (0 = climbs toward +Z)
  color?: string;
}

export interface RailSpline {
  id: string;
  district: DistrictId;
  name: string;
  points: [number, number, number][]; // world coordinates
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
  varial: string;
  manual: string;
  interact: string;
  respawn: string;
}

export type SkaterActionState =
  | 'idle'
  | 'pushing'
  | 'riding'
  | 'ollie'
  | 'air_trick'
  | 'grinding'
  | 'manual'
  | 'falling'
  | 'recovering';

export interface ActiveTrick {
  name: string;
  basePoints: number;
  category: 'flip' | 'spin' | 'grind' | 'manual' | 'air' | 'revert';
}

export interface SkateboardPhysicsState {
  // Position & velocity
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number; // signed forward speed
  yaw: number;   // facing angle in radians
  pitch: number; // slope pitch
  roll: number;  // carving lean

  // Ground & air
  grounded: boolean;
  airTime: number;
  groundY: number;
  groundNormal: [number, number, number];
  lastSafePos: [number, number, number];
  lastSafeYaw: number;

  // Air spin tracking
  airSpinAccum: number;
  airFlipRoll: number;  // visual deck roll (kickflip/heelflip)
  airFlipYaw: number;   // visual deck yaw (shove-it)
  airFlipTimer: number;
  airFlipDuration: number;

  // Grind state
  grinding: boolean;
  grindRailId: string | null;
  grindSegIndex: number;
  grindT: number;
  grindDir: 1 | -1;
  grindBalance: number; // -1 to 1
  grindAngleOffset: number; // 0 = 50-50, ~PI/2 = boardslide
  grindCooldown: number;

  // Manual state
  manualing: boolean;
  manualBalance: number; // -1 to 1
  manualPitch: number;

  // Fall & recovery
  falling: boolean;
  fallTimer: number;
  recoverTimer: number;

  // Push & revert
  pushTimer: number;
  pushing: boolean;
  revertCooldown: number;

  // Animation state
  actionState: SkaterActionState;
  crouchAmount: number;
}

export interface GameInputState {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  olliePressed: boolean; // edge-triggered
  ollieHeld: boolean;
  push: boolean;
  kickflipPressed: boolean;
  heelflipPressed: boolean;
  shoveItPressed: boolean;
  varialPressed: boolean;
  manualPressed: boolean;
  manualHeld: boolean;
  steerAxis: number; // -1..1 for mobile/gamepad
  throttleAxis: number; // -1..1 for mobile/gamepad
}
