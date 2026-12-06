import type {
  BoardPreset,
  ChallengeDef,
  CollectibleItem,
  DistrictDef,
  KeyBindings,
  OutfitPreset,
  PlatformBox,
  PortfolioLandmark,
  RailSpline,
  RampSurface,
  SkateSpot,
} from './types';

export const WORLD_BOUNDS = 225;

export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  accelerate: 'KeyW',
  brake: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
  ollie: 'Space',
  push: 'ShiftLeft',
  kickflip: 'KeyJ',
  heelflip: 'KeyK',
  shoveIt: 'KeyL',
  shove360: 'KeyU',
  varial: 'KeyI',
  manual: 'KeyM',
  interact: 'KeyE',
  respawn: 'KeyR',
  replay: 'KeyV',
};

export const DISTRICTS: DistrictDef[] = [
  {
    id: 'downtown',
    name: 'Downtown Plaza',
    subtitle: 'Central Skyline, Stair Sets & Marble Ledges',
    center: [0, 0],
    radius: 56,
    spawn: [0, 0.25, 10],
    spawnYaw: Math.PI,
    accentColor: '#EFA15F',
  },
  {
    id: 'skatepark',
    name: 'Apex Skatepark',
    subtitle: 'Halfpipes, Concrete Bowl, Mega Ramp & Rails',
    center: [-105, 0],
    radius: 54,
    spawn: [-78, 0.25, 0],
    spawnYaw: Math.PI / 2,
    accentColor: '#E8A85A',
  },
  {
    id: 'campus',
    name: 'Campus Courtyard',
    subtitle: 'University Steps, Colonnade & Library',
    center: [0, 105],
    radius: 52,
    spawn: [0, 0.25, 72],
    spawnYaw: 0,
    accentColor: '#C6A66B',
  },
  {
    id: 'coastal',
    name: 'Coastal Boardwalk',
    subtitle: 'Oceanfront Pier, Palm Boulevard & Beach',
    center: [0, -110],
    radius: 55,
    spawn: [0, 0.25, -75],
    spawnYaw: Math.PI,
    accentColor: '#6BA8C6',
  },
  {
    id: 'creative',
    name: 'Creative & Tech District',
    subtitle: 'Studios, Warehouses & Rooftop Skate Deck',
    center: [105, 0],
    radius: 54,
    spawn: [75, 0.25, 0],
    spawnYaw: -Math.PI / 2,
    accentColor: '#D98A4E',
  },
  {
    id: 'residential',
    name: 'Residential Hills',
    subtitle: 'Neighborhood Streets, Houses & Mini-Park',
    center: [-105, 105],
    radius: 52,
    spawn: [-85, 0.25, 85],
    spawnYaw: Math.PI * 0.75,
    accentColor: '#8FB07C',
  },
  {
    id: 'underground',
    name: 'Underground Parking',
    subtitle: 'Subterranean Garage, Concrete Pillars & Ledges',
    center: [-52, -52],
    radius: 34,
    spawn: [-52, -3.5, -42],
    spawnYaw: Math.PI,
    accentColor: '#A89F91',
  },
];

