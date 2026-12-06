import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, ArrowUpRight, Crosshair, LockKeyhole, RotateCcw, ShieldCheck, Sparkles, Terminal, Trophy, X } from 'lucide-react';

type Mission = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  objective: string;
  options: { label: string; correct: boolean; explanation: string }[];
};

const MISSIONS: Mission[] = [
  {
    id: '01', title: 'SIGNAL TRACE', subtitle: 'DETECTION // LEVEL 01',
    description: 'The identity monitor flags repeated authentication failures followed by a successful sign-in from an unfamiliar source.',
    objective: 'Choose the safest first response.',
    options: [
      { label: 'Preserve logs and contain the unfamiliar session', correct: true, explanation: 'Good call. Preserve evidence, validate the user and contain the suspicious session using the approved response process.' },
      { label: 'Delete the authentication events', correct: false, explanation: 'Never destroy useful telemetry. Logs are essential evidence for understanding the incident.' },
      { label: 'Ignore the alert immediately', correct: false, explanation: 'A location change is not proof, but this sequence needs investigation before it can be dismissed.' },
    ],
  },
  {
    id: '02', title: 'FORENSIC VAULT', subtitle: 'INVESTIGATION // LEVEL 02',
    description: 'A workstation opened an unexpected attachment. Endpoint telemetry shows an unknown process and unusual outbound network activity.',
    objective: 'What should the analyst do first?',
    options: [
      { label: 'Isolate the endpoint and preserve evidence', correct: true, explanation: 'Correct. Containment limits potential communication while preserving evidence for incident responders.' },
      { label: 'Reformat the device immediately', correct: false, explanation: 'Wiping the endpoint can destroy forensic evidence. Follow the evidence-preserving response process.' },
      { label: 'Open the attachment again', correct: false, explanation: 'Do not execute suspicious files again on a live workstation. Use an isolated analysis environment.' },
    ],
  },
  {
    id: '03', title: 'THREAT CONTAINMENT', subtitle: 'RESPONSE // LEVEL 03',
    description: 'A workstation reports rapid file changes and a possible ransomware note. The backup environment may still be healthy.',
    objective: 'Choose the safest response priority.',
    options: [
      { label: 'Contain affected systems and protect backups', correct: true, explanation: 'Correct. Isolate affected systems through the response process, protect backups and validate a clean recovery path.' },
      { label: 'Connect every backup drive', correct: false, explanation: 'Do not expose backup media to a potentially compromised endpoint. Protect and validate recovery sources.' },
      { label: 'Assume payment guarantees recovery', correct: false, explanation: 'Payment never guarantees recovery. Escalate and follow the organisation incident-response process.' },
    ],
  },
];

function PulseCore() {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.elapsedTime * 0.18;
    group.current.position.y = 1.65 + Math.sin(clock.elapsedTime * 1.1) * 0.12;
  });
  return (
    <group ref={group}>
      <mesh><icosahedronGeometry args={[0.66, 2]} /><meshStandardMaterial color="#C6A66B" metalness={0.78} roughness={0.2} wireframe /></mesh>
      <mesh><sphereGeometry args={[0.42, 32, 32]} /><meshStandardMaterial color="#F5EBDD" metalness={0.45} roughness={0.18} transparent opacity={0.28} /></mesh>
      {[1.05, 1.32].map((radius) => <mesh key={radius} rotation={[Math.PI / 2.5, 0, 0]}><torusGeometry args={[radius, 0.012, 8, 96]} /><meshStandardMaterial color="#C6A66B" emissive="#8E7140" emissiveIntensity={0.6} metalness={0.8} /></mesh>)}
      <pointLight color="#C6A66B" intensity={2.4} distance={5} />
    </group>
  );
}

