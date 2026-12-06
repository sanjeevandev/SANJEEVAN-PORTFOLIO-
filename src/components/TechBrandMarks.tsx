import React from 'react';

interface TechBrandMarkProps {
  skillId: string;
  skillName: string;
}

export const TechBrandMark: React.FC<TechBrandMarkProps> = ({ skillId, skillName }) => {
  const renderSculpture = () => {
    switch (skillId) {
      case 'python':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="Python 3D emblem">
            <defs>
              <linearGradient id="pyGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5EFE5" />
                <stop offset="45%" stopColor="#EFA15F" />
                <stop offset="100%" stopColor="#A66B36" />
              </linearGradient>
              <linearGradient id="pyChamp" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#E8DCCE" />
                <stop offset="100%" stopColor="#9E8F7E" />
              </linearGradient>
            </defs>
            <path
              fill="url(#pyGold)"
              d="M59.5 14C37 14 38.5 23.8 38.5 23.8v10.2h21.5v3.1H29.8S15 35.4 15 58.2s12.6 22 12.6 22h7.6V69.6s-.4-12.6 12.4-12.6h21.4s12 .2 12-11.6V26S83 14 59.5 14zm-11.8 7a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6z"
            />
            <path
              fill="url(#pyChamp)"
              d="M60.5 106C83 106 81.5 96.2 81.5 96.2V86H60v-3.1h30.2S105 84.6 105 61.8s-12.6-22-12.6-22h-7.6v10.6s.4 12.6-12.4 12.6H51s-12-.2-12 11.6V94s-2 12 21.5 12zm11.8-7a3.8 3.8 0 1 1 0-7.6 3.8 3.8 0 0 1 0 7.6z"
            />
          </svg>
        );

      case 'c-lang':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="C sculptural letterform">
            <defs>
              <linearGradient id="cHex" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E8DCCE" />
                <stop offset="50%" stopColor="#9B8E80" />
                <stop offset="100%" stopColor="#2A2726" />
              </linearGradient>
            </defs>
            <polygon points="60,12 102,36 102,84 60,108 18,84 18,36" fill="url(#cHex)" stroke="#F5EFE5" strokeOpacity="0.45" strokeWidth="1.5" />
            <polygon points="60,22 93,41 93,79 60,98 27,79 27,41" fill="#191919" />
            <path
              d="M75 45a20 20 0 1 0 0 30"
              fill="none"
              stroke="#EFA15F"
              strokeWidth="11"
              strokeLinecap="round"
            />
          </svg>
        );

      case 'javascript':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="JavaScript golden monogram">
            <defs>
              <linearGradient id="jsSlab" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5EFE5" />
                <stop offset="40%" stopColor="#EFA15F" />
                <stop offset="100%" stopColor="#B87338" />
              </linearGradient>
            </defs>
            <rect x="18" y="18" width="84" height="84" rx="18" fill="url(#jsSlab)" />
            <rect x="21" y="21" width="78" height="78" rx="15" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.2" />
            <text
              x="88"
              y="88"
              textAnchor="end"
              fill="#191919"
              fontSize="42"
              fontWeight="800"
              fontFamily="Manrope, sans-serif"
            >
              JS
            </text>
          </svg>
        );

      case 'html':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="HTML5 dimensional shield">
            <defs>
              <linearGradient id="htmlShield" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EFA15F" />
                <stop offset="100%" stopColor="#9C6130" />
              </linearGradient>
            </defs>
            <path fill="url(#htmlShield)" d="M22 14h76l-7 78-31 12-31-12-7-78z" />
            <path fill="#191919" fillOpacity="0.22" d="M60 96l25-9.5 5.8-64.5H60v74z" />
            <path
              fill="#F5EFE5"
              d="M38 34h44l-1.2 11H49l1 11.5h29l-2.3 25.5-16.7 5.6-16.7-5.6-1-12.5h10.5l.6 6.2 6.6 2.1 6.6-2.1.8-8.7H40.2L38 34z"
            />
          </svg>
        );

      case 'css':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="CSS3 dimensional shield">
            <defs>
              <linearGradient id="cssShield" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5EFE5" />
                <stop offset="55%" stopColor="#E8DCCE" />
                <stop offset="100%" stopColor="#8E8173" />
              </linearGradient>
            </defs>
            <path fill="url(#cssShield)" d="M22 14h76l-7 78-31 12-31-12-7-78z" />
            <path fill="#191919" fillOpacity="0.16" d="M60 96l25-9.5 5.8-64.5H60v74z" />
            <path
              fill="#191919"
              d="M38 34h44l-1.2 11H49l1 11.5h29l-2.3 25.5-16.7 5.6-16.7-5.6-1-12.5h10.5l.6 6.2 6.6 2.1 6.6-2.1.8-8.7H40.2L38 34z"
            />
          </svg>
        );

      case 'react':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="React floating chrome atom">
            <defs>
              <radialGradient id="reactCore" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#EFA15F" />
                <stop offset="100%" stopColor="#8E5629" />
              </radialGradient>
            </defs>
            <circle cx="60" cy="60" r="10" fill="url(#reactCore)" />
            <g fill="none" stroke="#E8DCCE" strokeWidth="3.2">
              <ellipse cx="60" cy="60" rx="46" ry="18" />
              <ellipse cx="60" cy="60" rx="46" ry="18" transform="rotate(60 60 60)" />
              <ellipse cx="60" cy="60" rx="46" ry="18" transform="rotate(120 60 60)" />
            </g>
          </svg>
        );

      case 'vite':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="Vite lightning prism">
            <defs>
              <linearGradient id="vitePrism" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5EFE5" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#E8DCCE" stopOpacity="0.14" />
              </linearGradient>
              <linearGradient id="viteBolt" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="45%" stopColor="#EFA15F" />
                <stop offset="100%" stopColor="#9C6130" />
              </linearGradient>
            </defs>
            <path
              fill="url(#vitePrism)"
              stroke="#E8DCCE"
              strokeOpacity="0.55"
              strokeWidth="2"
              d="M102 22L63 102a3.5 3.5 0 0 1-6.2 0L18 22a3.5 3.5 0 0 1 3.8-4.9L60 24l38.2-6.9A3.5 3.5 0 0 1 102 22z"
            />
            <path fill="url(#viteBolt)" d="M72 18L47 60h17l-7 38 32-45H72l0-35z" />
          </svg>
        );

      case 'linux':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="Linux Tux sculpture">
            {/* Matte Soft-Black Tux body */}
            <ellipse cx="60" cy="68" rx="28" ry="34" fill="#2A2827" stroke="#E8DCCE" strokeOpacity="0.35" strokeWidth="1.5" />
            <circle cx="60" cy="34" r="18" fill="#2A2827" stroke="#E8DCCE" strokeOpacity="0.35" strokeWidth="1.5" />
            {/* Warm Ivory chest */}
            <ellipse cx="60" cy="70" rx="18" ry="25" fill="#F5EFE5" />
            {/* Eyes */}
            <circle cx="53" cy="30" r="3.2" fill="#F5EFE5" />
            <circle cx="67" cy="30" r="3.2" fill="#F5EFE5" />
            <circle cx="53.5" cy="30" r="1.4" fill="#191919" />
            <circle cx="67.5" cy="30" r="1.4" fill="#191919" />
            {/* Pale Orange sculpted beak & feet */}
            <polygon points="53,36 67,36 60,44" fill="#EFA15F" />
            <ellipse cx="44" cy="99" rx="10" ry="4.5" fill="#EFA15F" />
            <ellipse cx="76" cy="99" rx="10" ry="4.5" fill="#EFA15F" />
          </svg>
        );

      case 'kali':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="Kali dragon-inspired crest">
            <defs>
              <linearGradient id="kaliGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5EFE5" />
                <stop offset="50%" stopColor="#EFA15F" />
                <stop offset="100%" stopColor="#8E5629" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="44" fill="none" stroke="#E8DCCE" strokeOpacity="0.25" strokeWidth="1.5" />
            <path
              d="M28 76C34 46 56 26 86 24c-10 10-14 20-12 30 8-4 15-3 20 2-12 6-18 14-20 24-12-8-22-8-34 2 4-8 6-14 2-18-6 4-10 8-14 12z"
              fill="url(#kaliGrad)"
            />
          </svg>
        );

      case 'networking':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="Interconnected metallic network nodes">
            <g stroke="#E8DCCE" strokeOpacity="0.55" strokeWidth="2.2">
              <line x1="60" y1="24" x2="26" y2="54" />
              <line x1="60" y1="24" x2="94" y2="54" />
              <line x1="26" y1="54" x2="40" y2="94" />
              <line x1="94" y1="54" x2="80" y2="94" />
              <line x1="40" y1="94" x2="80" y2="94" />
              <line x1="26" y1="54" x2="94" y2="54" strokeDasharray="3 4" />
            </g>
            {[
              [60, 24, '#EFA15F', 9],
              [26, 54, '#F5EFE5', 7],
              [94, 54, '#F5EFE5', 7],
              [40, 94, '#E8DCCE', 7],
              [80, 94, '#EFA15F', 8],
            ].map(([cx, cy, fill, r], i) => (
              <circle key={i} cx={Number(cx)} cy={Number(cy)} r={Number(r)} fill={String(fill)} />
            ))}
          </svg>
        );

      case 'sec-fundamentals':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="Sculptural security shield">
            <defs>
              <linearGradient id="shieldFace" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#35312F" />
                <stop offset="100%" stopColor="#191919" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="46" fill="none" stroke="#EFA15F" strokeOpacity="0.35" strokeWidth="1.5" />
            <path
              d="M60 18L94 32v26c0 24-14.5 39.5-34 46-19.5-6.5-34-22-34-46V32L60 18z"
              fill="url(#shieldFace)"
              stroke="#EFA15F"
              strokeWidth="2.5"
            />
            <path d="M60 18v86c19.5-6.5 34-22 34-46V32L60 18z" fill="#E8DCCE" fillOpacity="0.08" />
            <path d="M47 60l9 9 18-18" fill="none" stroke="#EFA15F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'crypto-fundamentals':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="3D encrypted cube">
            <polygon points="60,18 98,38 60,58 22,38" fill="#F5EFE5" />
            <polygon points="22,38 60,58 60,100 22,80" fill="#EFA15F" />
            <polygon points="98,38 60,58 60,100 98,80" fill="#322E2C" stroke="#E8DCCE" strokeOpacity="0.3" />
            <circle cx="60" cy="38" r="6" fill="#191919" />
          </svg>
        );

      case 'git':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="Git sculptural mark">
            <rect x="24" y="24" width="72" height="72" rx="14" transform="rotate(45 60 60)" fill="#EFA15F" />
            <path stroke="#191919" strokeWidth="5.5" strokeLinecap="round" fill="none" d="M46 36l26 26M60 50v28" />
            <circle cx="60" cy="50" r="6.5" fill="#191919" />
            <circle cx="72" cy="62" r="6.5" fill="#191919" />
            <circle cx="60" cy="78" r="6.5" fill="#191919" />
          </svg>
        );

      case 'github':
        return (
          <svg viewBox="0 0 24 24" className="h-28 w-28 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" fill="#F5EFE5" aria-label="GitHub Octocat">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.25 3.34.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.06.78 2.13v3.16c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
          </svg>
        );

      case 'vscode':
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label="VS Code ribbon sculpture">
            <path
              fill="#EFA15F"
              d="M86 16L34 64l-14-11-8 6 17 13-17 13 8 6 14-11 52 48 18-8V24l-18-8zm0 26v36L56 60l30-18z"
            />
          </svg>
        );

      default:
        // Ollama, Qwen, Local LLM Experimentation — Sculptural Neural Lattice
        return (
          <svg viewBox="0 0 120 120" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-label={`${skillName} neural sculpture`}>
            <polygon points="60,16 98,38 98,82 60,104 22,82 22,38" fill="none" stroke="#E8DCCE" strokeOpacity="0.4" strokeWidth="2" />
            <polygon points="60,32 84,46 84,74 60,88 36,74 36,46" fill="none" stroke="#EFA15F" strokeWidth="2.2" />
            <circle cx="60" cy="60" r="11" fill="#EFA15F" />
            <circle cx="60" cy="16" r="4.5" fill="#F5EFE5" />
            <circle cx="98" cy="82" r="4.5" fill="#F5EFE5" />
            <circle cx="22" cy="82" r="4.5" fill="#F5EFE5" />
          </svg>
        );
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#191919] px-6 pb-8">
      {/* Studio Spotlight Gradient */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(239,161,95,0.16), rgba(232,220,206,0.05) 45%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Sculpted Exhibition Plinth & Floor Shadow (No boxy card-inside-card) */}
      <div className="relative z-10 flex flex-col items-center justify-center transition-transform duration-700 ease-out group-hover:-translate-y-1.5">
        {renderSculpture()}
        <div
          className="mt-5 h-3 w-28 rounded-full blur-md opacity-70"
          style={{ backgroundColor: '#000000' }}
          aria-hidden="true"
        />
        <div
          className="mt-1 h-[1.5px] w-24 rounded-full opacity-55"
          style={{
            background: 'linear-gradient(90deg, transparent, #EFA15F, transparent)',
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
