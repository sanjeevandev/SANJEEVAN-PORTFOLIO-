export type ProjectStatus = 'Completed' | 'In Progress' | 'Experimental' | 'Planned';

export interface ProjectCase {
  id: string;
  code: string;
  kicker: string;
  name: string;
  category: string;
  overview: string;
  problemStatement: string;
  solution: string;
  techStack: string[];
  architecture: string;
  implementationDetails: string[];
  challenges: string;
  status: ProjectStatus;
  githubUrl: string;
  githubLabel: string;
  span: 'wide' | 'narrow';
  visualVariant: 'attacktrace' | 'aegis' | 'hepna' | 'spot' | 'chat' | 'ailab';
  previewLines: string[];
}

export interface CredentialItem {
  id: string;
  name: string;
  issuer: string;
  status: 'Completed' | 'In Progress';
  category: 'Cybersecurity' | 'Degree' | 'Foundations';
  period: string;
  credentialId?: string;
  verificationUrl?: string;
  summary: string;
  topics: string[];
}

export interface TechSkill {
  id: string;
  name: string;
  category:
    | 'Programming'
    | 'Web Development'
    | 'Cybersecurity'
    | 'Developer Tools'
    | 'Artificial Intelligence';
  visualVariant: 'programming' | 'web' | 'cyber' | 'tools' | 'ai';
  explanation: string;
  usedFor: string;
  relevantProjects: string[];
  practicalContext: string;
}

export interface TimelineMilestone {
  id: string;
  period: string;
  title: string;
  description: string;
  associatedProject: string;
  status: ProjectStatus | 'Milestone';
}

export const PROFILE = {
  name: 'Sanjeevan V',
  brand: 'SANJEEVAN V',
  subBrand: '// CYBER',
  education: 'B.Tech Cyber Security · Karunya Institute of Technology and Sciences (2026–2030)',
  positioning:
    'Cybersecurity Student | Software Developer | Security Research Enthusiast | AI Explorer',
  intro:
    "I'm Sanjeevan, a cybersecurity student and developer interested in building practical software, understanding security systems and exploring the intersection of cybersecurity and artificial intelligence.",
  githubUrl: 'https://github.com/sanjeevandev',
  githubHandle: '@sanjeevandev',
};

export const MARQUEE_ITEMS = [
  'SANJEEVAN V · B.TECH CYBER SECURITY (2026–2030)',
  'KARUNYA INSTITUTE OF TECHNOLOGY AND SCIENCES',
  'GITHUB: GITHUB.COM/SANJEEVANDEV',
  'FOCUS: SECURITY ENGINEERING · PRACTICAL SOFTWARE · LOCAL AI',
  'LATEST BUILD: ATTACKTRACE // THREAT RECONSTRUCTION ENGINE',
];

export const NAV_LINKS = [
  { id: 'operations', label: 'Projects', href: '#operations' },
  { id: 'certifications', label: 'Credentials', href: '#certifications' },
  { id: 'arsenal', label: 'Arsenal', href: '#arsenal' },
  { id: 'timeline', label: 'Journey', href: '#timeline' },
  { id: 'terminal', label: 'Terminal', href: '#terminal' },
  { id: 'cyber-lab', label: 'Cyber Lab', href: '#cyber-lab' },
  { id: 'contact', label: 'Comms', href: '#contact' },
] as const;

