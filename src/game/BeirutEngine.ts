import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createSkyEnvironment } from './skyEnv';
import {
  ColliderGrid,
  moveCircle,
  pointInOriented,
  resolveCircleAgainstBoxes,
  resolveCircleAgainstOriented,
  STEP_HEIGHT,
  supportHeightAt,
} from './physics';
import { gameAudio } from './audio';
import { buildBeirutWorld, BeirutWorldAssets } from './beirutWorld';
import {
  animateCharacterRig,
  CharacterRig,
  createCharacterModel,
  createVehicleModel,
  setCharacterEquippedWeapon,
  VehicleRig,
} from './models';
import {
  clearGameSave,
  loadGameSave,
  persistGameSave,
} from './saveSystem';
import { createBeirutTextures, BeirutTexturePack } from './textures';
import {
  ControlMode,
  GamePhase,
  GangId,
  HudSnapshot,
  InputState,
  InteractSpot,
  MinimapEntity,
  MissionId,
  SaveData,
  TimeOfDay,
  VehicleType,
  WeaponId,
  WeaponInventoryItem,
} from './types';
import {
  GANG_ZONES,
  getDistrictAt,
  groundHeightAt,
  HELIPADS,
  INTERACT_SPOTS,
  MISSION_MAP,
  MISSIONS,
  VEHICLE_SPECS,
  WEAPON_SPECS,
  WORLD_BOUNDS,
} from './worldData';

interface VehicleEntity {
  id: string;
  type: VehicleType;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  heading: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number;
  steerAngle: number;
  wheelSpin: number;
  rotorSpeed: number;
  isHeli: boolean;
  hp: number;
  maxHp: number;
  isAi: boolean;
  aiWaypoints?: { x: number; z: number }[];
  aiWpIdx: number;
  aiSpeed: number;
  isPolice: boolean;
  isSwat?: boolean;
  isRival?: boolean;
  deployedOfficer?: boolean;
  gangId?: GangId;
}

interface PoliceOfficerEntity {
  rig: CharacterRig;
  x: number;
  z: number;
  heading: number;
  hp: number;
  fireCooldown: number;
  isHostileGuard?: boolean;
}

interface GangMemberEntity {
  rig: CharacterRig;
  gangId: GangId;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  heading: number;
  hp: number;
  fireCooldown: number;
  patrolAngle: number;
}

interface PedestrianEntity {
  rig: CharacterRig;
  x: number;
  z: number;
  heading: number;
  speed: number;
  waypoints: { x: number; z: number }[];
  wpIdx: number;
  scaredTimer: number;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface TracerBeam {
  line: THREE.Line;
  life: number;
}

const _camTarget = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _aimOrigin = new THREE.Vector3();
const _aimDir = new THREE.Vector3();

const TRAFFIC_LOOPS: { x: number; z: number }[][] = [
  [
    { x: -142, z: -315 },
    { x: -142, z: 20 },
    { x: 0, z: 20 },
    { x: 0, z: -315 },
  ],
  [
    { x: -142, z: 315 },
    { x: -142, z: -120 },
    { x: 65, z: -120 },
    { x: 65, z: 315 },
  ],
  [
    { x: 0, z: 100 },
    { x: 122, z: 100 },
    { x: 122, z: -185 },
    { x: 0, z: -185 },
  ],
  [
    { x: -72, z: -245 },
    { x: -72, z: 240 },
    { x: 65, z: 240 },
    { x: 65, z: -245 },
  ],
  [
    { x: -142, z: 240 },
    { x: -142, z: 315 },
    { x: 122, z: 315 },
    { x: 122, z: 240 },
  ],
];

const POLICE_SPAWN_NODES: { x: number; z: number }[] = [
  { x: -142, z: -245 },
  { x: -142, z: -120 },
  { x: -142, z: 100 },
  { x: -142, z: 240 },
  { x: -72, z: -120 },
  { x: -72, z: 240 },
  { x: 0, z: -185 },
  { x: 0, z: 315 },
  { x: 65, z: -120 },
  { x: 65, z: 175 },
  { x: 122, z: 20 },
  { x: 122, z: 240 },
];

const PEDESTRIAN_PATHS: { x: number; z: number }[][] = [
  [
    { x: -64, z: 31 },
    { x: -12, z: 31 },
    { x: -12, z: 9 },
    { x: -64, z: 9 },
  ],
  [
    { x: -158, z: -180 },
    { x: -158, z: 220 },
  ],
  [
    { x: -154, z: -234 },
    { x: 20, z: -234 },
  ],
  [
    { x: -24, z: -108 },
    { x: 24, z: -108 },
    { x: 24, z: -132 },
    { x: -24, z: -132 },
  ],
  [
    { x: 52, z: 40 },
    { x: 52, z: 185 },
    { x: 78, z: 185 },
    { x: 78, z: 40 },
  ],
  [
    { x: -62, z: 252 },
    { x: 52, z: 252 },
  ],
];

export class BeirutEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private textures: BeirutTexturePack;
  private world: BeirutWorldAssets;
  private colliderGrid: ColliderGrid | null = null;
  private isSoftwareGl: boolean;
  private isMobileDevice: boolean;
  private postFxEnabled = false;
  private postFx: EffectComposer | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private phase: GamePhase = 'title';
  private timeOfDay: TimeOfDay = 'day';
  private frameId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudSyncTimer = 0;
  private onHudUpdate: (snap: HudSnapshot) => void;

  // Player state
  private playerRig: CharacterRig;
  private playerX = -46;
  private playerY = 0;
  private playerZ = 31;
  private playerVy = 0;
  private playerHeading = Math.PI;
  private playerSpeed = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private health = 100;
  private maxHealth = 100;
  private stamina = 100;
  private cash = 600;

  // Weapons state
  private equippedWeapon: WeaponId = 'unarmed';
  private weapons: Record<WeaponId, WeaponInventoryItem>;
  private fireCooldown = 0;
  private reloadTimer = 0;
  private muzzleFlashTimer = 0;

  // Camera state
  private camYaw = 0.25;
  private camPitch = 0.32;
  private camDistance = 7.0;
  private camShake = 0;
  private hitstopTimer = 0;
  private titleOrbitAngle = 0.4;

  // Vehicles, Traffic, Police, Gangs & Pedestrians
  private vehicles: VehicleEntity[] = [];
  private activeVehicle: VehicleEntity | null = null;
  private policeOfficers: PoliceOfficerEntity[] = [];
  private gangMembers: GangMemberEntity[] = [];
  private pedestrians: PedestrianEntity[] = [];
  private unlockedVehicles: VehicleType[] = ['service_taxi'];
  private selectedGarageVehicle: VehicleType = 'service_taxi';
  private parachuteActive = false;

  // Missions, Gangs, Custom Pin & Wanted
  private activeMission: MissionId | null = null;
  private missionStep = 0;
  private missionTimer = 0;
  private completedMissions = new Set<MissionId>();
  private wantedLevel = 0;
  private wantedCooldown = 0;
  private wantedEvading = false;
  private policeSpawnTimer = 0;
  private rivalVehicle: VehicleEntity | null = null;
  private gangHostileTimers: Record<GangId, number> = {
    marina_syndicate: 0,
    corniche_wolves: 0,
    east_falcons: 0,
  };
  private customPinX: number | null = null;
  private customPinZ: number | null = null;

  // Notifications
  private notificationAr: string | null = null;
  private notificationEn: string | null = null;
  private notificationTimer = 0;

  // Pooled particles & tracers
  private particles: Particle[] = [];
  private particleIdx = 0;
  private tracers: TracerBeam[] = [];

