import * as THREE from 'three';
import {
  CITY_PLATFORMS,
  CITY_RAILS,
  CITY_RAMPS,
  COLLECTIBLES,
  PORTFOLIO_LANDMARKS,
} from './cityData';
import type {
  BoardPreset,
  OutfitPreset,
  RampSurface,
  ReplayFrame,
  SkateboardPhysicsState,
} from './types';

function makeGridTexture(
  bg: string,
  line: string,
  repeat = 4,
  speckle = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  if (speckle) {
    for (let i = 0; i < 650; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#B88B5E';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#A97C50' : '#C29567';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = 'rgba(25,25,25,0.22)';
    ctx.fillRect(0, y + 30, 256, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRampGeometry(ramp: RampSurface): THREE.BufferGeometry {
  const segs = ramp.shape === 'wedge' ? 1 : 12;
  const halfW = ramp.width * 0.5;
  const halfL = ramp.length * 0.5;

  const positions: number[] = [];
  const indices: number[] = [];

  // Top curved/sloped surface vertices: 2 rows per segment
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = -halfL + t * ramp.length;
    const h =
      ramp.shape === 'wedge'
        ? ramp.height * t
        : ramp.height * Math.pow(t, 1.85);
    positions.push(-halfW, h, z);
    positions.push(halfW, h, z);
  }

  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b);
    indices.push(b, c, d);
  }

  // Add side walls & back wall
  const baseStart = positions.length / 3;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = -halfL + t * ramp.length;
    positions.push(-halfW, 0, z);
    positions.push(halfW, 0, z);
  }

  for (let i = 0; i < segs; i++) {
    const topL0 = i * 2;
    const topL1 = (i + 1) * 2;
    const botL0 = baseStart + i * 2;
    const botL1 = baseStart + (i + 1) * 2;
    indices.push(topL0, botL0, topL1);
    indices.push(topL1, botL0, botL1);

    const topR0 = i * 2 + 1;
    const topR1 = (i + 1) * 2 + 1;
    const botR0 = baseStart + i * 2 + 1;
    const botR1 = baseStart + (i + 1) * 2 + 1;
    indices.push(topR0, topR1, botR0);
    indices.push(topR1, botR1, botR0);
  }

  // Back cap at +halfL
  const topBackL = segs * 2;
  const topBackR = segs * 2 + 1;
  const botBackL = baseStart + segs * 2;
  const botBackR = baseStart + segs * 2 + 1;
  indices.push(topBackL, botBackL, topBackR);
  indices.push(topBackR, botBackL, botBackR);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export interface WorldHandles {
  collectibleMeshes: Map<string, THREE.Mesh>;
  landmarkRings: THREE.Mesh[];
  checkpointMeshes: THREE.Mesh[];
  setWetness: (wet: boolean) => void;
  dispose: () => void;
}

export function buildCityWorld(
  scene: THREE.Scene,
  highQuality: boolean
): WorldHandles {
  const disposables: Array<{ dispose: () => void }> = [];

  const ivoryTex = makeGridTexture('#F5EFE5', 'rgba(25,25,25,0.08)', 8, true);
  const champagneTex = makeGridTexture('#E8DCCE', 'rgba(25,25,25,0.09)', 6, true);
  const concreteTex = makeGridTexture('#CFC8BE', 'rgba(25,25,25,0.1)', 8, true);
  const asphaltTex = makeGridTexture('#2D2B2C', 'rgba(245,239,229,0.08)', 10, true);
  const woodTex = makeWoodTexture();
  disposables.push(ivoryTex, champagneTex, concreteTex, asphaltTex, woodTex);

  const materials = {
    ivory: new THREE.MeshStandardMaterial({ map: ivoryTex, roughness: 0.78, metalness: 0.04 }),
    champagne: new THREE.MeshStandardMaterial({ map: champagneTex, roughness: 0.72, metalness: 0.05 }),
    concrete: new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.85, metalness: 0.04 }),
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.9, metalness: 0.02 }),
    wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.82 }),
    brick: new THREE.MeshStandardMaterial({ color: '#9C5C44', roughness: 0.85 }),
    glass: new THREE.MeshStandardMaterial({ color: '#4E6B7C', roughness: 0.2, metalness: 0.55 }),
    dark: new THREE.MeshStandardMaterial({ color: '#1F1D1E', roughness: 0.55, metalness: 0.2 }),
  };
  Object.values(materials).forEach((m) => disposables.push(m));

  // Base meadow / city ground
  const groundMat = new THREE.MeshStandardMaterial({ color: '#7D9668', roughness: 0.96 });
  const groundGeo = new THREE.PlaneGeometry(520, 520);
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.1;
  ground.receiveShadow = highQuality;
  scene.add(ground);
  disposables.push(groundMat, groundGeo);

  // Coastal Ocean Plane
  const oceanMat = new THREE.MeshStandardMaterial({
    color: '#3A7CA5',
    roughness: 0.25,
    metalness: 0.25,
  });
  const oceanGeo = new THREE.PlaneGeometry(520, 140);
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -0.35, -210);
  scene.add(ocean);
  disposables.push(oceanMat, oceanGeo);

  // Platforms & Buildings
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(boxGeo);
  for (const p of CITY_PLATFORMS) {
    const mat = materials[p.material || 'concrete'];
    const mesh = new THREE.Mesh(boxGeo, mat);
    mesh.scale.set(p.w, p.h, p.d);
    mesh.position.set(p.x, p.y + p.h * 0.5, p.z);
    mesh.castShadow = highQuality && p.h > 0.6;
    mesh.receiveShadow = highQuality;
    scene.add(mesh);
  }

  // Ramps & Bowls
  for (const r of CITY_RAMPS) {
    const geom = buildRampGeometry(r);
    const mat = new THREE.MeshStandardMaterial({
      color: r.color || '#E8DCCE',
      roughness: 0.68,
      metalness: 0.08,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(r.x, r.y, r.z);
    mesh.rotation.y = r.yaw;
    mesh.castShadow = highQuality;
    mesh.receiveShadow = highQuality;
    scene.add(mesh);
    disposables.push(geom, mat);
  }

  // Rails & Ledges
  const postGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 8);
  const postMat = new THREE.MeshStandardMaterial({ color: '#191919', metalness: 0.6, roughness: 0.3 });
  disposables.push(postGeo, postMat);

  for (const rail of CITY_RAILS) {
    const rMat = new THREE.MeshStandardMaterial({
      color: rail.color || '#EFA15F',
      metalness: 0.72,
      roughness: 0.24,
    });
    disposables.push(rMat);

    for (let i = 0; i < rail.points.length - 1; i++) {
      const a = new THREE.Vector3(...rail.points[i]);
      const b = new THREE.Vector3(...rail.points[i + 1]);
      const dist = a.distanceTo(b);
      const radius = rail.kind === 'ledge' ? 0.09 : 0.055;
      const segGeo = new THREE.CylinderGeometry(radius, radius, dist, 10);
      const segMesh = new THREE.Mesh(segGeo, rMat);
      segMesh.position.copy(a).lerp(b, 0.5);
      segMesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        b.clone().sub(a).normalize()
      );
      segMesh.castShadow = highQuality;
      scene.add(segMesh);
      disposables.push(segGeo);

      // Vertical supports
      if (rail.kind !== 'ledge') {
        for (const pt of [a, b]) {
          if (pt.y > 0.25) {
            const post = new THREE.Mesh(postGeo, postMat);
            post.scale.set(1, pt.y, 1);
            post.position.set(pt.x, pt.y * 0.5, pt.z);
            scene.add(post);
          }
        }
      }
    }
  }

  // Instanced Trees (Urban + Residential + Campus)
  const treeCoords: [number, number][] = [
    [-26, 20], [26, 20], [-26, -20], [26, -20],
    [-22, 85], [22, 85], [-22, 122], [22, 122],
    [-82, 82], [-128, 104], [-96, 130], [-112, 78],
    [-68, 114], [68, 22], [68, -22], [132, 24],
  ];
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.34, 2.4, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5A4232', roughness: 0.9 });
  const crownGeo = new THREE.DodecahedronGeometry(1.9, 1);
  const crownMat = new THREE.MeshStandardMaterial({ color: '#5C7F4D', roughness: 0.85 });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
  const dummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz], idx) => {
    dummy.position.set(tx, 1.2, tz);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 3.2, tz);
    const s = 0.85 + (idx % 3) * 0.18;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    crownInst.setMatrixAt(idx, dummy.matrix);
  });
  trunkInst.castShadow = highQuality;
  crownInst.castShadow = highQuality;
  scene.add(trunkInst, crownInst);
  disposables.push(trunkGeo, trunkMat, crownGeo, crownMat);

  // Instanced Coastal Palm Trees
  const palmCoords: [number, number][] = [
    [-42, -96], [-28, -96], [-14, -96], [14, -96], [28, -96], [42, -96],
    [-38, -122], [-18, -122], [18, -122], [38, -122],
  ];
  const palmTrunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 5.2, 7);
  const palmCrownGeo = new THREE.ConeGeometry(2.4, 1.4, 7);
  const palmCrownMat = new THREE.MeshStandardMaterial({ color: '#4E8248', roughness: 0.8 });
  const palmTrunkInst = new THREE.InstancedMesh(palmTrunkGeo, trunkMat, palmCoords.length);
  const palmCrownInst = new THREE.InstancedMesh(palmCrownGeo, palmCrownMat, palmCoords.length);
  palmCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 2.6, pz);
    dummy.rotation.set(0, idx * 0.7, 0.08);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px - 0.2, 5.4, pz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.updateMatrix();
    palmCrownInst.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(palmTrunkInst, palmCrownInst);
  disposables.push(palmTrunkGeo, palmCrownGeo, palmCrownMat);

  // Distant City Skyline (atmospheric horizon)
  const skylinePositions: [number, number, number, number, number][] = [
    [-180, -180, 24, 55, 24], [-130, -190, 20, 42, 20], [140, -170, 26, 48, 22],
    [185, -120, 22, 62, 22], [190, 80, 24, 52, 24], [175, 165, 28, 66, 26],
    [-175, 175, 22, 46, 22], [-190, -70, 20, 38, 20], [70, 185, 24, 54, 22],
  ];
  const skyGeo = new THREE.BoxGeometry(1, 1, 1);
  const skyMat = new THREE.MeshStandardMaterial({ color: '#383436', roughness: 0.85 });
  const skyInst = new THREE.InstancedMesh(skyGeo, skyMat, skylinePositions.length);
  skylinePositions.forEach(([sx, sz, sw, sh, sd], idx) => {
    dummy.position.set(sx, sh * 0.5, sz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(sw, sh, sd);
    dummy.updateMatrix();
    skyInst.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(skyInst);
  disposables.push(skyGeo, skyMat);

  // Collectible Golden Skate Tokens
  const collectibleMeshes = new Map<string, THREE.Mesh>();
  const tokenGeo = new THREE.OctahedronGeometry(0.45, 0);
  const tokenMat = new THREE.MeshStandardMaterial({
    color: '#EFA15F',
    emissive: '#C6823E',
    emissiveIntensity: 0.45,
    metalness: 0.7,
    roughness: 0.25,
  });
  disposables.push(tokenGeo, tokenMat);
  for (const col of COLLECTIBLES) {
    const m = new THREE.Mesh(tokenGeo, tokenMat);
    m.position.set(...col.position);
    scene.add(m);
    collectibleMeshes.set(col.id, m);
  }

  // Portfolio Landmark Beacons
  const landmarkRings: THREE.Mesh[] = [];
  const pillarGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 12);
  const pillarMat = new THREE.MeshStandardMaterial({ color: '#191919', metalness: 0.5, roughness: 0.3 });
  const ringGeo = new THREE.TorusGeometry(0.65, 0.07, 10, 24);
  const ringMat = new THREE.MeshStandardMaterial({
    color: '#EFA15F',
    emissive: '#EFA15F',
    emissiveIntensity: 0.35,
    metalness: 0.7,
    roughness: 0.25,
  });
  disposables.push(pillarGeo, pillarMat, ringGeo, ringMat);

  for (const lm of PORTFOLIO_LANDMARKS) {
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(lm.position[0], lm.position[1], lm.position[2]);
    scene.add(pillar);

    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(lm.position[0], lm.position[1] + 1.55, lm.position[2]);
    scene.add(ring);
    landmarkRings.push(ring);
  }

  // Time Trial Checkpoint Rings (hidden until active)
  const checkpointMeshes: THREE.Mesh[] = [];
  const cpGeo = new THREE.TorusGeometry(2.2, 0.14, 10, 28);
  const cpMat = new THREE.MeshStandardMaterial({
    color: '#EFA15F',
    emissive: '#EFA15F',
    emissiveIntensity: 0.65,
  });
  disposables.push(cpGeo, cpMat);
  for (let i = 0; i < 4; i++) {
    const cp = new THREE.Mesh(cpGeo, cpMat);
    cp.visible = false;
    scene.add(cp);
    checkpointMeshes.push(cp);
  }

  return {
    collectibleMeshes,
    landmarkRings,
    checkpointMeshes,
    setWetness: (wet: boolean) => {
      materials.asphalt.roughness = wet ? 0.28 : 0.9;
      materials.asphalt.metalness = wet ? 0.35 : 0.02;
      materials.concrete.roughness = wet ? 0.38 : 0.85;
      materials.ivory.roughness = wet ? 0.35 : 0.78;
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

// ============================================================================
// ARTICULATED SKATEBOARDER RIG
// ============================================================================
export interface SkaterRig {
  root: THREE.Group;
  boardGroup: THREE.Group;
  deckMat: THREE.MeshStandardMaterial;
  stripeMat: THREE.MeshStandardMaterial;
  wheelMat: THREE.MeshStandardMaterial;
  truckMat: THREE.MeshStandardMaterial;
  hoodieMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  shoeMat: THREE.MeshStandardMaterial;
  capMat: THREE.MeshStandardMaterial;
  wheels: THREE.Mesh[];
  bodyGroup: THREE.Group;
  torso: THREE.Mesh;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  applyCustomization: (board: BoardPreset, outfit: OutfitPreset) => void;
  updateAnimation: (state: SkateboardPhysicsState | ReplayFrame, dt: number, elapsed: number) => void;
}

export function createSkaterRig(
  board: BoardPreset,
  outfit: OutfitPreset
): SkaterRig {
  const root = new THREE.Group();
  const boardGroup = new THREE.Group();
  root.add(boardGroup);

  const deckMat = new THREE.MeshStandardMaterial({ color: board.deckColor, roughness: 0.45 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: board.stripeColor, roughness: 0.4 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: board.wheelColor, roughness: 0.6 });
  const truckMat = new THREE.MeshStandardMaterial({ color: board.truckColor, metalness: 0.75, roughness: 0.25 });

  // Deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.96), deckMat);
  deck.position.y = 0.13;
  deck.castShadow = true;
  boardGroup.add(deck);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.015, 0.46), stripeMat);
  stripe.position.y = 0.145;
  boardGroup.add(stripe);

  // Trucks & Wheels
  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.035, 12);
  wheelGeo.rotateZ(Math.PI / 2);

  for (const zOff of [-0.3, 0.3]) {
    const truck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.045), truckMat);
    truck.position.set(0, 0.08, zOff);
    boardGroup.add(truck);
    for (const xOff of [-0.135, 0.135]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(xOff, 0.045, zOff);
      boardGroup.add(w);
      wheels.push(w);
    }
  }

  // Skater Character
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.16;
  root.add(bodyGroup);

  const hoodieMat = new THREE.MeshStandardMaterial({ color: outfit.hoodieColor, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: outfit.pantsColor, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: outfit.shoeColor, roughness: 0.65 });
  const capMat = new THREE.MeshStandardMaterial({ color: outfit.capColor, roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#D7A47C', roughness: 0.75 });

  // Torso + Head + Cap
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.22), hoodieMat);
  torso.position.y = 0.95;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), skinMat);
  head.position.y = 0.42;
  torso.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.155, 0.1, 14), capMat);
  cap.position.y = 0.07;
  head.add(cap);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.16), capMat);
  brim.position.set(0, 0.03, -0.14); // Backwards cap
  head.add(brim);

  // Two-Segment Articulated Legs (Thigh + Knee/Shin + Shoe)
  const makeLeg = (zPos: number) => {
    const leg = new THREE.Group();
    leg.position.set(0, 0.68, zPos);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.31, 0.14), pantsMat);
    thigh.position.y = -0.155;
    thigh.castShadow = true;
    leg.add(thigh);

    const shin = new THREE.Group();
    shin.position.set(0, -0.31, 0);
    const calf = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.3, 0.125), pantsMat);
    calf.position.y = -0.15;
    calf.castShadow = true;
    shin.add(calf);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.095, 0.24), shoeMat);
    shoe.position.set(0.03, -0.33, 0);
    shin.add(shoe);

    leg.add(shin);
    bodyGroup.add(leg);
    return { leg, shin };
  };
  const { leg: leftLeg, shin: leftShin } = makeLeg(-0.18);
  const { leg: rightLeg, shin: rightShin } = makeLeg(0.18);

  // Two-Segment Articulated Arms (Upper Arm + Elbow/Forearm)
  const makeArm = (xPos: number) => {
    const arm = new THREE.Group();
    arm.position.set(xPos, 0.22, 0);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.25, 0.105), hoodieMat);
    upper.position.y = -0.125;
    upper.castShadow = true;
    arm.add(upper);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.25, 0);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.23, 0.095), hoodieMat);
    lower.position.y = -0.115;
    lower.castShadow = true;
    forearm.add(lower);
    arm.add(forearm);

    torso.add(arm);
    return { arm, forearm };
  };
  const { arm: leftArm, forearm: leftForearm } = makeArm(-0.25);
  const { arm: rightArm, forearm: rightForearm } = makeArm(0.25);

  return {
    root,
    boardGroup,
    deckMat,
    stripeMat,
    wheelMat,
    truckMat,
    hoodieMat,
    pantsMat,
    shoeMat,
    capMat,
    wheels,
    bodyGroup,
    torso,
    leftLeg,
    rightLeg,
    leftShin,
    rightShin,
    leftArm,
    rightArm,
    leftForearm,
    rightForearm,
    applyCustomization(b, o) {
      deckMat.color.set(b.deckColor);
      stripeMat.color.set(b.stripeColor);
      wheelMat.color.set(b.wheelColor);
      truckMat.color.set(b.truckColor);
      hoodieMat.color.set(o.hoodieColor);
      pantsMat.color.set(o.pantsColor);
      shoeMat.color.set(o.shoeColor);
      capMat.color.set(o.capColor);
    },
    updateAnimation(state, dt, elapsed) {
      root.position.set(state.x, state.y, state.z);
      root.rotation.order = 'YXZ';
      root.rotation.y = state.yaw;
      root.rotation.x = state.pitch;
      root.rotation.z = state.roll;

      for (const w of wheels) {
        w.rotation.x += state.speed * dt * 5.0;
      }

      if (state.airFlipTimer > 0 && state.airFlipDuration > 0) {
        const progress = 1 - state.airFlipTimer / state.airFlipDuration;
        boardGroup.rotation.z = state.airFlipRoll * progress;
        boardGroup.rotation.y = state.airFlipYaw * progress;
      } else {
        boardGroup.rotation.z = 0;
        boardGroup.rotation.y = 0;
      }
      boardGroup.rotation.x = state.manualPitch;

      const squash = Math.max(state.impactCompression * 0.24, state.crouchPreload * 0.22);
      bodyGroup.rotation.set(0, Math.PI * 0.42, 0);
      bodyGroup.position.y = 0.16 - squash;
      leftLeg.rotation.set(-squash * 1.8, 0, 0);
      rightLeg.rotation.set(-squash * 1.8, 0, 0);
      leftShin.rotation.set(squash * 3.1, 0, 0);
      rightShin.rotation.set(squash * 3.1, 0, 0);
      leftArm.rotation.set(0, 0, 0);
      rightArm.rotation.set(0, 0, 0);
      leftForearm.rotation.set(-0.35, 0, 0);
      rightForearm.rotation.set(-0.35, 0, 0);
      torso.rotation.set(0, 0, 0);

      if (state.actionState === 'falling') {
        bodyGroup.rotation.set(elapsed * 5.5, 0, elapsed * 4.5);
        bodyGroup.position.y = 0.35;
        leftArm.rotation.z = 1.25;
        rightArm.rotation.z = -1.25;
      } else if (state.actionState === 'recovering') {
        bodyGroup.position.y = 0.05;
        torso.rotation.x = 0.42;
      } else if (state.actionState === 'celebrating') {
        leftArm.rotation.z = -2.4;
        rightArm.rotation.z = 2.4;
        torso.rotation.x = -0.1;
      } else if (state.actionState === 'crouching') {
        bodyGroup.position.y = 0.03;
        torso.rotation.x = 0.36;
        leftLeg.rotation.x = -0.65;
        rightLeg.rotation.x = -0.65;
        leftShin.rotation.x = 1.15;
        rightShin.rotation.x = 1.15;
        leftArm.rotation.z = -0.45;
        rightArm.rotation.z = 0.45;
      } else if (state.actionState === 'pushing') {
        const kick = Math.sin(state.pushTimer) * 0.72;
        rightLeg.rotation.x = kick;
        rightShin.rotation.x = Math.max(0, -kick * 0.8);
        leftLeg.rotation.x = -0.35;
        leftShin.rotation.x = 0.55;
        torso.rotation.x = 0.24;
        leftArm.rotation.x = -kick * 0.65;
        rightArm.rotation.x = kick * 0.65;
      } else if (state.actionState === 'grinding') {
        bodyGroup.position.y = 0.06;
        torso.rotation.x = 0.25;
        leftLeg.rotation.x = -0.45;
        rightLeg.rotation.x = 0.25;
        leftShin.rotation.x = 0.65;
        rightShin.rotation.x = 0.35;
        leftArm.rotation.z = -0.95 - state.grindBalance * 0.45;
        rightArm.rotation.z = 0.95 - state.grindBalance * 0.45;
      } else if (state.actionState === 'ollie' || state.actionState === 'air_trick') {
        const flickPhase =
          state.airFlipTimer > 0 && state.airFlipDuration > 0
            ? Math.sin((1 - state.airFlipTimer / state.airFlipDuration) * Math.PI)
            : 0;
        bodyGroup.position.y = 0.25;
        leftLeg.rotation.x = -0.6 - flickPhase * 0.45;
        rightLeg.rotation.x = 0.35;
        leftShin.rotation.x = 0.95;
        rightShin.rotation.x = 0.65;
        leftArm.rotation.z = -0.85;
        rightArm.rotation.z = 0.85;
        torso.rotation.x = 0.2;
      } else if (state.actionState === 'manual') {
        bodyGroup.position.y = 0.12;
        torso.rotation.x = -0.12 + state.manualBalance * 0.22;
        leftLeg.rotation.x = -0.35;
        leftShin.rotation.x = 0.55;
        leftArm.rotation.z = -0.7;
        rightArm.rotation.z = 0.7;
      } else {
        const speedNorm = Math.min(1, Math.abs(state.speed) / 22);
        bodyGroup.position.y = 0.16 - squash - speedNorm * 0.06;
        torso.rotation.x = 0.08 + speedNorm * 0.2;
        leftArm.rotation.z = -0.22 - speedNorm * 0.28;
        rightArm.rotation.z = 0.22 + speedNorm * 0.28;
      }
    },
  };
}
