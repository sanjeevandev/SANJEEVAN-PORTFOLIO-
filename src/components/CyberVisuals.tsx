import React from 'react';

interface OperationVisualProps {
  variant: 'attacktrace' | 'aegis' | 'hepna' | 'spot' | 'chat' | 'ailab';
  className?: string;
}

export const OperationVisual: React.FC<OperationVisualProps> = ({ variant, className = '' }) => {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#241F21] ${className}`}
      aria-hidden="true"
    >
      {/* Champagne Gold & Soft Beige atmospheric glow */}
      <div
        className="absolute inset-0 opacity-65"
        style={{
          background:
            variant === 'attacktrace'
              ? 'radial-gradient(circle at 75% 25%, rgba(198,166,107,0.26), transparent 55%), radial-gradient(circle at 20% 80%, rgba(216,195,165,0.14), transparent 55%)'
              : variant === 'aegis'
              ? 'radial-gradient(circle at 30% 30%, rgba(198,166,107,0.24), transparent 55%), radial-gradient(circle at 80% 75%, rgba(245,235,221,0.10), transparent 50%)'
              : 'radial-gradient(circle at 60% 35%, rgba(216,195,165,0.20), transparent 55%), radial-gradient(circle at 25% 75%, rgba(255,255,255,0.06), transparent 50%)',
        }}
      />

      <svg
        viewBox="0 0 800 560"
        className="w-full h-full object-cover opacity-85"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id={`grid-${variant}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(216, 195, 165, 0.08)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="800" height="560" fill={`url(#grid-${variant})`} />

        {variant === 'attacktrace' && (
          <g fill="none" strokeWidth="1.3">
            <circle cx="400" cy="260" r="165" stroke="#C6A66B" strokeOpacity="0.38" strokeDasharray="4 6" />
            <circle cx="400" cy="260" r="105" stroke="#D8C3A5" strokeOpacity="0.52" />
            <path d="M220 330 L320 220 L400 260 L510 155 L600 215" stroke="#F5EBDD" strokeOpacity="0.72" />
            {[
              [220, 330, '#C6A66B'],
              [320, 220, '#D8C3A5'],
              [400, 260, '#C6A66B'],
              [510, 155, '#F5EBDD'],
              [600, 215, '#FFFFFF'],
            ].map(([cx, cy, color], idx) => (
              <g key={idx}>
                <circle cx={Number(cx)} cy={Number(cy)} r="6" fill={String(color)} />
                <circle cx={Number(cx)} cy={Number(cy)} r="14" stroke={String(color)} strokeOpacity="0.4" />
              </g>
            ))}
          </g>
        )}

        {variant === 'aegis' && (
          <g fill="none" strokeWidth="1.2">
            {[0, 1, 2, 3, 4].map((ring) => (
              <rect
                key={ring}
                x={160 + ring * 34}
                y={90 + ring * 26}
                width={480 - ring * 68}
                height={340 - ring * 52}
                rx="14"
                stroke={ring === 3 ? '#C6A66B' : '#D8C3A5'}
                strokeOpacity={0.16 + ring * 0.14}
              />
            ))}
            <circle cx="400" cy="260" r="12" fill="#C6A66B" />
            <circle cx="400" cy="260" r="24" stroke="#F5EBDD" strokeOpacity="0.5" />
          </g>
        )}

        {variant === 'hepna' && (
          <g fill="none" strokeWidth="1.2">
            <rect x="150" y="130" width="140" height="240" rx="12" stroke="#C6A66B" strokeOpacity="0.65" />
            <rect x="330" y="100" width="140" height="270" rx="12" stroke="#F5EBDD" strokeOpacity="0.45" />
            <rect x="510" y="150" width="140" height="220" rx="12" stroke="#D8C3A5" strokeOpacity="0.55" />
            <line x1="290" y1="240" x2="330" y2="240" stroke="#C6A66B" />
            <line x1="470" y1="240" x2="510" y2="240" stroke="#F5EBDD" strokeOpacity="0.6" />
          </g>
        )}

        {variant === 'spot' && (
          <g fill="none" strokeWidth="1.2">
            <circle cx="400" cy="240" r="140" stroke="#C6A66B" strokeOpacity="0.42" />
            <circle cx="400" cy="240" r="85" stroke="#D8C3A5" strokeOpacity="0.55" strokeDasharray="6 6" />
            <circle cx="400" cy="240" r="32" stroke="#F5EBDD" strokeOpacity="0.8" />
            <circle cx="400" cy="240" r="6" fill="#C6A66B" />
          </g>
        )}

        {variant === 'chat' && (
          <g fill="none" strokeWidth="1.2">
            <rect x="190" y="140" width="220" height="80" rx="16" stroke="#C6A66B" strokeOpacity="0.7" />
            <rect x="390" y="250" width="220" height="80" rx="16" stroke="#D8C3A5" strokeOpacity="0.6" />
            <path d="M410 180 L470 180 L470 250" stroke="#F5EBDD" strokeOpacity="0.4" strokeDasharray="4 4" />
          </g>
        )}

        {variant === 'ailab' && (
          <g fill="none" strokeWidth="1.2">
            <polygon points="400,110 530,185 530,335 400,410 270,335 270,185" stroke="#C6A66B" strokeOpacity="0.65" />
            <polygon points="400,155 490,208 490,312 400,365 310,312 310,208" stroke="#D8C3A5" strokeOpacity="0.45" />
            <circle cx="400" cy="260" r="26" stroke="#F5EBDD" strokeOpacity="0.7" />
            <circle cx="400" cy="260" r="7" fill="#C6A66B" />
          </g>
        )}
      </svg>
    </div>
  );
};

interface ArsenalVisualProps {
  variant: 'programming' | 'web' | 'cyber' | 'tools' | 'ai';
}

export const ArsenalVisual: React.FC<ArsenalVisualProps> = ({ variant }) => {
  return (
    <div className="relative w-full h-full bg-[#241F21] overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(198,166,107,0.22), transparent 65%)',
        }}
      />
      <svg viewBox="0 0 360 480" className="w-full h-full opacity-85">
        <defs>
          <pattern id={`dots-${variant}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="rgba(216,195,165,0.16)" />
          </pattern>
        </defs>
        <rect width="360" height="480" fill={`url(#dots-${variant})`} />

        {variant === 'programming' && (
          <g stroke="#C6A66B" fill="none" strokeWidth="1.3">
            <rect x="75" y="100" width="210" height="220" rx="16" strokeOpacity="0.45" />
            <line x1="105" y1="150" x2="255" y2="150" stroke="#F5EBDD" strokeOpacity="0.7" />
            <line x1="105" y1="190" x2="215" y2="190" stroke="#C6A66B" />
            <line x1="105" y1="230" x2="240" y2="230" stroke="#D8C3A5" strokeOpacity="0.5" />
            <line x1="105" y1="270" x2="180" y2="270" stroke="#C6A66B" />
          </g>
        )}

        {variant === 'web' && (
          <g fill="none" strokeWidth="1.3">
            <rect x="65" y="110" width="230" height="190" rx="14" stroke="#D8C3A5" strokeOpacity="0.45" />
            <rect x="90" y="145" width="180" height="40" rx="8" stroke="#C6A66B" />
            <rect x="90" y="200" width="85" height="75" rx="8" stroke="#F5EBDD" strokeOpacity="0.55" />
            <rect x="185" y="200" width="85" height="75" rx="8" stroke="#C6A66B" strokeOpacity="0.7" />
          </g>
        )}

        {variant === 'cyber' && (
          <g fill="none" strokeWidth="1.3">
            <circle cx="180" cy="200" r="100" stroke="#D8C3A5" strokeOpacity="0.45" />
            <circle cx="180" cy="200" r="65" stroke="#C6A66B" strokeOpacity="0.75" />
            <circle cx="180" cy="200" r="28" stroke="#F5EBDD" strokeOpacity="0.85" />
            <line x1="180" y1="200" x2="250" y2="130" stroke="#C6A66B" strokeWidth="1.6" />
          </g>
        )}

        {variant === 'tools' && (
          <g fill="none" strokeWidth="1.3">
            <circle cx="120" cy="145" r="18" stroke="#C6A66B" />
            <circle cx="240" cy="145" r="18" stroke="#F5EBDD" strokeOpacity="0.6" />
            <circle cx="180" cy="260" r="22" stroke="#D8C3A5" />
            <line x1="134" y1="158" x2="168" y2="242" stroke="#F5EBDD" strokeOpacity="0.5" />
            <line x1="226" y1="158" x2="192" y2="242" stroke="#C6A66B" />
          </g>
        )}

        {variant === 'ai' && (
          <g fill="none" strokeWidth="1.3">
            <polygon points="180,95 265,145 265,245 180,295 95,245 95,145" stroke="#C6A66B" strokeOpacity="0.7" />
            <polygon points="180,130 235,162 235,228 180,260 125,228 125,162" stroke="#D8C3A5" strokeOpacity="0.45" />
            <circle cx="180" cy="195" r="14" fill="#C6A66B" fillOpacity="0.35" stroke="#F5EBDD" />
          </g>
        )}
      </svg>
    </div>
  );
};
