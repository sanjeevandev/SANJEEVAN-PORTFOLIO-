import React, { useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface TerminalEntry {
  command?: string;
  output: string[];
  tone?: 'gold' | 'beige' | 'neutral';
}

const SUPPORTED_COMMANDS = [
  'help',
  'about',
  'projects',
  'certifications',
  'skills',
  'timeline',
  'contact',
  'clear',
];

export const JourneyAndTerminal: React.FC<{ onNavigate: (id: string) => void }> = ({
  onNavigate,
}) => {
  const { profile, projects, credentials, skills, timeline } = usePortfolio();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      tone: 'gold',
      output: [
        'SANJEEVAN V // PORTFOLIO SHELL v1.0',
        'Type "help" to list available portfolio commands.',
      ],
    },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    setHistory((prev) => [cmd, ...prev]);
    setHistoryIndex(-1);

    if (cmd === 'clear') {
      setEntries([]);
      setInput('');
      return;
    }

    let output: string[] = [];
    let tone: 'gold' | 'beige' | 'neutral' = 'neutral';

    switch (cmd) {
      case 'help':
        tone = 'gold';
        output = [
          'Available commands:',
          '  help            - Display available commands',
          '  about           - Display Sanjeevan V introduction & education',
          '  projects        - List portfolio projects & status',
          '  certifications  - Display verified credentials & current study',
          '  skills          - Display technical arsenal by category',
          '  timeline        - Display builder journey milestones',
          '  contact         - Navigate to Encrypted Communications section',
          '  clear           - Clear terminal output',
        ];
        break;
      case 'about':
        tone = 'gold';
        output = [
          `${profile.name} — ${profile.positioning}`,
          profile.education,
          profile.intro,
          `GitHub: ${profile.githubUrl}`,
        ];
        break;
      case 'projects':
        output = projects.map(
          (p) => `[${p.status.toUpperCase()}] ${p.name} — ${p.category} (${p.techStack.join(', ')})`
        );
        break;
      case 'certifications':
        tone = 'gold';
        output = credentials.map(
          (c) => `[${c.status.toUpperCase()}] ${c.name} — ${c.issuer} (${c.period})`
        );
        break;
      case 'skills': {
        const grouped = skills.reduce<Record<string, string[]>>((acc, s) => {
          acc[s.category] = acc[s.category] ? [...acc[s.category], s.name] : [s.name];
          return acc;
        }, {});
        output = Object.entries(grouped).map(([cat, list]) => `${cat}: ${list.join(', ')}`);
        break;
      }
      case 'timeline':
        output = timeline.map((m) => `[${m.period}] ${m.title} (${m.associatedProject})`);
        break;
      case 'contact':
        tone = 'gold';
        output = [
          'Navigating to Encrypted Communications & Contact...',
          `GitHub: ${profile.githubUrl}`,
        ];
        onNavigate('contact');
        break;
      default:
        tone = 'beige';
        output = [`Command not recognized: "${cmd}". Type "help" for supported commands.`];
        break;
    }

    setEntries((prev) => [...prev, { command: raw.trim(), output, tone }]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <>
      {/* SECTION 4: BUILDER'S JOURNEY — EDITORIAL STORYTELLING TIMELINE */}
      <section
        id="timeline"
        className="relative py-24 sm:py-32 px-6 sm:px-10 border-t"
        style={{ backgroundColor: 'var(--bg-deep)', borderColor: 'var(--hairline)' }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="mb-14">
            <p className="type-kicker mb-3" style={{ color: 'var(--color-gold)' }}>
              EDITORIAL STORYTELLING // DEVELOPMENT TIMELINE
            </p>
            <h2 data-scroll-mask className="type-editorial font-medium">
              Builder&apos;s <span className="italic font-light">Journey</span>
            </h2>
          </div>

          <div
            data-timeline-wrap
            className="relative pl-6 sm:pl-10 space-y-10"
          >
            {/* Base Track & Scrub-Drawn Gold Progress Line */}
            <div
              className="absolute left-0 top-0 bottom-0 w-px"
              style={{ backgroundColor: 'var(--hairline)' }}
              aria-hidden="true"
            />
            <div
              data-timeline-progress
              className="absolute left-0 top-0 bottom-0 w-[2px]"
              style={{ backgroundColor: 'var(--color-gold)' }}
              aria-hidden="true"
            />

            {timeline.map((ms, idx) => {
              const isCompleted = ms.status === 'Completed';
              return (
                <div
                  key={ms.id}
                  data-timeline-card
                  className="relative"
                >
                  <span
                    className="absolute -left-[31px] sm:-left-[47px] top-1.5 h-3 w-3 rounded-full border-2"
                    style={{
                      backgroundColor: isCompleted ? 'var(--color-gold)' : 'var(--bg-paper)',
                      borderColor: 'var(--color-gold)',
                    }}
                  />

                  <div className="glass-card rounded-[20px] p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                        <span className="font-serif-editorial text-sm mr-2 opacity-60">
                          0{idx + 1}
                        </span>
                        {ms.period} · {ms.associatedProject}
                      </span>
                      <span
                        className="rounded-full border px-3 py-0.5 type-micro"
                        style={{ borderColor: 'var(--hairline)', color: 'var(--text-muted)' }}
                      >
                        {ms.status}
                      </span>
                    </div>
                    <h3 className="font-serif-editorial text-2xl font-medium mb-2">{ms.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {ms.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: INTERACTIVE PORTFOLIO TERMINAL (PC935 BLACK) */}
      <section
        id="terminal"
        className="relative py-24 sm:py-28 px-6 sm:px-10 border-t"
        style={{ borderColor: 'var(--hairline)' }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="type-kicker mb-2" style={{ color: 'var(--color-gold)' }}>
                CYBER OPERATIONS // PORTFOLIO CLI
              </p>
              <h2 data-scroll-mask className="type-headline">
                Interactive <span className="italic font-light">Terminal</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SUPPORTED_COMMANDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => runCommand(c)}
                  className="rounded-full border px-3 py-1 font-mono text-[11px] transition-colors hover:border-[#C6A66B] cursor-pointer"
                  style={{ borderColor: 'var(--hairline)', color: 'var(--text-muted)' }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div
            data-scroll-reveal
            onClick={() => inputRef.current?.focus()}
            className="rounded-[24px] border border-[#D8C3A5]/25 bg-[#241F21] text-[#F5EBDD] overflow-hidden shadow-2xl cursor-text"
          >
            {/* Terminal Chrome */}
            <div className="flex items-center justify-between border-b border-[#D8C3A5]/15 px-5 py-3.5 bg-[#1D191B]">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C6A66B]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#D8C3A5]" />
                <span className="ml-2 type-micro text-[#D8C3A5] flex items-center gap-1.5">
                  <TerminalIcon className="h-3.5 w-3.5 text-[#C6A66B]" />
                  sanjeevan@portfolio:~$
                </span>
              </div>
              <span className="type-micro text-[#D8C3A5]/55">↑↓ HISTORY · ENTER EXECUTE</span>
            </div>

            {/* Output Scrollback */}
            <div className="p-5 sm:p-7 font-mono text-xs sm:text-[13px] space-y-4 max-h-[380px] overflow-y-auto">
              {entries.map((entry, idx) => (
                <div key={idx} className="space-y-1.5">
                  {entry.command && (
                    <div className="flex items-center gap-2 text-[#FFFFFF]">
                      <span className="text-[#C6A66B]">$</span>
                      <span>{entry.command}</span>
                    </div>
                  )}
                  <div
                    className="space-y-1 pl-4 border-l"
                    style={{
                      borderColor:
                        entry.tone === 'gold'
                          ? 'var(--color-gold)'
                          : entry.tone === 'beige'
                          ? 'var(--color-beige)'
                          : 'rgba(216,195,165,0.2)',
                      color:
                        entry.tone === 'beige' ? '#D8C3A5' : 'rgba(245,235,221,0.88)',
                    }}
                  >
                    {entry.output.map((line, lIdx) => (
                      <div key={lIdx} className="whitespace-pre-wrap leading-relaxed">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Active Prompt */}
              <div className="flex items-center gap-2 pt-2">
                <span className="text-[#C6A66B] font-semibold">$</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  aria-label="Portfolio terminal command input"
                  placeholder="Type a command (e.g. help, projects, skills)..."
                  className="flex-1 bg-transparent text-[#FFFFFF] outline-none placeholder:text-[#D8C3A5]/40"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
