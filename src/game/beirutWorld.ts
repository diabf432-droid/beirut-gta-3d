import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createCharacterModel, createSingleWeaponMesh } from './models';
import { BeirutTexturePack } from './textures';
import { ColliderBox, InteractSpot, TimeOfDay } from './types';
import {
  GANG_ZONES,
  HELIPADS,
  INTERACT_SPOTS,
  ROAD_SEGMENTS,
  groundHeightAt,
  isPointOnRoad,
} from './worldData';

export interface SkyUniforms {
  uTime: { value: number };
  uTopColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  uCloudColor: { value: THREE.Color };
  uSunDir: { value: THREE.Vector3 };
  uNightFactor: { value: number };
}

export interface TrafficLightGroup {
  redMat: THREE.MeshStandardMaterial;
  amberMat: THREE.MeshStandardMaterial;
  greenMat: THREE.MeshStandardMaterial;
  phaseOffset: number;
}

export interface BeirutWorldAssets {
  colliders: ColliderBox[];
  seaTimeUniform: { value: number };
  skyUniforms: SkyUniforms;
  windowMaterials: THREE.MeshStandardMaterial[];
  lampBulbMat: THREE.MeshStandardMaterial;
  spotBeacons: Map<string, THREE.Mesh>;
  missionBeacon: THREE.Group;
  missionBeaconRing: THREE.Mesh;
  waypointBeacon: THREE.Group;
  waypointBeaconRing: THREE.Mesh;
  collectibleMesh: THREE.Group;
  trafficLights: TrafficLightGroup[];
  applyTimeOfDay: (
    mode: TimeOfDay,
    scene: THREE.Scene,
    sunLight: THREE.DirectionalLight,
    hemiLight: THREE.HemisphereLight,
  ) => void;
}

function ensureNonIndexed(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  return geo.index ? geo.toNonIndexed() : geo;
}

function buildOrganicPalmGeometries(): {
  trunkGeo: THREE.BufferGeometry;
  crownGeo: THREE.BufferGeometry;
} {
  const trunkParts: THREE.BufferGeometry[] = [];
  const segs = 4;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const rBot = 0.34 - t0 * 0.14;
    const rTop = 0.34 - t1 * 0.14;
    const seg = ensureNonIndexed(new THREE.CylinderGeometry(rTop, rBot, 1.9, 8));
    seg.rotateZ((i - 1.5) * 0.025);
    seg.translate(Math.sin(i * 0.4) * 0.08, 0.95 + i * 1.85, 0);
    trunkParts.push(seg);
  }
  const trunkGeo = mergeGeometries(trunkParts, false);

  const crownParts: THREE.BufferGeometry[] = [];
  // Central palm heart
  const heart = ensureNonIndexed(new THREE.SphereGeometry(0.42, 7, 6));
  heart.translate(0, 7.5, 0);
  crownParts.push(heart);

  // 7 arching radiating palm fronds
  const frondCount = 7;
  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2;
    const inner = ensureNonIndexed(new THREE.BoxGeometry(0.45, 0.09, 1.75));
    inner.rotateX(-0.22);
    inner.translate(0, 7.65, 0.95);
    inner.rotateY(angle);
    crownParts.push(inner);

    const tip = ensureNonIndexed(new THREE.BoxGeometry(0.32, 0.07, 1.45));
    tip.rotateX(0.34);
    tip.translate(0, 7.55, 2.35);
    tip.rotateY(angle);
    crownParts.push(tip);
  }
  const crownGeo = mergeGeometries(crownParts, false);
  return { trunkGeo, crownGeo };
}

function buildBroadleafGeometries(): {
  trunkGeo: THREE.BufferGeometry;
  crownGeo: THREE.BufferGeometry;
} {
  const trunk = ensureNonIndexed(new THREE.CylinderGeometry(0.24, 0.38, 2.8, 8));
  trunk.translate(0, 1.4, 0);
  const b1 = ensureNonIndexed(new THREE.CylinderGeometry(0.11, 0.18, 1.4, 6));
  b1.rotateZ(0.55);
  b1.translate(-0.45, 2.9, 0.15);
  const b2 = ensureNonIndexed(new THREE.CylinderGeometry(0.11, 0.18, 1.4, 6));
  b2.rotateZ(-0.5);
  b2.translate(0.45, 2.85, -0.15);
  const trunkGeo = mergeGeometries([trunk, b1, b2], false);

  const clusters: [number, number, number, number][] = [
    [0, 4.3, 0, 1.65],
    [-1.05, 3.85, 0.45, 1.15],
    [1.0, 3.9, -0.4, 1.2],
    [0.2, 4.75, 0.75, 1.05],
    [-0.25, 4.6, -0.8, 1.05],
  ];
  const crownParts = clusters.map(([cx, cy, cz, r]) => {
    const g = ensureNonIndexed(new THREE.DodecahedronGeometry(r, 1));
    g.scale(1.05, 0.85, 1.05);
    g.translate(cx, cy, cz);
    return g;
  });
  const crownGeo = mergeGeometries(crownParts, false);
  return { trunkGeo, crownGeo };
}

function buildUmbrellaPineGeometries(): {
  trunkGeo: THREE.BufferGeometry;
  crownGeo: THREE.BufferGeometry;
} {
  const trunk = ensureNonIndexed(new THREE.CylinderGeometry(0.22, 0.34, 4.8, 8));
  trunk.translate(0, 2.4, 0);

  const c1 = ensureNonIndexed(new THREE.DodecahedronGeometry(2.1, 1));
  c1.scale(1.35, 0.48, 1.35);
  c1.translate(0, 5.2, 0);

  const c2 = ensureNonIndexed(new THREE.DodecahedronGeometry(1.5, 1));
  c2.scale(1.25, 0.45, 1.25);
  c2.translate(0.65, 5.55, 0.5);

  const c3 = ensureNonIndexed(new THREE.DodecahedronGeometry(1.45, 1));
  c3.scale(1.25, 0.45, 1.25);
  c3.translate(-0.7, 5.45, -0.45);

  const crownGeo = mergeGeometries([c1, c2, c3], false);
  return { trunkGeo: trunk, crownGeo };
}

