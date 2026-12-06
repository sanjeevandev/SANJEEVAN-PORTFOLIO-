export type MissionId = 'signal-trace' | 'forensic-vault' | 'threat-containment';

export interface MissionStepChoice {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface MissionDefinition {
  id: MissionId;
  code: string;
  title: string;
  room: string;
  xpReward: number;
  briefing: string;
  evidenceItems: {
    id: string;
    title: string;
    detail: string;
  }[];
  challengePrompt: string;
  choices: MissionStepChoice[];
}

export interface InteractiveNodeData {
  id: string;
  title: string;
  subtitle: string;
  room: string;
  position: [number, number, number];
  kind: 'mission' | 'project' | 'intel';
  missionId?: MissionId;
  projectId?: string;
  intelSummary?: string[];
}

export const CYBERVERSE_ROOMS = [
  { id: 'hub', name: 'Operations Hub', bounds: { minX: -7, maxX: 7, minZ: -7, maxZ: 7 } },
  { id: 'forensics', name: 'Digital Forensics Lab', bounds: { minX: -21, maxX: -7, minZ: -7, maxZ: 7 } },
  { id: 'soc', name: 'SOC Mission Room', bounds: { minX: 7, maxX: 21, minZ: -7, maxZ: 7 } },
  { id: 'archive', name: 'Project Archive', bounds: { minX: -7, maxX: 7, minZ: -21, maxZ: -7 } },
  { id: 'command', name: 'Intelligence Command Center', bounds: { minX: -7, maxX: 7, minZ: 7, maxZ: 21 } },
] as const;

export const MISSIONS: Record<MissionId, MissionDefinition> = {
  'signal-trace': {
    id: 'signal-trace',
    code: 'MISSION 01',
    title: 'Signal Trace',
    room: 'SOC Mission Room',
    xpReward: 150,
    briefing:
      'Simulated defensive drill: Multiple failed SSH logins followed by an unexpected successful token grant appeared in the training telemetry stream.',
    evidenceItems: [
      {
        id: 'ev-auth-1',
        title: 'Simulated Auth Log #409',
        detail: '14 failed password attempts from 198.51.100.42 (TEST-NET-2) within 9 seconds, followed by a session token from an unrecognized user-agent.',
      },
      {
        id: 'ev-auth-2',
        title: 'Impossible Travel Alert',
        detail: 'Training account logged in from two distant simulated regions 4 minutes apart without MFA step-up.',
      },
    ],
    challengePrompt:
      'Based on the collected training evidence, what is the safest immediate defensive response?',
    choices: [
      {
        id: 'c1',
        label: 'Revoke active session tokens, enforce MFA re-authentication, and isolate the source IP in the firewall.',
        isCorrect: true,
        feedback:
          'Correct. Revoking compromised tokens and requiring MFA stops lateral session reuse while blocking the brute-force source.',
      },
      {
        id: 'c2',
        label: 'Delete all authentication logs to clear the alert queue and reboot the database.',
        isCorrect: false,
        feedback:
          'Incorrect. Deleting logs destroys forensic evidence and does not invalidate stolen session tokens.',
      },
      {
        id: 'c3',
        label: 'Ignore the alert because a single successful login means the user remembered their password.',
        isCorrect: false,
        feedback:
          'Incorrect. Brute-force bursts followed by impossible travel are classic credential-stuffing indicators.',
      },
    ],
  },
  'forensic-vault': {
    id: 'forensic-vault',
    code: 'MISSION 02',
    title: 'Forensic Vault',
    room: 'Digital Forensics Laboratory',
    xpReward: 200,
    briefing:
      'Simulated forensic triage: An endpoint workstation flagged an unsigned binary alongside a newly created scheduled task.',
    evidenceItems: [
      {
        id: 'ev-for-1',
        title: 'SHA-256 Hash Mismatch',
        detail: 'Simulated binary `updater_tmp.exe` does not match the vendor-signed manifest hash.',
      },
      {
        id: 'ev-for-2',
        title: 'Persistence Artifact',
        detail: 'Scheduled task configured to run at logon from a user-writable temp directory.',
      },
    ],
    challengePrompt:
      'Which forensic workflow preserves evidence integrity before remediation?',
    choices: [
      {
        id: 'c1',
        label: 'Capture volatile memory & SHA-256 disk artifact hashes first, then quarantine the host and remove persistence.',
        isCorrect: true,
        feedback:
          'Correct. Preserving volatile state and cryptographic hashes ensures chain-of-custody before cleanup.',
      },
      {
        id: 'c2',
        label: 'Immediately format the drive without hashing or documenting the scheduled task.',
        isCorrect: false,
        feedback:
          'Incorrect. Formatting destroys root-cause artifacts needed to verify scope and prevent reinfection.',
      },
      {
        id: 'c3',
        label: 'Execute the unknown binary locally to observe what it does on the production network.',
        isCorrect: false,
        feedback:
          'Incorrect. Never detonate suspicious binaries outside an isolated sandbox.',
      },
    ],
  },
  'threat-containment': {
    id: 'threat-containment',
    code: 'MISSION 03',
    title: 'Threat Containment',
    room: 'Intelligence Command Center',
    xpReward: 250,
    briefing:
      'Simulated ransomware incident: Rapid file-rename telemetry detected on a training file server share.',
    evidenceItems: [
      {
        id: 'ev-ran-1',
        title: 'SMB Burst Telemetry',
        detail: 'Over 400 rapid file modifications per second originating from a single compromised endpoint.',
      },
      {
        id: 'ev-ran-2',
        title: 'Backup Integrity Check',
        detail: 'Immutable offline snapshot from 02:00 UTC verified intact and unencrypted.',
      },
    ],
    challengePrompt:
      'Select the optimal incident containment & recovery sequence:',
    choices: [
      {
        id: 'c1',
        label: 'Network-isolate the affected endpoint, disable compromised SMB shares, preserve forensic snapshot, and restore from verified immutable backup.',
        isCorrect: true,
        feedback:
          'Correct. Rapid isolation halts encryption spread while verified immutable backups enable clean recovery.',
      },
      {
        id: 'c2',
        label: 'Leave the endpoint online and overwrite the immutable backup immediately.',
        isCorrect: false,
        feedback:
          'Incorrect. Overwriting the clean backup risks losing the only uncorrupted recovery point.',
      },
      {
        id: 'c3',
        label: 'Disable all endpoint monitoring agents so the alerts stop.',
        isCorrect: false,
        feedback:
          'Incorrect. Disabling telemetry blinds responders while the simulated encryption continues.',
      },
    ],
  },
};

export const INTERACTIVE_NODES: InteractiveNodeData[] = [
  {
    id: 'node-hub-briefing',
    title: 'Facility Briefing Console',
    subtitle: 'Operations Hub · Overview',
    room: 'Operations Hub',
    position: [0, 1.35, 0],
    kind: 'intel',
    intelSummary: [
      'Welcome to Sanjeevan V’s CyberVerse 3D Operations Facility.',
      'Explore 4 connected wings: Digital Forensics Lab (West), SOC Mission Room (East), Project Archive (North), and Intelligence Command Center (South).',
      'Complete all 3 defensive security training missions to earn 600 XP.',
    ],
  },
  {
    id: 'node-soc-m1',
    title: 'Signal Trace Terminal',
    subtitle: 'Mission 01 · Auth Telemetry',
    room: 'SOC Mission Room',
    position: [14, 1.25, -2.5],
    kind: 'mission',
    missionId: 'signal-trace',
  },
  {
    id: 'node-forensics-m2',
    title: 'Forensic Vault Workstation',
    subtitle: 'Mission 02 · Endpoint Triage',
    room: 'Digital Forensics Lab',
    position: [-14, 1.25, -2.5],
    kind: 'mission',
    missionId: 'forensic-vault',
  },
  {
    id: 'node-command-m3',
    title: 'Containment Command Dais',
    subtitle: 'Mission 03 · Incident Response',
    room: 'Intelligence Command Center',
    position: [0, 1.35, 14],
    kind: 'mission',
    missionId: 'threat-containment',
  },
  {
    id: 'node-proj-attacktrace',
    title: 'AttackTrace / TRACE-X',
    subtitle: 'Project Archive · Pedestal 01',
    room: 'Project Archive',
    position: [-3.2, 1.3, -14],
    kind: 'project',
    projectId: 'attacktrace',
  },
  {
    id: 'node-proj-aegis',
    title: 'AEGIS Encryption',
    subtitle: 'Project Archive · Pedestal 02',
    room: 'Project Archive',
    position: [0, 1.3, -15.5],
    kind: 'project',
    projectId: 'aegis',
  },
  {
    id: 'node-proj-ailab',
    title: 'Local AI Lab',
    subtitle: 'Project Archive · Pedestal 03',
    room: 'Project Archive',
    position: [3.2, 1.3, -14],
    kind: 'project',
    projectId: 'local-ai-lab',
  },
];
