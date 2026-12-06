import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Bookmark,
  Check,
  ChevronDown,
  ExternalLink,
  Terminal,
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

interface SkillArsenalCardProps {
  skill: TechSkill;
  isSaved: boolean;
  onSelect: () => void;
  onToggleSave: (e: React.MouseEvent) => void;
}

const SkillArsenalCard: React.FC<SkillArsenalCardProps> = ({
  skill,
  isSaved,
  onSelect,
  onToggleSave,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 6,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      data-scroll-item
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group cursor-pointer"
      style={{
        perspective: '1000px',
        fontFamily: "'Manrope', sans-serif",
      }}
    >
      {/* Sculpted Exhibition Stage (No excessive borders or box-within-box) */}
      <div
        className="relative aspect-[3/4] w-full overflow-hidden rounded-[26px] mb-5 transition-all duration-500 ease-out group-hover:-translate-y-1.5"
        style={{
          backgroundColor: '#191919',
          border: `1px solid ${tilt.active ? 'rgba(239, 161, 95, 0.55)' : 'rgba(232, 220, 206, 0.16)'}`,
          boxShadow: tilt.active
            ? '0 28px 60px rgba(25, 25, 25, 0.35)'
            : '0 18px 42px rgba(25, 25, 25, 0.16)',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Primary Sculpted Visual */}
        <div
          data-scroll-image
          className="absolute inset-0 transition-all duration-700 ease-out group-hover:opacity-0 group-hover:scale-[1.04]"
        >
          <ArsenalVisual skillId={skill.id} skillName={skill.name} />
        </div>

        {/* Soft Studio Lighting Response */}
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
          style={{
            opacity: tilt.active ? 0.5 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(239,161,95,0.22), transparent 58%)`,
          }}
          aria-hidden="true"
        />

        {/* Secondary Implementation Context (Fades in on hover) */}
        <div className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100 bg-[#191919] p-6 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-4 text-[#EFA15F]">
            <Terminal className="h-4 w-4" />
            <span className="type-micro">PRACTICAL CONTEXT</span>
          </div>
          <p className="text-xs leading-relaxed text-[#F5EFE5]/90 border-l-2 border-[#EFA15F] pl-3 mb-4">
            {skill.practicalContext}
          </p>
          <div className="text-[11px] text-[#E8DCCE]/80">
            Projects: {skill.relevantProjects.join(', ')}
          </div>
        </div>

        {/* Top-Left Minimal Category Pill */}
        <span className="absolute top-4 left-4 z-20 rounded-full bg-[#E8DCCE]/15 border border-[#E8DCCE]/25 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F5EFE5] backdrop-blur-md">
          {skill.category}
        </span>

        {/* Top-Right Circular Bookmark Button */}
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark technology'}
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#E8DCCE]/25 bg-[#191919]/70 text-[#F5EFE5] backdrop-blur-md transition-transform hover:scale-110 cursor-pointer"
        >
          {isSaved ? (
            <Check className="h-4 w-4 text-[#EFA15F]" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>

        {/* Slide-Up Hover CTA Pill */}
        <div className="absolute inset-x-4 bottom-4 z-20 translate-y-4 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <div className="w-full rounded-full py-3 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#191919] bg-[#EFA15F]">
            Inspect Usage Context
          </div>
        </div>
      </div>

      {/* Exhibition Label Metadata (Instrument Serif + Manrope) */}
      <div className="px-1">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] block mb-1 text-[#EFA15F]">
          {skill.category}
        </span>
        <h3
          className="text-2xl font-normal leading-snug mb-1"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          {skill.name}
        </h3>
        <p className="text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>
          {skill.usedFor}
        </p>
      </div>
    </div>
  );
};

export const OperationsAndArsenal: React.FC<OperationsAndArsenalProps> = ({
  selectedProjectId,
  onSelectProject,
  selectedSkillId,
  onSelectSkill,
}) => {
  const { projects, credentials, skills } = usePortfolio();
  const [certFilter, setCertFilter] = useState<'All' | 'Completed' | 'In Progress'>('All');
  const [expandedCertId, setExpandedCertId] = useState<string | null>('ibm-cybersecurity');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const selectedProject: ProjectCase | undefined = projects.find((p) => p.id === selectedProjectId);
  const selectedSkill: TechSkill | undefined = skills.find((s) => s.id === selectedSkillId);

  const filteredCerts =
    certFilter === 'All' ? credentials : credentials.filter((c) => c.status === certFilter);

  const filteredSkills =
    activeCategory === 'All'
      ? skills
      : skills.filter((item) => item.category === activeCategory);

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {/* SECTION 1: PROJECT INTELLIGENCE (EDITORIAL GALLERY + TECHNICAL DOSSIERS) */}
      <section id="operations" className="relative py-24 sm:py-32 px-6 sm:px-10">
        <div
          data-scroll-divider
          className="mx-auto max-w-7xl h-px mb-16 sm:mb-20"
          style={{ backgroundColor: 'var(--hairline)' }}
        />
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="type-kicker mb-3" style={{ color: 'var(--color-gold)' }}>
                PROJECT INTELLIGENCE // 0{projects.length} BUILDS
              </p>
              <h2 data-scroll-mask className="type-editorial font-medium">
                Selected <span className="italic font-light">Projects</span>
              </h2>
            </div>
            <p data-scroll-reveal className="max-w-md text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Practical security tooling, encryption utilities, full-stack web applications, and
              local AI experiments—each paired with an expandable technical dossier.
            </p>
          </div>

          {/* 12-Column Staggered Editorial Grid */}
          <div data-scroll-group className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {projects.map((proj) => (
              <article
                key={proj.id}
                data-scroll-item
                onClick={() => onSelectProject(proj.id)}
                className={`group relative overflow-hidden rounded-[24px] border cursor-pointer transition-shadow duration-500 ${
                  proj.span === 'wide' ? 'lg:col-span-7 min-h-[410px]' : 'lg:col-span-5 min-h-[410px]'
                }`}
                style={{
                  borderColor: 'var(--hairline)',
                  boxShadow: 'var(--shadow-editorial)',
                }}
              >
                <div data-scroll-image className="absolute inset-0 editorial-zoom">
                  <OperationVisual
                    variant={proj.visualVariant}
                    alt={`${proj.name} — ${proj.category}`}
                  />
                </div>

                {/* PC935 Black Bottom Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#241F21] via-[#241F21]/65 to-transparent" />

                {/* Top Corner Meta + Arrow */}
                <div className="relative z-10 flex items-center justify-between p-6 sm:p-8">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="rounded-full border px-3.5 py-1 type-micro backdrop-blur-md"
                      style={{
                        borderColor: 'rgba(216, 195, 165, 0.3)',
                        backgroundColor: 'rgba(36, 31, 33, 0.72)',
                        color: '#F5EBDD',
                      }}
                    >
                      {proj.code}
                    </span>
                    <span
                      className="rounded-full px-3 py-1 type-micro backdrop-blur-md"
                      style={statusBadgeStyle(proj.status)}
                    >
                      {proj.status}
                    </span>
                  </div>

                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D8C3A5]/30 bg-[#241F21]/55 text-[#F5EBDD] backdrop-blur-md transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                {/* Bottom Editorial Copy */}
                <div className="relative z-10 mt-auto flex flex-col justify-end p-6 sm:p-8 pt-24 text-[#F5EBDD]">
                  <p className="type-kicker mb-2" style={{ color: 'var(--color-gold)' }}>
                    {proj.kicker}
                  </p>
                  <h3 className="font-serif-editorial text-2xl sm:text-3xl font-medium leading-tight mb-2 text-[#FFFFFF]">
                    {proj.name}
                  </h3>
                  <p className="text-sm text-[#F5EBDD]/80 max-w-xl mb-4 line-clamp-2">{proj.overview}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#D8C3A5]/20">
                    {proj.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[#D8C3A5]/25 px-2.5 py-0.5 text-[10px] tracking-wider text-[#F5EBDD]/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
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
                  className="glass-card rounded-[24px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300"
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

      {/* SECTION 3: INTERACTIVE TECHNICAL ARSENAL (3:4 DUAL-VISUAL CARDS) */}
      <section id="arsenal" className="relative py-24 sm:py-32 px-6 sm:px-10">
        <div
          data-scroll-divider
          className="mx-auto max-w-7xl h-px mb-16 sm:mb-20"
          style={{ backgroundColor: 'var(--hairline)' }}
        />
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="type-kicker mb-3 text-[#EFA15F]">
                SCULPTED TECH GALLERY // {skills.length} EXHIBITS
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
                      borderColor: active ? 'var(--color-gold)' : 'var(--hairline)',
                      backgroundColor: active ? 'var(--color-pc935)' : 'transparent',
                      color: active ? '#F5EBDD' : 'var(--text-muted)',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Desktop / 2-Column Tablet Grid of 3:4 Dual-Visual Cards */}
          <div data-scroll-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredSkills.map((skill) => (
              <SkillArsenalCard
                key={skill.id}
                skill={skill}
                isSaved={!!savedIds[skill.id]}
                onSelect={() => onSelectSkill(skill.id)}
                onToggleSave={(e) => toggleSave(skill.id, e)}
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