export const PROJECTS: ProjectCase[] = [
  {
    id: 'attacktrace',
    code: 'PROJECT 01',
    kicker: 'CYBERSECURITY THREAT RECONSTRUCTION ENGINE',
    name: 'AttackTrace / TRACE-X',
    category: 'Cybersecurity Threat Reconstruction Engine',
    overview:
      'A Python-based engine and SOC console designed to ingest security logs, correlate events into reconstructed incidents, analyze threats against MITRE ATT&CK tactics, and support mitigation workflows.',
    problemStatement:
      'Raw security logs across Syslog, Windows Security Events, and web access logs are fragmented and noisy, making it difficult to trace multi-stage adversary movements.',
    solution:
      'Built a streaming ingestion pipeline backed by SQLite that correlates indicators through sliding temporal windows, generates interactive timeline replays, and outputs mitigation and rollback scripts.',
    techStack: ['Python', 'SQLite', 'MITRE ATT&CK', 'Syslog / JSONL', 'CLI & Web Console'],
    architecture:
      'Line-by-line streaming log parser -> SQLite event store (with demo/real mode isolation) -> Temporal correlation & ATT&CK mapper -> Forensic dossier exporter & SOAR script generator.',
    implementationDetails: [
      'Ingests .jsonl, RFC 3164/5424 Syslog, Windows Security Event Logs (4624, 4625, 4688, 4672), and Apache/Nginx access logs.',
      'Exports Markdown incident reports (INCIDENT_REPORT.md), JSON dossiers, and MITRE ATT&CK Navigator layers.',
      'Generates mitigation scripts (mitigate.ps1 / mitigate.sh) paired with SHA-256 verified rollback scripts.',
    ],
    challenges:
      'Handling large log files without memory spikes and keeping synthetic demo data strictly isolated from real ingested telemetry.',
    status: 'Completed',
    githubUrl: 'https://github.com/sanjeevandev/attacktrace',
    githubLabel: 'github.com/sanjeevandev/attacktrace',
    span: 'wide',
    visualVariant: 'attacktrace',
    previewLines: [
      '$ attacktrace ingest ./telemetry.jsonl',
      '[INGEST] Parsed Syslog + Windows Security Events -> SQLite',
      '[CORRELATE] Mapped multi-stage sequence to MITRE ATT&CK',
      '[EXPORT] Generated INCIDENT_REPORT.md + mitigate.ps1 + rollback.ps1',
    ],
  },
  {
    id: 'aegis',
    code: 'PROJECT 02',
    kicker: 'FILE ENCRYPTION UTILITY',
    name: 'AEGIS',
    category: 'File Encryption Utility',
    overview:
      'A Python-based file encryption application built around AES cryptography and structured key handling to protect sensitive local files.',
    problemStatement:
      'Everyday file storage lacks straightforward, transparent AES encryption workflows with clear key management for personal and student development environments.',
    solution:
      'Developing a dedicated Python encryption utility implementing AES encryption with careful key derivation and handling, alongside an evolving desktop GUI and Windows executable packaging.',
    techStack: ['Python', 'AES Cryptography', 'Key Handling', 'Desktop GUI (In Progress)'],
    architecture:
      'File I/O stream handler -> Key derivation & validation layer -> AES encryption/decryption core -> Planned GUI & Windows executable wrapper.',
    implementationDetails: [
      'Implements AES-based file encryption and decryption workflows in Python.',
      'Focuses on secure key handling practices rather than hardcoding secrets.',
      'Graphical user interface and Windows executable build are actively in progress.',
    ],
    challenges:
      'Designing an intuitive GUI workflow that prevents accidental key loss while packaging cleanly as a standalone Windows executable.',
    status: 'In Progress',
    githubUrl: 'https://github.com/sanjeevandev',
    githubLabel: 'github.com/sanjeevandev',
    span: 'narrow',
    visualVariant: 'aegis',
    previewLines: [
      'MODULE: AEGIS // AES FILE ENCRYPTION CORE',
      'CIPHER: AES symmetric encryption + key handling',
      'GUI: Desktop interface development in progress',
      'TARGET: Windows executable packaging planned',
    ],
  },
  {
    id: 'hepna-mart',
    code: 'PROJECT 03',
    kicker: 'FULL-STACK CONSTRUCTION MARKETPLACE',
    name: 'HEPNA MART',
    category: 'Full-Stack Construction Marketplace',
    overview:
      'A full-stack web marketplace application tailored for construction materials and supplier workflows using a modern React frontend and FastAPI backend.',
    problemStatement:
      'Sourcing construction materials often relies on disconnected catalogs and manual ordering flows without centralized inventory or structured APIs.',
    solution:
      'Architected a decoupled web platform pairing a responsive React + Vite client with a FastAPI REST service backed by PostgreSQL.',
    techStack: ['React', 'Vite', 'FastAPI', 'PostgreSQL'],
    architecture:
      'React + Vite SPA -> REST API layer (FastAPI with Pydantic validation) -> Relational PostgreSQL schema.',
    implementationDetails: [
      'Frontend built with React and Vite for fast client-side navigation and modular UI components.',
      'Backend API implemented with Python FastAPI for structured endpoints and data validation.',
      'PostgreSQL database layer for persistent product, order, and user records.',
    ],
    challenges:
      'Coordinating relational data models in PostgreSQL with clean frontend state updates and API error handling.',
    status: 'In Progress',
    githubUrl: 'https://github.com/sanjeevandev',
    githubLabel: 'github.com/sanjeevandev',
    span: 'narrow',
    visualVariant: 'hepna',
    previewLines: [
      'FRONTEND: React + Vite client architecture',
      'BACKEND: Python FastAPI REST endpoints',
      'DATABASE: PostgreSQL relational persistence',
      'DOMAIN: Construction marketplace workflows',
    ],
  },
  {
    id: 'spot',
    code: 'PROJECT 04',
    kicker: 'HACKATHON PROJECT',
    name: 'S.P.O.T.',
    category: 'Hackathon Project',
    overview:
      'A rapid-prototyped hackathon software project built under time constraints to explore practical problem-solving and collaborative engineering.',
    problemStatement:
      'Hackathon environments require turning an idea into a working, demonstrable prototype within a tight 24–48 hour window.',
    solution:
      'Collaborated on rapid ideation, core feature scoping, and functional prototype implementation focused on real-world usability.',
    techStack: ['JavaScript', 'React', 'Web Technologies', 'Git'],
    architecture:
      'Lightweight client-driven prototype structured for rapid iteration and live demonstration.',
    implementationDetails: [
      'Scoped core user flows to deliver a working demonstration within hackathon deadlines.',
      'Applied modular component structure for fast iteration.',
      'Version-controlled collaboration via Git and GitHub.',
    ],
    challenges:
      'Balancing feature ambition with reliability and clear presentation under strict hackathon time limits.',
    status: 'Completed',
    githubUrl: 'https://github.com/sanjeevandev',
    githubLabel: 'github.com/sanjeevandev',
    span: 'wide',
    visualVariant: 'spot',
    previewLines: [
      'EVENT: Hackathon Rapid Prototype',
      'FOCUS: Practical problem-solving & live demo',
      'STACK: Web frontend + Git collaboration',
      'STATUS: Prototype completed',
    ],
  },
  {
    id: 'team-chat',
    code: 'PROJECT 05',
    kicker: 'SOFTWARE DEVELOPMENT // COMMUNICATION',
    name: 'Privacy-Focused Team Chat App',
    category: 'Software Development / Communication',
    overview:
      'A team communication application designed around privacy-conscious messaging workflows and minimal data exposure.',
    problemStatement:
      'Standard team chat platforms often prioritize telemetry and third-party tracking over lightweight, privacy-aware communication.',
    solution:
      'Designing and building a focused messaging interface that emphasizes clean communication channels and mindful data handling.',
    techStack: ['JavaScript', 'React', 'HTML / CSS', 'Security Fundamentals'],
    architecture:
      'Component-based messaging UI paired with structured channel state and privacy-first design principles.',
    implementationDetails: [
      'Structured around clean room/channel separation and minimal metadata retention.',
      'Built to explore secure communication patterns and frontend state management.',
    ],
    challenges:
      'Balancing responsive real-time messaging ergonomics with strict privacy boundaries.',
    status: 'In Progress',
    githubUrl: 'https://github.com/sanjeevandev',
    githubLabel: 'github.com/sanjeevandev',
    span: 'narrow',
    visualVariant: 'chat',
    previewLines: [
      'FOCUS: Privacy-conscious team messaging',
      'DESIGN: Minimal metadata & clean channels',
      'EXPLORATION: Secure communication UX',
      'STATUS: Active development',
    ],
  },
  {
    id: 'local-ai-lab',
    code: 'PROJECT 06',
    kicker: 'LOCAL AI EXPERIMENTATION',
    name: 'Local AI Lab',
    category: 'Local AI Experimentation',
    overview:
      'An ongoing local inference sandbox exploring open-weight language models, offline developer assistance, and privacy-preserving AI workflows.',
    problemStatement:
      'Cloud-hosted AI tools send code and security notes to external servers, raising privacy concerns during security research and development.',
    solution:
      'Configured local model execution pipelines using Ollama and Qwen models to test offline coding assistance and prompt workflows on local hardware.',
    techStack: ['Ollama', 'Qwen Models', 'Local LLM Inference', 'Python'],
    architecture:
      'Local Ollama runtime -> Qwen model weights -> Offline CLI/editor integration for coding and experimentation.',
    implementationDetails: [
      'Deployed and benchmarked Qwen open-weight models locally via Ollama.',
      'Tested AI-assisted programming and security concept summarization completely offline.',
      'Evaluated prompt structure, context limits, and local hardware throughput.',
    ],
    challenges:
      'Optimizing model size and quantization trade-offs for responsive local inference without cloud GPUs.',
    status: 'Experimental',
    githubUrl: 'https://github.com/sanjeevandev',
    githubLabel: 'github.com/sanjeevandev',
    span: 'wide',
    visualVariant: 'ailab',
    previewLines: [
      '$ ollama list',
      'MODEL: qwen (local quantization)',
      'MODE: 100% offline local inference',
      'USE CASE: AI-assisted coding & security study',
    ],
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'ibm-cybersecurity',
    name: 'Getting Started with Cybersecurity',
    issuer: 'IBM',
    status: 'Completed',
    category: 'Cybersecurity',
    period: 'Completed',
    summary:
      'Foundational cybersecurity credential covering threat landscapes, attack vectors, defense-in-depth principles, and security operations basics.',
    topics: ['Threat Landscape', 'Security Fundamentals', 'Cyber Defense Basics', 'Risk Awareness'],
  },
  {
    id: 'btech-karunya',
    name: 'B.Tech in Cyber Security',
    issuer: 'Karunya Institute of Technology and Sciences',
    status: 'In Progress',
    category: 'Degree',
    period: '2026 – 2030',
    summary:
      'Undergraduate engineering degree focused on computer networks, operating systems, cryptography, software engineering, and defensive/offensive security.',
    topics: ['Computer Networks', 'Linux & OS Internals', 'Cryptography', 'Secure Software Dev'],
  },
  {
    id: 'applied-sec-study',
    name: 'Applied Security & Local AI Self-Study',
    issuer: 'Independent Lab & Open Source',
    status: 'In Progress',
    category: 'Foundations',
    period: 'Ongoing',
    summary:
      'Continuous hands-on practice with Kali Linux, networking labs, Python security tooling, and local LLM experimentation using Ollama and Qwen.',
    topics: ['Kali Linux Labs', 'Log Correlation', 'AES Cryptography', 'Local LLM Inference'],
  },
];