// ============================================================================
// PLATFORMS, ROADS, STAIRS, BUILDINGS & ROOFTOPS
// ============================================================================
export const CITY_PLATFORMS: PlatformBox[] = [
  // --- Connecting Avenues (slightly raised curb-free asphalt ribbons) ---
  { id: 'road-ew-1', district: 'downtown', x: -52, y: -0.08, z: 0, w: 56, h: 0.1, d: 14, material: 'asphalt', rideableTop: true },
  { id: 'road-ew-2', district: 'downtown', x: 52, y: -0.08, z: 0, w: 56, h: 0.1, d: 14, material: 'asphalt', rideableTop: true },
  { id: 'road-ns-1', district: 'downtown', x: 0, y: -0.08, z: 54, w: 14, h: 0.1, d: 58, material: 'asphalt', rideableTop: true },
  { id: 'road-ns-2', district: 'downtown', x: 0, y: -0.08, z: -55, w: 14, h: 0.1, d: 60, material: 'asphalt', rideableTop: true },
  { id: 'road-sp-res', district: 'residential', x: -105, y: -0.08, z: 52, w: 12, h: 0.1, d: 56, material: 'asphalt', rideableTop: true },
  { id: 'road-res-cam', district: 'residential', x: -52, y: -0.08, z: 105, w: 58, h: 0.1, d: 12, material: 'asphalt', rideableTop: true },
  { id: 'road-co-cr', district: 'coastal', x: 64, y: -0.08, z: -64, w: 12, h: 0.1, d: 90, material: 'asphalt', rideableTop: true },

  // --- DOWNTOWN DISTRICT ---
  { id: 'dt-plaza-base', district: 'downtown', x: 0, y: -0.04, z: 0, w: 62, h: 0.08, d: 62, material: 'ivory', rideableTop: true },
  // Central raised stage & stair set
  { id: 'dt-stage', district: 'downtown', x: 0, y: 0, z: -14, w: 22, h: 1.5, d: 12, material: 'champagne', rideableTop: true, collidableSides: true },
  // 5-step stair set on +Z face of stage
  { id: 'dt-stair-1', district: 'downtown', x: 0, y: 0, z: -7.4, w: 10, h: 0.3, d: 1.2, material: 'ivory', rideableTop: true },
  { id: 'dt-stair-2', district: 'downtown', x: 0, y: 0, z: -8.6, w: 10, h: 0.6, d: 1.2, material: 'ivory', rideableTop: true },
  { id: 'dt-stair-3', district: 'downtown', x: 0, y: 0, z: -9.8, w: 10, h: 0.9, d: 1.2, material: 'ivory', rideableTop: true },
  { id: 'dt-stair-4', district: 'downtown', x: 0, y: 0, z: -11.0, w: 10, h: 1.2, d: 1.2, material: 'ivory', rideableTop: true },
  // Marble manual/grind pads in Downtown
  { id: 'dt-pad-w', district: 'downtown', x: -16, y: 0, z: 4, w: 4, h: 0.55, d: 16, material: 'champagne', rideableTop: true, collidableSides: true },
  { id: 'dt-pad-e', district: 'downtown', x: 16, y: 0, z: 4, w: 4, h: 0.55, d: 16, material: 'champagne', rideableTop: true, collidableSides: true },
  { id: 'dt-fountain-rim', district: 'downtown', x: 0, y: 0, z: 18, w: 10, h: 0.6, d: 10, material: 'champagne', rideableTop: true, collidableSides: true },
  // Downtown Skyline Towers (perimeter)
  { id: 'dt-tower-nw', district: 'downtown', x: -34, y: 0, z: -32, w: 14, h: 32, d: 14, material: 'glass', collidableSides: true },
  { id: 'dt-tower-ne', district: 'downtown', x: 34, y: 0, z: -32, w: 14, h: 38, d: 14, material: 'dark', collidableSides: true },
  { id: 'dt-tower-sw', district: 'downtown', x: -34, y: 0, z: 32, w: 14, h: 26, d: 14, material: 'concrete', collidableSides: true },
  { id: 'dt-tower-se', district: 'downtown', x: 34, y: 0, z: 32, w: 14, h: 30, d: 14, material: 'glass', collidableSides: true },

  // --- SKATEPARK DISTRICT (-105, 0) ---
  { id: 'sp-slab', district: 'skatepark', x: -105, y: -0.04, z: 0, w: 72, h: 0.08, d: 68, material: 'concrete', rideableTop: true },
  // Central Funbox plateau
  { id: 'sp-funbox-top', district: 'skatepark', x: -105, y: 0, z: 0, w: 10, h: 1.4, d: 8, material: 'champagne', rideableTop: true, collidableSides: true },
  // Halfpipe decks (West & East)
  { id: 'sp-hp-deck-w', district: 'skatepark', x: -127, y: 0, z: -18, w: 4, h: 3.4, d: 16, material: 'concrete', rideableTop: true, collidableSides: true },
  { id: 'sp-hp-deck-e', district: 'skatepark', x: -109, y: 0, z: -18, w: 4, h: 3.4, d: 16, material: 'concrete', rideableTop: true, collidableSides: true },
  // Mega Ramp roll-in tower
  { id: 'sp-mega-tower', district: 'skatepark', x: -134, y: 0, z: 20, w: 10, h: 7.5, d: 12, material: 'dark', rideableTop: true, collidableSides: true },
  { id: 'sp-mega-landing-deck', district: 'skatepark', x: -86, y: 0, z: 20, w: 8, h: 3.2, d: 12, material: 'concrete', rideableTop: true, collidableSides: true },
  // Concrete Bowl outer decks
  { id: 'sp-bowl-deck-n', district: 'skatepark', x: -88, y: 0, z: -26, w: 20, h: 2.6, d: 4, material: 'ivory', rideableTop: true, collidableSides: true },
  { id: 'sp-bowl-deck-s', district: 'skatepark', x: -88, y: 0, z: -8, w: 20, h: 2.6, d: 4, material: 'ivory', rideableTop: true, collidableSides: true },
  { id: 'sp-bowl-deck-w', district: 'skatepark', x: -98, y: 0, z: -17, w: 4, h: 2.6, d: 14, material: 'ivory', rideableTop: true, collidableSides: true },
  { id: 'sp-bowl-deck-e', district: 'skatepark', x: -78, y: 0, z: -17, w: 4, h: 2.6, d: 14, material: 'ivory', rideableTop: true, collidableSides: true },

  // --- CAMPUS DISTRICT (0, 105) ---
  { id: 'cam-courtyard', district: 'campus', x: 0, y: -0.04, z: 105, w: 68, h: 0.08, d: 64, material: 'ivory', rideableTop: true },
  // University Library Building + wide stepped terrace
  { id: 'cam-terrace', district: 'campus', x: 0, y: 0, z: 122, w: 34, h: 1.8, d: 16, material: 'champagne', rideableTop: true, collidableSides: true },
  { id: 'cam-stair-1', district: 'campus', x: 0, y: 0, z: 110.2, w: 18, h: 0.45, d: 1.6, material: 'ivory', rideableTop: true },
  { id: 'cam-stair-2', district: 'campus', x: 0, y: 0, z: 111.8, w: 18, h: 0.9, d: 1.6, material: 'ivory', rideableTop: true },
  { id: 'cam-stair-3', district: 'campus', x: 0, y: 0, z: 113.4, w: 18, h: 1.35, d: 1.6, material: 'ivory', rideableTop: true },
  { id: 'cam-library-bldg', district: 'campus', x: 0, y: 1.8, z: 132, w: 28, h: 11, d: 12, material: 'ivory', collidableSides: true },
  // Side Academic Wings
  { id: 'cam-wing-w', district: 'campus', x: -28, y: 0, z: 102, w: 10, h: 9, d: 28, material: 'brick', collidableSides: true },
  { id: 'cam-wing-e', district: 'campus', x: 28, y: 0, z: 102, w: 10, h: 9, d: 28, material: 'brick', collidableSides: true },
  // Courtyard manual benches
  { id: 'cam-bench-w', district: 'campus', x: -12, y: 0, z: 96, w: 2.2, h: 0.55, d: 12, material: 'champagne', rideableTop: true, collidableSides: true },
  { id: 'cam-bench-e', district: 'campus', x: 12, y: 0, z: 96, w: 2.2, h: 0.55, d: 12, material: 'champagne', rideableTop: true, collidableSides: true },

  // --- COASTAL DISTRICT (0, -110) ---
  { id: 'co-blvd', district: 'coastal', x: 0, y: -0.04, z: -95, w: 96, h: 0.08, d: 18, material: 'asphalt', rideableTop: true },
  { id: 'co-boardwalk', district: 'coastal', x: 0, y: 0, z: -110, w: 104, h: 0.45, d: 14, material: 'wood', rideableTop: true, collidableSides: true },
  { id: 'co-pier', district: 'coastal', x: 0, y: 0, z: -132, w: 14, h: 0.5, d: 30, material: 'wood', rideableTop: true, collidableSides: true },
  { id: 'co-sand-bank', district: 'coastal', x: 0, y: -0.3, z: -135, w: 140, h: 0.3, d: 44, material: 'champagne', rideableTop: true },

  // --- CREATIVE & TECH DISTRICT (105, 0) ---
  { id: 'cr-lot', district: 'creative', x: 105, y: -0.04, z: 0, w: 72, h: 0.08, d: 68, material: 'concrete', rideableTop: true },
  // Warehouse 1 (with rideable rooftop skate deck!)
  { id: 'cr-warehouse-1', district: 'creative', x: 112, y: 0, z: -14, w: 26, h: 4.5, d: 22, material: 'brick', rideableTop: true, collidableSides: true },
  // Studio 2 (AttackTrace HQ)
  { id: 'cr-studio-2', district: 'creative', x: 112, y: 0, z: 18, w: 24, h: 5.5, d: 18, material: 'dark', rideableTop: true, collidableSides: true },
  // Skybridge connecting Warehouse 1 rooftop to Studio 2 rooftop!
  { id: 'cr-skybridge', district: 'creative', x: 112, y: 4.3, z: 2, w: 6, h: 0.4, d: 12, material: 'champagne', rideableTop: true },
  // HEPNA MART Pavilion
  { id: 'cr-hepna-pad', district: 'creative', x: 84, y: 0, z: -18, w: 16, h: 0.8, d: 14, material: 'ivory', rideableTop: true, collidableSides: true },

  // --- RESIDENTIAL DISTRICT (-105, 105) ---
  { id: 'res-plaza', district: 'residential', x: -105, y: -0.04, z: 105, w: 66, h: 0.08, d: 66, material: 'asphalt', rideableTop: true },
  // Houses
  { id: 'res-house-1', district: 'residential', x: -126, y: 0, z: 86, w: 14, h: 7, d: 12, material: 'ivory', collidableSides: true },
  { id: 'res-house-2', district: 'residential', x: -126, y: 0, z: 122, w: 14, h: 7, d: 12, material: 'champagne', collidableSides: true },
  { id: 'res-house-3', district: 'residential', x: -84, y: 0, z: 124, w: 14, h: 6.5, d: 12, material: 'brick', collidableSides: true },
  // Neighborhood Mini-Park pad
  { id: 'res-minipark', district: 'residential', x: -96, y: 0, z: 98, w: 20, h: 0.15, d: 16, material: 'concrete', rideableTop: true },

  // --- UNDERGROUND PARKING (-52, -52, floor y = -3.8) ---
  { id: 'ug-floor', district: 'underground', x: -52, y: -4.0, z: -52, w: 46, h: 0.2, d: 46, material: 'concrete', rideableTop: true },
  { id: 'ug-roof', district: 'underground', x: -52, y: 0.2, z: -56, w: 46, h: 0.35, d: 34, material: 'asphalt', rideableTop: true },
  { id: 'ug-pillar-1', district: 'underground', x: -64, y: -3.8, z: -48, w: 1.8, h: 4.0, d: 1.8, material: 'dark', collidableSides: true },
  { id: 'ug-pillar-2', district: 'underground', x: -40, y: -3.8, z: -48, w: 1.8, h: 4.0, d: 1.8, material: 'dark', collidableSides: true },
  { id: 'ug-pillar-3', district: 'underground', x: -64, y: -3.8, z: -64, w: 1.8, h: 4.0, d: 1.8, material: 'dark', collidableSides: true },
  { id: 'ug-pillar-4', district: 'underground', x: -40, y: -3.8, z: -64, w: 1.8, h: 4.0, d: 1.8, material: 'dark', collidableSides: true },
  { id: 'ug-ledge-box', district: 'underground', x: -52, y: -3.8, z: -56, w: 4, h: 0.65, d: 14, material: 'champagne', rideableTop: true, collidableSides: true },
];

