import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  ChevronDown,
  ExternalLink,
  X,
} from 'lucide-react';
import {
  ARSENAL_CATEGORIES,
  type ProjectCase,
  type ProjectStatus,
  type TechSkill,
} from '../data/cyberData';
import { usePortfolio } from '../context/PortfolioContext';
import { ArsenalVisual, OperationVisual } from './CyberVisuals';

interface OperationsAndArsenalProps {
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  selectedSkillId: string | null;
  onSelectSkill: (id: string | null) => void;
}

const statusBadgeStyle = (status: ProjectStatus) => {
  if (status === 'Completed') {
    return { backgroundColor: 'var(--color-gold)', color: '#241F21' };
  }
  if (status === 'Experimental') {
    return {
      backgroundColor: '#241F21',
      color: '#F5EBDD',
      border: '1px solid #C6A66B',
    };
  }
  return {
    backgroundColor: 'rgba(245, 235, 221, 0.14)',
    color: '#F5EBDD',
    border: '1px solid rgba(216, 195, 165, 0.35)',
  };
};

interface ExhibitionSculptureProps {
  skill: TechSkill;
  index: number;
  mouseOffset: { x: number; y: number };
  onSelect: () => void;
}

const ExhibitionSculpture: React.FC<ExhibitionSculptureProps> = ({
  skill,
  index,
  mouseOffset,
  onSelect,
}) => {
  // Varied scale & depth hierarchy so the exhibition feels organic, never a rigid card grid
  const isHeroExhibit = index % 4 === 0;
  const isCompactExhibit = index % 4 === 2;
  const depthFactor = isHeroExhibit ? 16 : isCompactExhibit ? 8 : 12;
  const staggerOffset =
    index % 3 === 1 ? 'lg:translate-y-10' : index % 3 === 2 ? 'lg:-translate-y-4' : '';

  const sizeClass = isHeroExhibit
    ? 'h-32 w-32 sm:h-36 sm:w-36'
    : isCompactExhibit
    ? 'h-24 w-24 sm:h-28 sm:w-28'
    : 'h-28 w-28 sm:h-32 sm:w-32';

  return (
    <button
      type="button"
      data-scroll-item
      onClick={onSelect}
      className={`group relative flex flex-col items-center text-center py-6 px-4 cursor-pointer focus-visible:outline-none ${staggerOffset}`}
      style={{ fontFamily: "'Manrope', sans-serif" }}
    >
      {/* Open Floating Sculpture (Zero card box, zero border, zero black rectangle) */}
      <div
        className="relative transition-transform duration-700 ease-out group-hover:-translate-y-2.5"
        style={{
          transform: `translate3d(${mouseOffset.x * depthFactor}px, ${
            mouseOffset.y * depthFactor
          }px, 0)`,
        }}
      >
        <div
          className="animate-float"
          style={{ animationDelay: `${(index % 5) * 0.45}s`, animationDuration: '7s' }}
        >
          <ArsenalVisual skillId={skill.id} skillName={skill.name} sizeClass={sizeClass} />
        </div>

        {/* Soft Studio Floor Shadow beneath the floating object */}
        <div
          className="mx-auto mt-3 h-2.5 w-20 rounded-full blur-md opacity-25 transition-all duration-500 group-hover:w-24 group-hover:opacity-40"
          style={{ backgroundColor: '#191919' }}
          aria-hidden="true"
        />
      </div>

      {/* Direct Typography Label Beneath Object */}
      <span className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#EFA15F]">
        {skill.category}
      </span>
      <h3
        className="mt-1 text-2xl sm:text-3xl font-normal tracking-tight transition-colors group-hover:text-[#EFA15F]"
        style={{ fontFamily: "'Instrument Serif', serif" }}
      >
        {skill.name}
      </h3>

      {/* Subtle Unboxed Description Revealed on Hover */}
      <p
        className="mt-2 max-w-[230px] text-xs leading-relaxed opacity-70 lg:opacity-0 transition-opacity duration-300 lg:group-hover:opacity-90"
        style={{ color: 'var(--text-muted)' }}
      >
        {skill.usedFor}
      </p>
    </button>
  );
};

