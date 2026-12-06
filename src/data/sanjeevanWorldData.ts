export type WorldZoneId =
  | 'plaza'
  | 'studio'
  | 'projects'
  | 'library'
  | 'garden'
  | 'personal';

export interface WorldZone {
  id: WorldZoneId;
  name: string;
  subtitle: string;
  center: [number, number];
  radius: number;
}

export interface WorldLandmark {
  id: string;
  zoneId: WorldZoneId;
  title: string;
  subtitle: string;
  position: [number, number, number];
  kind: 'welcome' | 'studio' | 'project' | 'library' | 'garden' | 'personal';
  projectId?: string;
}

export const WORLD_ZONES: WorldZone[] = [
  { id: 'plaza', name: 'Welcome Plaza', subtitle: 'Central Arrival', center: [0, 0], radius: 9 },
  { id: 'studio', name: 'Creative Studio', subtitle: 'Skills & Craft', center: [-20, -12], radius: 10 },
  { id: 'projects', name: 'Project District', subtitle: 'Built Works', center: [20, -12], radius: 11 },
  { id: 'library', name: 'Learning Library', subtitle: 'Education & Growth', center: [-20, 14], radius: 10 },
  { id: 'garden', name: 'Innovation Garden', subtitle: 'Ideas & AI Lab', center: [20, 14], radius: 10 },
  { id: 'personal', name: 'Personal Space', subtitle: 'About Sanjeevan', center: [0, -24], radius: 9 },
];

export const WORLD_LANDMARKS: WorldLandmark[] = [
  {
    id: 'lm-welcome',
    zoneId: 'plaza',
    title: 'SANJEEVAN // Welcome Monument',
    subtitle: 'Central Plaza · Start Your Exploration',
    position: [0, 1.2, 0],
    kind: 'welcome',
  },
  {
    id: 'lm-personal',
    zoneId: 'personal',
    title: 'Sanjeevan V — Personal Pavilion',
    subtitle: 'Portrait, Story & Contact',
    position: [0, 1.2, -24],
    kind: 'personal',
  },
  {
    id: 'lm-studio',
    zoneId: 'studio',
    title: 'Creative Studio & Technical Skills',
    subtitle: 'Programming, Web, Systems & AI',
    position: [-20, 1.2, -12],
    kind: 'studio',
  },
  {
    id: 'lm-proj-attacktrace',
    zoneId: 'projects',
    title: 'AttackTrace / TRACE-X',
    subtitle: 'Project Pavilion 01',
    position: [17, 1.2, -15],
    kind: 'project',
    projectId: 'attacktrace',
  },
  {
    id: 'lm-proj-hepna',
    zoneId: 'projects',
    title: 'HEPNA MART',
    subtitle: 'Project Pavilion 02',
    position: [23, 1.2, -15],
    kind: 'project',
    projectId: 'hepna-mart',
  },
  {
    id: 'lm-proj-aegis',
    zoneId: 'projects',
    title: 'AEGIS & Other Builds',
    subtitle: 'Project Pavilion 03',
    position: [20, 1.2, -9],
    kind: 'project',
    projectId: 'aegis',
  },
  {
    id: 'lm-library',
    zoneId: 'library',
    title: 'Learning Library & Credentials',
    subtitle: 'B.Tech Track & IBM Credential',
    position: [-20, 1.2, 14],
    kind: 'library',
  },
  {
    id: 'lm-garden',
    zoneId: 'garden',
    title: 'Innovation Garden & Local AI Lab',
    subtitle: 'Experimentation & Future Ambitions',
    position: [20, 1.2, 14],
    kind: 'garden',
  },
];
