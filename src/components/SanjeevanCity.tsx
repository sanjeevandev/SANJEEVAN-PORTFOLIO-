import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Award,
  Compass,
  Gamepad2,
  Map as MapIcon,
  Pause,
  RotateCcw,
  Settings,
  Sliders,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  BOARD_PRESETS,
  CITY_CHALLENGES,
  COLLECTIBLES,
  DEFAULT_KEY_BINDINGS,
  DISTRICTS,
  OUTFIT_PRESETS,
  PORTFOLIO_LANDMARKS,
  SKATE_SPOTS,
} from '../game/cityData';
import {
  createInitialPhysicsState,
  sampleGround,
  stepSkateboardPhysics,
} from '../game/physics';
import { ComboEngine, type TrickSnapshot } from '../game/tricks';
import type {
  BoardPreset,
  DistrictId,
  GameInputState,
  KeyBindings,
  OutfitPreset,
  PortfolioLandmark,
} from '../game/types';
import { buildCityWorld, createSkaterRig } from '../game/worldBuilder';

interface SanjeevanCityProps {
  onExit: () => void;
}

const SAVE_KEY = 'sanjeevan-city-save-v1';

interface SavedProgress {
  xp: number;
  bestScore: number;
  bestCombo: number;
  collectedIds: string[];
  discoveredSpots: string[];
  completedChallenges: string[];
  boardId: string;
  outfitId: string;
  bindings: KeyBindings;
  highQuality: boolean;
}

function loadSave(): SavedProgress {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        xp: Number(parsed.xp) || 0,
        bestScore: Number(parsed.bestScore) || 0,
        bestCombo: Number(parsed.bestCombo) || 0,
        collectedIds: Array.isArray(parsed.collectedIds) ? parsed.collectedIds : [],
        discoveredSpots: Array.isArray(parsed.discoveredSpots) ? parsed.discoveredSpots : [],
        completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges : [],
        boardId: parsed.boardId || BOARD_PRESETS[0].id,
        outfitId: parsed.outfitId || OUTFIT_PRESETS[0].id,
        bindings: { ...DEFAULT_KEY_BINDINGS, ...(parsed.bindings || {}) },
        highQuality: parsed.highQuality !== false,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    xp: 0,
    bestScore: 0,
    bestCombo: 0,
    collectedIds: [],
    discoveredSpots: [],
    completedChallenges: [],
    boardId: BOARD_PRESETS[0].id,
    outfitId: OUTFIT_PRESETS[0].id,
    bindings: DEFAULT_KEY_BINDINGS,
    highQuality: true,
  };
}

function prettyKey(code: string): string {
  return code
    .replace('Key', '')
    .replace('ShiftLeft', 'Shift')
    .replace('ShiftRight', 'R-Shift')
    .replace('Arrow', '');
}