export const OperationsAndArsenal: React.FC<OperationsAndArsenalProps> = ({
  selectedProjectId,
  onSelectProject,
  selectedSkillId,
  onSelectSkill,
}) => {
  const { projects, credentials, skills } = usePortfolio();
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [projMouse, setProjMouse] = useState({ x: 0, y: 0 });
  const [certFilter, setCertFilter] = useState<'All' | 'Completed' | 'In Progress'>('All');
  const [expandedCertId, setExpandedCertId] = useState<string | null>('ibm-cybersecurity');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [exhibitionMouse, setExhibitionMouse] = useState({ x: 0, y: 0 });

  const safeProjectIdx = projects.length > 0 ? activeProjectIdx % projects.length : 0;
  const featuredProject = projects[safeProjectIdx];
  const isOddProject = safeProjectIdx % 2 === 1;

  const selectedProject: ProjectCase | undefined = projects.find((p) => p.id === selectedProjectId);
  const selectedSkill: TechSkill | undefined = skills.find((s) => s.id === selectedSkillId);

  const filteredCerts =
    certFilter === 'All' ? credentials : credentials.filter((c) => c.status === certFilter);

  const filteredSkills =
    activeCategory === 'All'
      ? skills
      : skills.filter((item) => item.category === activeCategory);

  return (
    <>
      {/* SECTION 1: SELECTED PROJECTS — CINEMATIC EDITORIAL SHOWCASE (ONE FEATURED PROJECT AT A TIME) */}
      <section
        id="operations"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setProjMouse({
            x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
            y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
          });
        }}
        onMouseLeave={() => setProjMouse({ x: 0, y: 0 })}
        className="relative py-24 sm:py-32 px-6 sm:px-10 overflow-hidden"
        style={{ fontFamily: "'Manrope', sans-serif" }}
      >
        <div
          data-scroll-divider
          className="mx-auto max-w-7xl h-px mb-16 sm:mb-20"
          style={{ backgroundColor: 'var(--hairline)' }}
        />
        <div className="mx-auto max-w-7xl">
          {/* Header + Elegant Navigation Indicators */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="type-kicker mb-3 text-[#EFA15F]">
                CINEMATIC SHOWCASE // 0{safeProjectIdx + 1} OF 0{projects.length}
              </p>
              <h2
                data-scroll-mask
                className="type-editorial font-normal"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                Selected <span className="italic">Projects</span>
              </h2>
            </div>

            {/* Minimal Navigation Controls */}
            {projects.length > 1 && (
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2">
                  {projects.map((p, idx) => {
                    const isCurrent = idx === safeProjectIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveProjectIdx(idx)}
                        aria-label={`View ${p.name}`}
                        className="group flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] transition-opacity cursor-pointer"
                        style={{ opacity: isCurrent ? 1 : 0.45 }}
                      >
                        <span
                          className="h-1.5 rounded-full transition-all duration-300"
                          style={{
                            width: isCurrent ? '22px' : '6px',
                            backgroundColor: isCurrent ? '#EFA15F' : 'var(--text-muted)',
                          }}
                        />
                        <span>0{idx + 1}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveProjectIdx((prev) => (prev - 1 + projects.length) % projects.length)
                    }
                    aria-label="Previous project"
                    className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-[#EFA15F] cursor-pointer"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveProjectIdx((prev) => (prev + 1) % projects.length)}
                    aria-label="Next project"
                    className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-[#EFA15F] cursor-pointer"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Spacious Asymmetric Single-Project Composition (Zero Outer Card Box) */}
          {featuredProject && (
            <AnimatePresence mode="wait">
              <motion.div
                key={featuredProject.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
              >
                {/* Visual Centerpiece (Alternates Left/Right for distinct composition) */}
                <div
                  className={`lg:col-span-7 ${isOddProject ? 'lg:order-2' : 'lg:order-1'}`}
                  style={{ perspective: '1200px' }}
                >
                  <div
                    onClick={() => onSelectProject(featuredProject.id)}
                    className="group relative cursor-pointer"
                    style={{
                      transform: `rotateX(${-projMouse.y * 2.2}deg) rotateY(${
                        projMouse.x * 2.2
                      }deg) translate3d(${projMouse.x * 10}px, ${projMouse.y * 8}px, 0)`,
                      transition: 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] shadow-[0_32px_70px_rgba(25,25,25,0.22)]">
                      <div className="h-full w-full transition-transform duration-1000 ease-out group-hover:scale-[1.03]">
                        <OperationVisual
                          variant={featuredProject.visualVariant}
                          alt={`${featuredProject.name} — ${featuredProject.category}`}
                        />
                      </div>
                    </div>
                    {/* Soft Floor Shadow Beneath Floating Preview */}
                    <div
                      className="mx-auto mt-4 h-3 w-3/4 rounded-full blur-xl opacity-25"
                      style={{ backgroundColor: '#191919' }}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Editorial Typography Beside Preview (Unboxed) */}
                <div
                  className={`lg:col-span-5 space-y-6 ${
                    isOddProject ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#EFA15F]">
                      {featuredProject.code} // {featuredProject.category}
                    </span>
                    <span
                      className="rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
                      style={statusBadgeStyle(featuredProject.status)}
                    >
                      {featuredProject.status}
                    </span>
                  </div>

                  <h3
                    className="text-4xl sm:text-5xl font-normal leading-[1.04] tracking-tight"
                    style={{ fontFamily: "'Instrument Serif', serif" }}
                  >
                    {featuredProject.name}
                  </h3>

                  <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {featuredProject.overview}
                  </p>

                  {/* Minimal Tech Stack Line */}
                  <div
                    className="flex flex-wrap gap-x-4 gap-y-2 border-y py-4 text-xs"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    {featuredProject.techStack.map((tech) => (
                      <span key={tech} className="font-medium tracking-wide">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Understated Explore Project & GitHub Links */}
                  <div className="flex flex-wrap items-center gap-6 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectProject(featuredProject.id)}
                      className="group inline-flex items-center gap-2 border-b border-[#EFA15F] pb-1 text-xs font-semibold uppercase tracking-[0.22em] cursor-pointer"
                    >
                      <span>Explore Project</span>
                      <ArrowUpRight className="h-4 w-4 text-[#EFA15F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>

                    <a
                      href={featuredProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75 hover:opacity-100 transition-opacity"
                    >
                      <span>{featuredProject.githubLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* SECTION 2: LUXURY CREDENTIAL VAULT */}
      <section
        id="certifications"
        className="relative py-24 sm:py-28 px-6 sm:px-10 border-t"
        style={{ backgroundColor: 'var(--bg-deep)', borderColor: 'var(--hairline)' }}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="type-kicker mb-3" style={{ color: 'var(--color-gold)' }}>
                LUXURY CREDENTIAL VAULT // VERIFIED TRACK
              </p>
              <h2 data-scroll-mask className="type-editorial font-medium">
                Credentials &amp; <span className="italic font-light">Study</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', 'Completed', 'In Progress'] as const).map((filter) => {
                const active = certFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setCertFilter(filter)}
                    className="rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-all cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--color-gold)' : 'var(--hairline)',
                      backgroundColor: active ? 'var(--color-pc935)' : 'transparent',
                      color: active ? '#F5EBDD' : 'var(--text-muted)',
                    }}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          <div data-scroll-group className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredCerts.map((cert, cIdx) => {
              const isExpanded = expandedCertId === cert.id;
              const isCompleted = cert.status === 'Completed';
              return (
                <div
                  key={cert.id}
                  data-scroll-item
                  className="glass-card rounded-[24px] p-6 sm:p-7 flex flex-col justify-between transition-colors duration-300"
                  style={{
                    borderColor: isExpanded ? 'var(--color-gold)' : 'var(--hairline)',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="font-serif-editorial text-lg opacity-50">
                          0{cIdx + 1}
                        </span>
                        <span
                          className="rounded-full px-3 py-1 type-micro"
                          style={{
                            backgroundColor: isCompleted
                              ? 'var(--color-gold)'
                              : 'rgba(216, 195, 165, 0.25)',
                            color: isCompleted ? '#241F21' : 'var(--text-ink)',
                            border: isCompleted ? 'none' : '1px solid var(--hairline)',
                          }}
                        >
                          {cert.status}
                        </span>
                      </div>
                      <Award
                        className="h-4 w-4"
                        style={{
                          color: isCompleted ? 'var(--color-gold)' : 'var(--text-muted)',
                        }}
                      />
                    </div>

                    <p className="type-micro mb-1.5" style={{ color: 'var(--text-muted)' }}>
                      {cert.issuer} · {cert.period}
                    </p>
                    <h3 className="font-serif-editorial text-2xl font-medium leading-snug mb-3">
                      {cert.name}
                    </h3>
                    <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
                      {cert.summary}
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setExpandedCertId(isExpanded ? null : cert.id)}
                      className="flex w-full items-center justify-between border-t pt-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] cursor-pointer"
                      style={{ borderColor: 'var(--hairline)', color: 'var(--color-gold)' }}
                    >
                      <span>{isExpanded ? 'Hide Details' : 'Expand Details'}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-300 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden pt-4"
                        >
                          <div className="flex flex-wrap gap-1.5">
                            {cert.topics.map((topic) => (
                              <span
                                key={topic}
                                className="rounded-full border px-2.5 py-1 text-[10px]"
                                style={{ borderColor: 'var(--hairline)' }}
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                          {cert.verificationUrl && (
                            <a
                              href={cert.verificationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium"
                              style={{ color: 'var(--color-gold)' }}
                            >
                              <span>Verify Credential</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: OPEN 3D TECHNOLOGY EXHIBITION (NO RECTANGULAR CARDS) */}
      <section
        id="arsenal"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setExhibitionMouse({
            x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
            y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
          });
        }}
        onMouseLeave={() => setExhibitionMouse({ x: 0, y: 0 })}
        className="relative py-24 sm:py-32 px-6 sm:px-10 overflow-hidden"
      >
        <div
          data-scroll-divider
          className="mx-auto max-w-7xl h-px mb-16 sm:mb-20"
          style={{ backgroundColor: 'var(--hairline)' }}
        />
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16">
            <div>
              <p className="type-kicker mb-3 text-[#EFA15F]">
                OPEN 3D TECHNOLOGY EXHIBITION // {skills.length} OBJECTS
              </p>
              <h2
                data-scroll-mask
                className="type-editorial font-normal"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                Technical <span className="italic">Arsenal</span>
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {['All', ...ARSENAL_CATEGORIES].map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className="rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer"
                    style={{
                      borderColor: active ? '#EFA15F' : 'var(--hairline)',
                      backgroundColor: active ? '#191919' : 'transparent',
                      color: active ? '#F5EFE5' : 'var(--text-muted)',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Open Asymmetric Exhibition Composition (Zero Rectangular Cards) */}
          <div
            data-scroll-group
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-10 py-6"
          >
            {filteredSkills.map((skill, idx) => (
              <ExhibitionSculpture
                key={skill.id}
                skill={skill}
                index={idx}
                mouseOffset={exhibitionMouse}
                onSelect={() => onSelectSkill(skill.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* PROJECT DOSSIER MODAL */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedProject.name} project dossier`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onSelectProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241F21]/80 p-4 sm:p-6 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative w-full max-w-3xl rounded-[24px] p-6 sm:p-10 overflow-y-auto max-h-[88vh]"
              style={{ backgroundColor: 'var(--bg-paper)', color: 'var(--text-ink)' }}
            >
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label="Close project dossier"
                className="absolute top-6 right-6 flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2.5 mb-3">
                <span className="type-kicker" style={{ color: 'var(--color-gold)' }}>
                  {selectedProject.code} // {selectedProject.category}
                </span>
                <span
                  className="rounded-full px-3 py-0.5 type-micro"
                  style={statusBadgeStyle(selectedProject.status)}
                >
                  {selectedProject.status}
                </span>
              </div>

              <h3 className="type-headline mb-3">{selectedProject.name}</h3>
              <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--text-muted)' }}>
                {selectedProject.overview}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 border-y py-5 mb-6" style={{ borderColor: 'var(--hairline)' }}>
                <div>
                  <h4 className="type-micro mb-1.5" style={{ color: 'var(--color-gold)' }}>
                    Problem Statement
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {selectedProject.problemStatement}
                  </p>
                </div>
                <div>
                  <h4 className="type-micro mb-1.5" style={{ color: 'var(--color-gold)' }}>
                    Objective &amp; Solution
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {selectedProject.solution}
                  </p>
                </div>
              </div>

              <div className="mb-5">
                <h4 className="type-micro mb-2" style={{ color: 'var(--color-gold)' }}>
                  Architecture Overview
                </h4>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {selectedProject.architecture}
                </p>
              </div>

              <div className="mb-5">
                <h4 className="type-micro mb-2" style={{ color: 'var(--color-gold)' }}>
                  Key Functionality
                </h4>
                <ul className="space-y-1.5 text-xs leading-relaxed">
                  {selectedProject.implementationDetails.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              </div>

              <div className="mb-5">
                <h4 className="type-micro mb-1.5" style={{ color: 'var(--color-gold)' }}>
                  Challenges &amp; Future Direction
                </h4>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {selectedProject.challenges}
                </p>
              </div>

              <pre className="rounded-2xl bg-[#241F21] p-4 font-mono text-[11px] leading-relaxed text-[#F5EBDD] overflow-x-auto mb-6 border border-[#D8C3A5]/20">
                {selectedProject.previewLines.join('\n')}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {selectedProject.techStack.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border px-3 py-1 type-micro"
                      style={{ borderColor: 'var(--hairline)', color: 'var(--color-gold)' }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#241F21]"
                  style={{ backgroundColor: 'var(--color-gold)' }}
                >
                  <span>{selectedProject.githubLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SKILL CONTEXT MODAL */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedSkill.name} technical context`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onSelectSkill(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241F21]/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative w-full max-w-xl rounded-[24px] p-6 sm:p-8"
              style={{ backgroundColor: 'var(--bg-paper)', color: 'var(--text-ink)' }}
            >
              <button
                type="button"
                onClick={() => onSelectSkill(null)}
                aria-label="Close skill detail"
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X className="h-4 w-4" />
              </button>

              <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                {selectedSkill.category}
              </span>
              <h3 className="font-serif-editorial text-3xl font-medium mt-2 mb-3">
                {selectedSkill.name}
              </h3>
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
                {selectedSkill.explanation}
              </p>

              <div className="space-y-4 border-t pt-4" style={{ borderColor: 'var(--hairline)' }}>
                <div>
                  <h4 className="type-micro mb-1" style={{ color: 'var(--color-gold)' }}>
                    What I Use It For
                  </h4>
                  <p className="text-xs leading-relaxed">{selectedSkill.usedFor}</p>
                </div>
                <div>
                  <h4 className="type-micro mb-1" style={{ color: 'var(--color-gold)' }}>
                    Practical Implementation Context
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {selectedSkill.practicalContext}
                  </p>
                </div>
                <div>
                  <h4 className="type-micro mb-2" style={{ color: 'var(--color-gold)' }}>
                    Relevant Projects
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedSkill.relevantProjects.map((rp) => (
                      <span
                        key={rp}
                        className="rounded-full border px-3 py-1 text-[11px]"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        {rp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