// ============================================================================
// RAMPS, QUARTER-PIPES, BOWLS & MEGA RAMPS
// Note: yaw = 0 means ramp climbs from -Z (low) toward +Z (high).
// ============================================================================
export const CITY_RAMPS: RampSurface[] = [
  // --- DOWNTOWN ---
  { id: 'dt-ramp-w', district: 'downtown', shape: 'wedge', x: -11, y: 0, z: -4, width: 6, length: 7, height: 1.5, yaw: 0, color: '#E8DCCE' },
  { id: 'dt-ramp-e', district: 'downtown', shape: 'wedge', x: 11, y: 0, z: -4, width: 6, length: 7, height: 1.5, yaw: 0, color: '#E8DCCE' },
  { id: 'dt-kicker-s', district: 'downtown', shape: 'wedge', x: 0, y: 0, z: 26, width: 8, length: 5, height: 1.2, yaw: Math.PI, color: '#EFA15F' },

  // --- SKATEPARK ---
  // Halfpipe walls (West climbs toward -X -> yaw = -PI/2; East climbs toward +X -> yaw = +PI/2)
  { id: 'sp-hp-w', district: 'skatepark', shape: 'quarterpipe', x: -123, y: 0, z: -18, width: 16, length: 5.5, height: 3.4, yaw: -Math.PI / 2, color: '#D8CFC2' },
  { id: 'sp-hp-e', district: 'skatepark', shape: 'quarterpipe', x: -113, y: 0, z: -18, width: 16, length: 5.5, height: 3.4, yaw: Math.PI / 2, color: '#D8CFC2' },
  // Funbox 4-way banks
  { id: 'sp-fb-n', district: 'skatepark', shape: 'wedge', x: -105, y: 0, z: -6.5, width: 10, length: 5, height: 1.4, yaw: 0, color: '#EFA15F' },
  { id: 'sp-fb-s', district: 'skatepark', shape: 'wedge', x: -105, y: 0, z: 6.5, width: 10, length: 5, height: 1.4, yaw: Math.PI, color: '#EFA15F' },
  { id: 'sp-fb-w', district: 'skatepark', shape: 'wedge', x: -112.5, y: 0, z: 0, width: 8, length: 5, height: 1.4, yaw: Math.PI / 2, color: '#E8DCCE' },
  { id: 'sp-fb-e', district: 'skatepark', shape: 'wedge', x: -97.5, y: 0, z: 0, width: 8, length: 5, height: 1.4, yaw: -Math.PI / 2, color: '#E8DCCE' },
  // Mega Ramp (tower at x=-134, rolls down toward +X, launches at x=-104, lands at x=-92)
  { id: 'sp-mega-down', district: 'skatepark', shape: 'wedge', x: -121, y: 0, z: 20, width: 12, length: 16, height: 7.5, yaw: -Math.PI / 2, color: '#2B282A' },
  { id: 'sp-mega-launch', district: 'skatepark', shape: 'quarterpipe', x: -106, y: 0, z: 20, width: 12, length: 7, height: 3.2, yaw: Math.PI / 2, color: '#EFA15F' },
  { id: 'sp-mega-land', district: 'skatepark', shape: 'wedge', x: -94, y: 0, z: 20, width: 12, length: 8, height: 3.2, yaw: Math.PI / 2, color: '#D8CFC2' },
  // Concrete Bowl 4 walls
  { id: 'sp-bowl-n', district: 'skatepark', shape: 'bowl_wall', x: -88, y: 0, z: -22, width: 16, length: 4.5, height: 2.6, yaw: Math.PI, color: '#E8DCCE' },
  { id: 'sp-bowl-s', district: 'skatepark', shape: 'bowl_wall', x: -88, y: 0, z: -12, width: 16, length: 4.5, height: 2.6, yaw: 0, color: '#E8DCCE' },
  { id: 'sp-bowl-w', district: 'skatepark', shape: 'bowl_wall', x: -94, y: 0, z: -17, width: 10, length: 4.5, height: 2.6, yaw: -Math.PI / 2, color: '#E8DCCE' },
  { id: 'sp-bowl-e', district: 'skatepark', shape: 'bowl_wall', x: -82, y: 0, z: -17, width: 10, length: 4.5, height: 2.6, yaw: Math.PI / 2, color: '#E8DCCE' },

  // --- CAMPUS ---
  { id: 'cam-ramp-w', district: 'campus', shape: 'wedge', x: -13, y: 0, z: 112, width: 5, length: 6, height: 1.8, yaw: 0, color: '#E8DCCE' },
  { id: 'cam-ramp-e', district: 'campus', shape: 'wedge', x: 13, y: 0, z: 112, width: 5, length: 6, height: 1.8, yaw: 0, color: '#E8DCCE' },

  // --- COASTAL ---
  { id: 'co-boardwalk-ramp-w', district: 'coastal', shape: 'wedge', x: -24, y: 0, z: -101, width: 8, length: 4, height: 0.45, yaw: Math.PI, color: '#C6A66B' },
  { id: 'co-boardwalk-ramp-e', district: 'coastal', shape: 'wedge', x: 24, y: 0, z: -101, width: 8, length: 4, height: 0.45, yaw: Math.PI, color: '#C6A66B' },
  { id: 'co-pier-launch', district: 'coastal', shape: 'quarterpipe', x: 0, y: 0.5, z: -144, width: 12, length: 5, height: 2.2, yaw: Math.PI, color: '#EFA15F' },

  // --- CREATIVE DISTRICT ---
  // Long architectural ramp up to Warehouse 1 Rooftop (y=4.5)
  { id: 'cr-rooftop-ramp', district: 'creative', shape: 'wedge', x: 91, y: 0, z: -14, width: 7, length: 18, height: 4.5, yaw: Math.PI / 2, color: '#EFA15F' },
  // Down ramp from Studio 2 Rooftop (y=5.5) back to street
  { id: 'cr-studio-ramp', district: 'creative', shape: 'wedge', x: 92, y: 0, z: 18, width: 7, length: 18, height: 5.5, yaw: Math.PI / 2, color: '#E8DCCE' },
  { id: 'cr-hepna-ramp', district: 'creative', shape: 'wedge', x: 84, y: 0, z: -9.5, width: 6, length: 4, height: 0.8, yaw: Math.PI, color: '#E8DCCE' },

  // --- RESIDENTIAL ---
  { id: 'res-qp', district: 'residential', shape: 'quarterpipe', x: -104, y: 0.15, z: 92, width: 10, length: 4, height: 2.0, yaw: Math.PI, color: '#EFA15F' },
  { id: 'res-kicker', district: 'residential', shape: 'wedge', x: -92, y: 0.15, z: 102, width: 5, length: 4, height: 1.0, yaw: 0, color: '#E8DCCE' },

  // --- UNDERGROUND PARKING ENTRY / EXIT RAMP ---
  { id: 'ug-entry-ramp', district: 'underground', shape: 'wedge', x: -52, y: -3.8, z: -30, width: 10, length: 16, height: 3.8, yaw: 0, color: '#4A4644' },
  { id: 'ug-kicker', district: 'underground', shape: 'wedge', x: -52, y: -3.8, z: -66, width: 8, length: 5, height: 1.2, yaw: Math.PI, color: '#EFA15F' },
];