function TerminalStation({ position, label, number, locked, onClick }: {
  position: [number, number, number]; label: string; number: string; locked?: boolean; onClick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 1.4 + Number(number)) * 0.035;
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.48, 0]} castShadow onClick={onClick} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}>
        <boxGeometry args={[1.65, 1.05, 0.16]} />
        <meshStandardMaterial color={hovered ? '#C6A66B' : '#342D2E'} metalness={0.68} roughness={0.28} emissive="#8A6D3D" emissiveIntensity={hovered ? 0.55 : 0.12} />
      </mesh>
      <mesh position={[0, 0.48, 0.095]}>
        <planeGeometry args={[1.42, 0.78]} />
        <meshBasicMaterial color={locked ? '#544A45' : '#BFA16B'} transparent opacity={hovered ? 0.85 : 0.48} />
      </mesh>
      <mesh position={[0, -0.18, -0.12]}><boxGeometry args={[1.95, 0.12, 0.7]} /><meshStandardMaterial color="#241F21" metalness={0.65} roughness={0.35} /></mesh>
      <mesh position={[0, -0.36, -0.08]}><boxGeometry args={[0.18, 0.35, 0.18]} /><meshStandardMaterial color="#8B7658" metalness={0.7} /></mesh>
      <Html position={[0, 1.18, 0]} center distanceFactor={8} style={{ pointerEvents: 'none', whiteSpace: 'nowrap' }}>
        <div style={{ color: '#F5EBDD', fontSize: '9px', letterSpacing: '0.18em', fontFamily: 'sans-serif', textShadow: '0 2px 8px #000', textAlign: 'center' }}>
          <div style={{ color: '#C6A66B', marginBottom: 4 }}>{number} / {locked ? 'LOCKED' : 'AVAILABLE'}</div>{label}
        </div>
      </Html>
    </group>
  );
}

function OperationsRoom({ onMission, completed }: { onMission: (id: string) => void; completed: string[] }) {
  return (
    <>
      <color attach="background" args={['#171416']} />
      <fog attach="fog" args={['#171416', 11, 25]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 9, 4]} intensity={1.5} color="#F5EBDD" castShadow />
      <pointLight position={[0, 4, 0]} intensity={2.2} color="#C6A66B" distance={12} />
      <Stars radius={35} depth={20} count={500} factor={2} saturation={0} fade speed={0.3} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <planeGeometry args={[18, 16]} /><meshStandardMaterial color="#2B2527" metalness={0.48} roughness={0.42} />
      </mesh>
      <gridHelper args={[18, 36, '#8B7658', '#51443A']} position={[0, -0.045, 0]} />
      <mesh position={[0, 2.4, -5.8]}><boxGeometry args={[17, 5, 0.35]} /><meshStandardMaterial color="#241F21" metalness={0.4} roughness={0.5} /></mesh>
      {[-8.3, 8.3].map((x) => <mesh key={x} position={[x, 2.5, 0]}><boxGeometry args={[0.35, 5, 12]} /><meshStandardMaterial color="#30292A" metalness={0.5} /></mesh>)}
      {[-4, 0, 4].map((x) => <group key={x} position={[x, 0, -5.58]}><mesh position={[0, 2.4, 0]}><boxGeometry args={[4.8, 2.25, 0.08]} /><meshBasicMaterial color="#9A8158" transparent opacity={0.08} /></mesh><mesh position={[0, 2.4, 0.06]}><planeGeometry args={[4.5, 1.95]} /><meshBasicMaterial color="#C6A66B" transparent opacity={0.08} /></mesh></group>)}
      <PulseCore />
      <TerminalStation position={[-4.2, 0.05, 1.7]} label="SIGNAL TRACE" number="01" onClick={() => onMission('01')} />
      <TerminalStation position={[0, 0.05, 2.7]} label="FORENSIC VAULT" number="02" onClick={() => onMission('02')} />
      <TerminalStation position={[4.2, 0.05, 1.7]} label="THREAT RESPONSE" number="03" onClick={() => onMission('03')} />
      <group position={[0, 0, -3.5]}>{[-2, 0, 2].map((x) => <mesh key={x} position={[x, 0.15, 0]}><boxGeometry args={[1.6, 0.3, 1]} /><meshStandardMaterial color="#51443A" metalness={0.55} roughness={0.38} /></mesh>)}</group>
      <OrbitControls makeDefault target={[0, 1.1, 0]} minDistance={6} maxDistance={15} maxPolarAngle={Math.PI / 2.05} minPolarAngle={0.45} enablePan={false} />
    </>
  );
}

