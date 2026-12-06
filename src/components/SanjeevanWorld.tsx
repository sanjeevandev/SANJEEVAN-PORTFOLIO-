import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Compass,
  ExternalLink,
  LogOut,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  WORLD_LANDMARKS,
  WORLD_ZONES,
  type WorldLandmark,
} from '../data/sanjeevanWorldData';
import { usePortfolio } from '../context/PortfolioContext';

interface SanjeevanWorldProps {
  onExit: () => void;
}

interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const WORLD_COLLIDERS: AABB[] = [
  // Welcome Plaza central monument
  { minX: -1.4, maxX: 1.4, minZ: -1.4, maxZ: 1.4 },
  // Personal Space pavilion back wall
  { minX: -3.2, maxX: 3.2, minZ: -26.8, maxZ: -25.4 },
  // Creative Studio structure
  { minX: -23.5, maxX: -16.5, minZ: -15.5, maxZ: -13.8 },
  // Learning Library colonnade
  { minX: -23.5, maxX: -16.5, minZ: 15.8, maxZ: 17.5 },
  // Project District pavilions
  { minX: 15.8, maxX: 18.2, minZ: -16.2, maxZ: -14.2 },
  { minX: 21.8, maxX: 24.2, minZ: -16.2, maxZ: -14.2 },
  { minX: 18.8, maxX: 21.2, minZ: -10.2, maxZ: -8.2 },
  // Innovation Garden pergola
  { minX: 18.5, maxX: 21.5, minZ: 15.5, maxZ: 17.2 },
];

function isBlocked(x: number, z: number, radius = 0.45): boolean {
  for (const b of WORLD_COLLIDERS) {
    if (
      x + radius > b.minX &&
      x - radius < b.maxX &&
      z + radius > b.minZ &&
      z - radius < b.maxZ
    ) {
      return true;
    }
  }
  return false;
}

function getZoneAt(x: number, z: number) {
  let closest = WORLD_ZONES[0];
  let bestDist = Infinity;
  for (const zItem of WORLD_ZONES) {
    const d = Math.hypot(x - zItem.center[0], z - zItem.center[1]);
    if (d < zItem.radius && d < bestDist) {
      bestDist = d;
      closest = zItem;
    }
  }
  return closest;
}