// ============================================================================
// GRINDABLE RAILS & LEDGES
// ============================================================================
export const CITY_RAILS: RailSpline[] = [
  // Downtown handrails & ledges
  { id: 'rail-dt-stair-w', district: 'downtown', name: 'Plaza West Handrail', kind: 'rail', points: [[-5.2, 0.5, -6.5], [-5.2, 2.0, -12.2]], color: '#C6A66B' },
  { id: 'rail-dt-stair-e', district: 'downtown', name: 'Plaza East Handrail', kind: 'rail', points: [[5.2, 0.5, -6.5], [5.2, 2.0, -12.2]], color: '#C6A66B' },
  { id: 'rail-dt-ledge-w', district: 'downtown', name: 'Ivory West Ledge', kind: 'ledge', points: [[-14.2, 0.58, -4], [-14.2, 0.58, 12]], color: '#EFA15F' },
  { id: 'rail-dt-ledge-e', district: 'downtown', name: 'Ivory East Ledge', kind: 'ledge', points: [[14.2, 0.58, -4], [14.2, 0.58, 12]], color: '#EFA15F' },
  { id: 'rail-dt-flatbar', district: 'downtown', name: 'Downtown Flatbar', kind: 'rail', points: [[-8, 0.45, 10], [8, 0.45, 10]], color: '#EFA15F' },

  // Skatepark rails
  { id: 'rail-sp-rainbow', district: 'skatepark', name: 'Apex Rainbow Rail', kind: 'rail', points: [[-116, 0.45, 10], [-108, 1.35, 10], [-100, 0.45, 10]], color: '#EFA15F' },
  { id: 'rail-sp-kinked', district: 'skatepark', name: 'Kinked Spine Rail', kind: 'rail', points: [[-105, 1.45, -4], [-105, 1.45, 4], [-105, 0.45, 9.5]], color: '#C6A66B' },
  { id: 'rail-sp-flat-1', district: 'skatepark', name: 'Park Long Rail', kind: 'rail', points: [[-84, 0.48, 2], [-84, 0.48, 15]], color: '#E8DCCE' },
  { id: 'rail-sp-hp-w', district: 'skatepark', name: 'Halfpipe West Coping', kind: 'rail', points: [[-125, 3.45, -25.5], [-125, 3.45, -10.5]], color: '#EFA15F' },
  { id: 'rail-sp-hp-e', district: 'skatepark', name: 'Halfpipe East Coping', kind: 'rail', points: [[-111, 3.45, -25.5], [-111, 3.45, -10.5]], color: '#EFA15F' },

  // Campus rails
  { id: 'rail-cam-w', district: 'campus', name: 'Campus West Rail', kind: 'rail', points: [[-9.2, 0.45, 109.2], [-9.2, 2.25, 115.5]], color: '#C6A66B' },
  { id: 'rail-cam-c', district: 'campus', name: 'Campus Center Rail', kind: 'rail', points: [[0, 0.45, 109.2], [0, 2.25, 115.5]], color: '#EFA15F' },
  { id: 'rail-cam-e', district: 'campus', name: 'Campus East Rail', kind: 'rail', points: [[9.2, 0.45, 109.2], [9.2, 2.25, 115.5]], color: '#C6A66B' },
  { id: 'rail-cam-bench-w', district: 'campus', name: 'Quad Bench West', kind: 'ledge', points: [[-12, 0.58, 90], [-12, 0.58, 102]], color: '#E8DCCE' },
  { id: 'rail-cam-bench-e', district: 'campus', name: 'Quad Bench East', kind: 'ledge', points: [[12, 0.58, 90], [12, 0.58, 102]], color: '#E8DCCE' },

  // Coastal rails
  { id: 'rail-co-boardwalk', district: 'coastal', name: 'Boardwalk Ocean Rail', kind: 'rail', points: [[-36, 0.9, -116.5], [36, 0.9, -116.5]], color: '#6BA8C6' },
  { id: 'rail-co-pier-w', district: 'coastal', name: 'Pier West Rail', kind: 'rail', points: [[-6.5, 0.95, -117], [-6.5, 0.95, -142]], color: '#EFA15F' },
  { id: 'rail-co-pier-e', district: 'coastal', name: 'Pier East Rail', kind: 'rail', points: [[6.5, 0.95, -117], [6.5, 0.95, -142]], color: '#EFA15F' },

  // Creative rooftop rails
  { id: 'rail-cr-sky-w', district: 'creative', name: 'Skybridge West Rail', kind: 'rail', points: [[109.2, 5.0, -3], [109.2, 5.0, 9]], color: '#EFA15F' },
  { id: 'rail-cr-sky-e', district: 'creative', name: 'Skybridge East Rail', kind: 'rail', points: [[114.8, 5.0, -3], [114.8, 5.0, 9]], color: '#EFA15F' },
  { id: 'rail-cr-street', district: 'creative', name: 'Studio Courtyard Rail', kind: 'rail', points: [[78, 0.48, 8], [94, 0.48, 8]], color: '#C6A66B' },

  // Residential rails
  { id: 'rail-res-flat', district: 'residential', name: 'Neighborhood Flatbar', kind: 'rail', points: [[-102, 0.6, 102], [-90, 0.6, 102]], color: '#8FB07C' },
  { id: 'rail-res-curb', district: 'residential', name: 'Driveway Curb', kind: 'ledge', points: [[-116, 0.45, 92], [-116, 0.45, 114]], color: '#E8DCCE' },

  // Underground Parking rails
  { id: 'rail-ug-ledge', district: 'underground', name: 'Garage Center Ledge', kind: 'ledge', points: [[-50, -3.12, -49], [-50, -3.12, -63]], color: '#EFA15F' },
  { id: 'rail-ug-rail', district: 'underground', name: 'Subterranean Flatbar', kind: 'rail', points: [[-60, -3.35, -56], [-44, -3.35, -56]], color: '#C6A66B' },
];

