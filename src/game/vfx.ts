import * as THREE from 'three';
import type { GraphicsQuality, TimeOfDay, WeatherMode } from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  kind: 'spark' | 'dust' | 'splash';
}

export class SkateVFXSystem {
  private particles: Particle[] = [];
  private sparkInst: THREE.InstancedMesh;
  private dustInst: THREE.InstancedMesh;
  private rainPoints: THREE.Points;
  private rainPositions: Float32Array;
  private dummy = new THREE.Object3D();
  private maxParticles: number;
  private rainCount: number;
  private disposables: Array<{ dispose: () => void }> = [];

  constructor(scene: THREE.Scene, quality: GraphicsQuality) {
    this.maxParticles = quality === 'low' ? 40 : quality === 'medium' ? 80 : 140;
    this.rainCount = quality === 'low' ? 180 : quality === 'medium' ? 400 : 850;

    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.4,
        scale: 1,
        kind: 'spark',
      });
    }

    const sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.24);
    const sparkMat = new THREE.MeshBasicMaterial({ color: '#FFBA5A' });
    this.sparkInst = new THREE.InstancedMesh(sparkGeo, sparkMat, this.maxParticles);
    this.sparkInst.frustumCulled = false;
    scene.add(this.sparkInst);

    const dustGeo = new THREE.DodecahedronGeometry(0.22, 0);
    const dustMat = new THREE.MeshBasicMaterial({
      color: '#E8DCCE',
      transparent: true,
      opacity: 0.55,
    });
    this.dustInst = new THREE.InstancedMesh(dustGeo, dustMat, this.maxParticles);
    this.dustInst.frustumCulled = false;
    scene.add(this.dustInst);

    // Rain particle cloud centered around player
    this.rainPositions = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 48;
      this.rainPositions[i * 3 + 1] = Math.random() * 24;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: '#BFD9E8',
      size: 0.16,
      transparent: true,
      opacity: 0.6,
    });
    this.rainPoints = new THREE.Points(rainGeo, rainMat);
    this.rainPoints.visible = false;
    this.rainPoints.frustumCulled = false;
    scene.add(this.rainPoints);

    this.disposables.push(sparkGeo, sparkMat, dustGeo, dustMat, rainGeo, rainMat);
  }

  private spawn(
    kind: 'spark' | 'dust' | 'splash',
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxLife: number,
    scale: number
  ): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.kind = kind;
        p.x = x;
        p.y = y;
        p.z = z;
        p.vx = vx;
        p.vy = vy;
        p.vz = vz;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.scale = scale;
        return;
      }
    }
  }

  emitSparks(x: number, y: number, z: number, count = 2): void {
    for (let i = 0; i < count; i++) {
      this.spawn(
        'spark',
        x + (Math.random() - 0.5) * 0.25,
        y + 0.08,
        z + (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 4.5,
        1.5 + Math.random() * 3.0,
        (Math.random() - 0.5) * 4.5,
        0.22 + Math.random() * 0.18,
        0.7 + Math.random() * 0.5
      );
    }
  }

  emitDust(x: number, y: number, z: number, count = 6): void {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.4 + Math.random() * 2.2;
      this.spawn(
        'dust',
        x + Math.cos(ang) * 0.25,
        y + 0.1,
        z + Math.sin(ang) * 0.25,
        Math.cos(ang) * spd,
        0.4 + Math.random() * 0.9,
        Math.sin(ang) * spd,
        0.35 + Math.random() * 0.25,
        0.8 + Math.random() * 0.7
      );
    }
  }

  update(dt: number, playerX: number, playerY: number, playerZ: number, weather: WeatherMode): void {
    let sparkIdx = 0;
    let dustIdx = 0;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;

      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }

      p.vy -= (p.kind === 'spark' ? 14 : 1.5) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const t = p.life / p.maxLife;
      this.dummy.position.set(p.x, p.y, p.z);
      const s = p.scale * t;
      this.dummy.scale.set(s, s, s);
      this.dummy.rotation.set(p.vx, p.vy, p.vz);
      this.dummy.updateMatrix();

      if (p.kind === 'spark') {
        this.sparkInst.setMatrixAt(sparkIdx++, this.dummy.matrix);
      } else {
        this.dustInst.setMatrixAt(dustIdx++, this.dummy.matrix);
      }
    }

    this.sparkInst.count = sparkIdx;
    this.sparkInst.instanceMatrix.needsUpdate = true;
    this.dustInst.count = dustIdx;
    this.dustInst.instanceMatrix.needsUpdate = true;

    // Rain update
    if (weather === 'rain') {
      this.rainPoints.visible = true;
      this.rainPoints.position.set(playerX, playerY, playerZ);
      for (let i = 0; i < this.rainCount; i++) {
        this.rainPositions[i * 3 + 1] -= 26 * dt;
        if (this.rainPositions[i * 3 + 1] < -2) {
          this.rainPositions[i * 3 + 1] = 20 + Math.random() * 4;
        }
      }
      this.rainPoints.geometry.attributes.position.needsUpdate = true;
    } else {
      this.rainPoints.visible = false;
    }
  }

  dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}

export function applyAtmosphere(
  scene: THREE.Scene,
  sun: THREE.DirectionalLight,
  hemi: THREE.HemisphereLight,
  timeOfDay: TimeOfDay,
  weather: WeatherMode
): void {
  const skyColors: Record<TimeOfDay, string> = {
    noon: '#C9DFEE',
    golden: '#D8C8B4',
    sunset: '#C9906F',
    night: '#1A1F2B',
  };

  let bgHex = skyColors[timeOfDay];
  if (weather === 'overcast') bgHex = timeOfDay === 'night' ? '#161A22' : '#9AA3A8';
  if (weather === 'rain') bgHex = timeOfDay === 'night' ? '#12161E' : '#717E87';

  scene.background = new THREE.Color(bgHex);
  const fogDensity = weather === 'rain' ? 0.0075 : weather === 'overcast' ? 0.0055 : 0.0042;
  scene.fog = new THREE.FogExp2(bgHex, fogDensity);

  if (timeOfDay === 'noon') {
    sun.position.set(40, 130, 35);
    sun.color.set('#FFF8EB');
    sun.intensity = weather === 'clear' ? 1.65 : 0.95;
    hemi.intensity = 0.9;
  } else if (timeOfDay === 'golden') {
    sun.position.set(70, 95, 55);
    sun.color.set('#FFE5C4');
    sun.intensity = weather === 'clear' ? 1.55 : 0.85;
    hemi.intensity = 0.85;
  } else if (timeOfDay === 'sunset') {
    sun.position.set(110, 42, -60);
    sun.color.set('#FFA366');
    sun.intensity = weather === 'clear' ? 1.35 : 0.7;
    hemi.intensity = 0.7;
  } else {
    sun.position.set(-50, 90, -40);
    sun.color.set('#8DA8D6');
    sun.intensity = 0.65;
    hemi.intensity = 0.55;
  }
}
