import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  LogOut,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CYBERVERSE_ROOMS,
  INTERACTIVE_NODES,
  type InteractiveNodeData,
  MISSIONS,
  type MissionId,
} from '../data/cyberverseData';
import { usePortfolio } from '../context/PortfolioContext';

interface CyberVerseGameProps {
  onExit: () => void;
}

interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// Facility wall & furniture colliders (player radius = 0.45m)
const COLLIDERS: AABB[] = [
  // Outer facility perimeter
  { minX: -21.5, maxX: 21.5, minZ: -21.5, maxZ: -20.8 }, // North outer
  { minX: -21.5, maxX: 21.5, minZ: 20.8, maxZ: 21.5 }, // South outer
  { minX: -21.5, maxX: -20.8, minZ: -21.5, maxZ: 21.5 }, // West outer
  { minX: 20.8, maxX: 21.5, minZ: -21.5, maxZ: 21.5 }, // East outer

  // Wing side walls (bounding N/S/E/W wings)
  { minX: -7.3, maxX: -6.7, minZ: -21, maxZ: -7 }, // North wing west wall
  { minX: 6.7, maxX: 7.3, minZ: -21, maxZ: -7 }, // North wing east wall
  { minX: -7.3, maxX: -6.7, minZ: 7, maxZ: 21 }, // South wing west wall
  { minX: 6.7, maxX: 7.3, minZ: 7, maxZ: 21 }, // South wing east wall
  { minX: -21, maxX: -7, minZ: -7.3, maxZ: -6.7 }, // West wing north wall
  { minX: -21, maxX: -7, minZ: 6.7, maxZ: 7.3 }, // West wing south wall
  { minX: 7, maxX: 21, minZ: -7.3, maxZ: -6.7 }, // East wing north wall
  { minX: 7, maxX: 21, minZ: 6.7, maxZ: 7.3 }, // East wing south wall

  // Hub partition walls with 3.6m central doorways (-1.8 to +1.8 open)
  { minX: -7, maxX: -1.9, minZ: -7.2, maxZ: -6.8 }, // North partition left
  { minX: 1.9, maxX: 7, minZ: -7.2, maxZ: -6.8 }, // North partition right
  { minX: -7, maxX: -1.9, minZ: 6.8, maxZ: 7.2 }, // South partition left
  { minX: 1.9, maxX: 7, minZ: 6.8, maxZ: 7.2 }, // South partition right
  { minX: -7.2, maxX: -6.8, minZ: -7, maxZ: -1.9 }, // West partition north
  { minX: -7.2, maxX: -6.8, minZ: 1.9, maxZ: 7 }, // West partition south
  { minX: 6.8, maxX: 7.2, minZ: -7, maxZ: -1.9 }, // East partition north
  { minX: 6.8, maxX: 7.2, minZ: 1.9, maxZ: 7 }, // East partition south

  // Central Hub briefing table & Wing consoles
  { minX: -1.3, maxX: 1.3, minZ: -1.3, maxZ: 1.3 }, // Hub table
  { minX: 12.6, maxX: 15.4, minZ: -3.2, maxZ: -1.8 }, // SOC workstation
  { minX: -15.4, maxX: -12.6, minZ: -3.2, maxZ: -1.8 }, // Forensics workstation
  { minX: -1.4, maxX: 1.4, minZ: 13.1, maxZ: 14.9 }, // Command dais
];

function isColliding(x: number, z: number, radius = 0.45): boolean {
  for (const box of COLLIDERS) {
    if (
      x + radius > box.minX &&
      x - radius < box.maxX &&
      z + radius > box.minZ &&
      z - radius < box.maxZ
    ) {
      return true;
    }
  }
  return false;
}

function detectRoom(x: number, z: number): string {
  for (const r of CYBERVERSE_ROOMS) {
    if (x >= r.bounds.minX && x <= r.bounds.maxX && z >= r.bounds.minZ && z <= r.bounds.maxZ) {
      return r.name;
    }
  }
  return 'Operations Hub';
}