  public input: InputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    crouch: false,
    aim: false,
    fireHeld: false,
    jumpJustPressed: false,
    reloadJustPressed: false,
    interactJustPressed: false,
    enterCarJustPressed: false,
    hornJustPressed: false,
    joyX: 0,
    joyY: 0,
    joyActive: false,
    steerAnalog: 0,
    gasHeld: false,
    brakeHeld: false,
    reverseHeld: false,
    heliUpHeld: false,
    heliDownHeld: false,
    heliPitch: 0,
    heliYaw: 0,
    camDeltaYaw: 0,
    camDeltaPitch: 0,
  };

  private webglLost = false;
  private disposed = false;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snap: HudSnapshot) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    // Load saved player progression
    const save = loadGameSave();
    this.cash = save.cash;
    this.equippedWeapon = save.equippedWeapon;
    this.weapons = save.weapons;
    this.unlockedVehicles = save.unlockedVehicles;
    this.selectedGarageVehicle = save.selectedGarageVehicle;
    this.completedMissions = new Set(save.completedMissions);
    this.wantedLevel = save.wantedLevel;
    this.wantedCooldown = this.wantedLevel > 0 ? 15 : 0;
    this.timeOfDay = save.timeOfDay;

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // Phase 1: post-processing is opt-out on touch-first devices and software
    // rasterisers, where the extra full-screen passes would cost more frames
    // than they add polish.
    this.isMobileDevice = (() => {
      try {
        return window.matchMedia('(pointer: coarse)').matches;
      } catch {
        return false;
      }
    })();
    this.postFxEnabled = !this.isSoftwareGl && !this.isMobileDevice;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.webglLost = true;
      this.pushHud();
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.webglLost = false;
      this.pushHud();
    });

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xcfe2f0, 0.0022);

    // Environment lighting is baked from the actual sky after the world is
    // built (see refreshSkyEnvironment), so the old indoor studio probe is gone.

    this.camera = new THREE.PerspectiveCamera(
      58,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.2,
      820,
    );

    this.hemiLight = new THREE.HemisphereLight(0xbbe0ff, 0x9b876a, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    this.sunLight.position.set(-60, 95, 55);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    // Tighter cascade: same texel budget spread over a smaller area means
    // noticeably crisper contact shadows on streets and vehicles.
    const d = 62;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 280;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    rimLight.position.set(85, 45, -90);
    this.scene.add(rimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createBeirutTextures(maxAniso);
    this.world = buildBeirutWorld(this.scene, this.textures, this.isSoftwareGl);
    this.colliderGrid = new ColliderGrid(this.world.colliders);
    this.world.applyTimeOfDay(
      this.timeOfDay,
      this.scene,
      this.sunLight,
      this.hemiLight,
    );

    // Phase 1: sky-derived outdoor IBL + optional post-processing chain.
    this.refreshSkyEnvironment();
    this.setupPostFx();

    // Player Character (Tarek)
    this.playerRig = createCharacterModel(this.textures, {
      skinHex: 0xd8a17e,
      shirtHex: 0xf7f4ed,
      jacketHex: 0x3a4e3f,
      pantsHex: 0x26313f,
      hairHex: 0x1b1613,
      hasBeard: true,
      castShadow: !this.isSoftwareGl,
    });
    setCharacterEquippedWeapon(this.playerRig, this.equippedWeapon);
    this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.scene.add(this.playerRig.group);

    this.spawnInitialWorldActors();

    // Pooled Particles
    const pGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    for (let i = 0; i < 42; i++) {
      const pMat = new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.5 });
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.lastTime = performance.now();
    this.pushHud();
    this.loop();
  }

  private saveProgress() {
    const data: SaveData = {
      version: 2,
      cash: Math.round(this.cash),
      equippedWeapon: this.equippedWeapon,
      weapons: this.weapons,
      unlockedVehicles: this.unlockedVehicles,
      selectedGarageVehicle: this.selectedGarageVehicle,
      completedMissions: Array.from(this.completedMissions),
      wantedLevel: this.wantedLevel,
      timeOfDay: this.timeOfDay,
    };
    persistGameSave(data);
  }

  public resetSaveProgress() {
    const def = clearGameSave();
    this.cash = def.cash;
    this.equippedWeapon = def.equippedWeapon;
    this.weapons = def.weapons;
    this.unlockedVehicles = def.unlockedVehicles;
    this.selectedGarageVehicle = def.selectedGarageVehicle;
    this.completedMissions = new Set();
    this.wantedLevel = 0;
    this.wantedCooldown = 0;
    this.timeOfDay = def.timeOfDay;
    setCharacterEquippedWeapon(this.playerRig, this.equippedWeapon);
    this.world.applyTimeOfDay(
      this.timeOfDay,
      this.scene,
      this.sunLight,
      this.hemiLight,
    );
    this.clearAllPoliceOfficers();
    this.restartGame();
    this.triggerNotify('تم مسح التقدم المحفوظ', 'Saved progress reset', 2.8);
  }

  public cycleTimeOfDay() {
    const order: TimeOfDay[] = ['sunrise', 'day', 'sunset', 'night'];
    const next = order[(order.indexOf(this.timeOfDay) + 1) % order.length];
    this.setTimeOfDay(next);
  }

  public setTimeOfDay(mode: TimeOfDay) {
    this.timeOfDay = mode;
    this.world.applyTimeOfDay(mode, this.scene, this.sunLight, this.hemiLight);
    // Re-bake the sky probe so reflections and ambient tint match the new sky.
    this.refreshSkyEnvironment();
    const hlIntensity =
      mode === 'night'
        ? 2.8
        : mode === 'sunset' || mode === 'sunrise'
          ? 1.8
          : 1.1;
    this.vehicles.forEach((v) => {
      v.rig.headLightMat.emissiveIntensity = hlIntensity;
    });
    this.saveProgress();
    this.pushHud();
  }

  private spawnInitialWorldActors() {
    // Parked vehicles cleanly placed in Parking Lots, Showrooms & Roadside Bays (NEVER inside driving lanes!)
    this.addVehicle('parked_taxi_hamra', 'service_taxi', -40, 31, Math.PI * 0.5, false);
    this.addVehicle('parked_lot_ferrari', 'ferrari_gt', -103, 35, 0, false);
    this.addVehicle('parked_lot_suv', 'mountain_suv', -112, 35, 0, false);
    this.addVehicle('parked_lot_compact', 'city_compact', -103, 42, Math.PI, false);
    this.addVehicle('parked_marina_lambo', 'lamborghini_v12', -103, -256, 0, false);
    this.addVehicle('parked_marina_porsche', 'porsche_911', -112, -256, 0, false);
    this.addVehicle('parked_verdun_ferrari', 'ferrari_gt', -31, 255, Math.PI * 0.5, false);
    this.addVehicle('parked_verdun_lambo', 'lamborghini_v12', -42, 255, Math.PI * 0.5, false);
    this.addVehicle('parked_verdun_porsche', 'porsche_911', -36, 259, 0, false);
    this.addVehicle('parked_dt_sport', 'sport_coupe', 29, -137, 0, false);
    this.addVehicle('parked_dt_porsche', 'porsche_911', 39, -137, 0, false);
    this.addVehicle('parked_park_taxi', 'service_taxi', -26, 108, Math.PI * 0.5, false);
    this.addVehicle('parked_police_hq_1', 'police_cruiser', 24, -67, Math.PI, false);
    this.addVehicle('parked_police_hq_2', 'police_cruiser', 44, -67, Math.PI, false);

    // Helicopters stationed on Hamra & Marina Helipads
    this.addVehicle(
      'helipad_hamra_heli',
      'helicopter',
      HELIPADS[0].x,
      HELIPADS[0].z,
      Math.PI * 0.5,
      false,
    );
    this.addVehicle(
      'helipad_marina_heli',
      'helicopter',
      HELIPADS[1].x,
      HELIPADS[1].z,
      0,
      false,
    );

    const trafficTypes: VehicleType[] = [
      'service_taxi',
      'city_compact',
      'porsche_911',
      'mountain_suv',
      'sport_coupe',
      'ferrari_gt',
      'service_taxi',
      'city_compact',
      'lamborghini_v12',
      'police_cruiser',
      'police_cruiser',
    ];
    trafficTypes.forEach((vType, idx) => {
      const loop = TRAFFIC_LOOPS[idx % TRAFFIC_LOOPS.length];
      const wpIdx = idx % loop.length;
      const wp = loop[wpIdx];
      const next = loop[(wpIdx + 1) % loop.length];
      const heading = Math.atan2(next.x - wp.x, next.z - wp.z);
      this.addVehicle(`traffic_${idx}`, vType, wp.x, wp.z, heading, true, {
        waypoints: loop,
        wpIdx: (wpIdx + 1) % loop.length,
        aiSpeed: vType === 'police_cruiser' ? 14 : vType === 'ferrari_gt' || vType === 'lamborghini_v12' ? 16 : 11 + (idx % 4) * 1.5,
        isPolice: vType === 'police_cruiser',
      });
    });

    // Gang Territory Parked Cars & Armed Gang NPCs
    for (const gz of GANG_ZONES) {
      this.addVehicle(
        `gang_car_${gz.id}`,
        gz.id === 'east_falcons' ? 'mountain_suv' : 'sport_coupe',
        gz.centerX + 8,
        gz.centerZ - 4,
        Math.PI * 0.25,
        false,
        { customColor: gz.carColorHex, gangId: gz.id },
      );

      const bandanaNum = parseInt(gz.colorHex.slice(1), 16);
      for (let j = 0; j < 3; j++) {
        const angle = (j / 3) * Math.PI * 2;
        const gx = gz.centerX + Math.cos(angle) * 7.5;
        const gzPos = gz.centerZ + Math.sin(angle) * 7.5;
        const rig = createCharacterModel(this.textures, {
          jacketHex: gz.jacketHex,
          shirtHex: 0x111827,
          pantsHex: 0x18181b,
          bandanaHex: bandanaNum,
          hasSunglasses: true,
          hasBeard: j % 2 === 0,
          castShadow: false,
        });
        setCharacterEquippedWeapon(rig, j === 0 ? 'smg' : 'pistol');
        rig.group.position.set(gx, groundHeightAt(gx, gzPos), gzPos);
        this.scene.add(rig.group);
        this.gangMembers.push({
          rig,
          gangId: gz.id,
          homeX: gx,
          homeZ: gzPos,
          x: gx,
          z: gzPos,
          heading: angle,
          hp: 85,
          fireCooldown: 0.7 + j * 0.25,
          patrolAngle: angle,
        });
      }
    }

    const pedOutfits = [
      { jacketHex: 0x5c3d2e, shirtHex: 0xfef3c7, pantsHex: 0x334155, hasBeard: true },
      { jacketHex: 0x1e3a8a, shirtHex: 0xffffff, pantsHex: 0x1e293b, hasBeard: false },
      { jacketHex: 0x7f1d1d, shirtHex: 0xf5f5f4, pantsHex: 0x27272a, hasBeard: true },
      { jacketHex: 0x0f766e, shirtHex: 0xfafaf9, pantsHex: 0x3f3f46, hasBeard: false },
      { jacketHex: 0x6b21a8, shirtHex: 0xfef2f2, pantsHex: 0x1f2937, hasBeard: false },
    ];
    for (let i = 0; i < 14; i++) {
      const path = PEDESTRIAN_PATHS[i % PEDESTRIAN_PATHS.length];
      const startWp = path[i % path.length];
      const outfit = pedOutfits[i % pedOutfits.length];
      const rig = createCharacterModel(this.textures, {
        ...outfit,
        castShadow: false,
      });
      const px = startWp.x + ((i % 3) - 1) * 1.6;
      const pz = startWp.z + ((i % 2) - 0.5) * 1.6;
      rig.group.position.set(px, groundHeightAt(px, pz), pz);
      this.scene.add(rig.group);
      this.pedestrians.push({
        rig,
        x: px,
        z: pz,
        heading: 0,
        speed: 2.1 + (i % 3) * 0.45,
        waypoints: path,
        wpIdx: (i + 1) % path.length,
        scaredTimer: 0,
      });
    }
  }

  private addVehicle(
    id: string,
    type: VehicleType,
    x: number,
    z: number,
    heading: number,
    isAi: boolean,
    aiOpts?: {
      waypoints?: { x: number; z: number }[];
      wpIdx?: number;
      aiSpeed?: number;
      isPolice?: boolean;
      isSwat?: boolean;
      isRival?: boolean;
      customColor?: number;
      gangId?: GangId;
    },
  ): VehicleEntity {
    const rig = createVehicleModel(type, this.textures, aiOpts?.customColor);
    const y = groundHeightAt(x, z);
    rig.group.position.set(x, y, z);
    rig.group.rotation.y = heading;
    rig.headLightMat.emissiveIntensity =
      this.timeOfDay === 'night' ? 2.8 : this.timeOfDay === 'sunset' ? 1.8 : 1.1;
    this.scene.add(rig.group);

    const spec = VEHICLE_SPECS[type];
    const entity: VehicleEntity = {
      id,
      type,
      rig,
      x,
      y,
      z,
      heading,
      vx: 0,
      vy: 0,
      vz: 0,
      speed: 0,
      steerAngle: 0,
      wheelSpin: 0,
      rotorSpeed: 0,
      isHeli: Boolean(spec.isHelicopter),
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      isAi,
      aiWaypoints: aiOpts?.waypoints,
      aiWpIdx: aiOpts?.wpIdx ?? 0,
      aiSpeed: aiOpts?.aiSpeed ?? 12,
      isPolice: aiOpts?.isPolice ?? (type === 'police_cruiser' || type === 'tactical_swat'),
      isSwat: aiOpts?.isSwat ?? type === 'tactical_swat',
      isRival: aiOpts?.isRival,
      gangId: aiOpts?.gangId,
    };
    this.vehicles.push(entity);
    return entity;
  }

  public setPhase(phase: GamePhase) {
    this.phase = phase;
    if (phase === 'playing') {
      gameAudio.unlock();
    } else {
      gameAudio.stopEngine();
      gameAudio.stopSiren();
    }
    this.pushHud();
  }

  public restartGame() {
    this.exitVehicleIfIn();
    this.playerX = -46;
    this.playerZ = 31;
    this.playerY = groundHeightAt(this.playerX, this.playerZ);
    this.playerVy = 0;
    this.playerHeading = Math.PI;
    this.health = 100;
    this.stamina = 100;
    this.wantedLevel = 0;
    this.wantedCooldown = 0;
    this.wantedEvading = false;
    this.activeMission = null;
    this.world.missionBeacon.visible = false;
    this.removeRival();
    this.clearAllPoliceOfficers();
    this.phase = 'playing';
    this.saveProgress();
    this.pushHud();
  }

  public respawnFromBusted() {
    this.exitVehicleIfIn();
    this.cash = Math.max(0, this.cash - 75);
    this.health = 100;
    this.stamina = 100;
    this.wantedLevel = 0;
    this.wantedCooldown = 0;
    this.wantedEvading = false;
    this.activeMission = null;
    this.world.missionBeacon.visible = false;
    this.removeRival();
    this.clearAllPoliceOfficers();
    this.playerX = -46;
    this.playerZ = 31;
    this.playerY = groundHeightAt(this.playerX, this.playerZ);
    this.playerVy = 0;
    this.phase = 'playing';
    this.saveProgress();
    this.triggerNotify(
      'تمت معالجتك وإطلاق سراحك في الحمرا (-$75)',
      'Discharged at Hamra Clinic (-$75)',
      3.5,
    );
    this.pushHud();
  }

  public setMuted(muted: boolean) {
    gameAudio.setMuted(muted);
    this.pushHud();
  }

  public zoomCamera(delta: number) {
    this.camDistance = THREE.MathUtils.clamp(this.camDistance + delta, 3.8, 16);
  }

  public triggerNotify(ar: string, en: string, duration = 3.6) {
    this.notificationAr = ar;
    this.notificationEn = en;
    this.notificationTimer = duration;
    this.pushHud();
  }

  public setCustomPin(x: number, z: number) {
    this.customPinX = THREE.MathUtils.clamp(x, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX);
    this.customPinZ = THREE.MathUtils.clamp(z, WORLD_BOUNDS.minZ, WORLD_BOUNDS.maxZ);
    const py = groundHeightAt(this.customPinX, this.customPinZ);
    this.world.waypointBeacon.visible = true;
    this.world.waypointBeacon.position.set(this.customPinX, py, this.customPinZ);
    gameAudio.playChime('checkpoint');
    this.triggerNotify(
      'تم تثبيت نقطة الوجهة على الخريطة',
      'GPS destination waypoint pinned',
      2.6,
    );
    this.pushHud();
  }

  public clearCustomPin() {
    this.customPinX = null;
    this.customPinZ = null;
    this.world.waypointBeacon.visible = false;
    this.pushHud();
  }

  public repairActiveVehicle(): boolean {
    const v =
      this.activeVehicle ??
      this.findNearestVehicle(this.playerX, this.playerZ, 8.0);
    if (!v) {
      this.triggerNotify(
        'لا توجد مركبة قريبة لإصلاحها',
        'No nearby vehicle to repair',
        2.4,
      );
      return false;
    }
    if (v.hp >= v.maxHp) {
      this.triggerNotify(
        'المركبة بحالة ممتازة بالفعل!',
        'Vehicle is already at full health!',
        2.2,
      );
      return false;
    }
    if (this.cash < 35) {
      this.triggerNotify('تحتاج $35 للإصلاح الكامل', 'Need $35 for full repair', 2.4);
      return false;
    }
    this.cash -= 35;
    v.hp = v.maxHp;
    gameAudio.playChime('cafe');
    this.saveProgress();
    this.triggerNotify(
      'تم إصلاح هيكل ومحرك المركبة بالكامل (-$35)',
      'Vehicle fully repaired (-$35)',
      2.8,
    );
    this.pushHud();
    return true;
  }

  // Weapons & Armory Methods
  public equipWeapon(id: WeaponId) {
    if (!this.weapons[id]?.owned) return;
    this.equippedWeapon = id;
    this.reloadTimer = 0;
    setCharacterEquippedWeapon(this.playerRig, id);
    this.saveProgress();
    this.pushHud();
  }

  public cycleWeapon(dir: 1 | -1 = 1) {
    const order: WeaponId[] = ['unarmed', 'pistol', 'shotgun', 'smg', 'rifle'];
    const owned = order.filter((w) => this.weapons[w]?.owned);
    if (owned.length <= 1) return;
    const idx = owned.indexOf(this.equippedWeapon);
    const next = owned[(idx + dir + owned.length) % owned.length];
    this.equipWeapon(next);
  }

  public buyOrEquipWeapon(id: WeaponId): boolean {
    const item = this.weapons[id];
    const spec = WEAPON_SPECS[id];
    if (!item || !spec) return false;
    if (item.owned) {
      this.equipWeapon(id);
      return true;
    }
    if (this.cash < spec.price) {
      this.triggerNotify('الرصيد غير كافٍ لشراء السلاح', 'Not enough cash', 2.4);
      return false;
    }
    this.cash -= spec.price;
    this.weapons[id] = {
      owned: true,
      ammoInMag: spec.magSize,
      ammoReserve: spec.ammoPackSize,
    };
    this.equippedWeapon = id;
    setCharacterEquippedWeapon(this.playerRig, id);
    gameAudio.playChime('mission');
    this.saveProgress();
    this.pushHud();
    return true;
  }

  public buyAmmo(id: WeaponId): boolean {
    const item = this.weapons[id];
    const spec = WEAPON_SPECS[id];
    if (!item?.owned || spec.ammoPrice <= 0) return false;
    if (this.cash < spec.ammoPrice) {
      this.triggerNotify('الرصيد غير كافٍ للذخيرة', 'Not enough cash for ammo', 2.4);
      return false;
    }
    this.cash -= spec.ammoPrice;
    item.ammoReserve += spec.ammoPackSize;
    gameAudio.playReload();
    this.saveProgress();
    this.pushHud();
    return true;
  }

  public selectOrBuyVehicle(type: VehicleType): boolean {
    const spec = VEHICLE_SPECS[type];
    if (!this.unlockedVehicles.includes(type)) {
      if (this.cash < spec.price) {
        this.triggerNotify(
          'الرصيد غير كافٍ لشراء هذه السيارة',
          'Not enough cash to unlock this vehicle',
          2.6,
        );
        return false;
      }
      this.cash -= spec.price;
      this.unlockedVehicles.push(type);
      gameAudio.playChime('mission');
    }
    this.selectedGarageVehicle = type;
    this.summonVehicleNearPlayer(type);
    this.saveProgress();
    this.pushHud();
    return true;
  }

  private summonVehicleNearPlayer(type: VehicleType) {
    this.exitVehicleIfIn();
    const spawnX = THREE.MathUtils.clamp(
      this.playerX + Math.sin(this.playerHeading) * 5.2,
      WORLD_BOUNDS.minX + 6,
      WORLD_BOUNDS.maxX - 6,
    );
    const spawnZ = THREE.MathUtils.clamp(
      this.playerZ + Math.cos(this.playerHeading) * 5.2,
      WORLD_BOUNDS.minZ + 6,
      WORLD_BOUNDS.maxZ - 6,
    );
    const summoned = this.addVehicle(
      `summon_${Date.now()}`,
      type,
      spawnX,
      spawnZ,
      this.playerHeading,
      false,
    );
    this.enterVehicle(summoned);
    this.triggerNotify(
      'تم استدعاء سيارتك الجديدة في الشارع!',
      'Your vehicle has arrived!',
      2.6,
    );
  }

  public startMission(id: MissionId) {
    const def = MISSION_MAP[id];
    if (!def) return;
    if (this.completedMissions.size < def.unlockAfterCompleted) {
      this.triggerNotify(
        'أتمم مهام سابقة لفتح هذه المهمة',
        'Complete prior missions to unlock',
        2.6,
      );
      return;
    }
    this.removeRival();
    this.clearAllPoliceOfficers();
    this.activeMission = id;
    this.missionStep = 0;
    this.missionTimer = def.timeLimit;
    if (def.wantedStars) {
      this.raiseWanted(def.wantedStars);
    }
    if (def.gangId) {
      this.gangHostileTimers[def.gangId] = 45;
      this.triggerNotify(
        'تنبيه: العصابة في حالة استنفار داخل منطقتها!',
        'Alert: Gang is hostile in their turf!',
        3.0,
      );
    }

    if (def.isRace) {
      const isGrandTour = def.id === 'supercar_grand_tour';
      const startX = isGrandTour ? -136 : -142;
      const startZ = isGrandTour ? 255 : 12;
      if (!this.activeVehicle) {
        const car = this.findNearestVehicle(this.playerX, this.playerZ, 999);
        if (car) this.enterVehicle(car);
      }
      if (this.activeVehicle) {
        this.activeVehicle.x = startX;
        this.activeVehicle.z = startZ;
        this.activeVehicle.y = groundHeightAt(startX, startZ);
        this.activeVehicle.heading = 0;
        this.activeVehicle.speed = 0;
        this.activeVehicle.vx = 0;
        this.activeVehicle.vz = 0;
      }
      this.rivalVehicle = this.addVehicle(
        'rival_racer',
        isGrandTour ? 'lamborghini_v12' : 'sport_coupe',
        startX + 5.5,
        startZ,
        0,
        true,
        {
          waypoints: def.checkpoints.map((c) => ({ x: c.x, z: c.z })),
          wpIdx: 0,
          aiSpeed: isGrandTour ? 39 : 29,
          customColor: isGrandTour ? 0xf5b301 : 0xf59e0b,
          isRival: true,
        },
      );
    }

    if (def.spawnHostilesAtStep === 0) {
      // Spawn hostile guards near Marina recovery point (-72, -245)
      this.spawnOfficerAt(-72, -242, true);
      this.spawnOfficerAt(-66, -247, true);
    }

    this.updateMissionBeacon();
    this.phase = 'playing';
    gameAudio.playChime('checkpoint');
    this.pushHud();
  }

  public abortMission() {
    this.activeMission = null;
    this.world.missionBeacon.visible = false;
    this.world.collectibleMesh.visible = false;
    this.removeRival();
    this.pushHud();
  }

  private removeRival() {
    if (this.rivalVehicle) {
      this.scene.remove(this.rivalVehicle.rig.group);
      this.vehicles = this.vehicles.filter((v) => v !== this.rivalVehicle);
      this.rivalVehicle = null;
    }
  }

  private clearAllPoliceOfficers() {
    for (const off of this.policeOfficers) {
      this.scene.remove(off.rig.group);
    }
    this.policeOfficers = [];
  }

  private updateMissionBeacon() {
    if (!this.activeMission) {
      this.world.missionBeacon.visible = false;
      this.world.collectibleMesh.visible = false;
      return;
    }
    const def = MISSION_MAP[this.activeMission];
    const cp = def.checkpoints[this.missionStep];
    if (!cp) {
      this.world.missionBeacon.visible = false;
      this.world.collectibleMesh.visible = false;
      return;
    }
    const gy = groundHeightAt(cp.x, cp.z);
    this.world.missionBeacon.visible = true;
    this.world.missionBeacon.position.set(cp.x, gy, cp.z);

    if (cp.isCollectible) {
      this.world.collectibleMesh.visible = true;
      this.world.collectibleMesh.position.set(cp.x, gy + 1.1, cp.z);
    } else {
      this.world.collectibleMesh.visible = false;
    }
  }

  private spawnParticles(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count: number,
    spread = 3.5,
  ) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleIdx];
      this.particleIdx = (this.particleIdx + 1) % this.particles.length;
      (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(1);
      p.mesh.visible = true;
      p.vx = (Math.random() - 0.5) * spread;
      p.vy = 1.2 + Math.random() * 2.8;
      p.vz = (Math.random() - 0.5) * spread;
      p.maxLife = 0.35 + Math.random() * 0.25;
      p.life = p.maxLife;
    }
  }

  private spawnTracer(start: THREE.Vector3, end: THREE.Vector3, colorHex: number) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      start.clone(),
      end.clone(),
    ]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.tracers.push({ line, life: 0.08 });
  }

  private findNearestVehicle(x: number, z: number, maxDist = 5.2): VehicleEntity | null {
    let best: VehicleEntity | null = null;
    let bestD = maxDist * maxDist;
    for (const v of this.vehicles) {
      if (v.isRival) continue;
      const dx = v.x - x;
      const dz = v.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD) {
        bestD = d2;
        best = v;
      }
    }
    return best;
  }

  private findNearestSpot(x: number, z: number): InteractSpot | null {
    for (const s of INTERACT_SPOTS) {
      const dx = s.x - x;
      const dz = s.z - z;
      if (dx * dx + dz * dz <= s.radius * s.radius) {
        return s;
      }
    }
    return null;
  }

  private enterVehicle(v: VehicleEntity) {
    this.activeVehicle = v;
    this.parachuteActive = false;
    v.isAi = false;
    v.speed = Math.hypot(v.vx, v.vz);
    this.playerRig.group.visible = false;
    if (v.gangId) {
      this.gangHostileTimers[v.gangId] = 30;
    }
    // Clear foot controls so walking joystick/combat never leaks into driving/flight
    this.input.joyActive = false;
    this.input.joyX = 0;
    this.input.joyY = 0;
    this.input.aim = false;
    this.input.fireHeld = false;
    this.input.crouch = false;
    this.input.steerAnalog = 0;
    this.input.gasHeld = false;
    this.input.brakeHeld = false;
    this.input.reverseHeld = false;
    this.input.heliUpHeld = false;
    this.input.heliDownHeld = false;
    this.input.heliPitch = 0;
    this.input.heliYaw = 0;
    gameAudio.playCarDoor();
  }

  private exitVehicleIfIn() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    const sideOffset = v.isHeli ? -3.0 : -2.1;
    const sideX = Math.cos(v.heading) * sideOffset;
    const sideZ = -Math.sin(v.heading) * sideOffset;
    this.playerX = THREE.MathUtils.clamp(
      v.x + sideX,
      WORLD_BOUNDS.minX + 1,
      WORLD_BOUNDS.maxX - 1,
    );
    this.playerZ = THREE.MathUtils.clamp(
      v.z + sideZ,
      WORLD_BOUNDS.minZ + 1,
      WORLD_BOUNDS.maxZ - 1,
    );
    this.activeVehicle = null;
    this.resolveCharacterCollisions(0.48);

    const floorY = groundHeightAt(this.playerX, this.playerZ);
    const altitude = v.y - floorY;
    if (v.isHeli && altitude > 4.2) {
      this.playerY = v.y - 0.5;
      this.playerVy = -1.5;
      this.isGrounded = false;
      this.parachuteActive = true;
      this.triggerNotify(
        'تم فتح المظلة للهبوط الآمن!',
        'Parachute deployed for safe landing!',
        2.8,
      );
    } else {
      this.playerY = floorY;
      this.playerVy = 0;
      this.isGrounded = true;
      this.parachuteActive = false;
    }

    this.playerHeading = v.heading;
    this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.group.visible = true;
    // Reset driving & heli inputs cleanly when returning to foot controls
    this.input.steerAnalog = 0;
    this.input.gasHeld = false;
    this.input.brakeHeld = false;
    this.input.reverseHeld = false;
    this.input.heliUpHeld = false;
    this.input.heliDownHeld = false;
    this.input.heliPitch = 0;
    this.input.heliYaw = 0;
    this.input.sprint = false;
    gameAudio.stopEngine();
    gameAudio.playCarDoor();
  }

  /** Solid collision for the on-foot player: world boxes plus vehicle bodies. */
  private resolveCharacterCollisions(radius: number) {
    if (this.colliderGrid) {
      const res = resolveCircleAgainstBoxes(
        this.playerX,
        this.playerZ,
        radius,
        this.colliderGrid,
        this.playerY,
        STEP_HEIGHT,
      );
      this.playerX = res.x;
      this.playerZ = res.z;
    }

    // Cars and the helicopter are solid bodies the player cannot walk through.
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      if (v.isHeli) {
        if (Math.abs(this.playerY - v.y) > 3.4) continue;
        const minD = radius + 1.85;
        const dx = this.playerX - v.x;
        const dz = this.playerZ - v.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD) {
          const d = Math.sqrt(d2) || 0.001;
          const overlap = minD - d;
          this.playerX += (dx / d) * overlap;
          this.playerZ += (dz / d) * overlap;
        }
        continue;
      }
      if (Math.abs(this.playerY - v.y) > 2.4) continue;
      const body = {
        x: v.x,
        z: v.z,
        heading: v.heading,
        halfLength: 2.15,
        halfWidth: 0.98,
      };
      const res = resolveCircleAgainstOriented(this.playerX, this.playerZ, radius, body);
      if (res.hit) {
        this.playerX = res.x;
        this.playerZ = res.z;
      }
    }
  }

  private resolveVehicleCollisions(v: VehicleEntity, radius: number): boolean {
    if (!this.colliderGrid) return false;
    const feetY = v.isHeli ? v.y - groundHeightAt(v.x, v.z) : 0;
    const res = resolveCircleAgainstBoxes(
      v.x,
      v.z,
      radius,
      this.colliderGrid,
      feetY,
      v.isHeli ? 0.5 : 0,
    );
    v.x = res.x;
    v.z = res.z;
    return res.hit;
  }

  private loop = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    this.stepSimulation(dt);
    if (this.postFx) {
      this.postFx.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.loop);
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private stepSimulation(dt: number) {
    this.elapsed += dt;
    this.world.seaTimeUniform.value = this.elapsed;
    this.world.skyUniforms.uTime.value = this.elapsed;

    this.world.spotBeacons.forEach((ring, idxKey) => {
      const pulse = 1 + Math.sin(this.elapsed * 3.2 + idxKey.length) * 0.09;
      ring.scale.set(pulse, pulse, 1);
    });
    if (this.world.missionBeacon.visible) {
      const s = 1 + Math.sin(this.elapsed * 4.5) * 0.12;
      this.world.missionBeaconRing.scale.set(s, s, 1);
    }
    if (this.world.waypointBeacon.visible) {
      const s = 1 + Math.sin(this.elapsed * 4.0) * 0.12;
      this.world.waypointBeaconRing.scale.set(s, s, 1);
    }
    if (this.world.collectibleMesh.visible) {
      this.world.collectibleMesh.rotation.y += dt * 2.2;
      const baseY = this.world.missionBeacon.position.y;
      this.world.collectibleMesh.position.y =
        baseY + 1.05 + Math.sin(this.elapsed * 3.5) * 0.22;
    }

    // Cycle intersection traffic lights (12s loop: Green -> Amber -> Red)
    for (const tl of this.world.trafficLights) {
      const t = (this.elapsed + tl.phaseOffset) % 12;
      tl.greenMat.emissiveIntensity = t < 5.5 ? 2.8 : 0.12;
      tl.amberMat.emissiveIntensity = t >= 5.5 && t < 7.2 ? 2.8 : 0.12;
      tl.redMat.emissiveIntensity = t >= 7.2 ? 2.8 : 0.12;
    }

    if (this.phase === 'title') {
      this.titleOrbitAngle += dt * 0.09;
      const focusX = -65;
      const focusZ = 10;
      this.camera.position.set(
        focusX + Math.cos(this.titleOrbitAngle) * 124,
        44 + Math.sin(this.titleOrbitAngle * 0.6) * 8,
        focusZ + Math.sin(this.titleOrbitAngle) * 124,
      );
      this.camera.lookAt(focusX, 9, focusZ - 25);
      this.updateTrafficAndPeds(dt);
      return;
    }

    if (this.phase === 'paused' || this.phase === 'busted') {
      this.consumeEdgeInputs();
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.consumeEdgeInputs();
      return;
    }

    if (this.notificationTimer > 0) {
      this.notificationTimer -= dt;
      if (this.notificationTimer <= 0) {
        this.notificationAr = null;
        this.notificationEn = null;
      }
    }

    // Camera orbit input
    this.camYaw -= this.input.camDeltaYaw;
    this.camPitch = THREE.MathUtils.clamp(
      this.camPitch + this.input.camDeltaPitch,
      0.1,
      1.05,
    );
    this.input.camDeltaYaw = 0;
    this.input.camDeltaPitch = 0;

    if (this.input.hornJustPressed && this.activeVehicle) {
      gameAudio.playHorn();
    }

    if (this.input.enterCarJustPressed) {
      if (this.activeVehicle) {
        this.exitVehicleIfIn();
      } else {
        const nearest = this.findNearestVehicle(this.playerX, this.playerZ, 5.4);
        if (nearest) {
          if (nearest.isPolice && this.wantedLevel < 2) {
            this.raiseWanted(2);
          }
          this.enterVehicle(nearest);
        }
      }
    }

    if (this.input.interactJustPressed) {
      const spot = this.findNearestSpot(this.playerX, this.playerZ);
      if (spot) {
        this.handleSpotInteract(spot);
      }
    }

    // Update Player OR Active Vehicle / Helicopter
    if (this.activeVehicle) {
      if (this.activeVehicle.isHeli) {
        this.updateHelicopterFlight(this.activeVehicle, dt);
      } else {
        this.updatePlayerDriving(this.activeVehicle, dt);
      }
      this.playerX = this.activeVehicle.x;
      this.playerY = this.activeVehicle.y;
      this.playerZ = this.activeVehicle.z;
      this.playerHeading = this.activeVehicle.heading;
      this.stamina = Math.min(100, this.stamina + dt * 16);
    } else {
      this.updatePlayerOnFoot(dt);
      this.updatePlayerCombat(dt);
      gameAudio.stopEngine();
    }

    // Spin down parked/idle helicopters gracefully
    for (const v of this.vehicles) {
      if (v.isHeli && v !== this.activeVehicle) {
        if (v.rotorSpeed > 0.02) {
          v.rotorSpeed = Math.max(0, v.rotorSpeed - dt * 6);
          if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += v.rotorSpeed * dt;
          if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += v.rotorSpeed * 1.4 * dt;
        }
        const groundY = groundHeightAt(v.x, v.z);
        if (v.y > groundY + 0.05) {
          v.vy -= 9.5 * dt;
          v.y = Math.max(groundY, v.y + v.vy * dt);
          v.rig.group.position.set(v.x, v.y, v.z);
        } else {
          v.y = groundY;
          v.vy = 0;
        }
      }
    }

    this.consumeEdgeInputs();

    // Update AI Traffic, Police Officers, Gang Members & Pedestrians
    this.updateTrafficAndPeds(dt);
    this.updatePoliceOfficers(dt);
    this.updateGangMembers(dt);

    // Check Custom GPS Pin arrival
    if (this.customPinX !== null && this.customPinZ !== null) {
      if (Math.hypot(this.playerX - this.customPinX, this.playerZ - this.customPinZ) < 8) {
        this.clearCustomPin();
        gameAudio.playChime('checkpoint');
        this.triggerNotify(
          'وصلت إلى الوجهة المحددة على الخريطة!',
          'Arrived at your GPS waypoint!',
          3.0,
        );
      }
    }

    // Update Mission & 5-Star Wanted State
    this.updateMissionProgress(dt);
    this.updateWantedState(dt);

    // Update Tracers & Pooled Particles
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.line);
        t.line.geometry.dispose();
        (t.line.material as THREE.Material).dispose();
        this.tracers.splice(i, 1);
      }
    }

    for (const p of this.particles) {
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 9.8 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const ratio = Math.max(0, p.life / p.maxLife);
        p.mesh.scale.setScalar(ratio);
        if (p.life <= 0) p.mesh.visible = false;
      }
    }

    // Check player health -> Busted / Hospitalized
    if (this.health <= 0) {
      this.health = 0;
      this.phase = 'busted';
      gameAudio.stopEngine();
      gameAudio.stopSiren();
      gameAudio.playChime('busted');
      this.pushHud();
      return;
    }

    this.updateThirdPersonCamera(dt);

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.066) {
      this.hudSyncTimer = 0;
      this.pushHud();
    }
  }

  private consumeEdgeInputs() {
    this.input.jumpJustPressed = false;
    this.input.reloadJustPressed = false;
    this.input.interactJustPressed = false;
    this.input.enterCarJustPressed = false;
    this.input.hornJustPressed = false;
  }

  private handleSpotInteract(spot: InteractSpot) {
    if (spot.kind === 'cafe') {
      if (this.cash >= 15) {
        this.cash -= 15;
        this.health = Math.min(this.maxHealth, this.health + 45);
        this.stamina = 100;
        gameAudio.playChime('cafe');
        this.saveProgress();
        this.triggerNotify(
          'صحتين! قهوة ومنقوشة من قلب بيروت (+45 طاقة)',
          'Sahtain! Coffee & manoushe (+45 Health)',
          3.2,
        );
      } else {
        this.triggerNotify('رصيدك أقل من $15', 'Need $15 for coffee & manoushe', 2.4);
      }
    } else if (spot.kind === 'gas_station') {
      if (this.activeVehicle) {
        if (this.cash >= 25) {
          this.cash -= 25;
          this.activeVehicle.hp = this.activeVehicle.maxHp;
          gameAudio.playChime('cafe');
          this.saveProgress();
          this.triggerNotify(
            'تم إصلاح السيارة وتعبئة الوقود بالكامل (-$25)',
            'Vehicle fully repaired & refueled (-$25)',
            3.0,
          );
        } else {
          this.triggerNotify('تحتاج $25 للصيانة والوقود', 'Need $25 for fuel & repair', 2.4);
        }
      } else {
        this.triggerNotify(
          'ادخل بسيارة إلى المحطة لصيانتها',
          'Drive a vehicle here for fuel & repair',
          2.6,
        );
      }
    } else if (spot.kind === 'garage') {
      window.dispatchEvent(new CustomEvent('beirut-open-garage'));
    } else if (spot.kind === 'weapon_shop') {
      window.dispatchEvent(new CustomEvent('beirut-open-armory'));
    } else if (spot.kind === 'police_station') {
      if (this.wantedLevel > 0) {
        this.raiseWanted(Math.max(2, this.wantedLevel));
        this.spawnOfficerAt(30, -83, false);
        this.triggerNotify(
          'أنت مطلوب داخل مركز الشرطة — الدوريات في حالة استنفار!',
          'You are wanted inside Police HQ — Officers alerted!',
          3.2,
        );
      } else {
        gameAudio.playChime('checkpoint');
        this.triggerNotify(
          'مركز شرطة بيروت: مكتب الاستقبال وغرف التحقيق مفتوحة للاستكشاف',
          'Beirut Police HQ: Reception & briefing rooms open to explore',
          3.2,
        );
      }
    } else if (spot.kind === 'mission_board') {
      if (spot.id === 'mission_corniche') this.startMission('corniche_sprint');
      else if (spot.id === 'mission_mountain') this.startMission('mountain_climb');
      else if (spot.id === 'mission_downtown') this.startMission('downtown_heist');
      else if (spot.id === 'mission_park') this.startMission('beirut_collectors');
      else if (spot.id === 'mission_gang_marina') this.startMission('gang_marina_clash');
      else this.startMission('hamra_express');
    }
    this.pushHud();
  }

  private updatePlayerOnFoot(dt: number) {
    let moveX = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    let moveZ = (this.input.forward ? 1 : 0) - (this.input.backward ? 1 : 0);

    if (this.input.joyActive) {
      moveX += this.input.joyX;
      moveZ += -this.input.joyY;
    }

    const mag = Math.hypot(moveX, moveZ);
    const normX = mag > 1 ? moveX / mag : moveX;
    const normZ = mag > 1 ? moveZ / mag : moveZ;

    const forwardX = -Math.sin(this.camYaw);
    const forwardZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    const worldDirX = forwardX * normZ + rightX * normX;
    const worldDirZ = forwardZ * normZ + rightZ * normX;
    const dirLen = Math.hypot(worldDirX, worldDirZ);

    const isCrouching = this.input.crouch;
    const isAiming = this.input.aim && this.equippedWeapon !== 'unarmed';
    const isSprinting =
      this.input.sprint && !isCrouching && !isAiming && this.stamina > 5 && dirLen > 0.2;

    const baseSpeed = isCrouching ? 3.2 : isAiming ? 3.8 : isSprinting ? 10.4 : 5.8;
    const targetSpeed = dirLen > 0.08 ? baseSpeed * Math.min(1, dirLen) : 0;

    if (isSprinting) {
      this.stamina = Math.max(0, this.stamina - dt * 22);
    } else {
      this.stamina = Math.min(100, this.stamina + dt * 16);
    }

    const accel = !this.isGrounded ? 4.5 : targetSpeed > this.playerSpeed ? 15 : 10;
    this.playerSpeed = THREE.MathUtils.damp(this.playerSpeed, targetSpeed, accel, dt);

    if (isAiming) {
      // Face camera forward direction smoothly while aiming
      const aimHeading = Math.atan2(forwardX, forwardZ);
      let diff = aimHeading - this.playerHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerHeading += diff * (1 - Math.exp(-16 * dt));
    } else if (dirLen > 0.08) {
      const targetHeading = Math.atan2(worldDirX, worldDirZ);
      let diff = targetHeading - this.playerHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerHeading += diff * (1 - Math.exp(-14 * dt));
    }

    if (dirLen > 0.08) {
      const stepX = (worldDirX / dirLen) * this.playerSpeed * dt;
      const stepZ = (worldDirZ / dirLen) * this.playerSpeed * dt;
      if (this.colliderGrid) {
        // Substepped swept movement: a sprint can never tunnel through a thin wall.
        const res = moveCircle(
          this.playerX,
          this.playerZ,
          stepX,
          stepZ,
          0.48,
          this.colliderGrid,
          this.playerY,
          STEP_HEIGHT,
        );
        this.playerX = res.x;
        this.playerZ = res.z;
      } else {
        this.playerX += stepX;
        this.playerZ += stepZ;
      }
    }

    this.playerX = THREE.MathUtils.clamp(
      this.playerX,
      WORLD_BOUNDS.minX,
      WORLD_BOUNDS.maxX,
    );
    this.playerZ = THREE.MathUtils.clamp(
      this.playerZ,
      WORLD_BOUNDS.minZ,
      WORLD_BOUNDS.maxZ,
    );
    this.resolveCharacterCollisions(0.48);

    if (this.input.jumpJustPressed && !isCrouching) {
      this.jumpBufferTimer = 0.14;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.isGrounded) {
      this.coyoteTimer = 0.12;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.playerVy = 8.4;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      gameAudio.playJump();
      this.spawnParticles(this.playerX, this.playerY + 0.1, this.playerZ, 0xd6cfc2, 5, 2.2);
    }

    this.playerVy -= 23.0 * dt;
    if (this.parachuteActive && !this.isGrounded) {
      this.playerVy = Math.max(this.playerVy, -5.8);
    }
    this.playerY += this.playerVy * dt;

    let floorY = groundHeightAt(this.playerX, this.playerZ);
    if (this.colliderGrid) {
      // Ground detection also considers steppable tops (kerbs, benches, low walls, car roofs).
      const support = supportHeightAt(
        this.playerX,
        this.playerZ,
        0.48,
        this.colliderGrid,
        this.playerY,
        STEP_HEIGHT,
      );
      if (support > floorY) floorY = support;
    }
    if (this.playerY <= floorY) {
      if (!this.isGrounded && this.playerVy < -13) {
        this.camShake = Math.max(this.camShake, Math.min(0.45, -this.playerVy * 0.018));
      }
      this.playerY = floorY;
      this.playerVy = 0;
      this.isGrounded = true;
      this.parachuteActive = false;
    }

    if (this.isGrounded && this.playerSpeed > 1.2) {
      gameAudio.playFootstep(isSprinting);
    }

    this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerHeading;
    animateCharacterRig(this.playerRig, this.playerSpeed, this.isGrounded, this.elapsed, {
      crouching: isCrouching,
      aiming: isAiming || this.fireCooldown > 0.02,
      reloading: this.reloadTimer > 0,
      equippedWeapon: this.equippedWeapon,
    });
  }

  private updatePlayerCombat(dt: number) {
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      if (this.muzzleFlashTimer <= 0) {
        this.playerRig.muzzleFlash.visible = false;
      }
    }

    this.fireCooldown = Math.max(0, this.fireCooldown - dt);

    const wId = this.equippedWeapon;
    const spec = WEAPON_SPECS[wId];
    const inv = this.weapons[wId];

    // Reload handling
    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        const needed = spec.magSize - inv.ammoInMag;
        const load = Math.min(needed, inv.ammoReserve);
        inv.ammoInMag += load;
        inv.ammoReserve -= load;
        this.saveProgress();
        this.pushHud();
      }
      return;
    }

    if (
      this.input.reloadJustPressed &&
      wId !== 'unarmed' &&
      inv.ammoInMag < spec.magSize &&
      inv.ammoReserve > 0
    ) {
      this.reloadTimer = spec.reloadTime;
      gameAudio.playReload();
      this.pushHud();
      return;
    }

    if (!this.input.fireHeld || this.fireCooldown > 0) return;

    if (wId !== 'unarmed') {
      if (inv.ammoInMag <= 0) {
        if (inv.ammoReserve > 0) {
          this.reloadTimer = spec.reloadTime;
          gameAudio.playReload();
        } else {
          this.fireCooldown = 0.35;
          gameAudio.playEmptyClick();
          this.triggerNotify(
            'نفدت الذخيرة! اشترِ من متجر الأسلحة',
            'Out of ammo! Visit Beirut Armory',
            2.2,
          );
        }
        return;
      }
      inv.ammoInMag -= 1;
      this.saveProgress();
    }

    this.fireCooldown = 1 / spec.fireRate;
    gameAudio.playGunshot(wId);

    if (wId !== 'unarmed') {
      this.playerRig.muzzleFlash.visible = true;
      this.muzzleFlashTimer = 0.055;
      this.camShake = Math.max(this.camShake, wId === 'shotgun' ? 0.18 : 0.07);
      const nearPoliceHq =
        Math.hypot(this.playerX - 34, this.playerZ - (-82)) < 22;
      if (nearPoliceHq) {
        this.raiseWanted(Math.max(2, this.wantedLevel));
      } else if (this.wantedLevel === 0) {
        this.raiseWanted(1);
      }

      // Provoke nearby gangs if shooting inside or near their territory
      for (const gz of GANG_ZONES) {
        if (Math.hypot(this.playerX - gz.centerX, this.playerZ - gz.centerZ) < gz.radius + 14) {
          this.gangHostileTimers[gz.id] = Math.max(this.gangHostileTimers[gz.id], 28);
        }
      }
    }

    // Raycast / Projectile trace from chest height along camera/player forward
    const aimYaw = this.input.aim ? this.camYaw : this.playerHeading + Math.PI;
    // Camera looks toward (-sin(camYaw), -sin(camPitch)*0.35, -cos(camYaw))
    const dirX = this.input.aim
      ? -Math.sin(aimYaw)
      : Math.sin(this.playerHeading);
    const dirZ = this.input.aim
      ? -Math.cos(aimYaw)
      : Math.cos(this.playerHeading);
    const dirY = this.input.aim ? Math.max(-0.4, Math.min(0.4, 0.25 - this.camPitch)) : 0;

    _aimOrigin.set(
      this.playerX + dirX * 0.45,
      this.playerY + (this.input.crouch ? 0.95 : 1.32),
      this.playerZ + dirZ * 0.45,
    );

    for (let p = 0; p < spec.pellets; p++) {
      _aimDir
        .set(
          dirX + (Math.random() - 0.5) * spec.spread,
          dirY + (Math.random() - 0.5) * spec.spread,
          dirZ + (Math.random() - 0.5) * spec.spread,
        )
        .normalize();

      let bestDist = spec.range;
      let hitOfficer: PoliceOfficerEntity | null = null;
      let hitGang: GangMemberEntity | null = null;
      let hitVehicle: VehicleEntity | null = null;

      // Test against Police Officers / Hostiles
      for (const off of this.policeOfficers) {
        const ox = off.x - _aimOrigin.x;
        const oz = off.z - _aimOrigin.z;
        const proj = ox * _aimDir.x + oz * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(ox - _aimDir.x * proj, oz - _aimDir.z * proj);
        if (perp < 0.72) {
          bestDist = proj;
          hitOfficer = off;
          hitGang = null;
          hitVehicle = null;
        }
      }

      // Test against Gang Members
      for (const gm of this.gangMembers) {
        const gx = gm.x - _aimOrigin.x;
        const gz = gm.z - _aimOrigin.z;
        const proj = gx * _aimDir.x + gz * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(gx - _aimDir.x * proj, gz - _aimDir.z * proj);
        if (perp < 0.72) {
          bestDist = proj;
          hitGang = gm;
          hitOfficer = null;
          hitVehicle = null;
        }
      }

      // Test against Vehicles
      for (const v of this.vehicles) {
        if (v === this.activeVehicle) continue;
        const vx = v.x - _aimOrigin.x;
        const vz = v.z - _aimOrigin.z;
        const proj = vx * _aimDir.x + vz * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(vx - _aimDir.x * proj, vz - _aimDir.z * proj);
        if (perp < 1.35) {
          bestDist = proj;
          hitVehicle = v;
          hitOfficer = null;
          hitGang = null;
        }
      }

      const endPoint = _aimOrigin
        .clone()
        .addScaledVector(_aimDir, bestDist);

      if (wId !== 'unarmed') {
        this.spawnTracer(_aimOrigin, endPoint, 0xfef08a);
      }

      if (hitOfficer) {
        hitOfficer.hp -= spec.damage;
        this.spawnParticles(hitOfficer.x, _aimOrigin.y, hitOfficer.z, 0xef4444, 5, 3);
        this.raiseWanted(Math.min(5, Math.max(2, this.wantedLevel + 1)));
        if (hitOfficer.hp <= 0) {
          this.scene.remove(hitOfficer.rig.group);
          this.policeOfficers = this.policeOfficers.filter((o) => o !== hitOfficer);
          this.cash += 45;
          this.saveProgress();
        }
      } else if (hitGang) {
        hitGang.hp -= spec.damage;
        this.gangHostileTimers[hitGang.gangId] = 35;
        this.spawnParticles(hitGang.x, _aimOrigin.y, hitGang.z, 0xef4444, 5, 3);
        if (hitGang.hp <= 0) {
          this.scene.remove(hitGang.rig.group);
          this.gangMembers = this.gangMembers.filter((g) => g !== hitGang);
          this.cash += 55;
          this.saveProgress();
        }
      } else if (hitVehicle) {
        hitVehicle.hp = Math.max(0, hitVehicle.hp - spec.damage * 0.7);
        this.spawnParticles(
          endPoint.x,
          endPoint.y,
          endPoint.z,
          0xfbbf24,
          4,
          3.2,
        );
        if (hitVehicle.isPolice) {
          this.raiseWanted(Math.min(5, Math.max(2, this.wantedLevel + 1)));
        }
        if (hitVehicle.gangId) {
          this.gangHostileTimers[hitVehicle.gangId] = 32;
        }
      }
    }
  }

  private updateHelicopterFlight(v: VehicleEntity, dt: number) {
    const spec = VEHICLE_SPECS[v.type];
    const groundY = groundHeightAt(v.x, v.z);

    // Collective vertical thrust
    const upPressed = this.input.heliUpHeld;
    const downPressed = this.input.heliDownHeld;
    const targetVy = upPressed ? 13.5 : downPressed ? -12.0 : 0;
    v.vy = THREE.MathUtils.damp(v.vy, targetVy, 5.5, dt);
    v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, groundY, 135);
    if (v.y <= groundY + 0.02 && v.vy < 0) {
      v.y = groundY;
      v.vy = 0;
    }

    const altitude = v.y - groundY;
    const airborne = altitude > 0.35;

    const pitchInput = THREE.MathUtils.clamp(
      (this.input.forward ? 1 : 0) - (this.input.backward ? 1 : 0) + this.input.heliPitch,
      -1,
      1,
    );
    const yawInput = THREE.MathUtils.clamp(
      (this.input.left ? 1 : 0) - (this.input.right ? 1 : 0) + this.input.heliYaw,
      -1,
      1,
    );

    const boosting = this.input.sprint && Math.abs(pitchInput) > 0.15;
    const maxSpd = spec.maxSpeed * (boosting ? 1.25 : 1);

    if (airborne || upPressed) {
      v.heading += yawInput * spec.turnSpeed * dt;
    }

    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);

    if (airborne) {
      const targetVx = fwdX * pitchInput * maxSpd;
      const targetVz = fwdZ * pitchInput * maxSpd;
      v.vx = THREE.MathUtils.damp(v.vx, targetVx, Math.abs(pitchInput) > 0.1 ? 3.2 : 2.1, dt);
      v.vz = THREE.MathUtils.damp(v.vz, targetVz, Math.abs(pitchInput) > 0.1 ? 3.2 : 2.1, dt);
    } else {
      v.vx *= Math.exp(-6.5 * dt);
      v.vz *= Math.exp(-6.5 * dt);
    }

    v.speed = Math.hypot(v.vx, v.vz);
    v.x = THREE.MathUtils.clamp(
      v.x + v.vx * dt,
      WORLD_BOUNDS.minX + 3,
      WORLD_BOUNDS.maxX - 3,
    );
    v.z = THREE.MathUtils.clamp(
      v.z + v.vz * dt,
      WORLD_BOUNDS.minZ + 3,
      WORLD_BOUNDS.maxZ - 3,
    );

    // Ensure ground floor pushes helicopter upward over slopes/mountains
    const newGroundY = groundHeightAt(v.x, v.z);
    if (v.y < newGroundY) v.y = newGroundY;

    const hitBuilding = this.resolveVehicleCollisions(v, 2.2);
    if (hitBuilding && v.speed > 9) {
      this.onVehicleCrash(v, v.speed * 0.7);
    }

    // Smooth camera follow behind helicopter heading when flying
    if ((v.speed > 4 || Math.abs(yawInput) > 0.15) && Math.abs(this.input.camDeltaYaw) < 0.001) {
      const desiredCamYaw = Math.atan2(-Math.sin(v.heading), -Math.cos(v.heading));
      let diff = desiredCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * (1 - Math.exp(-3.0 * dt));
    }

    // Spin rotors & apply banking tilt
    v.rotorSpeed = THREE.MathUtils.damp(v.rotorSpeed, airborne || upPressed ? 24 : 11, 4, dt);
    if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += v.rotorSpeed * dt;
    if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += v.rotorSpeed * 1.45 * dt;

    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.y = v.heading;
    v.rig.chassis.rotation.x = THREE.MathUtils.damp(
      v.rig.chassis.rotation.x,
      airborne ? pitchInput * 0.24 : 0,
      7,
      dt,
    );
    v.rig.chassis.rotation.z = THREE.MathUtils.damp(
      v.rig.chassis.rotation.z,
      airborne ? -yawInput * 0.22 : 0,
      7,
      dt,
    );

    gameAudio.updateEngine(true, 0.45 + 0.55 * Math.min(1, v.speed / maxSpd));
  }

  private updatePlayerDriving(v: VehicleEntity, dt: number) {
    const spec = VEHICLE_SPECS[v.type];
    let throttle =
      (this.input.forward || this.input.gasHeld ? 1 : 0) -
      (this.input.backward || this.input.reverseHeld ? 1 : 0);
    let steerInput =
      (this.input.left ? 1 : 0) -
      (this.input.right ? 1 : 0) +
      this.input.steerAnalog;

    throttle = THREE.MathUtils.clamp(throttle, -1, 1);
    steerInput = THREE.MathUtils.clamp(steerInput, -1, 1);

    const boosting = this.input.sprint && throttle > 0.2;
    const handbrake =
      this.input.jumpJustPressed ||
      this.input.brakeHeld ||
      (this.input.sprint && Math.abs(steerInput) > 0.4);
    const dmgFactor = v.hp <= 15 ? 0.45 : 1;
    const maxSpd = spec.maxSpeed * (boosting ? 1.16 : 1) * dmgFactor;

    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);

    let forwardSpeed = v.vx * fwdX + v.vz * fwdZ;
    let lateralSpeed = v.vx * fwdZ - v.vz * fwdX;

    if (throttle > 0.05) {
      forwardSpeed += throttle * spec.accel * (boosting ? 1.25 : 1) * dt;
    } else if (throttle < -0.05) {
      if (forwardSpeed > 1) {
        forwardSpeed += throttle * spec.brake * dt;
      } else {
        forwardSpeed += throttle * (spec.accel * 0.55) * dt;
      }
    } else {
      forwardSpeed *= Math.exp(-1.9 * dt);
    }

    if (handbrake) {
      forwardSpeed *= Math.exp(-4.8 * dt);
    }

    forwardSpeed = THREE.MathUtils.clamp(forwardSpeed, -13, maxSpd);

    const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 7.5);
    const dirSign = forwardSpeed >= -0.5 ? 1 : -1;
    const targetSteer = steerInput * 0.46;
    v.steerAngle = THREE.MathUtils.damp(v.steerAngle, targetSteer, 12, dt);
    v.heading += steerInput * spec.turnSpeed * speedFactor * dirSign * dt;

    if (Math.abs(forwardSpeed) > 3 && Math.abs(this.input.camDeltaYaw) < 0.001) {
      const desiredCamYaw = Math.atan2(-Math.sin(v.heading), -Math.cos(v.heading));
      let diff = desiredCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * (1 - Math.exp(-2.6 * dt));
    }

    const nFwdX = Math.sin(v.heading);
    const nFwdZ = Math.cos(v.heading);
    const grip = handbrake ? spec.grip * 0.35 : spec.grip;
    lateralSpeed *= Math.exp(-grip * dt);

    if (Math.abs(lateralSpeed) > 4.2 && Math.abs(forwardSpeed) > 10) {
      this.spawnParticles(v.x, v.y + 0.15, v.z, 0xe2e8f0, 1, 1.5);
    }

    // Smoke from damaged engine hood
    if (v.hp < v.maxHp * 0.42 && Math.random() < dt * 8) {
      this.spawnParticles(
        v.x + nFwdX * 1.4,
        v.y + 1.0,
        v.z + nFwdZ * 1.4,
        0x334155,
        1,
        1.2,
      );
    }

    v.vx = nFwdX * forwardSpeed + nFwdZ * lateralSpeed;
    v.vz = nFwdZ * forwardSpeed - nFwdX * lateralSpeed;
    v.speed = Math.hypot(v.vx, v.vz);

    v.x = THREE.MathUtils.clamp(
      v.x + v.vx * dt,
      WORLD_BOUNDS.minX + 1.5,
      WORLD_BOUNDS.maxX - 1.5,
    );
    v.z = THREE.MathUtils.clamp(
      v.z + v.vz * dt,
      WORLD_BOUNDS.minZ + 1.5,
      WORLD_BOUNDS.maxZ - 1.5,
    );

    const hitBuilding = this.resolveVehicleCollisions(v, spec.width * 0.62);
    if (hitBuilding && v.speed > 7) {
      this.onVehicleCrash(v, v.speed);
    }

    for (const other of this.vehicles) {
      if (other === v) continue;
      const dx = v.x - other.x;
      const dz = v.z - other.z;
      const minD = 2.6;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD * minD && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = (minD - d) * 0.65;
        v.x += (dx / d) * push;
        v.z += (dz / d) * push;
        other.x -= (dx / d) * push * 0.5;
        other.z -= (dz / d) * push * 0.5;
        if (v.speed > 8) {
          this.onVehicleCrash(v, v.speed * 0.8);
          if (other.isPolice) {
            this.raiseWanted(Math.max(2, this.wantedLevel));
          } else if (v.speed > 17) {
            this.raiseWanted(1);
          }
        }
      }
    }

    const prevY = groundHeightAt(v.x - nFwdX * 1.4, v.z - nFwdZ * 1.4);
    const nextY = groundHeightAt(v.x + nFwdX * 1.4, v.z + nFwdZ * 1.4);
    v.y = groundHeightAt(v.x, v.z);
    const slopePitch = Math.atan2(prevY - nextY, 2.8);

    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.y = v.heading;
    v.rig.chassis.rotation.x = THREE.MathUtils.damp(
      v.rig.chassis.rotation.x,
      slopePitch - throttle * 0.03,
      10,
      dt,
    );
    v.rig.chassis.rotation.z = THREE.MathUtils.damp(
      v.rig.chassis.rotation.z,
      -steerInput * Math.min(1, v.speed / 22) * 0.07,
      10,
      dt,
    );

    v.wheelSpin += (forwardSpeed / 0.34) * dt;
    v.rig.frontSteerPivots[0].rotation.y = v.steerAngle;
    v.rig.frontSteerPivots[1].rotation.y = v.steerAngle;
    for (const w of v.rig.wheels) {
      w.rotation.x = v.wheelSpin;
    }

    v.rig.brakeLightsMat.emissiveIntensity =
      throttle < -0.05 || handbrake ? 2.4 : 0.45;

    if (v.rig.sirenRed && v.rig.sirenBlue) {
      const flash = Math.sin(this.elapsed * 14) > 0;
      v.rig.sirenRed.emissiveIntensity = flash ? 2.5 : 0.3;
      v.rig.sirenBlue.emissiveIntensity = flash ? 0.3 : 2.5;
    }

    gameAudio.updateEngine(true, v.speed / spec.maxSpeed);
  }

  private onVehicleCrash(v: VehicleEntity, impactSpeed: number) {
    const intensity = Math.min(1, impactSpeed / 30);
    v.vx *= -0.28;
    v.vz *= -0.28;
    v.hp = Math.max(8, v.hp - Math.round(intensity * 18));
    this.camShake = Math.max(this.camShake, intensity * 0.75);
    if (intensity > 0.45) {
      this.hitstopTimer = 0.04;
    }
    this.health = Math.max(5, this.health - Math.round(intensity * 9));
    gameAudio.playImpact(intensity);
    this.spawnParticles(v.x, v.y + 0.8, v.z, 0xfbbf24, 8, 5.5);
  }

  private raiseWanted(stars: number) {
    const clamped = Math.min(5, Math.max(this.wantedLevel, stars));
    if (clamped > this.wantedLevel) {
      this.triggerNotify(
        `مستوى المطاردة: ${clamped} نجوم!`,
        `Wanted Level: ${clamped} Star${clamped > 1 ? 's' : ''}!`,
        3.0,
      );
      this.wantedLevel = clamped;
      this.saveProgress();
    }
    this.wantedCooldown = 12 + clamped * 2;
    this.wantedEvading = false;
  }

  private spawnPoliceReinforcement() {
    // Find a road node between 55m and 115m from player (never spawn on top of player)
    let chosen: { x: number; z: number } | null = null;
    for (const node of POLICE_SPAWN_NODES) {
      const d = Math.hypot(node.x - this.playerX, node.z - this.playerZ);
      if (d >= 52 && d <= 130) {
        chosen = node;
        break;
      }
    }
    if (!chosen) chosen = POLICE_SPAWN_NODES[0];

    const isSwat = this.wantedLevel >= 5;
    const type: VehicleType = isSwat ? 'tactical_swat' : 'police_cruiser';
    const heading = Math.atan2(this.playerX - chosen.x, this.playerZ - chosen.z);

    this.addVehicle(`pursuit_${Date.now()}`, type, chosen.x, chosen.z, heading, true, {
      aiSpeed: isSwat ? 24 : 21 + this.wantedLevel * 2,
      isPolice: true,
      isSwat,
    });
  }

  private spawnOfficerAt(x: number, z: number, isHostileGuard = false) {
    if (this.policeOfficers.length >= 6) return;
    const rig = createCharacterModel(this.textures, {
      isPolice: !isHostileGuard,
      jacketHex: isHostileGuard ? 0x111827 : undefined,
      castShadow: false,
    });
    const weapon: WeaponId = this.wantedLevel >= 4 ? 'rifle' : 'pistol';
    setCharacterEquippedWeapon(rig, weapon);
    rig.group.position.set(x, groundHeightAt(x, z), z);
    this.scene.add(rig.group);
    this.policeOfficers.push({
      rig,
      x,
      z,
      heading: 0,
      hp: isHostileGuard ? 65 : 75,
      fireCooldown: 0.8 + Math.random() * 0.6,
      isHostileGuard,
    });
  }

  private updateWantedState(dt: number) {
    if (this.wantedLevel <= 0) {
      gameAudio.stopSiren();
      this.wantedEvading = false;
      return;
    }

    // Ensure target number of active police vehicles matches 1-5 Star level
    const desiredPoliceUnits = this.wantedLevel;
    const currentPolice = this.vehicles.filter(
      (v) => v.isPolice && v.isAi && v !== this.activeVehicle,
    ).length;

    this.policeSpawnTimer -= dt;
    if (currentPolice < desiredPoliceUnits && this.policeSpawnTimer <= 0) {
      this.spawnPoliceReinforcement();
      this.policeSpawnTimer = 4.0;
    }

    let minPoliceD = Infinity;
    for (const v of this.vehicles) {
      if (v.isPolice && v !== this.activeVehicle) {
        const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
        if (d < minPoliceD) minPoliceD = d;
      }
    }
    for (const off of this.policeOfficers) {
      const d = Math.hypot(off.x - this.playerX, off.z - this.playerZ);
      if (d < minPoliceD) minPoliceD = d;
    }

    gameAudio.updateSiren(minPoliceD < 105, this.elapsed);

    const hideThreshold = this.input.crouch && !this.activeVehicle ? 46 : 68;
    if (minPoliceD > hideThreshold) {
      this.wantedEvading = true;
      this.wantedCooldown -= dt;
      if (this.wantedCooldown <= 0) {
        this.wantedLevel = 0;
        this.wantedEvading = false;
        gameAudio.stopSiren();
        this.clearAllPoliceOfficers();
        this.saveProgress();
        this.triggerNotify(
          'تم التمويه بنجاح — انتهت الملاحقة!',
          'Police lost visual — Wanted level cleared!',
          3.2,
        );
      }
    } else {
      this.wantedEvading = false;
      this.wantedCooldown = 12 + this.wantedLevel * 2;
    }
  }

  private updatePoliceOfficers(dt: number) {
    for (let i = this.policeOfficers.length - 1; i >= 0; i--) {
      const off = this.policeOfficers[i];
      const dx = this.playerX - off.x;
      const dz = this.playerZ - off.z;
      const dist = Math.hypot(dx, dz);

      // Despawn far pursuing cops if player drove away
      if (!off.isHostileGuard && (dist > 65 || this.wantedLevel === 0)) {
        this.scene.remove(off.rig.group);
        this.policeOfficers.splice(i, 1);
        continue;
      }

      const desiredH = Math.atan2(dx, dz);
      let diff = desiredH - off.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      off.heading += diff * (1 - Math.exp(-10 * dt));

      const spd = dist > 11 ? 5.1 : 0;
      if (spd > 0) {
        off.x = THREE.MathUtils.clamp(
          off.x + (dx / dist) * spd * dt,
          WORLD_BOUNDS.minX + 2,
          WORLD_BOUNDS.maxX - 2,
        );
        off.z = THREE.MathUtils.clamp(
          off.z + (dz / dist) * spd * dt,
          WORLD_BOUNDS.minZ + 2,
          WORLD_BOUNDS.maxZ - 2,
        );
      }

      const oy = groundHeightAt(off.x, off.z);
      off.rig.group.position.set(off.x, oy, off.z);
      off.rig.group.rotation.y = off.heading;
      animateCharacterRig(off.rig, spd, true, this.elapsed + i, {
        aiming: dist < 28,
        equippedWeapon: this.wantedLevel >= 4 ? 'rifle' : 'pistol',
      });

      // Fire at player if in range
      off.fireCooldown -= dt;
      if (dist < 26 && off.fireCooldown <= 0) {
        off.fireCooldown = Math.max(0.55, 1.4 - this.wantedLevel * 0.14);
        const start = new THREE.Vector3(off.x, oy + 1.35, off.z);
        const hitChance = this.activeVehicle ? 0.45 : this.input.crouch ? 0.3 : 0.55;
        const target = new THREE.Vector3(
          this.playerX + (Math.random() - 0.5) * 1.2,
          this.playerY + 1.15,
          this.playerZ + (Math.random() - 0.5) * 1.2,
        );
        this.spawnTracer(start, target, 0xf87171);
        gameAudio.playGunshot('pistol');
        if (Math.random() < hitChance) {
          this.health = Math.max(0, this.health - (this.activeVehicle ? 4 : 8));
          this.camShake = Math.max(this.camShake, 0.12);
        }
      }
    }
  }

  private updateGangMembers(dt: number) {
    for (const gId of Object.keys(this.gangHostileTimers) as GangId[]) {
      if (this.gangHostileTimers[gId] > 0) {
        this.gangHostileTimers[gId] = Math.max(0, this.gangHostileTimers[gId] - dt);
      }
    }

    for (let i = 0; i < this.gangMembers.length; i++) {
      const gm = this.gangMembers[i];
      const hostile = this.gangHostileTimers[gm.gangId] > 0;
      const dx = this.playerX - gm.x;
      const dz = this.playerZ - gm.z;
      const dist = Math.hypot(dx, dz);

      let spd = 0;
      if (hostile && dist < 48) {
        const desiredH = Math.atan2(dx, dz);
        let diff = desiredH - gm.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        gm.heading += diff * (1 - Math.exp(-10 * dt));

        const homeDist = Math.hypot(gm.x - gm.homeX, gm.z - gm.homeZ);
        if (dist > 11 && homeDist < 42) {
          spd = 4.6;
          gm.x = THREE.MathUtils.clamp(
            gm.x + (dx / dist) * spd * dt,
            WORLD_BOUNDS.minX + 2,
            WORLD_BOUNDS.maxX - 2,
          );
          gm.z = THREE.MathUtils.clamp(
            gm.z + (dz / dist) * spd * dt,
            WORLD_BOUNDS.minZ + 2,
            WORLD_BOUNDS.maxZ - 2,
          );
        }

        gm.fireCooldown -= dt;
        const gy = groundHeightAt(gm.x, gm.z);
        if (dist < 32 && gm.fireCooldown <= 0 && Math.abs(this.playerY - gy) < 10) {
          gm.fireCooldown = 0.9 + Math.random() * 0.55;
          const start = new THREE.Vector3(gm.x, gy + 1.35, gm.z);
          const target = new THREE.Vector3(
            this.playerX + (Math.random() - 0.5) * 1.4,
            this.playerY + 1.15,
            this.playerZ + (Math.random() - 0.5) * 1.4,
          );
          this.spawnTracer(start, target, 0xfb923c);
          gameAudio.playGunshot('pistol');
          if (Math.random() < (this.activeVehicle ? 0.35 : 0.45)) {
            this.health = Math.max(0, this.health - (this.activeVehicle ? 3 : 6));
            this.camShake = Math.max(this.camShake, 0.1);
          }
        }
      } else {
        // Gentle idle/patrol around turf home
        gm.patrolAngle += dt * 0.45;
        const tx = gm.homeX + Math.cos(gm.patrolAngle) * 3.2;
        const tz = gm.homeZ + Math.sin(gm.patrolAngle) * 3.2;
        const pdx = tx - gm.x;
        const pdz = tz - gm.z;
        const pd = Math.hypot(pdx, pdz);
        if (pd > 0.25) {
          spd = 1.6;
          gm.x += (pdx / pd) * spd * dt;
          gm.z += (pdz / pd) * spd * dt;
          gm.heading = Math.atan2(pdx, pdz);
        }
      }

      const gy = groundHeightAt(gm.x, gm.z);
      gm.rig.group.position.set(gm.x, gy, gm.z);
      gm.rig.group.rotation.y = gm.heading;
      animateCharacterRig(gm.rig, spd, true, this.elapsed + i * 0.7, {
        aiming: hostile && dist < 34,
        equippedWeapon: i % 3 === 0 ? 'smg' : 'pistol',
      });
    }
  }

  private updateTrafficAndPeds(dt: number) {
    for (const v of this.vehicles) {
      if (!v.isAi || v === this.activeVehicle) continue;

      let targetX = v.x;
      let targetZ = v.z;
      let desiredSpeed = v.aiSpeed;

      if (v.isPolice && this.wantedLevel > 0) {
        targetX = this.playerX;
        targetZ = this.playerZ;
        const dPlayer = Math.hypot(targetX - v.x, targetZ - v.z);
        desiredSpeed = dPlayer < 13 ? 0 : 20 + this.wantedLevel * 2.5;

        // Deploy police officer on foot at 3+ stars when close!
        if (
          this.wantedLevel >= 3 &&
          !v.deployedOfficer &&
          dPlayer < 22 &&
          !this.activeVehicle
        ) {
          v.deployedOfficer = true;
          this.spawnOfficerAt(v.x + 2.2, v.z + 2.2, false);
        }
      } else if (v.aiWaypoints && v.aiWaypoints.length > 0) {
        const wp = v.aiWaypoints[v.aiWpIdx];
        targetX = wp.x;
        targetZ = wp.z;
        const d = Math.hypot(targetX - v.x, targetZ - v.z);
        if (d < (v.isRival ? 9 : 6)) {
          v.aiWpIdx = (v.aiWpIdx + 1) % v.aiWaypoints.length;
        }
      }

      if (!v.isPolice || this.wantedLevel === 0) {
        const distPlayer = Math.hypot(this.playerX - v.x, this.playerZ - v.z);
        if (distPlayer < 8.5 && !v.isRival) {
          desiredSpeed = 0;
        }
      }

      const rawHeading = Math.atan2(targetX - v.x, targetZ - v.z);
      let steerBias = 0;
      // Forward obstacle-avoidance whisker checks against buildings so AI chases navigate around blocks
      const probeDist = 8.5;
      const fwdProbeX = v.x + Math.sin(v.heading) * probeDist;
      const fwdProbeZ = v.z + Math.cos(v.heading) * probeDist;
      const grid = this.colliderGrid;
      const blockedAhead = grid
        ? grid.isBlocked(fwdProbeX - 1.5, fwdProbeX + 1.5, fwdProbeZ - 1.5, fwdProbeZ + 1.5, 0.4)
        : false;
      if (blockedAhead) {
        const leftX = v.x + Math.sin(v.heading + 0.85) * 9.5;
        const leftZ = v.z + Math.cos(v.heading + 0.85) * 9.5;
        const rightX = v.x + Math.sin(v.heading - 0.85) * 9.5;
        const rightZ = v.z + Math.cos(v.heading - 0.85) * 9.5;
        const leftClear = grid
          ? !grid.isBlocked(leftX - 1.2, leftX + 1.2, leftZ - 1.2, leftZ + 1.2, 0.4)
          : true;
        const rightClear = grid
          ? !grid.isBlocked(rightX - 1.2, rightX + 1.2, rightZ - 1.2, rightZ + 1.2, 0.4)
          : true;
        steerBias = leftClear && !rightClear ? 1.15 : rightClear && !leftClear ? -1.15 : 1.05;
      }

      // Traffic reacts to what is physically in front of it: player, pedestrians, cars.
      const brakeReach = Math.min(12, 4.5 + v.speed * 0.5);
      const aheadX = v.x + Math.sin(v.heading) * brakeReach;
      const aheadZ = v.z + Math.cos(v.heading) * brakeReach;
      if (Math.hypot(aheadX - this.playerX, aheadZ - this.playerZ) < 2.6) {
        desiredSpeed = 0;
      }
      for (const ped of this.pedestrians) {
        if (Math.hypot(aheadX - ped.x, aheadZ - ped.z) < 2.1) {
          desiredSpeed = Math.min(desiredSpeed, 1.2);
          break;
        }
      }
      for (const other of this.vehicles) {
        if (other === v || other.isHeli) continue;
        const gap = pointInOriented(aheadX, aheadZ, {
          x: other.x,
          z: other.z,
          heading: other.heading,
          halfLength: 2.7,
          halfWidth: 1.5,
        });
        if (gap) {
          desiredSpeed = Math.min(desiredSpeed, Math.max(0, other.speed - 1.5));
          break;
        }
      }

      const desiredHeading = rawHeading + steerBias;
      let diff = desiredHeading - v.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v.heading += diff * (1 - Math.exp(-5.0 * dt));

      v.speed = THREE.MathUtils.damp(v.speed, desiredSpeed, 4, dt);
      v.vx = Math.sin(v.heading) * v.speed;
      v.vz = Math.cos(v.heading) * v.speed;
      v.x += v.vx * dt;
      v.z += v.vz * dt;
      const hitSolid = this.resolveVehicleCollisions(v, 1.4);
      if (hitSolid) v.speed = Math.min(v.speed, 1.6);
      v.y = groundHeightAt(v.x, v.z);

      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.y = v.heading;
      v.wheelSpin += (v.speed / 0.34) * dt;
      for (const w of v.rig.wheels) w.rotation.x = v.wheelSpin;

      if (v.rig.sirenRed && v.rig.sirenBlue) {
        const active = this.wantedLevel > 0;
        const flash = Math.sin(this.elapsed * 14) > 0;
        v.rig.sirenRed.emissiveIntensity = active ? (flash ? 2.6 : 0.2) : 0.25;
        v.rig.sirenBlue.emissiveIntensity = active ? (flash ? 0.2 : 2.6) : 0.25;
      }

      if (v.isPolice && this.wantedLevel > 0) {
        const dPlayer = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
        if (dPlayer < 2.9 && this.activeVehicle) {
          this.camShake = Math.max(this.camShake, 0.35);
          this.health = Math.max(0, this.health - 7 * dt);
        }
      }
    }

    for (const ped of this.pedestrians) {
      const distToPlayer = Math.hypot(this.playerX - ped.x, this.playerZ - ped.z);
      let targetX: number;
      let targetZ: number;
      let spd = ped.speed;

      if (
        (this.activeVehicle && this.activeVehicle.speed > 6 && distToPlayer < 8.5) ||
        (this.muzzleFlashTimer > 0 && distToPlayer < 24)
      ) {
        ped.scaredTimer = 2.0;
      }

      if (ped.scaredTimer > 0) {
        ped.scaredTimer -= dt;
        const dx = ped.x - this.playerX;
        const dz = ped.z - this.playerZ;
        const d = Math.hypot(dx, dz) || 1;
        targetX = ped.x + (dx / d) * 10;
        targetZ = ped.z + (dz / d) * 10;
        spd = 5.6;
      } else {
        const wp = ped.waypoints[ped.wpIdx];
        targetX = wp.x;
        targetZ = wp.z;
        if (Math.hypot(targetX - ped.x, targetZ - ped.z) < 2.2) {
          ped.wpIdx = (ped.wpIdx + 1) % ped.waypoints.length;
        }
      }

      // Obstacle avoidance: probe ahead, then steer around walls, trees and cars.
      const pedGrid = this.colliderGrid;
      if (pedGrid) {
        const lookX = ped.x + Math.sin(ped.heading) * 2.4;
        const lookZ = ped.z + Math.cos(ped.heading) * 2.4;
        if (pedGrid.isBlocked(lookX - 0.55, lookX + 0.55, lookZ - 0.55, lookZ + 0.55, 0.3)) {
          const leftX = ped.x + Math.sin(ped.heading + 1.0) * 2.4;
          const leftZ = ped.z + Math.cos(ped.heading + 1.0) * 2.4;
          const rightX = ped.x + Math.sin(ped.heading - 1.0) * 2.4;
          const rightZ = ped.z + Math.cos(ped.heading - 1.0) * 2.4;
          const leftClear = !pedGrid.isBlocked(
            leftX - 0.45,
            leftX + 0.45,
            leftZ - 0.45,
            leftZ + 0.45,
            0.3,
          );
          const rightClear = !pedGrid.isBlocked(
            rightX - 0.45,
            rightX + 0.45,
            rightZ - 0.45,
            rightZ + 0.45,
            0.3,
          );
          const turn = (leftClear && !rightClear ? 1 : rightClear && !leftClear ? -1 : 1) * 6 * dt;
          ped.heading += turn;
        }

        // Sidestep the player instead of walking through them.
        const dp = Math.hypot(ped.x - this.playerX, ped.z - this.playerZ);
        if (dp < 1.7 && ped.scaredTimer <= 0) {
          const awayX = ped.x - this.playerX;
          const awayZ = ped.z - this.playerZ;
          const ad = Math.hypot(awayX, awayZ) || 1;
          ped.x += (awayX / ad) * 0.07;
          ped.z += (awayZ / ad) * 0.07;
        }
      }

      const desiredH = Math.atan2(targetX - ped.x, targetZ - ped.z);
      let diff = desiredH - ped.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ped.heading += diff * (1 - Math.exp(-8 * dt));

      if (pedGrid) {
        const res = moveCircle(
          ped.x,
          ped.z,
          Math.sin(ped.heading) * spd * dt,
          Math.cos(ped.heading) * spd * dt,
          0.35,
          pedGrid,
          groundHeightAt(ped.x, ped.z),
          STEP_HEIGHT,
        );
        ped.x = THREE.MathUtils.clamp(res.x, WORLD_BOUNDS.minX + 2, WORLD_BOUNDS.maxX - 2);
        ped.z = THREE.MathUtils.clamp(res.z, WORLD_BOUNDS.minZ + 2, WORLD_BOUNDS.maxZ - 2);
        if (res.hit) ped.heading += 1.6 * dt;
      } else {
        ped.x = THREE.MathUtils.clamp(
          ped.x + Math.sin(ped.heading) * spd * dt,
          WORLD_BOUNDS.minX + 2,
          WORLD_BOUNDS.maxX - 2,
        );
        ped.z = THREE.MathUtils.clamp(
          ped.z + Math.cos(ped.heading) * spd * dt,
          WORLD_BOUNDS.minZ + 2,
          WORLD_BOUNDS.maxZ - 2,
        );
      }
      const py = groundHeightAt(ped.x, ped.z);
      ped.rig.group.position.set(ped.x, py, ped.z);
      ped.rig.group.rotation.y = ped.heading;
      animateCharacterRig(ped.rig, spd, true, this.elapsed + ped.x * 0.2);
    }
  }

  private updateMissionProgress(dt: number) {
    if (!this.activeMission) return;
    const def = MISSION_MAP[this.activeMission];
    if (!def) return;

    if (def.timeLimit > 0) {
      this.missionTimer -= dt;
      if (this.missionTimer <= 0) {
        this.activeMission = null;
        this.world.missionBeacon.visible = false;
        this.removeRival();
        this.triggerNotify(
          'انتهى وقت المهمة — حاول مجدداً!',
          'Mission time expired — try again!',
          3.5,
        );
        this.pushHud();
        return;
      }
    }

    const cp = def.checkpoints[this.missionStep];
    if (!cp) return;
    const d = Math.hypot(this.playerX - cp.x, this.playerZ - cp.z);
    if (d <= cp.radius) {
      if (cp.triggerWanted) {
        this.raiseWanted(cp.triggerWanted);
      }
      this.missionStep++;
      if (this.missionStep >= def.checkpoints.length) {
        this.cash += def.reward;
        this.completedMissions.add(def.id);
        this.wantedLevel = 0;
        this.wantedEvading = false;
        this.clearAllPoliceOfficers();
        this.activeMission = null;
        this.world.missionBeacon.visible = false;
        this.world.collectibleMesh.visible = false;
        this.removeRival();
        gameAudio.playChime('mission');
        this.saveProgress();
        this.triggerNotify(
          `مبروك! أتممت المهمة (+$${def.reward})`,
          `Mission Complete! (+$${def.reward})`,
          4.2,
        );
      } else {
        gameAudio.playChime('checkpoint');
        this.updateMissionBeacon();
      }
      this.pushHud();
    }
  }

  private updateThirdPersonCamera(dt: number) {
    const isAiming = !this.activeVehicle && this.input.aim && this.equippedWeapon !== 'unarmed';
    const focusY = this.activeVehicle
      ? this.playerY + 1.35
      : this.playerY + (this.input.crouch ? 1.05 : 1.45);

    const shoulderOffset = isAiming ? 0.65 : 0;
    const rightX = Math.cos(this.camYaw) * shoulderOffset;
    const rightZ = -Math.sin(this.camYaw) * shoulderOffset;

    _camTarget.set(this.playerX + rightX, focusY, this.playerZ + rightZ);

    const dist = this.activeVehicle
      ? this.camDistance * 1.25
      : isAiming
        ? 3.4
        : this.camDistance;
    const horiz = Math.cos(this.camPitch) * dist;
    const vert = Math.sin(this.camPitch) * dist;

    _camGoal.set(
      _camTarget.x + Math.sin(this.camYaw) * horiz,
      focusY + vert,
      _camTarget.z + Math.cos(this.camYaw) * horiz,
    );

    // Camera wall/building collision pull-in so the third-person camera never clips inside buildings
    let minCamT = 1.0;
    const rayDx = _camGoal.x - _camTarget.x;
    const rayDy = _camGoal.y - _camTarget.y;
    const rayDz = _camGoal.z - _camTarget.z;
    for (const box of this.world.colliders) {
      if (box.kind !== 'building') continue;
      const bMinX = box.minX - 0.35;
      const bMaxX = box.maxX + 0.35;
      const bMinZ = box.minZ - 0.35;
      const bMaxZ = box.maxZ + 0.35;
      const invDx = Math.abs(rayDx) > 1e-5 ? 1 / rayDx : 1e5;
      const invDy = Math.abs(rayDy) > 1e-5 ? 1 / rayDy : 1e5;
      const invDz = Math.abs(rayDz) > 1e-5 ? 1 / rayDz : 1e5;
      const tx1 = (bMinX - _camTarget.x) * invDx;
      const tx2 = (bMaxX - _camTarget.x) * invDx;
      const ty1 = (0 - _camTarget.y) * invDy;
      const ty2 = (box.height + 0.4 - _camTarget.y) * invDy;
      const tz1 = (bMinZ - _camTarget.z) * invDz;
      const tz2 = (bMaxZ - _camTarget.z) * invDz;
      const tEnter = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2), Math.min(tz1, tz2));
      const tExit = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2), Math.max(tz1, tz2));
      if (tExit >= Math.max(0, tEnter) && tEnter > 0.05 && tEnter < minCamT) {
        minCamT = Math.max(0.18, tEnter - 0.06);
      }
    }
    if (minCamT < 1.0) {
      _camGoal.set(
        _camTarget.x + rayDx * minCamT,
        _camTarget.y + rayDy * minCamT,
        _camTarget.z + rayDz * minCamT,
      );
    }

    const camFloor = groundHeightAt(_camGoal.x, _camGoal.z) + 1.05;
    if (_camGoal.y < camFloor) _camGoal.y = camFloor;

    const dampFactor = 1 - Math.exp(-12 * dt);
    this.camera.position.lerp(_camGoal, dampFactor);

    if (this.camShake > 0.001) {
      this.camera.position.x += (Math.random() - 0.5) * this.camShake;
      this.camera.position.y += (Math.random() - 0.5) * this.camShake;
      this.camShake *= Math.exp(-9 * dt);
    } else {
      this.camShake = 0;
    }

    const speedNorm = this.activeVehicle
      ? Math.min(1, this.activeVehicle.speed / 42)
      : 0;
    const targetFov = isAiming ? 46 : 58 + speedNorm * 13;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 9, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(_camTarget);

    // Phase 1: snap the sun to whole shadow-map texels so shadows stay
    // attached to the player without shimmering as he moves.
    const shadowCam = this.sunLight.shadow.camera;
    const texelSize =
      (shadowCam.right - shadowCam.left) /
      Math.max(1, this.sunLight.shadow.mapSize.width);
    const snapX = Math.round(this.playerX / texelSize) * texelSize;
    const snapZ = Math.round(this.playerZ / texelSize) * texelSize;

    this.sunLight.position.set(snapX - 60, this.playerY + 95, snapZ + 55);
    this.sunLight.target.position.set(snapX, this.playerY, snapZ);
    this.sunLight.target.updateMatrixWorld();
  }

  private pushHud() {
    const nearVeh = !this.activeVehicle
      ? this.findNearestVehicle(this.playerX, this.playerZ, 5.4) !== null
      : false;
    const nearSpot = this.findNearestSpot(this.playerX, this.playerZ);

    let targetX: number | null = null;
    let targetZ: number | null = null;
    let objAr = '';
    let objEn = '';
    let totalSteps = 0;

    if (this.activeMission) {
      const def = MISSION_MAP[this.activeMission];
      totalSteps = def.checkpoints.length;
      const cp = def.checkpoints[this.missionStep];
      if (cp) {
        targetX = cp.x;
        targetZ = cp.z;
        objAr = cp.labelAr;
        objEn = cp.labelEn;
      }
    }

    const minimapEntities: MinimapEntity[] = [];
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      minimapEntities.push({
        x: v.x,
        z: v.z,
        kind: v.isHeli
          ? 'helicopter'
          : v.isRival
            ? 'rival'
            : v.isPolice
              ? 'police'
              : 'car',
        heading: v.heading,
      });
    }
    for (const hp of HELIPADS) {
      minimapEntities.push({ x: hp.x, z: hp.z, kind: 'helipad' });
    }
    for (const off of this.policeOfficers) {
      minimapEntities.push({ x: off.x, z: off.z, kind: 'officer' });
    }
    for (const gm of this.gangMembers) {
      const gz = GANG_ZONES.find((g) => g.id === gm.gangId);
      minimapEntities.push({
        x: gm.x,
        z: gm.z,
        kind: 'gang',
        color: gz?.colorHex,
      });
    }
    for (const s of INTERACT_SPOTS) {
      minimapEntities.push({
        x: s.x,
        z: s.z,
        kind:
          s.kind === 'weapon_shop'
            ? 'weapon_shop'
            : s.kind === 'police_station'
              ? 'police_station'
              : s.kind === 'mission_board'
                ? 'mission_start'
                : s.kind === 'garage'
                  ? 'garage'
                  : s.kind === 'gas_station'
                    ? 'gas'
                    : 'spot',
      });
    }

    const controlMode: ControlMode = !this.activeVehicle
      ? 'foot'
      : this.activeVehicle.isHeli
        ? 'heli'
        : 'car';

    const altitudeM = this.activeVehicle
      ? Math.max(
          0,
          Math.round(
            this.activeVehicle.y -
              groundHeightAt(this.activeVehicle.x, this.activeVehicle.z),
          ),
        )
      : Math.max(
          0,
          Math.round(this.playerY - groundHeightAt(this.playerX, this.playerZ)),
        );

    let activeGangZone: GangId | null = null;
    for (const gz of GANG_ZONES) {
      if (Math.hypot(this.playerX - gz.centerX, this.playerZ - gz.centerZ) <= gz.radius) {
        activeGangZone = gz.id;
        break;
      }
    }
    const gangHostile = activeGangZone
      ? this.gangHostileTimers[activeGangZone] > 0
      : false;

    const speedKmh = this.activeVehicle
      ? Math.round(this.activeVehicle.speed * 3.6)
      : Math.round(this.playerSpeed * 3.6);

    const clonedWeapons: Record<WeaponId, WeaponInventoryItem> = {
      unarmed: { ...this.weapons.unarmed },
      pistol: { ...this.weapons.pistol },
      shotgun: { ...this.weapons.shotgun },
      smg: { ...this.weapons.smg },
      rifle: { ...this.weapons.rifle },
    };

    this.onHudUpdate({
      phase: this.phase,
      timeOfDay: this.timeOfDay,
      controlMode,
      cash: Math.round(this.cash),
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      stamina: Math.round(this.stamina),
      crouching: this.input.crouch && !this.activeVehicle,
      aiming: this.input.aim && !this.activeVehicle,
      reloading: this.reloadTimer > 0,
      equippedWeapon: this.equippedWeapon,
      weapons: clonedWeapons,
      wantedLevel: this.wantedLevel,
      wantedEvading: this.wantedEvading,
      wantedCooldown: Math.ceil(this.wantedCooldown),
      district: getDistrictAt(this.playerX, this.playerZ),
      activeGangZone,
      gangHostile,
      inVehicle: this.activeVehicle !== null,
      vehicleType: this.activeVehicle?.type ?? null,
      vehicleHp: this.activeVehicle ? Math.round(this.activeVehicle.hp) : 100,
      vehicleMaxHp: this.activeVehicle ? this.activeVehicle.maxHp : 100,
      speedKmh,
      altitudeM,
      nearVehicle: nearVeh,
      nearSpot,
      activeMission: this.activeMission,
      missionStep: this.missionStep,
      missionTotalSteps: totalSteps,
      missionTimer: Math.max(0, Math.ceil(this.missionTimer)),
      missionObjectiveAr: objAr,
      missionObjectiveEn: objEn,
      completedMissions: Array.from(this.completedMissions),
      unlockedVehicles: [...this.unlockedVehicles],
      selectedGarageVehicle: this.selectedGarageVehicle,
      notificationAr: this.notificationAr,
      notificationEn: this.notificationEn,
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerHeading: this.playerHeading,
      targetX,
      targetZ,
      customPinX: this.customPinX,
      customPinZ: this.customPinZ,
      minimapEntities,
      muted: gameAudio.isMuted(),
      webglLost: this.webglLost,
    });
  }

  /**
   * Phase 1: bake the current sky into a PMREM probe so glass, car paint and
   * metal reflect the real sky instead of an indoor studio room.
   */
  private refreshSkyEnvironment() {
    const u = this.world.skyUniforms;
    const rt = createSkyEnvironment(this.renderer, {
      top: u.uTopColor.value,
      horizon: u.uHorizonColor.value,
      sun: u.uSunColor.value,
      sunDir: u.uSunDir.value,
      night: u.uNightFactor.value,
    });
    this.scene.environment = rt.texture;
    this.scene.environmentIntensity = 0.85;
    this.envRT?.dispose();
    this.envRT = rt;
  }

  /**
   * Phase 1: lightweight post chain (bloom + tone-mapped output over an MSAA
   * target). Disabled entirely on software GL and touch-first devices.
   */
  private setupPostFx() {
    if (!this.postFxEnabled) return;
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const target = new THREE.WebGLRenderTarget(size.x, size.y, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const composer = new EffectComposer(this.renderer, target);
    composer.addPass(new RenderPass(this.scene, this.camera));
    // Subtle bloom: only genuine highlights (sun glints, headlights, lit
    // windows at night) exceed the threshold, so daytime stays crisp.
    composer.addPass(
      new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.22, 0.45, 0.86),
    );
    composer.addPass(new OutputPass());
    composer.setSize(
      Math.max(1, this.container.clientWidth),
      Math.max(1, this.container.clientHeight),
    );
    this.postFx = composer;
  }

  private handleResize = () => {
    if (!this.container) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.postFx?.setSize(w, h);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    gameAudio.dispose();
    this.textures.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
    this.postFx?.dispose();
    this.postFx = null;
    this.envRT?.dispose();
    this.envRT = null;
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