export const ESCAPE_ROUTE_CHECKPOINTS: [number, number, number][] = [
  [0, 0.6, -14],
  [-52, -3.5, -50],
  [-105, 1.5, 0],
  [-52, 0.5, 105],
  [0, 2.0, 122],
  [112, 4.8, -14],
  [0, 1.0, -140],
];

// ============================================================================
// DISCOVERABLE SKATE SPOTS
// ============================================================================
export const SKATE_SPOTS: SkateSpot[] = [
  { id: 'spot-dt-stage', district: 'downtown', name: 'Ivory Plaza 5-Set', description: 'Classic downtown stair set & dual brass handrails.', position: [0, 1.5, -10], radius: 8, xpReward: 120 },
  { id: 'spot-dt-fountain', district: 'downtown', name: 'Central Skyline Gap', description: 'Clean marble pads surrounding the Downtown fountain.', position: [0, 0.6, 18], radius: 9, xpReward: 100 },
  { id: 'spot-sp-mega', district: 'skatepark', name: 'Apex Mega Ramp', description: '7.5m drop-in tower launching over the Skatepark gap.', position: [-106, 2, 20], radius: 11, xpReward: 200 },
  { id: 'spot-sp-bowl', district: 'skatepark', name: 'Champagne Bowl', description: 'Deep 4-wall concrete bowl built for high-speed carving.', position: [-88, 1.5, -17], radius: 10, xpReward: 160 },
  { id: 'spot-sp-halfpipe', district: 'skatepark', name: 'Twin Coping Halfpipe', description: '3.4m vert walls for massive air spins and coping grinds.', position: [-118, 1.5, -18], radius: 10, xpReward: 160 },
  { id: 'spot-cam-stairs', district: 'campus', name: 'Karunya Triple Rail', description: 'Iconic triple handrail descending from the University Library.', position: [0, 1.5, 112], radius: 10, xpReward: 150 },
  { id: 'spot-co-pier', district: 'coastal', name: 'Sunset Pier Launch', description: 'Oceanfront timber pier ending in a quarter-pipe launch.', position: [0, 1, -138], radius: 10, xpReward: 150 },
  { id: 'spot-co-boardwalk', district: 'coastal', name: '72m Ocean Rail', description: 'Longest continuous grind rail in Sanjeevan City.', position: [0, 1, -116.5], radius: 11, xpReward: 140 },
  { id: 'spot-cr-skybridge', district: 'creative', name: 'Rooftop Skybridge', description: 'High-altitude bridge connecting Warehouse 1 & AttackTrace HQ.', position: [112, 4.7, 2], radius: 9, xpReward: 220 },
  { id: 'spot-cr-hepna', district: 'creative', name: 'HEPNA Architectural Pad', description: 'Clean stone manual pad outside the Creative Pavilion.', position: [84, 1, -18], radius: 8, xpReward: 120 },
  { id: 'spot-res-minipark', district: 'residential', name: 'Backyard Mini-Park', description: 'Hidden neighborhood spot with quarter-pipe & flatbar.', position: [-96, 1, 98], radius: 9, xpReward: 130 },
  { id: 'spot-res-shortcut', district: 'residential', name: 'Hillside Connector', description: 'Fast asphalt shortcut linking Residential Hills to Campus.', position: [-52, 0.5, 105], radius: 9, xpReward: 110 },
];