export const SanjeevanWorld: React.FC<SanjeevanWorldProps> = ({ onExit }) => {
  const { profile, photo, projects, credentials, skills, timeline } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [currentZone, setCurrentZone] = useState(WORLD_ZONES[0]);
  const [nearbyLandmark, setNearbyLandmark] = useState<WorldLandmark | null>(null);
  const [activeLandmark, setActiveLandmark] = useState<WorldLandmark | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<Record<string, boolean>>({
    'lm-welcome': true,
  });
  const [playerMapPos, setPlayerMapPos] = useState({ x: 0, z: 5 });

  // Frame-loop refs
  const keysRef = useRef<Record<string, boolean>>({});
  const joystickRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const jumpQueuedRef = useRef(false);
  const camYawRef = useRef(0);
  const camPitchRef = useRef(0.32);
  const pausedRef = useRef(false);
  const activeLandmarkRef = useRef<WorldLandmark | null>(null);
  const nearbyLandmarkRef = useRef<WorldLandmark | null>(null);
  const currentZoneIdRef = useRef('plaza');
  const respawnFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    activeLandmarkRef.current = activeLandmark;
  }, [activeLandmark]);

  const openLandmark = useCallback((lm: WorldLandmark) => {
    setActiveLandmark(lm);
    setDiscoveredIds((prev) => ({ ...prev, [lm.id]: true }));
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, []);

  // Build Three.js Open-World Environment
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglUnavailable(true);
        return;
      }
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Warm Daylight / Sunset Atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E8DCCE');
    scene.fog = new THREE.FogExp2('#E8DCCE', 0.011);

    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / container.clientHeight,
      0.1,
      140
    );

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Stylized Palette Materials
    const meadowMat = trackMat(new THREE.MeshStandardMaterial({ color: '#839776', roughness: 0.92 }));
    const stonePathMat = trackMat(new THREE.MeshStandardMaterial({ color: '#F5EFE5', roughness: 0.72 }));
    const champagneMat = trackMat(new THREE.MeshStandardMaterial({ color: '#E8DCCE', roughness: 0.45, metalness: 0.2 }));
    const paleOrangeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#EFA15F', roughness: 0.35, metalness: 0.25 }));
    const softBlackMat = trackMat(new THREE.MeshStandardMaterial({ color: '#191919', roughness: 0.55, metalness: 0.25 }));
    const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6E5544', roughness: 0.9 }));
    const foliageLightMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6E8562', roughness: 0.85 }));
    const foliageDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#586E4E', roughness: 0.88 }));
    const lakeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#88A7B0',
        roughness: 0.12,
        metalness: 0.1,
        transparent: true,
        opacity: 0.86,
      })
    );
    const glassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#F5EFE5',
        transparent: true,
        opacity: 0.35,
        roughness: 0.08,
        transmission: 0.5,
      })
    );

    // 1. TERRAIN & ISLAND MEADOW
    const ground = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(84, 1, 84)), meadowMat);
    ground.position.set(0, -0.5, 0);
    ground.receiveShadow = true;
    scene.add(ground);

    // Stone Pathways connecting Welcome Plaza to all 5 districts
    const addPath = (w: number, d: number, x: number, z: number, rotY = 0) => {
      const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.08, d)), stonePathMat);
      p.position.set(x, 0.04, z);
      p.rotation.y = rotY;
      p.receiveShadow = true;
      scene.add(p);
    };
    addPath(3.6, 26, 0, -13); // Plaza -> Personal Space
    addPath(24, 3.2, -10, -6, 0.52); // Plaza -> Creative Studio
    addPath(24, 3.2, 10, -6, -0.52); // Plaza -> Project District
    addPath(26, 3.2, -10, 7, -0.58); // Plaza -> Learning Library
    addPath(26, 3.2, 10, 7, 0.58); // Plaza -> Innovation Garden

    // 2. WELCOME PLAZA (0, 0)
    const plazaFloor = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(8.5, 8.8, 0.14, 48)),
      stonePathMat
    );
    plazaFloor.position.set(0, 0.07, 0);
    plazaFloor.receiveShadow = true;
    scene.add(plazaFloor);

    const obeliskBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.1, 1.35, 0.7, 24)),
      champagneMat
    );
    obeliskBase.position.set(0, 0.4, 0);
    obeliskBase.castShadow = true;
    scene.add(obeliskBase);

    const obeliskPillar = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.85, 0)),
      paleOrangeMat
    );
    obeliskPillar.position.set(0, 1.85, 0);
    obeliskPillar.castShadow = true;
    scene.add(obeliskPillar);

    // 3. PERSONAL SPACE (0, -24) — Actual Profile Photo Pavilion
    const personalFloor = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(6.5, 6.8, 0.25, 36)),
      stonePathMat
    );
    personalFloor.position.set(0, 0.12, -24);
    personalFloor.receiveShadow = true;
    scene.add(personalFloor);

    const photoWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 3.6, 0.45)),
      champagneMat
    );
    photoWall.position.set(0, 1.9, -26.1);
    photoWall.castShadow = true;
    photoWall.receiveShadow = true;
    scene.add(photoWall);

    const loader = new THREE.TextureLoader();
    const portraitTex = loader.load(photo.src);
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    textures.push(portraitTex);
    const portraitMat = trackMat(
      new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.4 })
    );
    const portraitFrame = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.3, 2.3)), portraitMat);
    portraitFrame.position.set(0, 2.05, -25.85);
    scene.add(portraitFrame);

    // 4. CREATIVE STUDIO (-20, -12)
    const studioDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 0.24, 9)), champagneMat);
    studioDeck.position.set(-20, 0.12, -12);
    studioDeck.receiveShadow = true;
    scene.add(studioDeck);

    const studioRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.4, 0.28, 8.4)), softBlackMat);
    studioRoof.position.set(-20, 4.1, -12);
    studioRoof.castShadow = true;
    scene.add(studioRoof);

    const studioWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.4, 3.8, 0.4)), stonePathMat);
    studioWall.position.set(-20, 2.0, -14.8);
    studioWall.castShadow = true;
    scene.add(studioWall);

    const studioGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 3.7, 6.2)), glassMat);
    studioGlass.position.set(-15.5, 2.0, -12);
    scene.add(studioGlass);

    // 5. PROJECT DISTRICT (20, -12) — Real Project Visual Boards
    const projDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14, 0.22, 12)), stonePathMat);
    projDeck.position.set(20, 0.11, -12);
    projDeck.receiveShadow = true;
    scene.add(projDeck);

    const projectBoards: [number, number, string][] = [
      [17, -15.2, '/images/projects/attacktrace.jpg'],
      [23, -15.2, '/images/projects/hepna-mart.jpg'],
      [20, -9.2, '/images/projects/aegis.jpg'],
    ];
    for (const [px, pz, imgPath] of projectBoards) {
      const stand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 2.6, 0.45)), softBlackMat);
      stand.position.set(px, 1.35, pz);
      stand.castShadow = true;
      scene.add(stand);

      const tex = loader.load(imgPath);
      tex.colorSpace = THREE.SRGBColorSpace;
      textures.push(tex);
      const boardMat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }));
      const screen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.1, 1.32)), boardMat);
      screen.position.set(px, 1.65, pz + 0.25);
      scene.add(screen);
    }

    // 6. LEARNING LIBRARY (-20, 14) — Colonnade Architecture
    const libFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 0.26, 9)), stonePathMat);
    libFloor.position.set(-20, 0.13, 14);
    libFloor.receiveShadow = true;
    scene.add(libFloor);

    const libBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 3.8, 0.5)), champagneMat);
    libBack.position.set(-20, 2.0, 16.6);
    libBack.castShadow = true;
    scene.add(libBack);

    const libRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.6, 0.35, 8.6)), softBlackMat);
    libRoof.position.set(-20, 4.15, 14);
    libRoof.castShadow = true;
    scene.add(libRoof);

    for (const cx of [-24.2, -21.4, -18.6, -15.8]) {
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 3.8, 16)),
        stonePathMat
      );
      col.position.set(cx, 2.0, 10.4);
      col.castShadow = true;
      scene.add(col);
    }

    // 7. SERENE LAKE + ARCHED BRIDGE + INNOVATION GARDEN (20, 14)
    const lake = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(7.2, 48)), lakeMat);
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(11, 0.03, 14);
    scene.add(lake);

    // Bridge spanning the lake edge
    const bridgeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.5, 0.24, 2.6)), champagneMat);
    bridgeDeck.position.set(11, 0.35, 11.2);
    bridgeDeck.castShadow = true;
    bridgeDeck.receiveShadow = true;
    scene.add(bridgeDeck);

    // Innovation Garden Pergola
    const gardenFloor = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(6.2, 6.5, 0.2, 36)),
      champagneMat
    );
    gardenFloor.position.set(20, 0.1, 14);
    gardenFloor.receiveShadow = true;
    scene.add(gardenFloor);

    const pergola = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 2.9, 0.4)), softBlackMat);
    pergola.position.set(20, 1.55, 16.2);
    pergola.castShadow = true;
    scene.add(pergola);

    // Stylized Trees around the Meadow
    const treeCoords: [number, number, number][] = [
      [-12, -22, 1.1],
      [12, -22, 1.0],
      [-28, -4, 1.2],
      [-28, 6, 0.95],
      [29, -4, 1.15],
      [28, 22, 1.2],
      [-12, 25, 1.05],
      [4, 22, 0.9],
      [24, 6, 1.0],
      [-6, -14, 0.85],
      [7, -14, 0.9],
    ];
    for (const [tx, tz, sc] of treeCoords) {
      const trunk = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18 * sc, 0.25 * sc, 1.8 * sc, 10)),
        trunkMat
      );
      trunk.position.set(tx, 0.9 * sc, tz);
      trunk.castShadow = true;
      scene.add(trunk);

      const crown = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(1.35 * sc, 2.8 * sc, 12)),
        sc > 1 ? foliageLightMat : foliageDarkMat
      );
      crown.position.set(tx, 2.7 * sc, tz);
      crown.castShadow = true;
      scene.add(crown);
    }

    // Interactive Landmark Glowing Rings
    const landmarkRings: THREE.Mesh[] = [];
    for (const lm of WORLD_LANDMARKS) {
      const ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.55, 0.04, 12, 36)),
        paleOrangeMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lm.position[0], 0.22, lm.position[2]);
      scene.add(ring);
      landmarkRings.push(ring);
    }

    // 8. STYLIZED 3D PLAYER CHARACTER (Third-Person Controller)
    const playerGroup = new THREE.Group();
    playerGroup.position.set(0, 0, 5.5);

    const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.72, 0.3)), softBlackMat);
    torso.position.y = 1.06;
    torso.castShadow = true;
    playerGroup.add(torso);

    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 18, 18)), champagneMat);
    head.position.y = 1.62;
    head.castShadow = true;
    playerGroup.add(head);

    const leftArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.62, 0.16)), paleOrangeMat);
    leftArm.position.set(-0.37, 1.04, 0);
    leftArm.castShadow = true;
    playerGroup.add(leftArm);

    const rightArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.62, 0.16)), paleOrangeMat);
    rightArm.position.set(0.37, 1.04, 0);
    rightArm.castShadow = true;
    playerGroup.add(rightArm);

    const leftLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.68, 0.2)), softBlackMat);
    leftLeg.position.set(-0.15, 0.36, 0);
    leftLeg.castShadow = true;
    playerGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.68, 0.2)), softBlackMat);
    rightLeg.position.set(0.15, 0.36, 0);
    rightLeg.castShadow = true;
    playerGroup.add(rightLeg);

    scene.add(playerGroup);

    // Warm Natural Sun + Hemisphere Lighting
    const hemi = new THREE.HemisphereLight('#F5EFE5', '#6E8562', 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFE7C7', 1.45);
    sun.position.set(24, 34, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 95;
    sun.shadow.camera.left = -36;
    sun.shadow.camera.right = 36;
    sun.shadow.camera.top = 36;
    sun.shadow.camera.bottom = -36;
    scene.add(sun);

    // Respawn Helper
    let velY = 0;
    let grounded = true;
    const respawnPlayer = () => {
      playerGroup.position.set(0, 0.5, 5.5);
      velY = 0;
      grounded = true;
      setPlayerMapPos({ x: 0, z: 5.5 });
    };
    respawnFnRef.current = respawnPlayer;

    // Input & Camera Orbit Listeners
    const onCanvasClick = () => {
      if (!activeLandmarkRef.current && !pausedRef.current && renderer.domElement.requestPointerLock) {
        renderer.domElement.requestPointerLock();
      }
    };
    const onPointerLockChange = () => {
      setPointerLocked(document.pointerLockElement === renderer.domElement);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== renderer.domElement) return;
      camYawRef.current -= e.movementX * 0.0028;
      camPitchRef.current = Math.max(
        0.1,
        Math.min(0.85, camPitchRef.current + e.movementY * 0.0022)
      );
    };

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
      camYawRef.current -= dx * 0.0045;
      camPitchRef.current = Math.max(0.12, Math.min(0.85, camPitchRef.current + dy * 0.003));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;

      if (e.code === 'Space' && grounded && !activeLandmarkRef.current && !pausedRef.current) {
        e.preventDefault();
        jumpQueuedRef.current = true;
      } else if (k === 'e' && nearbyLandmarkRef.current && !activeLandmarkRef.current && !pausedRef.current) {
        openLandmark(nearbyLandmarkRef.current);
      } else if (e.key === 'Escape') {
        if (activeLandmarkRef.current) {
          setActiveLandmark(null);
        } else {
          setPaused((prev) => !prev);
          if (document.pointerLockElement) document.exitPointerLock();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    renderer.domElement.addEventListener('click', onCanvasClick);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);

    // Main Animation & Physics Loop
    let rafId = 0;
    let prevTime = performance.now();
    let walkPhase = 0;
    let mapTick = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const isFrozen = Boolean(activeLandmarkRef.current || pausedRef.current);

      if (!isFrozen) {
        const keys = keysRef.current;
        const moveForward =
          (keys['w'] || keys['arrowup'] ? 1 : 0) -
          (keys['s'] || keys['arrowdown'] ? 1 : 0) +
          joystickRef.current.z;
        const moveRight =
          (keys['d'] || keys['arrowright'] ? 1 : 0) -
          (keys['a'] || keys['arrowleft'] ? 1 : 0) +
          joystickRef.current.x;

        const isRunning = Boolean(keys['shift']);
        const speed = (isRunning ? 9.0 : 5.2) * dt;

        if (Math.abs(moveForward) > 0.05 || Math.abs(moveRight) > 0.05) {
          const sinY = Math.sin(camYawRef.current);
          const cosY = Math.cos(camYawRef.current);
          const dx = (-sinY * moveForward + cosY * moveRight);
          const dz = (-cosY * moveForward - sinY * moveRight);
          const len = Math.hypot(dx, dz) || 1;
          const nx = (dx / len) * speed;
          const nz = (dz / len) * speed;

          const nextX = playerGroup.position.x + nx;
          if (!isBlocked(nextX, playerGroup.position.z)) {
            playerGroup.position.x = nextX;
          }
          const nextZ = playerGroup.position.z + nz;
          if (!isBlocked(playerGroup.position.x, nextZ)) {
            playerGroup.position.z = nextZ;
          }

          // Smoothly face direction of travel
          const targetYaw = Math.atan2(dx, dz);
          let diff = targetYaw - playerGroup.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          playerGroup.rotation.y += diff * Math.min(1, dt * 10);

          // Walk/Run Limb Swing
          walkPhase += dt * (isRunning ? 14 : 9);
          const swing = Math.sin(walkPhase) * 0.55;
          leftLeg.rotation.x = swing;
          rightLeg.rotation.x = -swing;
          leftArm.rotation.x = -swing * 0.8;
          rightArm.rotation.x = swing * 0.8;
        } else {
          leftLeg.rotation.x *= 0.85;
          rightLeg.rotation.x *= 0.85;
          leftArm.rotation.x *= 0.85;
          rightArm.rotation.x *= 0.85;
        }

        // Jump & Gravity
        if (jumpQueuedRef.current && grounded) {
          velY = 7.0;
          grounded = false;
          jumpQueuedRef.current = false;
        }
        velY -= 18.5 * dt;
        playerGroup.position.y += velY * dt;
        if (playerGroup.position.y <= 0) {
          playerGroup.position.y = 0;
          velY = 0;
          grounded = true;
        }

        // Respawn if player falls outside world bounds
        if (
          Math.abs(playerGroup.position.x) > 39 ||
          Math.abs(playerGroup.position.z) > 39 ||
          playerGroup.position.y < -4
        ) {
          respawnPlayer();
        }
      }

      // Gentle ambient obelisk rotation (disabled under reduced-motion)
      if (!prefersReducedMotion) {
        obeliskPillar.rotation.y += dt * 0.45;
      }

      // Smooth 3rd-person orbit camera follow
      const camDist = 6.0;
      const targetCamX =
        playerGroup.position.x + Math.sin(camYawRef.current) * Math.cos(camPitchRef.current) * camDist;
      const targetCamY =
        playerGroup.position.y + 1.5 + Math.sin(camPitchRef.current) * camDist;
      const targetCamZ =
        playerGroup.position.z + Math.cos(camYawRef.current) * Math.cos(camPitchRef.current) * camDist;

      camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.14);
      camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.35, playerGroup.position.z);

      // Update zone & minimap throttled
      const zone = getZoneAt(playerGroup.position.x, playerGroup.position.z);
      if (zone.id !== currentZoneIdRef.current) {
        currentZoneIdRef.current = zone.id;
        setCurrentZone(zone);
      }

      mapTick++;
      if (mapTick % 10 === 0) {
        setPlayerMapPos({ x: playerGroup.position.x, z: playerGroup.position.z });
      }

      // Nearest interactive landmark within 3.8m
      let closestLm: WorldLandmark | null = null;
      let minDist = 3.8;
      for (const lm of WORLD_LANDMARKS) {
        const d = Math.hypot(
          playerGroup.position.x - lm.position[0],
          playerGroup.position.z - lm.position[2]
        );
        if (d < minDist) {
          minDist = d;
          closestLm = lm;
        }
      }
      if (closestLm?.id !== nearbyLandmarkRef.current?.id) {
        nearbyLandmarkRef.current = closestLm;
        setNearbyLandmark(closestLm);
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
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [openLandmark, photo.src]);

  const activeProject = activeLandmark?.projectId
    ? projects.find((p) => p.id === activeLandmark.projectId)
    : null;

  const discoveredCount = Object.keys(discoveredIds).length;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#E8DCCE] text-[#191919]"
      style={{ fontFamily: "'Manrope', sans-serif" }}
    >
      {/* 3D World Canvas or Lightweight Interactive World Map Fallback */}
      {webglUnavailable ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-[#F5EFE5]">
          <div className="max-w-2xl rounded-3xl border border-[#191919]/15 bg-white p-8 shadow-xl">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#EFA15F]">
              SANJEEVAN WORLD // INTERACTIVE DIRECTORY
            </span>
            <h2
              className="text-4xl mt-2 mb-3"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Explore World Locations
            </h2>
            <p className="text-sm text-[#191919]/70 mb-6">
              WebGL is unavailable on this device. Select any location below to explore Sanjeevan’s
              world directly.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {WORLD_LANDMARKS.map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => openLandmark(lm)}
                  className="rounded-2xl border border-[#191919]/15 bg-[#F5EFE5] p-4 hover:border-[#EFA15F] cursor-pointer"
                >
                  <div className="text-[10px] uppercase tracking-widest text-[#EFA15F]">
                    {lm.subtitle}
                  </div>
                  <div className="text-sm font-semibold mt-1">{lm.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      )}

      {/* MINIMAL TOP HUD */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-start justify-between gap-4 p-4 sm:p-6">
        {/* Location Indicator */}
        <div className="pointer-events-auto flex items-center gap-3.5 rounded-2xl border border-[#191919]/12 bg-[#F5EFE5]/90 px-4 py-2.5 backdrop-blur-md shadow-lg">
          <Compass className="h-4 w-4 text-[#EFA15F]" />
          <div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#191919]/60">
              {currentZone.subtitle} · {discoveredCount}/{WORLD_LANDMARKS.length} DISCOVERED
            </div>
            <div
              className="text-xl leading-tight text-[#191919]"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              {currentZone.name}
            </div>
          </div>
        </div>

        {/* Mini World Map + Pause / Exit */}
        <div className="pointer-events-auto flex items-start gap-3">
          {/* Compact World Mini-Map */}
          <div className="hidden sm:block relative h-24 w-24 rounded-2xl border border-[#191919]/15 bg-[#F5EFE5]/90 p-2 backdrop-blur-md shadow-lg">
            {WORLD_ZONES.map((z) => (
              <div
                key={z.id}
                title={z.name}
                className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#191919]/45"
                style={{
                  left: `${50 + (z.center[0] / 60) * 80}%`,
                  top: `${50 + (z.center[1] / 60) * 80}%`,
                }}
              />
            ))}
            <div
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EFA15F] ring-2 ring-[#191919]"
              style={{
                left: `${50 + (playerMapPos.x / 60) * 80}%`,
                top: `${50 + (playerMapPos.z / 60) * 80}%`,
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setPaused(true)}
            aria-label="Pause menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#191919]/15 bg-[#F5EFE5]/90 text-[#191919] backdrop-blur-md shadow-lg hover:border-[#EFA15F] cursor-pointer"
          >
            <Pause className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 rounded-xl bg-[#191919] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5EFE5] shadow-lg hover:bg-[#EFA15F] hover:text-[#191919] transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Portfolio</span>
          </button>
        </div>
      </div>

      {/* INTERACTION PROMPT */}
      {nearbyLandmark && !activeLandmark && !paused && !webglUnavailable && (
        <div className="pointer-events-auto fixed bottom-20 md:bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 rounded-full border border-[#191919]/15 bg-[#F5EFE5]/95 px-5 py-2.5 backdrop-blur-md shadow-xl">
          <span className="rounded-full bg-[#EFA15F] px-2.5 py-0.5 text-[10px] font-bold text-[#191919]">
            E
          </span>
          <span className="text-xs font-semibold text-[#191919]">{nearbyLandmark.title}</span>
          <button
            type="button"
            onClick={() => openLandmark(nearbyLandmark)}
            className="rounded-full bg-[#191919] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F5EFE5] cursor-pointer"
          >
            Explore
          </button>
        </div>
      )}

      {/* DESKTOP CONTROLS BAR */}
      <div className="pointer-events-none fixed bottom-4 left-4 z-20 hidden md:flex items-center gap-4 rounded-xl border border-[#191919]/12 bg-[#F5EFE5]/85 px-4 py-2 text-[11px] text-[#191919]/80 backdrop-blur-md">
        <span><strong className="text-[#191919]">WASD</strong> Move</span>
        <span><strong className="text-[#191919]">Shift</strong> Run</span>
        <span><strong className="text-[#191919]">Space</strong> Jump</span>
        <span>
          <strong className="text-[#191919]">Mouse</strong>{' '}
          {pointerLocked ? 'Orbit (ESC Pause)' : 'Click world to orbit'}
        </span>
        <span><strong className="text-[#191919]">E</strong> Interact</span>
      </div>

      {/* MOBILE VIRTUAL JOYSTICK + JUMP + INTERACT */}
      {!activeLandmark && !paused && !webglUnavailable && (
        <div className="fixed bottom-4 inset-x-4 z-20 flex md:hidden items-end justify-between pointer-events-none">
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-2xl border border-[#191919]/15 bg-[#F5EFE5]/85 p-2 backdrop-blur-md">
            <div />
            <button
              type="button"
              onTouchStart={() => (joystickRef.current.z = 1)}
              onTouchEnd={() => (joystickRef.current.z = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#191919] text-[#F5EFE5]"
              aria-label="Move forward"
            >
              ↑
            </button>
            <div />
            <button
              type="button"
              onTouchStart={() => (joystickRef.current.x = -1)}
              onTouchEnd={() => (joystickRef.current.x = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#191919] text-[#F5EFE5]"
              aria-label="Move left"
            >
              ←
            </button>
            <button
              type="button"
              onTouchStart={() => (joystickRef.current.z = -1)}
              onTouchEnd={() => (joystickRef.current.z = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#191919] text-[#F5EFE5]"
              aria-label="Move backward"
            >
              ↓
            </button>
            <button
              type="button"
              onTouchStart={() => (joystickRef.current.x = 1)}
              onTouchEnd={() => (joystickRef.current.x = 0)}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#191919] text-[#F5EFE5]"
              aria-label="Move right"
            >
              →
            </button>
          </div>

          <div className="pointer-events-auto flex flex-col gap-2">
            {nearbyLandmark && (
              <button
                type="button"
                onClick={() => openLandmark(nearbyLandmark)}
                className="rounded-full bg-[#EFA15F] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#191919] shadow-lg"
              >
                Explore
              </button>
            )}
            <button
              type="button"
              onTouchStart={() => (jumpQueuedRef.current = true)}
              className="rounded-full bg-[#191919] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F5EFE5] shadow-lg"
            >
              Jump
            </button>
          </div>
        </div>
      )}

      {/* PAUSE MENU */}
      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#191919]/60 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#191919]/15 bg-[#F5EFE5] p-8 text-[#191919] shadow-2xl">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#EFA15F]">
              SANJEEVAN WORLD // PAUSED
            </span>
            <h2
              className="text-4xl mt-1 mb-5"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              World Map &amp; Menu
            </h2>

            <div className="space-y-2 mb-6">
              {WORLD_ZONES.map((z) => (
                <div
                  key={z.id}
                  className="flex items-center justify-between rounded-xl border border-[#191919]/10 bg-white/75 px-4 py-2.5 text-xs"
                >
                  <span className="font-semibold flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#EFA15F]" />
                    {z.name}
                  </span>
                  <span className="opacity-65">{z.subtitle}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#191919] py-3 text-xs font-semibold uppercase tracking-wider text-[#F5EFE5] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                Resume Exploration
              </button>
              <button
                type="button"
                onClick={() => {
                  respawnFnRef.current?.();
                  setPaused(false);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#191919]/20 py-3 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Respawn at Welcome Plaza
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-full border border-[#EFA15F] py-3 text-xs font-semibold uppercase tracking-wider text-[#191919] hover:bg-[#EFA15F] cursor-pointer"
              >
                Return to Portfolio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LANDMARK DISCOVERY MODAL (Real Portfolio Data) */}
      {activeLandmark && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#191919]/60 p-4 backdrop-blur-md"
        >
          <div className="relative w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-3xl border border-[#191919]/15 bg-[#F5EFE5] p-6 sm:p-8 text-[#191919] shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveLandmark(null)}
              aria-label="Close landmark view"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#191919]/15 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#EFA15F]">
              {activeLandmark.subtitle}
            </span>
            <h2
              className="text-3xl sm:text-4xl mt-1 mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              {activeLandmark.title}
            </h2>

            {/* WELCOME PLAZA */}
            {activeLandmark.kind === 'welcome' && (
              <div className="space-y-4 text-sm leading-relaxed text-[#191919]/80">
                <p>
                  Welcome to <strong>Sanjeevan World</strong> — an open-world architectural space
                  representing my personal journey, skills, education, and real software builds.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {WORLD_ZONES.map((z) => (
                    <div key={z.id} className="rounded-xl bg-white p-3.5 border border-[#191919]/10">
                      <div className="font-semibold">{z.name}</div>
                      <div className="opacity-70">{z.subtitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PERSONAL SPACE */}
            {activeLandmark.kind === 'personal' && (
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="h-40 w-40 shrink-0 overflow-hidden rounded-2xl border-2 border-[#EFA15F]">
                  <img
                    src={photo.src}
                    alt={profile.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="space-y-3 text-sm">
                  <p className="font-medium">{profile.positioning}</p>
                  <p className="text-[#191919]/80 leading-relaxed">{profile.intro}</p>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191919] border-b border-[#EFA15F] pb-0.5"
                  >
                    <span>{profile.githubUrl}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* CREATIVE STUDIO */}
            {activeLandmark.kind === 'studio' && (
              <div className="space-y-4">
                <p className="text-sm text-[#191919]/80">
                  Technologies and tools practiced across software engineering, web interfaces,
                  systems, and local AI experimentation:
                </p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full border border-[#191919]/15 bg-white px-3.5 py-1.5 text-xs font-medium"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* PROJECT DISTRICT */}
            {activeProject && (
              <div className="space-y-4">
                <p className="text-sm text-[#191919]/80 leading-relaxed">
                  {activeProject.overview}
                </p>
                <div className="rounded-2xl bg-white p-4 border border-[#191919]/10 text-xs space-y-2">
                  <div>
                    <strong>Status:</strong> {activeProject.status}
                  </div>
                  <div>
                    <strong>Architecture:</strong> {activeProject.architecture}
                  </div>
                  <div>
                    <strong>Stack:</strong> {activeProject.techStack.join(', ')}
                  </div>
                </div>
                <a
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#191919] px-5 py-2.5 text-xs font-semibold text-[#F5EFE5]"
                >
                  <span>View on GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {/* LEARNING LIBRARY */}
            {activeLandmark.kind === 'library' && (
              <div className="space-y-4">
                {credentials.map((c) => (
                  <div key={c.id} className="rounded-2xl bg-white p-4 border border-[#191919]/10">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#EFA15F]">
                      {c.status} · {c.issuer} ({c.period})
                    </div>
                    <div className="font-semibold text-base mt-0.5">{c.name}</div>
                    <p className="text-xs text-[#191919]/75 mt-1">{c.summary}</p>
                  </div>
                ))}
                <div className="text-xs text-[#191919]/70">
                  {timeline.length} documented milestones in the Builder&apos;s Journey.
                </div>
              </div>
            )}

            {/* INNOVATION GARDEN */}
            {activeLandmark.kind === 'garden' && (
              <div className="space-y-3 text-sm text-[#191919]/80 leading-relaxed">
                <p>
                  The Innovation Garden represents ongoing experimentation with{' '}
                  <strong>Ollama</strong>, <strong>Qwen</strong>, and offline local LLM
                  architectures—exploring how practical AI tooling can assist developers privately.
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLandmark(null)}
                className="rounded-full bg-[#191919] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F5EFE5] cursor-pointer"
              >
                Continue Exploring (ESC)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SanjeevanWorld;
