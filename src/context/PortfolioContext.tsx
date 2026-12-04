import React, { createContext, useContext, useEffect, useState } from 'react';
import sanjeevanDefaultPhoto from '../assets/sanjeevan.jpg';
import {
  CREDENTIALS,
  type CredentialItem,
  PROFILE,
  PROJECTS,
  type ProjectCase,
  TECH_SKILLS,
  type TechSkill,
  TIMELINE_MILESTONES,
  type TimelineMilestone,
} from '../data/cyberData';

export type PhotoAspect = '1:1' | '3:4' | '4:5';
export type PhotoPosition = 'top' | 'center' | 'bottom';

export interface PhotoConfig {
  src: string;
  isCustom: boolean;
  aspect: PhotoAspect;
  position: PhotoPosition;
}

export interface ProfileState {
  name: string;
  brand: string;
  subBrand: string;
  education: string;
  positioning: string;
  intro: string;
  githubUrl: string;
  githubHandle: string;
  pgpFingerprint: string;
  contactEmail: string;
}

export interface UpdateLogItem {
  id: string;
  timestamp: string;
  section: string;
  message: string;
}

interface PortfolioContextValue {
  profile: ProfileState;
  photo: PhotoConfig;
  projects: ProjectCase[];
  credentials: CredentialItem[];
  skills: TechSkill[];
  timeline: TimelineMilestone[];
  updateLogs: UpdateLogItem[];
  updateProfile: (next: Partial<ProfileState>) => void;
  updatePhoto: (next: Partial<PhotoConfig>) => void;
  resetPhoto: () => void;
  updateProject: (id: string, next: Partial<ProjectCase>) => void;
  addProject: (proj: ProjectCase) => void;
  deleteProject: (id: string) => void;
  updateCredential: (id: string, next: Partial<CredentialItem>) => void;
  addCredential: (cred: CredentialItem) => void;
  deleteCredential: (id: string) => void;
  updateSkill: (id: string, next: Partial<TechSkill>) => void;
  addSkill: (skill: TechSkill) => void;
  deleteSkill: (id: string) => void;
  moveSkill: (id: string, dir: -1 | 1) => void;
  updateMilestone: (id: string, next: Partial<TimelineMilestone>) => void;
  addMilestone: (ms: TimelineMilestone) => void;
  deleteMilestone: (id: string) => void;
  moveMilestone: (id: string, dir: -1 | 1) => void;
  resetAllToDefaults: () => void;
}

const STORAGE_KEY = 'sanjeevan_cyber_portfolio_v1';

const defaultProfile: ProfileState = {
  ...PROFILE,
  pgpFingerprint: '',
  contactEmail: '',
};