export const ARSENAL_CATEGORIES = [
  'Programming',
  'Web Development',
  'Cybersecurity',
  'Developer Tools',
  'Artificial Intelligence',
] as const;

export const TECH_SKILLS: TechSkill[] = [
  // PROGRAMMING
  {
    id: 'python',
    name: 'Python',
    category: 'Programming',
    visualVariant: 'programming',
    explanation: 'General-purpose language ideal for security tooling, automation, and backend APIs.',
    usedFor: 'Building log parsers, threat reconstruction engines, encryption utilities, and FastAPI backends.',
    relevantProjects: ['AttackTrace / TRACE-X', 'AEGIS', 'HEPNA MART', 'Local AI Lab'],
    practicalContext: 'Primary language for streaming log ingestion, SQLite correlation, and AES file encryption.',
  },
  {
    id: 'c-lang',
    name: 'C',
    category: 'Programming',
    visualVariant: 'programming',
    explanation: 'Low-level systems language essential for understanding memory, pointers, and OS internals.',
    usedFor: 'Systems programming fundamentals, memory management study, and low-level security concepts.',
    relevantProjects: ['Core CS & Security Fundamentals'],
    practicalContext: 'Builds foundational intuition for how memory, buffers, and operating systems behave.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Programming',
    visualVariant: 'programming',
    explanation: 'Core web scripting language powering interactive browser applications and UI logic.',
    usedFor: 'Interactive frontend state, web prototypes, and full-stack client integration.',
    relevantProjects: ['HEPNA MART', 'S.P.O.T.', 'Privacy-Focused Team Chat App'],
    practicalContext: 'Used across React applications and hackathon web prototypes.',
  },

  // WEB DEVELOPMENT
  {
    id: 'html',
    name: 'HTML',
    category: 'Web Development',
    visualVariant: 'web',
    explanation: 'Semantic markup language structuring accessible web documents and interfaces.',
    usedFor: 'Accessible page structure, forms, and semantic landmarks.',
    relevantProjects: ['HEPNA MART', 'S.P.O.T.', 'Cyber Editorial Portfolio'],
    practicalContext: 'Ensures keyboard navigation, dialog semantics, and clean document structure.',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Web Development',
    visualVariant: 'web',
    explanation: 'Styling language for layout systems, responsive typography, and custom design tokens.',
    usedFor: 'Editorial typography scales, dark/light themes, glassmorphism, and responsive grids.',
    relevantProjects: ['Cyber Editorial Portfolio', 'HEPNA MART', 'Privacy-Focused Team Chat App'],
    practicalContext: 'Implemented via CSS custom properties and Tailwind CSS utilities.',
  },
  {
    id: 'react',
    name: 'React',
    category: 'Web Development',
    visualVariant: 'web',
    explanation: 'Component-driven UI library for building stateful, modular web applications.',
    usedFor: 'Interactive dashboards, marketplace UIs, messaging interfaces, and this portfolio.',
    relevantProjects: ['HEPNA MART', 'Privacy-Focused Team Chat App', 'Cyber Editorial Portfolio'],
    practicalContext: 'Pairs with TypeScript and Framer Motion for predictable, interactive UIs.',
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'Web Development',
    visualVariant: 'web',
    explanation: 'Fast frontend build tool and dev server with instant hot module replacement.',
    usedFor: 'Scaffolding, local development, and optimized production bundling for React apps.',
    relevantProjects: ['HEPNA MART', 'Cyber Editorial Portfolio'],
    practicalContext: 'Used as the primary bundler for modern React + TypeScript projects.',
  },

  // CYBERSECURITY
  {
    id: 'linux',
    name: 'Linux',
    category: 'Cybersecurity',
    visualVariant: 'cyber',
    explanation: 'Open-source Unix-like OS central to servers, containers, and security engineering.',
    usedFor: 'Command-line workflows, log analysis, permissions, and server environment study.',
    relevantProjects: ['AttackTrace / TRACE-X', 'Local AI Lab'],
    practicalContext: 'Understanding Syslog formats, sudoers behavior, and shell remediation scripts.',
  },
  {
    id: 'kali',
    name: 'Kali Linux',
    category: 'Cybersecurity',
    visualVariant: 'cyber',
    explanation: 'Debian-based distribution curated for security testing, forensics, and lab practice.',
    usedFor: 'Controlled lab experimentation, networking diagnostics, and security fundamentals.',
    relevantProjects: ['AttackTrace / TRACE-X'],
    practicalContext: 'Used in isolated lab environments to understand adversary tooling and detection.',
  },
  {
    id: 'networking',
    name: 'Networking',
    category: 'Cybersecurity',
    visualVariant: 'cyber',
    explanation: 'Protocols, packet flow, DNS, TCP/IP, and HTTP mechanics underlying all systems.',
    usedFor: 'Analyzing web access logs, understanding traffic patterns, and securing APIs.',
    relevantProjects: ['AttackTrace / TRACE-X', 'HEPNA MART'],
    practicalContext: 'Essential for interpreting IP indicators, firewall rules, and client-server flows.',
  },
  {
    id: 'sec-fundamentals',
    name: 'Security Fundamentals',
    category: 'Cybersecurity',
    visualVariant: 'cyber',
    explanation: 'Core principles including CIA triad, least privilege, threat modeling, and log auditing.',
    usedFor: 'Designing safer software, correlating incidents, and minimizing unnecessary data exposure.',
    relevantProjects: ['AttackTrace / TRACE-X', 'Privacy-Focused Team Chat App'],
    practicalContext: 'Guides both defensive log analysis and privacy-conscious app architecture.',
  },
  {
    id: 'crypto-fundamentals',
    name: 'Cryptography Fundamentals',
    category: 'Cybersecurity',
    visualVariant: 'cyber',
    explanation: 'Symmetric encryption, hashing, and key management concepts for data protection.',
    usedFor: 'File encryption workflows and SHA-256 integrity verification.',
    relevantProjects: ['AEGIS', 'AttackTrace / TRACE-X'],
    practicalContext: 'Applied directly in AEGIS (AES encryption) and AttackTrace (SHA-256 dossier hashes).',
  },

  // DEVELOPER TOOLS
  {
    id: 'git',
    name: 'Git',
    category: 'Developer Tools',
    visualVariant: 'tools',
    explanation: 'Distributed version control for tracking code history, branches, and collaboration.',
    usedFor: 'Managing project iterations, hackathon teamwork, and clean commit history.',
    relevantProjects: ['AttackTrace / TRACE-X', 'S.P.O.T.', 'HEPNA MART'],
    practicalContext: 'Used daily across all personal and collaborative repositories.',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Developer Tools',
    visualVariant: 'tools',
    explanation: 'Code hosting platform for open-source repositories, CI workflows, and documentation.',
    usedFor: 'Publishing projects, running CI checks, and maintaining README documentation.',
    relevantProjects: ['AttackTrace / TRACE-X', 'AEGIS', 'HEPNA MART'],
    practicalContext: 'Hosts AttackTrace with automated CI/CD checks (Flake8, Bandit, pytest).',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    category: 'Developer Tools',
    visualVariant: 'tools',
    explanation: 'Extensible code editor for Python, C, TypeScript, and integrated terminal workflows.',
    usedFor: 'Primary development environment for coding, debugging, and project organization.',
    relevantProjects: ['All Projects'],
    practicalContext: 'Configured for multi-language development across web and security projects.',
  },

  // ARTIFICIAL INTELLIGENCE
  {
    id: 'ollama',
    name: 'Ollama',
    category: 'Artificial Intelligence',
    visualVariant: 'ai',
    explanation: 'Local runtime for downloading, managing, and serving open-weight LLMs offline.',
    usedFor: 'Running local models privately without sending code or notes to external APIs.',
    relevantProjects: ['Local AI Lab'],
    practicalContext: 'Forms the core runtime of Local AI Lab for offline coding experiments.',
  },
  {
    id: 'qwen',
    name: 'Qwen',
    category: 'Artificial Intelligence',
    visualVariant: 'ai',
    explanation: 'Open-weight language model family well-suited for coding and technical reasoning.',
    usedFor: 'Testing local AI-assisted programming and technical summarization.',
    relevantProjects: ['Local AI Lab'],
    practicalContext: 'Executed locally via Ollama to evaluate offline developer workflows.',
  },
  {
    id: 'local-llm',
    name: 'Local LLM Experimentation',
    category: 'Artificial Intelligence',
    visualVariant: 'ai',
    explanation: 'Exploring prompt design, privacy-first inference, and AI-security intersections.',
    usedFor: 'Understanding how local AI tools can assist developers safely.',
    relevantProjects: ['Local AI Lab'],
    practicalContext: 'Ongoing exploration of practical, offline AI-assisted engineering.',
  },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    id: 'ms-cyber-start',
    period: 'Foundation',
    title: 'Started Cybersecurity & Systems Learning',
    description:
      'Began exploring Linux, networking fundamentals, Python scripting, and core security concepts.',
    associatedProject: 'Security Fundamentals',
    status: 'Milestone',
  },
  {
    id: 'ms-ibm-cert',
    period: 'Credential',
    title: 'Completed IBM — Getting Started with Cybersecurity',
    description:
      'Earned foundational IBM cybersecurity certification covering threat landscapes and defensive basics.',
    associatedProject: 'Certification Vault',
    status: 'Completed',
  },
  {
    id: 'ms-attacktrace',
    period: 'Security Tooling',
    title: 'Built AttackTrace / TRACE-X',
    description:
      'Engineered a Python + SQLite threat reconstruction engine with multi-format log ingestion, MITRE ATT&CK mapping, and SOAR rollback generation.',
    associatedProject: 'AttackTrace / TRACE-X',
    status: 'Completed',
  },
  {
    id: 'ms-aegis',
    period: 'Cryptography',
    title: 'Initiated AEGIS File Encryption Utility',
    description:
      'Developed the Python AES encryption core and began work on the desktop GUI and Windows executable build.',
    associatedProject: 'AEGIS',
    status: 'In Progress',
  },
  {
    id: 'ms-hepna-spot',
    period: 'Full-Stack & Hackathon',
    title: 'HEPNA MART, S.P.O.T. & Privacy Team Chat',
    description:
      'Expanded into full-stack React + FastAPI + PostgreSQL architecture, hackathon rapid prototyping, and privacy-focused messaging.',
    associatedProject: 'HEPNA MART / S.P.O.T.',
    status: 'In Progress',
  },
  {
    id: 'ms-local-ai',
    period: 'AI Exploration',
    title: 'Local AI Lab (Ollama & Qwen)',
    description:
      'Started running local open-weight LLMs offline to explore AI-assisted programming and privacy-preserving workflows.',
    associatedProject: 'Local AI Lab',
    status: 'Experimental',
  },
  {
    id: 'ms-btech',
    period: '2026 – 2030',
    title: 'B.Tech Cyber Security — Karunya Institute',
    description:
      'Pursuing undergraduate studies in Cyber Security at Karunya Institute of Technology and Sciences.',
    associatedProject: 'Academic Track',
    status: 'In Progress',
  },
];

