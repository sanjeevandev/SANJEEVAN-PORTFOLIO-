import React from 'react';
import { TechBrandMark } from './TechBrandMarks';

interface OperationVisualProps {
  variant: 'attacktrace' | 'aegis' | 'hepna' | 'spot' | 'chat' | 'ailab';
  alt?: string;
  className?: string;
}

const PROJECT_IMAGE_MAP: Record<
  OperationVisualProps['variant'],
  { src: string; defaultAlt: string }
> = {
  attacktrace: {
    src: '/images/projects/attacktrace.jpg',
    defaultAlt:
      'AttackTrace — 3D editorial illustration of forensic threat timeline nodes on obsidian glass',
  },
  aegis: {
    src: '/images/projects/aegis.jpg',
    defaultAlt:
      'AEGIS — 3D editorial illustration of an encrypted digital vault core with cryptographic rings',
  },
  hepna: {
    src: '/images/projects/hepna-mart.jpg',
    defaultAlt:
      'HEPNA MART — 3D editorial illustration of curated architectural construction materials',
  },
  spot: {
    src: '/images/projects/spot.jpg',
    defaultAlt:
      'S.P.O.T. — 3D editorial illustration of modular interlocking prototype blocks',
  },
  chat: {
    src: '/images/projects/team-chat.jpg',
    defaultAlt:
      'Privacy-Focused Team Chat — 3D editorial illustration of shielded glass dialogue capsules',
  },
  ailab: {
    src: '/images/projects/local-ai-lab.jpg',
    defaultAlt:
      'Local AI Lab — 3D editorial illustration of an offline AI compute monolith and neural nodes',
  },
};

export const OperationVisual: React.FC<OperationVisualProps> = ({
  variant,
  alt,
  className = '',
}) => {
  const asset = PROJECT_IMAGE_MAP[variant];
  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#241F21] ${className}`}>
      <img
        src={asset.src}
        alt={alt ?? asset.defaultAlt}
        loading="lazy"
        className="h-full w-full object-cover object-center"
      />
    </div>
  );
};

interface ArsenalVisualProps {
  skillId: string;
  skillName: string;
}

export const ArsenalVisual: React.FC<ArsenalVisualProps> = ({ skillId, skillName }) => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#241F21]">
      <TechBrandMark skillId={skillId} skillName={skillName} />
    </div>
  );
};