const defaultPhoto: PhotoConfig = {
  src: sanjeevanDefaultPhoto,
  isCustom: false,
  aspect: '1:1',
  position: 'top',
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<ProfileState>(defaultProfile);
  const [photo, setPhoto] = useState<PhotoConfig>(defaultPhoto);
  const [projects, setProjects] = useState<ProjectCase[]>(PROJECTS);
  const [credentials, setCredentials] = useState<CredentialItem[]>(CREDENTIALS);
  const [skills, setSkills] = useState<TechSkill[]>(TECH_SKILLS);
  const [timeline, setTimeline] = useState<TimelineMilestone[]>(TIMELINE_MILESTONES);
  const [updateLogs, setUpdateLogs] = useState<UpdateLogItem[]>([
    {
      id: 'init-1',
      timestamp: 'Session Start',
      section: 'System',
      message: 'Loaded verified portfolio state (local browser storage ready).',
    },
  ]);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.profile) setProfile({ ...defaultProfile, ...parsed.profile });
      if (parsed.photo) setPhoto({ ...defaultPhoto, ...parsed.photo });
      if (Array.isArray(parsed.projects)) setProjects(parsed.projects);
      if (Array.isArray(parsed.credentials)) setCredentials(parsed.credentials);
      if (Array.isArray(parsed.skills)) setSkills(parsed.skills);
      if (Array.isArray(parsed.timeline)) setTimeline(parsed.timeline);
    } catch {
      // Ignore malformed storage and keep verified defaults
    }
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile, photo, projects, credentials, skills, timeline })
      );
    } catch {
      // Handle storage quota gracefully
    }
  }, [profile, photo, projects, credentials, skills, timeline]);

  const logChange = (section: string, message: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setUpdateLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, timestamp: time, section, message },
      ...prev.slice(0, 14),
    ]);
  };

  const updateProfile = (next: Partial<ProfileState>) => {
    setProfile((prev) => ({ ...prev, ...next }));
    logChange('Profile', 'Updated profile & contact metadata');
  };

  const updatePhoto = (next: Partial<PhotoConfig>) => {
    setPhoto((prev) => ({ ...prev, ...next }));
    logChange('Media', 'Updated portrait presentation settings');
  };

  const resetPhoto = () => {
    setPhoto(defaultPhoto);
    logChange('Media', 'Restored original portrait asset');
  };

  const updateProject = (id: string, next: Partial<ProjectCase>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...next } : p)));
    logChange('Projects', `Updated project ${id}`);
  };

  const addProject = (proj: ProjectCase) => {
    setProjects((prev) => [proj, ...prev]);
    logChange('Projects', `Added project "${proj.name}"`);
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    logChange('Projects', `Removed project ${id}`);
  };

  const updateCredential = (id: string, next: Partial<CredentialItem>) => {
    setCredentials((prev) => prev.map((c) => (c.id === id ? { ...c, ...next } : c)));
    logChange('Credentials', `Updated credential ${id}`);
  };

  const addCredential = (cred: CredentialItem) => {
    setCredentials((prev) => [cred, ...prev]);
    logChange('Credentials', `Added credential "${cred.name}"`);
  };

  const deleteCredential = (id: string) => {
    setCredentials((prev) => prev.filter((c) => c.id !== id));
    logChange('Credentials', `Removed credential ${id}`);
  };

  const updateSkill = (id: string, next: Partial<TechSkill>) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, ...next } : s)));
    logChange('Skills', `Updated skill ${id}`);
  };

  const addSkill = (skill: TechSkill) => {
    setSkills((prev) => [skill, ...prev]);
    logChange('Skills', `Added skill "${skill.name}"`);
  };

  const deleteSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    logChange('Skills', `Removed skill ${id}`);
  };

  const moveSkill = (id: string, dir: -1 | 1) => {
    setSkills((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    logChange('Skills', 'Reordered technical skill');
  };

  const updateMilestone = (id: string, next: Partial<TimelineMilestone>) => {
    setTimeline((prev) => prev.map((m) => (m.id === id ? { ...m, ...next } : m)));
    logChange('Timeline', `Updated milestone ${id}`);
  };

  const addMilestone = (ms: TimelineMilestone) => {
    setTimeline((prev) => [...prev, ms]);
    logChange('Timeline', `Added milestone "${ms.title}"`);
  };

  const deleteMilestone = (id: string) => {
    setTimeline((prev) => prev.filter((m) => m.id !== id));
    logChange('Timeline', `Removed milestone ${id}`);
  };

  const moveMilestone = (id: string, dir: -1 | 1) => {
    setTimeline((prev) => {
      const idx = prev.findIndex((m) => m.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    logChange('Timeline', 'Reordered timeline milestone');
  };

  const resetAllToDefaults = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(defaultProfile);
    setPhoto(defaultPhoto);
    setProjects(PROJECTS);
    setCredentials(CREDENTIALS);
    setSkills(TECH_SKILLS);
    setTimeline(TIMELINE_MILESTONES);
    logChange('System', 'Reset all portfolio data to verified defaults');
  };

  return (
    <PortfolioContext.Provider
      value={{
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
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
};
