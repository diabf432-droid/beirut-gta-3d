import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  createAirplaneModel,
  createCharacterModel,
  createFighterJetModel,
  createSingleWeaponMesh,
} from './models';
import { BeirutTexturePack } from './textures';
import { ColliderBox, InteractSpot, TimeOfDay } from './types';
import {
  GANG_ZONES,
  HELIPADS,
  INTERACT_SPOTS,
  MOUNTAIN_HOMES_POS,
  ROAD_SEGMENTS,
  SEA_SURFACE_Y,
  bridgeDeckHeightAt,
  groundHeightAt,
  isPointOnRoad,
  militaryBridgeDeckHeightAt,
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
  skyDome: THREE.Mesh;
  cloudGroup: THREE.Group;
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

  const skyGeo = new THREE.SphereGeometry(960, 32, 20);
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

  // 1B. Volumetric 3D Drifting Sky Cloud Clusters (visible when looking up across Beirut & Sea)
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6fa,
    emissive: 0x3b4d6b,
    emissiveIntensity: 0.14,
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });
  const puffGeo = new THREE.DodecahedronGeometry(1, 1);
  for (let i = 0; i < 24; i++) {
    const cluster = new THREE.Group();
    const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.25;
    const dist = 140 + ((i * 73) % 390);
    cluster.position.set(
      -90 + Math.cos(angle) * dist,
      142 + ((i * 29) % 58),
      80 + Math.sin(angle) * dist,
    );
    const puffs = 3 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      const r = 13 + ((i + p * 5) % 9) * 1.9;
      puff.scale.set(r * 1.45, r * 0.52, r * 1.05);
      puff.position.set((p - (puffs - 1) * 0.5) * 16, (p % 2) * 3.5, ((p * 7) % 5) * 2.5 - 4);
      cluster.add(puff);
    }
    cluster.rotation.y = (i * 0.7) % Math.PI;
    cloudGroup.add(cluster);
  }
  scene.add(cloudGroup);

  // 2. Continuous Natural Terrain & Multi-Tone Sunlit Lebanese Mountains (Beirut + Jounieh + Military Base + Beach + Prison + Airport)
  const terrainW = 1480;
  const terrainD = 1420;
  const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainD, 185, 185);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(-115, 0, 195);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const c = new THREE.Color();
  const cSand = new THREE.Color(0xd7c39a);
  const cBeachSand = new THREE.Color(0xe5c88c);
  const cCity = new THREE.Color(0xcbc0ab);
  const cMilitary = new THREE.Color(0x6e7861);
  const cPrison = new THREE.Color(0x9a9589);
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

    if (x <= -335) {
      if (x >= -645 && x <= -345 && z >= 165 && z <= 600) {
        c.copy(cMilitary);
      } else if (x >= -625 && z >= -355 && z <= 85) {
        c.copy(cCity);
      } else {
        c.copy(cSand);
      }
    } else if (x < -175 && z >= 135 && z <= 335) {
      c.copy(cBeachSand);
    } else if (z > 335) {
      if (x >= -220 && x <= 130 && z <= 760) {
        c.copy(cCity);
      } else if (x > 130) {
        const elevT = Math.min(1, y / 52);
        c.copy(cOlive).lerp(cCedar, Math.min(1, elevT * 1.15));
      } else {
        c.copy(cSand);
      }
    } else if (x < -173) {
      c.copy(cSand);
    } else if (x <= 130) {
      c.copy(cCity);
    } else if (x >= 145 && x <= 272 && z >= 145 && z <= 288) {
      c.copy(cPrison);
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

  // City Sidewalk Floors (Beirut Core + New Jounieh Bayfront + Southern Airport + Military Base + Prison)
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    bumpMap: textures.stoneBump,
    bumpScale: 0.12,
    roughness: 0.85,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const cityFloorGeo = new THREE.PlaneGeometry(310, 680);
  cityFloorGeo.rotateX(-Math.PI / 2);
  const cityFloor = new THREE.Mesh(cityFloorGeo, floorMat);
  cityFloor.position.set(-22, 0.03, 0);
  cityFloor.receiveShadow = true;
  scene.add(cityFloor);

  const jouniehFloorGeo = new THREE.PlaneGeometry(290, 440);
  jouniehFloorGeo.rotateX(-Math.PI / 2);
  const jouniehFloor = new THREE.Mesh(jouniehFloorGeo, floorMat);
  jouniehFloor.position.set(-480, 0.03, -135);
  jouniehFloor.receiveShadow = true;
  scene.add(jouniehFloor);

  const airportFloorGeo = new THREE.PlaneGeometry(350, 425);
  airportFloorGeo.rotateX(-Math.PI / 2);
  const airportFloor = new THREE.Mesh(airportFloorGeo, floorMat);
  airportFloor.position.set(-45, 0.03, 548);
  airportFloor.receiveShadow = true;
  scene.add(airportFloor);

  const militaryFloorGeo = new THREE.PlaneGeometry(298, 434);
  militaryFloorGeo.rotateX(-Math.PI / 2);
  const militaryFloor = new THREE.Mesh(
    militaryFloorGeo,
    new THREE.MeshStandardMaterial({
      map: textures.asphaltBump,
      color: 0x676f5d,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  militaryFloor.position.set(-495, 0.03, 382);
  militaryFloor.receiveShadow = true;
  scene.add(militaryFloor);

  const prisonFloorGeo = new THREE.PlaneGeometry(118, 134);
  prisonFloorGeo.rotateX(-Math.PI / 2);
  const prisonFloor = new THREE.Mesh(prisonFloorGeo, floorMat);
  prisonFloor.position.set(208, 0.03, 216);
  prisonFloor.receiveShadow = true;
  scene.add(prisonFloor);

  // 3. Mediterranean Sea with Animated Waves
  const seaTimeUniform = { value: 0 };
  const seaGeo = new THREE.PlaneGeometry(
    1850,
    1850,
    isSoftwareGl ? 34 : 84,
    isSoftwareGl ? 34 : 84,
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
  seaMesh.position.set(-280, -1.35, 190);
  seaMesh.receiveShadow = true;
  scene.add(seaMesh);

  // Corniche, Jounieh, Military Base & Airport Peninsula Sea Walls (split cleanly at Bridge entrances & Beach Cove)
  const seaWallMat = new THREE.MeshStandardMaterial({
    map: textures.limestoneCladding,
    bumpMap: textures.stoneBump,
    bumpScale: 0.12,
    color: 0xc8b99e,
    roughness: 0.8,
  });
  const addQuayWall = (
    x: number,
    z: number,
    w: number,
    d: number,
    h = 2.4,
    yCenter = 0.1,
  ) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), seaWallMat);
    wall.position.set(x, yCenter, z);
    wall.receiveShadow = true;
    scene.add(wall);
    colliders.push({
      minX: x - w / 2 - 0.3,
      maxX: x + w / 2 + 0.3,
      minZ: z - d / 2 - 0.3,
      maxZ: z + d / 2 + 0.3,
      height: 3.2,
      kind: 'wall',
    });
  };
  // Beirut Corniche Wall (split for bridge at z = -324..-306, Marina Piers at z=-242..-228 & -212..-198, and open Beach Cove z = 135..335!)
  addQuayWall(-175, -339.5, 2.2, 31);
  addQuayWall(-175, -274, 2.2, 64);
  addQuayWall(-175, -220, 2.2, 16);
  addQuayWall(-175, -31.5, 2.2, 333);
  // New Jounieh Perimeter Quay Walls (open east at z=-324..-306 for Bay Bridge, Jounieh Pier at z=-182..-168, south at x=-439..-421)
  addQuayWall(-335, -339.5, 2.2, 31);
  addQuayWall(-335, -244, 2.2, 124);
  addQuayWall(-335, -41.5, 2.2, 253);
  addQuayWall(-625, -135, 2.2, 440);
  addQuayWall(-480, -355, 290, 2.2);
  addQuayWall(-532, 85, 186, 2.2);
  addQuayWall(-378, 85, 86, 2.2);
  // Military Base Peninsula Quay Walls (open north at x=-439..-421 for Military Causeway)
  addQuayWall(-645, 382.5, 2.2, 435);
  addQuayWall(-345, 382.5, 2.2, 435);
  addQuayWall(-495, 600, 300, 2.2);
  addQuayWall(-542, 165, 206, 2.2);
  addQuayWall(-383, 165, 76, 2.2);
  // Beirut International Airport Peninsula Quay Walls
  addQuayWall(-220, 552.5, 2.2, 415);
  addQuayWall(-197.5, 345, 45, 2.2);
  addQuayWall(-45, 760, 350, 2.2);

  // 3B. Grand Cable-Stayed Connecting Bridge (Beirut x = -155 <-> Jounieh x = -355, z = -315)
  const buildConnectingBridge = () => {
    const bridgeGroup = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      bumpMap: textures.stoneBump,
      bumpScale: 0.12,
      color: 0xbcb5a8,
      roughness: 0.78,
    });
    const pylonMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      bumpMap: textures.stoneBump,
      bumpScale: 0.1,
      color: 0xd6cfc2,
      roughness: 0.66,
    });
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
    const railSteelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.7,
      roughness: 0.32,
    });
    const cableMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.78,
      roughness: 0.25,
    });
    const bridgeBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8,
    });
    const bridgeWalkMat = new THREE.MeshStandardMaterial({
      map: textures.sidewalk,
      color: 0xd8cfc0,
      roughness: 0.82,
    });

    // Segmented curved girder underside & pedestrian walkways following bridgeDeckHeightAt(x)
    const spanSegs = 28;
    const xStart = -355;
    const xEnd = -155;
    const segLen = (xEnd - xStart) / spanSegs;

    for (let i = 0; i < spanSegs; i++) {
      const xa = xStart + i * segLen;
      const xb = xa + segLen;
      const xm = (xa + xb) / 2;
      const ya = bridgeDeckHeightAt(xa);
      const yb = bridgeDeckHeightAt(xb);
      const ym = (ya + yb) / 2;
      const slopeAngle = Math.atan2(yb - ya, segLen);
      const chordLen = Math.hypot(segLen, yb - ya) + 0.16;

      // Structural concrete girder deck under road
      const girder = new THREE.Mesh(
        new THREE.BoxGeometry(chordLen, 1.3, 18.6),
        concreteMat,
      );
      girder.position.set(xm, ym - 0.65, -315);
      girder.rotation.z = slopeAngle;
      girder.receiveShadow = true;
      bridgeGroup.add(girder);

      // Raised bridge sidewalks & guardrails on North (-323.1) and South (-306.9) edges
      for (const sz of [-1, 1]) {
        const walk = new THREE.Mesh(
          new THREE.BoxGeometry(chordLen, 0.32, 1.8),
          bridgeWalkMat,
        );
        walk.position.set(xm, ym + 0.14, -315 + sz * 8.2);
        walk.rotation.z = slopeAngle;

        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(chordLen, 0.95, 0.26),
          railSteelMat,
        );
        rail.position.set(xm, ym + 0.68, -315 + sz * 9.05);
        rail.rotation.z = slopeAngle;
        bridgeGroup.add(walk, rail);
      }
    }

    // Bridge concrete support piers anchored into sea floor with dark waterline plinths
    for (const px of [-215, -255, -295]) {
      const py = bridgeDeckHeightAt(px);
      for (const pz of [-322.5, -307.5]) {
        const pier = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, py + 7.5, 2.6),
          concreteMat,
        );
        pier.position.set(px, (py - 7.5) / 2, pz);
        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(4.0, 2.4, 3.2),
          plinthMat,
        );
        plinth.position.set(px, -0.8, pz);
        bridgeGroup.add(pier, plinth);
      }
    }

    // Twin Cable-Stayed Pylon Towers + Aviation Beacons + Stay Cables at x = -215 and x = -295
    for (const px of [-215, -295]) {
      const deckY = bridgeDeckHeightAt(px);
      const towerTopY = deckY + 28;
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 30, 1.8),
          pylonMat,
        );
        leg.position.set(px, deckY + 14.5, -315 + sz * 9.6);
        leg.rotation.x = sz * 0.08;
        leg.castShadow = !isSoftwareGl;
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(2.7, 0.7, 2.1),
          plinthMat,
        );
        cap.position.set(px, towerTopY + 1.4, -315 + sz * 8.4);
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 8, 8),
          bridgeBeaconMat,
        );
        beacon.position.set(px, towerTopY + 1.95, -315 + sz * 8.4);
        bridgeGroup.add(leg, cap, beacon);
      }
      const crossBeam = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.0, 17.5),
        pylonMat,
      );
      crossBeam.position.set(px, towerTopY - 3.5, -315);
      bridgeGroup.add(crossBeam);

      // Diagonal tension stay cables fanning out to deck edges
      for (const offset of [-48, -34, -20, 20, 34, 48]) {
        const ax = px + offset;
        const ay = bridgeDeckHeightAt(ax) + 0.3;
        for (const sz of [-1, 1]) {
          const pTop = new THREE.Vector3(px, towerTopY - 2.2, -315 + sz * 8.6);
          const pDeck = new THREE.Vector3(ax, ay, -315 + sz * 8.8);
          const dist = pTop.distanceTo(pDeck);
          const cable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, dist, 6),
            cableMat,
          );
          cable.position.copy(pTop).lerp(pDeck, 0.5);
          cable.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            pDeck.clone().sub(pTop).normalize(),
          );
          bridgeGroup.add(cable);
        }
      }
    }

    // Bridge Deck Guardrail Colliders (prevent driving off bridge into sea!)
    colliders.push(
      { minX: -355, maxX: -155, minZ: -324.8, maxZ: -323.5, height: 11, kind: 'wall' },
      { minX: -355, maxX: -155, minZ: -306.5, maxZ: -305.2, height: 11, kind: 'wall' },
    );

    scene.add(bridgeGroup);
  };
  buildConnectingBridge();

  // 3C. Military Causeway Bridge (New Jounieh z = 80 -> Military Base z = 170 along x = -430)
  const buildMilitaryCausewayBridge = () => {
    const g = new THREE.Group();
    const deckMat = new THREE.MeshStandardMaterial({
      map: textures.prisonBlock,
      color: 0x9aa396,
      roughness: 0.82,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x3b4734,
      metalness: 0.6,
      roughness: 0.4,
    });
    const zStart = 80;
    const zEnd = 170;
    const segs = 16;
    const segLen = (zEnd - zStart) / segs;
    for (let i = 0; i < segs; i++) {
      const za = zStart + i * segLen;
      const zb = za + segLen;
      const zm = (za + zb) / 2;
      const ya = militaryBridgeDeckHeightAt(za);
      const yb = militaryBridgeDeckHeightAt(zb);
      const ym = (ya + yb) / 2;
      const slopeAngle = Math.atan2(yb - ya, segLen);
      const chordLen = Math.hypot(segLen, yb - ya) + 0.14;
      const girder = new THREE.Mesh(new THREE.BoxGeometry(17.6, 1.15, chordLen), deckMat);
      girder.position.set(-430, ym - 0.58, zm);
      girder.rotation.x = -slopeAngle;
      girder.receiveShadow = true;
      g.add(girder);
      for (const sx of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, chordLen), railMat);
        rail.position.set(-430 + sx * 8.4, ym + 0.55, zm);
        rail.rotation.x = -slopeAngle;
        g.add(rail);
      }
    }
    for (const pz of [105, 125, 145]) {
      const py = militaryBridgeDeckHeightAt(pz);
      for (const px of [-437, -423]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, py + 7.2, 2.6), deckMat);
        pier.position.set(px, (py - 7.2) / 2, pz);
        g.add(pier);
      }
    }
    colliders.push(
      { minX: -439.2, maxX: -438.1, minZ: 80, maxZ: 170, height: 9, kind: 'wall' },
      { minX: -421.9, maxX: -420.8, minZ: 80, maxZ: 170, height: 9, kind: 'wall' },
    );
    scene.add(g);
  };
  buildMilitaryCausewayBridge();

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

  const buildHarborPiers = () => {
    const deckMat = new THREE.MeshStandardMaterial({
      map: textures.shipWoodDeck,
      roughness: 0.72,
    });
    const pilingMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.85 });
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.5,
    });
    const harborSignMat = new THREE.MeshStandardMaterial({
      map: textures.signHarbor,
      emissive: 0xffffff,
      emissiveMap: textures.signHarbor,
      emissiveIntensity: 0.45,
    });

    const addWalkablePier = (
      xStart: number,
      xEnd: number,
      zCenter: number,
      width: number,
      showSign = false,
    ) => {
      const cx = (xStart + xEnd) / 2;
      const len = Math.abs(xEnd - xStart);
      const g = new THREE.Group();

      // Main floating/piled teak timber pier deck aligned with groundHeightAt (-0.35)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.52, width), deckMat);
      deck.position.set(cx, -0.61, zCenter);
      deck.receiveShadow = true;
      g.add(deck);

      // Sloped timber shore ramp bridging seawall (y=0) to deck (y=-0.35)
      const rampX = xStart < xEnd ? xEnd - 4.5 : xEnd + 4.5;
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.45, width), deckMat);
      ramp.position.set(rampX, -0.39, zCenter);
      ramp.rotation.z = xStart < xEnd ? 0.038 : -0.038;
      g.add(ramp);

      // Timber support pilings & mooring bollards
      const step = len / 4;
      for (let i = 0; i <= 4; i++) {
        const px = Math.min(xStart, xEnd) + 2 + i * (step - 1);
        for (const sz of [-1, 1]) {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.6, 8), pilingMat);
          piling.position.set(px, -1.9, zCenter + sz * (width / 2 - 0.55));
          const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.48, 8), bollardMat);
          bollard.position.set(px, -0.11, zCenter + sz * (width / 2 - 0.8));
          g.add(piling, bollard);
        }
      }

      // Pier tip navigation beacon
      const tipX = Math.abs(xStart - (-175)) > Math.abs(xEnd - (-175)) && xStart > -250 ? xStart + 1.2 : xEnd < -250 ? xEnd - 1.2 : xStart + 1.2;
      const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.4, 8), bollardMat);
      lampPost.position.set(tipX, 1.35, zCenter);
      const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), beaconMat);
      lampBulb.position.set(tipX, 3.15, zCenter);
      g.add(lampPost, lampBulb);

      if (showSign) {
        const signX = xEnd > -250 ? -175.5 : -334.5;
        for (const sz of [-4.2, 4.2]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.4, 8), bollardMat);
          post.position.set(signX, 2.2, zCenter + sz);
          g.add(post);
        }
        const arch = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.9, 9.2), bollardMat);
        arch.position.set(signX, 4.6, zCenter);
        const faceA = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.7), harborSignMat);
        faceA.rotation.y = Math.PI / 2;
        faceA.position.set(signX + 0.25, 4.6, zCenter);
        const faceB = faceA.clone();
        faceB.rotation.y = -Math.PI / 2;
        faceB.position.x = signX - 0.25;
        g.add(arch, faceA, faceB);
      }
      scene.add(g);
    };

    // Beirut Marina Pier A (Speedboats), Pier B (Yachts & Cargo), and Jounieh Bay Harbor Pier
    addWalkablePier(-222, -173, -235, 13.4, true);
    addWalkablePier(-222, -173, -205, 13.4, false);
    addWalkablePier(-294, -337, -175, 13.4, true);

    // Subtle sea waterline foam ring around Raouche rocks
    void SEA_SURFACE_Y;
  };
  buildHarborPiers();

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

    const isRunway = seg.x1 === -10 && seg.x2 === -10 && seg.z1 === 450 && seg.z2 === 720;
    const isMilRunway = seg.x1 === -565 && seg.x2 === -565 && seg.z1 === 205 && seg.z2 === 565;
    const isBridgeRoad = seg.z1 === -315 && seg.z2 === -315 && seg.x1 === -142 && seg.x2 === -360;
    const isMilBridgeRoad = seg.x1 === -430 && seg.x2 === -430 && seg.z1 === 55 && seg.z2 === 185;

    const baseRoadTex = isRunway
      ? textures.runwayAsphalt
      : isMilRunway
        ? textures.militaryRunwayAsphalt
        : textures.asphalt;
    const tex = baseRoadTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1, isRunway || isMilRunway ? 1 : Math.max(1, Math.round(len / 18)));
    const mat = roadMatBase.clone();
    mat.map = tex;

    const steps = isBridgeRoad || isMilBridgeRoad ? 28 : Math.abs(y2 - y1) > 0.5 ? 16 : 1;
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
        p.setY(i, groundHeightAt(wx, wz) + 0.14);
      }
      roadGeo.computeVertexNormals();
    }

    const roadMesh = new THREE.Mesh(roadGeo, mat);
    roadMesh.position.set(midX, steps > 1 ? 0 : isRunway || isMilRunway ? 0.12 : 0.08, midZ);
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
  const buildWalkablePoliceStation = (
    cx: number,
    cz: number,
    signTex: THREE.CanvasTexture,
  ) => {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      bumpMap: textures.stoneBump,
      bumpScale: 0.12,
      color: 0xddd4c2,
      roughness: 0.72,
    });
    const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0xc8bda8, roughness: 0.68 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.42 });
    const floorMat = new THREE.MeshStandardMaterial({ map: textures.interiorTile, roughness: 0.52 });
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.58 });
    const monitorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.65,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x8fd3f8,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });

    // Concrete Forecourt & Steps
    const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 18), floorMat);
    floor.position.set(0, 0.12, 0);
    floor.receiveShadow = true;
    g.add(floor);

    const step = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 2.4), trimStoneMat);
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

    // Side ground-floor framed windows for architectural depth
    for (const sx of [-1, 1]) {
      for (const wz of [-4.2, 0, 4.2]) {
        const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.3, 2.6), frameMat);
        winFrame.position.set(sx * 11.65, 2.55, wz);
        const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.0, 2.3), glassMat);
        sideGlass.position.set(sx * 11.65, 2.55, wz);
        g.add(winFrame, sideGlass);
      }
    }

    // Front Wings + 5.2m wide Open Glass Portal
    for (const sx of [-1, 1]) {
      const fWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 5.2, 0.7), stoneMat);
      fWall.position.set(sx * 7.4, 2.6, 8.65);
      const blueStripe = new THREE.Mesh(new THREE.BoxGeometry(9.25, 0.55, 0.78), navyMat);
      blueStripe.position.set(sx * 7.4, 4.4, 8.65);
      const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(5.9, 2.9, 0.78), frameMat);
      frontFrame.position.set(sx * 7.4, 2.4, 8.65);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 0.82), glassMat);
      frontGlass.position.set(sx * 7.4, 2.4, 8.65);
      g.add(fWall, blueStripe, frontFrame, frontGlass);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.55, 0.8), navyMat);
    header.position.set(0, 4.45, 8.65);
    const porticoCanopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.32, 2.2), navyMat);
    porticoCanopy.position.set(0, 3.85, 9.75);
    g.add(header, porticoCanopy);

    // Police HQ Sign Board
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 2.4),
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: 0xffffff,
        emissiveMap: signTex,
        emissiveIntensity: 0.6,
      }),
    );
    sign.position.set(0, 6.2, 9.15);
    g.add(sign);

    // Second Floor Police Command + Architectural Cornice + Framed Upper Windows on All Sides
    const midCornice = new THREE.Mesh(new THREE.BoxGeometry(24.6, 0.42, 18.6), trimStoneMat);
    midCornice.position.set(0, 5.25, 0);
    const secondFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 18), stoneMat);
    secondFloor.position.set(0, 7.8, 0);
    secondFloor.castShadow = !isSoftwareGl;
    g.add(midCornice, secondFloor);

    for (const wx of [-8.4, -4.4, 4.4, 8.4]) {
      const fFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 18.18), frameMat);
      fFrame.position.set(wx, 7.9, 0);
      const fGlass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.1, 18.24), glassMat);
      fGlass.position.set(wx, 7.9, 0);
      g.add(fFrame, fGlass);
    }
    for (const wz of [-5.2, 0, 5.2]) {
      const sFrame = new THREE.Mesh(new THREE.BoxGeometry(24.18, 2.4, 2.6), frameMat);
      sFrame.position.set(0, 7.9, wz);
      const sGlass = new THREE.Mesh(new THREE.BoxGeometry(24.24, 2.1, 2.3), glassMat);
      sGlass.position.set(0, 7.9, wz);
      g.add(sFrame, sGlass);
    }

    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(24.6, 0.72, 18.6), navyMat);
    roofParapet.position.set(0, 10.75, 0);
    g.add(roofParapet);

    const commsMast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.28, 5.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75 }),
    );
    commsMast.position.set(-7, 13.5, -4);
    const mastBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.8 }),
    );
    mastBeacon.position.set(-7, 16.3, -4);
    g.add(commsMast, mastBeacon);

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
      // Elevated roof deck collider so helicopters can land on Police HQ roof
      { minX: cx - 12.2, maxX: cx + 12.2, minZ: cz - 9.2, maxZ: cz + 9.2, minY: 5.2, height: 11.1, kind: 'building' },
    );
  };
  // Downtown Beirut Police HQ (34, -82) & New Jounieh Police HQ (-468, -172)
  buildWalkablePoliceStation(34, -82, textures.signPolice);
  buildWalkablePoliceStation(-468, -172, textures.signJouniehPolice);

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
  const balconyMat = new THREE.MeshStandardMaterial({
    map: textures.limestoneCladding,
    bumpMap: textures.stoneBump,
    bumpScale: 0.08,
    color: 0xd6c6ab,
    roughness: 0.76,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.72,
    roughness: 0.32,
  });
  const roofTerracottaMat = new THREE.MeshStandardMaterial({
    color: 0xb95239,
    roughness: 0.76,
  });
  const acUnitMat = new THREE.MeshStandardMaterial({ color: 0x9aa5b1, roughness: 0.58 });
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
        new THREE.MeshStandardMaterial({ color: 0x7b8694, metalness: 0.45, roughness: 0.5 }),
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

        // Balcony planter box with warm Lebanese bougainvillea / greenery on residential buildings
        if (opts?.terracottaRoof && f === 1) {
          const planter = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.22, 0.26, 0.34),
            new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 }),
          );
          planter.position.set(-w * 0.12, by + 0.28, d / 2 + 1.04);
          const foliage = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.2, 0.24, 0.3),
            new THREE.MeshStandardMaterial({ color: f % 2 === 1 ? 0xdb2777 : 0x15803d, roughness: 0.8 }),
          );
          foliage.position.set(-w * 0.12, by + 0.48, d / 2 + 1.04);
          group.add(planter, foliage);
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

    // Marina & Waterfront (z = -215) — Strategic Intelligence HQ occupies (92, -217)
    { cx: -106, cz: -215, w: 22, d: 20, h: 28, facadeIdx: 0, glassTower: true, steppedTop: true, shopSign: textures.signMarina },
    { cx: -36, cz: -215, w: 24, d: 20, h: 26, facadeIdx: 1, glassTower: true, steppedTop: true },
    { cx: 34, cz: -215, w: 24, d: 20, h: 24, facadeIdx: 6, steppedTop: true },

    // Downtown Beirut — Downtown Market occupies (-36, -158)
    { cx: -106, cz: -155, w: 24, d: 22, h: 24, facadeIdx: 1, steppedTop: true },
    { cx: 34, cz: -156, w: 24, d: 22, h: 22, facadeIdx: 0, steppedTop: true },
    { cx: 92, cz: -156, w: 22, d: 22, h: 18, facadeIdx: 4 },

    { cx: -106, cz: -84, w: 22, d: 22, h: 22, facadeIdx: 0, glassTower: true },
    { cx: -36, cz: -84, w: 24, d: 22, h: 18, facadeIdx: 1, shopSign: textures.signCafe },
    // Police HQ sits at (34, -82)
    { cx: 92, cz: -84, w: 22, d: 22, h: 16, facadeIdx: 7 },

    // Hamra Commercial (Armory at (-46, -22), Hamra Hypermarket at (-38, 79))
    { cx: -106, cz: -16, w: 20, d: 20, h: 17, facadeIdx: 0, shopSign: textures.signCorniche },
    { cx: -18, cz: -18, w: 16, d: 18, h: 15, facadeIdx: 6, shopSign: textures.signHamra },
    { cx: -106, cz: 58, w: 22, d: 24, h: 16, facadeIdx: 1, shopSign: textures.signHamra },
    { cx: -52, cz: 52, w: 20, d: 18, h: 15, facadeIdx: 0, shopSign: textures.signCafe },
    { cx: -20, cz: 52, w: 20, d: 18, h: 14, facadeIdx: 2, shopSign: textures.signGarage },

    // Raouche & South Hamra (Sanayeh Park sits at (-36, 136))
    { cx: -106, cz: 136, w: 22, d: 22, h: 19, facadeIdx: 1, shopSign: textures.signBakery },
    { cx: -106, cz: 208, w: 22, d: 20, h: 18, facadeIdx: 4 },
    { cx: -36, cz: 208, w: 24, d: 20, h: 15, facadeIdx: 5, terracottaRoof: true },

    // Achrafieh & Gemmayzeh Residential — Beirut Medical Center Hospital occupies (93, -16)
    { cx: 32, cz: -16, w: 20, d: 18, h: 14, facadeIdx: 2, terracottaRoof: true },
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

    // ==================== SECOND CITY: NEW JOUNIEH BAYFRONT ====================
    // North Bayfront Promenade (z = -268) — Grand Casino occupies (-545, -268)
    { cx: -468, cz: -280, w: 24, d: 20, h: 28, facadeIdx: 6, glassTower: true, steppedTop: true, shopSign: textures.signJounieh },
    { cx: -395, cz: -274, w: 22, d: 20, h: 19, facadeIdx: 1, shopSign: textures.signCafe },

    // Central Jounieh Avenues (z = -172) — Waterfront Park at (-395, -172), Jounieh Police HQ at (-468, -172)
    { cx: -545, cz: -172, w: 26, d: 22, h: 24, facadeIdx: 0, steppedTop: true, shopSign: textures.signJounieh },

    // Mid Jounieh & Coastal Towers (z = -80) — Jounieh Helipad sits at (-468, -80)
    { cx: -545, cz: -80, w: 24, d: 22, h: 26, facadeIdx: 6, glassTower: true, steppedTop: true },
    { cx: -395, cz: -80, w: 22, d: 20, h: 17, facadeIdx: 2, terracottaRoof: true, shopSign: textures.signBakery },

    // South Jounieh Bay Quarter (z = 10) — Intel Outpost at (-545, 10), Waterfront Market at (-468, -11)
    { cx: -395, cz: 10, w: 22, d: 20, h: 16, facadeIdx: 3, terracottaRoof: true, shopSign: textures.signGarage },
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

  // Raised Sidewalk Curbs for Second City (New Jounieh)
  const jouniehCols: [number, number][] = [
    [-395, 42],
    [-468, 48],
    [-545, 52],
  ];
  const jouniehRows: [number, number][] = [
    [-268, 52],
    [-172, 54],
    [-80, 52],
    [10, 52],
  ];
  for (const [bx, bw] of jouniehCols) {
    for (const [bz, bd] of jouniehRows) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.14, bd), curbMat);
      curb.position.set(bx, 0.07, bz);
      curb.receiveShadow = true;
      scene.add(curb);
    }
  }

  // Jounieh Waterfront Park (cx = -395, cz = -172)
  const buildJouniehPark = () => {
    const park = new THREE.Group();
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(38, 0.14, 46),
      new THREE.MeshStandardMaterial({ map: textures.parkGrass, roughness: 0.92 }),
    );
    lawn.position.y = 0.07;
    lawn.receiveShadow = true;
    park.add(lawn);
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xd9ceba, roughness: 0.85 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(4, 0.16, 46), pathMat);
    p1.position.y = 0.09;
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(38, 0.16, 4), pathMat);
    p2.position.y = 0.09;
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 4.1, 0.7, 18),
      new THREE.MeshStandardMaterial({ color: 0xe2d8c5, roughness: 0.7 }),
    );
    basin.position.y = 0.4;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(3.3, 3.3, 0.62, 18),
      new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.1, clearcoat: 0.9 }),
    );
    water.position.y = 0.46;
    park.add(p1, p2, basin, water);
    park.position.set(-395, 0, -172);
    scene.add(park);
  };
  buildJouniehPark();

  // 10B. WALKABLE GRAND BEIRUT CASINO (New Jounieh: cx = -545, cz = -268, South doorway z = -253)
  const buildWalkableGrandCasino = () => {
    const g = new THREE.Group();
    const cx = -545;
    const cz = -268;
    const w = 42;
    const d = 30;
    const hWall = 6.2;

    const marbleMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      bumpMap: textures.stoneBump,
      bumpScale: 0.08,
      color: 0xe3d1b4,
      roughness: 0.58,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.78,
      roughness: 0.24,
    });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.75 });
    const feltGreenMat = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.78 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.55 });
    const carpetMat = new THREE.MeshStandardMaterial({ map: textures.casinoCarpet, roughness: 0.85 });
    const neonTrimMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
    });

    // Ornate Carpeted Floor + Red Entrance Runner
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), carpetMat);
    floor.position.set(0, 0.12, 0);
    floor.receiveShadow = true;
    const runner = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 9), velvetMat);
    runner.position.set(0, 0.09, d / 2 + 4.0);
    g.add(floor, runner);

    // Exterior Walls (Back, Left, Right)
    const backW = new THREE.Mesh(new THREE.BoxGeometry(w, hWall, 0.8), marbleMat);
    backW.position.set(0, hWall / 2, -d / 2 + 0.4);
    const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.8, hWall, d), marbleMat);
    leftW.position.set(-w / 2 + 0.4, hWall / 2, 0);
    const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.8, hWall, d), marbleMat);
    rightW.position.set(w / 2 - 0.4, hWall / 2, 0);
    g.add(backW, leftW, rightW);

    // Front Wings leaving wide 8m open portal (x in [-4, 4])
    for (const sx of [-1, 1]) {
      const fWall = new THREE.Mesh(new THREE.BoxGeometry(17, hWall, 0.8), marbleMat);
      fWall.position.set(sx * 12.5, hWall / 2, d / 2 - 0.4);
      const neonBand = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.22, 0.88), neonTrimMat);
      neonBand.position.set(sx * 12.5, 4.9, d / 2 - 0.4);
      g.add(fWall, neonBand);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.8, 0.85), velvetMat);
    header.position.set(0, 5.3, d / 2 - 0.4);
    g.add(header);

    // Portico Columns & Grand Illuminated Marquee
    for (const px of [-6.8, -4.4, 4.4, 6.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.8, 12), marbleMat);
      col.position.set(px, 2.9, d / 2 + 2.2);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 1.2), goldMat);
      cap.position.set(px, 5.85, d / 2 + 2.2);
      g.add(col, cap);
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.65, 4.2), velvetMat);
    canopy.position.set(0, 6.15, d / 2 + 1.5);
    const signBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 2.8),
      new THREE.MeshStandardMaterial({
        map: textures.signCasino,
        emissive: 0xffffff,
        emissiveMap: textures.signCasino,
        emissiveIntensity: 0.72,
      }),
    );
    signBoard.position.set(0, 7.6, d / 2 + 0.3);
    g.add(canopy, signBoard);

    // Second-Story Casino Crown & Flat Helipad-Ready Roof Deck (y = 12.5)
    const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w, 6.3, d), marbleMat);
    upperBody.position.set(0, 9.35, 0);
    upperBody.castShadow = !isSoftwareGl;
    const goldCornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.6, d + 0.8), goldMat);
    goldCornice.position.set(0, 12.5, 0);
    g.add(upperBody, goldCornice);

    // Warm Golden Interior Light + 2 Chandeliers
    const lobbyLight = new THREE.PointLight(0xffd27d, 2.6, 36, 1.3);
    lobbyLight.position.set(0, 5.2, 0);
    g.add(lobbyLight);
    for (const lx of [-8, 8]) {
      const chRing = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.14, 8, 18), goldMat);
      chRing.rotation.x = Math.PI / 2;
      chRing.position.set(lx, 5.4, 0);
      const chGlow = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), neonTrimMat);
      chGlow.position.set(lx, 5.3, 0);
      g.add(chRing, chGlow);
    }

    // 2 Roulette Tables (East & West Center)
    for (const rx of [-7.5, 7.5]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 2.2), darkWoodMat);
      base.position.set(rx, 0.55, 2.0);
      const felt = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 2.0), feltGreenMat);
      felt.position.set(rx, 1.04, 2.0);
      const wheelRim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.22, 16), darkWoodMat);
      wheelRim.position.set(rx - 0.8, 1.15, 2.0);
      const turret = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 8), goldMat);
      turret.position.set(rx - 0.8, 1.32, 2.0);
      g.add(base, felt, wheelRim, turret);
    }

    // 2 Blackjack Tables
    for (const bx of [-7.5, 7.5]) {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.2, 0.95, 12, 1, false, 0, Math.PI), darkWoodMat);
      tbl.position.set(bx, 0.58, -4.5);
      const felt = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.06, 12, 1, false, 0, Math.PI), feltGreenMat);
      felt.position.set(bx, 1.07, -4.5);
      g.add(tbl, felt);
    }

    // 6 Glowing Slot Machines along Side Walls
    const slotScreenMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.2,
    });
    for (const sx of [-18.5, 18.5]) {
      for (let i = 0; i < 3; i++) {
        const sz = -6 + i * 5.2;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 1.1), velvetMat);
        cab.position.set(sx, 1.1, sz);
        const scr = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.82), slotScreenMat);
        scr.position.set(sx + (sx < 0 ? 0.56 : -0.56), 1.45, sz);
        g.add(cab, scr);
      }
    }

    // Cashier & VIP Bar Counter along North Back Wall
    const bar = new THREE.Mesh(new THREE.BoxGeometry(14, 1.1, 1.4), darkWoodMat);
    bar.position.set(0, 0.65, -10.5);
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(14.3, 0.14, 1.6), goldMat);
    barTop.position.set(0, 1.25, -10.5);
    g.add(bar, barTop);

    // Dealer & VIP Guest NPCs inside Casino
    const dealer = createCharacterModel(textures, {
      jacketHex: 0x111827,
      shirtHex: 0xf8fafc,
      hasBeard: true,
      castShadow: false,
    });
    dealer.group.position.set(cx, 0.24, cz - 12.2);
    const vipHost = createCharacterModel(textures, {
      gender: 'female',
      hairStyle: 'long',
      jacketHex: 0x881337,
      shirtHex: 0xfef3c7,
      castShadow: false,
    });
    vipHost.group.position.set(cx + 5.2, 0.24, cz - 4.0);
    vipHost.group.rotation.y = Math.PI * 0.8;
    scene.add(dealer.group, vipHost.group);

    g.position.set(cx, 0, cz);
    scene.add(g);

    // Hollow Wall & Table Colliders + Elevated Roof Building Collider for Helicopter Landing!
    colliders.push(
      { minX: cx - 21.4, maxX: cx - 20.1, minZ: cz - 15.2, maxZ: cz + 15.2, height: 12.6, kind: 'wall' },
      { minX: cx + 20.1, maxX: cx + 21.4, minZ: cz - 15.2, maxZ: cz + 15.2, height: 12.6, kind: 'wall' },
      { minX: cx - 21.4, maxX: cx + 21.4, minZ: cz - 15.2, maxZ: cz - 14.0, height: 12.6, kind: 'wall' },
      { minX: cx - 21.4, maxX: cx - 4.1, minZ: cz + 14.0, maxZ: cz + 15.2, height: 12.6, kind: 'wall' },
      { minX: cx + 4.1, maxX: cx + 21.4, minZ: cz + 14.0, maxZ: cz + 15.2, height: 12.6, kind: 'wall' },
      { minX: cx - 7.1, maxX: cx + 7.1, minZ: cz - 11.4, maxZ: cz - 9.7, height: 1.4, kind: 'prop' },
      { minX: cx - 9.4, maxX: cx - 5.6, minZ: cz + 0.8, maxZ: cz + 3.2, height: 1.4, kind: 'prop' },
      { minX: cx + 5.6, maxX: cx + 9.4, minZ: cz + 0.8, maxZ: cz + 3.2, height: 1.4, kind: 'prop' },
      // Elevated roof deck collider (ground player walks freely below minY = 6.2; helicopters land at y = 12.8)
      { minX: cx - 21.2, maxX: cx + 21.2, minZ: cz - 15.2, maxZ: cz + 15.2, minY: 6.2, height: 12.8, kind: 'building' },
    );
  };
  buildWalkableGrandCasino();

  // 10C. BEIRUT INTERNATIONAL AIRPORT (Runway, Glass Terminal, ATC Tower, Hangars & Airliners)
  const buildBeirutAirport = () => {
    const airGroup = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      bumpMap: textures.stoneBump,
      bumpScale: 0.1,
      color: 0xc2bcb0,
      roughness: 0.8,
    });
    const apronMat = new THREE.MeshStandardMaterial({
      bumpMap: textures.asphaltBump,
      bumpScale: 0.08,
      color: 0x737882,
      roughness: 0.86,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
    const silverRoofMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.55, roughness: 0.34 });
    const termGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x5fb4e6,
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.65,
    });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.9,
    });

    // Concrete Apron / Tarmac Ramp connecting Terminal & Hangars to Runway
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(145, 220), apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(-85, 0.06, 560);
    apron.receiveShadow = true;
    airGroup.add(apron);

    // Runway Edge Lights along x = -25 and x = +5 (z = 455..715)
    for (let rz = 458; rz <= 712; rz += 22) {
      for (const rx of [-24.5, 4.5]) {
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.38), beaconMat);
        bulb.position.set(rx, 0.16, rz);
        airGroup.add(bulb);
      }
    }

    // Passenger Terminal Building (cx = -95, cz = 435, 68 x 24) with Structural Steel Mullions
    const termX = -95;
    const termZ = 435;
    const termBase = new THREE.Mesh(new THREE.BoxGeometry(68, 9.5, 24), concreteMat);
    termBase.position.set(termX, 4.75, termZ);
    termBase.castShadow = !isSoftwareGl;
    termBase.receiveShadow = true;
    const termGlass = new THREE.Mesh(new THREE.BoxGeometry(62, 6.8, 24.4), termGlassMat);
    termGlass.position.set(termX, 4.8, termZ);
    const termCanopy = new THREE.Mesh(new THREE.BoxGeometry(72, 1.1, 28), silverRoofMat);
    termCanopy.position.set(termX, 10.1, termZ);
    const termSign = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 3.6),
      new THREE.MeshStandardMaterial({
        map: textures.signAirport,
        emissive: 0xffffff,
        emissiveMap: textures.signAirport,
        emissiveIntensity: 0.6,
      }),
    );
    termSign.rotation.y = Math.PI;
    termSign.position.set(termX, 11.4, termZ - 14.2);
    airGroup.add(termBase, termGlass, termCanopy, termSign);

    for (let mx = -28; mx <= 28; mx += 7) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.32, 9.4, 24.7), steelMat);
      mullion.position.set(termX + mx, 4.8, termZ);
      airGroup.add(mullion);
    }

    colliders.push({
      minX: termX - 34.5,
      maxX: termX + 34.5,
      minZ: termZ - 12.5,
      maxZ: termZ + 12.5,
      height: 10.65,
      kind: 'building',
    });

    // Boarding Jetbridge Arms extending south toward tarmac
    for (const jx of [-110, -80]) {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 12), silverRoofMat);
      bridge.position.set(jx, 4.2, termZ + 18);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 4.2, 8), steelMat);
      pillar.position.set(jx, 2.1, termZ + 22);
      airGroup.add(bridge, pillar);
    }

    // Air Traffic Control (ATC) Tower (cx = -140, cz = 435, height 34m)
    const atcX = -140;
    const atcZ = 435;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.8, 27, 10), concreteMat);
    shaft.position.set(atcX, 13.5, atcZ);
    shaft.castShadow = !isSoftwareGl;
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 4.4, 4.2, 8), termGlassMat);
    cab.position.set(atcX, 28.5, atcZ);
    const cabRoof = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.8, 8), silverRoofMat);
    cabRoof.position.set(atcX, 31.0, atcZ);
    const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 4.2, 8), steelMat);
    radarMast.position.set(atcX, 33.4, atcZ);
    const radarDish = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 0.35), silverRoofMat);
    radarDish.position.set(atcX, 35.2, atcZ);
    airGroup.add(shaft, cab, cabRoof, radarMast, radarDish);
    colliders.push({
      minX: atcX - 4.2,
      maxX: atcX + 4.2,
      minZ: atcZ - 4.2,
      maxZ: atcZ + 4.2,
      height: 31.4,
      kind: 'building',
    });

    // 2 Open-Bay Maintenance Hangars (West of Apron)
    for (const hz of [565, 622]) {
      const hx = -146;
      const hangarMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.3 });
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 10, 26), hangarMat);
      back.position.set(hx - 12, 5, hz);
      const sideN = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 0.8), hangarMat);
      sideN.position.set(hx, 5, hz - 12.6);
      const sideS = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 0.8), hangarMat);
      sideS.position.set(hx, 5, hz + 12.6);
      const roof = new THREE.Mesh(
        new THREE.CylinderGeometry(13.2, 13.2, 24.4, 12, 1, false, 0, Math.PI),
        silverRoofMat,
      );
      roof.rotation.z = Math.PI / 2;
      roof.position.set(hx, 9.8, hz);
      airGroup.add(back, sideN, sideS, roof);
      colliders.push(
        { minX: hx - 12.6, maxX: hx - 11.4, minZ: hz - 13, maxZ: hz + 13, height: 11, kind: 'wall' },
        { minX: hx - 12.6, maxX: hx + 12.2, minZ: hz - 13.2, maxZ: hz - 12.0, height: 11, kind: 'wall' },
        { minX: hx - 12.6, maxX: hx + 12.2, minZ: hz + 12.0, maxZ: hz + 13.2, height: 11, kind: 'wall' },
      );
    }

    // Parked 3D Commercial Airliners & Executive Jet with Textured Windows & Doors
    const planeSpots: { x: number; z: number; rot: number; variant: 'airliner' | 'jet' }[] = [
      { x: -46, z: 530, rot: -Math.PI * 0.42, variant: 'airliner' },
      { x: -46, z: 625, rot: -Math.PI * 0.35, variant: 'airliner' },
      { x: -78, z: 485, rot: Math.PI * 0.12, variant: 'jet' },
    ];
    for (const ps of planeSpots) {
      const plane = createAirplaneModel(ps.variant, textures);
      plane.position.set(ps.x, 0, ps.z);
      plane.rotation.y = ps.rot;
      airGroup.add(plane);
      const rCol = ps.variant === 'airliner' ? 8.5 : 4.5;
      colliders.push({
        minX: ps.x - rCol,
        maxX: ps.x + rCol,
        minZ: ps.z - rCol,
        maxZ: ps.z + rCol,
        height: 7.5,
        kind: 'prop',
      });
    }

    scene.add(airGroup);
  };
  buildBeirutAirport();

  // 10D. RAMLET AL-BAYDA BEACH & COASTAL PROMENADE (x in [-248, -186], z in [145, 325])
  const buildBeachCoast = () => {
    const beachGroup = new THREE.Group();
    const sandMat = new THREE.MeshStandardMaterial({
      map: textures.beachSand,
      roughness: 0.94,
    });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.72 });
    const railWhiteMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55 });

    // Textured sandy beach strip sloping smoothly toward waves
    const sandPlane = new THREE.PlaneGeometry(54, 182, 16, 20);
    sandPlane.rotateX(-Math.PI / 2);
    const sp = sandPlane.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const wx = -217 + sp.getX(i);
      const wz = 235 + sp.getZ(i);
      sp.setY(i, groundHeightAt(wx, wz) + 0.05);
    }
    sandPlane.computeVertexNormals();
    const sandMesh = new THREE.Mesh(sandPlane, sandMat);
    sandMesh.position.set(-217, 0, 235);
    sandMesh.receiveShadow = true;
    beachGroup.add(sandMesh);

    // Coastal Timber Lifeguard Watchtower (-204, 235)
    const tx = -204;
    const tz = 235;
    const ty = groundHeightAt(tx, tz);
    const tower = new THREE.Group();
    for (const sx of [-1.2, 1.2]) {
      for (const sz of [-1.2, 1.2]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.8, 0.22), woodMat);
        leg.position.set(sx, 1.9, sz);
        tower.add(leg);
      }
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 3.2), woodMat);
    deck.position.set(0, 3.6, 0);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 2.0, 2.5),
      new THREE.MeshStandardMaterial({ color: 0xe6d2b5, roughness: 0.75 }),
    );
    cabin.position.set(0, 4.7, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.1, 4), railWhiteMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 6.2, 0);
    const beachSign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 1.2),
      new THREE.MeshStandardMaterial({
        map: textures.signBeach,
        emissive: 0xffffff,
        emissiveMap: textures.signBeach,
        emissiveIntensity: 0.45,
      }),
    );
    beachSign.rotation.y = Math.PI / 2;
    beachSign.position.set(1.6, 5.2, 0);
    tower.add(deck, cabin, roof, beachSign);
    tower.position.set(tx, ty, tz);
    beachGroup.add(tower);
    colliders.push({
      minX: tx - 1.8,
      maxX: tx + 1.8,
      minZ: tz - 1.8,
      maxZ: tz + 1.8,
      height: 6.5,
      kind: 'prop',
    });

    // Colorful Beach Umbrellas & Sun Loungers along the Sand
    const umbColors = [0xef4444, 0x0284c7, 0xf59e0b, 0x10b981, 0xe11d48];
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 });
    const loungerMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.72 });
    let uIdx = 0;
    for (let bz = 158; bz <= 310; bz += 21) {
      for (const bx of [-200, -214]) {
        const by = groundHeightAt(bx, bz);
        if (by < -0.55) continue;
        const umbColor = umbColors[uIdx % umbColors.length];
        uIdx++;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), poleMat);
        pole.position.set(bx, by + 1.2, bz);
        const canopy = new THREE.Mesh(
          new THREE.ConeGeometry(1.65, 0.62, 8),
          new THREE.MeshStandardMaterial({ color: umbColor, roughness: 0.7 }),
        );
        canopy.position.set(bx, by + 2.45, bz);
        const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 0.75), loungerMat);
        lounger.position.set(bx + 0.6, by + 0.14, bz + 1.1);
        lounger.rotation.y = -0.15;
        beachGroup.add(pole, canopy, lounger);
      }
    }

    // Coastal Shore Boulders at North & South Beach Cove Ends
    const shoreRockMat = new THREE.MeshStandardMaterial({ color: 0x9b8c76, roughness: 0.9 });
    for (const [rx, rz, rs] of [
      [-215, 142, 2.8],
      [-228, 146, 3.4],
      [-232, 326, 3.1],
      [-216, 330, 2.4],
    ]) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), shoreRockMat);
      rock.scale.set(1.2, 0.65, 1.0);
      rock.position.set(rx, groundHeightAt(rx, rz) + rs * 0.25, rz);
      beachGroup.add(rock);
    }

    scene.add(beachGroup);
  };
  buildBeachCoast();

  // 10E. EXPANDED CENTRAL PRISON COMPLEX (SE Foothills: x in [162, 254], z in [162, 270])
  const buildCentralPrison = () => {
    const pg = new THREE.Group();
    const blockMat = new THREE.MeshStandardMaterial({
      map: textures.prisonBlock,
      bumpMap: textures.stoneBump,
      bumpScale: 0.14,
      color: 0x9ca3af,
      roughness: 0.82,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.7 });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.72,
      roughness: 0.35,
    });
    const courtMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });
    const towerGlow = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.5,
    });

    // Perimeter Concrete & Steel Fence Walls (x = 162..254, z = 162..270; open West Gate z = 207..223)
    const addPrisonWall = (x: number, z: number, w: number, d: number, h = 5.4) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), blockMat);
      wall.position.set(x, h / 2, z);
      wall.castShadow = !isSoftwareGl;
      wall.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.35, d + 0.25), trimMat);
      cap.position.set(x, h + 0.15, z);
      pg.add(wall, cap);
      colliders.push({
        minX: x - w / 2 - 0.3,
        maxX: x + w / 2 + 0.3,
        minZ: z - d / 2 - 0.3,
        maxZ: z + d / 2 + 0.3,
        height: h + 0.5,
        kind: 'wall',
      });
    };
    addPrisonWall(208, 162, 92, 1.2); // North wall
    addPrisonWall(208, 270, 92, 1.2); // South wall
    addPrisonWall(254, 216, 1.2, 108); // East wall
    addPrisonWall(162, 184.5, 1.2, 45); // West wall north of gate
    addPrisonWall(162, 246.5, 1.2, 47); // West wall south of gate

    // Sally-Port Main Gatehouse Arch & Prison Sign (x = 162, z = 215)
    const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 17.5), trimMat);
    gateHeader.position.set(162, 5.4, 215);
    const gateSign = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 2.4),
      new THREE.MeshStandardMaterial({
        map: textures.signPrison,
        emissive: 0xffffff,
        emissiveMap: textures.signPrison,
        emissiveIntensity: 0.55,
      }),
    );
    gateSign.rotation.y = -Math.PI / 2;
    gateSign.position.set(160.3, 5.5, 215);
    pg.add(gateHeader, gateSign);

    // 4 Corner Guard Watchtowers with Glass Cabins & Searchlights
    for (const [wx, wz] of [
      [164, 164],
      [252, 164],
      [164, 268],
      [252, 268],
    ]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 9.2, 4.4), blockMat);
      base.position.set(wx, 4.6, wz);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.6, 5.4), trimMat);
      cab.position.set(wx, 10.4, wz);
      const tRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.8, 4), steelMat);
      tRoof.rotation.y = Math.PI / 4;
      tRoof.position.set(wx, 12.6, wz);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), towerGlow);
      beacon.position.set(wx, 11.4, wz);
      pg.add(base, cab, tRoof, beacon);
      colliders.push({
        minX: wx - 2.4,
        maxX: wx + 2.4,
        minZ: wz - 2.4,
        maxZ: wz + 2.4,
        height: 12.6,
        kind: 'building',
      });
    }

    // 2 Multi-Wing Cellblock Buildings (North Block 200,182 & South Block 200,250)
    const addCellblock = (cx: number, cz: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(44, 10.5, 13.5), blockMat);
      b.position.set(cx, 5.25, cz);
      b.castShadow = !isSoftwareGl;
      b.receiveShadow = true;
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(44.8, 0.7, 14.2), trimMat);
      cornice.position.set(cx, 10.7, cz);
      pg.add(b, cornice);

      // Barred cellblock window strips + HVAC rooftop units
      const winGlass = new THREE.Mesh(
        new THREE.BoxGeometry(38, 1.4, 13.7),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 }),
      );
      for (const wy of [3.2, 7.2]) {
        const wStrip = winGlass.clone();
        wStrip.position.set(cx, wy, cz);
        pg.add(wStrip);
      }
      for (let bx = -16; bx <= 16; bx += 2.2) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 9.2, 13.8), steelMat);
        bar.position.set(cx + bx, 5.2, cz);
        pg.add(bar);
      }
      colliders.push({
        minX: cx - 22.3,
        maxX: cx + 22.3,
        minZ: cz - 7.0,
        maxZ: cz + 7.0,
        height: 11.0,
        kind: 'building',
      });
    };
    addCellblock(200, 182);
    addCellblock(200, 250);

    // Central Prison Yard & Basketball Exercise Court (198, 216)
    const court = new THREE.Mesh(new THREE.BoxGeometry(24, 0.12, 16), courtMat);
    court.position.set(198, 0.08, 216);
    const courtLine = new THREE.Mesh(
      new THREE.BoxGeometry(22.8, 0.14, 14.8),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, wireframe: true }),
    );
    courtLine.position.set(198, 0.1, 216);
    pg.add(court, courtLine);
    for (const sx of [-11, 11]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.4, 8), steelMat);
      post.position.set(198 + sx, 1.7, 216);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.1, 1.6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 }),
      );
      board.position.set(198 + sx * 0.96, 3.2, 216);
      pg.add(post, board);
    }

    scene.add(pg);
  };
  buildCentralPrison();

  // 10F. SEPARATE MILITARY AIRPORT & FORTIFIED BASE (x in [-645, -345], z in [165, 600])
  const buildMilitaryBase = () => {
    const mg = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({
      map: textures.prisonBlock,
      color: 0x868e7e,
      roughness: 0.85,
    });
    const camoMat = new THREE.MeshStandardMaterial({
      map: textures.militaryCamo,
      roughness: 0.78,
    });
    const roofDark = new THREE.MeshStandardMaterial({
      color: 0x2c3525,
      roughness: 0.65,
      metalness: 0.25,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.7,
      roughness: 0.35,
    });
    const runwayLightMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8,
    });

    // Tactical Concrete Aircraft Apron connecting Hangars & Military Runway
    const milApron = new THREE.Mesh(
      new THREE.PlaneGeometry(118, 340),
      new THREE.MeshStandardMaterial({
        bumpMap: textures.asphaltBump,
        bumpScale: 0.08,
        color: 0x565d52,
        roughness: 0.88,
      }),
    );
    milApron.rotation.x = -Math.PI / 2;
    milApron.position.set(-510, 0.06, 385);
    milApron.receiveShadow = true;
    mg.add(milApron);

    // Military Runway Edge Beacons along x = -579 and x = -551 (z = 212..558)
    for (let rz = 215; rz <= 555; rz += 24) {
      for (const rx of [-578.5, -551.5]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.38), runwayLightMat);
        b.position.set(rx, 0.16, rz);
        mg.add(b);
      }
    }

    // Perimeter Fortified Walls (open North Gate at x = -439..-421, z = 168)
    const addMilFence = (x: number, z: number, w: number, d: number) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, d), concreteMat);
      wall.position.set(x, 2.1, z);
      mg.add(wall);
      colliders.push({
        minX: x - w / 2 - 0.3,
        maxX: x + w / 2 + 0.3,
        minZ: z - d / 2 - 0.3,
        maxZ: z + d / 2 + 0.3,
        height: 4.5,
        kind: 'wall',
      });
    };
    addMilFence(-540, 172, 200, 1.2);
    addMilFence(-384, 172, 74, 1.2);
    addMilFence(-640, 382, 1.2, 420);
    addMilFence(-348, 382, 1.2, 420);
    addMilFence(-494, 592, 292, 1.2);

    // Checkpoint Gate Arch & Military Sign (-430, 174)
    const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(20, 1.8, 2.4), camoMat);
    gateBeam.position.set(-430, 5.4, 172);
    for (const sx of [-9.4, 9.4]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.6, 2.4), concreteMat);
      post.position.set(-430 + sx, 2.8, 172);
      mg.add(post);
    }
    const milSign = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 2.6),
      new THREE.MeshStandardMaterial({
        map: textures.signMilitary,
        emissive: 0xffffff,
        emissiveMap: textures.signMilitary,
        emissiveIntensity: 0.55,
      }),
    );
    milSign.rotation.y = Math.PI;
    milSign.position.set(-430, 5.6, 170.7);
    mg.add(gateBeam, milSign);

    // 3 Blast-Hardened Fighter Hangars along West Taxiway (-516, z = 300, 365, 430)
    for (const hz of [300, 365, 430]) {
      const hx = -514;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8.8, 24), concreteMat);
      back.position.set(hx + 11, 4.4, hz);
      const sideN = new THREE.Mesh(new THREE.BoxGeometry(22, 8.8, 1.2), concreteMat);
      sideN.position.set(hx, 4.4, hz - 11.4);
      const sideS = new THREE.Mesh(new THREE.BoxGeometry(22, 8.8, 1.2), concreteMat);
      sideS.position.set(hx, 4.4, hz + 11.4);
      const archRoof = new THREE.Mesh(
        new THREE.CylinderGeometry(12.2, 12.2, 22.8, 12, 1, false, 0, Math.PI),
        camoMat,
      );
      archRoof.rotation.z = Math.PI / 2;
      archRoof.position.set(hx, 8.6, hz);
      mg.add(back, sideN, sideS, archRoof);
      colliders.push(
        { minX: hx + 10.2, maxX: hx + 11.8, minZ: hz - 12.2, maxZ: hz + 12.2, height: 10, kind: 'wall' },
        { minX: hx - 11.2, maxX: hx + 11.8, minZ: hz - 12.2, maxZ: hz - 10.6, height: 10, kind: 'wall' },
        { minX: hx - 11.2, maxX: hx + 11.8, minZ: hz + 10.6, maxZ: hz + 12.2, height: 10, kind: 'wall' },
      );

      // Parked Supersonic Fighter Jet inside each hangar facing West toward Runway!
      const jet = createFighterJetModel();
      jet.position.set(hx - 1.5, 0.05, hz);
      jet.rotation.y = -Math.PI / 2;
      mg.add(jet);
    }

    // 2 Fighter Jets Ready on Apron + 2 Military Cargo Airlifters
    for (const [jx, jz, jrot] of [
      [-538, 248, -Math.PI / 2],
      [-538, 492, -Math.PI * 0.42],
    ]) {
      const jet = createFighterJetModel();
      jet.position.set(jx, 0.05, jz);
      jet.rotation.y = jrot;
      mg.add(jet);
      colliders.push({
        minX: jx - 4.5,
        maxX: jx + 4.5,
        minZ: jz - 4.5,
        maxZ: jz + 4.5,
        height: 4.5,
        kind: 'prop',
      });
    }
    for (const [cx, cz] of [
      [-488, 508],
      [-488, 540],
    ]) {
      const cargo = createAirplaneModel('cargo', textures);
      cargo.position.set(cx, 0.05, cz);
      cargo.rotation.y = -Math.PI / 2;
      mg.add(cargo);
      colliders.push({
        minX: cx - 8.0,
        maxX: cx + 8.0,
        minZ: cz - 8.0,
        maxZ: cz + 8.0,
        height: 7.0,
        kind: 'prop',
      });
    }

    // Military Command HQ + Radar Dome Tower (-396, 282)
    const cmdX = -396;
    const cmdZ = 282;
    const cmd = new THREE.Mesh(new THREE.BoxGeometry(28, 9.2, 22), concreteMat);
    cmd.position.set(cmdX, 4.6, cmdZ);
    cmd.castShadow = !isSoftwareGl;
    const cmdTrim = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.8, 22.6), camoMat);
    cmdTrim.position.set(cmdX, 9.4, cmdZ);
    const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.0, 12, 8), concreteMat);
    towerBase.position.set(cmdX + 8, 15.2, cmdZ - 5);
    const radome = new THREE.Mesh(
      new THREE.SphereGeometry(3.4, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xb8c0b4, roughness: 0.45 }),
    );
    radome.position.set(cmdX + 8, 22.4, cmdZ - 5);
    mg.add(cmd, cmdTrim, towerBase, radome);
    colliders.push({
      minX: cmdX - 14.3,
      maxX: cmdX + 14.3,
      minZ: cmdZ - 11.3,
      maxZ: cmdZ + 11.3,
      height: 10.5,
      kind: 'building',
    });

    // Barracks & Armory Depot Buildings on East Side
    for (const [bx, bz, bw, bd, bh] of [
      [-398, 222, 20, 14, 7.5],
      [-398, 396, 24, 18, 8.2],
      [-398, 466, 24, 18, 8.2],
      [-398, 526, 22, 16, 7.0],
    ]) {
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), camoMat);
      bldg.position.set(bx, bh / 2, bz);
      bldg.castShadow = !isSoftwareGl;
      bldg.receiveShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.6, 0.6, bd + 0.6), roofDark);
      roof.position.set(bx, bh + 0.3, bz);
      const winBand = new THREE.Mesh(
        new THREE.BoxGeometry(bw + 0.18, 1.5, bd * 0.72),
        steelMat,
      );
      winBand.position.set(bx, bh * 0.55, bz);
      mg.add(bldg, roof, winBand);
      colliders.push({
        minX: bx - bw / 2 - 0.3,
        maxX: bx + bw / 2 + 0.3,
        minZ: bz - bd / 2 - 0.3,
        maxZ: bz + bd / 2 + 0.3,
        height: bh + 0.6,
        kind: 'building',
      });
    }

    scene.add(mg);
  };
  buildMilitaryBase();

  // 10G. WALKABLE BEIRUT MEDICAL CENTER HOSPITAL (cx = 93, cz = -16, West ER bay at x = 80)
  const buildBeirutHospital = () => {
    const hg = new THREE.Group();
    const cx = 93;
    const cz = -16;
    const w = 24;
    const d = 26;
    const hLobby = 4.9;
    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      bumpMap: textures.stoneBump,
      bumpScale: 0.08,
      color: 0xd9e2ec,
      roughness: 0.62,
    });
    const medGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.58,
    });
    const redAccentMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.35,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.4 });
    const floorMat = new THREE.MeshStandardMaterial({ map: textures.interiorTile, roughness: 0.5 });
    const monitorMat = new THREE.MeshStandardMaterial({
      color: 0x052e16,
      emissive: 0x22c55e,
      emissiveIntensity: 1.2,
    });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), floorMat);
    floor.position.set(0, 0.11, 0);
    floor.receiveShadow = true;
    hg.add(floor);

    // Exterior Ground Walls (North, South, East, + Split West ER Entrance leaving z in [-4.5, 4.5] open!)
    const nWall = new THREE.Mesh(new THREE.BoxGeometry(w, hLobby, 0.7), wallMat);
    nWall.position.set(0, hLobby / 2, -d / 2 + 0.35);
    const sWall = new THREE.Mesh(new THREE.BoxGeometry(w, hLobby, 0.7), wallMat);
    sWall.position.set(0, hLobby / 2, d / 2 - 0.35);
    const eWall = new THREE.Mesh(new THREE.BoxGeometry(0.7, hLobby, d), wallMat);
    eWall.position.set(w / 2 - 0.35, hLobby / 2, 0);
    hg.add(nWall, sWall, eWall);

    for (const sz of [-1, 1]) {
      const wWing = new THREE.Mesh(new THREE.BoxGeometry(0.7, hLobby, 8.5), wallMat);
      wWing.position.set(-w / 2 + 0.35, hLobby / 2, sz * 8.75);
      const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.8, 6.4), medGlassMat);
      wGlass.position.set(-w / 2 + 0.35, 2.5, sz * 8.75);
      hg.add(wWing, wGlass);
    }

    // West ER Ambulance Canopy & Glowing Red Cross + Hospital Signboard
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.5, 11.5), trimMat);
    canopy.position.set(-w / 2 - 2.6, 4.6, 0);
    const redFascia = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 11.6), redAccentMat);
    redFascia.position.set(-w / 2 - 2.6, 4.25, 0);
    for (const sz of [-4.8, 4.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.4, 8), trimMat);
      col.position.set(-w / 2 - 4.8, 2.2, sz);
      hg.add(col);
    }
    const erSign = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 2.2),
      new THREE.MeshStandardMaterial({
        map: textures.signHospital,
        emissive: 0xffffff,
        emissiveMap: textures.signHospital,
        emissiveIntensity: 0.65,
      }),
    );
    erSign.rotation.y = -Math.PI / 2;
    erSign.position.set(-w / 2 - 5.42, 5.8, 0);
    hg.add(canopy, redFascia, erSign);

    // Upper 3-Story Medical Tower + Helipad Roof Deck (y = 14.5)
    const upperTower = new THREE.Mesh(new THREE.BoxGeometry(w, 9.5, d), wallMat);
    upperTower.position.set(0, 9.65, 0);
    upperTower.castShadow = !isSoftwareGl;
    const glassBands = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 6.2, d - 3.6), medGlassMat);
    glassBands.position.set(0, 9.8, 0);
    const crossBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.8),
      new THREE.MeshStandardMaterial({ map: textures.hospitalCross, emissive: 0xffffff, emissiveMap: textures.hospitalCross, emissiveIntensity: 0.4 }),
    );
    crossBadge.rotation.y = -Math.PI / 2;
    crossBadge.position.set(-w / 2 - 0.16, 11.2, 0);
    const roofHeli = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 11),
      new THREE.MeshStandardMaterial({ map: textures.helipad, roughness: 0.78 }),
    );
    roofHeli.rotation.x = -Math.PI / 2;
    roofHeli.position.set(0, 14.45, 0);
    hg.add(upperTower, glassBands, crossBadge, roofHeli);

    // Walkable ER Interior: Reception Desk + 3 ER Patient Beds + Vital Monitors + Light
    const erLight = new THREE.PointLight(0xe0f2fe, 2.2, 26, 1.3);
    erLight.position.set(0, 4.1, 0);
    hg.add(erLight);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 5.2), trimMat);
    desk.position.set(4.8, 0.65, -4.5);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 5.35), redAccentMat);
    deskTop.position.set(4.8, 1.2, -4.5);
    hg.add(desk, deskTop);

    const bedFrameMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.4 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.72 });
    for (let bi = 0; bi < 3; bi++) {
      const bz = -6.5 + bi * 6.5;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 1.25), bedFrameMat);
      frame.position.set(7.8, 0.42, bz);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 1.15), mattressMat);
      pad.position.set(7.8, 0.74, bz);
      const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.12), trimMat);
      monStand.position.set(9.4, 1.35, bz + 0.9);
      const monScreen = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.14), monitorMat);
      monScreen.position.set(9.35, 1.4, bz + 0.9);
      hg.add(frame, pad, monStand, monScreen);
    }

    hg.position.set(cx, 0, cz);
    scene.add(hg);

    // Hollow ground-floor walls + elevated upper-tower collider so ER is walkable & rooftop is landable!
    colliders.push(
      { minX: cx - 12.2, maxX: cx + 12.2, minZ: cz - 13.2, maxZ: cz - 12.1, height: 14.4, kind: 'wall' },
      { minX: cx - 12.2, maxX: cx + 12.2, minZ: cz + 12.1, maxZ: cz + 13.2, height: 14.4, kind: 'wall' },
      { minX: cx + 11.1, maxX: cx + 12.2, minZ: cz - 13.2, maxZ: cz + 13.2, height: 14.4, kind: 'wall' },
      { minX: cx - 12.2, maxX: cx - 11.1, minZ: cz - 13.2, maxZ: cz - 4.5, height: 14.4, kind: 'wall' },
      { minX: cx - 12.2, maxX: cx - 11.1, minZ: cz + 4.5, maxZ: cz + 13.2, height: 14.4, kind: 'wall' },
      { minX: cx + 3.9, maxX: cx + 5.7, minZ: cz - 7.2, maxZ: cz - 1.8, height: 1.5, kind: 'prop' },
      { minX: cx - 12.1, maxX: cx + 12.1, minZ: cz - 13.1, maxZ: cz + 13.1, minY: 4.8, height: 14.5, kind: 'building' },
    );
  };
  buildBeirutHospital();

  // 10H. 3 WALKABLE SUPERMARKETS & STORES (Hamra (-38,79), Downtown (-36,-158), Jounieh (-468,-11))
  const buildWalkableSupermarket = (cx: number, cz: number, accentHex: number) => {
    const sg = new THREE.Group();
    const w = 22;
    const d = 16;
    const h = 4.8;
    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      color: 0xd4c8b4,
      roughness: 0.72,
    });
    const brandMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45 });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.52,
    });
    const coolerGlow = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.85,
    });

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.22, d),
      new THREE.MeshStandardMaterial({ map: textures.interiorTile, roughness: 0.5 }),
    );
    floor.position.set(0, 0.11, 0);
    floor.receiveShadow = true;
    sg.add(floor);

    // Back, Left, Right walls + Front Storefront with wide 7m South Entrance (x in [-3.5, 3.5])
    const backW = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.65), wallMat);
    backW.position.set(0, h / 2, -d / 2 + 0.32);
    const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.65, h, d), wallMat);
    leftW.position.set(-w / 2 + 0.32, h / 2, 0);
    const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.65, h, d), wallMat);
    rightW.position.set(w / 2 - 0.32, h / 2, 0);
    sg.add(backW, leftW, rightW);

    for (const sx of [-1, 1]) {
      const fLow = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.1, 0.65), wallMat);
      fLow.position.set(sx * 7.3, 0.55, d / 2 - 0.32);
      const fGlass = new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.7, 0.2), glassMat);
      fGlass.position.set(sx * 7.3, 2.45, d / 2 - 0.32);
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.0, 0.65), wallMat);
      fTop.position.set(sx * 7.3, 4.3, d / 2 - 0.32);
      sg.add(fLow, fGlass, fTop);
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.8, d + 0.8), wallMat);
    roof.position.set(0, h + 0.4, 0);
    roof.castShadow = !isSoftwareGl;
    const brandBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.45, d + 0.9), brandMat);
    brandBand.position.set(0, h + 0.15, 0);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.25, 2.2), brandMat);
    awning.position.set(0, 3.85, d / 2 + 1.0);
    awning.rotation.x = 0.22;
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(10.2, 2.2),
      new THREE.MeshStandardMaterial({
        map: textures.signSupermarket,
        emissive: 0xffffff,
        emissiveMap: textures.signSupermarket,
        emissiveIntensity: 0.55,
      }),
    );
    sign.position.set(0, 5.4, d / 2 + 0.48);
    sg.add(roof, brandBand, awning, sign);

    // Interior Stocked Aisles + Refrigerated Drink Coolers + Checkout Counter
    const storeLight = new THREE.PointLight(0xfff7ed, 2.0, 24, 1.3);
    storeLight.position.set(0, 4.1, 0);
    sg.add(storeLight);

    const itemColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6, 0xec4899];
    for (const ax of [-5.8, -1.6, 2.6]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 6.2), shelfMat);
      rack.position.set(ax, 1.15, -1.4);
      sg.add(rack);
      for (let k = 0; k < 4; k++) {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(1.22, 0.36, 1.15),
          new THREE.MeshStandardMaterial({
            color: itemColors[(Math.abs(Math.round(ax)) + k) % itemColors.length],
            roughness: 0.6,
          }),
        );
        box.position.set(ax, 1.35 + (k % 2) * 0.55, -3.5 + k * 1.45);
        sg.add(box);
      }
    }

    // Back wall glowing drink coolers
    for (let ci = -7; ci <= 7; ci += 3.5) {
      const cooler = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 0.9), coolerGlow);
      cooler.position.set(ci, 1.4, -d / 2 + 1.15);
      sg.add(cooler);
    }

    // Checkout Counter & Cash Register
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 1.1), brandMat);
    counter.position.set(6.8, 0.6, 3.2);
    const register = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.5), shelfMat);
    register.position.set(6.2, 1.3, 3.2);
    sg.add(counter, register);

    sg.position.set(cx, 0, cz);
    scene.add(sg);

    colliders.push(
      { minX: cx - w / 2 - 0.3, maxX: cx + w / 2 + 0.3, minZ: cz - d / 2 - 0.3, maxZ: cz - d / 2 + 0.8, height: h + 0.8, kind: 'wall' },
      { minX: cx - w / 2 - 0.3, maxX: cx - w / 2 + 0.8, minZ: cz - d / 2 - 0.3, maxZ: cz + d / 2 + 0.3, height: h + 0.8, kind: 'wall' },
      { minX: cx + w / 2 - 0.8, maxX: cx + w / 2 + 0.3, minZ: cz - d / 2 - 0.3, maxZ: cz + d / 2 + 0.3, height: h + 0.8, kind: 'wall' },
      { minX: cx - w / 2 - 0.3, maxX: cx - 3.6, minZ: cz + d / 2 - 0.8, maxZ: cz + d / 2 + 0.3, height: h + 0.8, kind: 'wall' },
      { minX: cx + 3.6, maxX: cx + w / 2 + 0.3, minZ: cz + d / 2 - 0.8, maxZ: cz + d / 2 + 0.3, height: h + 0.8, kind: 'wall' },
      { minX: cx + 4.8, maxX: cx + 8.8, minZ: cz + 2.5, maxZ: cz + 3.9, height: 1.5, kind: 'prop' },
      { minX: cx - w / 2 - 0.2, maxX: cx + w / 2 + 0.2, minZ: cz - d / 2 - 0.2, maxZ: cz + d / 2 + 0.2, minY: 4.4, height: h + 0.9, kind: 'building' },
    );
  };
  buildWalkableSupermarket(-38, 79, 0x059669);
  buildWalkableSupermarket(-36, -158, 0x0284c7);
  buildWalkableSupermarket(-468, -11, 0xd97706);

  // 10I. WALKABLE MOUNTAIN COURTHOUSE (255, -178, plateau y = 22.0)
  const buildMountainCourthouse = () => {
    const cg = new THREE.Group();
    const cx = 255;
    const cz = -178;
    const baseY = groundHeightAt(cx, cz);
    const w = 28;
    const d = 22;
    const h = 7.4;

    const marbleMat = new THREE.MeshStandardMaterial({
      map: textures.limestoneCladding,
      bumpMap: textures.stoneBump,
      bumpScale: 0.08,
      color: 0xe6dec8,
      roughness: 0.62,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.56 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.82, roughness: 0.24 });
    const roofSlateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });

    // Raised Plinth & Monumental Front Steps
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.8, d + 4), marbleMat);
    plinth.position.set(0, 0.4, 1);
    plinth.receiveShadow = true;
    cg.add(plinth);
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.28, 1.4), marbleMat);
      step.position.set(0, 0.14 + s * 0.26, d / 2 + 3.6 - s * 1.1);
      cg.add(step);
    }

    // Hollow Exterior Walls (open 6.8m South Courtroom Portal)
    const backW = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.8), marbleMat);
    backW.position.set(0, 0.8 + h / 2, -d / 2 + 0.4);
    const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.8, h, d), marbleMat);
    leftW.position.set(-w / 2 + 0.4, 0.8 + h / 2, 0);
    const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.8, h, d), marbleMat);
    rightW.position.set(w / 2 - 0.4, 0.8 + h / 2, 0);
    cg.add(backW, leftW, rightW);
    for (const sx of [-1, 1]) {
      const fw = new THREE.Mesh(new THREE.BoxGeometry(10.5, h, 0.8), marbleMat);
      fw.position.set(sx * 8.75, 0.8 + h / 2, d / 2 - 0.4);
      cg.add(fw);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.2, 0.85), marbleMat);
    lintel.position.set(0, 0.8 + h - 1.1, d / 2 - 0.4);
    cg.add(lintel);

    // 6 Neoclassical Portico Columns + Pediment + Justice Scales + Signboard
    for (const px of [-10.5, -6.8, -3.8, 3.8, 6.8, 10.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 7.2, 12), marbleMat);
      col.position.set(px, 4.4, d / 2 + 2.1);
      col.castShadow = !isSoftwareGl;
      cg.add(col);
    }
    const entablature = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 1.3, d + 4.4), marbleMat);
    entablature.position.set(0, 8.6, 1.1);
    const pediment = new THREE.Mesh(new THREE.ConeGeometry(w * 0.54, 4.2, 4), roofSlateMat);
    pediment.rotation.y = Math.PI / 4;
    pediment.scale.set(1.0, 1, d / w);
    pediment.position.set(0, 11.2, 0.5);
    const scaleBeam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.14), goldMat);
    scaleBeam.position.set(0, 10.4, d / 2 + 2.4);
    const scalePost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.4, 8), goldMat);
    scalePost.position.set(0, 9.8, d / 2 + 2.4);
    const courtSign = new THREE.Mesh(
      new THREE.PlaneGeometry(11.8, 2.3),
      new THREE.MeshStandardMaterial({
        map: textures.signCourthouse,
        emissive: 0xffffff,
        emissiveMap: textures.signCourthouse,
        emissiveIntensity: 0.45,
      }),
    );
    courtSign.position.set(0, 7.3, d / 2 + 2.65);
    cg.add(entablature, pediment, scaleBeam, scalePost, courtSign);

    // Walkable Courtroom Interior: Judge Bench, Witness Stand & Wooden Gallery Pews
    const courtLight = new THREE.PointLight(0xfef3c7, 2.2, 30, 1.3);
    courtLight.position.set(0, 6.6, 0);
    cg.add(courtLight);
    const judgeBench = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.6, 2.2), darkWoodMat);
    judgeBench.position.set(0, 1.6, -7.2);
    const judgeSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 16), goldMat);
    judgeSeal.rotation.x = Math.PI / 2;
    judgeSeal.position.set(0, 1.8, -6.05);
    cg.add(judgeBench, judgeSeal);
    for (const pz of [0.5, 3.8]) {
      for (const px of [-6.2, 6.2]) {
        const pew = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.95, 0.85), darkWoodMat);
        pew.position.set(px, 1.25, pz);
        cg.add(pew);
      }
    }

    cg.position.set(cx, baseY, cz);
    scene.add(cg);

    colliders.push(
      { minX: cx - 14.3, maxX: cx - 13.0, minZ: cz - 11.3, maxZ: cz + 11.3, minY: baseY, height: baseY + 12, kind: 'wall' },
      { minX: cx + 13.0, maxX: cx + 14.3, minZ: cz - 11.3, maxZ: cz + 11.3, minY: baseY, height: baseY + 12, kind: 'wall' },
      { minX: cx - 14.3, maxX: cx + 14.3, minZ: cz - 11.3, maxZ: cz - 10.0, minY: baseY, height: baseY + 12, kind: 'wall' },
      { minX: cx - 14.3, maxX: cx - 3.6, minZ: cz + 10.0, maxZ: cz + 11.3, minY: baseY, height: baseY + 12, kind: 'wall' },
      { minX: cx + 3.6, maxX: cx + 14.3, minZ: cz + 10.0, maxZ: cz + 11.3, minY: baseY, height: baseY + 12, kind: 'wall' },
      { minX: cx - 4.4, maxX: cx + 4.4, minZ: cz - 8.4, maxZ: cz - 6.0, minY: baseY, height: baseY + 2.6, kind: 'prop' },
      { minX: cx - 14.2, maxX: cx + 14.2, minZ: cz - 11.2, maxZ: cz + 11.2, minY: baseY + 7.2, height: baseY + 13.5, kind: 'building' },
    );
  };
  buildMountainCourthouse();

  // 10J. 4 CONNECTED LEBANESE MOUNTAIN HOMES / VILLAS
  const buildMountainHomes = () => {
    const villaWallColors = [0xd6c4a8, 0xcab092, 0xd8b8a4, 0xc7cfbf];
    const villaRoofMat = new THREE.MeshStandardMaterial({ color: 0xb93f24, roughness: 0.72 });
    const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xebe3d3, roughness: 0.78 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      roughness: 0.08,
      clearcoat: 0.9,
      metalness: 0.2,
    });
    const driveMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.88 });

    MOUNTAIN_HOMES_POS.forEach((home, idx) => {
      const hg = new THREE.Group();
      const baseY = groundHeightAt(home.x, home.z);
      const wallMat = new THREE.MeshStandardMaterial({
        map: textures.limestoneCladding,
        bumpMap: textures.stoneBump,
        bumpScale: 0.08,
        color: villaWallColors[idx % villaWallColors.length],
        roughness: 0.76,
      });

      // Foundation & Front Veranda Terrace
      const base = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.9, 13.5), stoneTrimMat);
      base.position.set(0, 0.45, 0);
      const body = new THREE.Mesh(new THREE.BoxGeometry(14, 5.6, 11), wallMat);
      body.position.set(0, 3.7, -0.5);
      body.castShadow = !isSoftwareGl;
      body.receiveShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(10.8, 3.4, 4), villaRoofMat);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.08, 1, 0.88);
      roof.position.set(0, 8.2, -0.5);
      roof.castShadow = !isSoftwareGl;
      hg.add(base, body, roof);

      // Lebanese Triple-Arch Windows & Porch Pillars
      for (const wx of [-4.2, 0, 4.2]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.3, 0.2), glassMat);
        win.position.set(wx, 3.8, 5.05);
        hg.add(win);
      }
      for (const px of [-5.8, -2.2, 2.2, 5.8]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.4, 8), stoneTrimMat);
        col.position.set(px, 2.6, 6.2);
        hg.add(col);
      }
      const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.35, 2.4), villaRoofMat);
      porchAwning.position.set(0, 4.35, 5.6);
      const driveway = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 11), driveMat);
      driveway.position.set(0, 0.08, 11.2);
      hg.add(porchAwning, driveway);

      hg.position.set(home.x, baseY, home.z);
      hg.rotation.y = home.facing;
      scene.add(hg);

      colliders.push({
        minX: home.x - 7.4,
        maxX: home.x + 7.4,
        minZ: home.z - 6.4,
        maxZ: home.z + 6.4,
        minY: baseY,
        height: baseY + 10.0,
        kind: 'building',
      });
    });
  };
  buildMountainHomes();

  // 10K. STRATEGIC INTELLIGENCE HQ (92, -217) & REGIONAL INTEL FACILITY (-545, 10)
  const buildIntelligenceBuildings = () => {
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.42,
      metalness: 0.48,
    });
    const intelGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f3b5f,
      metalness: 0.35,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.65,
    });
    const cyanGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.35,
    });
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.3 });
    const floorMat = new THREE.MeshStandardMaterial({ map: textures.interiorTile, color: 0x94a3b8, roughness: 0.45 });

    // 1. LARGE STRATEGIC INTELLIGENCE HQ (cx = 92, cz = -217, w = 32, d = 24, South Ops Lobby Entrance z = -205)
    const hq = new THREE.Group();
    const hqx = 92;
    const hqz = -217;
    const hw = 32;
    const hd = 24;
    const hh = 5.4;

    const hqFloor = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.22, hd), floorMat);
    hqFloor.position.set(0, 0.11, 0);
    const hqBack = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, 0.8), obsidianMat);
    hqBack.position.set(0, hh / 2, -hd / 2 + 0.4);
    const hqLeft = new THREE.Mesh(new THREE.BoxGeometry(0.8, hh, hd), obsidianMat);
    hqLeft.position.set(-hw / 2 + 0.4, hh / 2, 0);
    const hqRight = new THREE.Mesh(new THREE.BoxGeometry(0.8, hh, hd), obsidianMat);
    hqRight.position.set(hw / 2 - 0.4, hh / 2, 0);
    hq.add(hqFloor, hqBack, hqLeft, hqRight);

    for (const sx of [-1, 1]) {
      const fw = new THREE.Mesh(new THREE.BoxGeometry(12.2, hh, 0.8), obsidianMat);
      fw.position.set(sx * 9.9, hh / 2, hd / 2 - 0.4);
      const fg = new THREE.Mesh(new THREE.BoxGeometry(10.4, 3.2, 0.25), intelGlassMat);
      fg.position.set(sx * 9.9, 2.8, hd / 2 - 0.4);
      hq.add(fw, fg);
    }

    // Upper Classified Intelligence Command Tower & Satellite Array
    const upperHQ = new THREE.Mesh(new THREE.BoxGeometry(hw - 2, 13.5, hd - 2), obsidianMat);
    upperHQ.position.set(0, 12.15, 0);
    upperHQ.castShadow = !isSoftwareGl;
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(hw - 1.6, 10.8, hd - 1.6), intelGlassMat);
    upperGlass.position.set(0, 12.4, 0);
    const cyanBand = new THREE.Mesh(new THREE.BoxGeometry(hw - 1.2, 0.3, hd - 1.2), cyanGlowMat);
    cyanBand.position.set(0, 5.55, 0);
    const hqSign = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 2.6),
      new THREE.MeshStandardMaterial({
        map: textures.signIntelHQ,
        emissive: 0xffffff,
        emissiveMap: textures.signIntelHQ,
        emissiveIntensity: 0.65,
      }),
    );
    hqSign.position.set(0, 6.9, hd / 2 + 0.2);
    hq.add(upperHQ, upperGlass, cyanBand, hqSign);

    for (const dx of [-8, 8]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 3.5, 8), dishMat);
      mast.position.set(dx, 20.6, -2);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), dishMat);
      dish.rotation.x = Math.PI * 0.72;
      dish.position.set(dx, 22.3, -2);
      hq.add(mast, dish);
    }

    // Walkable Tactical Ops Lobby: Holographic Beirut Map Table + Server Racks
    const opsLight = new THREE.PointLight(0x38bdf8, 2.4, 28, 1.3);
    opsLight.position.set(0, 4.4, 0);
    const mapBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.95, 3.6), obsidianMat);
    mapBase.position.set(0, 0.58, -1.2);
    const mapHolos = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.9), cyanGlowMat);
    mapHolos.position.set(0, 1.12, -1.2);
    hq.add(opsLight, mapBase, mapHolos);
    for (const rx of [-11.5, -8.5, 8.5, 11.5]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 2.2), obsidianMat);
      rack.position.set(rx, 1.7, -7.2);
      const led = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 0.1), cyanGlowMat);
      led.position.set(rx, 1.8, -6.05);
      hq.add(rack, led);
    }

    hq.position.set(hqx, 0, hqz);
    scene.add(hq);
    colliders.push(
      { minX: hqx - 16.3, maxX: hqx + 16.3, minZ: hqz - 12.3, maxZ: hqz - 11.1, height: 19, kind: 'wall' },
      { minX: hqx - 16.3, maxX: hqx - 15.1, minZ: hqz - 12.3, maxZ: hqz + 12.3, height: 19, kind: 'wall' },
      { minX: hqx + 15.1, maxX: hqx + 16.3, minZ: hqz - 12.3, maxZ: hqz + 12.3, height: 19, kind: 'wall' },
      { minX: hqx - 16.3, maxX: hqx - 3.8, minZ: hqz + 11.1, maxZ: hqz + 12.3, height: 19, kind: 'wall' },
      { minX: hqx + 3.8, maxX: hqx + 16.3, minZ: hqz + 11.1, maxZ: hqz + 12.3, height: 19, kind: 'wall' },
      { minX: hqx - 2.9, maxX: hqx + 2.9, minZ: hqz - 3.1, maxZ: hqz + 0.7, height: 1.5, kind: 'prop' },
      { minX: hqx - 15.6, maxX: hqx + 15.6, minZ: hqz - 11.6, maxZ: hqz + 11.6, minY: 5.2, height: 19.2, kind: 'building' },
    );

    // 2. SMALLER REGIONAL INTELLIGENCE FACILITY (Jounieh South: cx = -545, cz = 10, East doorway (-535, 10))
    const out = new THREE.Group();
    const ox = -545;
    const oz = 10;
    const ow = 20;
    const od = 18;
    const oh = 5.0;

    const outFloor = new THREE.Mesh(new THREE.BoxGeometry(ow, 0.22, od), floorMat);
    outFloor.position.set(0, 0.11, 0);
    const outBack = new THREE.Mesh(new THREE.BoxGeometry(0.75, oh, od), obsidianMat);
    outBack.position.set(-ow / 2 + 0.38, oh / 2, 0);
    const outN = new THREE.Mesh(new THREE.BoxGeometry(ow, oh, 0.75), obsidianMat);
    outN.position.set(0, oh / 2, -od / 2 + 0.38);
    const outS = new THREE.Mesh(new THREE.BoxGeometry(ow, oh, 0.75), obsidianMat);
    outS.position.set(0, oh / 2, od / 2 - 0.38);
    out.add(outFloor, outBack, outN, outS);
    for (const sz of [-1, 1]) {
      const ew = new THREE.Mesh(new THREE.BoxGeometry(0.75, oh, 6.2), obsidianMat);
      ew.position.set(ow / 2 - 0.38, oh / 2, sz * 5.9);
      out.add(ew);
    }

    const upperOut = new THREE.Mesh(new THREE.BoxGeometry(ow - 1, 5.2, od - 1), obsidianMat);
    upperOut.position.set(0, oh + 2.6, 0);
    upperOut.castShadow = !isSoftwareGl;
    const outBand = new THREE.Mesh(new THREE.BoxGeometry(ow - 0.6, 0.28, od - 0.6), cyanGlowMat);
    outBand.position.set(0, oh + 0.1, 0);
    const outRadome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 10), dishMat);
    outRadome.position.set(-2.5, oh + 7.2, 0);
    const outSign = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 2.1),
      new THREE.MeshStandardMaterial({
        map: textures.signIntelOutpost,
        emissive: 0xffffff,
        emissiveMap: textures.signIntelOutpost,
        emissiveIntensity: 0.6,
      }),
    );
    outSign.rotation.y = Math.PI / 2;
    outSign.position.set(ow / 2 + 0.2, 6.4, 0);
    const outLight = new THREE.PointLight(0x22d3ee, 2.0, 22, 1.3);
    outLight.position.set(0, 4.1, 0);
    const outConsole = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 4.6), obsidianMat);
    outConsole.position.set(-4.2, 0.6, 0);
    const outScreen = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.3, 3.8), cyanGlowMat);
    outScreen.position.set(-5.2, 1.7, 0);
    out.add(upperOut, outBand, outRadome, outSign, outLight, outConsole, outScreen);

    out.position.set(ox, 0, oz);
    scene.add(out);
    colliders.push(
      { minX: ox - 10.3, maxX: ox - 9.2, minZ: oz - 9.3, maxZ: oz + 9.3, height: 10.5, kind: 'wall' },
      { minX: ox - 10.3, maxX: ox + 10.3, minZ: oz - 9.3, maxZ: oz - 8.2, height: 10.5, kind: 'wall' },
      { minX: ox - 10.3, maxX: ox + 10.3, minZ: oz + 8.2, maxZ: oz + 9.3, height: 10.5, kind: 'wall' },
      { minX: ox + 9.2, maxX: ox + 10.3, minZ: oz - 9.3, maxZ: oz - 2.9, height: 10.5, kind: 'wall' },
      { minX: ox + 9.2, maxX: ox + 10.3, minZ: oz + 2.9, maxZ: oz + 9.3, height: 10.5, kind: 'wall' },
      { minX: ox - 5.6, maxX: ox - 2.8, minZ: oz - 2.5, maxZ: oz + 2.5, height: 1.6, kind: 'prop' },
      { minX: ox - 9.9, maxX: ox + 9.9, minZ: oz - 8.9, maxZ: oz + 8.9, minY: 4.8, height: 10.6, kind: 'building' },
    );
  };
  buildIntelligenceBuildings();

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
  buildGasStation(-468, 25);
  buildGasStation(-135, 455);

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
  buildBillboard(-372, -304, Math.PI * 0.24, textures.signJounieh);

  // Café Outdoor Tables & Umbrellas
  const addCafePatio = (x: number, z: number) => {
    const patio = new THREE.Group();
    const umbrellaMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
    const tableMat = new THREE.MeshStandardMaterial({ color: 0x8c5a32, roughness: 0.52 });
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
  addCafePatio(-395, -298);
  addCafePatio(-177, 235);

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
  // New Jounieh coastal boulevard palms + Casino forecourt palms + Airport & Beachfront palms
  for (let z = -305; z <= 45; z += 26) {
    rawPalms.push([-348, z], [-602, z]);
  }
  for (let x = -575; x <= -375; x += 32) {
    rawPalms.push([x, -232], [x, -302], [x, -112]);
  }
  for (let z = 154; z <= 318; z += 26) {
    rawPalms.push([-192, z]);
  }
  rawPalms.push([-558, -242], [-532, -242], [-125, 386], [-65, 386], [-25, 386]);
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
    // Jounieh Park & Avenues
    [-407, -184],
    [-383, -184],
    [-407, -160],
    [-383, -160],
    [-492, -160],
    [-518, -110],
    [-442, 42],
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
  // Connecting Bridge Deck Lamps (both sides of span)
  for (let bx = -340; bx <= -170; bx += 28) {
    rawLamps.push([bx, -322.6, Math.PI / 2], [bx, -307.4, -Math.PI / 2]);
  }
  // Second City (Jounieh) & Airport Boulevard Street Lamps
  for (let jz = -300; jz <= 40; jz += 42) {
    rawLamps.push([-350, jz, Math.PI], [-495, jz, 0]);
  }
  for (let jx = -575; jx <= -375; jx += 42) {
    rawLamps.push([jx, -230, Math.PI / 2], [jx, -304, -Math.PI / 2]);
  }
  for (let ax = -155; ax <= 25; ax += 36) {
    rawLamps.push([ax, 391, Math.PI / 2]);
  }
  // Beach Drive, Prison Perimeter & Military Base Street Lamps
  for (let bz = 155; bz <= 315; bz += 38) {
    rawLamps.push([-174, bz, Math.PI]);
  }
  for (let mz = 195; mz <= 535; mz += 48) {
    rawLamps.push([-422, mz, Math.PI]);
  }
  rawLamps.push([148, 206, Math.PI / 2], [148, 224, -Math.PI / 2], [268, 190, Math.PI], [268, 250, Math.PI]);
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

  // Instanced Mediterranean Flower Beds & Ornamental Shrubs (Parks, Corniche, Casino Forecourt, Jounieh)
  const rawFlowers: [number, number][] = [
    [-43, 129], [-29, 129], [-43, 143], [-29, 143],
    [25, 271], [39, 271], [25, 285], [39, 285],
    [-161, -210], [-161, -90], [-161, 10], [-161, 110],
    [-401, -178], [-389, -178], [-401, -166], [-389, -166],
    [-554, -249], [-536, -249], [-554, -239], [-536, -239],
  ];
  const flowerPositions = rawFlowers.filter(([fx, fz]) => isClearPropPosition(fx, fz, 1.5, 0.8));
  if (flowerPositions.length > 0) {
    const bushGeo = ensureNonIndexed(new THREE.DodecahedronGeometry(0.65, 0));
    bushGeo.scale(1.2, 0.72, 1.2);
    bushGeo.translate(0, 0.35, 0);
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.82 });
    const bloomGeo = ensureNonIndexed(new THREE.DodecahedronGeometry(0.24, 0));
    bloomGeo.translate(0.18, 0.68, 0.12);
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.65 });
    const bushes = new THREE.InstancedMesh(bushGeo, bushMat, flowerPositions.length);
    const blooms = new THREE.InstancedMesh(bloomGeo, bloomMat, flowerPositions.length);
    const flowerColors = [0xec4899, 0xf59e0b, 0xef4444, 0xa855f7];
    flowerPositions.forEach(([fx, fz], idx) => {
      dummy.position.set(fx, groundHeightAt(fx, fz), fz);
      dummy.rotation.set(0, idx * 1.1, 0);
      dummy.scale.setScalar(0.9 + (idx % 3) * 0.14);
      dummy.updateMatrix();
      bushes.setMatrixAt(idx, dummy.matrix);
      blooms.setMatrixAt(idx, dummy.matrix);
      tint.setHex(flowerColors[idx % flowerColors.length]);
      blooms.setColorAt(idx, tint);
    });
    bushes.instanceMatrix.needsUpdate = true;
    blooms.instanceMatrix.needsUpdate = true;
    if (blooms.instanceColor) blooms.instanceColor.needsUpdate = true;
    bushes.computeBoundingSphere();
    blooms.computeBoundingSphere();
    scene.add(bushes, blooms);
  }

  // 12B. Realistic Road Traffic Signs (STOP, Speed 50 Limit & Highway Directional Gantries)
  const buildTrafficSigns = () => {
    const signGroup = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.35 });
    const stopMat = new THREE.MeshStandardMaterial({ map: textures.roadSignStop, transparent: true, roughness: 0.4 });
    const speedMat = new THREE.MeshStandardMaterial({ map: textures.roadSignSpeed, transparent: true, roughness: 0.4 });

    const signPlacements: { x: number; z: number; rot: number; kind: 'stop' | 'speed' }[] = [
      { x: -133, z: 11, rot: 0, kind: 'stop' },
      { x: -63, z: 11, rot: 0, kind: 'speed' },
      { x: 9, z: -111, rot: Math.PI / 2, kind: 'stop' },
      { x: -133, z: 166, rot: 0, kind: 'speed' },
      { x: -151, z: -298, rot: -Math.PI / 2, kind: 'speed' },
      { x: -350, z: -298, rot: Math.PI / 2, kind: 'speed' },
      { x: -421, z: 46, rot: 0, kind: 'stop' },
      { x: 131, z: 206, rot: -Math.PI / 2, kind: 'stop' },
      { x: -9, z: 388, rot: 0, kind: 'speed' },
    ];
    for (const sp of signPlacements) {
      const y = groundHeightAt(sp.x, sp.z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.0, 6), poleMat);
      post.position.set(sp.x, y + 1.5, sp.z);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.95),
        sp.kind === 'stop' ? stopMat : speedMat,
      );
      face.position.set(sp.x, y + 2.85, sp.z);
      face.rotation.y = sp.rot;
      signGroup.add(post, face);
    }

    // Highway Overhead Directional Gantries (Airport Southbound & Bay Bridge Gateway)
    const gantryMat = new THREE.MeshStandardMaterial({
      map: textures.roadSignHighway,
      emissive: 0xffffff,
      emissiveMap: textures.roadSignHighway,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    for (const [gx, gz, grot] of [
      [0, 345, Math.PI],
      [-150, -315, -Math.PI / 2],
      [-430, 68, Math.PI],
    ]) {
      const gy = groundHeightAt(gx, gz);
      const gBridge = new THREE.Group();
      for (const sx of [-8.2, 8.2]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.8, 8), poleMat);
        leg.position.set(sx, 3.4, 0);
        gBridge.add(leg);
      }
      const truss = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.45, 0.45), poleMat);
      truss.position.set(0, 6.7, 0);
      const board = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.8, 0.22), gantryMat);
      board.position.set(0, 6.2, 0);
      gBridge.add(truss, board);
      gBridge.position.set(gx, gy, gz);
      gBridge.rotation.y = grot;
      signGroup.add(gBridge);
    }
    scene.add(signGroup);
  };
  buildTrafficSigns();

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
                : spot.kind === 'casino'
                  ? 0xf472b6
                  : spot.kind === 'hospital'
                    ? 0xf87171
                    : spot.kind === 'store'
                      ? 0x34d399
                      : spot.kind === 'courthouse'
                        ? 0xeab308
                        : spot.kind === 'intel'
                          ? 0x22d3ee
                          : spot.kind === 'dock'
                            ? 0x0ea5e9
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
    [-456, -242, 24, 14],
    [-468, -148, 22, 11],
    [-95, 412, 34, 14],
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
      new THREE.MeshStandardMaterial({ color: 0x8c5a32, roughness: 0.55 }),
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
      cloudMat.color.setHex(0xffdfc4);
      cloudMat.emissive.setHex(0xd4845a);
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
      cloudMat.color.setHex(0xf4f7fb);
      cloudMat.emissive.setHex(0x3b4d6b);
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
      cloudMat.color.setHex(0xf6be98);
      cloudMat.emissive.setHex(0x964a46);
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
      cloudMat.color.setHex(0x2a3b58);
      cloudMat.emissive.setHex(0x101829);
      windowMaterials.forEach((m) => (m.emissiveIntensity = 0.95));
    }
  };

  return {
    skyDome,
    cloudGroup,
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