// ============================================================================
// COLLECTIBLE GOLDEN SKATE TOKENS
// ============================================================================
export const COLLECTIBLES: CollectibleItem[] = [
  { id: 'tok-1', district: 'downtown', position: [0, 1.3, 10], xp: 50 },
  { id: 'tok-2', district: 'downtown', position: [0, 2.5, -14], xp: 60 },
  { id: 'tok-3', district: 'downtown', position: [-16, 1.5, 4], xp: 50 },
  { id: 'tok-4', district: 'downtown', position: [16, 1.5, 4], xp: 50 },
  { id: 'tok-5', district: 'skatepark', position: [-105, 2.6, 0], xp: 75 },
  { id: 'tok-6', district: 'skatepark', position: [-118, 4.5, -18], xp: 90 },
  { id: 'tok-7', district: 'skatepark', position: [-100, 4.2, 20], xp: 100 },
  { id: 'tok-8', district: 'skatepark', position: [-88, 2.2, -17], xp: 75 },
  { id: 'tok-9', district: 'skatepark', position: [-108, 2.4, 10], xp: 80 },
  { id: 'tok-10', district: 'campus', position: [0, 3.0, 122], xp: 75 },
  { id: 'tok-11', district: 'campus', position: [0, 2.2, 112], xp: 70 },
  { id: 'tok-12', district: 'campus', position: [-12, 1.6, 96], xp: 60 },
  { id: 'tok-13', district: 'campus', position: [12, 1.6, 96], xp: 60 },
  { id: 'tok-14', district: 'coastal', position: [0, 1.6, -110], xp: 50 },
  { id: 'tok-15', district: 'coastal', position: [0, 3.6, -144], xp: 90 },
  { id: 'tok-16', district: 'coastal', position: [-28, 1.9, -116.5], xp: 75 },
  { id: 'tok-17', district: 'coastal', position: [28, 1.9, -116.5], xp: 75 },
  { id: 'tok-18', district: 'creative', position: [112, 5.7, -14], xp: 100 },
  { id: 'tok-19', district: 'creative', position: [112, 6.1, 2], xp: 110 },
  { id: 'tok-20', district: 'creative', position: [112, 6.7, 18], xp: 100 },
  { id: 'tok-21', district: 'creative', position: [84, 1.9, -18], xp: 60 },
  { id: 'tok-22', district: 'residential', position: [-96, 1.6, 98], xp: 60 },
  { id: 'tok-23', district: 'residential', position: [-104, 3.0, 92], xp: 80 },
  { id: 'tok-24', district: 'residential', position: [-52, 1.2, 105], xp: 50 },
];