const SanjeevanCity: React.FC<SanjeevanCityProps> = ({ onExit }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const initialSave = useMemo<SavedProgress>(() => loadSave(), []);

  const [webglError, setWebglError] = useState(false);
  const [highQuality, setHighQuality] = useState(initialSave.highQuality);
  const [modal, setModal] = useState<'none' | 'pause' | 'garage' | 'map' | 'controls' | 'challenges'>('none');
  const [activeLandmark, setActiveLandmark] = useState<PortfolioLandmark | null>(null);
  const [nearbyLandmark, setNearbyLandmark] = useState<PortfolioLandmark | null>(null);
  const [rebindingKey, setRebindingKey] = useState<keyof KeyBindings | null>(null);

  // Progression & Live HUD state
  const [xp, setXp] = useState(initialSave.xp);
  const [bestScore, setBestScore] = useState(initialSave.bestScore);
  const [collectedIds, setCollectedIds] = useState<string[]>(initialSave.collectedIds);
  const [discoveredSpots, setDiscoveredSpots] = useState<string[]>(initialSave.discoveredSpots);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(initialSave.completedChallenges);
  const [selectedBoardId, setSelectedBoardId] = useState(initialSave.boardId);
  const [selectedOutfitId, setSelectedOutfitId] = useState(initialSave.outfitId);
  const [bindings, setBindings] = useState<KeyBindings>(initialSave.bindings);

  const [activeChallengeId, setActiveChallengeId] = useState<string>(CITY_CHALLENGES[0].id);
  const [timeTrialState, setTimeTrialState] = useState<{
    active: boolean;
    checkpointIdx: number;
    timeLeft: number;
  }>({ active: false, checkpointIdx: 0, timeLeft: 45 });

  const [hud, setHud] = useState<{
    speedKmh: number;
    districtId: DistrictId;
    districtName: string;
    x: number;
    z: number;
    grinding: boolean;
    grindBalance: number;
    manualing: boolean;
    manualBalance: number;
    tricks: TrickSnapshot;
    toast: string | null;
  }>({
    speedKmh: 0,
    districtId: 'downtown',
    districtName: 'Downtown Plaza',
    x: 0,
    z: 10,
    grinding: false,
    grindBalance: 0,
    manualing: false,
    manualBalance: 0,
    tricks: {
      totalScore: 0,
      bestCombo: initialSave.bestCombo,
      comboPoints: 0,
      multiplier: 0,
      activeTricks: [],
      latestBanner: '',
      statusBanner: null,
      totalGrinds: 0,
      totalTricksLanded: 0,
    },
    toast: null,
  });

  const level = Math.floor(xp / 400) + 1;
  const xpIntoLevel = xp % 400;

  // Refs for game loop access without re-rendering Three.js scene
  const modalRef = useRef(modal);
  modalRef.current = modal;
  const landmarkOpenRef = useRef(activeLandmark);
  landmarkOpenRef.current = activeLandmark;
  const bindingsRef = useRef(bindings);
  bindingsRef.current = bindings;
  const boardRef = useRef<BoardPreset>(
    BOARD_PRESETS.find((b) => b.id === selectedBoardId) || BOARD_PRESETS[0]
  );
  boardRef.current = BOARD_PRESETS.find((b) => b.id === selectedBoardId) || BOARD_PRESETS[0];
  const outfitRef = useRef<OutfitPreset>(
    OUTFIT_PRESETS.find((o) => o.id === selectedOutfitId) || OUTFIT_PRESETS[0]
  );
  outfitRef.current = OUTFIT_PRESETS.find((o) => o.id === selectedOutfitId) || OUTFIT_PRESETS[0];

  const collectedRef = useRef<Set<string>>(new Set(collectedIds));
  const spotsRef = useRef<Set<string>>(new Set(discoveredSpots));
  const completedChRef = useRef<Set<string>>(new Set(completedChallenges));
  const activeChallengeRef = useRef(activeChallengeId);
  activeChallengeRef.current = activeChallengeId;
  const timeTrialRef = useRef(timeTrialState);
  timeTrialRef.current = timeTrialState;

  const physicsRef = useRef(createInitialPhysicsState([0, 0.25, 10], Math.PI));
  const comboRef = useRef(new ComboEngine());
  const rigRef = useRef<ReturnType<typeof createSkaterRig> | null>(null);
  const mobileInputRef = useRef({
    steer: 0,
    throttle: 0,
    push: false,
    ollie: false,
    kickflip: false,
    shoveIt: false,
    manual: false,
  });

  // Persist save state
  useEffect(() => {
    try {
      const payload: SavedProgress = {
        xp,
        bestScore,
        bestCombo: Math.max(initialSave.bestCombo, hud.tricks.bestCombo),
        collectedIds,
        discoveredSpots,
        completedChallenges,
        boardId: selectedBoardId,
        outfitId: selectedOutfitId,
        bindings,
        highQuality,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [
    xp,
    bestScore,
    hud.tricks.bestCombo,
    collectedIds,
    discoveredSpots,
    completedChallenges,
    selectedBoardId,
    selectedOutfitId,
    bindings,
    highQuality,
  ]);

  // Apply customization immediately to 3D rig
  useEffect(() => {
    rigRef.current?.applyCustomization(boardRef.current, outfitRef.current);
  }, [selectedBoardId, selectedOutfitId]);

  // Rebinding listener
  useEffect(() => {
    if (!rebindingKey) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.code !== 'Escape') {
        setBindings((prev) => ({ ...prev, [rebindingKey]: e.code }));
      }
      setRebindingKey(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rebindingKey]);

  // Main Three.js + Physics Game Loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglError(true);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        antialias: highQuality,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, highQuality ? 2 : 1.15));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = highQuality;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#D8C8B4');
    scene.fog = new THREE.FogExp2('#D8C8B4', highQuality ? 0.0042 : 0.0055);

    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / container.clientHeight,
      0.2,
      450
    );

    // Golden-hour / warm daylight lighting
    const hemi = new THREE.HemisphereLight('#FFF6EA', '#6E5D4F', 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFE5C4', 1.55);
    sun.position.set(70, 110, 55);
    sun.castShadow = highQuality;
    if (highQuality) {
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 280;
      const d = 110;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.0005;
    }
    scene.add(sun);

    const worldHandles = buildCityWorld(scene, highQuality);
    // Hide already-collected tokens
    collectedRef.current.forEach((id) => {
      const m = worldHandles.collectibleMeshes.get(id);
      if (m) m.visible = false;
    });

    const rig = createSkaterRig(boardRef.current, outfitRef.current);
    rigRef.current = rig;
    scene.add(rig.root);

    // Input Tracking
    const heldKeys = new Set<string>();
    const edgeKeys = new Set<string>();
    let camYawOffset = 0;
    let camPitch = 0.28;
    let camDist = 8.2;
    let isDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (landmarkOpenRef.current) {
          setActiveLandmark(null);
        } else {
          setModal((m) => (m === 'none' ? 'pause' : 'none'));
        }
        return;
      }
      if (!heldKeys.has(e.code)) {
        edgeKeys.add(e.code);
      }
      heldKeys.add(e.code);

      // Respawn key
      if (e.code === bindingsRef.current.respawn && modalRef.current === 'none') {
        const st = physicsRef.current;
        st.x = st.lastSafePos[0];
        st.y = st.lastSafePos[1] + 0.5;
        st.z = st.lastSafePos[2];
        st.vx = 0;
        st.vy = 0;
        st.vz = 0;
        st.speed = 0;
        st.falling = false;
        st.grinding = false;
        st.manualing = false;
      }

      // Interact with nearby Portfolio Landmark
      if (e.code === bindingsRef.current.interact && modalRef.current === 'none') {
        const st = physicsRef.current;
        const near = PORTFOLIO_LANDMARKS.find(
          (lm) =>
            Math.hypot(st.x - lm.position[0], st.z - lm.position[2]) < 7.5 &&
            Math.abs(st.y - lm.position[1]) < 4.5
        );
        if (near) {
          setActiveLandmark((cur) => (cur?.id === near.id ? null : near));
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
    };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    };
    const onMouseUp = () => {
      isDragging = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging && document.pointerLockElement !== renderer.domElement) return;
      const dx = document.pointerLockElement ? e.movementX : e.clientX - lastMouseX;
      const dy = document.pointerLockElement ? e.movementY : e.clientY - lastMouseY;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      camYawOffset -= dx * 0.0055;
      camPitch = Math.max(0.08, Math.min(0.85, camPitch + dy * 0.004));
    };
    const onWheel = (e: WheelEvent) => {
      camDist = Math.max(4.8, Math.min(15.5, camDist + e.deltaY * 0.005));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Camera smooth state
    const camPos = new THREE.Vector3(0, 4, 18);
    const camLook = new THREE.Vector3(0, 1.5, 10);
    let lastTime = performance.now();
    let hudTimer = 0;
    let rafId = 0;
    let activeToast: string | null = null;
    let toastTimer = 0;

    const showToast = (msg: string) => {
      activeToast = msg;
      toastTimer = 3.0;
    };

    const prevEdgeGamepad = { ollie: false, kick: false, heel: false, shove: false };

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;

      if (modalRef.current === 'none' && !landmarkOpenRef.current) {
        const b = bindingsRef.current;
        const m = mobileInputRef.current;

        // Gamepad polling
        let gpSteer = 0;
        let gpThrottle = 0;
        let gpPush = false;
        let gpOllie = false;
        let gpKick = false;
        let gpHeel = false;
        let gpShove = false;
        const gps = navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = gps[0];
        if (gp) {
          gpSteer = Math.abs(gp.axes[0]) > 0.15 ? -gp.axes[0] : 0;
          gpThrottle = Math.abs(gp.axes[1]) > 0.15 ? -gp.axes[1] : 0;
          if (gp.buttons[7]?.pressed) gpThrottle = Math.max(gpThrottle, gp.buttons[7].value);
          if (gp.buttons[6]?.pressed) gpThrottle = Math.min(gpThrottle, -gp.buttons[6].value);
          gpPush = Boolean(gp.buttons[5]?.pressed);
          const aDown = Boolean(gp.buttons[0]?.pressed);
          const xDown = Boolean(gp.buttons[2]?.pressed);
          const bDown = Boolean(gp.buttons[1]?.pressed);
          const yDown = Boolean(gp.buttons[3]?.pressed);
          gpOllie = aDown && !prevEdgeGamepad.ollie;
          gpKick = xDown && !prevEdgeGamepad.kick;
          gpHeel = bDown && !prevEdgeGamepad.heel;
          gpShove = yDown && !prevEdgeGamepad.shove;
          prevEdgeGamepad.ollie = aDown;
          prevEdgeGamepad.kick = xDown;
          prevEdgeGamepad.heel = bDown;
          prevEdgeGamepad.shove = yDown;
        }

        const input: GameInputState = {
          accelerate: heldKeys.has(b.accelerate),
          brake: heldKeys.has(b.brake),
          left: heldKeys.has(b.left),
          right: heldKeys.has(b.right),
          olliePressed: edgeKeys.has(b.ollie) || m.ollie || gpOllie,
          ollieHeld: heldKeys.has(b.ollie),
          push: heldKeys.has(b.push) || m.push || gpPush,
          kickflipPressed: edgeKeys.has(b.kickflip) || m.kickflip || gpKick,
          heelflipPressed: edgeKeys.has(b.heelflip) || gpHeel,
          shoveItPressed: edgeKeys.has(b.shoveIt) || m.shoveIt || gpShove,
          varialPressed: edgeKeys.has(b.varial),
          manualPressed: edgeKeys.has(b.manual) || m.manual,
          manualHeld: heldKeys.has(b.manual) || m.manual,
          steerAxis: m.steer !== 0 ? m.steer : gpSteer,
          throttleAxis: m.throttle !== 0 ? m.throttle : gpThrottle,
        };

        // Reset one-shot mobile triggers
        m.ollie = false;
        m.kickflip = false;
        m.shoveIt = false;
        edgeKeys.clear();

        const prevBest = comboRef.current.bestCombo;
        const prevTotal = comboRef.current.totalScore;
        const prevGrinds = comboRef.current.totalGrinds;

        stepSkateboardPhysics(
          physicsRef.current,
          input,
          dt,
          boardRef.current,
          comboRef.current
        );

        const st = physicsRef.current;
        rig.updateAnimation(st, dt, elapsed);

        // Award XP when combos bank
        const bankedDelta = comboRef.current.totalScore - prevTotal;
        if (bankedDelta > 0) {
          setXp((v) => v + Math.max(15, Math.round(bankedDelta * 0.04)));
          setBestScore((bs) => Math.max(bs, comboRef.current.totalScore));
        }

        // Check Collectible Pickups
        for (const col of COLLECTIBLES) {
          if (collectedRef.current.has(col.id)) continue;
          const dist = Math.hypot(
            st.x - col.position[0],
            st.y + 0.8 - col.position[1],
            st.z - col.position[2]
          );
          if (dist < 1.85) {
            collectedRef.current.add(col.id);
            const mesh = worldHandles.collectibleMeshes.get(col.id);
            if (mesh) mesh.visible = false;
            setCollectedIds(Array.from(collectedRef.current));
            setXp((v) => v + col.xp);
            showToast(`Token Collected! +${col.xp} XP`);
          }
        }

        // Check Skate Spot Discovery
        for (const spot of SKATE_SPOTS) {
          if (spotsRef.current.has(spot.id)) continue;
          const dist = Math.hypot(st.x - spot.position[0], st.z - spot.position[2]);
          if (dist < spot.radius) {
            spotsRef.current.add(spot.id);
            setDiscoveredSpots(Array.from(spotsRef.current));
            setXp((v) => v + spot.xpReward);
            showToast(`Spot Discovered: ${spot.name} (+${spot.xpReward} XP)`);
          }
        }

        // Check Challenges
        const ch = CITY_CHALLENGES.find((c) => c.id === activeChallengeRef.current);
        if (ch && !completedChRef.current.has(ch.id)) {
          let done = false;
          if (ch.kind === 'score' && comboRef.current.totalScore >= ch.target) done = true;
          if (ch.kind === 'combo' && comboRef.current.bestCombo > prevBest && comboRef.current.totalTricksLanded >= 1) {
            // Check if any combo reached >= target multiplier via statusBanner or tracked multiplier
          }
          if (ch.kind === 'combo' && comboRef.current.statusBanner?.kind === 'land' && comboRef.current.statusBanner.text.includes(`(${ch.target}×)`)) {
            done = true;
          }
          if (ch.kind === 'grind_chain' && prevGrinds < ch.target && comboRef.current.totalGrinds >= ch.target) {
            done = true;
          }
          if (ch.kind === 'spot_discovery' && spotsRef.current.size >= ch.target) {
            done = true;
          }

          if (done) {
            completedChRef.current.add(ch.id);
            setCompletedChallenges(Array.from(completedChRef.current));
            setXp((v) => v + ch.xpReward);
            showToast(`Challenge Complete: ${ch.title} (+${ch.xpReward} XP)`);
          }
        }

        // Time Trial Checkpoints
        if (timeTrialRef.current.active) {
          const ttCh = CITY_CHALLENGES.find((c) => c.kind === 'time_trial');
          const cps = ttCh?.checkpoints || [];
          const nextTime = timeTrialRef.current.timeLeft - dt;
          if (nextTime <= 0) {
            setTimeTrialState({ active: false, checkpointIdx: 0, timeLeft: 45 });
            showToast('Time Trial Expired! Try again.');
          } else {
            const targetPt = cps[timeTrialRef.current.checkpointIdx];
            if (targetPt) {
              worldHandles.checkpointMeshes.forEach((m, idx) => {
                m.visible = idx === timeTrialRef.current.checkpointIdx;
                if (m.visible) {
                  m.position.set(targetPt[0], targetPt[1] + 1.8, targetPt[2]);
                  m.rotation.y += dt * 2.2;
                }
              });
              if (Math.hypot(st.x - targetPt[0], st.z - targetPt[2]) < 4.5) {
                const nextIdx = timeTrialRef.current.checkpointIdx + 1;
                if (nextIdx >= cps.length && ttCh) {
                  completedChRef.current.add(ttCh.id);
                  setCompletedChallenges(Array.from(completedChRef.current));
                  setXp((v) => v + ttCh.xpReward);
                  setTimeTrialState({ active: false, checkpointIdx: 0, timeLeft: 45 });
                  worldHandles.checkpointMeshes.forEach((m) => (m.visible = false));
                  showToast(`Boardwalk Sprint Complete! (+${ttCh.xpReward} XP)`);
                } else {
                  setTimeTrialState({
                    active: true,
                    checkpointIdx: nextIdx,
                    timeLeft: nextTime,
                  });
                }
              } else {
                timeTrialRef.current.timeLeft = nextTime;
              }
            }
          }
        } else {
          worldHandles.checkpointMeshes.forEach((m) => (m.visible = false));
        }

        // Smooth Third-Person Follow Camera with obstacle height avoidance
        const followYaw = st.yaw + camYawOffset;
        const targetCamX = st.x - Math.sin(followYaw) * Math.cos(camPitch) * camDist;
        const targetCamZ = st.z - Math.cos(followYaw) * Math.cos(camPitch) * camDist;
        let targetCamY = st.y + 1.6 + Math.sin(camPitch) * camDist;

        const camGround = sampleGround(targetCamX, targetCamZ, targetCamY + 1);
        if (targetCamY < camGround.groundY + 0.9) {
          targetCamY = camGround.groundY + 0.9;
        }

        const lerpAlpha = 1 - Math.exp(-8.5 * dt);
        camPos.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), lerpAlpha);
        camLook.lerp(new THREE.Vector3(st.x, st.y + 1.25, st.z), lerpAlpha * 1.2);

        camera.position.copy(camPos);
        camera.lookAt(camLook);

        const targetFov = 60 + Math.min(14, Math.abs(st.speed) * 0.48);
        if (Math.abs(camera.fov - targetFov) > 0.1) {
          camera.fov += (targetFov - camera.fov) * 0.1;
          camera.updateProjectionMatrix();
        }
      }

      // Animate collectibles & landmark rings
      worldHandles.collectibleMeshes.forEach((m) => {
        if (m.visible) {
          m.rotation.y += dt * 2.0;
          m.position.y += Math.sin(elapsed * 3 + m.position.x) * 0.002;
        }
      });
      worldHandles.landmarkRings.forEach((r) => {
        r.rotation.y += dt * 1.1;
      });

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) activeToast = null;
      }

      // Throttle React HUD updates to ~18Hz for 60fps Three.js loop
      hudTimer += dt;
      if (hudTimer >= 0.055) {
        hudTimer = 0;
        const st = physicsRef.current;
        let curDistrict = DISTRICTS[0];
        let bestDist = Infinity;
        for (const d of DISTRICTS) {
          const dist = Math.hypot(st.x - d.center[0], st.z - d.center[1]);
          if (dist < bestDist) {
            bestDist = dist;
            curDistrict = d;
          }
        }

        const nearLm =
          PORTFOLIO_LANDMARKS.find(
            (lm) =>
              Math.hypot(st.x - lm.position[0], st.z - lm.position[2]) < 7.5 &&
              Math.abs(st.y - lm.position[1]) < 4.5
          ) || null;
        setNearbyLandmark((prev) => (prev?.id === nearLm?.id ? prev : nearLm));

        setHud({
          speedKmh: Math.round(Math.abs(st.speed) * 3.6),
          districtId: curDistrict.id,
          districtName: curDistrict.name,
          x: st.x,
          z: st.z,
          grinding: st.grinding,
          grindBalance: st.grindBalance,
          manualing: st.manualing,
          manualBalance: st.manualBalance,
          tricks: comboRef.current.getSnapshot(),
          toast: activeToast,
        });
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      worldHandles.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [highQuality]);

  const teleportToDistrict = (districtId: DistrictId) => {
    const d = DISTRICTS.find((item) => item.id === districtId);
    if (!d) return;
    physicsRef.current = createInitialPhysicsState(d.spawn, d.spawnYaw);
    setModal('none');
  };

  if (webglError) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#191919] p-6 text-[#F5EFE5]">
        <h2 className="font-serif text-3xl text-[#EFA15F]">WebGL Unavailable</h2>
        <p className="mt-3 max-w-md text-center text-sm text-[#E8DCCE]/80">
          Sanjeevan City requires WebGL hardware acceleration. Please enable WebGL in your browser or return to the portfolio.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-6 rounded-full bg-[#EFA15F] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#191919]"
        >
          Return to Portfolio
        </button>
      </div>
    );
  }

  const activeChallenge = CITY_CHALLENGES.find((c) => c.id === activeChallengeId) || CITY_CHALLENGES[0];

  return (
    <div className="fixed inset-0 z-50 select-none overflow-hidden bg-[#191919] font-sans text-[#F5EFE5]">
      {/* 3D Canvas */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* TOP-LEFT HUD: District + Level/XP + Active Challenge */}
      <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-2">
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#E8DCCE]/20 bg-[#191919]/75 px-3.5 py-2 backdrop-blur-md">
          <Compass className="h-4 w-4 text-[#EFA15F]" />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8DCCE]/60">
              Sanjeevan City
            </div>
            <div className="text-sm font-semibold text-[#F5EFE5]">{hud.districtName}</div>
          </div>
          <div className="ml-2 border-l border-[#E8DCCE]/15 pl-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#EFA15F]">
              <Zap className="h-3.5 w-3.5" />
              <span>LVL {level}</span>
            </div>
            <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-[#F5EFE5]/15">
              <div
                className="h-full rounded-full bg-[#EFA15F]"
                style={{ width: `${(xpIntoLevel / 400) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModal('challenges')}
          className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#E8DCCE]/15 bg-[#191919]/70 px-3 py-1.5 text-left backdrop-blur-md transition hover:border-[#EFA15F]/60"
        >
          <Trophy className="h-3.5 w-3.5 text-[#EFA15F]" />
          <div className="text-xs">
            <span className="font-semibold text-[#F5EFE5]">{activeChallenge.title}</span>
            <span className="ml-2 text-[#E8DCCE]/70">
              {completedChallenges.includes(activeChallenge.id) ? '✓ Done' : activeChallenge.description}
            </span>
          </div>
        </button>
      </div>

      {/* TOP-RIGHT HUD: Score, Speed, Minimap & Quick Actions */}
      <div className="pointer-events-none absolute right-4 top-4 flex flex-col items-end gap-2">
        <div className="pointer-events-auto flex items-center gap-4 rounded-xl border border-[#E8DCCE]/20 bg-[#191919]/75 px-4 py-2 backdrop-blur-md">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#E8DCCE]/60">Score</div>
            <div className="font-mono text-lg font-bold text-[#F5EFE5]">
              {hud.tricks.totalScore.toLocaleString()}
            </div>
          </div>
          <div className="border-l border-[#E8DCCE]/15 pl-3 text-right">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#E8DCCE]/60">Speed</div>
            <div className="font-mono text-lg font-bold text-[#EFA15F]">
              {hud.speedKmh} <span className="text-[10px] font-normal text-[#E8DCCE]/70">km/h</span>
            </div>
          </div>
          <div className="flex items-center gap-1 border-l border-[#E8DCCE]/15 pl-3">
            <button
              type="button"
              onClick={() => setModal('map')}
              title="City Map"
              className="rounded-lg p-1.5 text-[#E8DCCE] hover:bg-[#F5EFE5]/10 hover:text-[#EFA15F]"
            >
              <MapIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setModal('garage')}
              title="Skate Shop / Customize"
              className="rounded-lg p-1.5 text-[#E8DCCE] hover:bg-[#F5EFE5]/10 hover:text-[#EFA15F]"
            >
              <Sliders className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setModal('pause')}
              title="Pause (ESC)"
              className="rounded-lg p-1.5 text-[#E8DCCE] hover:bg-[#F5EFE5]/10 hover:text-[#EFA15F]"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact Radar Minimap */}
        <div className="relative h-24 w-24 overflow-hidden rounded-full border border-[#E8DCCE]/25 bg-[#191919]/75 backdrop-blur-md">
          {DISTRICTS.map((d) => {
            const mx = 48 + (d.center[0] / 240) * 44;
            const mz = 48 + (d.center[1] / 240) * 44;
            return (
              <div
                key={d.id}
                className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70"
                style={{ left: mx, top: mz, backgroundColor: d.accentColor }}
                title={d.name}
              />
            );
          })}
          <div
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#191919] bg-[#F5EFE5] shadow"
            style={{
              left: 48 + (hud.x / 240) * 44,
              top: 48 + (hud.z / 240) * 44,
            }}
          />
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {hud.toast && (
        <div className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 rounded-full border border-[#EFA15F]/50 bg-[#191919]/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#EFA15F] shadow-lg backdrop-blur-md">
          <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
          {hud.toast}
        </div>
      )}

      {/* NEARBY PORTFOLIO LANDMARK PROMPT */}
      {nearbyLandmark && !activeLandmark && (
        <div className="pointer-events-auto absolute bottom-32 left-1/2 -translate-x-1/2">
          <button
            type="button"
            onClick={() => setActiveLandmark(nearbyLandmark)}
            className="flex items-center gap-2 rounded-full border border-[#EFA15F] bg-[#191919]/90 px-4 py-2 text-xs font-semibold text-[#F5EFE5] shadow-xl backdrop-blur-md hover:bg-[#EFA15F] hover:text-[#191919]"
          >
            <span className="rounded bg-[#EFA15F] px-1.5 py-0.5 text-[10px] font-bold text-[#191919]">
              {prettyKey(bindings.interact)}
            </span>
            <span>Inspect {nearbyLandmark.title}</span>
          </button>
        </div>
      )}

      {/* BALANCE METER (GRIND OR MANUAL) */}
      {(hud.grinding || hud.manualing) && (
        <div className="pointer-events-none absolute bottom-36 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#EFA15F]">
            {hud.grinding ? 'Grind Balance (A / D)' : 'Manual Balance (W / S)'}
          </span>
          <div className="relative h-2.5 w-44 overflow-hidden rounded-full border border-[#E8DCCE]/40 bg-[#191919]/85">
            <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-[#F5EFE5]/40" />
            <div
              className="absolute top-0 h-full w-3 -translate-x-1/2 rounded-full bg-[#EFA15F]"
              style={{
                left: `${50 + Math.max(-1, Math.min(1, hud.grinding ? hud.grindBalance : hud.manualBalance)) * 45}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* LIVE COMBO & TRICK FEED */}
      <div className="pointer-events-none absolute bottom-12 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 text-center">
        {hud.tricks.multiplier > 0 && (
          <div className="rounded-2xl border border-[#EFA15F]/40 bg-[#191919]/85 px-5 py-2 backdrop-blur-md">
            <div className="text-xs font-medium text-[#E8DCCE]">
              {hud.tricks.activeTricks.map((t) => t.name).join(' + ')}
            </div>
            <div className="mt-0.5 font-mono text-xl font-bold text-[#EFA15F]">
              {hud.tricks.comboPoints.toLocaleString()} × {hud.tricks.multiplier}
            </div>
          </div>
        )}

        {hud.tricks.statusBanner && hud.tricks.multiplier === 0 && (
          <div
            className={`rounded-full px-4 py-1 text-xs font-bold tracking-wider backdrop-blur-md ${
              hud.tricks.statusBanner.kind === 'bail'
                ? 'bg-red-950/85 text-red-300 border border-red-400/40'
                : 'bg-[#191919]/85 text-[#EFA15F] border border-[#EFA15F]/40'
            }`}
          >
            {hud.tricks.statusBanner.text}
          </div>
        )}
      </div>

      {/* DESKTOP COMPACT CONTROL GUIDE */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-[#E8DCCE]/15 bg-[#191919]/70 px-4 py-1 text-[10px] text-[#E8DCCE]/80 backdrop-blur-md md:flex">
        <span><b>{prettyKey(bindings.accelerate)}/{prettyKey(bindings.brake)}</b> Ride</span>
        <span><b>{prettyKey(bindings.left)}/{prettyKey(bindings.right)}</b> Steer/Spin</span>
        <span><b>{prettyKey(bindings.push)}</b> Push</span>
        <span><b>{prettyKey(bindings.ollie)}</b> Ollie</span>
        <span><b>{prettyKey(bindings.kickflip)}/{prettyKey(bindings.heelflip)}/{prettyKey(bindings.shoveIt)}/{prettyKey(bindings.varial)}</b> Flips</span>
        <span><b>{prettyKey(bindings.manual)}</b> Manual</span>
        <span><b>{prettyKey(bindings.respawn)}</b> Respawn</span>
      </div>

      {/* MOBILE TOUCH CONTROLS */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between md:hidden">
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5">
          <div />
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.throttle = 1)}
            onTouchEnd={() => (mobileInputRef.current.throttle = 0)}
            className="h-11 w-11 rounded-xl border border-[#E8DCCE]/30 bg-[#191919]/80 text-xs font-bold"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.steer = 1)}
            onTouchEnd={() => (mobileInputRef.current.steer = 0)}
            className="h-11 w-11 rounded-xl border border-[#E8DCCE]/30 bg-[#191919]/80 text-xs font-bold"
          >
            ◀
          </button>
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.throttle = -1)}
            onTouchEnd={() => (mobileInputRef.current.throttle = 0)}
            className="h-11 w-11 rounded-xl border border-[#E8DCCE]/30 bg-[#191919]/80 text-xs font-bold"
          >
            ▼
          </button>
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.steer = -1)}
            onTouchEnd={() => (mobileInputRef.current.steer = 0)}
            className="h-11 w-11 rounded-xl border border-[#E8DCCE]/30 bg-[#191919]/80 text-xs font-bold"
          >
            ▶
          </button>
        </div>

        <div className="pointer-events-auto grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.kickflip = true)}
            className="rounded-xl border border-[#EFA15F]/40 bg-[#191919]/80 px-3 py-2 text-[11px] font-semibold text-[#EFA15F]"
          >
            Kickflip
          </button>
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.shoveIt = true)}
            className="rounded-xl border border-[#EFA15F]/40 bg-[#191919]/80 px-3 py-2 text-[11px] font-semibold text-[#EFA15F]"
          >
            Shove-it
          </button>
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.manual = true)}
            onTouchEnd={() => (mobileInputRef.current.manual = false)}
            className="rounded-xl border border-[#E8DCCE]/30 bg-[#191919]/80 px-3 py-2 text-[11px] font-semibold"
          >
            Manual
          </button>
          <button
            type="button"
            onTouchStart={() => (mobileInputRef.current.ollie = true)}
            className="rounded-xl bg-[#EFA15F] px-3 py-2 text-[11px] font-bold text-[#191919]"
          >
            OLLIE
          </button>
        </div>
      </div>

      {/* PORTFOLIO LANDMARK DRAWER */}
      {activeLandmark && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#191919]/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#EFA15F]/40 bg-[#F5EFE5] p-6 text-[#191919] shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B86E2E]">
                  {activeLandmark.category}
                </div>
                <h3 className="mt-1 font-serif text-2xl">{activeLandmark.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLandmark(null)}
                className="rounded-full p-1.5 hover:bg-[#191919]/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#191919]/80">{activeLandmark.summary}</p>
            <ul className="mt-4 space-y-1.5 text-xs text-[#191919]/85">
              {activeLandmark.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EFA15F]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center justify-end gap-3">
              {activeLandmark.linkUrl && (
                <a
                  href={activeLandmark.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-[#191919] px-4 py-2 text-xs font-semibold text-[#F5EFE5] hover:bg-[#EFA15F] hover:text-[#191919]"
                >
                  {activeLandmark.linkLabel || 'Learn More'}
                </a>
              )}
              <button
                type="button"
                onClick={() => setActiveLandmark(null)}
                className="rounded-full border border-[#191919]/25 px-4 py-2 text-xs font-semibold"
              >
                Back to Skate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE / GARAGE / MAP / CONTROLS / CHALLENGES MODALS */}
      {modal !== 'none' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#191919]/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-2xl border border-[#E8DCCE]/25 bg-[#191919] p-6 text-[#F5EFE5] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8DCCE]/15 pb-3">
              <h2 className="font-serif text-2xl text-[#EFA15F]">
                {modal === 'pause' && 'Sanjeevan City — Paused'}
                {modal === 'garage' && 'Skate Shop & Customization'}
                {modal === 'map' && 'City Districts & Fast Travel'}
                {modal === 'controls' && 'Controls & Graphics'}
                {modal === 'challenges' && 'Challenges & Achievements'}
              </h2>
              <button
                type="button"
                onClick={() => setModal('none')}
                className="rounded-full p-1.5 text-[#E8DCCE] hover:bg-[#F5EFE5]/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modal === 'pause' && (
              <div className="mt-5 grid gap-2.5">
                <div className="mb-2 grid grid-cols-3 gap-2 rounded-xl bg-[#F5EFE5]/5 p-3 text-center text-xs">
                  <div>
                    <div className="text-[#E8DCCE]/60">Best Score</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-[#EFA15F]">
                      {bestScore.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#E8DCCE]/60">Spots Found</div>
                    <div className="mt-0.5 font-mono text-base font-bold">
                      {discoveredSpots.length} / {SKATE_SPOTS.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#E8DCCE]/60">Tokens</div>
                    <div className="mt-0.5 font-mono text-base font-bold">
                      {collectedIds.length} / {COLLECTIBLES.length}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModal('none')}
                  className="rounded-xl bg-[#EFA15F] py-2.5 text-xs font-bold uppercase tracking-widest text-[#191919]"
                >
                  Resume Skating
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModal('map')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E8DCCE]/20 py-2.5 text-xs font-semibold hover:border-[#EFA15F]"
                  >
                    <MapIcon className="h-4 w-4 text-[#EFA15F]" /> City Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal('garage')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E8DCCE]/20 py-2.5 text-xs font-semibold hover:border-[#EFA15F]"
                  >
                    <Sliders className="h-4 w-4 text-[#EFA15F]" /> Skate Shop
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal('challenges')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E8DCCE]/20 py-2.5 text-xs font-semibold hover:border-[#EFA15F]"
                  >
                    <Award className="h-4 w-4 text-[#EFA15F]" /> Challenges
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal('controls')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E8DCCE]/20 py-2.5 text-xs font-semibold hover:border-[#EFA15F]"
                  >
                    <Settings className="h-4 w-4 text-[#EFA15F]" /> Controls & Quality
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    physicsRef.current = createInitialPhysicsState([0, 0.25, 10], Math.PI);
                    setModal('none');
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#E8DCCE]/20 py-2 text-xs font-semibold text-[#E8DCCE]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset to Downtown Plaza
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="mt-1 rounded-xl border border-red-400/30 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/40"
                >
                  Return to Portfolio Website
                </button>
              </div>
            )}

            {modal === 'map' && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {DISTRICTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => teleportToDistrict(d.id)}
                    className="rounded-xl border border-[#E8DCCE]/20 bg-[#F5EFE5]/5 p-3 text-left transition hover:border-[#EFA15F]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#F5EFE5]">{d.name}</span>
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: d.accentColor }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#E8DCCE]/70">{d.subtitle}</p>
                    <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[#EFA15F]">
                      Fast Travel →
                    </div>
                  </button>
                ))}
              </div>
            )}

            {modal === 'garage' && (
              <div className="mt-4 space-y-4">
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#E8DCCE]/70">
                    Skateboard Decks (Unlock with Level)
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {BOARD_PRESETS.map((b) => {
                      const unlocked = level >= b.unlockLevel;
                      const active = selectedBoardId === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => setSelectedBoardId(b.id)}
                          className={`rounded-xl border p-2.5 text-left text-xs transition ${
                            active
                              ? 'border-[#EFA15F] bg-[#EFA15F]/15'
                              : unlocked
                                ? 'border-[#E8DCCE]/20 hover:border-[#E8DCCE]/50'
                                : 'border-[#E8DCCE]/10 opacity-45'
                          }`}
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span>{b.name}</span>
                            <span
                              className="h-3 w-6 rounded-sm border border-white/20"
                              style={{ backgroundColor: b.deckColor }}
                            />
                          </div>
                          <div className="mt-1 text-[10px] text-[#E8DCCE]/70">
                            {unlocked
                              ? `+${b.speedBonus} Speed · +${b.popBonus} Pop`
                              : `Unlocks at Level ${b.unlockLevel}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#E8DCCE]/70">
                    Skater Outfit
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {OUTFIT_PRESETS.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedOutfitId(o.id)}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
                          selectedOutfitId === o.id
                            ? 'border-[#EFA15F] bg-[#EFA15F]/20 text-[#F5EFE5]'
                            : 'border-[#E8DCCE]/20 text-[#E8DCCE]/80'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: o.hoodieColor }}
                        />
                        <span>{o.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {modal === 'challenges' && (
              <div className="mt-4 space-y-2.5">
                {CITY_CHALLENGES.map((ch) => {
                  const done = completedChallenges.includes(ch.id);
                  const active = activeChallengeId === ch.id;
                  return (
                    <div
                      key={ch.id}
                      className={`flex items-center justify-between rounded-xl border p-3 ${
                        active ? 'border-[#EFA15F] bg-[#EFA15F]/10' : 'border-[#E8DCCE]/15'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <span>{ch.title}</span>
                          {done && <span className="text-xs text-emerald-400">✓ Completed</span>}
                        </div>
                        <p className="mt-0.5 text-xs text-[#E8DCCE]/70">{ch.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#EFA15F]">+{ch.xpReward} XP</span>
                        {ch.kind === 'time_trial' && !done && (
                          <button
                            type="button"
                            onClick={() => {
                              teleportToDistrict('coastal');
                              setActiveChallengeId(ch.id);
                              setTimeTrialState({
                                active: true,
                                checkpointIdx: 0,
                                timeLeft: ch.timeLimitSec || 45,
                              });
                            }}
                            className="rounded-lg bg-[#EFA15F] px-2.5 py-1 text-[11px] font-bold text-[#191919]"
                          >
                            Start Run
                          </button>
                        )}
                        {ch.kind !== 'time_trial' && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveChallengeId(ch.id);
                              setModal('none');
                            }}
                            className="rounded-lg border border-[#E8DCCE]/25 px-2.5 py-1 text-[11px] font-semibold"
                          >
                            Track
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {modal === 'controls' && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-[#E8DCCE]/20 p-3">
                  <div>
                    <div className="text-sm font-semibold">Graphics Quality</div>
                    <div className="text-xs text-[#E8DCCE]/70">
                      Lower quality disables dynamic shadows for higher FPS.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHighQuality((q) => !q)}
                    className="rounded-full bg-[#EFA15F] px-4 py-1.5 text-xs font-bold text-[#191919]"
                  >
                    {highQuality ? 'High Quality' : 'Performance Mode'}
                  </button>
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E8DCCE]/70">
                    <Gamepad2 className="h-4 w-4 text-[#EFA15F]" />
                    <span>Click any action to rebind key (Gamepad also supported)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(Object.keys(bindings) as Array<keyof KeyBindings>).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setRebindingKey(k)}
                        className="flex items-center justify-between rounded-lg border border-[#E8DCCE]/15 px-3 py-1.5 hover:border-[#EFA15F]"
                      >
                        <span className="capitalize text-[#E8DCCE]/80">{k}</span>
                        <span className="font-mono font-bold text-[#EFA15F]">
                          {rebindingKey === k ? 'Press key...' : prettyKey(bindings[k])}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SanjeevanCity;