export function CyberVerse() {
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [xp, setXp] = useState(0);
  const [showBrief, setShowBrief] = useState(true);
  const mission = useMemo(() => activeMission, [activeMission]);

  const enterMission = (id: string) => {
    const found = MISSIONS.find((item) => item.id === id);
    if (!found) return;
    setActiveMission(found);
    setChoice(null);
  };
  const closeMission = () => { setActiveMission(null); setChoice(null); };
  const answer = (index: number) => {
    if (choice !== null || !mission) return;
    setChoice(index);
    if (mission.options[index].correct && !completed.includes(mission.id)) {
      setXp((value) => value + 100);
      setCompleted((value) => [...value, mission.id]);
    }
  };

  return (
    <section id="cyber-lab" className="relative overflow-hidden border-y py-20 sm:py-28" style={{ background: 'var(--bg-deep)', borderColor: 'var(--hairline)' }}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div><p className="type-kicker mb-3 flex items-center gap-2" style={{ color: 'var(--color-gold)' }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--color-gold)' }} /> IMMERSIVE INTERACTIVE EXPERIENCE</p><h2 className="type-editorial">Sanjeevan <span className="italic">Cyberverse</span></h2></div>
          <p className="max-w-md text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>Enter a miniature security operations world. Explore the room, select a mission terminal and solve fictional defensive security incidents.</p>
        </div>

        <div className="overflow-hidden rounded-[26px] border" style={{ borderColor: 'var(--hairline)', background: '#171416', boxShadow: 'var(--shadow-editorial)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6" style={{ borderColor: 'rgba(198,166,107,0.22)', background: '#241F21', color: '#F5EBDD' }}>
            <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: 'rgba(198,166,107,0.15)', color: '#C6A66B' }}><ShieldCheck size={18}/></div><div><p className="text-[9px] tracking-[0.2em]" style={{ color: '#C6A66B' }}>SANJEEVAN V // CYBERVERSE</p><p className="text-xs font-semibold tracking-wider">OPERATIONS HUB</p></div></div>
            <div className="flex items-center gap-4 text-[10px] tracking-[0.14em]" style={{ color: '#D8C3A5' }}><span className="flex items-center gap-1.5"><Sparkles size={13}/> {xp} XP</span><span className="flex items-center gap-1.5"><Trophy size={13}/> {completed.length}/3 CLEARED</span></div>
          </div>

          <div className="relative h-[440px] sm:h-[560px] lg:h-[640px]">
            <Canvas camera={{ position: [8, 7, 10], fov: 42 }} dpr={[1, 1.5]} shadows gl={{ antialias: true, alpha: false }} onCreated={({ gl }) => { gl.setClearColor('#171416'); }}>
              <Suspense fallback={null}><OperationsRoom onMission={enterMission} completed={completed}/></Suspense>
            </Canvas>
            <div className="pointer-events-none absolute left-4 top-4 rounded-xl border px-3 py-2 text-[9px] tracking-[0.16em] sm:left-6 sm:top-6" style={{ borderColor: 'rgba(198,166,107,0.35)', background: 'rgba(23,20,22,0.78)', color: '#F5EBDD' }}><span className="mr-2 inline-block h-1.5 w-1.5 rounded-full" style={{ background: '#C6A66B' }}/> WORLD ONLINE <span className="ml-2" style={{ color: '#C6A66B' }}>●</span></div>
            <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl border px-3 py-2 text-[9px] tracking-[0.12em] sm:bottom-6 sm:left-6" style={{ borderColor: 'rgba(198,166,107,0.28)', background: 'rgba(23,20,22,0.78)', color: '#D8C3A5' }}>DRAG TO LOOK AROUND · CLICK A TERMINAL TO INTERACT</div>
            {showBrief && <div className="absolute right-4 top-4 max-w-[190px] rounded-xl border p-3 sm:right-6 sm:top-6" style={{ borderColor: 'rgba(198,166,107,0.35)', background: 'rgba(23,20,22,0.88)', color: '#F5EBDD' }}><button type="button" onClick={() => setShowBrief(false)} className="absolute right-2 top-2" aria-label="Dismiss instructions"><X size={13}/></button><p className="mb-2 text-[9px] tracking-[0.18em]" style={{ color: '#C6A66B' }}>FIELD GUIDE</p><p className="text-[10px] leading-relaxed" style={{ color: '#D8C3A5' }}>Explore the 3D room by dragging. Select one of the three glowing mission terminals to begin an analyst challenge.</p></div>}
            {mission && <div className="absolute inset-0 flex items-end justify-center bg-black/55 p-3 backdrop-blur-[3px] sm:items-center sm:p-6">
              <div className="w-full max-w-xl rounded-2xl border p-5 sm:p-7" style={{ borderColor: 'rgba(198,166,107,0.45)', background: '#241F21', color: '#F5EBDD', boxShadow: '0 20px 80px rgba(0,0,0,0.5)' }}>
                <div className="mb-4 flex items-center justify-between"><span className="text-[9px] tracking-[0.2em]" style={{ color: '#C6A66B' }}>{mission.subtitle}</span><button type="button" onClick={closeMission} aria-label="Close mission"><X size={17}/></button></div>
                <h3 className="font-serif-editorial text-3xl sm:text-4xl">{mission.title}</h3>
                <p className="mt-3 text-xs leading-relaxed" style={{ color: '#D8C3A5' }}>{mission.description}</p>
                <div className="mt-5 rounded-xl border p-3 text-xs" style={{ borderColor: 'rgba(198,166,107,0.25)', background: 'rgba(0,0,0,0.16)' }}><p className="mb-1 text-[9px] tracking-[0.16em]" style={{ color: '#C6A66B' }}>ANALYST OBJECTIVE</p>{mission.objective}</div>
                <div className="mt-4 grid gap-2">{mission.options.map((option, index) => <button key={option.label} type="button" disabled={choice !== null} onClick={() => answer(index)} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-left text-xs transition-colors disabled:cursor-default" style={{ borderColor: choice === index ? (option.correct ? '#C6A66B' : '#8B5A55') : 'rgba(216,195,165,0.2)', background: choice === index ? 'rgba(198,166,107,0.13)' : 'rgba(255,255,255,0.025)' }}><span>{option.label}</span><ArrowUpRight size={14} className="shrink-0" /></button>)}</div>
                {choice !== null && <div className="mt-4 rounded-xl border p-3 text-xs leading-relaxed" style={{ borderColor: 'rgba(198,166,107,0.4)', color: '#F5EBDD' }}><p className="mb-1 text-[9px] tracking-[0.16em]" style={{ color: '#C6A66B' }}>{mission.options[choice].correct ? 'MISSION CLEARED · +100 XP' : 'REVIEW THE EVIDENCE'}</p>{mission.options[choice].explanation}<div className="mt-3 flex justify-end"><button type="button" onClick={closeMission} className="rounded-full px-4 py-2 text-[9px] font-semibold tracking-[0.15em]" style={{ background: '#C6A66B', color: '#241F21' }}>RETURN TO HUB</button></div></div>}
              </div>
            </div>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-[9px] tracking-[0.13em] sm:px-6" style={{ borderColor: 'rgba(198,166,107,0.22)', background: '#241F21', color: '#D8C3A5' }}><span className="flex items-center gap-2"><Crosshair size={12}/> TRAINING SIMULATION · FICTIONAL EVENTS ONLY</span><span className="flex items-center gap-2"><LockKeyhole size={12}/> NO LIVE SYSTEMS ACCESSED</span></div>
        </div>
        <p className="mt-4 text-center text-[10px]" style={{ color: 'var(--text-muted)' }}>Desktop recommended for the full 3D experience. On mobile, drag to rotate and tap a mission terminal.</p>
      </div>
    </section>
  );
}