export const KPI_METRICS = [
  { label: 'Active & Built Projects', value: '06', detail: 'Security, Full-Stack & Local AI' },
  { label: 'Technical Domains', value: '05', detail: 'Code, Web, Cyber, Tools & AI' },
  { label: 'Verified Credential', value: 'IBM', detail: 'Getting Started with Cybersecurity' },
  { label: 'Academic Track', value: '2026–30', detail: 'B.Tech Cyber Security · Karunya' },
];

export const COMMAND_PALETTE_LINKS = [
  { id: 'hero', label: 'Home', kicker: '00 // COMMAND IDENTITY' },
  { id: 'about', label: 'About', kicker: '01 // EDITORIAL BIO' },
  { id: 'operations', label: 'Projects & Operations', kicker: '02 // PROJECT INTELLIGENCE' },
  { id: 'certifications', label: 'Certifications', kicker: '03 // CREDENTIAL ARCHIVE' },
  { id: 'arsenal', label: 'Technical Arsenal', kicker: '04 // CYBER OPERATIONS STACK' },
  { id: 'timeline', label: 'Development Timeline', kicker: '05 // BUILDER JOURNEY' },
  { id: 'terminal', label: 'Interactive Terminal', kicker: '06 // SHELL INTERFACE' },
  { id: 'contact', label: 'Encrypted Communications', kicker: '07 // CONTACT & GITHUB' },
] as const;