export function buildBeirutWorld(
  scene: THREE.Scene,
  textures: BeirutTexturePack,
  isSoftwareGl: boolean,
): BeirutWorldAssets {
  const colliders: ColliderBox[] = [];
  const windowMaterials: THREE.MeshStandardMaterial[] = [];
  const trafficLights: TrafficLightGroup[] = [];

  // 1. Procedural Sky Dome with Gradient, Sun Halo, Clouds & Night Stars
  const skyUniforms: SkyUniforms = {
    uTime: { value: 0 },
    uTopColor: { value: new THREE.Color(0x2869b0) },
    uHorizonColor: { value: new THREE.Color(0xc7e0f4) },
    uSunColor: { value: new THREE.Color(0xfff1c9) },
    uCloudColor: { value: new THREE.Color(0xffffff) },
    uSunDir: { value: new THREE.Vector3(-0.45, 0.58, 0.42).normalize() },
    uNightFactor: { value: 0 },
  };

  const skyGeo = new THREE.SphereGeometry(680, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vWorldDir;
      uniform float uTime;
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uCloudColor;
      uniform vec3 uSunDir;
      uniform float uNightFactor;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.58));

        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 14.0) * 0.44;
        col += uSunColor * smoothstep(0.9965, 0.9994, sunAmt) * 1.45;

        if (dir.y > 0.03) {
          vec2 cloudUv = dir.xz / (dir.y + 0.25) * 1.1 + vec2(uTime * 0.012, uTime * 0.006);
          float c = fbm(cloudUv);
          float cloudMask = smoothstep(0.48, 0.78, c) * smoothstep(0.03, 0.22, dir.y);
          col = mix(col, uCloudColor, cloudMask * (0.72 - uNightFactor * 0.45));
        }

        if (uNightFactor > 0.05 && dir.y > 0.08) {
          float s = hash(floor(dir.xz * 260.0 / (dir.y + 0.4)));
          if (s > 0.9965) {
            col += vec3(0.9, 0.94, 1.0) * uNightFactor * smoothstep(0.08, 0.3, dir.y);
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // 2. Continuous Natural Terrain & Multi-Tone Sunlit Lebanese Mountains
  const terrainW = 1160;
  const terrainD = 1140;
  const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainD, 155, 140);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(150, 0, 0);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const c = new THREE.Color();
  const cSand = new THREE.Color(0xd7c39a);
  const cCity = new THREE.Color(0xcbc0ab);
  const cOlive = new THREE.Color(0x6d894f);
  const cCedar = new THREE.Color(0x456f42);
  const cLimestone = new THREE.Color(0xd1c1a5);
  const cPeak = new THREE.Color(0xdcd3c3);
  const cEarth = new THREE.Color(0xa68964);

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = groundHeightAt(x, z);
    posAttr.setY(i, y);

    if (x < -173) {
      c.copy(cSand);
    } else if (x <= 130) {
      c.copy(cCity);
    } else {
      // Slope-aware Mediterranean limestone, olive terraced foothills, and cedar slopes
      const hx = groundHeightAt(x + 3.0, z) - groundHeightAt(x - 3.0, z);
      const hz = groundHeightAt(x, z + 3.0) - groundHeightAt(x, z - 3.0);
      const slope = Math.hypot(hx, hz) / 6.0;
      const elevT = Math.min(1, y / 52);
      const patch = Math.sin(x * 0.042) * Math.cos(z * 0.038) * 0.5 + 0.5;

      // Base vegetative blend: warm terraced olive -> deep cedar green -> sunlit alpine limestone
      c.copy(cOlive).lerp(cCedar, Math.min(1, elevT * 1.15));
      if (patch > 0.58) {
        c.lerp(cEarth, (patch - 0.58) * 1.3);
      }
      // Steep cliffs expose natural pale Lebanese limestone strata
      if (slope > 0.22) {
        const rockMix = Math.min(1, (slope - 0.22) * 3.1);
        c.lerp(cLimestone, rockMix);
      }
      // High ridges transition to pale sunlit mountain limestone
      if (elevT > 0.65) {
        c.lerp(cPeak, (elevT - 0.65) * 1.6);
      }
    }
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // City Sidewalk Floor (Expanded across Marina -> Verdun)
  const cityFloorGeo = new THREE.PlaneGeometry(310, 680);
  cityFloorGeo.rotateX(-Math.PI / 2);
  const cityFloor = new THREE.Mesh(
    cityFloorGeo,
    new THREE.MeshStandardMaterial({
      map: textures.sidewalk,
      bumpMap: textures.stoneBump,
      bumpScale: 0.12,
      roughness: 0.85,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  cityFloor.position.set(-22, 0.03, 0);
  cityFloor.receiveShadow = true;
  scene.add(cityFloor);

  // 3. Mediterranean Sea with Animated Waves
  const seaTimeUniform = { value: 0 };
  const seaGeo = new THREE.PlaneGeometry(
    860,
    1250,
    isSoftwareGl ? 32 : 76,
    isSoftwareGl ? 32 : 76,
  );
  seaGeo.rotateX(-Math.PI / 2);

  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x0d6b8a,
    roughness: 0.14,
    metalness: 0.38,
    envMapIntensity: 1.4,
  });
  seaMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = seaTimeUniform;
    shader.vertexShader =
      `uniform float uTime;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float waveA = sin(position.x * 0.08 + uTime * 1.45) * 0.24;
        float waveB = cos(position.z * 0.065 - uTime * 1.1) * 0.2;
        transformed.y += waveA + waveB;`,
      );
  };

  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.set(-602, -1.35, 0);
  seaMesh.receiveShadow = true;
  scene.add(seaMesh);

  // Corniche Sea Wall & Guardrail (extended for full N-S coast)
  const seaWallMat = new THREE.MeshStandardMaterial({
    color: 0xddd2bd,
    roughness: 0.8,
  });
  const seaWall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 690), seaWallMat);
  seaWall.position.set(-175, 0.1, 0);
  seaWall.castShadow = !isSoftwareGl;
  seaWall.receiveShadow = true;
  scene.add(seaWall);
  colliders.push({
    minX: -177,
    maxX: -173.5,
    minZ: -345,
    maxZ: 345,
    height: 3,
    kind: 'wall',
  });

  // 4. Raouche Pigeon Rocks & Beirut Marina Pier
  const buildRaoucheRock = (x: number, z: number, scale: number, hasArch: boolean) => {
    const rockGroup = new THREE.Group();
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xc2aa86,
      roughness: 0.92,
      metalness: 0.03,
    });
    if (hasArch) {
      const leftPillar = new THREE.Mesh(
        new THREE.ConeGeometry(7.5 * scale, 22 * scale, 9),
        rockMat,
      );
      leftPillar.position.set(0, 9 * scale, -6 * scale);
      const rightPillar = new THREE.Mesh(
        new THREE.ConeGeometry(6.8 * scale, 21 * scale, 9),
        rockMat,
      );
      rightPillar.position.set(0, 8.5 * scale, 6 * scale);
      const archCrown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(9.2 * scale, 1),
        rockMat,
      );
      archCrown.scale.set(0.85, 0.65, 1.45);
      archCrown.position.set(0, 17.5 * scale, 0);
      rockGroup.add(leftPillar, rightPillar, archCrown);
    } else {
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(8.5 * scale, 24 * scale, 8),
        rockMat,
      );
      spire.position.set(0, 10 * scale, 0);
      const shoulder = new THREE.Mesh(
        new THREE.DodecahedronGeometry(6.5 * scale, 1),
        rockMat,
      );
      shoulder.position.set(3 * scale, 4 * scale, 2 * scale);
      rockGroup.add(spire, shoulder);
    }
    rockGroup.position.set(x, -2.0, z);
    scene.add(rockGroup);
  };
  buildRaoucheRock(-214, 125, 1.2, true);
  buildRaoucheRock(-230, 154, 0.92, false);

  const buildMarinaPier = () => {
    const pierMat = new THREE.MeshStandardMaterial({ color: 0x9c7f5c, roughness: 0.78 });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(34, 0.8, 7), pierMat);
    pier.position.set(-188, -0.35, -235);
    scene.add(pier);

    const hullMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35 });
    for (let i = 0; i < 3; i++) {
      const yacht = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 9.5), hullMat);
      hull.position.y = 0.2;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 4.4), deckMat);
      cabin.position.set(0, 1.3, -0.5);
      yacht.add(hull, cabin);
      yacht.position.set(-182 - i * 8, -1.2, -225 - (i % 2) * 20);
      yacht.rotation.y = Math.PI * 0.12;
      scene.add(yacht);
    }
  };
  buildMarinaPier();

  // 5. Paved Roads + Zebra Crosswalks + Animated Traffic Lights
  const roadMatBase = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.08,
    roughness: 0.78,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  ROAD_SEGMENTS.forEach((seg) => {
    const dx = seg.x2 - seg.x1;
    const dz = seg.z2 - seg.z1;
    const len = Math.hypot(dx, dz);
    const y1 = groundHeightAt(seg.x1, seg.z1);
    const y2 = groundHeightAt(seg.x2, seg.z2);

    const tex = textures.asphalt.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1, Math.max(1, Math.round(len / 18)));
    const mat = roadMatBase.clone();
    mat.map = tex;

    const steps = Math.abs(y2 - y1) > 0.5 ? 16 : 1;
    const roadGeo = new THREE.PlaneGeometry(seg.width, len, 1, steps);
    roadGeo.rotateX(-Math.PI / 2);

    const angle = Math.atan2(dx, dz);
    const midX = (seg.x1 + seg.x2) / 2;
    const midZ = (seg.z1 + seg.z2) / 2;

    if (steps > 1) {
      const p = roadGeo.attributes.position;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      for (let i = 0; i < p.count; i++) {
        const lx = p.getX(i);
        const lz = p.getZ(i);
        const wx = midX + lx * cosA + lz * sinA;
        const wz = midZ - lx * sinA + lz * cosA;
        p.setY(i, groundHeightAt(wx, wz) + 0.12);
      }
      roadGeo.computeVertexNormals();
    }

    const roadMesh = new THREE.Mesh(roadGeo, mat);
    roadMesh.position.set(midX, steps > 1 ? 0 : 0.08, midZ);
    roadMesh.rotation.y = angle;
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);
  });

  const cwMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltCrosswalk,
    roughness: 0.78,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const cwGeo = new THREE.PlaneGeometry(11, 4.2);
  cwGeo.rotateX(-Math.PI / 2);
  const poleDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.65,
    roughness: 0.35,
  });

  const intersections: [number, number][] = [
    [-142, 20],
    [-72, 20],
    [0, 20],
    [65, 20],
    [-142, -120],
    [0, -120],
    [65, -120],
    [0, 100],
    [-72, 240],
    [0, 240],
    [65, 240],
    [0, -245],
  ];
  intersections.forEach(([ix, iz], idx) => {
    const cw = new THREE.Mesh(cwGeo, cwMat);
    cw.position.set(ix, 0.1, iz + 8.5);
    scene.add(cw);

    // Traffic light gantry on corner
    const tlGroup = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8), poleDarkMat);
    post.position.y = 2.6;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.14), poleDarkMat);
    arm.position.set(-1.6, 5.1, 0);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.15, 0.42), poleDarkMat);
    housing.position.set(-2.9, 4.75, 0);

    const redMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0xef4444,
      emissiveIntensity: 0.15,
    });
    const amberMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.15,
    });
    const greenMat = new THREE.MeshStandardMaterial({
      color: 0x065f46,
      emissive: 0x10b981,
      emissiveIntensity: 1.8,
    });

    const rBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), redMat);
    rBulb.position.set(-2.9, 5.08, 0.21);
    const aBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), amberMat);
    aBulb.position.set(-2.9, 4.75, 0.21);
    const gBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), greenMat);
    gBulb.position.set(-2.9, 4.42, 0.21);

    tlGroup.add(post, arm, housing, rBulb, aBulb, gBulb);
    tlGroup.position.set(ix + 8.4, 0, iz + 8.4);
    scene.add(tlGroup);
    trafficLights.push({
      redMat,
      amberMat,
      greenMat,
      phaseOffset: idx * 3.1,
    });
  });

  // 6. Downtown Landmark: Al-Abed Clock Tower
  const buildClockTower = () => {
    const tower = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2cfb0, roughness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xc2a376, roughness: 0.65 });
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x3b4958,
      roughness: 0.45,
      metalness: 0.3,
    });
    const clockFaceMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });

    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(14, 14.5, 0.28, 24), trimMat);
    plaza.position.y = 0.14;
    plaza.receiveShadow = true;
    tower.add(plaza);

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 8, 5.6), stoneMat);
    base.position.y = 4.2;
    base.castShadow = !isSoftwareGl;
    tower.add(base);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(4.4, 10, 4.4), stoneMat);
    shaft.position.y = 13;
    shaft.castShadow = !isSoftwareGl;
    tower.add(shaft);

    const belfry = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.6, 4.8), trimMat);
    belfry.position.y = 19.6;
    tower.add(belfry);

    for (let i = 0; i < 4; i++) {
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 0.2, 16),
        clockFaceMat,
      );
      face.rotation.x = Math.PI / 2;
      const pivot = new THREE.Group();
      pivot.position.y = 16.2;
      pivot.rotation.y = (i * Math.PI) / 2;
      face.position.z = 2.22;
      pivot.add(face);
      tower.add(pivot);
    }

    const spire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 5.5, 4), roofMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.y = 24.1;
    tower.add(spire);

    tower.position.set(0, 0, -142);
    scene.add(tower);

    colliders.push({
      minX: -3.2,
      maxX: 3.2,
      minZ: -145.2,
      maxZ: -138.8,
      height: 26,
      kind: 'building',
    });
  };
  buildClockTower();

  // 7. WALKABLE BEIRUT ARMORY WEAPON SHOP (Hamra: cx = -46, cz = -22, doorway facing South z = -15)
  const buildWalkableArmory = () => {
    const g = new THREE.Group();
    const cx = -46;
    const cz = -22;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x2b2422, roughness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 });
    const floorMat = new THREE.MeshStandardMaterial({ map: textures.interiorTile, roughness: 0.6 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
    });

    // Tiled Floor (16 x 14)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 14), floorMat);
    floor.position.set(0, 0.08, 0);
    floor.receiveShadow = true;
    g.add(floor);

    // Side & Back Walls (height 4.6m)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.6, 0.6), wallMat);
    backWall.position.set(0, 2.3, -6.7);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.6, 14), wallMat);
    leftWall.position.set(-7.7, 2.3, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.6, 14), wallMat);
    rightWall.position.set(7.7, 2.3, 0);
    g.add(backWall, leftWall, rightWall);

    // Front Pillars with open 5m doorway in center + Glass Display Wings
    for (const sx of [-1, 1]) {
      const fWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.6, 0.55), wallMat);
      fWall.position.set(sx * 5.4, 2.3, 6.7);
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 0.62), glassMat);
      win.position.set(sx * 5.2, 2.1, 6.7);
      g.add(fWall, win);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 0.55), trimMat);
    header.position.set(0, 3.9, 6.7);
    g.add(header);

    // Illuminated Armory Sign over doorway
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 1.9),
      new THREE.MeshStandardMaterial({
        map: textures.signArmory,
        emissive: 0xffffff,
        emissiveMap: textures.signArmory,
        emissiveIntensity: 0.55,
      }),
    );
    sign.position.set(0, 4.8, 7.15);
    g.add(sign);

    // Ceiling & Second-Story Residential Facade Above Shop (y = 4.6..15.5)
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.5, 14.4), wallMat);
    ceiling.position.set(0, 4.75, 0);
    g.add(ceiling);

    const upperMat = new THREE.MeshStandardMaterial({
      map: textures.facades[4],
      roughness: 0.76,
    });
    const upperStory = new THREE.Mesh(new THREE.BoxGeometry(16, 10.5, 14), upperMat);
    upperStory.position.set(0, 10.2, 0);
    upperStory.castShadow = !isSoftwareGl;
    g.add(upperStory);

    // Interior Warm Glow Light
    const shopLight = new THREE.PointLight(0xffddb0, 2.2, 16, 1.5);
    shopLight.position.set(0, 3.9, 0);
    g.add(shopLight);

    // Interior Display Counter at z = -2.2
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.05, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x3b2d26, roughness: 0.55 }),
    );
    counter.position.set(0, 0.6, -2.5);
    const glassTop = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 1.1), glassMat);
    glassTop.position.set(0, 1.18, -2.5);
    g.add(counter, glassTop);

    // Shopkeeper NPC behind counter
    const clerk = createCharacterModel(textures, {
      jacketHex: 0x4b2e26,
      shirtHex: 0x1e293b,
      hasBeard: true,
      castShadow: false,
    });
    clerk.group.position.set(cx, 0.16, cz - 4.0);
    scene.add(clerk.group);

    // Wall Weapon Racks displaying 3D Pistol, Shotgun, MP5 SMG, and Rifle
    const rackBoard = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 2.4, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.6 }),
    );
    rackBoard.position.set(0, 2.35, -6.3);
    g.add(rackBoard);

    const displayWeapons: ('pistol' | 'shotgun' | 'smg' | 'rifle')[] = [
      'pistol',
      'shotgun',
      'smg',
      'rifle',
    ];
    displayWeapons.forEach((wId, idx) => {
      const wMesh = createSingleWeaponMesh(wId);
      wMesh.scale.setScalar(2.4);
      wMesh.rotation.y = Math.PI / 2;
      wMesh.position.set(-3.3 + idx * 2.1, 2.35, -6.05);
      g.add(wMesh);
    });

    // Illuminated Glass Display Pedestals inside Armory Lobby (Pistol & Rifle)
    const pedestalBaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.35 });
    const pedSpots: [number, 'pistol' | 'rifle'][] = [
      [-5.1, 'pistol'],
      [5.1, 'rifle'],
    ];
    pedSpots.forEach(([px, wId]) => {
      const pedBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 1.3), pedestalBaseMat);
      pedBase.position.set(px, 0.55, 0.9);
      const pedGlass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.78, 1.18), glassMat);
      pedGlass.position.set(px, 1.42, 0.9);
      const showcaseWeapon = createSingleWeaponMesh(wId);
      showcaseWeapon.scale.setScalar(wId === 'pistol' ? 2.1 : 1.55);
      showcaseWeapon.rotation.y = px < 0 ? Math.PI * 0.32 : -Math.PI * 0.32;
      showcaseWeapon.position.set(px, 1.36, 0.9);
      g.add(pedBase, pedGlass, showcaseWeapon);
    });

    // Ammo crates stacked inside right wall
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x3f4e32, roughness: 0.8 });
    for (let i = 0; i < 3; i++) {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.85), crateMat);
      crate.position.set(5.8, 0.45 + (i === 2 ? 0.7 : 0), -4.2 + (i % 2) * 1.1);
      g.add(crate);
    }

    g.position.set(cx, 0, cz);
    scene.add(g);

    // Hollow colliders around walls, pedestals & counter (leaving doorway z = -15 open!)
    colliders.push(
      { minX: cx - 8.1, maxX: cx - 7.3, minZ: cz - 7.1, maxZ: cz + 7.1, height: 15, kind: 'wall' },
      { minX: cx + 7.3, maxX: cx + 8.1, minZ: cz - 7.1, maxZ: cz + 7.1, height: 15, kind: 'wall' },
      { minX: cx - 8.1, maxX: cx + 8.1, minZ: cz - 7.1, maxZ: cz - 6.3, height: 15, kind: 'wall' },
      { minX: cx - 8.1, maxX: cx - 2.6, minZ: cz + 6.3, maxZ: cz + 7.1, height: 15, kind: 'wall' },
      { minX: cx + 2.6, maxX: cx + 8.1, minZ: cz + 6.3, maxZ: cz + 7.1, height: 15, kind: 'wall' },
      { minX: cx - 3.6, maxX: cx + 3.6, minZ: cz - 3.2, maxZ: cz - 1.8, height: 1.3, kind: 'prop' },
      { minX: cx - 5.8, maxX: cx - 4.4, minZ: cz + 0.2, maxZ: cz + 1.6, height: 1.8, kind: 'prop' },
      { minX: cx + 4.4, maxX: cx + 5.8, minZ: cz + 0.2, maxZ: cz + 1.6, height: 1.8, kind: 'prop' },
    );
  };
  buildWalkableArmory();

  // 8. WALKABLE BEIRUT POLICE STATION HQ (Downtown East: cx = 34, cz = -82, open entrance South z = -73)
  const buildWalkablePoliceStation = () => {
    const g = new THREE.Group();
    const cx = 34;
    const cz = -82;
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45 });
    const floorMat = new THREE.MeshStandardMaterial({ map: textures.interiorTile, roughness: 0.52 });
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.58 });
    const monitorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.65,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
    });

    // Concrete Forecourt & Steps
    const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 18), floorMat);
    floor.position.set(0, 0.12, 0);
    floor.receiveShadow = true;
    g.add(floor);

    const step = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 2.2), stoneMat);
    step.position.set(0, 0.09, 9.8);
    g.add(step);

    // Exterior Walls (24 x 18, height 5.2m ground floor)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 0.7), stoneMat);
    backWall.position.set(0, 2.6, -8.65);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.2, 18), stoneMat);
    leftWall.position.set(-11.65, 2.6, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.2, 18), stoneMat);
    rightWall.position.set(11.65, 2.6, 0);
    g.add(backWall, leftWall, rightWall);

    // Front Wings + 5.2m wide Open Glass Portal
    for (const sx of [-1, 1]) {
      const fWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 5.2, 0.7), stoneMat);
      fWall.position.set(sx * 7.4, 2.6, 8.65);
      const blueStripe = new THREE.Mesh(new THREE.BoxGeometry(9.25, 0.55, 0.76), navyMat);
      blueStripe.position.set(sx * 7.4, 4.4, 8.65);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 0.76), glassMat);
      frontGlass.position.set(sx * 7.4, 2.4, 8.65);
      g.add(fWall, blueStripe, frontGlass);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.5, 0.75), navyMat);
    header.position.set(0, 4.45, 8.65);
    g.add(header);

    // Police HQ Sign Board
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 2.3),
      new THREE.MeshStandardMaterial({
        map: textures.signPolice,
        emissive: 0xffffff,
        emissiveMap: textures.signPolice,
        emissiveIntensity: 0.6,
      }),
    );
    sign.position.set(0, 6.2, 9.15);
    g.add(sign);

    // Second Floor Police Command + Rooftop Comms Mast
    const secondFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 18), stoneMat);
    secondFloor.position.set(0, 7.8, 0);
    secondFloor.castShadow = !isSoftwareGl;
    g.add(secondFloor);

    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.7, 18.5), navyMat);
    roofParapet.position.set(0, 10.75, 0);
    g.add(roofParapet);

    const commsMast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.28, 5.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 }),
    );
    commsMast.position.set(-7, 13.5, -4);
    g.add(commsMast);

    // Interior Warm Lights
    const lobbyLight = new THREE.PointLight(0xe0f2fe, 2.4, 24, 1.4);
    lobbyLight.position.set(0, 4.4, 0);
    g.add(lobbyLight);

    // Reception Desk (center)
    const recDesk = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.05, 1.2), navyMat);
    recDesk.position.set(0, 0.65, 2.5);
    const recTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.4), deskMat);
    recTop.position.set(0, 1.22, 2.5);
    g.add(recDesk, recTop);

    // Reception Police Officer NPC
    const deskOfficer = createCharacterModel(textures, {
      isPolice: true,
      castShadow: false,
    });
    deskOfficer.group.position.set(cx, 0.24, cz + 1.0);
    scene.add(deskOfficer.group);

    // West Wing Officer Desks with Monitors & Chairs
    for (let i = 0; i < 3; i++) {
      const dz = -4.8 + i * 3.8;
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 1.15), deskMat);
      desk.position.set(-7.2, 0.55, dz);
      const mon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.08), monitorMat);
      mon.position.set(-7.2, 1.22, dz - 0.25);
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.9, 0.6), navyMat);
      chair.position.set(-7.2, 0.58, dz + 0.95);
      g.add(desk, mon, chair);
    }

    // East Wing Glass Partitioned Briefing / Holding Room
    const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 11.5), glassMat);
    glassWall.position.set(5.2, 2.3, -2.5);
    const holdBench = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 4.2), deskMat);
    holdBench.position.set(9.8, 0.35, -3.5);
    g.add(glassWall, holdBench);

    g.position.set(cx, 0, cz);
    scene.add(g);

    // Hollow colliders so player can walk inside Police HQ lobby & rooms!
    colliders.push(
      { minX: cx - 12.1, maxX: cx - 11.2, minZ: cz - 9.1, maxZ: cz + 9.1, height: 11, kind: 'wall' },
      { minX: cx + 11.2, maxX: cx + 12.1, minZ: cz - 9.1, maxZ: cz + 9.1, height: 11, kind: 'wall' },
      { minX: cx - 12.1, maxX: cx + 12.1, minZ: cz - 9.1, maxZ: cz - 8.2, height: 11, kind: 'wall' },
      { minX: cx - 12.1, maxX: cx - 2.7, minZ: cz + 8.2, maxZ: cz + 9.1, height: 11, kind: 'wall' },
      { minX: cx + 2.7, maxX: cx + 12.1, minZ: cz + 8.2, maxZ: cz + 9.1, height: 11, kind: 'wall' },
      { minX: cx - 2.8, maxX: cx + 2.8, minZ: cz + 1.8, maxZ: cz + 3.2, height: 1.3, kind: 'prop' },
      { minX: cx + 5.0, maxX: cx + 5.4, minZ: cz - 8.2, maxZ: cz + 3.2, height: 4.5, kind: 'wall' },
    );
  };
  buildWalkablePoliceStation();

  // 9. SANAYEH PUBLIC PARK (Lush Grass, Fountain, Walkways, Benches, Trees) at cx = -36, cz = 136
  const buildSanayehPark = () => {
    const park = new THREE.Group();
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(52, 0.14, 52),
      new THREE.MeshStandardMaterial({ map: textures.parkGrass, roughness: 0.92 }),
    );
    lawn.position.y = 0.07;
    lawn.receiveShadow = true;
    park.add(lawn);

    const pathMat = new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.85 });
    const pathNS = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 52), pathMat);
    pathNS.position.y = 0.09;
    const pathEW = new THREE.Mesh(new THREE.BoxGeometry(52, 0.16, 4.6), pathMat);
    pathEW.position.y = 0.09;
    park.add(pathNS, pathEW);

    // Central Stone Fountain
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2d8c5, roughness: 0.7 });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.1,
      clearcoat: 0.9,
    });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 0.8, 20), stoneMat);
    basin.position.y = 0.45;
    const water = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.9, 0.72, 20), waterMat);
    water.position.y = 0.52;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 2.2, 12), stoneMat);
    spire.position.y = 1.25;
    park.add(basin, water, spire);

    park.position.set(-36, 0, 136);
    scene.add(park);
  };
  buildSanayehPark();

  // 9B. BADARO / VERDUN PARK (Grass, Walkways, Gazebo/Fountain) at cx = 32, cz = 278
  const buildBadaroPark = () => {
    const park = new THREE.Group();
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(46, 0.15, 50),
      new THREE.MeshStandardMaterial({ map: textures.parkGrass, roughness: 0.92 }),
    );
    lawn.position.y = 0.08;
    lawn.receiveShadow = true;
    park.add(lawn);

    const pathMat = new THREE.MeshStandardMaterial({ color: 0xd9ceba, roughness: 0.85 });
    const pathNS = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.17, 50), pathMat);
    pathNS.position.y = 0.1;
    const pathEW = new THREE.Mesh(new THREE.BoxGeometry(46, 0.17, 4.2), pathMat);
    pathEW.position.y = 0.1;
    park.add(pathNS, pathEW);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc9, roughness: 0.68 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xb4533c, roughness: 0.72 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 0.45, 16), stoneMat);
    base.position.y = 0.25;
    park.add(base);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.2, 8), stoneMat);
      col.position.set(Math.cos(a) * 3.1, 1.9, Math.sin(a) * 3.1);
      park.add(col);
    }
    const gazeboRoof = new THREE.Mesh(new THREE.ConeGeometry(4.3, 1.9, 12), domeMat);
    gazeboRoof.position.y = 4.3;
    park.add(gazeboRoof);

    park.position.set(32, 0, 278);
    scene.add(park);
  };
  buildBadaroPark();

  // Raised 3D City Sidewalk Curbs along City Blocks
  const curbMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    bumpMap: textures.stoneBump,
    bumpScale: 0.1,
    color: 0xd8cfc0,
    roughness: 0.84,
  });
  const blockCols: [number, number][] = [
    [-107, 46],
    [-36, 48],
    [32, 44],
    [93, 40],
  ];
  const blockRows: [number, number][] = [
    [-280, 48],
    [-215, 42],
    [-152, 46],
    [-85, 48],
    [-15, 48],
    [60, 56],
    [138, 52],
    [208, 46],
    [278, 52],
  ];
  for (const [bx, bw] of blockCols) {
    for (const [bz, bd] of blockRows) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.14, bd), curbMat);
      curb.position.set(bx, 0.07, bz);
      curb.receiveShadow = true;
      scene.add(curb);
    }
  }

  // 10. Varied Multi-Part Lebanese Buildings (Stepped Towers, Multi-Side Balconies, Solar Heaters, Arches, Signs)
  const balconyMat = new THREE.MeshStandardMaterial({ color: 0xede5d3, roughness: 0.76 });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.72,
    roughness: 0.32,
  });
  const roofTerracottaMat = new THREE.MeshStandardMaterial({
    color: 0xb95239,
    roughness: 0.76,
  });
  const acUnitMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.58 });
  const solarMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    metalness: 0.55,
    roughness: 0.18,
    clearcoat: 0.85,
  });
  const awningColors = [0xb91c1c, 0x047857, 0xb45309, 0x1d4ed8, 0x7c2d12];

  const addLebaneseBuilding = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    opts?: {
      facadeIdx?: number;
      glassTower?: boolean;
      shopSign?: THREE.CanvasTexture;
      terracottaRoof?: boolean;
      steppedTop?: boolean;
      balconies?: boolean;
    },
  ) => {
    const group = new THREE.Group();
    const baseY = groundHeightAt(cx, cz);

    const baseTex = opts?.glassTower
      ? textures.facadeGlassTower
      : textures.facades[(opts?.facadeIdx ?? 0) % textures.facades.length];
    const fTex = baseTex.clone();
    fTex.needsUpdate = true;
    const repX = Math.max(1, Math.round(w / 10));
    const repY = Math.max(1, Math.round(h / 12));
    fTex.repeat.set(repX, repY);

    const emTex = textures.facadeWindowEmissive.clone();
    emTex.needsUpdate = true;
    emTex.repeat.set(repX, repY);

    const wallMat = new THREE.MeshStandardMaterial({
      map: fTex,
      bumpMap: opts?.glassTower ? undefined : textures.stoneBump,
      bumpScale: opts?.glassTower ? 0 : 0.14,
      emissive: 0xffd28a,
      emissiveMap: emTex,
      emissiveIntensity: 0,
      roughness: opts?.glassTower ? 0.2 : 0.76,
      metalness: opts?.glassTower ? 0.5 : 0.04,
    });
    windowMaterials.push(wallMat);

    // Ground floor stone arcade podium & translucent reflective shopfront glass
    const podiumH = 3.8;
    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.55, podiumH, d + 0.55),
      balconyMat,
    );
    podium.position.y = podiumH / 2;
    podium.receiveShadow = true;
    group.add(podium);

    const shopInteriorMat = new THREE.MeshStandardMaterial({
      color: 0x26211d,
      emissive: 0xffcf82,
      emissiveIntensity: 0.08,
      roughness: 0.75,
    });
    windowMaterials.push(shopInteriorMat);

    const shopGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x9bd2f2,
      roughness: 0.08,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.58,
    });

    // Framed glass entrance & stone lintel hood
    const doorBackdrop = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.75, 0.12), shopInteriorMat);
    doorBackdrop.position.set(0, 1.4, d / 2 + 0.21);
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.7, 0.12), shopGlassMat);
    door.position.set(0, 1.4, d / 2 + 0.29);
    const doorHood = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 0.55), balconyMat);
    doorHood.position.set(0, 2.92, d / 2 + 0.38);
    group.add(doorBackdrop, door, doorHood);

    for (const sx of [-1, 1]) {
      if (w >= 16) {
        const winBack = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.24, 2.08, 0.1),
          shopInteriorMat,
        );
        winBack.position.set(sx * (w * 0.31), 1.45, d / 2 + 0.21);
        const shopWin = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.24, 2.05, 0.1),
          shopGlassMat,
        );
        shopWin.position.set(sx * (w * 0.31), 1.45, d / 2 + 0.29);
        const sill = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.26, 0.16, 0.32),
          balconyMat,
        );
        sill.position.set(sx * (w * 0.31), 0.42, d / 2 + 0.32);
        group.add(winBack, shopWin, sill);
      }
    }

    // Horizontal stone cornice band above ground podium
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.85, 0.36, d + 0.85),
      balconyMat,
    );
    cornice.position.y = podiumH + 0.12;
    group.add(cornice);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = h / 2;
    body.castShadow = !isSoftwareGl;
    body.receiveShadow = true;
    group.add(body);

    // Corner limestone pilasters + vertical architectural fins on glass towers
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pilaster = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, h, 0.75),
          balconyMat,
        );
        pilaster.position.set(sx * (w / 2 - 0.18), h / 2, sz * (d / 2 - 0.18));
        group.add(pilaster);
      }
    }
    if (opts?.glassTower) {
      const finMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        metalness: 0.65,
        roughness: 0.28,
      });
      for (let fx = -w * 0.32; fx <= w * 0.32 + 0.1; fx += w * 0.32) {
        const finF = new THREE.Mesh(new THREE.BoxGeometry(0.24, h - 3.6, 0.36), finMat);
        finF.position.set(fx, h / 2 + 1.8, d / 2 + 0.12);
        const finB = finF.clone();
        finB.position.z = -d / 2 - 0.12;
        group.add(finF, finB);
      }
    }

    if (opts?.terracottaRoof) {
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(w, d) * 0.76, 4.1, 4),
        roofTerracottaMat,
      );
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
      roof.position.y = h + 2.05;
      roof.castShadow = !isSoftwareGl;
      group.add(roof);
    } else if (opts?.steppedTop) {
      const pent = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.68, 4.6, d * 0.68),
        wallMat,
      );
      pent.position.y = h + 2.3;
      pent.castShadow = !isSoftwareGl;
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.72, 0.55, d * 0.72),
        balconyMat,
      );
      crown.position.y = h + 4.7;
      group.add(pent, crown);
    } else {
      const parapet = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.65, 0.9, d + 0.65),
        balconyMat,
      );
      parapet.position.y = h + 0.45;
      group.add(parapet);

      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 1.5, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 }),
      );
      tank.position.set(w * 0.22, h + 1.25, -d * 0.2);

      // Lebanese rooftop solar water heater panel
      const solar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.4), solarMat);
      solar.position.set(-w * 0.2, h + 1.15, 0);
      solar.rotation.x = 0.45;
      group.add(tank, solar);
    }

    if (!opts?.glassTower && opts?.balconies !== false && h >= 10) {
      const floors = Math.min(4, Math.floor((h - 3) / 4.2));
      for (let f = 1; f <= floors; f++) {
        const by = f * 4.1;
        // Front balcony
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.56, 0.28, 1.38),
          balconyMat,
        );
        slab.position.set(0, by, d / 2 + 0.62);
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.54, 0.82, 0.08),
          railMat,
        );
        rail.position.set(0, by + 0.46, d / 2 + 1.25);
        group.add(slab, rail);

        // Side balcony on alternating floors for genuine 3D facade relief
        if (f % 2 === 0 && d >= 16) {
          const sSlab = new THREE.Mesh(
            new THREE.BoxGeometry(1.25, 0.26, d * 0.46),
            balconyMat,
          );
          sSlab.position.set(w / 2 + 0.55, by, 0);
          const sRail = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.8, d * 0.44),
            railMat,
          );
          sRail.position.set(w / 2 + 1.12, by + 0.45, 0);
          group.add(sSlab, sRail);
        }

        if (f % 2 === 1) {
          const ac = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.35), acUnitMat);
          ac.position.set(w * 0.36, by + 1.1, d / 2 + 0.22);
          group.add(ac);
        }
      }
    }

    if (opts?.shopSign) {
      const awningColor =
        awningColors[Math.abs(Math.round(cx + cz)) % awningColors.length];
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.78, 0.24, 2.0),
        new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.68 }),
      );
      awning.position.set(0, 3.45, d / 2 + 0.96);
      awning.rotation.x = 0.24;
      group.add(awning);

      const signBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(w * 0.74, 8.8), 2.1),
        new THREE.MeshStandardMaterial({
          map: opts.shopSign,
          emissive: 0xffffff,
          emissiveMap: opts.shopSign,
          emissiveIntensity: 0.45,
          roughness: 0.4,
        }),
      );
      signBoard.position.set(0, 4.65, d / 2 + 0.3);
      group.add(signBoard);
    }

    group.position.set(cx, baseY, cz);
    scene.add(group);

    colliders.push({
      minX: cx - w / 2 - 0.35,
      maxX: cx + w / 2 + 0.35,
      minZ: cz - d / 2 - 0.35,
      maxZ: cz + d / 2 + 0.35,
      height: h,
      kind: 'building',
    });
  };

  // City Grid Blocks (leaving Armory (-46,-22), Police HQ (34,-82), Sanayeh Park (-36,136), Badaro Park (32,278))
  const cityBlocks: {
    cx: number;
    cz: number;
    w: number;
    d: number;
    h: number;
    facadeIdx: number;
    glassTower?: boolean;
    terracottaRoof?: boolean;
    steppedTop?: boolean;
    shopSign?: THREE.CanvasTexture;
  }[] = [
    // Solidere & North Marina Bay (z = -280)
    { cx: -106, cz: -280, w: 22, d: 22, h: 32, facadeIdx: 6, glassTower: true, steppedTop: true, shopSign: textures.signMarina },
    { cx: -36, cz: -280, w: 24, d: 22, h: 30, facadeIdx: 1, glassTower: true },
    { cx: 34, cz: -280, w: 24, d: 22, h: 27, facadeIdx: 0, steppedTop: true },
    { cx: 92, cz: -280, w: 22, d: 22, h: 22, facadeIdx: 4 },

    // Marina & Waterfront (z = -215)
    { cx: -106, cz: -215, w: 22, d: 20, h: 28, facadeIdx: 0, glassTower: true, shopSign: textures.signMarina },
    { cx: -36, cz: -215, w: 24, d: 20, h: 26, facadeIdx: 1, glassTower: true, steppedTop: true },
    { cx: 34, cz: -215, w: 24, d: 20, h: 24, facadeIdx: 6, steppedTop: true },
    { cx: 92, cz: -215, w: 22, d: 20, h: 20, facadeIdx: 4 },

    // Downtown Beirut
    { cx: -106, cz: -155, w: 24, d: 22, h: 24, facadeIdx: 1, steppedTop: true },
    { cx: -38, cz: -156, w: 24, d: 22, h: 20, facadeIdx: 6 },
    { cx: 34, cz: -156, w: 24, d: 22, h: 22, facadeIdx: 0, steppedTop: true },
    { cx: 92, cz: -156, w: 22, d: 22, h: 18, facadeIdx: 4 },

    { cx: -106, cz: -84, w: 22, d: 22, h: 22, facadeIdx: 0, glassTower: true },
    { cx: -36, cz: -84, w: 24, d: 22, h: 18, facadeIdx: 1, shopSign: textures.signCafe },
    // Police HQ sits at (34, -82)
    { cx: 92, cz: -84, w: 22, d: 22, h: 16, facadeIdx: 7 },

    // Hamra Commercial (Armory sits at (-46, -22))
    { cx: -106, cz: -16, w: 20, d: 20, h: 17, facadeIdx: 0, shopSign: textures.signCorniche },
    { cx: -18, cz: -18, w: 16, d: 18, h: 15, facadeIdx: 6, shopSign: textures.signHamra },
    { cx: -106, cz: 58, w: 22, d: 24, h: 16, facadeIdx: 1, shopSign: textures.signHamra },
    { cx: -52, cz: 52, w: 20, d: 18, h: 15, facadeIdx: 0, shopSign: textures.signCafe },
    { cx: -20, cz: 52, w: 20, d: 18, h: 14, facadeIdx: 2, shopSign: textures.signGarage },
    { cx: -38, cz: 78, w: 26, d: 14, h: 18, facadeIdx: 5, steppedTop: true },

    // Raouche & South Hamra (Sanayeh Park sits at (-36, 136))
    { cx: -106, cz: 136, w: 22, d: 22, h: 19, facadeIdx: 1, shopSign: textures.signBakery },
    { cx: -106, cz: 208, w: 22, d: 20, h: 18, facadeIdx: 4 },
    { cx: -36, cz: 208, w: 24, d: 20, h: 15, facadeIdx: 5, terracottaRoof: true },

    // Achrafieh & Gemmayzeh Residential
    { cx: 32, cz: -16, w: 20, d: 18, h: 14, facadeIdx: 2, terracottaRoof: true },
    { cx: 92, cz: -16, w: 20, d: 18, h: 15, facadeIdx: 4, terracottaRoof: true },
    { cx: 32, cz: 58, w: 22, d: 22, h: 13, facadeIdx: 3, terracottaRoof: true, shopSign: textures.signBakery },
    { cx: 92, cz: 58, w: 20, d: 20, h: 14, facadeIdx: 7, terracottaRoof: true },
    { cx: 32, cz: 136, w: 20, d: 20, h: 12, facadeIdx: 2, terracottaRoof: true },
    { cx: 92, cz: 136, w: 18, d: 18, h: 13, facadeIdx: 3, shopSign: textures.signGarage },
    { cx: 32, cz: 208, w: 20, d: 18, h: 12, facadeIdx: 4, terracottaRoof: true },
    { cx: 92, cz: 208, w: 20, d: 18, h: 13, facadeIdx: 2, terracottaRoof: true },

    // Verdun Luxury District & Badaro (z = 278, Badaro Park at (32, 278))
    { cx: -106, cz: 278, w: 22, d: 22, h: 24, facadeIdx: 6, glassTower: true, steppedTop: true },
    { cx: -36, cz: 274, w: 24, d: 20, h: 19, facadeIdx: 0, steppedTop: true, shopSign: textures.signVerdun },
    { cx: 92, cz: 278, w: 22, d: 22, h: 16, facadeIdx: 7, terracottaRoof: true },
  ];

  cityBlocks.forEach((b) =>
    addLebaneseBuilding(b.cx, b.cz, b.w, b.d, b.h, {
      facadeIdx: b.facadeIdx,
      glassTower: b.glassTower,
      terracottaRoof: b.terracottaRoof,
      steppedTop: b.steppedTop,
      shopSign: b.shopSign,
    }),
  );

  // 11. Gas Station Canopies & Fuel Pumps
  const buildGasStation = (x: number, z: number) => {
    const g = new THREE.Group();
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.35 });

    const roof = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.7, 7.5), canopyMat);
    roof.position.y = 4.6;
    roof.castShadow = !isSoftwareGl;
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.25, 7.6), trimMat);
    fascia.position.y = 4.35;
    g.add(roof, fascia);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 1.4),
      new THREE.MeshStandardMaterial({
        map: textures.signGas,
        emissive: 0xffffff,
        emissiveMap: textures.signGas,
        emissiveIntensity: 0.5,
      }),
    );
    sign.position.set(0, 5.2, 3.82);
    g.add(sign);

    for (const sx of [-4, 4]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 4.4, 8), pillarMat);
      p.position.set(sx, 2.2, 0);
      g.add(p);
    }
    for (const px of [-1.8, 1.8]) {
      const pump = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.7, 0.7),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }),
      );
      pump.position.set(px, 0.85, 0);
      g.add(pump);
    }

    g.position.set(x, groundHeightAt(x, z), z);
    scene.add(g);
  };
  buildGasStation(-122, -32);
  buildGasStation(108, 114);

  // 11B. Beirut Street Billboards (Corniche, Downtown, Verdun)
  const buildBillboard = (
    x: number,
    z: number,
    rotY: number,
    tex: THREE.CanvasTexture,
  ) => {
    const bb = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.72,
      roughness: 0.32,
    });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 7.6, 10), steelMat);
    post.position.y = 3.8;
    post.castShadow = !isSoftwareGl;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.4, 0.38), steelMat);
    frame.position.y = 8.4;
    frame.castShadow = !isSoftwareGl;
    const boardMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.22,
      roughness: 0.38,
    });
    windowMaterials.push(boardMat);
    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.0), boardMat);
    frontFace.position.set(0, 8.4, 0.21);
    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.0), boardMat);
    backFace.position.set(0, 8.4, -0.21);
    backFace.rotation.y = Math.PI;
    bb.add(post, frame, frontFace, backFace);

    // Top billboard spotlights
    for (const lx of [-2.4, 2.4]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.7), steelMat);
      arm.position.set(lx, 10.65, 0.45);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.25), steelMat);
      hood.position.set(lx, 10.62, 0.78);
      bb.add(arm, hood);
    }

    bb.position.set(x, groundHeightAt(x, z), z);
    bb.rotation.y = rotY;
    scene.add(bb);
    colliders.push({
      minX: x - 0.55,
      maxX: x + 0.55,
      minZ: z - 0.55,
      maxZ: z + 0.55,
      height: 8,
      kind: 'prop',
    });
  };
  buildBillboard(-163, -85, Math.PI * 0.44, textures.billboardCedar);
  buildBillboard(76, -135, -Math.PI * 0.26, textures.billboardMotors);
  buildBillboard(-16, 254, Math.PI * 0.78, textures.billboardCoffee);

  // Café Outdoor Tables & Umbrellas
  const addCafePatio = (x: number, z: number) => {
    const patio = new THREE.Group();
    const umbrellaMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
    const tableMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });

    for (let i = 0; i < 2; i++) {
      const ox = (i - 0.5) * 3.4;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 12), tableMat);
      top.position.set(ox, 0.75, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), poleMat);
      leg.position.set(ox, 0.38, 0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), poleMat);
      pole.position.set(ox, 1.4, 0);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.55, 8), umbrellaMat);
      canopy.position.set(ox, 2.55, 0);
      patio.add(top, leg, pole, canopy);
    }
    patio.position.set(x, 0, z);
    scene.add(patio);
  };
  addCafePatio(-52, 37);
  addCafePatio(-122, 114);

  // Mountain Overlook Terrace Platform
  const overlookY = groundHeightAt(298, -55);
  const overlookDeck = new THREE.Mesh(
    new THREE.BoxGeometry(16, 1.2, 22),
    new THREE.MeshStandardMaterial({ color: 0x8b6f4e, roughness: 0.78 }),
  );
  overlookDeck.position.set(300, overlookY + 0.4, -55);
  overlookDeck.receiveShadow = true;
  scene.add(overlookDeck);

  // 12. Road-Safe Clearance Helper & Organic Trees + Benches + Mountain Boulders
  const isClearPropPosition = (
    x: number,
    z: number,
    roadClearance = 3.2,
    buildingClearance = 2.4,
  ): boolean => {
    if (isPointOnRoad(x, z, roadClearance)) return false;
    for (const box of colliders) {
      if (
        x >= box.minX - buildingClearance &&
        x <= box.maxX + buildingClearance &&
        z >= box.minZ - buildingClearance &&
        z <= box.maxZ + buildingClearance
      ) {
        return false;
      }
    }
    for (const hp of HELIPADS) {
      if (Math.hypot(x - hp.x, z - hp.z) < 11) return false;
    }
    for (const spot of INTERACT_SPOTS) {
      if (Math.hypot(x - spot.x, z - spot.z) < 5.5) return false;
    }
    return true;
  };

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  const { trunkGeo: palmTrunkGeo, crownGeo: palmCrownGeo } = buildOrganicPalmGeometries();
  const rawPalms: [number, number][] = [];
  for (let z = -310; z <= 310; z += 18) {
    rawPalms.push([-159, z]);
  }
  for (let x = -115; x <= 105; x += 28) {
    rawPalms.push([x, -108], [x, -132], [x, -234], [x, -303], [x, 252]);
  }
  rawPalms.push([-60, 9], [-18, 9], [45, 9], [-55, 117], [-17, 117], [-55, 155], [-17, 155]);
  const palmPositions = rawPalms.filter(([px, pz]) => isClearPropPosition(px, pz, 2.2, 2.0));

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a5c3e, roughness: 0.92 });
  const palmCrownMat = new THREE.MeshStandardMaterial({ color: 0x357a3c, roughness: 0.74 });
  const palmTrunks = new THREE.InstancedMesh(palmTrunkGeo, trunkMat, palmPositions.length);
  const palmCrowns = new THREE.InstancedMesh(palmCrownGeo, palmCrownMat, palmPositions.length);
  palmTrunks.castShadow = !isSoftwareGl;
  palmCrowns.castShadow = !isSoftwareGl;

  palmPositions.forEach(([px, pz], idx) => {
    const py = groundHeightAt(px, pz);
    const s = 0.88 + ((idx * 17) % 10) * 0.025;
    dummy.position.set(px, py, pz);
    dummy.rotation.set(0, (idx * 1.1) % (Math.PI * 2), 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    palmTrunks.setMatrixAt(idx, dummy.matrix);
    palmCrowns.setMatrixAt(idx, dummy.matrix);
    tint.setHex(0x357a3c).offsetHSL(0, 0, ((idx % 5) - 2) * 0.03);
    palmCrowns.setColorAt(idx, tint);
  });
  palmTrunks.instanceMatrix.needsUpdate = true;
  palmCrowns.instanceMatrix.needsUpdate = true;
  if (palmCrowns.instanceColor) palmCrowns.instanceColor.needsUpdate = true;
  palmTrunks.computeBoundingSphere();
  palmCrowns.computeBoundingSphere();
  scene.add(palmTrunks, palmCrowns);

  // Broadleaf Park & Avenue Trees (Sanayeh + Badaro + Sidewalk Boulevards)
  const { trunkGeo: blTrunkGeo, crownGeo: blCrownGeo } = buildBroadleafGeometries();
  const rawBroadleaf: [number, number][] = [
    [-46, 126],
    [-26, 126],
    [-46, 146],
    [-26, 146],
    [-55, 136],
    [-17, 136],
    [20, 266],
    [44, 266],
    [20, 290],
    [44, 290],
    [16, 278],
    [48, 278],
    [-85, 32],
    [-12, 65],
    [16, 40],
    [48, 86],
    [48, 160],
    [80, -35],
    [16, -65],
    [-86, -65],
    [-86, 200],
    [48, 208],
  ];
  const broadleafPositions = rawBroadleaf.filter(([bx, bz]) =>
    isClearPropPosition(bx, bz, 2.5, 2.2),
  );
  const blCrownMat = new THREE.MeshStandardMaterial({ color: 0x3b7d39, roughness: 0.82 });
  const blTrunks = new THREE.InstancedMesh(blTrunkGeo, trunkMat, broadleafPositions.length);
  const blCrowns = new THREE.InstancedMesh(blCrownGeo, blCrownMat, broadleafPositions.length);
  blTrunks.castShadow = !isSoftwareGl;
  blCrowns.castShadow = !isSoftwareGl;

  broadleafPositions.forEach(([bx, bz], idx) => {
    const by = groundHeightAt(bx, bz);
    const s = 0.86 + ((idx * 13) % 9) * 0.035;
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, idx * 0.8, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    blTrunks.setMatrixAt(idx, dummy.matrix);
    blCrowns.setMatrixAt(idx, dummy.matrix);
    tint.setHex(0x3b7d39).offsetHSL(0, 0, ((idx % 4) - 1.5) * 0.04);
    blCrowns.setColorAt(idx, tint);
  });
  blTrunks.instanceMatrix.needsUpdate = true;
  blCrowns.instanceMatrix.needsUpdate = true;
  if (blCrowns.instanceColor) blCrowns.instanceColor.needsUpdate = true;
  blTrunks.computeBoundingSphere();
  blCrowns.computeBoundingSphere();
  scene.add(blTrunks, blCrowns);

  // Mountain Umbrella Pines & Cedar Groves (strictly clear of Mountain Roads & Helipads)
  const { trunkGeo: pineTrunkGeo, crownGeo: pineCrownGeo } = buildUmbrellaPineGeometries();
  const pinePositions: [number, number][] = [];
  for (let i = 0; i < 88; i++) {
    const px = 148 + ((i * 43) % 270);
    const pz = -280 + ((i * 89) % 560);
    if (!isClearPropPosition(px, pz, 4.5, 2.0)) continue;
    pinePositions.push([px, pz]);
  }
  if (pinePositions.length > 0) {
    const pineTopMat = new THREE.MeshStandardMaterial({ color: 0x326b3e, roughness: 0.84 });
    const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, pinePositions.length);
    const pineTops = new THREE.InstancedMesh(pineCrownGeo, pineTopMat, pinePositions.length);
    pinePositions.forEach(([px, pz], idx) => {
      const py = groundHeightAt(px, pz);
      const s = 0.85 + ((idx * 13) % 10) * 0.035;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(0, idx, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      pineTrunks.setMatrixAt(idx, dummy.matrix);
      pineTops.setMatrixAt(idx, dummy.matrix);
      tint.setHex(0x326b3e).offsetHSL(0, 0, ((idx % 5) - 2) * 0.03);
      pineTops.setColorAt(idx, tint);
    });
    pineTrunks.instanceMatrix.needsUpdate = true;
    pineTops.instanceMatrix.needsUpdate = true;
    if (pineTops.instanceColor) pineTops.instanceColor.needsUpdate = true;
    pineTrunks.computeBoundingSphere();
    pineTops.computeBoundingSphere();
    scene.add(pineTrunks, pineTops);
  }

  // Sculpted Mountain Limestone Outcrops & Boulders (adds rich natural mountain detail)
  const boulderGeo = new THREE.DodecahedronGeometry(2.6, 1);
  boulderGeo.scale(1.35, 0.72, 1.05);
  const boulderMat = new THREE.MeshStandardMaterial({
    color: 0xcbb99f,
    roughness: 0.9,
    metalness: 0.02,
  });
  const boulderSpots: [number, number][] = [];
  for (let i = 0; i < 64; i++) {
    const rx = 152 + ((i * 53) % 265);
    const rz = -290 + ((i * 97) % 580);
    if (!isClearPropPosition(rx, rz, 5.2, 2.0)) continue;
    boulderSpots.push([rx, rz]);
  }
  if (boulderSpots.length > 0) {
    const boulders = new THREE.InstancedMesh(boulderGeo, boulderMat, boulderSpots.length);
    boulderSpots.forEach(([rx, rz], idx) => {
      const ry = groundHeightAt(rx, rz);
      const s = 0.7 + ((idx * 11) % 8) * 0.24;
      dummy.position.set(rx, ry + s * 0.35, rz);
      dummy.rotation.set((idx % 3) * 0.25, idx * 0.9, (idx % 4) * 0.15);
      dummy.scale.set(s, s * 0.85, s);
      dummy.updateMatrix();
      boulders.setMatrixAt(idx, dummy.matrix);
      tint.setHex(0xcbb99f).offsetHSL(0, 0, ((idx % 4) - 1.5) * 0.04);
      boulders.setColorAt(idx, tint);
    });
    boulders.instanceMatrix.needsUpdate = true;
    if (boulders.instanceColor) boulders.instanceColor.needsUpdate = true;
    boulders.computeBoundingSphere();
    scene.add(boulders);
  }

  // Park & Corniche Wooden Benches (Instanced & road-safe)
  const benchSeatGeo = ensureNonIndexed(new THREE.BoxGeometry(1.9, 0.14, 0.65));
  benchSeatGeo.translate(0, 0.45, 0);
  const benchBackGeo = ensureNonIndexed(new THREE.BoxGeometry(1.9, 0.45, 0.12));
  benchBackGeo.translate(0, 0.72, -0.26);
  const benchGeo = mergeGeometries([benchSeatGeo, benchBackGeo], false);
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.72 });
  const rawBenches: [number, number, number][] = [
    [-41, 130, 0],
    [-31, 130, 0],
    [-41, 142, Math.PI],
    [-31, 142, Math.PI],
    [26, 272, 0],
    [38, 272, 0],
    [-162, -160, Math.PI / 2],
    [-162, -40, Math.PI / 2],
    [-162, 25, Math.PI / 2],
    [-162, 95, Math.PI / 2],
    [-162, 165, Math.PI / 2],
    [-162, 260, Math.PI / 2],
  ];
  const benchSpots = rawBenches.filter(([bx, bz]) => isClearPropPosition(bx, bz, 1.5, 1.0));
  const benches = new THREE.InstancedMesh(benchGeo, benchMat, benchSpots.length);
  benchSpots.forEach(([bx, bz, rot], idx) => {
    dummy.position.set(bx, groundHeightAt(bx, bz), bz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benches.setMatrixAt(idx, dummy.matrix);
  });
  benches.instanceMatrix.needsUpdate = true;
  benches.computeBoundingSphere();
  scene.add(benches);

  // Street Lamps (cantilevered arms + night glow pools, verified road-clear)
  const rawLamps: [number, number, number][] = [];
  for (let z = -305; z <= 305; z += 36) {
    rawLamps.push([-132, z, Math.PI], [-9, z, 0]);
  }
  for (let x = -110; x <= 105; x += 36) {
    rawLamps.push(
      [x, 29, Math.PI / 2],
      [x, -110, Math.PI / 2],
      [x, -234, Math.PI / 2],
      [x, 250, Math.PI / 2],
    );
  }
  const lampPositions = rawLamps.filter(([lx, lz]) => isClearPropPosition(lx, lz, 1.0, 0.8));
  const poleShaft = ensureNonIndexed(new THREE.CylinderGeometry(0.08, 0.14, 5.7, 6));
  poleShaft.translate(0, 2.85, 0);
  const poleArm = ensureNonIndexed(new THREE.BoxGeometry(1.45, 0.1, 0.1));
  poleArm.rotateZ(0.12);
  poleArm.translate(0.68, 5.66, 0);
  const poleHead = ensureNonIndexed(new THREE.BoxGeometry(0.62, 0.14, 0.26));
  poleHead.translate(1.36, 5.78, 0);
  const poleGeo = mergeGeometries([poleShaft, poleArm, poleHead], false);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x27303f, metalness: 0.65, roughness: 0.36 });

  const bulbGeo = new THREE.BoxGeometry(0.5, 0.08, 0.2);
  bulbGeo.translate(1.36, 5.68, 0);
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffc864,
    emissiveIntensity: 0.7,
  });

  const lampGlowGeo = new THREE.CircleGeometry(4.4, 14);
  lampGlowGeo.rotateX(-Math.PI / 2);
  lampGlowGeo.translate(1.36, 0.12, 0);
  const lampGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffd28a,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const lampPoles = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const lampBulbs = new THREE.InstancedMesh(bulbGeo, lampBulbMat, lampPositions.length);
  const lampGlows = new THREE.InstancedMesh(lampGlowGeo, lampGlowMat, lampPositions.length);
  lampPositions.forEach(([lx, lz, rot], idx) => {
    const ly = groundHeightAt(lx, lz);
    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampPoles.setMatrixAt(idx, dummy.matrix);
    lampBulbs.setMatrixAt(idx, dummy.matrix);
    lampGlows.setMatrixAt(idx, dummy.matrix);
  });
  lampPoles.instanceMatrix.needsUpdate = true;
  lampBulbs.instanceMatrix.needsUpdate = true;
  lampGlows.instanceMatrix.needsUpdate = true;
  lampPoles.computeBoundingSphere();
  lampBulbs.computeBoundingSphere();
  lampGlows.computeBoundingSphere();
  scene.add(lampPoles, lampBulbs, lampGlows);

  // Sidewalk Steel Bollards along Hamra & Downtown Curbs
  const rawBollards: [number, number][] = [];
  for (let x = -64; x <= -12; x += 6.5) {
    rawBollards.push([x, 12.2], [x, 27.8]);
  }
  for (let z = -168; z <= -130; z += 7.5) {
    rawBollards.push([-8.5, z], [8.5, z]);
  }
  const bollardPositions = rawBollards.filter(([bx, bz]) => isClearPropPosition(bx, bz, 0.65, 0.7));
  if (bollardPositions.length > 0) {
    const bolShaft = ensureNonIndexed(new THREE.CylinderGeometry(0.08, 0.1, 0.78, 8));
    bolShaft.translate(0, 0.39, 0);
    const bolCap = ensureNonIndexed(new THREE.SphereGeometry(0.082, 8, 6));
    bolCap.translate(0, 0.79, 0);
    const bolGeo = mergeGeometries([bolShaft, bolCap], false);
    const bolMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const bollards = new THREE.InstancedMesh(bolGeo, bolMat, bollardPositions.length);
    bollardPositions.forEach(([bx, bz], idx) => {
      dummy.position.set(bx, groundHeightAt(bx, bz), bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bollards.setMatrixAt(idx, dummy.matrix);
    });
    bollards.instanceMatrix.needsUpdate = true;
    bollards.computeBoundingSphere();
    scene.add(bollards);
  }

  // 13. Interactive Spot Beacons
  const spotBeacons = new Map<string, THREE.Mesh>();
  INTERACT_SPOTS.forEach((spot: InteractSpot) => {
    const color =
      spot.kind === 'cafe'
        ? 0x10b981
        : spot.kind === 'garage'
          ? 0x38bdf8
          : spot.kind === 'weapon_shop'
            ? 0xef4444
            : spot.kind === 'police_station'
              ? 0x60a5fa
              : spot.kind === 'gas_station'
                ? 0xa3e635
                : 0xf59e0b;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.05, 24),
      new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(spot.x, groundHeightAt(spot.x, spot.z) + 0.22, spot.z);
    scene.add(ring);
    spotBeacons.set(spot.id, ring);
  });

  // 14. Active Mission Waypoint Beacon + Spinning Collectible Briefcase Mesh
  const missionBeacon = new THREE.Group();
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.8, 30, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beam.position.y = 15;
  const missionBeaconRing = new THREE.Mesh(
    new THREE.RingGeometry(3.4, 4.4, 32),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    }),
  );
  missionBeaconRing.rotation.x = -Math.PI / 2;
  missionBeaconRing.position.y = 0.25;
  missionBeacon.add(beam, missionBeaconRing);
  missionBeacon.visible = false;
  scene.add(missionBeacon);

  const collectibleMesh = new THREE.Group();
  const caseBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.65, 0.35),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      metalness: 0.6,
      roughness: 0.25,
    }),
  );
  const caseHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.14, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b }),
  );
  caseHandle.position.y = 0.38;
  collectibleMesh.add(caseBody, caseHandle);
  collectibleMesh.visible = false;
  scene.add(collectibleMesh);

  // 15. Custom Map Destination Waypoint Beacon (Cyan GPS Column)
  const waypointBeacon = new THREE.Group();
  const wpBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.25, 36, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  wpBeam.position.y = 18;
  const waypointBeaconRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.5, 28),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    }),
  );
  waypointBeaconRing.rotation.x = -Math.PI / 2;
  waypointBeaconRing.position.y = 0.28;
  waypointBeacon.add(wpBeam, waypointBeaconRing);
  waypointBeacon.visible = false;
  scene.add(waypointBeacon);

  // 16. Helipads (Hamra-Corniche, Beirut Marina, Mountain Overlook)
  const padMat = new THREE.MeshStandardMaterial({
    map: textures.helipad,
    roughness: 0.78,
  });
  const padRimMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.7,
  });
  const padLightMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.2,
  });
  HELIPADS.forEach((hp) => {
    const py = groundHeightAt(hp.x, hp.z);
    const padGroup = new THREE.Group();
    padGroup.position.set(hp.x, py, hp.z);

    const concreteBase = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 9.2, 0.32, 24),
      padRimMat,
    );
    concreteBase.position.y = 0.16;
    concreteBase.receiveShadow = true;

    const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 13.5), padMat);
    topPlate.rotation.x = -Math.PI / 2;
    topPlate.position.y = 0.34;
    topPlate.receiveShadow = true;
    padGroup.add(concreteBase, topPlate);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.32), padLightMat);
      l.position.set(Math.cos(a) * 7.8, 0.38, Math.sin(a) * 7.8);
      padGroup.add(l);
    }
    scene.add(padGroup);
  });

  // 17. City Parking Lots (Hamra West, Downtown East, Marina North, Verdun)
  const lotMat = new THREE.MeshStandardMaterial({
    map: textures.parkingLot,
    roughness: 0.88,
  });
  const parkingLots: [number, number, number, number][] = [
    [-108, 38, 22, 16],
    [34, -137, 20, 11],
    [-108, -258, 22, 14],
    [-36, 256, 22, 14],
  ];
  parkingLots.forEach(([px, pz, pw, pd]) => {
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), lotMat);
    lot.rotation.x = -Math.PI / 2;
    lot.position.set(px, groundHeightAt(px, pz) + 0.15, pz);
    lot.receiveShadow = true;
    scene.add(lot);
  });

  // 18. Outdoor Café Umbrellas & Tables (Hamra Café & Raouche Bakery)
  const umbrellaColors = [0xdc2626, 0x059669, 0xd97706, 0x0284c7];
  const cafeZones: [number, number][] = [
    [-55, 37],
    [-50, 37],
    [-123, 113],
    [-118, 113],
  ];
  cafeZones.forEach(([cx, cz], idx) => {
    const g = new THREE.Group();
    const cy = groundHeightAt(cx, cz);
    g.position.set(cx, cy, cz);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 2.35, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155 }),
    );
    pole.position.y = 1.18;
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.7, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 }),
    );
    table.position.y = 0.78;
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 0.55, 8),
      new THREE.MeshStandardMaterial({
        color: umbrellaColors[idx % umbrellaColors.length],
        roughness: 0.7,
      }),
    );
    canopy.position.y = 2.45;
    g.add(pole, table, canopy);
    scene.add(g);
  });

  // 19. Subtle Gang Turf Territory Markers on Ground
  GANG_ZONES.forEach((gz) => {
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(gz.radius - 0.8, gz.radius, 48),
      new THREE.MeshBasicMaterial({
        color: gz.colorHex,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.set(gz.centerX, groundHeightAt(gz.centerX, gz.centerZ) + 0.09, gz.centerZ);
    scene.add(marker);
  });

  const applyTimeOfDay = (
    mode: TimeOfDay,
    targetScene: THREE.Scene,
    sunLight: THREE.DirectionalLight,
    hemiLight: THREE.HemisphereLight,
  ) => {
    if (mode === 'sunrise') {
      skyUniforms.uTopColor.value.setHex(0x3a70b2);
      skyUniforms.uHorizonColor.value.setHex(0xf6b08a);
      skyUniforms.uSunColor.value.setHex(0xffd296);
      skyUniforms.uCloudColor.value.setHex(0xffe4cc);
      skyUniforms.uSunDir.value.set(0.82, 0.18, -0.32).normalize();
      skyUniforms.uNightFactor.value = 0.08;

      (targetScene.fog as THREE.FogExp2).color.setHex(0xe0aa8e);
      sunLight.color.setHex(0xffc99e);
      sunLight.intensity = 1.68;
      hemiLight.color.setHex(0xfde0c4);
      hemiLight.groundColor.setHex(0x7c6858);
      hemiLight.intensity = 0.68;
      lampBulbMat.emissiveIntensity = 1.2;
      lampGlowMat.opacity = 0.08;
      windowMaterials.forEach((m) => (m.emissiveIntensity = 0.2));
    } else if (mode === 'day') {
      skyUniforms.uTopColor.value.setHex(0x2869b0);
      skyUniforms.uHorizonColor.value.setHex(0xc7e0f4);
      skyUniforms.uSunColor.value.setHex(0xfff1c9);
      skyUniforms.uCloudColor.value.setHex(0xffffff);
      skyUniforms.uSunDir.value.set(-0.45, 0.58, 0.42).normalize();
      skyUniforms.uNightFactor.value = 0;

      (targetScene.fog as THREE.FogExp2).color.setHex(0xcfe2f0);
      sunLight.color.setHex(0xfff1d6);
      sunLight.intensity = 1.85;
      hemiLight.color.setHex(0xbbe0ff);
      hemiLight.groundColor.setHex(0x9b876a);
      hemiLight.intensity = 0.72;
      lampBulbMat.emissiveIntensity = 0.4;
      lampGlowMat.opacity = 0;
      windowMaterials.forEach((m) => (m.emissiveIntensity = 0));
    } else if (mode === 'sunset') {
      skyUniforms.uTopColor.value.setHex(0x3b2c68);
      skyUniforms.uHorizonColor.value.setHex(0xf59e62);
      skyUniforms.uSunColor.value.setHex(0xffb454);
      skyUniforms.uCloudColor.value.setHex(0xffc99e);
      skyUniforms.uSunDir.value.set(-0.85, 0.16, 0.25).normalize();
      skyUniforms.uNightFactor.value = 0.2;

      (targetScene.fog as THREE.FogExp2).color.setHex(0xd9926b);
      sunLight.color.setHex(0xffa96b);
      sunLight.intensity = 1.65;
      hemiLight.color.setHex(0xfdb987);
      hemiLight.groundColor.setHex(0x523b45);
      hemiLight.intensity = 0.65;
      lampBulbMat.emissiveIntensity = 1.6;
      lampGlowMat.opacity = 0.11;
      windowMaterials.forEach((m) => (m.emissiveIntensity = 0.35));
    } else {
      skyUniforms.uTopColor.value.setHex(0x060b16);
      skyUniforms.uHorizonColor.value.setHex(0x16243d);
      skyUniforms.uSunColor.value.setHex(0x9cb8e8);
      skyUniforms.uCloudColor.value.setHex(0x283854);
      skyUniforms.uSunDir.value.set(0.4, 0.55, -0.45).normalize();
      skyUniforms.uNightFactor.value = 1;

      (targetScene.fog as THREE.FogExp2).color.setHex(0x121d30);
      sunLight.color.setHex(0x88b0e8);
      sunLight.intensity = 0.65;
      hemiLight.color.setHex(0x4a6b9e);
      hemiLight.groundColor.setHex(0x1a1e26);
      hemiLight.intensity = 0.45;
      lampBulbMat.emissiveIntensity = 2.6;
      lampGlowMat.opacity = 0.18;
      windowMaterials.forEach((m) => (m.emissiveIntensity = 0.95));
    }
  };

  return {
    colliders,
    seaTimeUniform,
    skyUniforms,
    windowMaterials,
    lampBulbMat,
    spotBeacons,
    missionBeacon,
    missionBeaconRing,
    waypointBeacon,
    waypointBeaconRing,
    collectibleMesh,
    trafficLights,
    applyTimeOfDay,
  };
}
