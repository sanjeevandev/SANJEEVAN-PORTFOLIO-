import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { OperationVisual } from './CyberVisuals';

export const DossierContactAssistant: React.FC<{ onNavigate: (id: string) => void }> = ({
  onNavigate,
}) => {
  const { profile, projects, credentials, skills } = usePortfolio();
  const [copiedGithub, setCopiedGithub] = useState(false);

  const dynamicKpis = [
    {
      label: 'Active & Built Projects',
      value: `0${projects.length}`,
      detail: 'Security, Full-Stack & Local AI',
    },
    {
      label: 'Technical Modules',
      value: `${skills.length}`,
      detail: 'Code, Web, Cyber, Tools & AI',
    },
    {
      label: 'Verified Credentials',
      value: `0${credentials.filter((c) => c.status === 'Completed').length}`,
      detail: 'IBM Cybersecurity & Track',
    },
    {
      label: 'Academic Track',
      value: '2026–30',
      detail: 'B.Tech Cyber Security · Karunya',
    },
  ];

  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formState, setFormState] = useState({
    name: '',
    org: '',
    subject: '',
    message: '',
  });

  const handleCopyGithub = () => {
    navigator.clipboard?.writeText(profile.githubUrl);
    setCopiedGithub(true);
    setTimeout(() => setCopiedGithub(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.message.trim()) {
      setErrorMsg('Please provide your name and a brief message.');
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
  };

  return (
    <>
      {/* KPI HIGHLIGHTS STRIP */}
      <section
        className="relative py-16 px-6 sm:px-10 border-t"
        style={{ backgroundColor: 'var(--bg-deep)', borderColor: 'var(--hairline)' }}
      >
        <div data-scroll-group className="mx-auto max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {dynamicKpis.map((kpi) => (
            <div
              key={kpi.label}
              data-scroll-item
              className="glass-card rounded-[24px] p-6 sm:p-7 transition-transform duration-300 hover:-translate-y-1"
            >
              <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                {kpi.label}
              </span>
              <div className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-3 mb-2">
                {kpi.value}
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {kpi.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* LUXURY ENCRYPTED COMMUNICATIONS & CONTACT SHELL */}
      <section
        id="contact"
        className="relative py-24 sm:py-32 px-6 sm:px-10 border-t"
        style={{ borderColor: 'var(--hairline)' }}
      >
        <div
          data-scroll-reveal
          className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[24px] border"
          style={{ borderColor: 'var(--hairline)', boxShadow: 'var(--shadow-editorial)' }}
        >
          {/* Left Editorial Visual Panel (PC935 Black) */}
          <div className="relative lg:col-span-5 min-h-[380px] flex flex-col justify-between p-8 sm:p-10 text-[#F5EBDD] bg-[#241F21]">
            <div className="absolute inset-0">
              <OperationVisual variant="aegis" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#241F21] via-[#241F21]/70 to-transparent" />
            </div>

            <div className="relative z-10">
              <span className="type-kicker" style={{ color: 'var(--color-gold)' }}>
                LUXURY ENCRYPTED COMMS // DIRECT
              </span>
              <h2 className="type-headline mt-3 text-[#FFFFFF]">Connect &amp; Collaborate.</h2>
              <p className="mt-3 text-sm text-[#F5EBDD]/75 leading-relaxed">
                Open to cybersecurity study collaborations, software engineering projects,
                internships, and open-source discussions.
              </p>
            </div>

            <div className="relative z-10 mt-8 space-y-3.5">
              {/* Verified GitHub Card */}
              <div className="rounded-2xl border border-[#D8C3A5]/25 bg-[#1B1719]/80 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className="type-micro flex items-center gap-1.5"
                    style={{ color: 'var(--color-gold)' }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> VERIFIED GITHUB
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyGithub}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D8C3A5] hover:text-white cursor-pointer"
                  >
                    {copiedGithub ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedGithub ? 'Copied' : 'Copy URL'}
                  </button>
                </div>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-[#FFFFFF] hover:underline"
                >
                  {profile.githubUrl}
                </a>
              </div>

              {/* Honest PGP Key Slot */}
              <div className="rounded-2xl border border-[#D8C3A5]/15 bg-[#1B1719]/60 p-4 backdrop-blur-md">
                <div className="flex items-center gap-1.5 mb-1">
                  <KeyRound className="h-3.5 w-3.5" style={{ color: 'var(--color-gold)' }} />
                  <span className="type-micro text-[#F5EBDD]/85">PGP PUBLIC KEY</span>
                </div>
                <p className="text-xs text-[#D8C3A5]/80 font-mono">
                  {profile.pgpFingerprint
                    ? profile.pgpFingerprint
                    : 'Available on request — public keyring fingerprint pending publication.'}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#D8C3A5]/85">
                <ShieldCheck className="h-4 w-4" style={{ color: 'var(--color-gold)' }} />
                <span>{profile.education}</span>
              </div>
            </div>
          </div>

          {/* Right Minimal Bottom-Bordered Form (Pure White / Warm Cream) */}
          <div
            className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center"
            style={{ backgroundColor: 'var(--bg-card)' }}
          >
            {submitted ? (
              <div className="animate-scale-in py-10 text-center">
                <div
                  className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundColor: 'rgba(198, 166, 107, 0.18)', color: 'var(--color-gold)' }}
                >
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="font-serif-editorial text-3xl font-medium mb-2">
                  Message Prepared
                </h3>
                <p className="text-sm max-w-md mx-auto mb-6" style={{ color: 'var(--text-muted)' }}>
                  Thank you, {formState.name}. Since this portfolio is a static client-side site,
                  please reach out directly via GitHub ({profile.githubHandle}) for immediate
                  follow-up.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormState({ name: '', org: '', subject: '', message: '' });
                  }}
                  className="rounded-full border px-6 py-2.5 type-micro cursor-pointer"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  Reset Form
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="type-micro block mb-2"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="Your name"
                      className="glass-input w-full py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-org"
                      className="type-micro block mb-2"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Organization / University
                    </label>
                    <input
                      id="contact-org"
                      type="text"
                      value={formState.org}
                      onChange={(e) => setFormState({ ...formState, org: e.target.value })}
                      placeholder="Optional"
                      className="glass-input w-full py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="type-micro block mb-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Topic
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={formState.subject}
                    onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                    placeholder="Project collaboration, internship, or security discussion"
                    className="glass-input w-full py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="type-micro block mb-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    placeholder="Share your message or project idea..."
                    className="glass-input w-full py-2.5 text-sm resize-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium" style={{ color: 'var(--color-pc935)' }}>
                    {errorMsg}
                  </p>
                )}

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-3 rounded-full px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5EBDD] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--color-pc935)',
                    boxShadow: 'var(--shadow-luxury)',
                  }}
                >
                  <span>Send Inquiry</span>
                  <Send className="h-3.5 w-3.5" style={{ color: 'var(--color-gold)' }} />
                </motion.button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* MULTI-COLUMN EDITORIAL FOOTER (PC935 BLACK) */}
      <footer
        data-scroll-reveal
        className="relative px-6 sm:px-10 pt-20 pb-12 text-[#F5EBDD]"
        style={{ backgroundColor: 'var(--color-pc935)' }}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-[#D8C3A5]/20 pb-14">
            <div>
              <p className="type-kicker mb-3" style={{ color: 'var(--color-gold)' }}>
                {profile.education}
              </p>
              <div className="font-serif-editorial text-5xl sm:text-7xl font-semibold tracking-tight text-[#FFFFFF]">
                {profile.brand}{' '}
                <span className="font-light italic opacity-65">{profile.subBrand}</span>
              </div>
            </div>
            <p className="max-w-sm text-sm text-[#D8C3A5]/80">{profile.positioning}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-12 border-b border-[#D8C3A5]/20 text-sm">
            <div>
              <h4 className="type-micro mb-4" style={{ color: 'var(--color-gold)' }}>
                Projects
              </h4>
              <ul className="space-y-2.5 text-[#F5EBDD]/75">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('operations')}
                    className="hover:text-white cursor-pointer"
                  >
                    AttackTrace / TRACE-X
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('operations')}
                    className="hover:text-white cursor-pointer"
                  >
                    AEGIS Encryption
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('operations')}
                    className="hover:text-white cursor-pointer"
                  >
                    HEPNA MART &amp; S.P.O.T.
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="type-micro mb-4" style={{ color: 'var(--color-gold)' }}>
                Credentials
              </h4>
              <ul className="space-y-2.5 text-[#F5EBDD]/75">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('certifications')}
                    className="hover:text-white cursor-pointer"
                  >
                    IBM Cybersecurity
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('certifications')}
                    className="hover:text-white cursor-pointer"
                  >
                    B.Tech Cyber Security
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="type-micro mb-4" style={{ color: 'var(--color-gold)' }}>
                Explore
              </h4>
              <ul className="space-y-2.5 text-[#F5EBDD]/75">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('arsenal')}
                    className="hover:text-white cursor-pointer"
                  >
                    Technical Arsenal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('timeline')}
                    className="hover:text-white cursor-pointer"
                  >
                    Builder&apos;s Journey
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('terminal')}
                    className="hover:text-white cursor-pointer"
                  >
                    Interactive Terminal
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="type-micro mb-4" style={{ color: 'var(--color-gold)' }}>
                Links
              </h4>
              <ul className="space-y-2.5 text-[#F5EBDD]/75">
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    GitHub ({profile.githubHandle})
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="hover:text-white cursor-pointer"
                  >
                    Contact Form
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D8C3A5]/65">
            <span>© 2026 {profile.name}. Built with React, TypeScript &amp; Framer Motion.</span>
            <span className="font-mono">{profile.githubUrl}</span>
          </div>
        </div>
      </footer>
    </>
  );
};
