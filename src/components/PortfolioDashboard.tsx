import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Check,
  Clock,
  Cpu,
  Download,
  FolderKanban,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  ARSENAL_CATEGORIES,
  type ProjectCase,
  type ProjectStatus,
  type TechSkill,
  type TimelineMilestone,
} from '../data/cyberData';
import {
  type PhotoAspect,
  type PhotoPosition,
  usePortfolio,
} from '../context/PortfolioContext';
import dashboardBackdrop from '../assets/dashboard-backdrop.jpg';

type DashboardTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'certifications'
  | 'skills'
  | 'timeline'
  | 'media'
  | 'contact'
  | 'settings';

interface PortfolioDashboardProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onExit: () => void;
}

const SIDEBAR_ITEMS: { id: DashboardTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile Management', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'skills', label: 'Technical Skills', icon: Cpu },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'media', label: 'Media & Assets', icon: ImageIcon },
  { id: 'contact', label: 'Contact & PGP', icon: KeyRound },
  { id: 'settings', label: 'Settings & Theme', icon: Settings },
];

export const PortfolioDashboard: React.FC<PortfolioDashboardProps> = ({
  theme,
  onToggleTheme,
  onExit,
}) => {
  const {
    profile,
    photo,
    projects,
    credentials,
    skills,
    timeline,
    updateLogs,
    updateProfile,
    updatePhoto,
    resetPhoto,
    updateProject,
    addProject,
    deleteProject,
    updateCredential,
    addCredential,
    deleteCredential,
    updateSkill,
    addSkill,
    deleteSkill,
    moveSkill,
    updateMilestone,
    addMilestone,
    deleteMilestone,
    moveMilestone,
    resetAllToDefaults,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  const [profileDraft, setProfileDraft] = useState(profile);
  const [contactDraft, setContactDraft] = useState({
    githubUrl: profile.githubUrl,
    githubHandle: profile.githubHandle,
    pgpFingerprint: profile.pgpFingerprint,
    contactEmail: profile.contactEmail,
  });

  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectDraft, setProjectDraft] = useState<Partial<ProjectCase> & { techText?: string }>({});

  const [newCredOpen, setNewCredOpen] = useState(false);
  const [newCred, setNewCred] = useState({
    name: '',
    issuer: '',
    period: '',
    status: 'Completed' as 'Completed' | 'In Progress',
    summary: '',
  });

  const [newSkillOpen, setNewSkillOpen] = useState(false);
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Cybersecurity' as TechSkill['category'],
    explanation: '',
    usedFor: '',
  });

  const [newMsOpen, setNewMsOpen] = useState(false);
  const [newMs, setNewMs] = useState({
    period: '',
    title: '',
    associatedProject: '',
    description: '',
    status: 'In Progress' as TimelineMilestone['status'],
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProfileDraft(profile);
    setContactDraft({
      githubUrl: profile.githubUrl,
      githubHandle: profile.githubHandle,
      pgpFingerprint: profile.pgpFingerprint,
      contactEmail: profile.contactEmail,
    });
  }, [profile]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3200);
  };

  const stats = useMemo(() => {
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;
    const inProgressProjects = projects.filter((p) => p.status === 'In Progress').length;
    const verifiedCerts = credentials.filter((c) => c.status === 'Completed').length;

    const checks = [
      Boolean(profile.name.trim()),
      Boolean(profile.positioning.trim()),
      Boolean(profile.education.trim()),
      Boolean(profile.intro.trim()),
      Boolean(profile.githubUrl.trim()),
      Boolean(photo.src),
    ];
    const completeness = Math.round((checks.filter(Boolean).length / checks.length) * 100);

    return {
      totalProjects: projects.length,
      completedProjects,
      inProgressProjects,
      verifiedCerts,
      totalSkills: skills.length,
      completeness,
    };
  }, [projects, credentials, skills, profile, photo]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileDraft.name.trim() || !profileDraft.intro.trim()) {
      showToast('error', 'Name and introduction are required.');
      return;
    }
    updateProfile({
      name: profileDraft.name.trim(),
      brand: profileDraft.name.trim().toUpperCase(),
      positioning: profileDraft.positioning.trim(),
      education: profileDraft.education.trim(),
      intro: profileDraft.intro.trim(),
    });
    showToast('success', 'Profile saved to local browser storage.');
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactDraft.githubUrl.trim().startsWith('http')) {
      showToast('error', 'Please enter a valid GitHub URL starting with http/https.');
      return;
    }
    updateProfile({
      githubUrl: contactDraft.githubUrl.trim(),
      githubHandle: contactDraft.githubHandle.trim(),
      pgpFingerprint: contactDraft.pgpFingerprint.trim(),
      contactEmail: contactDraft.contactEmail.trim(),
    });
    showToast('success', 'Contact & PGP settings updated.');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updatePhoto({ src: reader.result, isCustom: true });
        showToast('success', 'Portrait image updated.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ profile, projects, credentials, skills, timeline }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sanjeevan-portfolio-export.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Exported portfolio JSON.');
  };

  const activeLabel = SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label ?? 'Overview';

  return (
    <div
      className="dashboard-canvas min-h-screen flex flex-col lg:flex-row overflow-hidden"
      style={{ color: 'var(--text-ink)' }}
    >
      {/* Architectural 3D Glass Ribbon Backdrop Layer (Subtle behind dashboard sections) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <img
          src={dashboardBackdrop}
          alt=""
          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
            theme === 'dark' ? 'opacity-20' : 'opacity-35'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              theme === 'dark'
                ? 'linear-gradient(180deg, rgba(36,31,33,0.82) 0%, rgba(36,31,33,0.72) 50%, rgba(27,23,25,0.92) 100%)'
                : 'linear-gradient(180deg, rgba(245,235,221,0.78) 0%, rgba(245,235,221,0.58) 50%, rgba(36,31,33,0.35) 100%)',
          }}
        />
      </div>

      {/* DESKTOP SIDEBAR (PC935 Black Editorial Rail) */}
      <aside
        className="relative z-20 hidden lg:flex lg:w-72 lg:flex-col lg:justify-between border-r p-6 shrink-0 bg-[#241F21] text-[#F5EBDD]"
        style={{ borderColor: 'rgba(198, 166, 107, 0.22)' }}
      >
        <div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="type-micro block" style={{ color: 'var(--color-gold)' }}>
                EDITORIAL STUDIO // CMS
              </span>
              <span className="font-serif-editorial text-2xl font-semibold text-[#FFFFFF]">
                {profile.brand}
              </span>
            </div>
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--color-gold)' }}
              title="Local Storage Active"
            />
          </div>

          <nav aria-label="Dashboard sections" className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-xs font-medium transition-all cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'var(--color-gold)' : 'transparent',
                    color: isActive ? '#241F21' : 'rgba(245, 235, 221, 0.72)',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#D8C3A5]/15 pt-5">
          <div className="rounded-xl border border-[#D8C3A5]/20 bg-[#1D191B] p-3.5 text-[11px]">
            <span className="type-micro block mb-1" style={{ color: 'var(--color-gold)' }}>
              LOCAL STORAGE PERSISTENCE
            </span>
            <span className="text-[#D8C3A5]/80">
              Changes save in your browser (`localStorage`). No remote backend connected.
            </span>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D8C3A5]/30 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5EBDD] transition-colors hover:border-[#C6A66B] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR (Floating Architectural Strip) */}
        <div className="sticky top-0 z-30 px-4 sm:px-8 pt-4">
          <header
            className="dashboard-topbar flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 sm:px-7 py-3.5 backdrop-blur-xl"
          >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open dashboard menu"
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="type-micro" style={{ color: 'var(--text-muted)' }}>
                Studio / <span style={{ color: 'var(--color-gold)' }}>{activeLabel}</span>
              </div>
              <h1 className="font-serif-editorial text-2xl sm:text-3xl font-medium">
                {activeLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className="hidden sm:flex items-center gap-2 rounded-full border px-3.5 py-1.5"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <Search className="h-3.5 w-3.5 opacity-60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter projects..."
                aria-label="Filter dashboard projects"
                className="bg-transparent text-xs outline-none w-36"
              />
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
              style={{ borderColor: 'var(--hairline)' }}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={onExit}
              className="lg:hidden rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
              style={{ borderColor: 'var(--hairline)' }}
            >
              Exit
            </button>
          </div>
          </header>
        </div>

        {/* TAB WORKSPACE */}
        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto space-y-8">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Welcome / Hero Area Featuring Architectural 3D Visual */}
              <div
                className="relative overflow-hidden rounded-[24px] border p-6 sm:p-8 lg:p-10"
                style={{
                  borderColor: 'rgba(198, 166, 107, 0.4)',
                  boxShadow: 'var(--shadow-editorial)',
                }}
              >
                <img
                  src={dashboardBackdrop}
                  alt="Abstract champagne-gold architectural glass backdrop"
                  className="absolute inset-0 h-full w-full object-cover object-center sm:object-right"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      theme === 'dark'
                        ? 'linear-gradient(90deg, rgba(36,31,33,0.92) 0%, rgba(36,31,33,0.72) 55%, rgba(36,31,33,0.35) 100%)'
                        : 'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(245,235,221,0.78) 58%, rgba(245,235,221,0.28) 100%)',
                  }}
                />
                <div className="relative z-10 max-w-2xl">
                  <span className="type-kicker block mb-2" style={{ color: 'var(--color-gold)' }}>
                    CONTROL WORKSPACE // {profile.brand}
                  </span>
                  <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold mb-2">
                    Welcome back, {profile.name}.
                  </h2>
                  <p className="text-xs sm:text-sm leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
                    {profile.education} · Managing {stats.totalProjects} projects,{' '}
                    {stats.verifiedCerts} completed credential, and {stats.totalSkills} technical
                    modules ({stats.completeness}% profile completeness).
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className="rounded-full px-5 py-2.5 text-xs font-semibold text-[#241F21] cursor-pointer"
                      style={{ backgroundColor: 'var(--color-gold)' }}
                    >
                      Manage Projects
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('media')}
                      className="rounded-full border px-5 py-2.5 text-xs font-medium backdrop-blur-md cursor-pointer"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      Media &amp; Portrait
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Total Projects', value: stats.totalProjects },
                  { label: 'Completed', value: stats.completedProjects },
                  { label: 'In Progress', value: stats.inProgressProjects },
                  { label: 'Verified Certs', value: stats.verifiedCerts },
                  { label: 'Tech Skills', value: stats.totalSkills },
                  { label: 'Completeness', value: `${stats.completeness}%` },
                ].map((stat) => (
                  <div key={stat.label} className="dashboard-surface rounded-2xl p-5">
                    <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                      {stat.label}
                    </span>
                    <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold mt-2">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="dashboard-surface rounded-[24px] p-6">
                <h2 className="type-micro mb-4" style={{ color: 'var(--color-gold)' }}>
                  QUICK EDITING ACTIONS
                </h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="rounded-full px-5 py-2.5 text-xs font-semibold text-[#241F21] cursor-pointer"
                    style={{ backgroundColor: 'var(--color-gold)' }}
                  >
                    Edit Profile &amp; Bio
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('media')}
                    className="rounded-full border px-5 py-2.5 text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    Portrait &amp; Media Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="rounded-full border px-5 py-2.5 text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    Manage Projects
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </button>
                </div>
              </div>

              <div className="dashboard-surface rounded-[24px] p-6">
                <h2 className="type-micro mb-4" style={{ color: 'var(--color-gold)' }}>
                  RECENT ACTIVITY
                </h2>
                <div className="space-y-2.5">
                  {updateLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 text-xs"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      <span>
                        <strong className="mr-2" style={{ color: 'var(--color-gold)' }}>
                          [{log.section}]
                        </strong>
                        {log.message}
                      </span>
                      <span className="font-mono opacity-60">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. PROFILE MANAGEMENT (with Live Preview) */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={handleSaveProfile}
                className="lg:col-span-7 dashboard-surface rounded-[24px] p-6 sm:p-8 space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={profileDraft.name}
                      onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                      className="glass-input w-full py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                      Academic Information
                    </label>
                    <input
                      type="text"
                      value={profileDraft.education}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, education: e.target.value })
                      }
                      className="glass-input w-full py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                    Professional Headline / Positioning
                  </label>
                  <input
                    type="text"
                    value={profileDraft.positioning}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, positioning: e.target.value })
                    }
                    className="glass-input w-full py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                    About / Introduction *
                  </label>
                  <textarea
                    rows={4}
                    value={profileDraft.intro}
                    onChange={(e) => setProfileDraft({ ...profileDraft, intro: e.target.value })}
                    className="glass-input w-full py-2 text-sm resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#241F21] cursor-pointer"
                    style={{ backgroundColor: 'var(--color-gold)' }}
                  >
                    Save Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileDraft(profile);
                      showToast('success', 'Reverted unsaved edits.');
                    }}
                    className="rounded-full border px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              {/* Live Profile Preview Card */}
              <div className="lg:col-span-5 dashboard-surface rounded-[24px] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="type-micro block mb-4" style={{ color: 'var(--color-gold)' }}>
                    LIVE EDITORIAL PREVIEW
                  </span>
                  <div className="flex items-center gap-4 mb-5">
                    <div
                      className="h-16 w-16 rounded-2xl overflow-hidden border bg-[#241F21] shrink-0"
                      style={{ borderColor: 'var(--color-gold)' }}
                    >
                      <img
                        src={photo.src}
                        alt={profileDraft.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif-editorial text-2xl font-semibold">
                        {profileDraft.name}
                      </h3>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {profileDraft.positioning}
                      </p>
                    </div>
                  </div>
                  <p className="font-serif-editorial text-xl leading-snug mb-4">
                    {profileDraft.intro}
                  </p>
                </div>
                <p
                  className="border-t pt-4 text-xs"
                  style={{ borderColor: 'var(--hairline)', color: 'var(--text-muted)' }}
                >
                  {profileDraft.education}
                </p>
              </div>
            </div>
          )}

          {/* 3. PROJECTS MANAGEMENT */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {filteredProjects.length} project(s) shown
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const id = `proj-${Date.now()}`;
                    addProject({
                      id,
                      code: `PROJECT 0${projects.length + 1}`,
                      kicker: 'NEW PROJECT',
                      name: 'Untitled Security Build',
                      category: 'Software Development',
                      overview: 'Describe the project overview here.',
                      problemStatement: 'Problem statement pending.',
                      solution: 'Solution summary pending.',
                      techStack: ['Python'],
                      architecture: 'Architecture notes pending.',
                      implementationDetails: ['Initial draft created in Studio.'],
                      challenges: 'Pending.',
                      status: 'Planned',
                      githubUrl: profile.githubUrl,
                      githubLabel: profile.githubHandle,
                      span: 'narrow',
                      visualVariant: 'aegis',
                      previewLines: ['STATUS: Planned'],
                    });
                    setEditingProjectId(id);
                    setProjectDraft({
                      name: 'Untitled Security Build',
                      status: 'Planned',
                      techText: 'Python',
                    });
                    showToast('success', 'Created new project draft.');
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#241F21] cursor-pointer"
                  style={{ backgroundColor: 'var(--color-gold)' }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Project
                </button>
              </div>

              {filteredProjects.length === 0 ? (
                <div
                  className="dashboard-surface rounded-[24px] p-10 text-center text-sm"
                  style={{ color: 'var(--text-muted)' }}
                >
                  No projects match your filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredProjects.map((proj) => {
                    const isEditing = editingProjectId === proj.id;
                    return (
                      <div key={proj.id} className="dashboard-surface rounded-[24px] p-6">
                        {isEditing ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <input
                                type="text"
                                value={projectDraft.name ?? proj.name}
                                onChange={(e) =>
                                  setProjectDraft({ ...projectDraft, name: e.target.value })
                                }
                                className="glass-input py-2 text-sm font-medium"
                                placeholder="Project Name"
                              />
                              <select
                                value={projectDraft.status ?? proj.status}
                                onChange={(e) =>
                                  setProjectDraft({
                                    ...projectDraft,
                                    status: e.target.value as ProjectStatus,
                                  })
                                }
                                className="glass-input py-2 text-sm bg-transparent"
                              >
                                <option value="Completed" className="text-[#241F21]">Completed</option>
                                <option value="In Progress" className="text-[#241F21]">In Progress</option>
                                <option value="Experimental" className="text-[#241F21]">Experimental</option>
                                <option value="Planned" className="text-[#241F21]">Planned</option>
                              </select>
                            </div>
                            <textarea
                              rows={2}
                              value={projectDraft.overview ?? proj.overview}
                              onChange={(e) =>
                                setProjectDraft({ ...projectDraft, overview: e.target.value })
                              }
                              className="glass-input w-full py-2 text-xs resize-none"
                              placeholder="Project Overview"
                            />
                            <input
                              type="text"
                              value={projectDraft.techText ?? proj.techStack.join(', ')}
                              onChange={(e) =>
                                setProjectDraft({ ...projectDraft, techText: e.target.value })
                              }
                              className="glass-input w-full py-2 text-xs"
                              placeholder="Technologies (comma-separated)"
                            />
                            <input
                              type="url"
                              value={projectDraft.githubUrl ?? proj.githubUrl}
                              onChange={(e) =>
                                setProjectDraft({ ...projectDraft, githubUrl: e.target.value })
                              }
                              className="glass-input w-full py-2 text-xs"
                              placeholder="GitHub Repository URL"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextTech = (
                                    projectDraft.techText ?? proj.techStack.join(', ')
                                  )
                                    .split(',')
                                    .map((t) => t.trim())
                                    .filter(Boolean);
                                  updateProject(proj.id, {
                                    name: projectDraft.name,
                                    status: projectDraft.status,
                                    overview: projectDraft.overview,
                                    githubUrl: projectDraft.githubUrl,
                                    techStack: nextTech,
                                  });
                                  setEditingProjectId(null);
                                  showToast('success', 'Project updated.');
                                }}
                                className="rounded-full px-5 py-2 text-xs font-semibold text-[#241F21] cursor-pointer"
                                style={{ backgroundColor: 'var(--color-gold)' }}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProjectId(null)}
                                className="rounded-full border px-5 py-2 text-xs cursor-pointer"
                                style={{ borderColor: 'var(--hairline)' }}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                                {proj.code} · {proj.status}
                              </span>
                              <h3 className="font-serif-editorial text-2xl font-medium mt-1">
                                {proj.name}
                              </h3>
                              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                                {proj.overview}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProjectId(proj.id);
                                  setProjectDraft({
                                    name: proj.name,
                                    status: proj.status,
                                    overview: proj.overview,
                                    githubUrl: proj.githubUrl,
                                    techText: proj.techStack.join(', '),
                                  });
                                }}
                                className="rounded-full border px-4 py-2 text-xs cursor-pointer"
                                style={{ borderColor: 'var(--hairline)' }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    title: `Delete "${proj.name}"?`,
                                    description:
                                      'This removes the project from your local portfolio state.',
                                    onConfirm: () => {
                                      deleteProject(proj.id);
                                      showToast('success', 'Project removed.');
                                    },
                                  })
                                }
                                aria-label={`Delete ${proj.name}`}
                                className="flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                                style={{ borderColor: 'var(--hairline)' }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. CERTIFICATIONS MANAGEMENT */}
          {activeTab === 'certifications' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setNewCredOpen((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#241F21] cursor-pointer"
                  style={{ backgroundColor: 'var(--color-gold)' }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Credential
                </button>
              </div>

              {newCredOpen && (
                <div className="dashboard-surface rounded-[24px] p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Certificate Name *"
                      value={newCred.name}
                      onChange={(e) => setNewCred({ ...newCred, name: e.target.value })}
                      className="glass-input py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Issuer *"
                      value={newCred.issuer}
                      onChange={(e) => setNewCred({ ...newCred, issuer: e.target.value })}
                      className="glass-input py-2 text-sm"
                    />
                    <select
                      value={newCred.status}
                      onChange={(e) =>
                        setNewCred({
                          ...newCred,
                          status: e.target.value as 'Completed' | 'In Progress',
                        })
                      }
                      className="glass-input py-2 text-sm bg-transparent"
                    >
                      <option value="Completed" className="text-[#241F21]">Completed</option>
                      <option value="In Progress" className="text-[#241F21]">In Progress</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Summary"
                    value={newCred.summary}
                    onChange={(e) => setNewCred({ ...newCred, summary: e.target.value })}
                    className="glass-input w-full py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!newCred.name.trim() || !newCred.issuer.trim()) {
                          showToast('error', 'Certificate name and issuer are required.');
                          return;
                        }
                        addCredential({
                          id: `cred-${Date.now()}`,
                          name: newCred.name.trim(),
                          issuer: newCred.issuer.trim(),
                          status: newCred.status,
                          category: 'Cybersecurity',
                          period: newCred.period.trim() || newCred.status,
                          summary: newCred.summary.trim() || 'Added via Studio.',
                          topics: [],
                        });
                        setNewCred({
                          name: '',
                          issuer: '',
                          period: '',
                          status: 'Completed',
                          summary: '',
                        });
                        setNewCredOpen(false);
                        showToast('success', 'Credential added.');
                      }}
                      className="rounded-full px-5 py-2 text-xs font-semibold text-[#241F21] cursor-pointer"
                      style={{ backgroundColor: 'var(--color-gold)' }}
                    >
                      Save Credential
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewCredOpen(false)}
                      className="rounded-full border px-5 py-2 text-xs cursor-pointer"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {credentials.map((cred) => (
                  <div
                    key={cred.id}
                    className="dashboard-surface rounded-[24px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                        {cred.status} · {cred.issuer}
                      </span>
                      <h3 className="font-serif-editorial text-2xl font-medium mt-1">
                        {cred.name}
                      </h3>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        {cred.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          updateCredential(cred.id, {
                            status: cred.status === 'Completed' ? 'In Progress' : 'Completed',
                          });
                          showToast('success', 'Credential status toggled.');
                        }}
                        className="rounded-full border px-4 py-2 text-xs cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        Toggle Status
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: `Remove "${cred.name}"?`,
                            description: 'This removes the credential from local storage.',
                            onConfirm: () => {
                              deleteCredential(cred.id);
                              showToast('success', 'Credential removed.');
                            },
                          })
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. SKILLS MANAGEMENT (with Reorder) */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setNewSkillOpen((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#241F21] cursor-pointer"
                  style={{ backgroundColor: 'var(--color-gold)' }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Skill
                </button>
              </div>

              {newSkillOpen && (
                <div className="dashboard-surface rounded-[24px] p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Technology Name *"
                      value={newSkill.name}
                      onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                      className="glass-input py-2 text-sm"
                    />
                    <select
                      value={newSkill.category}
                      onChange={(e) =>
                        setNewSkill({
                          ...newSkill,
                          category: e.target.value as TechSkill['category'],
                        })
                      }
                      className="glass-input py-2 text-sm bg-transparent"
                    >
                      {ARSENAL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="text-[#241F21]">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="What do you use it for?"
                    value={newSkill.usedFor}
                    onChange={(e) => setNewSkill({ ...newSkill, usedFor: e.target.value })}
                    className="glass-input w-full py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newSkill.name.trim()) {
                        showToast('error', 'Technology name is required.');
                        return;
                      }
                      addSkill({
                        id: `skill-${Date.now()}`,
                        name: newSkill.name.trim(),
                        category: newSkill.category,
                        visualVariant: 'cyber',
                        explanation: newSkill.explanation.trim() || `${newSkill.name} technology.`,
                        usedFor: newSkill.usedFor.trim() || 'Applied in personal engineering builds.',
                        relevantProjects: ['Portfolio'],
                        practicalContext: newSkill.usedFor.trim() || 'Added via Studio.',
                      });
                      setNewSkill({
                        name: '',
                        category: 'Cybersecurity',
                        explanation: '',
                        usedFor: '',
                      });
                      setNewSkillOpen(false);
                      showToast('success', 'Skill added.');
                    }}
                    className="rounded-full px-5 py-2 text-xs font-semibold text-[#241F21] cursor-pointer"
                    style={{ backgroundColor: 'var(--color-gold)' }}
                  >
                    Save Skill
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {skills.map((skill, sIdx) => (
                  <div
                    key={skill.id}
                    className="dashboard-surface rounded-2xl p-5 flex items-start justify-between gap-3"
                  >
                    <div className="flex-1">
                      <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                        {skill.category}
                      </span>
                      <h3 className="font-serif-editorial text-xl font-medium mt-1">
                        {skill.name}
                      </h3>
                      <input
                        type="text"
                        value={skill.usedFor}
                        onChange={(e) => updateSkill(skill.id, { usedFor: e.target.value })}
                        className="glass-input w-full py-1 text-xs mt-2"
                        aria-label={`Edit usage for ${skill.name}`}
                      />
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveSkill(skill.id, -1)}
                        disabled={sIdx === 0}
                        aria-label={`Move ${skill.name} up`}
                        className="flex h-7 w-7 items-center justify-center rounded-full border disabled:opacity-30 cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSkill(skill.id, 1)}
                        disabled={sIdx === skills.length - 1}
                        aria-label={`Move ${skill.name} down`}
                        className="flex h-7 w-7 items-center justify-center rounded-full border disabled:opacity-30 cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSkill(skill.id)}
                        aria-label={`Delete ${skill.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full border cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. TIMELINE MANAGEMENT (with Reorder) */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setNewMsOpen((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#241F21] cursor-pointer"
                  style={{ backgroundColor: 'var(--color-gold)' }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Milestone
                </button>
              </div>

              {newMsOpen && (
                <div className="dashboard-surface rounded-[24px] p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Period (e.g. 2026)"
                      value={newMs.period}
                      onChange={(e) => setNewMs({ ...newMs, period: e.target.value })}
                      className="glass-input py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Milestone Title *"
                      value={newMs.title}
                      onChange={(e) => setNewMs({ ...newMs, title: e.target.value })}
                      className="glass-input py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Associated Project"
                      value={newMs.associatedProject}
                      onChange={(e) => setNewMs({ ...newMs, associatedProject: e.target.value })}
                      className="glass-input py-2 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Description"
                    value={newMs.description}
                    onChange={(e) => setNewMs({ ...newMs, description: e.target.value })}
                    className="glass-input w-full py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMs.title.trim()) {
                        showToast('error', 'Milestone title is required.');
                        return;
                      }
                      addMilestone({
                        id: `ms-${Date.now()}`,
                        period: newMs.period.trim() || 'Milestone',
                        title: newMs.title.trim(),
                        associatedProject: newMs.associatedProject.trim() || 'General',
                        description: newMs.description.trim() || 'Added via Studio.',
                        status: newMs.status,
                      });
                      setNewMs({
                        period: '',
                        title: '',
                        associatedProject: '',
                        description: '',
                        status: 'In Progress',
                      });
                      setNewMsOpen(false);
                      showToast('success', 'Milestone added.');
                    }}
                    className="rounded-full px-5 py-2 text-xs font-semibold text-[#241F21] cursor-pointer"
                    style={{ backgroundColor: 'var(--color-gold)' }}
                  >
                    Save Milestone
                  </button>
                </div>
              )}

              <div className="space-y-4">
                {timeline.map((ms, mIdx) => (
                  <div
                    key={ms.id}
                    className="dashboard-surface rounded-[24px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex-1">
                      <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                        {ms.period} · {ms.associatedProject}
                      </span>
                      <h3 className="font-serif-editorial text-2xl font-medium mt-1">{ms.title}</h3>
                      <input
                        type="text"
                        value={ms.description}
                        onChange={(e) => updateMilestone(ms.id, { description: e.target.value })}
                        className="glass-input w-full py-1.5 text-xs mt-2"
                        aria-label={`Edit description for ${ms.title}`}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveMilestone(ms.id, -1)}
                        disabled={mIdx === 0}
                        aria-label={`Move ${ms.title} up`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border disabled:opacity-30 cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveMilestone(ms.id, 1)}
                        disabled={mIdx === timeline.length - 1}
                        aria-label={`Move ${ms.title} down`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border disabled:opacity-30 cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMilestone(ms.id)}
                        aria-label={`Delete ${ms.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. MEDIA & ASSETS STUDIO */}
          {activeTab === 'media' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 dashboard-surface rounded-[24px] p-6 space-y-6">
                <div>
                  <span className="type-micro block mb-2" style={{ color: 'var(--color-gold)' }}>
                    ORIGINAL PORTRAIT ASSET (OBJECT-CONTAIN · 1016×1024)
                  </span>
                  <div
                    className="h-64 w-full rounded-2xl border overflow-hidden flex items-center justify-center bg-[#241F21]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <img
                      src={photo.src}
                      alt="Original portrait"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="mt-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Supported formats: JPG, PNG, WebP. Original facial proportions preserved.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                      Aspect Ratio
                    </span>
                    <div className="flex gap-2">
                      {(['1:1', '3:4', '4:5'] as PhotoAspect[]).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => updatePhoto({ aspect: ratio })}
                          className="rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
                          style={{
                            borderColor:
                              photo.aspect === ratio ? 'var(--color-gold)' : 'var(--hairline)',
                            backgroundColor:
                              photo.aspect === ratio ? 'var(--color-pc935)' : 'transparent',
                            color: photo.aspect === ratio ? '#F5EBDD' : 'var(--text-ink)',
                          }}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                      Crop Position (Face Alignment)
                    </span>
                    <div className="flex gap-2">
                      {(['top', 'center', 'bottom'] as PhotoPosition[]).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => updatePhoto({ position: pos })}
                          className="rounded-full border px-4 py-2 text-xs font-medium capitalize cursor-pointer"
                          style={{
                            borderColor:
                              photo.position === pos ? 'var(--color-gold)' : 'var(--hairline)',
                            backgroundColor:
                              photo.position === pos ? 'var(--color-pc935)' : 'transparent',
                            color: photo.position === pos ? '#F5EBDD' : 'var(--text-ink)',
                          }}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-full px-5 py-2.5 text-xs font-semibold text-[#241F21] cursor-pointer"
                      style={{ backgroundColor: 'var(--color-gold)' }}
                    >
                      Replace Image
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetPhoto();
                        showToast('success', 'Restored original portrait.');
                      }}
                      className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs cursor-pointer"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Original
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 dashboard-surface rounded-[24px] p-6 flex flex-col items-center justify-center">
                <span className="type-micro mb-4 self-start" style={{ color: 'var(--color-gold)' }}>
                  FINAL HERO DISPLAY PREVIEW ({photo.aspect} · OBJECT-{photo.position.toUpperCase()})
                </span>
                <div
                  className={`relative w-full max-w-[340px] overflow-hidden rounded-[24px] border-2 bg-[#241F21] ${
                    photo.aspect === '1:1'
                      ? 'aspect-square'
                      : photo.aspect === '3:4'
                      ? 'aspect-[3/4]'
                      : 'aspect-[4/5]'
                  }`}
                  style={{
                    borderColor: 'var(--color-gold)',
                    boxShadow: 'var(--shadow-gold)',
                  }}
                >
                  <img
                    src={photo.src}
                    alt="Final portrait preview"
                    className={`h-full w-full object-cover ${
                      photo.position === 'top'
                        ? 'object-top'
                        : photo.position === 'bottom'
                        ? 'object-bottom'
                        : 'object-center'
                    }`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 8. CONTACT & PGP INFORMATION */}
          {activeTab === 'contact' && (
            <form onSubmit={handleSaveContact} className="dashboard-surface rounded-[24px] p-6 sm:p-8 space-y-6">
              <h2 className="type-micro" style={{ color: 'var(--color-gold)' }}>
                CONTACT &amp; PGP CONFIGURATION
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                    GitHub URL *
                  </label>
                  <input
                    type="url"
                    value={contactDraft.githubUrl}
                    onChange={(e) =>
                      setContactDraft({ ...contactDraft, githubUrl: e.target.value })
                    }
                    className="glass-input w-full py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                    GitHub Handle
                  </label>
                  <input
                    type="text"
                    value={contactDraft.githubHandle}
                    onChange={(e) =>
                      setContactDraft({ ...contactDraft, githubHandle: e.target.value })
                    }
                    className="glass-input w-full py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                    PGP Fingerprint (Leave blank if unpublished)
                  </label>
                  <input
                    type="text"
                    value={contactDraft.pgpFingerprint}
                    onChange={(e) =>
                      setContactDraft({ ...contactDraft, pgpFingerprint: e.target.value })
                    }
                    placeholder="Optional PGP fingerprint"
                    className="glass-input w-full py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="type-micro block mb-2" style={{ color: 'var(--text-muted)' }}>
                    Public Contact Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={contactDraft.contactEmail}
                    onChange={(e) =>
                      setContactDraft({ ...contactDraft, contactEmail: e.target.value })
                    }
                    placeholder="Optional email"
                    className="glass-input w-full py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#241F21] cursor-pointer"
                style={{ backgroundColor: 'var(--color-gold)' }}
              >
                Save Contact Settings
              </button>
            </form>
          )}

          {/* 9. SETTINGS & APPEARANCE */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="dashboard-surface rounded-[24px] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-medium">
                    Theme &amp; Colour System
                  </h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Switch between Warm Cream (#F5EBDD) Light and PC935 Black (#241F21) Dark mode.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="rounded-full px-6 py-3 text-xs font-semibold text-[#241F21] cursor-pointer"
                  style={{ backgroundColor: 'var(--color-gold)' }}
                >
                  Switch to {theme === 'dark' ? 'Warm Cream Light' : 'PC935 Dark'}
                </button>
              </div>

              <div className="dashboard-surface rounded-[24px] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-medium">
                    Export &amp; Data Reset
                  </h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Export your current portfolio JSON or restore verified defaults.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold cursor-pointer"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        title: 'Reset all portfolio data?',
                        description:
                          'This clears local browser edits and restores the verified default data.',
                        onConfirm: () => {
                          resetAllToDefaults();
                          showToast('success', 'Restored all defaults.');
                        },
                      })
                    }
                    className="rounded-full px-5 py-2.5 text-xs font-semibold text-[#F5EBDD] cursor-pointer"
                    style={{ backgroundColor: 'var(--color-pc935)' }}
                  >
                    Reset All Defaults
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#241F21]/75 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          >
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 p-6 flex flex-col justify-between bg-[#241F21] text-[#F5EBDD]"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                    EDITORIAL STUDIO
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="p-1.5 cursor-pointer"
                    aria-label="Close dashboard navigation"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-1">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileNavOpen(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--color-gold)' : 'transparent',
                          color: active ? '#241F21' : 'rgba(245, 235, 221, 0.75)',
                        }}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={onExit}
                className="rounded-full border border-[#D8C3A5]/30 py-3 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
              >
                Back to Portfolio
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESTRUCTIVE ACTION CONFIRMATION MODAL */}
      <AnimatePresence>
        {confirmAction && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241F21]/75 p-4 backdrop-blur-sm"
            onClick={() => setConfirmAction(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="dashboard-surface w-full max-w-md rounded-[24px] p-6 space-y-4"
              style={{ backgroundColor: 'var(--bg-paper)' }}
            >
              <h3 className="font-serif-editorial text-2xl font-medium">{confirmAction.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {confirmAction.description}
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="rounded-full border px-5 py-2 text-xs cursor-pointer"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmAction.onConfirm();
                    setConfirmAction(null);
                  }}
                  className="rounded-full px-5 py-2 text-xs font-semibold text-[#F5EBDD] cursor-pointer"
                  style={{ backgroundColor: 'var(--color-pc935)' }}
                >
                  Confirm
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOAST FEEDBACK */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium shadow-xl border"
            style={{
              backgroundColor: 'var(--color-pc935)',
              borderColor: toast.type === 'error' ? 'var(--color-beige)' : 'var(--color-gold)',
              color: '#F5EBDD',
            }}
          >
            <Check className="h-3.5 w-3.5" style={{ color: 'var(--color-gold)' }} />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
