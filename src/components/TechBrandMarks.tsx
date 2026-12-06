import React from 'react';
import {
  Cpu,
  KeyRound,
  Layers,
  Network,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';

interface TechBrandMarkProps {
  skillId: string;
  skillName: string;
}

export const TechBrandMark: React.FC<TechBrandMarkProps> = ({ skillId, skillName }) => {
  const renderMark = () => {
    switch (skillId) {
      case 'python':
        return (
          <svg viewBox="0 0 64 64" className="h-20 w-20" aria-label="Python logo">
            <path
              fill="#C6A66B"
              d="M31.8 6C19.6 6 20.4 11.3 20.4 11.3v5.5h11.6v1.7H15.8S8 17.6 8 29.9s6.8 11.9 6.8 11.9h4.1v-5.7s-.2-6.8 6.7-6.8h11.5s6.5.1 6.5-6.3V12.5S44.6 6 31.8 6zm-6.4 3.8a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z"
            />
            <path
              fill="#F5EBDD"
              d="M32.2 58c12.2 0 11.4-5.3 11.4-5.3v-5.5H32v-1.7h16.2s7.8.9 7.8-11.4-6.8-11.9-6.8-11.9h-4.1v5.7s.2 6.8-6.7 6.8H26.9s-6.5-.1-6.5 6.3v10.5S19.4 58 32.2 58zm6.4-3.8a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2z"
            />
          </svg>
        );

      case 'c-lang':
        return (
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#C6A66B] bg-[#1B1719]">
            <span className="font-serif-editorial text-5xl font-bold text-[#F5EBDD]">C</span>
          </div>
        );

      case 'javascript':
        return (
          <div className="flex h-20 w-20 items-end justify-end rounded-2xl bg-[#C6A66B] p-3">
            <span className="font-sans-ui text-3xl font-bold tracking-tight text-[#241F21]">
              JS
            </span>
          </div>
        );

      case 'html':
        return (
          <svg viewBox="0 0 64 64" className="h-20 w-20" aria-label="HTML5 logo">
            <path fill="#C6A66B" d="M10 6h44l-4 45-18 7-18-7L10 6z" />
            <path
              fill="#241F21"
              d="M32 52.8l14.6-5.7 3.3-37.1H32v42.8z"
              opacity="0.2"
            />
            <path
              fill="#F5EBDD"
              d="M20.2 18h23.6l-.6 6.2H26.5l.6 6.4h15.5l-1.3 14.5-9.3 3.1-9.3-3.1-.6-7h5.8l.3 3.5 3.8 1.2 3.8-1.2.4-4.8H21.4L20.2 18z"
            />
          </svg>
        );

      case 'css':
        return (
          <svg viewBox="0 0 64 64" className="h-20 w-20" aria-label="CSS3 logo">
            <path fill="#D8C3A5" d="M10 6h44l-4 45-18 7-18-7L10 6z" />
            <path
              fill="#241F21"
              d="M20.2 18h23.6l-.6 6.2H26.5l.6 6.4h15.5l-1.3 14.5-9.3 3.1-9.3-3.1-.6-7h5.8l.3 3.5 3.8 1.2 3.8-1.2.4-4.8H21.4L20.2 18z"
            />
          </svg>
        );

      case 'react':
        return (
          <svg viewBox="0 0 64 64" className="h-20 w-20" aria-label="React logo">
            <circle cx="32" cy="32" r="4.8" fill="#C6A66B" />
            <g fill="none" stroke="#F5EBDD" strokeWidth="2.4">
              <ellipse cx="32" cy="32" rx="24" ry="9.5" />
              <ellipse cx="32" cy="32" rx="24" ry="9.5" transform="rotate(60 32 32)" />
              <ellipse cx="32" cy="32" rx="24" ry="9.5" transform="rotate(120 32 32)" />
            </g>
          </svg>
        );

      case 'vite':
        return (
          <svg viewBox="0 0 64 64" className="h-20 w-20" aria-label="Vite logo">
            <path
              fill="#D8C3A5"
              fillOpacity="0.28"
              stroke="#D8C3A5"
              strokeWidth="2"
              d="M54 12L33.5 54a2 2 0 0 1-3.6 0L10 12a2 2 0 0 1 2.2-2.8l19.8 3.6 19.8-3.6A2 2 0 0 1 54 12z"
            />
            <path
              fill="#C6A66B"
              d="M38 10L25 32h9l-4 20 17-24h-9l4-18z"
            />
          </svg>
        );

      case 'git':
        return (
          <svg viewBox="0 0 64 64" className="h-20 w-20" aria-label="Git logo">
            <rect
              x="12"
              y="12"
              width="40"
              height="40"
              rx="8"
              transform="rotate(45 32 32)"
              fill="#C6A66B"
            />
            <path
              stroke="#241F21"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
              d="M25 19l14 14M32 26v16"
            />
            <circle cx="32" cy="26" r="3.6" fill="#241F21" />
            <circle cx="39" cy="33" r="3.6" fill="#241F21" />
            <circle cx="32" cy="42" r="3.6" fill="#241F21" />
          </svg>
        );

      case 'github':
        return (
          <svg viewBox="0 0 24 24" className="h-20 w-20" fill="#F5EBDD" aria-label="GitHub logo">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.25 3.34.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.06.78 2.13v3.16c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
          </svg>
        );

      case 'vscode':
        return (
          <svg viewBox="0 0 64 64" className="h-20 w-20" aria-label="VS Code logo">
            <path
              fill="#C6A66B"
              d="M46 8L18 34l-8-6-4 3 9 7-9 7 4 3 8-6 28 26 10-4V12L46 8zm0 14v20L30 32l16-10z"
            />
          </svg>
        );

      case 'linux':
        return <Terminal className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;

      case 'kali':
        return <ShieldAlert className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;

      case 'networking':
        return <Network className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;

      case 'sec-fundamentals':
        return <ShieldCheck className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;

      case 'crypto-fundamentals':
        return <KeyRound className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;

      case 'ollama':
        return <Cpu className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;

      case 'qwen':
        return <Sparkles className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;

      default:
        return <Layers className="h-16 w-16 text-[#C6A66B]" strokeWidth={1.6} />;
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#241F21] p-6">
      {/* Subtle architectural radial lighting & grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(198,166,107,0.18), transparent 65%)',
        }}
        aria-hidden="true"
      />
      <div
        className="relative z-10 flex h-32 w-32 items-center justify-center rounded-3xl border border-[#D8C3A5]/20 bg-[#1B1719]/90 shadow-2xl"
        style={{
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 18px 40px rgba(0,0,0,0.35)',
        }}
      >
        {renderMark()}
      </div>
      <span className="relative z-10 mt-5 type-micro tracking-[0.26em] text-[#D8C3A5]">
        {skillName}
      </span>
    </div>
  );
};