// ============================================================================
// OPTIONAL CHALLENGES
// ============================================================================
export const CITY_CHALLENGES: ChallengeDef[] = [
  {
    id: 'ch-score-5k',
    title: 'Plaza Warmup',
    description: 'Bank 5,000 total trick points anywhere in Sanjeevan City.',
    district: 'downtown',
    kind: 'score',
    target: 5000,
    xpReward: 250,
  },
  {
    id: 'ch-combo-4x',
    title: 'Flow State 4×',
    description: 'Land a single trick combo with at least a 4× multiplier.',
    district: 'skatepark',
    kind: 'combo',
    target: 4,
    xpReward: 350,
  },
  {
    id: 'ch-grind-5',
    title: 'Rail Technician',
    description: 'Land 5 rail or ledge grinds across the city.',
    district: 'campus',
    kind: 'grind_chain',
    target: 5,
    xpReward: 300,
  },
  {
    id: 'ch-time-coastal',
    title: 'Boardwalk Sprint',
    description: 'Hit all 4 coastal checkpoints along the Pier & Boulevard in 45s.',
    district: 'coastal',
    kind: 'time_trial',
    target: 4,
    timeLimitSec: 45,
    xpReward: 400,
    checkpoints: [
      [0, 0.5, -95],
      [-32, 0.9, -110],
      [32, 0.9, -110],
      [0, 1.0, -140],
    ],
  },
  {
    id: 'ch-spots-6',
    title: 'City Explorer',
    description: 'Discover 6 hidden & iconic skate spots across the districts.',
    district: 'creative',
    kind: 'spot_discovery',
    target: 6,
    xpReward: 450,
  },
];