export const CyberVerseGame: React.FC<CyberVerseGameProps> = ({ onExit }) => {
  const { projects } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);

  const [webglError, setWebglError] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [currentRoom, setCurrentRoom] = useState('Operations Hub');
  const [nearbyNode, setNearbyNode] = useState<InteractiveNodeData | null>(null);
  const [activeNode, setActiveNode] = useState<InteractiveNodeData | null>(null);

  // Mission & XP State
  const [xp, setXp] = useState(0);
  const [completedMissions, setCompletedMissions] = useState<Record<MissionId, boolean>>({
    'signal-trace': false,
    'forensic-vault': false,
    'threat-containment': false,
  });
  const [collectedEvidence, setCollectedEvidence] = useState<Record<string, boolean>>({});
  const [selectedChoiceFeedback, setSelectedChoiceFeedback] = useState<{
    isCorrect: boolean;
    text: string;
  } | null>(null);

  // Refs for frame loop (zero per-frame React re-renders)
  const keysRef = useRef<Record<string, boolean>>({});
  const touchMoveRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const yawRef = useRef(Math.PI); // Facing North/Hub center at spawn
  const pitchRef = useRef(-0.04);
  const activeNodeRef = useRef<InteractiveNodeData | null>(null);
  const nearbyNodeRef = useRef<InteractiveNodeData | null>(null);
  const currentRoomRef = useRef('Operations Hub');

  useEffect(() => {
    activeNodeRef.current = activeNode;
  }, [activeNode]);

  const openNodeInteraction = useCallback((node: InteractiveNodeData) => {
    setSelectedChoiceFeedback(null);
    setActiveNode(node);
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, []);

  // Build Three.js 3D Cybersecurity Facility
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability
    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglError(true);
        return;
      }
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#191919');
    scene.fog = new THREE.FogExp2('#191919', 0.022);

    const camera = new THREE.PerspectiveCamera(
      68,
      container.clientWidth / container.clientHeight,
      0.1,
      80
    );
    camera.position.set(0, 1.65, 5.2); // Spawn in Operations Hub facing center

    // Track geometries & materials for clean disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Approved CyberVerse Materials
    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#1F1E1E', roughness: 0.38, metalness: 0.35 })
    );
    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#262423', roughness: 0.72, metalness: 0.15 })
    );
    const ceilingMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.85, metalness: 0.1 })
    );
    const champagneMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#E8DCCE', roughness: 0.3, metalness: 0.65 })
    );
    const ivoryMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#F5EFE5', roughness: 0.45, metalness: 0.15 })
    );
    const accentGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#EFA15F',
        emissive: '#EFA15F',
        emissiveIntensity: 0.85,
        roughness: 0.25,
      })
    );
    const glassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#E8DCCE',
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.1,
        transmission: 0.45,
      })
    );

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      castShadow = false,
      receiveShadow = true
    ) => {
      const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      scene.add(mesh);
      return mesh;
    };

    // Floors & Ceilings across the 5-room cross layout
    addBox(42, 0.2, 14, 0, -0.1, 0, floorMat); // West-Hub-East floor
    addBox(14, 0.2, 42, 0, -0.1, 0, floorMat); // North-Hub-South floor
    addBox(42, 0.2, 14, 0, 4.4, 0, ceilingMat, false, false);
    addBox(14, 0.2, 42, 0, 4.4, 0, ceilingMat, false, false);

    // Subtle Champagne architectural floor grid lines
    const grid = new THREE.GridHelper(42, 42, 0xefa15f, 0x2e2b29);
    grid.position.y = 0.01;
    scene.add(grid);

    // Outer Walls
    addBox(14.4, 4.4, 0.3, 0, 2.2, -21, wallMat); // North end
    addBox(14.4, 4.4, 0.3, 0, 2.2, 21, wallMat); // South end
    addBox(0.3, 4.4, 14.4, -21, 2.2, 0, wallMat); // West end
    addBox(0.3, 4.4, 14.4, 21, 2.2, 0, wallMat); // East end

    // Wing Side Walls
    addBox(0.3, 4.4, 14, -7, 2.2, -14, wallMat);
    addBox(0.3, 4.4, 14, 7, 2.2, -14, wallMat);
    addBox(0.3, 4.4, 14, -7, 2.2, 14, wallMat);
    addBox(0.3, 4.4, 14, 7, 2.2, 14, wallMat);
    addBox(14, 4.4, 0.3, -14, 2.2, -7, wallMat);
    addBox(14, 4.4, 0.3, -14, 2.2, 7, wallMat);
    addBox(14, 4.4, 0.3, 14, 2.2, -7, wallMat);
    addBox(14, 4.4, 0.3, 14, 2.2, 7, wallMat);

    // Glass Partitions flanking the 4 Hub Archways (3.6m clear doorways)
    const addPartitionPair = (x1: number, z1: number, x2: number, z2: number, horizontal: boolean) => {
      const w = horizontal ? 5 : 0.14;
      const d = horizontal ? 0.14 : 5;
      addBox(w, 3.4, d, x1, 1.7, z1, glassMat, false, false);
      addBox(w, 3.4, d, x2, 1.7, z2, glassMat, false, false);
      // Champagne header beam
      addBox(horizontal ? 14 : 0.24, 0.35, horizontal ? 0.24 : 14, (x1 + x2) / 2, 3.6, (z1 + z2) / 2, champagneMat);
    };
    addPartitionPair(-4.5, -7, 4.5, -7, true);
    addPartitionPair(-4.5, 7, 4.5, 7, true);
    addPartitionPair(-7, -4.5, -7, 4.5, false);
    addPartitionPair(7, -4.5, 7, 4.5, false);

    // 1. OPERATIONS HUB: Central Circular Briefing Table & Ceiling Ring
    const hubTable = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.15, 0.9, 0.95, 32)),
      champagneMat
    );
    hubTable.position.set(0, 0.48, 0);
    hubTable.castShadow = true;
    hubTable.receiveShadow = true;
    scene.add(hubTable);

    const hubRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.6, 0.05, 16, 64)),
      accentGlowMat
    );
    hubRing.rotation.x = Math.PI / 2;
    hubRing.position.set(0, 4.15, 0);
    scene.add(hubRing);

    // 2. SOC MISSION ROOM (East): Curved Telemetry Desk & 3-Monitor Bank
    addBox(2.8, 0.9, 1.1, 14, 0.45, -2.5, wallMat, true);
    addBox(2.9, 0.06, 1.15, 14, 0.92, -2.5, champagneMat);
    for (const mx of [-0.9, 0, 0.9]) {
      addBox(0.75, 0.5, 0.05, 14 + mx, 1.32, -2.8, accentGlowMat);
    }

    // 3. DIGITAL FORENSICS LAB (West): Forensics Desk & Dual Monitors
    addBox(2.8, 0.9, 1.1, -14, 0.45, -2.5, wallMat, true);
    addBox(2.9, 0.06, 1.15, -14, 0.92, -2.5, ivoryMat);
    addBox(0.95, 0.55, 0.05, -14.55, 1.32, -2.8, accentGlowMat);
    addBox(0.95, 0.55, 0.05, -13.45, 1.32, -2.8, champagneMat);

    // 4. PROJECT ARCHIVE (North): 3 Glass Display Pedestals
    for (const [px, pz] of [
      [-3.2, -14],
      [0, -15.5],
      [3.2, -14],
    ]) {
      addBox(1.1, 1.0, 1.1, px, 0.5, pz, wallMat, true);
      addBox(1.15, 0.06, 1.15, px, 1.02, pz, champagneMat);
      addBox(0.8, 0.85, 0.8, px, 1.48, pz, glassMat, false, false);
    }

    // 5. INTELLIGENCE COMMAND CENTER (South): Elevated Dais & Holo-Core
    addBox(4.2, 0.28, 3.2, 0, 0.14, 14, champagneMat, true);
    addBox(1.6, 0.85, 1.1, 0, 0.7, 14, wallMat, true);
    const holoCore = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.32, 0)),
      accentGlowMat
    );
    holoCore.position.set(0, 1.55, 14);
    scene.add(holoCore);

    // Interactive Node Beacon Markers (Subtle Pale Orange Rings)
    const nodeMarkers: THREE.Mesh[] = [];
    for (const node of INTERACTIVE_NODES) {
      const ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.28, 0.025, 12, 32)),
        accentGlowMat
      );
      ring.position.set(node.position[0], node.position[1] + 0.45, node.position[2]);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);
      nodeMarkers.push(ring);
    }

    // Warm Champagne-Gold Architectural Lighting
    const ambient = new THREE.AmbientLight('#F5EFE5', 0.48);
    scene.add(ambient);

    const roomLightCoords: [number, number, number, string, number][] = [
      [0, 3.9, 0, '#E8DCCE', 2.2], // Hub
      [14, 3.8, 0, '#EFA15F', 2.0], // SOC
      [-14, 3.8, 0, '#F5EFE5', 2.0], // Forensics
      [0, 3.8, -14, '#E8DCCE', 2.0], // Archive
      [0, 3.8, 14, '#EFA15F', 2.2], // Command
    ];
    for (const [lx, ly, lz, col, intensity] of roomLightCoords) {
      const pt = new THREE.PointLight(col, intensity, 18, 1.4);
      pt.position.set(lx, ly, lz);
      scene.add(pt);
    }

    // Pointer Lock & Mouse Look
    const onCanvasClick = () => {
      if (!activeNodeRef.current && renderer.domElement.requestPointerLock) {
        renderer.domElement.requestPointerLock();
      }
    };
    const onPointerLockChange = () => {
      setPointerLocked(document.pointerLockElement === renderer.domElement);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== renderer.domElement) return;
      yawRef.current -= e.movementX * 0.0022;
      pitchRef.current = Math.max(
        -0.65,
        Math.min(0.65, pitchRef.current - e.movementY * 0.0022)
      );
    };

    // Touch drag to look on mobile
    let lastTouchX = 0;
    let lastTouchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      const dx = e.touches[0].clientX - lastTouchX;
      const dy = e.touches[0].clientY - lastTouchY;
      lastTouchX = e.touches[0].clientX;
      lastTouchY = e.touches[0].clientY;
      yawRef.current -= dx * 0.004;
      pitchRef.current = Math.max(-0.6, Math.min(0.6, pitchRef.current - dy * 0.003));
    };

    renderer.domElement.addEventListener('click', onCanvasClick);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: true });

    // Keyboard Listeners
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === 'e' && nearbyNodeRef.current && !activeNodeRef.current) {
        openNodeInteraction(nearbyNodeRef.current);
      } else if (e.key === 'Escape' && activeNodeRef.current) {
        setActiveNode(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Resize Handler
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    let rafId = 0;
    let prevTime = performance.now();
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      // Apply camera orientation
      euler.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      // Movement only when modal is closed
      if (!activeNodeRef.current) {
        const keys = keysRef.current;
        const forwardInput =
          (keys['w'] || keys['arrowup'] ? 1 : 0) -
          (keys['s'] || keys['arrowdown'] ? 1 : 0) +
          touchMoveRef.current.z;
        const strafeInput =
          (keys['d'] || keys['arrowright'] ? 1 : 0) -
          (keys['a'] || keys['arrowleft'] ? 1 : 0) +
          touchMoveRef.current.x;

        if (forwardInput !== 0 || strafeInput !== 0) {
          const speed = 5.4 * dt;
          const sinY = Math.sin(yawRef.current);
          const cosY = Math.cos(yawRef.current);

          const moveX = (-sinY * forwardInput + cosY * strafeInput) * speed;
          const moveZ = (-cosY * forwardInput - sinY * strafeInput) * speed;

          // Separate X/Z collision checks for smooth wall sliding
          const nextX = camera.position.x + moveX;
          if (!isColliding(nextX, camera.position.z)) {
            camera.position.x = nextX;
          }
          const nextZ = camera.position.z + moveZ;
          if (!isColliding(camera.position.x, nextZ)) {
            camera.position.z = nextZ;
          }
        }
      }

      // Subtle beacon pulse (only if reduced-motion is off)
      if (!prefersReducedMotion) {
        const pulse = 1 + Math.sin(now * 0.003) * 0.06;
        for (const m of nodeMarkers) {
          m.scale.set(pulse, pulse, 1);
        }
      }

      // Update Room Name only when changed
      const roomName = detectRoom(camera.position.x, camera.position.z);
      if (roomName !== currentRoomRef.current) {
        currentRoomRef.current = roomName;
        setCurrentRoom(roomName);
      }

      // Nearest Interactive Node within 3.2m
      let closest: InteractiveNodeData | null = null;
      let minDist = 3.2;
      for (const node of INTERACTIVE_NODES) {
        const dx = camera.position.x - node.position[0];
        const dz = camera.position.z - node.position[2];
        const dist = Math.hypot(dx, dz);
        if (dist < minDist) {
          minDist = dist;
          closest = node;
        }
      }
      if (closest?.id !== nearbyNodeRef.current?.id) {
        nearbyNodeRef.current = closest;
        setNearbyNode(closest);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      renderer.domElement.removeEventListener('touchstart', onTouchStart);
      renderer.domElement.removeEventListener('touchmove', onTouchMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [openNodeInteraction]);

  const activeMission = activeNode?.missionId ? MISSIONS[activeNode.missionId] : null;
  const activeProject = activeNode?.projectId
    ? projects.find((p) => p.id === activeNode.projectId)
    : null;

  const completedCount = Object.values(completedMissions).filter(Boolean).length;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#191919] text-[#F5EFE5]"
      style={{ fontFamily: "'Manrope', sans-serif" }}
    >
      {/* 3D WebGL Canvas Mount or Lightweight Fallback */}
      {webglError ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-xl rounded-2xl border border-[#E8DCCE]/25 bg-[#22201F] p-8">
            <h2
              className="text-3xl mb-3 text-[#F5EFE5]"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              CyberVerse Facility — Lightweight Mode
            </h2>
            <p className="text-sm text-[#E8DCCE]/75 mb-6">
              WebGL is unavailable on this device. You can still inspect all facility stations and
              complete the 3 defensive training missions below.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {INTERACTIVE_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => openNodeInteraction(node)}
                  className="rounded-xl border border-[#E8DCCE]/20 bg-[#191919] p-4 hover:border-[#EFA15F] cursor-pointer"
                >
                  <div className="text-[10px] uppercase tracking-widest text-[#EFA15F]">
                    {node.room}
                  </div>
                  <div className="text-sm font-semibold mt-1">{node.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div ref={mountRef} className="h-full w-full cursor-crosshair" />
      )}

      {/* TOP HUD BAR */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-4 rounded-xl border border-[#E8DCCE]/25 bg-[#191919]/85 px-4 py-2.5 backdrop-blur-md">
          <Compass className="h-4 w-4 text-[#EFA15F]" />
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-[#E8DCCE]/70">
              CURRENT SECTOR
            </div>
            <div
              className="text-lg leading-tight text-[#F5EFE5]"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              {currentRoom}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <div className="rounded-xl border border-[#E8DCCE]/25 bg-[#191919]/85 px-4 py-2 backdrop-blur-md text-xs">
            <span className="text-[#E8DCCE]/70 mr-2">MISSIONS</span>
            <strong className="text-[#EFA15F]">{completedCount}/3</strong>
            <span className="mx-2 opacity-30">|</span>
            <span className="text-[#E8DCCE]/70 mr-1.5">XP</span>
            <strong className="text-[#F5EFE5]">{xp}</strong>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 rounded-xl border border-[#EFA15F]/60 bg-[#191919]/90 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5EFE5] hover:bg-[#EFA15F] hover:text-[#191919] transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Exit to Portfolio</span>
          </button>
        </div>
      </div>

      {/* CENTER RETICLE & INTERACT PROMPT */}
      {!activeNode && !webglError && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center">
          <div className="h-2 w-2 rounded-full border border-[#EFA15F] bg-[#F5EFE5]/70" />
          {nearbyNode && (
            <div className="pointer-events-auto mt-6 flex items-center gap-3 rounded-xl border border-[#EFA15F]/60 bg-[#191919]/90 px-4 py-2.5 backdrop-blur-md">
              <span className="rounded bg-[#EFA15F] px-2 py-0.5 text-[10px] font-bold text-[#191919]">
                E
              </span>
              <div className="text-left">
                <div className="text-xs font-semibold text-[#F5EFE5]">{nearbyNode.title}</div>
                <div className="text-[10px] text-[#E8DCCE]/75">{nearbyNode.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => openNodeInteraction(nearbyNode)}
                className="ml-2 rounded-lg border border-[#E8DCCE]/25 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#EFA15F] cursor-pointer"
              >
                Open
              </button>
            </div>
          )}
        </div>
      )}

      {/* CONTROLS GUIDE (Desktop Bottom-Left) */}
      <div className="pointer-events-none fixed bottom-5 left-5 z-20 hidden md:flex items-center gap-4 rounded-xl border border-[#E8DCCE]/20 bg-[#191919]/80 px-4 py-2.5 text-[11px] text-[#E8DCCE]/80 backdrop-blur-md">
        <span>
          <strong className="text-[#EFA15F]">WASD</strong> Move
        </span>
        <span>
          <strong className="text-[#EFA15F]">Mouse</strong>{' '}
          {pointerLocked ? 'Look (ESC to unlock)' : 'Click scene to lock cursor'}
        </span>
        <span>
          <strong className="text-[#EFA15F]">E</strong> Interact
        </span>
      </div>

      {/* MOBILE TOUCH CONTROLS (Move Pad + Interact) */}
      {!activeNode && !webglError && (
        <div className="fixed bottom-5 inset-x-5 z-20 flex md:hidden items-end justify-between pointer-events-none">
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-2xl border border-[#E8DCCE]/20 bg-[#191919]/80 p-2 backdrop-blur-md">
            <div />
            <button
              type="button"
              aria-label="Move forward"
              onTouchStart={() => (touchMoveRef.current.z = 1)}
              onTouchEnd={() => (touchMoveRef.current.z = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2A2827] text-[#F5EFE5]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move left"
              onTouchStart={() => (touchMoveRef.current.x = -1)}
              onTouchEnd={() => (touchMoveRef.current.x = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2A2827] text-[#F5EFE5]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Move backward"
              onTouchStart={() => (touchMoveRef.current.z = -1)}
              onTouchEnd={() => (touchMoveRef.current.z = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2A2827] text-[#F5EFE5]"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Move right"
              onTouchStart={() => (touchMoveRef.current.x = 1)}
              onTouchEnd={() => (touchMoveRef.current.x = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2A2827] text-[#F5EFE5]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {nearbyNode && (
            <button
              type="button"
              onClick={() => openNodeInteraction(nearbyNode)}
              className="pointer-events-auto rounded-full bg-[#EFA15F] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#191919] shadow-lg"
            >
              Interact
            </button>
          )}
        </div>
      )}

      {/* INTERACTION MODAL (Missions, Projects, Facility Briefing) */}
      {activeNode && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#191919]/80 p-4 backdrop-blur-md"
        >
          <div className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#E8DCCE]/25 bg-[#1E1D1C] p-6 sm:p-8 text-[#F5EFE5] shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveNode(null)}
              aria-label="Close interaction"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E8DCCE]/25 hover:border-[#EFA15F] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-[10px] uppercase tracking-[0.22em] text-[#EFA15F] mb-2">
              {activeNode.room} // {activeNode.subtitle}
            </div>
            <h2
              className="text-3xl sm:text-4xl font-normal mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              {activeNode.title}
            </h2>

            {/* 1. INTEL / BRIEFING NODE */}
            {activeNode.intelSummary && (
              <div className="space-y-3 text-sm text-[#E8DCCE]/85 leading-relaxed">
                {activeNode.intelSummary.map((line, i) => (
                  <p key={i}>• {line}</p>
                ))}
              </div>
            )}

            {/* 2. PROJECT ARCHIVE NODE */}
            {activeProject && (
              <div className="space-y-4">
                <p className="text-sm text-[#E8DCCE]/85 leading-relaxed">
                  {activeProject.overview}
                </p>
                <div className="rounded-xl border border-[#E8DCCE]/15 bg-[#191919] p-4 text-xs text-[#E8DCCE]/80 space-y-1.5">
                  <div>
                    <strong className="text-[#EFA15F]">Status:</strong> {activeProject.status}
                  </div>
                  <div>
                    <strong className="text-[#EFA15F]">Architecture:</strong>{' '}
                    {activeProject.architecture}
                  </div>
                  <div>
                    <strong className="text-[#EFA15F]">Stack:</strong>{' '}
                    {activeProject.techStack.join(', ')}
                  </div>
                </div>
              </div>
            )}

            {/* 3. PLAYABLE CYBERSECURITY MISSION */}
            {activeMission && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8DCCE]/15 bg-[#191919] px-4 py-3 text-xs">
                  <span className="flex items-center gap-2 text-[#EFA15F] font-semibold">
                    <ShieldAlert className="h-4 w-4" />
                    {activeMission.code} — {activeMission.xpReward} XP
                  </span>
                  {completedMissions[activeMission.id] && (
                    <span className="inline-flex items-center gap-1 text-[#E8DCCE]">
                      <CheckCircle2 className="h-4 w-4 text-[#EFA15F]" />
                      Completed
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#E8DCCE]/90 leading-relaxed">
                  {activeMission.briefing}
                </p>

                {/* Evidence Collection */}
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#EFA15F] mb-2">
                    Step 1 — Collect Simulated Evidence
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeMission.evidenceItems.map((ev) => {
                      const isCollected = !!collectedEvidence[ev.id];
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() =>
                            setCollectedEvidence((prev) => ({ ...prev, [ev.id]: true }))
                          }
                          className="rounded-xl border p-3.5 text-left transition-colors cursor-pointer"
                          style={{
                            borderColor: isCollected ? '#EFA15F' : 'rgba(232,220,206,0.2)',
                            backgroundColor: isCollected ? 'rgba(239,161,95,0.08)' : '#191919',
                          }}
                        >
                          <div className="flex items-center justify-between text-xs font-semibold mb-1">
                            <span>{ev.title}</span>
                            <span className="text-[10px] text-[#EFA15F]">
                              {isCollected ? 'Logged ✓' : 'Inspect'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#E8DCCE]/75 leading-relaxed">
                            {ev.detail}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Decision Challenge */}
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#EFA15F] mb-2">
                    Step 2 — {activeMission.challengePrompt}
                  </div>
                  <div className="space-y-2.5">
                    {activeMission.choices.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setSelectedChoiceFeedback({
                            isCorrect: ch.isCorrect,
                            text: ch.feedback,
                          });
                          if (ch.isCorrect && !completedMissions[activeMission.id]) {
                            setCompletedMissions((prev) => ({
                              ...prev,
                              [activeMission.id]: true,
                            }));
                            setXp((prev) => prev + activeMission.xpReward);
                          }
                        }}
                        className="w-full rounded-xl border border-[#E8DCCE]/20 bg-[#191919] p-3.5 text-left text-xs leading-relaxed hover:border-[#EFA15F] transition-colors cursor-pointer"
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedChoiceFeedback && (
                  <div
                    className="rounded-xl border p-4 text-xs leading-relaxed flex items-start gap-2.5"
                    style={{
                      borderColor: selectedChoiceFeedback.isCorrect
                        ? '#EFA15F'
                        : 'rgba(232,220,206,0.35)',
                      backgroundColor: selectedChoiceFeedback.isCorrect
                        ? 'rgba(239,161,95,0.12)'
                        : 'rgba(255,255,255,0.04)',
                    }}
                  >
                    <Sparkles className="h-4 w-4 shrink-0 text-[#EFA15F] mt-0.5" />
                    <span>{selectedChoiceFeedback.text}</span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveNode(null)}
                className="rounded-full bg-[#EFA15F] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191919] cursor-pointer"
              >
                Resume Exploration (ESC)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CyberVerseGame;