// ============================================================================
// REAL PORTFOLIO LANDMARKS (OPTIONAL INTERACTION WITH 'E')
// ============================================================================
export const PORTFOLIO_LANDMARKS: PortfolioLandmark[] = [
  {
    id: 'lm-personal',
    district: 'downtown',
    title: 'Sanjeevan V — Builder & Security Engineer',
    category: 'PERSONAL PROFILE',
    summary:
      'Computer Science & Cyber Security undergraduate building forensic systems, full-stack web apps, and local AI tooling.',
    highlights: [
      'Focus: Security Systems · Software Engineering · Local AI',
      'Location: Tamil Nadu, India',
      'GitHub: github.com/sanjeevandev',
    ],
    linkLabel: 'Open GitHub Profile',
    linkUrl: 'https://github.com/sanjeevandev',
    position: [-20, 1.2, -16],
  },
  {
    id: 'lm-studio',
    district: 'creative',
    title: 'Creative Studio — Technical Arsenal',
    category: 'SKILLS & CRAFT',
    summary:
      'Core stack spanning Python, C, TypeScript, React, Three.js, Linux, Docker, and local LLM workflows.',
    highlights: [
      'Languages: Python, TypeScript, JavaScript, C, SQL',
      'Web & 3D: React, Vite, Tailwind, GSAP, Three.js',
      'Systems: Linux, Git, Docker, Local AI / Ollama',
    ],
    position: [98, 1.2, 6],
  },
  {
    id: 'lm-attacktrace',
    district: 'creative',
    title: 'AttackTrace / TRACE-X HQ',
    category: 'FLAGSHIP PROJECT',
    summary:
      'Threat reconstruction and forensic timeline engine correlating host logs, process trees, and attack paths.',
    highlights: [
      'Reconstructs multi-stage attack timelines cleanly',
      'Built for deterministic, auditable incident analysis',
      'Part of Sanjeevan’s core security engineering portfolio',
    ],
    linkLabel: 'View on GitHub',
    linkUrl: 'https://github.com/sanjeevandev',
    position: [112, 6.2, 18],
  },
  {
    id: 'lm-hepna',
    district: 'creative',
    title: 'HEPNA MART Pavilion',
    category: 'FULL-STACK COMMERCE',
    summary:
      'Architectural construction materials marketplace engineered with structured catalog flows and modern responsive UI.',
    highlights: [
      'Category-driven procurement & clean product discovery',
      'Responsive storefront with editorial visual hierarchy',
    ],
    position: [84, 1.6, -18],
  },
  {
    id: 'lm-campus',
    district: 'campus',
    title: 'Karunya Institute — Learning Library',
    category: 'EDUCATION & CREDENTIALS',
    summary:
      'B.Tech in Computer Science & Engineering (Cyber Security), 2026–2030, alongside verified IBM & industry credentials.',
    highlights: [
      'Karunya Institute of Technology and Sciences (2026–2030)',
      'IBM Cybersecurity & Systems Foundations',
      'Continuous builder’s journey in systems & software',
    ],
    position: [0, 2.5, 123],
  },
  {
    id: 'lm-coastal',
    district: 'coastal',
    title: 'Local AI & AEGIS Lab',
    category: 'RESEARCH & PRIVACY',
    summary:
      'Offline-first AI experimentation and AEGIS privacy-focused communication & defense tooling.',
    highlights: [
      'Private, local inference without cloud lock-in',
      'AEGIS encrypted communication & defense architecture',
    ],
    position: [18, 1.2, -110],
  },
];

// ============================================================================
// CUSTOMIZATION PRESETS
// ============================================================================
export const BOARD_PRESETS: BoardPreset[] = [
  { id: 'ivory-classic', name: 'Warm Ivory Classic', unlockLevel: 1, deckColor: '#F5EFE5', stripeColor: '#EFA15F', wheelColor: '#191919', truckColor: '#C6A66B', speedBonus: 0, popBonus: 0 },
  { id: 'sunset-carver', name: 'Sunset Carver', unlockLevel: 2, deckColor: '#EFA15F', stripeColor: '#191919', wheelColor: '#F5EFE5', truckColor: '#D4B883', speedBonus: 1.5, popBonus: 0.4 },
  { id: 'champagne-pro', name: 'Champagne Pro', unlockLevel: 3, deckColor: '#E8DCCE', stripeColor: '#C6A66B', wheelColor: '#EFA15F', truckColor: '#2B282A', speedBonus: 2.5, popBonus: 0.7 },
  { id: 'obsidian-street', name: 'Soft Black Street', unlockLevel: 4, deckColor: '#191919', stripeColor: '#EFA15F', wheelColor: '#C6A66B', truckColor: '#E8DCCE', speedBonus: 3.5, popBonus: 1.0 },
  { id: 'coastal-wave', name: 'Coastal Pier Edition', unlockLevel: 5, deckColor: '#4B8AA8', stripeColor: '#F5EFE5', wheelColor: '#EFA15F', truckColor: '#C6A66B', speedBonus: 4.5, popBonus: 1.2 },
];

export const OUTFIT_PRESETS: OutfitPreset[] = [
  { id: 'studio-ivory', name: 'Studio Ivory', hoodieColor: '#F5EFE5', pantsColor: '#1F1D1E', shoeColor: '#EFA15F', capColor: '#191919' },
  { id: 'terracotta', name: 'Sunset Amber', hoodieColor: '#EFA15F', pantsColor: '#252324', shoeColor: '#F5EFE5', capColor: '#C6A66B' },
  { id: 'midnight', name: 'Midnight Skater', hoodieColor: '#1E1D1F', pantsColor: '#3A3634', shoeColor: '#E8DCCE', capColor: '#EFA15F' },
  { id: 'coastal-blue', name: 'Coastal Denim', hoodieColor: '#3B6E8C', pantsColor: '#E8DCCE', shoeColor: '#191919', capColor: '#F5EFE5' },
  { id: 'campus-olive', name: 'Campus Olive', hoodieColor: '#566E51', pantsColor: '#191919', shoeColor: '#F5EFE5', capColor: '#C6A66B' },
];
