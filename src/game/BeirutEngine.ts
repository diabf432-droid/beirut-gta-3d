import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gameAudio } from './audio';
import { buildBeirutWorld, BeirutWorldAssets } from './beirutWorld';
import {
  animateCharacterRig,
  AnimalRig,
  BirdRig,
  CharacterRig,
  createBirdModel,
  createCharacterModel,
  createQuadrupedAnimalModel,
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
  StoreInventory,
  StoreItemId,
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
  HOSPITAL_RESPAWN_POS,
  INTERACT_SPOTS,
  isPointOnDock,
  MISSION_MAP,
  MISSIONS,
  MOUNTAIN_HOMES_POS,
  SEA_SURFACE_Y,
  STORE_ITEMS,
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
  isBoat?: boolean;
  isJet?: boolean;
  isTank?: boolean;
  hp: number;
  maxHp: number;
  isAi: boolean;
  aiWaypoints?: { x: number; z: number }[];
  aiWpIdx: number;
  aiSpeed: number;
  isPolice: boolean;
  isSwat?: boolean;
  isRival?: boolean;
  isMotorcycle?: boolean;
  isMilitary?: boolean;
  pursuingCrime?: boolean;
  hijackedBy?: CriminalEntity | null;
  deployedOfficer?: boolean;
  gangId?: GangId;
  fireCooldown?: number;
  doorOpenTimer: number;
  exitDoorSide?: 'left' | 'right';
}

interface ProjectileEntity {
  mesh: THREE.Mesh;
  kind: 'rocket' | 'shell';
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  fromPlayer: boolean;
  owner: VehicleEntity | null;
}

interface AmbientActorEntity {
  rig: CharacterRig;
  x: number;
  y: number;
  z: number;
  heading: number;
  bobPhase: number;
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

interface CriminalEntity {
  rig: CharacterRig;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  heading: number;
  hp: number;
  state: 'prowl' | 'flee_foot' | 'flee_car';
  stolenVehicle: VehicleEntity | null;
  crimeActive: boolean;
  cooldownTimer: number;
  crimeTimer: number;
  patrolAngle: number;
}

interface MilitarySoldierEntity {
  rig: CharacterRig;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  heading: number;
  hp: number;
  fireCooldown: number;
  patrolAngle: number;
}

interface PrisonActorEntity {
  rig: CharacterRig;
  role: 'guard' | 'prisoner';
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
  hp: number;
  hitTimer: number;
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
  // Bridge & Second City (New Jounieh Bayfront Loop)
  [
    { x: -142, z: -245 },
    { x: -142, z: -315 },
    { x: -360, z: -315 },
    { x: -505, z: -315 },
    { x: -505, z: -220 },
    { x: -360, z: -220 },
    { x: -360, z: -315 },
    { x: -142, z: -315 },
  ],
  // Airport Boulevard Connector Loop
  [
    { x: 0, z: 240 },
    { x: 0, z: 400 },
    { x: -142, z: 400 },
    { x: -142, z: 240 },
  ],
  // Ramlet al-Bayda Beachfront Drive Loop
  [
    { x: -182, z: 175 },
    { x: -182, z: 315 },
    { x: -142, z: 315 },
    { x: -142, z: 175 },
  ],
  // Central Prison Perimeter Patrol Loop
  [
    { x: 156, z: 156 },
    { x: 260, z: 156 },
    { x: 260, z: 276 },
    { x: 156, z: 276 },
  ],
  // Military Base & Airfield Road Loop
  [
    { x: -430, z: 205 },
    { x: -365, z: 205 },
    { x: -365, z: 555 },
    { x: -430, z: 555 },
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
  { x: -360, z: -315 },
  { x: -505, z: -220 },
  { x: -505, z: -35 },
  { x: -72, z: 400 },
  { x: -182, z: 240 },
  { x: 140, z: 215 },
  { x: -430, z: 120 },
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
  // Jounieh Promenade & Grand Casino Forecourt
  [
    { x: -570, z: -232 },
    { x: -380, z: -232 },
  ],
  [
    { x: -560, z: -245 },
    { x: -530, z: -245 },
  ],
  // Beirut International Airport Terminal Curb
  [
    { x: -130, z: 418 },
    { x: -60, z: 418 },
  ],
  // Jounieh Police HQ & Park Loop
  [
    { x: -492, z: -158 },
    { x: -444, z: -158 },
    { x: -444, z: -195 },
    { x: -492, z: -195 },
  ],
  // Ramlet al-Bayda Beach Sand & Coastal Boardwalk
  [
    { x: -197, z: 175 },
    { x: -210, z: 225 },
    { x: -206, z: 292 },
    { x: -193, z: 240 },
  ],
  [
    { x: -176, z: 172 },
    { x: -176, z: 304 },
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
  private isSoftwareGl: boolean;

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
  private armor = 0;
  private maxArmor = 100;
  private stamina = 100;
  private cash = 600;
  private inventory: StoreInventory = {
    manoushe: 1,
    energy_drink: 0,
    medkit: 0,
    kevlar_vest: 0,
    luxury_watch: 0,
  };

  // Weapons state
  private equippedWeapon: WeaponId = 'unarmed';
  private weapons: Record<WeaponId, WeaponInventoryItem>;
  private fireCooldown = 0;
  private reloadTimer = 0;
  private muzzleFlashTimer = 0;
  private weaponRecoil = 0;

  // Camera state
  private camYaw = 0.25;
  private camPitch = 0.32;
  private camDistance = 7.0;
  private camShake = 0;
  private hitstopTimer = 0;
  private titleOrbitAngle = 0.4;

  // Vehicles, Traffic, Police, Criminals, Military, Prison, Gangs, Pedestrians & Wildlife
  private vehicles: VehicleEntity[] = [];
  private activeVehicle: VehicleEntity | null = null;
  private policeOfficers: PoliceOfficerEntity[] = [];
  private gangMembers: GangMemberEntity[] = [];
  private criminals: CriminalEntity[] = [];
  private militarySoldiers: MilitarySoldierEntity[] = [];
  private prisonActors: PrisonActorEntity[] = [];
  private pedestrians: PedestrianEntity[] = [];
  private policeChopper: VehicleEntity | null = null;
  private policeChopperFireCd = 0;
  private militaryHostileTimer = 0;
  private prisonHostileTimer = 0;
  private birds: {
    rig: BirdRig;
    cx: number;
    cz: number;
    radius: number;
    speed: number;
    angle: number;
    alt: number;
    phase: number;
  }[] = [];
  private animals: {
    rig: AnimalRig;
    species: 'dog' | 'cat';
    x: number;
    z: number;
    homeX: number;
    homeZ: number;
    heading: number;
    walkPhase: number;
    scaredTimer: number;
    pauseTimer: number;
  }[] = [];
  private unlockedVehicles: VehicleType[] = ['service_taxi'];
  private selectedGarageVehicle: VehicleType = 'service_taxi';
  private parachuteActive = false;

  // Missions, Gangs, Custom Pin & Wanted
  private activeMission: MissionId | null = null;
  private missionStep = 0;
  private missionTimer = 0;
  private survivalTimer = 0;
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

  // Pooled particles, tracers, projectiles & ambient NPCs
  private particles: Particle[] = [];
  private particleIdx = 0;
  private tracers: TracerBeam[] = [];
  private projectiles: ProjectileEntity[] = [];
  private ambientActors: AmbientActorEntity[] = [];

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
    this.armor = save.armor ?? 0;
    this.inventory = { ...save.inventory };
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

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      58,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.2,
      1250,
    );

    this.hemiLight = new THREE.HemisphereLight(0xbbe0ff, 0x9b876a, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    this.sunLight.position.set(-60, 95, 55);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    const d = 76;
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
    this.world.applyTimeOfDay(
      this.timeOfDay,
      this.scene,
      this.sunLight,
      this.hemiLight,
    );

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
      armor: Math.round(this.armor),
      inventory: { ...this.inventory },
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
    this.armor = def.armor;
    this.inventory = { ...def.inventory };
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
    const hlIntensity =
      mode === 'night'
        ? 2.8
        : mode === 'sunset' || mode === 'sunrise'
          ? 1.8
          : 1.1;
    const beamOpacity =
      mode === 'night'
        ? 0.22
        : mode === 'sunset' || mode === 'sunrise'
          ? 0.1
          : 0;
    this.vehicles.forEach((v) => {
      v.rig.headLightMat.emissiveIntensity = hlIntensity;
      if (v.rig.headLightBeamMat) {
        v.rig.headLightBeamMat.opacity = beamOpacity;
      }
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
    // Jounieh Police HQ Forecourt Cruisers & Second City / Airport Parked Vehicles
    this.addVehicle('parked_jounieh_police_1', 'police_cruiser', -474, -148, 0, false);
    this.addVehicle('parked_jounieh_police_2', 'police_cruiser', -462, -148, 0, false);
    this.addVehicle('parked_jounieh_ferrari', 'ferrari_gt', -448, -242, 0, false);
    this.addVehicle('parked_jounieh_porsche', 'porsche_911', -460, -242, 0, false);
    this.addVehicle('parked_airport_suv', 'mountain_suv', -88, 412, Math.PI * 0.5, false);
    this.addVehicle('parked_airport_taxi', 'service_taxi', -104, 412, Math.PI * 0.5, false);

    // Motorcycles parked at Coastal Moto Garage, Beach Café, Hamra & Police HQs
    this.addVehicle('parked_moto_sport', 'sport_bike', -168, 198, Math.PI * 0.5, false);
    this.addVehicle('parked_moto_cruiser', 'cruiser_moto', -168, 186, Math.PI * 0.5, false);
    this.addVehicle('parked_beach_moto', 'sport_bike', -176, 224, 0, false);
    this.addVehicle('parked_hamra_moto', 'cruiser_moto', -60, 26, Math.PI * 0.5, false);
    this.addVehicle('parked_police_moto_1', 'police_moto', 26, -75, Math.PI, false, { isPolice: true });
    this.addVehicle('parked_police_moto_2', 'police_moto', -458, -162, 0, false, { isPolice: true });

    // Military Vehicles, Battle Tank & Fighter Jets stationed at Military Base & Beirut Airport
    this.addVehicle('parked_mil_jeep_gate', 'military_jeep', -418, 192, 0, false);
    this.addVehicle('parked_mil_jeep_pool', 'military_jeep', -414, 322, Math.PI * 0.5, false);
    this.addVehicle('parked_mil_apc_pool', 'military_apc', -414, 336, Math.PI * 0.5, false);
    this.addVehicle('parked_mil_apc_hangar', 'military_apc', -468, 365, -Math.PI * 0.5, false);
    this.addVehicle('parked_mil_tank_pool', 'tank', -404, 378, Math.PI * 0.5, false);
    this.addVehicle('parked_mil_tank_north', 'tank', -462, 226, 0, false);
    this.addVehicle('parked_mil_jet_1', 'fighter_jet', -565, 290, 0, false);
    this.addVehicle('parked_mil_jet_2', 'fighter_jet', -565, 450, Math.PI, false);
    this.addVehicle('parked_airport_jet', 'fighter_jet', -10, 585, Math.PI, false);

    // Beirut Medical Center Ambulance in ER Bay
    this.addVehicle('parked_hospital_ambulance', 'ambulance', 74, -24, 0, false);

    // Harbor Ships & Boats docked cleanly beside Beirut Marina & Jounieh Bay Piers
    this.addVehicle('docked_beirut_speedboat_1', 'speedboat', -208, -224, Math.PI, false);
    this.addVehicle('docked_beirut_speedboat_2', 'speedboat', -208, -196, Math.PI * 0.5, false);
    this.addVehicle('docked_beirut_yacht', 'yacht_ship', -228, -252, -Math.PI * 0.5, false);
    this.addVehicle('docked_jounieh_cargo', 'cargo_boat', -296, -158, 0, false);
    this.addVehicle('docked_jounieh_speedboat', 'speedboat', -308, -192, Math.PI * 0.5, false);

    // Prison Patrol Cruiser outside Central Prison West Gate
    this.addVehicle('parked_prison_cruiser', 'police_cruiser', 148, 206, -Math.PI * 0.5, false, { isPolice: true });

    // Helicopters stationed cleanly on ALL Helipads (Beirut, Marina, Mountain, Airport, Jounieh, Military, Prison)
    HELIPADS.forEach((hp, idx) => {
      this.addVehicle(
        `helipad_heli_${hp.id}`,
        'helicopter',
        hp.x,
        hp.z,
        idx % 2 === 0 ? Math.PI * 0.5 : 0,
        false,
        {
          customColor: hp.id === 'military_helipad' ? 0x3b4734 : hp.id === 'prison_helipad' ? 0x1e293b : undefined,
        },
      );
    });

    const trafficTypes: VehicleType[] = [
      'service_taxi',
      'city_compact',
      'porsche_911',
      'mountain_suv',
      'sport_bike',
      'ferrari_gt',
      'service_taxi',
      'city_compact',
      'lamborghini_v12',
      'police_cruiser',
      'police_cruiser',
      'cruiser_moto',
      'service_taxi',
      'mountain_suv',
      'porsche_911',
      'police_cruiser',
      'sport_bike',
      'military_jeep',
    ];

    trafficTypes.forEach((vType, idx) => {
      const loopIdx =
        vType === 'military_jeep'
          ? 9
          : idx === 15
            ? 8
            : idx === 16
              ? 7
              : idx % 8;
      const loop = TRAFFIC_LOOPS[loopIdx];
      const wpIdx = idx % loop.length;
      const wp = loop[wpIdx];
      const next = loop[(wpIdx + 1) % loop.length];
      const heading = Math.atan2(next.x - wp.x, next.z - wp.z);
      this.addVehicle(`traffic_${idx}`, vType, wp.x, wp.z, heading, true, {
        waypoints: loop,
        wpIdx: (wpIdx + 1) % loop.length,
        aiSpeed:
          vType === 'police_cruiser'
            ? 14
            : vType === 'ferrari_gt' || vType === 'lamborghini_v12' || vType === 'sport_bike'
              ? 16
              : vType === 'military_jeep'
                ? 11
                : 11 + (idx % 4) * 1.5,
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

    // Active NPC Thieves / Street Criminals across districts (steal from peds or hijack parked cars, chased by Police!)
    const criminalSpawns = [
      { x: -68, z: 10 },
      { x: -12, z: -118 },
      { x: -40, z: 250 },
      { x: -455, z: -210 },
      { x: -178, z: 260 },
      { x: 65, z: 110 },
    ];
    criminalSpawns.forEach((cs, idx) => {
      const rig = createCharacterModel(this.textures, {
        jacketHex: 0x18181b,
        shirtHex: 0x27272a,
        pantsHex: 0x09090b,
        bandanaHex: 0xf97316,
        hasSunglasses: true,
        castShadow: false,
      });
      rig.group.position.set(cs.x, groundHeightAt(cs.x, cs.z), cs.z);
      this.scene.add(rig.group);
      this.criminals.push({
        rig,
        x: cs.x,
        z: cs.z,
        homeX: cs.x,
        homeZ: cs.z,
        heading: idx * 1.1,
        hp: 65,
        state: 'prowl',
        stolenVehicle: null,
        crimeActive: false,
        cooldownTimer: 5 + idx * 4.5,
        crimeTimer: 0,
        patrolAngle: idx * 0.8,
      });
    });

    // Military Airbase Soldiers patrolling Causeway Gate, Hangars & Command HQ
    const soldierPosts = [
      { x: -438, z: 192 },
      { x: -422, z: 192 },
      { x: -495, z: 295 },
      { x: -495, z: 395 },
      { x: -495, z: 495 },
      { x: -392, z: 260 },
      { x: -392, z: 335 },
      { x: -535, z: 515 },
    ];
    soldierPosts.forEach((sp, idx) => {
      const rig = createCharacterModel(this.textures, {
        isMilitary: true,
        hasBeard: idx % 2 === 0,
        castShadow: false,
      });
      setCharacterEquippedWeapon(rig, 'rifle');
      rig.group.position.set(sp.x, groundHeightAt(sp.x, sp.z), sp.z);
      this.scene.add(rig.group);
      this.militarySoldiers.push({
        rig,
        homeX: sp.x,
        homeZ: sp.z,
        x: sp.x,
        z: sp.z,
        heading: idx % 2 === 0 ? 0 : Math.PI,
        hp: 105,
        fireCooldown: 0.7 + idx * 0.15,
        patrolAngle: idx * 0.9,
      });
    });

    // Central Prison Guards & Inmates
    const prisonGuardPosts = [
      { x: 162, z: 204 },
      { x: 162, z: 226 },
      { x: 162, z: 162 },
      { x: 254, z: 162 },
      { x: 254, z: 270 },
      { x: 162, z: 270 },
    ];
    prisonGuardPosts.forEach((gp, idx) => {
      const rig = createCharacterModel(this.textures, {
        isPolice: true,
        castShadow: false,
      });
      setCharacterEquippedWeapon(rig, idx < 2 ? 'shotgun' : 'pistol');
      rig.group.position.set(gp.x, groundHeightAt(gp.x, gp.z), gp.z);
      this.scene.add(rig.group);
      this.prisonActors.push({
        rig,
        role: 'guard',
        homeX: gp.x,
        homeZ: gp.z,
        x: gp.x,
        z: gp.z,
        heading: Math.PI,
        hp: 85,
        fireCooldown: 0.9,
        patrolAngle: idx * 1.1,
      });
    });

    const prisonerPosts = [
      { x: 186, z: 204 },
      { x: 198, z: 222 },
      { x: 210, z: 206 },
      { x: 218, z: 226 },
      { x: 192, z: 228 },
      { x: 206, z: 215 },
    ];
    prisonerPosts.forEach((pp, idx) => {
      const rig = createCharacterModel(this.textures, {
        isPrisoner: true,
        hasBeard: idx % 2 === 1,
        castShadow: false,
      });
      rig.group.position.set(pp.x, groundHeightAt(pp.x, pp.z), pp.z);
      this.scene.add(rig.group);
      this.prisonActors.push({
        rig,
        role: 'prisoner',
        homeX: pp.x,
        homeZ: pp.z,
        x: pp.x,
        z: pp.z,
        heading: idx * 0.7,
        hp: 60,
        fireCooldown: 99,
        patrolAngle: idx * 1.2,
      });
    });

    const pedOutfits: {
      jacketHex: number;
      shirtHex: number;
      pantsHex: number;
      hasBeard?: boolean;
      gender: 'male' | 'female';
      hairStyle: 'short' | 'long' | 'bun' | 'hijab';
    }[] = [
      { jacketHex: 0x5c3d2e, shirtHex: 0xfef3c7, pantsHex: 0x334155, hasBeard: true, gender: 'male', hairStyle: 'short' },
      { jacketHex: 0x9f1239, shirtHex: 0xfff1f2, pantsHex: 0x1e293b, gender: 'female', hairStyle: 'long' },
      { jacketHex: 0x1e3a8a, shirtHex: 0xffffff, pantsHex: 0x1e293b, hasBeard: false, gender: 'male', hairStyle: 'short' },
      { jacketHex: 0x0f766e, shirtHex: 0xfef9c3, pantsHex: 0x27272a, gender: 'female', hairStyle: 'hijab' },
      { jacketHex: 0x7f1d1d, shirtHex: 0xf5f5f4, pantsHex: 0x27272a, hasBeard: true, gender: 'male', hairStyle: 'short' },
      { jacketHex: 0x6b21a8, shirtHex: 0xfef2f2, pantsHex: 0x1f2937, gender: 'female', hairStyle: 'bun' },
    ];
    for (let i = 0; i < 28; i++) {
      const path = i >= 22 ? PEDESTRIAN_PATHS[10 + (i % 2)] : PEDESTRIAN_PATHS[i % PEDESTRIAN_PATHS.length];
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
        speed: 2.0 + (i % 3) * 0.45,
        waypoints: path,
        wpIdx: (i + 1) % path.length,
        scaredTimer: 0,
        hp: 45,
        hitTimer: 0,
      });
    }

    // Flying Mediterranean Seagulls & Birds in 4 Sky Flocks (including Ramlet al-Bayda Coast)
    const birdFlocks = [
      { cx: -155, cz: 30, count: 5, radius: 34, alt: 28 },
      { cx: -450, cz: -260, count: 5, radius: 42, alt: 32 },
      { cx: 220, cz: -40, count: 4, radius: 38, alt: 46 },
      { cx: -215, cz: 235, count: 5, radius: 32, alt: 22 },
    ];
    birdFlocks.forEach((flock, fIdx) => {
      for (let b = 0; b < flock.count; b++) {
        const rig = createBirdModel();
        const angle = (b / flock.count) * Math.PI * 2 + fIdx;
        const radius = flock.radius + (b % 3) * 7;
        const bx = flock.cx + Math.cos(angle) * radius;
        const bz = flock.cz + Math.sin(angle) * radius;
        const alt = flock.alt + (b % 4) * 2.5;
        rig.group.position.set(bx, alt, bz);
        this.scene.add(rig.group);
        this.birds.push({
          rig,
          cx: flock.cx,
          cz: flock.cz,
          radius,
          speed: 0.24 + (b % 3) * 0.06,
          angle,
          alt,
          phase: b * 1.4,
        });
      }
    });

    // Neighborhood Dogs & Cats around Sanayeh Park, Hamra, Jounieh Park & Casino Plaza
    const animalHomes: { species: 'dog' | 'cat'; x: number; z: number; color: number }[] = [
      { species: 'dog', x: -38, z: 132, color: 0xb45309 },
      { species: 'cat', x: -50, z: 33, color: 0xe2e8f0 },
      { species: 'dog', x: -160, z: 45, color: 0x78350f },
      { species: 'cat', x: -31, z: 141, color: 0xd97706 },
      { species: 'cat', x: 16, z: -135, color: 0x475569 },
      { species: 'dog', x: -395, z: -172, color: 0x92400e },
      { species: 'cat', x: -536, z: -242, color: 0xf8fafc },
      { species: 'dog', x: -468, z: -200, color: 0x57534e },
      { species: 'cat', x: -115, z: 422, color: 0xf59e0b },
      { species: 'dog', x: 32, z: 276, color: 0xa16207 },
    ];
    animalHomes.forEach((ah, idx) => {
      const rig = createQuadrupedAnimalModel(ah.species, ah.color);
      const ay = groundHeightAt(ah.x, ah.z);
      rig.group.position.set(ah.x, ay, ah.z);
      this.scene.add(rig.group);
      this.animals.push({
        rig,
        species: ah.species,
        x: ah.x,
        z: ah.z,
        homeX: ah.x,
        homeZ: ah.z,
        heading: idx * 0.9,
        walkPhase: idx * 0.7,
        scaredTimer: 0,
        pauseTimer: 0,
      });
    });
    // Ambient Interior & Landmark NPCs (Hospital Doctors, Supermarket Cashiers, Courthouse Officials, Mountain Residents, Intelligence Agents)
    const ambientSpecs: {
      x: number;
      z: number;
      heading: number;
      yOffset?: number;
      opts: Parameters<typeof createCharacterModel>[1];
    }[] = [
      // Beirut Medical Center ER Doctors
      { x: 95.5, z: -20.5, heading: -Math.PI * 0.5, opts: { isDoctor: true, hasBeard: true, gender: 'male' } },
      { x: 98.2, z: -13.5, heading: -Math.PI * 0.5, opts: { isDoctor: true, gender: 'female', hairStyle: 'bun' } },
      // 3 Supermarket Cashiers
      { x: -31.2, z: 80.6, heading: 0, opts: { jacketHex: 0x059669, shirtHex: 0xf8fafc, pantsHex: 0x1e293b, gender: 'male' } },
      { x: -29.2, z: -156.4, heading: 0, opts: { jacketHex: 0x0284c7, shirtHex: 0xf8fafc, pantsHex: 0x1e293b, gender: 'female', hairStyle: 'long' } },
      { x: -461.2, z: -9.4, heading: 0, opts: { jacketHex: 0xd97706, shirtHex: 0xf8fafc, pantsHex: 0x1e293b, hasBeard: true, gender: 'male' } },
      // Mountain Courthouse Judge & Clerk
      { x: 255, z: -187.0, heading: 0, yOffset: 0.8, opts: { isOfficial: true, hasBeard: true, gender: 'male' } },
      { x: 250.5, z: -181.5, heading: 0, yOffset: 0.8, opts: { isOfficial: true, gender: 'female', hairStyle: 'bun' } },
      // Strategic Intelligence HQ & Regional Intel Facility Agents
      { x: 87.5, z: -218.5, heading: 0, opts: { isAgent: true, hasSunglasses: true, gender: 'male' } },
      { x: 96.5, z: -218.5, heading: 0, opts: { isAgent: true, hasSunglasses: true, gender: 'female', hairStyle: 'short' } },
      { x: -546.8, z: 13.5, heading: Math.PI * 0.5, opts: { isAgent: true, hasSunglasses: true, gender: 'male' } },
    ];
    MOUNTAIN_HOMES_POS.forEach((home, idx) => {
      const dir = home.facing === 0 ? 1 : -1;
      ambientSpecs.push({
        x: home.x + dir * 2.4,
        z: home.z + dir * 8.4,
        heading: home.facing,
        opts: {
          jacketHex: idx % 2 === 0 ? 0x7c2d12 : 0x0f766e,
          shirtHex: 0xfef3c7,
          pantsHex: 0x1e293b,
          gender: idx % 2 === 0 ? 'male' : 'female',
          hairStyle: idx % 2 === 0 ? 'short' : 'long',
          hasBeard: idx === 0,
        },
      });
    });
    ambientSpecs.forEach((spec, idx) => {
      const rig = createCharacterModel(this.textures, { ...spec.opts, castShadow: false });
      const ay = groundHeightAt(spec.x, spec.z) + (spec.yOffset ?? 0);
      rig.group.position.set(spec.x, ay, spec.z);
      rig.group.rotation.y = spec.heading;
      this.scene.add(rig.group);
      this.ambientActors.push({
        rig,
        x: spec.x,
        y: ay,
        z: spec.z,
        heading: spec.heading,
        bobPhase: idx * 1.3,
      });
    });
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
    const spec = VEHICLE_SPECS[type];
    const rig = createVehicleModel(type, this.textures, aiOpts?.customColor);
    const y = spec.isBoat ? SEA_SURFACE_Y : groundHeightAt(x, z);
    rig.group.position.set(x, y, z);
    rig.group.rotation.y = heading;
    rig.headLightMat.emissiveIntensity =
      this.timeOfDay === 'night'
        ? 2.8
        : this.timeOfDay === 'sunset' || this.timeOfDay === 'sunrise'
          ? 1.8
          : 1.1;
    if (rig.headLightBeamMat) {
      rig.headLightBeamMat.opacity =
        this.timeOfDay === 'night'
          ? 0.22
          : this.timeOfDay === 'sunset' || this.timeOfDay === 'sunrise'
            ? 0.1
            : 0;
    }
    this.scene.add(rig.group);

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
      isBoat: Boolean(spec.isBoat),
      isJet: Boolean(spec.isJet),
      isTank: Boolean(spec.isTank),
      isMotorcycle: Boolean(spec.isMotorcycle),
      isMilitary: Boolean(spec.isMilitary),
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      isAi,
      aiWaypoints: aiOpts?.waypoints,
      aiWpIdx: aiOpts?.wpIdx ?? 0,
      aiSpeed: aiOpts?.aiSpeed ?? 12,
      isPolice:
        aiOpts?.isPolice ??
        (type === 'police_cruiser' ||
          type === 'tactical_swat' ||
          type === 'police_moto'),
      isSwat: aiOpts?.isSwat ?? type === 'tactical_swat',
      isRival: aiOpts?.isRival,
      gangId: aiOpts?.gangId,
      fireCooldown: 0,
      doorOpenTimer: 0,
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
    this.militaryHostileTimer = 0;
    this.prisonHostileTimer = 0;
    this.activeMission = null;
    this.world.missionBeacon.visible = false;
    this.removeRival();
    this.clearAllPoliceOfficers();
    this.phase = 'playing';
    this.saveProgress();
    this.pushHud();
  }

  private applyPlayerDamage(amount: number, minHealth = 0) {
    if (amount <= 0) return;
    let remaining = amount;
    if (this.armor > 0) {
      const absorbed = Math.min(this.armor, remaining);
      this.armor = Math.max(0, this.armor - absorbed);
      remaining -= absorbed;
    }
    if (remaining > 0) {
      this.health = Math.max(minHealth, this.health - remaining);
    }
  }

  public buyStoreItem(id: StoreItemId): boolean {
    const spec = STORE_ITEMS[id];
    if (!spec) return false;
    if (this.cash < spec.price) {
      this.triggerNotify('الرصيد غير كافٍ للشراء!', 'Not enough cash for this item!', 2.4);
      return false;
    }
    this.cash -= spec.price;
    this.inventory[id] = (this.inventory[id] ?? 0) + 1;
    gameAudio.playChime('cafe');
    this.saveProgress();
    this.triggerNotify('تمت إضافة الغرض إلى حقيبتك!', 'Added item to your bag!', 2.4);
    this.pushHud();
    return true;
  }

  public stealStoreItem(id: StoreItemId): boolean {
    const spec = STORE_ITEMS[id];
    if (!spec) return false;
    this.inventory[id] = (this.inventory[id] ?? 0) + 1;
    gameAudio.playAlarm();
    this.raiseWanted(Math.max(2, this.wantedLevel + 1));
    const offsetAngle = Math.random() * Math.PI * 2;
    this.spawnOfficerAt(
      this.playerX + Math.cos(offsetAngle) * 14,
      this.playerZ + Math.sin(offsetAngle) * 14,
      false,
    );
    for (const ped of this.pedestrians) {
      if (Math.hypot(ped.x - this.playerX, ped.z - this.playerZ) < 26) {
        ped.scaredTimer = Math.max(ped.scaredTimer, 7.0);
      }
    }
    this.saveProgress();
    this.triggerNotify(
      'إنذار سرقة متجر! الشرطة تلاحقك الآن!',
      'Store theft alarm triggered! Police alerted!',
      3.4,
    );
    this.pushHud();
    return true;
  }

  public useInventoryItem(id: StoreItemId): boolean {
    const qty = this.inventory[id] ?? 0;
    const spec = STORE_ITEMS[id];
    if (qty <= 0 || !spec) return false;
    this.inventory[id] = qty - 1;
    if (id === 'luxury_watch') {
      this.cash += spec.cashValue;
      gameAudio.playChime('mission');
      this.triggerNotify(
        `بعت الساعة الفاخرة (+$${spec.cashValue})`,
        `Sold luxury watch (+$${spec.cashValue})`,
        2.6,
      );
    } else {
      if (spec.heal > 0) this.health = Math.min(this.maxHealth, this.health + spec.heal);
      if (spec.stamina > 0) this.stamina = Math.min(100, this.stamina + spec.stamina);
      if (spec.armor > 0) this.armor = Math.min(this.maxArmor, this.armor + spec.armor);
      gameAudio.playChime('cafe');
      this.triggerNotify(
        spec.armor > 0 ? 'تم تجهيز الدرع الواقي (+100 درع)!' : 'تم استخدام الغرض واستعادة النشاط!',
        spec.armor > 0 ? 'Kevlar vest equipped (+100 Armor)!' : 'Item used — vitals restored!',
        2.6,
      );
    }
    this.saveProgress();
    this.pushHud();
    return true;
  }

  public respawnFromBusted() {
    this.exitVehicleIfIn();
    this.cash = Math.max(0, this.cash - 75);
    this.health = 100;
    this.armor = 0;
    this.stamina = 100;
    this.wantedLevel = 0;
    this.wantedCooldown = 0;
    this.wantedEvading = false;
    this.militaryHostileTimer = 0;
    this.prisonHostileTimer = 0;
    this.activeMission = null;
    this.survivalTimer = 0;
    this.world.missionBeacon.visible = false;
    this.world.collectibleMesh.visible = false;
    this.removeRival();
    this.clearAllPoliceOfficers();
    this.playerX = HOSPITAL_RESPAWN_POS.x;
    this.playerZ = HOSPITAL_RESPAWN_POS.z;
    this.playerY = groundHeightAt(this.playerX, this.playerZ);
    this.playerVy = 0;
    this.playerHeading = -Math.PI * 0.5;
    this.phase = 'playing';
    this.saveProgress();
    this.triggerNotify(
      'تمت معالجتك وإطلاق سراحك من مستشفى بيروت الطبي (-$75)',
      'Discharged from Beirut Medical Center (-$75)',
      3.8,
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
    const spec = VEHICLE_SPECS[type];
    let spawnX = THREE.MathUtils.clamp(
      this.playerX + Math.sin(this.playerHeading) * (spec.isJet || spec.isTank ? 8.0 : 5.2),
      WORLD_BOUNDS.minX + 6,
      WORLD_BOUNDS.maxX - 6,
    );
    let spawnZ = THREE.MathUtils.clamp(
      this.playerZ + Math.cos(this.playerHeading) * (spec.isJet || spec.isTank ? 8.0 : 5.2),
      WORLD_BOUNDS.minZ + 6,
      WORLD_BOUNDS.maxZ - 6,
    );
    if (spec.isBoat) {
      // Summon boat in nearest harbor water beside Beirut Marina or Jounieh Bay
      const distJounieh = Math.hypot(this.playerX - -316, this.playerZ - -175);
      spawnX = distJounieh < 180 ? -304 : -212;
      spawnZ = distJounieh < 180 ? -185 : -224;
    }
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
      spec.isBoat
        ? 'تم إنزال القارب في المرفأ وأصبحت على متنه!'
        : 'تم استدعاء مركبتك الجديدة!',
      spec.isBoat ? 'Your vessel is moored and ready!' : 'Your vehicle has arrived!',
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
    this.survivalTimer = def.survivalWaveSeconds ?? 0;
    this.missionTimer = def.survivalWaveSeconds ? def.survivalWaveSeconds : def.timeLimit;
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

    if (def.id === 'prison_perimeter_break') {
      this.prisonHostileTimer = 45;
    }
    if (def.id === 'military_jet_intel' || def.id === 'fighter_jet_airstrike' || def.id === 'tank_armor_assault') {
      this.militaryHostileTimer = 60;
    }

    if (def.isRace) {
      const isGrandTour = def.id === 'supercar_grand_tour';
      const isBeachMoto = def.id === 'beach_moto_rush';
      const isBridgeJounieh = def.id === 'bridge_jounieh_run';
      const startX = isGrandTour ? -136 : isBeachMoto ? -182 : -142;
      const startZ = isGrandTour ? 255 : isBeachMoto ? 204 : isBridgeJounieh ? -265 : 12;
      const startH = isBridgeJounieh ? Math.PI : 0;

      if (!this.activeVehicle) {
        if (isBeachMoto) {
          const moto =
            this.vehicles.find(
              (v) => v.isMotorcycle && !v.isRival && Math.hypot(v.x - this.playerX, v.z - this.playerZ) < 120,
            ) ?? this.findNearestVehicle(this.playerX, this.playerZ, 999);
          if (moto) this.enterVehicle(moto);
        } else {
          const car = this.findNearestVehicle(this.playerX, this.playerZ, 999);
          if (car) this.enterVehicle(car);
        }
      }
      if (this.activeVehicle) {
        this.activeVehicle.x = startX;
        this.activeVehicle.z = startZ;
        this.activeVehicle.y = groundHeightAt(startX, startZ);
        this.activeVehicle.heading = startH;
        this.activeVehicle.speed = 0;
        this.activeVehicle.vx = 0;
        this.activeVehicle.vz = 0;
      }
      this.rivalVehicle = this.addVehicle(
        'rival_racer',
        isGrandTour
          ? 'lamborghini_v12'
          : isBeachMoto
            ? 'sport_bike'
            : isBridgeJounieh
              ? 'porsche_911'
              : 'sport_coupe',
        startX + (isBeachMoto ? -3.2 : 5.5),
        startZ,
        startH,
        true,
        {
          waypoints: def.checkpoints.map((c) => ({ x: c.x, z: c.z })),
          wpIdx: 0,
          aiSpeed: isGrandTour ? 39 : isBridgeJounieh ? 35 : isBeachMoto ? 33 : 29,
          customColor: isGrandTour ? 0xf5b301 : isBeachMoto ? 0xef4444 : 0xf59e0b,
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
    if (this.policeChopper) {
      this.scene.remove(this.policeChopper.rig.group);
      this.policeChopper = null;
    }
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (v.isAi && v.isPolice && v.id.startsWith('pursuit_')) {
        this.scene.remove(v.rig.group);
        this.vehicles.splice(i, 1);
      }
    }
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
    let bestD = Infinity;
    for (const v of this.vehicles) {
      if (v.isRival) continue;
      const dx = v.x - x;
      const dz = v.z - z;
      const d = Math.hypot(dx, dz);
      const effectiveRange = v.isBoat
        ? maxDist + 7.2
        : v.isJet || v.isTank
          ? maxDist + 3.2
          : maxDist;
      if (d < effectiveRange && d < bestD) {
        bestD = d;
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
    v.pursuingCrime = false;
    if (v.hijackedBy) {
      v.hijackedBy.stolenVehicle = null;
      v.hijackedBy.state = 'flee_foot';
      v.hijackedBy.crimeActive = false;
      v.hijackedBy = null;
    }
    v.exitDoorSide = 'left';
    v.doorOpenTimer = 0.9;
    v.speed = Math.hypot(v.vx, v.vz);
    this.playerRig.group.visible = Boolean(v.isMotorcycle);
    if (v.isMotorcycle) {
      setCharacterEquippedWeapon(this.playerRig, 'unarmed');
    }
    if (v.gangId) {
      this.gangHostileTimers[v.gangId] = 30;
    }
    if (v.isMilitary && !v.id.startsWith('summon_')) {
      this.militaryHostileTimer = Math.max(this.militaryHostileTimer, 45);
      this.raiseWanted(Math.max(3, this.wantedLevel));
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

  private isExitSpotClear(
    x: number,
    z: number,
    vehicleY: number,
    allowWaterExit: boolean,
  ): boolean {
    if (
      x < WORLD_BOUNDS.minX + 1.5 ||
      x > WORLD_BOUNDS.maxX - 1.5 ||
      z < WORLD_BOUNDS.minZ + 1.5 ||
      z > WORLD_BOUNDS.maxZ - 1.5
    ) {
      return false;
    }
    if (!allowWaterExit && groundHeightAt(x, z) < -0.75) {
      return false;
    }
    const r = 0.58;
    for (const box of this.world.colliders) {
      const floorRef = groundHeightAt((box.minX + box.maxX) * 0.5, (box.minZ + box.maxZ) * 0.5);
      const minY = floorRef + (box.minY ?? 0);
      const maxY = floorRef + box.height;
      if (vehicleY >= maxY - 0.35 || vehicleY + 1.6 < minY) continue;
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      if (dx * dx + dz * dz < r * r) {
        return false;
      }
    }
    return true;
  }

  private exitVehicleIfIn() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    const sideDist = v.isHeli || v.isJet ? 3.5 : v.isBoat ? 3.4 : v.isTank ? 2.8 : v.isMotorcycle ? 1.25 : 2.15;
    const rearDist = v.isHeli || v.isJet ? 4.4 : v.isBoat ? 4.5 : v.isMotorcycle ? 1.85 : 3.15;
    const cosH = Math.cos(v.heading);
    const sinH = Math.sin(v.heading);

    const candidates: { x: number; z: number; side: 'left' | 'right' }[] = [
      { x: v.x - cosH * sideDist, z: v.z + sinH * sideDist, side: 'left' },
      { x: v.x + cosH * sideDist, z: v.z - sinH * sideDist, side: 'right' },
      { x: v.x - sinH * rearDist, z: v.z - cosH * rearDist, side: 'left' },
      { x: v.x + cosH * (sideDist + 2.5), z: v.z - sinH * (sideDist + 2.5), side: 'right' },
      { x: v.x - cosH * (sideDist + 2.5), z: v.z + sinH * (sideDist + 2.5), side: 'left' },
    ];

    let chosen = candidates[0];
    // Prefer dry/dock spots for boats first before allowing offshore water exit
    let foundDry = false;
    for (const cand of candidates) {
      if (this.isExitSpotClear(cand.x, cand.z, v.y, Boolean(v.isHeli || v.isJet))) {
        chosen = cand;
        foundDry = true;
        break;
      }
    }
    if (!foundDry && v.isBoat) {
      for (const cand of candidates) {
        if (this.isExitSpotClear(cand.x, cand.z, v.y, true)) {
          chosen = cand;
          break;
        }
      }
    }

    v.exitDoorSide = chosen.side;
    v.doorOpenTimer = 0.9;
    this.playerX = THREE.MathUtils.clamp(
      chosen.x,
      WORLD_BOUNDS.minX + 1,
      WORLD_BOUNDS.maxX - 1,
    );
    this.playerZ = THREE.MathUtils.clamp(
      chosen.z,
      WORLD_BOUNDS.minZ + 1,
      WORLD_BOUNDS.maxZ - 1,
    );
    this.activeVehicle = null;
    this.resolveCharacterCollisions(0.48);

    const floorY = Math.max(
      SEA_SURFACE_Y - 0.35,
      this.supportSurfaceHeightAt(this.playerX, this.playerZ, v.y + 0.5),
    );
    const altitude = v.y - floorY;
    if ((v.isHeli || v.isJet) && altitude > 4.2) {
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
    this.playerRig.hips.rotation.z = 0;
    this.playerRig.hips.position.y = 0.92;
    this.playerRig.torso.rotation.x = 0;
    setCharacterEquippedWeapon(this.playerRig, this.equippedWeapon);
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

  private supportSurfaceHeightAt(x: number, z: number, currentY: number): number {
    let surface = groundHeightAt(x, z);
    for (const box of this.world.colliders) {
      if (box.kind !== 'building') continue;
      if (x >= box.minX - 0.6 && x <= box.maxX + 0.6 && z >= box.minZ - 0.6 && z <= box.maxZ + 0.6) {
        const cx = (box.minX + box.maxX) * 0.5;
        const cz = (box.minZ + box.maxZ) * 0.5;
        const boxTop = groundHeightAt(cx, cz) + box.height;
        if (currentY >= boxTop - 0.85) {
          surface = Math.max(surface, boxTop);
        }
      }
    }
    return surface;
  }

  private resolveCharacterCollisions(radius: number) {
    for (const box of this.world.colliders) {
      const floorRef = groundHeightAt((box.minX + box.maxX) * 0.5, (box.minZ + box.maxZ) * 0.5);
      const minY = floorRef + (box.minY ?? 0);
      const maxY = floorRef + box.height;
      if (this.playerY >= maxY - 0.35 || this.playerY + 1.6 < minY) continue;
      const closestX = Math.max(box.minX, Math.min(this.playerX, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(this.playerZ, box.maxZ));
      const dx = this.playerX - closestX;
      const dz = this.playerZ - closestZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        const d = Math.sqrt(d2) || 0.001;
        const overlap = radius - d;
        this.playerX += (dx / d) * overlap;
        this.playerZ += (dz / d) * overlap;
      }
    }

    // Prevent player on foot from walking through vehicles
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      if (Math.abs(this.playerY - v.y) > 2.8) continue;
      const minD = radius + (v.isHeli ? 1.85 : v.isBoat ? 2.2 : v.isJet ? 2.4 : v.isTank ? 2.0 : 1.15);
      const dx = this.playerX - v.x;
      const dz = this.playerZ - v.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD * minD) {
        const d = Math.sqrt(d2) || 0.001;
        const overlap = minD - d;
        this.playerX += (dx / d) * overlap;
        this.playerZ += (dz / d) * overlap;
      }
    }
  }

  private resolveVehicleCollisions(v: VehicleEntity, radius: number): boolean {
    let hit = false;
    const spec = VEHICLE_SPECS[v.type];
    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);
    const hullOffsets = v.isHeli
      ? [0]
      : [-spec.length * 0.32, 0, spec.length * 0.32];
    const sampleRadius = v.isHeli ? radius : Math.max(radius * 0.78, spec.width * 0.5);

    for (const box of this.world.colliders) {
      const floorRef = groundHeightAt((box.minX + box.maxX) * 0.5, (box.minZ + box.maxZ) * 0.5);
      const minY = floorRef + (box.minY ?? 0);
      const maxY = floorRef + box.height;
      if (box.minY !== undefined && v.y + 1.8 < minY) continue;
      if (v.isHeli && v.y >= maxY - 0.55) continue;

      for (const offset of hullOffsets) {
        const sx = v.x + fwdX * offset;
        const sz = v.z + fwdZ * offset;
        const closestX = Math.max(box.minX, Math.min(sx, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(sz, box.maxZ));
        const dx = sx - closestX;
        const dz = sz - closestZ;
        const d2 = dx * dx + dz * dz;
        if (d2 < sampleRadius * sampleRadius) {
          const d = Math.sqrt(d2) || 0.001;
          const overlap = sampleRadius - d;
          v.x += (dx / d) * overlap;
          v.z += (dz / d) * overlap;
          hit = true;
        }
      }
    }
    return hit;
  }

  private isNpcPointBlocked(x: number, z: number, radius: number): boolean {
    if (groundHeightAt(x, z) < -0.55) return true;
    for (const box of this.world.colliders) {
      if (box.minY !== undefined && box.minY > 1.7) continue;
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      if (dx * dx + dz * dz < radius * radius) {
        return true;
      }
    }
    return false;
  }

  private steerNpcAroundObstacles(
    x: number,
    z: number,
    heading: number,
    probeDist = 2.2,
  ): number {
    const fwdX = x + Math.sin(heading) * probeDist;
    const fwdZ = z + Math.cos(heading) * probeDist;
    if (!this.isNpcPointBlocked(fwdX, fwdZ, 0.55)) return heading;

    const leftX = x + Math.sin(heading + 0.9) * probeDist;
    const leftZ = z + Math.cos(heading + 0.9) * probeDist;
    const rightX = x + Math.sin(heading - 0.9) * probeDist;
    const rightZ = z + Math.cos(heading - 0.9) * probeDist;
    const leftClear = !this.isNpcPointBlocked(leftX, leftZ, 0.55);
    const rightClear = !this.isNpcPointBlocked(rightX, rightZ, 0.55);
    if (leftClear && !rightClear) return heading + 0.95;
    if (rightClear && !leftClear) return heading - 0.95;
    return heading + 1.35;
  }

  private resolveNpcCollisions(
    x: number,
    z: number,
    radius: number,
    prevX: number,
    prevZ: number,
  ): { x: number; z: number } {
    let rx = THREE.MathUtils.clamp(x, WORLD_BOUNDS.minX + 2, WORLD_BOUNDS.maxX - 2);
    let rz = THREE.MathUtils.clamp(z, WORLD_BOUNDS.minZ + 2, WORLD_BOUNDS.maxZ - 2);

    if (groundHeightAt(rx, rz) < -0.55 && groundHeightAt(prevX, prevZ) >= -0.55) {
      rx = prevX;
      rz = prevZ;
    }

    for (const box of this.world.colliders) {
      if (box.minY !== undefined && box.minY > 1.7) continue;
      const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        const d = Math.sqrt(d2) || 0.001;
        const overlap = radius - d;
        rx += (dx / d) * overlap;
        rz += (dz / d) * overlap;
      }
    }
    return { x: rx, z: rz };
  }

  private loop = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    this.stepSimulation(dt);
    this.renderer.render(this.scene, this.camera);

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
    this.world.skyDome.position.set(this.camera.position.x, 0, this.camera.position.z);
    this.world.cloudGroup.rotation.y += dt * 0.0024;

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

    // Camera orbit input (supports tilting upward smoothly toward sky, helicopters, clouds & towers)
    this.camYaw -= this.input.camDeltaYaw;
    this.camPitch = THREE.MathUtils.clamp(
      this.camPitch + this.input.camDeltaPitch,
      -0.68,
      1.32,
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

    // Update Player OR Active Vehicle / Helicopter / Jet / Boat / Tank
    if (this.activeVehicle) {
      if (this.activeVehicle.isHeli) {
        this.updateHelicopterFlight(this.activeVehicle, dt);
      } else if (this.activeVehicle.isJet) {
        this.updateJetFlight(this.activeVehicle, dt);
      } else if (this.activeVehicle.isBoat) {
        this.updateBoatDriving(this.activeVehicle, dt);
      } else if (this.activeVehicle.isTank) {
        this.updateTankDriving(this.activeVehicle, dt);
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

    // Spin down parked/idle helicopters + smoothly animate hinged doors + bob idle boats
    for (const v of this.vehicles) {
      if (v.doorOpenTimer > 0) {
        v.doorOpenTimer = Math.max(0, v.doorOpenTimer - dt);
      }
      if (v.rig.leftDoorPivot) {
        const targetLeft =
          v.doorOpenTimer > 0 && v.exitDoorSide !== 'right' ? 0.95 : 0;
        v.rig.leftDoorPivot.rotation.y = THREE.MathUtils.damp(
          v.rig.leftDoorPivot.rotation.y,
          targetLeft,
          10,
          dt,
        );
      }
      if (v.rig.rightDoorPivot) {
        const targetRight =
          v.doorOpenTimer > 0 && v.exitDoorSide === 'right' ? -0.95 : 0;
        v.rig.rightDoorPivot.rotation.y = THREE.MathUtils.damp(
          v.rig.rightDoorPivot.rotation.y,
          targetRight,
          10,
          dt,
        );
      }

      if (v.isBoat && v !== this.activeVehicle) {
        v.y = SEA_SURFACE_Y + Math.sin(this.elapsed * 2.1 + v.x * 0.1) * 0.1;
        v.rig.group.position.set(v.x, v.y, v.z);
        v.rig.chassis.rotation.z = Math.sin(this.elapsed * 1.7 + v.z * 0.1) * 0.03;
      }

      if (v.isHeli && v !== this.activeVehicle) {
        if (v.rotorSpeed > 0.02) {
          v.rotorSpeed = Math.max(0, v.rotorSpeed - dt * 6);
          if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += v.rotorSpeed * dt;
          if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += v.rotorSpeed * 1.4 * dt;
        }
        const groundY = this.supportSurfaceHeightAt(v.x, v.z, v.y);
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

    // Update AI Traffic, Police Officers, Police Helicopter, Criminals, Military, Prison, Gangs, Ambient NPCs, Projectiles & Wildlife
    this.updateTrafficAndPeds(dt);
    this.updateCriminals(dt);
    this.updateMilitaryAndPrison(dt);
    this.updatePoliceOfficers(dt);
    this.updatePoliceChopper(dt);
    this.updateGangMembers(dt);
    this.updateBirdsAndAnimals(dt);
    this.updateProjectiles(dt);
    for (const amb of this.ambientActors) {
      animateCharacterRig(amb.rig, 0, true, this.elapsed + amb.bobPhase);
    }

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
      const isJouniehHq = spot.id === 'jounieh_police_desk';
      if (this.wantedLevel > 0) {
        this.raiseWanted(Math.max(2, this.wantedLevel));
        if (isJouniehHq) {
          this.spawnOfficerAt(-472, -162, false);
          this.spawnOfficerAt(-464, -162, false);
          this.triggerNotify(
            'أنت مطلوب داخل مخفر جونية — الدوريات في حالة استنفار!',
            'You are wanted inside Jounieh Police HQ — Officers alerted!',
            3.2,
          );
        } else {
          this.spawnOfficerAt(30, -83, false);
          this.triggerNotify(
            'أنت مطلوب داخل مركز الشرطة — الدوريات في حالة استنفار!',
            'You are wanted inside Police HQ — Officers alerted!',
            3.2,
          );
        }
      } else {
        gameAudio.playChime('checkpoint');
        this.triggerNotify(
          isJouniehHq
            ? 'مخفر شرطة جونية: مكتب الاستقبال والعمليات مفتوح للاستكشاف'
            : 'مركز شرطة بيروت: مكتب الاستقبال وغرف التحقيق مفتوحة للاستكشاف',
          isJouniehHq
            ? 'Jounieh Police HQ: Reception & briefing rooms open to explore'
            : 'Beirut Police HQ: Reception & briefing rooms open to explore',
          3.2,
        );
      }
    } else if (spot.kind === 'casino') {
      window.dispatchEvent(new CustomEvent('beirut-open-casino'));
    } else if (spot.kind === 'store') {
      window.dispatchEvent(new CustomEvent('beirut-open-store'));
    } else if (spot.kind === 'hospital') {
      if (this.health >= this.maxHealth && this.stamina >= 98) {
        this.triggerNotify(
          'صحتك ممتازة بالفعل! مركز الطوارئ جاهز دائماً',
          'Your health is already full at Beirut Medical Center!',
          2.6,
        );
      } else {
        const fee = this.cash >= 20 ? 20 : 0;
        this.cash -= fee;
        this.health = this.maxHealth;
        this.stamina = 100;
        gameAudio.playChime('cafe');
        this.saveProgress();
        this.triggerNotify(
          fee > 0
            ? 'تمت معالجتك بالكامل في مستشفى بيروت الطبي (-$20)'
            : 'علاج طوارئ مجاني في مستشفى بيروت الطبي (+100 صحة)',
          fee > 0
            ? 'Full ER medical recovery at Beirut Hospital (-$20)'
            : 'Free emergency care at Beirut Medical Center!',
          3.2,
        );
      }
    } else if (spot.kind === 'courthouse') {
      gameAudio.playChime('checkpoint');
      this.triggerNotify(
        'قصر العدل الجبلي: قاعة المحكمة والسجلات القضائية مفتوحة للاستكشاف',
        'Mountain Courthouse: Courtroom & judicial chambers open to explore',
        3.2,
      );
    } else if (spot.kind === 'intel') {
      if (this.wantedLevel > 0) {
        this.raiseWanted(Math.max(3, this.wantedLevel));
        this.spawnOfficerAt(spot.x + 5, spot.z + 4, true);
        this.triggerNotify(
          'تم رصد تسلّل داخل مركز الاستخبارات — إنذار أمني!',
          'Security breach detected inside Intelligence facility!',
          3.2,
        );
      } else {
        gameAudio.playChime('checkpoint');
        this.triggerNotify(
          'مركز العمليات الاستخباراتي: خرائط المراقبة وغرفة السيرفرات مفتوحة',
          'Intelligence Command: Tactical radar & server lobby accessible',
          3.2,
        );
      }
    } else if (spot.kind === 'dock') {
      const boat = this.findNearestVehicle(this.playerX, this.playerZ, 16);
      if (boat && boat.isBoat) {
        this.enterVehicle(boat);
        this.triggerNotify(
          'صعدت على متن المركبة البحرية — أبحر بحرية!',
          'Boarded vessel from the pier — set sail!',
          2.8,
        );
      } else {
        this.triggerNotify(
          'اقترب من القارب أو اليخت بجانب الرصيف واضغط ركوب',
          'Walk near a moored boat or yacht at the pier and board',
          2.8,
        );
      }
    } else if (spot.kind === 'mission_board') {
      if (spot.id === 'mission_corniche') this.startMission('corniche_sprint');
      else if (spot.id === 'mission_mountain') this.startMission('mountain_climb');
      else if (spot.id === 'mission_downtown') this.startMission('downtown_heist');
      else if (spot.id === 'mission_park') this.startMission('beirut_collectors');
      else if (spot.id === 'mission_gang_marina') this.startMission('gang_marina_clash');
      else if (spot.id === 'mission_supercar_tour') this.startMission('supercar_grand_tour');
      else if (spot.id === 'mission_jounieh') this.startMission('bridge_jounieh_run');
      else if (spot.id === 'mission_airport') this.startMission('airport_skyline_op');
      else if (spot.id === 'mission_beach_moto') this.startMission('beach_moto_rush');
      else if (spot.id === 'mission_prison') this.startMission('prison_perimeter_break');
      else if (spot.id === 'mission_military') this.startMission('military_jet_intel');
      else if (spot.id === 'mission_hospital') this.startMission('hospital_emergency_run');
      else if (spot.id === 'mission_courthouse') this.startMission('courthouse_evidence_op');
      else if (spot.id === 'mission_harbor') this.startMission('harbor_smuggler_chase');
      else if (spot.id === 'mission_intel') this.startMission('intel_hq_breach');
      else this.startMission('hamra_express');
    }
    this.pushHud();
  }

  public playCasinoGame(
    mode: 'roulette' | 'blackjack',
    bet: number,
  ): {
    ok: boolean;
    won: boolean;
    delta: number;
    summaryAr: string;
    summaryEn: string;
  } {
    const wager = Math.max(25, Math.round(bet));
    if (this.cash < wager) {
      this.triggerNotify('الرصيد غير كافٍ للرهان!', 'Insufficient cash for this wager!', 2.4);
      return {
        ok: false,
        won: false,
        delta: 0,
        summaryAr: 'رصيدك لا يكفي لهذا الرهان.',
        summaryEn: 'Not enough cash for this wager.',
      };
    }

    this.cash -= wager;
    if (mode === 'roulette') {
      const spin = Math.floor(Math.random() * 37);
      const isZero = spin === 0;
      const isRed = !isZero && spin % 2 === 1;
      if (isZero) {
        const prize = wager * 5;
        this.cash += prize;
        gameAudio.playChime('mission');
        this.saveProgress();
        this.pushHud();
        return {
          ok: true,
          won: true,
          delta: prize - wager,
          summaryAr: `الرقم الأخضر 0! جائزة كبرى +$${prize - wager}`,
          summaryEn: `Green 0 Jackpot! Won +$${prize - wager}`,
        };
      }
      if (isRed) {
        const prize = wager * 2;
        this.cash += prize;
        gameAudio.playChime('checkpoint');
        this.saveProgress();
        this.pushHud();
        return {
          ok: true,
          won: true,
          delta: wager,
          summaryAr: `توقف الروليت على ${spin} أحمر — ربحت +$${wager}!`,
          summaryEn: `Roulette hit ${spin} Red — Won +$${wager}!`,
        };
      }
      this.saveProgress();
      this.pushHud();
      return {
        ok: true,
        won: false,
        delta: -wager,
        summaryAr: `توقف الروليت على ${spin} أسود — خسرت $${wager}.`,
        summaryEn: `Roulette hit ${spin} Black — Lost $${wager}.`,
      };
    }

    // Blackjack 21 hand simulation
    const playerHand = 15 + Math.floor(Math.random() * 7); // 15..21
    const dealerHand = 16 + Math.floor(Math.random() * 7); // 16..22
    const playerWins =
      playerHand === 21 || dealerHand > 21 || playerHand > dealerHand;
    const isPush = playerHand === dealerHand && dealerHand <= 21;

    if (isPush) {
      this.cash += wager;
      this.saveProgress();
      this.pushHud();
      return {
        ok: true,
        won: false,
        delta: 0,
        summaryAr: `تعادل ${playerHand} مقابل ${dealerHand} — استرجعت $${wager}.`,
        summaryEn: `Push ${playerHand} vs ${dealerHand} — Wager returned.`,
      };
    }

    if (playerWins) {
      const mult = playerHand === 21 ? 2.5 : 2;
      const prize = Math.round(wager * mult);
      this.cash += prize;
      gameAudio.playChime(playerHand === 21 ? 'mission' : 'checkpoint');
      this.saveProgress();
      this.pushHud();
      return {
        ok: true,
        won: true,
        delta: prize - wager,
        summaryAr: `يدك ${playerHand} مقابل ${dealerHand} — ربحت +$${prize - wager}!`,
        summaryEn: `Your ${playerHand} beats ${dealerHand} — Won +$${prize - wager}!`,
      };
    }

    this.saveProgress();
    this.pushHud();
    return {
      ok: true,
      won: false,
      delta: -wager,
      summaryAr: `يدك ${playerHand} مقابل ${dealerHand} — خسرت $${wager}.`,
      summaryEn: `Your ${playerHand} vs Dealer ${dealerHand} — Lost $${wager}.`,
    };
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

    this.playerSpeed = THREE.MathUtils.damp(this.playerSpeed, targetSpeed, 12, dt);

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
      this.playerX += (worldDirX / dirLen) * this.playerSpeed * dt;
      this.playerZ += (worldDirZ / dirLen) * this.playerSpeed * dt;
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

    const rawFloor = this.supportSurfaceHeightAt(this.playerX, this.playerZ, this.playerY);
    const floorY = Math.max(SEA_SURFACE_Y - 0.35, rawFloor);
    if (this.playerY <= floorY) {
      this.playerY = floorY;
      this.playerVy = 0;
      this.isGrounded = true;
      this.parachuteActive = false;
    }

    if (this.isGrounded && this.playerSpeed > 1.2) {
      gameAudio.playFootstep(isSprinting);
    }

    this.weaponRecoil = Math.max(0, this.weaponRecoil - dt * 8);
    this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerHeading;
    animateCharacterRig(this.playerRig, this.playerSpeed, this.isGrounded, this.elapsed, {
      crouching: isCrouching,
      aiming: isAiming || this.fireCooldown > 0.02,
      reloading: this.reloadTimer > 0,
      equippedWeapon: this.equippedWeapon,
      recoilKick: this.weaponRecoil,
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
      this.weaponRecoil = wId === 'shotgun' ? 1.0 : wId === 'rifle' ? 0.55 : 0.4;
      this.camShake = Math.max(this.camShake, wId === 'shotgun' ? 0.18 : 0.07);
      const nearPoliceHq =
        Math.hypot(this.playerX - 34, this.playerZ - -82) < 22 ||
        Math.hypot(this.playerX - -468, this.playerZ - -172) < 24;
      if (nearPoliceHq) {
        this.raiseWanted(Math.max(2, this.wantedLevel));
      } else if (this.wantedLevel === 0) {
        this.raiseWanted(1);
      }

      // Scare pedestrians & animals on gunshot
      for (const ped of this.pedestrians) {
        if (Math.hypot(ped.x - this.playerX, ped.z - this.playerZ) < 28) {
          ped.scaredTimer = Math.max(ped.scaredTimer, 6.0);
        }
      }
      for (const a of this.animals) {
        if (Math.hypot(a.x - this.playerX, a.z - this.playerZ) < 24) {
          a.scaredTimer = Math.max(a.scaredTimer, 4.5);
        }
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
    const dirY = this.input.aim ? Math.max(-0.65, Math.min(0.65, -this.camPitch * 0.85)) : 0;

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
      let hitCriminal: CriminalEntity | null = null;
      let hitSoldier: MilitarySoldierEntity | null = null;
      let hitPrisonActor: PrisonActorEntity | null = null;
      let hitPed: PedestrianEntity | null = null;
      let hitAnimal: (typeof this.animals)[number] | null = null;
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
          hitCriminal = null;
          hitSoldier = null;
          hitPrisonActor = null;
          hitPed = null;
          hitAnimal = null;
          hitVehicle = null;
        }
      }

      // Test against Street Criminals / Thieves
      for (const crim of this.criminals) {
        if (crim.stolenVehicle) continue;
        const cx = crim.x - _aimOrigin.x;
        const cz = crim.z - _aimOrigin.z;
        const proj = cx * _aimDir.x + cz * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(cx - _aimDir.x * proj, cz - _aimDir.z * proj);
        if (perp < 0.72) {
          bestDist = proj;
          hitCriminal = crim;
          hitOfficer = null;
          hitGang = null;
          hitSoldier = null;
          hitPrisonActor = null;
          hitPed = null;
          hitAnimal = null;
          hitVehicle = null;
        }
      }

      // Test against Military Soldiers
      for (const ms of this.militarySoldiers) {
        const mx = ms.x - _aimOrigin.x;
        const mz = ms.z - _aimOrigin.z;
        const proj = mx * _aimDir.x + mz * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(mx - _aimDir.x * proj, mz - _aimDir.z * proj);
        if (perp < 0.72) {
          bestDist = proj;
          hitSoldier = ms;
          hitOfficer = null;
          hitGang = null;
          hitCriminal = null;
          hitPrisonActor = null;
          hitPed = null;
          hitAnimal = null;
          hitVehicle = null;
        }
      }

      // Test against Prison Guards & Prisoners
      for (const pa of this.prisonActors) {
        const px = pa.x - _aimOrigin.x;
        const pz = pa.z - _aimOrigin.z;
        const proj = px * _aimDir.x + pz * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(px - _aimDir.x * proj, pz - _aimDir.z * proj);
        if (perp < 0.72) {
          bestDist = proj;
          hitPrisonActor = pa;
          hitOfficer = null;
          hitGang = null;
          hitCriminal = null;
          hitSoldier = null;
          hitPed = null;
          hitAnimal = null;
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
          hitCriminal = null;
          hitSoldier = null;
          hitPrisonActor = null;
          hitPed = null;
          hitAnimal = null;
          hitVehicle = null;
        }
      }

      // Test against Pedestrians
      for (const ped of this.pedestrians) {
        const px = ped.x - _aimOrigin.x;
        const pz = ped.z - _aimOrigin.z;
        const proj = px * _aimDir.x + pz * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(px - _aimDir.x * proj, pz - _aimDir.z * proj);
        if (perp < 0.72) {
          bestDist = proj;
          hitPed = ped;
          hitOfficer = null;
          hitGang = null;
          hitCriminal = null;
          hitSoldier = null;
          hitPrisonActor = null;
          hitAnimal = null;
          hitVehicle = null;
        }
      }

      // Test against Street Animals
      for (const a of this.animals) {
        const ax = a.x - _aimOrigin.x;
        const az = a.z - _aimOrigin.z;
        const proj = ax * _aimDir.x + az * _aimDir.z;
        if (proj < 0 || proj > bestDist) continue;
        const perp = Math.hypot(ax - _aimDir.x * proj, az - _aimDir.z * proj);
        if (perp < 0.65) {
          bestDist = proj;
          hitAnimal = a;
          hitPed = null;
          hitOfficer = null;
          hitGang = null;
          hitCriminal = null;
          hitSoldier = null;
          hitPrisonActor = null;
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
          hitCriminal = null;
          hitSoldier = null;
          hitPrisonActor = null;
          hitPed = null;
          hitAnimal = null;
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
      } else if (hitCriminal) {
        hitCriminal.hp -= spec.damage;
        hitCriminal.state = 'flee_foot';
        this.spawnParticles(hitCriminal.x, _aimOrigin.y, hitCriminal.z, 0xef4444, 5, 3);
        if (hitCriminal.hp <= 0) {
          const wasActive = hitCriminal.crimeActive;
          this.resetCriminal(hitCriminal, wasActive);
          if (wasActive) {
            this.cash += 90;
            this.saveProgress();
            this.triggerNotify(
              'مواطن صالح! أوقفت لصاً قبل هروبه (+$90)',
              'Good citizen! Stopped an active thief (+$90)',
              2.8,
            );
          }
        }
      } else if (hitSoldier) {
        hitSoldier.hp -= spec.damage;
        this.militaryHostileTimer = Math.max(this.militaryHostileTimer, 50);
        this.raiseWanted(Math.min(5, Math.max(4, this.wantedLevel)));
        this.spawnParticles(hitSoldier.x, _aimOrigin.y, hitSoldier.z, 0xef4444, 5, 3);
        if (hitSoldier.hp <= 0) {
          this.scene.remove(hitSoldier.rig.group);
          this.militarySoldiers = this.militarySoldiers.filter((s) => s !== hitSoldier);
          this.cash += 75;
          this.saveProgress();
        }
      } else if (hitPrisonActor) {
        hitPrisonActor.hp -= spec.damage;
        if (hitPrisonActor.role === 'guard') {
          this.prisonHostileTimer = Math.max(this.prisonHostileTimer, 45);
          this.raiseWanted(Math.min(5, Math.max(3, this.wantedLevel + 1)));
        } else {
          this.raiseWanted(Math.max(1, this.wantedLevel));
        }
        this.spawnParticles(hitPrisonActor.x, _aimOrigin.y, hitPrisonActor.z, 0xef4444, 5, 3);
        if (hitPrisonActor.hp <= 0) {
          this.scene.remove(hitPrisonActor.rig.group);
          this.prisonActors = this.prisonActors.filter((p) => p !== hitPrisonActor);
          this.cash += 40;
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
      } else if (hitPed) {
        hitPed.hp -= spec.damage;
        hitPed.hitTimer = 0.55;
        hitPed.scaredTimer = 8.0;
        const pedY = groundHeightAt(hitPed.x, hitPed.z);
        this.spawnParticles(hitPed.x, pedY + 1.15, hitPed.z, 0xef4444, 5, 3.2);
        this.raiseWanted(Math.min(2, Math.max(1, this.wantedLevel)));
        if (hitPed.hp <= 0) {
          this.cash += 20;
          this.saveProgress();
          this.spawnParticles(hitPed.x, pedY + 0.6, hitPed.z, 0xfbbf24, 6, 3.8);
          const nextPath =
            PEDESTRIAN_PATHS[
              (PEDESTRIAN_PATHS.indexOf(hitPed.waypoints) + 3) %
                PEDESTRIAN_PATHS.length
            ];
          const wp = nextPath[0];
          hitPed.waypoints = nextPath;
          hitPed.wpIdx = 1 % nextPath.length;
          hitPed.x = wp.x;
          hitPed.z = wp.z;
          hitPed.hp = 45;
          hitPed.scaredTimer = 0;
          hitPed.hitTimer = 0;
        }
      } else if (hitAnimal) {
        hitAnimal.scaredTimer = 6.0;
        this.spawnParticles(
          hitAnimal.x,
          groundHeightAt(hitAnimal.x, hitAnimal.z) + 0.45,
          hitAnimal.z,
          0xfbbf24,
          4,
          2.6,
        );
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
        if (hitVehicle.isMilitary) {
          this.militaryHostileTimer = Math.max(this.militaryHostileTimer, 45);
          this.raiseWanted(Math.min(5, Math.max(3, this.wantedLevel)));
        }
        if (hitVehicle.gangId) {
          this.gangHostileTimers[hitVehicle.gangId] = 32;
        }
      }
    }
  }

  private updateBoatDriving(v: VehicleEntity, dt: number) {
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
    const maxSpd = spec.maxSpeed * (boosting ? 1.18 : 1);
    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);

    let forwardSpeed = v.vx * fwdX + v.vz * fwdZ;
    let lateralSpeed = v.vx * fwdZ - v.vz * fwdX;

    if (throttle > 0.05) {
      forwardSpeed += throttle * spec.accel * (boosting ? 1.25 : 1) * dt;
    } else if (throttle < -0.05) {
      forwardSpeed += throttle * (forwardSpeed > 1 ? spec.brake : spec.accel * 0.55) * dt;
    } else {
      forwardSpeed *= Math.exp(-1.1 * dt);
    }
    if (this.input.brakeHeld || this.input.jumpJustPressed) {
      forwardSpeed *= Math.exp(-3.6 * dt);
    }
    forwardSpeed = THREE.MathUtils.clamp(forwardSpeed, -11, maxSpd);

    const speedFactor = Math.max(0.25, Math.min(1, Math.abs(forwardSpeed) / 7));
    const dirSign = forwardSpeed >= -0.4 ? 1 : -1;
    v.heading += steerInput * spec.turnSpeed * speedFactor * dirSign * dt;

    if (Math.abs(forwardSpeed) > 2.5 && Math.abs(this.input.camDeltaYaw) < 0.001) {
      const desiredCamYaw = Math.atan2(-Math.sin(v.heading), -Math.cos(v.heading));
      let diff = desiredCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * (1 - Math.exp(-2.6 * dt));
    }

    const nFwdX = Math.sin(v.heading);
    const nFwdZ = Math.cos(v.heading);
    lateralSpeed *= Math.exp(-spec.grip * dt);
    v.vx = nFwdX * forwardSpeed + nFwdZ * lateralSpeed;
    v.vz = nFwdZ * forwardSpeed - nFwdX * lateralSpeed;
    v.speed = Math.hypot(v.vx, v.vz);

    const prevX = v.x;
    const prevZ = v.z;
    const nextX = THREE.MathUtils.clamp(v.x + v.vx * dt, WORLD_BOUNDS.minX + 4, WORLD_BOUNDS.maxX - 4);
    const nextZ = THREE.MathUtils.clamp(v.z + v.vz * dt, WORLD_BOUNDS.minZ + 4, WORLD_BOUNDS.maxZ - 4);

    // Keep boats in navigable bay water & prevent beaching onto solid ground or piers
    const nextGround = groundHeightAt(nextX, nextZ);
    if (nextGround <= SEA_SURFACE_Y + 0.15 && !isPointOnDock(nextX, nextZ)) {
      v.x = nextX;
      v.z = nextZ;
    } else {
      v.x = prevX;
      v.z = prevZ;
      v.vx *= -0.3;
      v.vz *= -0.3;
      v.speed *= 0.4;
    }

    this.resolveVehicleCollisions(v, spec.width * 0.52);

    const waveBob = Math.sin(this.elapsed * 2.4 + v.x * 0.08 + v.z * 0.08) * 0.12;
    v.y = SEA_SURFACE_Y + waveBob;
    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.y = v.heading;
    v.rig.chassis.rotation.x = THREE.MathUtils.damp(
      v.rig.chassis.rotation.x,
      -throttle * 0.065 + Math.sin(this.elapsed * 2.1) * 0.02,
      6,
      dt,
    );
    v.rig.chassis.rotation.z = THREE.MathUtils.damp(
      v.rig.chassis.rotation.z,
      -steerInput * Math.min(1, v.speed / 22) * 0.14,
      6,
      dt,
    );

    if (v.rig.wakeMesh) {
      const wakeRatio = Math.min(1, v.speed / 24);
      const wakeMat = v.rig.wakeMesh.material as THREE.MeshBasicMaterial;
      wakeMat.opacity = wakeRatio * 0.55;
      v.rig.wakeMesh.scale.set(0.8 + wakeRatio * 0.5, 1, 0.12 + wakeRatio * 1.15);
    }
    if (v.speed > 7 && Math.random() < dt * 14) {
      this.spawnParticles(v.x - nFwdX * 3.0, SEA_SURFACE_Y + 0.15, v.z - nFwdZ * 3.0, 0xe0f2fe, 1, 2.4);
    }
    gameAudio.updateEngine(true, 0.25 + 0.65 * (v.speed / spec.maxSpeed));
  }

  private updateJetFlight(v: VehicleEntity, dt: number) {
    const spec = VEHICLE_SPECS[v.type];
    const groundY = this.supportSurfaceHeightAt(v.x, v.z, v.y);
    const altitude = v.y - groundY;
    const airborne = altitude > 0.65;

    const upPressed = this.input.heliUpHeld;
    const downPressed = this.input.heliDownHeld;
    const throttle =
      (this.input.forward || this.input.gasHeld || upPressed ? 1 : 0) -
      (this.input.backward || this.input.reverseHeld || downPressed ? 0.85 : 0);
    const yawInput = THREE.MathUtils.clamp(
      (this.input.left ? 1 : 0) - (this.input.right ? 1 : 0) + this.input.heliYaw + this.input.steerAnalog,
      -1,
      1,
    );
    const boosting = this.input.sprint;

    if (throttle > 0.05 || boosting) {
      const thrust = spec.accel * (boosting ? 1.45 : 1.0);
      v.speed = Math.min(spec.maxSpeed * (boosting ? 1.16 : 1), v.speed + thrust * dt);
    } else if (throttle < -0.05) {
      v.speed = Math.max(airborne ? 22 : 0, v.speed - spec.brake * 1.1 * dt);
    } else {
      v.speed = airborne
        ? Math.max(24, v.speed * Math.exp(-0.18 * dt))
        : v.speed * Math.exp(-1.4 * dt);
    }

    const turnRate = spec.turnSpeed * (airborne ? 0.92 : 0.72 * Math.min(1, v.speed / 12));
    v.heading += yawInput * turnRate * dt;

    let targetVy = 0;
    if (upPressed) {
      targetVy = v.speed > 18 ? 22 : v.speed > 8 ? 10 : 0;
    } else if (downPressed) {
      targetVy = airborne ? -18 : 0;
    } else if (airborne) {
      // Gentle level cruise lift when flying fast
      targetVy = v.speed < 21 ? -7.5 : 0;
    }
    v.vy = THREE.MathUtils.damp(v.vy, targetVy, 4.2, dt);
    v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, groundY, 175);
    if (v.y <= groundY + 0.05 && v.vy < 0) {
      v.y = groundY;
      v.vy = 0;
    }

    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);
    v.vx = fwdX * v.speed;
    v.vz = fwdZ * v.speed;
    v.x = THREE.MathUtils.clamp(v.x + v.vx * dt, WORLD_BOUNDS.minX + 6, WORLD_BOUNDS.maxX - 6);
    v.z = THREE.MathUtils.clamp(v.z + v.vz * dt, WORLD_BOUNDS.minZ + 6, WORLD_BOUNDS.maxZ - 6);

    const newGround = this.supportSurfaceHeightAt(v.x, v.z, v.y);
    if (v.y < newGround) v.y = newGround;

    const hitBuilding = this.resolveVehicleCollisions(v, 3.2);
    if (hitBuilding && v.speed > 18) {
      this.onVehicleCrash(v, v.speed * 0.6);
    }

    if (Math.abs(this.input.camDeltaYaw) < 0.001) {
      const desiredCamYaw = Math.atan2(-fwdX, -fwdZ);
      let diff = desiredCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * (1 - Math.exp(-3.4 * dt));
    }

    const pitchAngle = airborne ? THREE.MathUtils.clamp(-v.vy * 0.025, -0.48, 0.48) : 0;
    const bankAngle = airborne ? -yawInput * 0.58 : 0;
    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.y = v.heading;
    v.rig.chassis.rotation.x = THREE.MathUtils.damp(v.rig.chassis.rotation.x, pitchAngle, 6, dt);
    v.rig.chassis.rotation.z = THREE.MathUtils.damp(v.rig.chassis.rotation.z, bankAngle, 6, dt);

    if (v.rig.afterburners) {
      const burnerScale = boosting ? 2.1 : v.speed > 25 ? 1.35 : v.speed > 4 ? 0.75 : 0.25;
      for (const flame of v.rig.afterburners) {
        flame.scale.set(1, burnerScale + Math.sin(this.elapsed * 32) * 0.12, 1);
      }
    }

    // Air-to-ground missile rockets!
    v.fireCooldown = Math.max(0, (v.fireCooldown ?? 0) - dt);
    if (this.input.fireHeld && v.fireCooldown <= 0) {
      v.fireCooldown = 0.42;
      const rightX = Math.cos(v.heading);
      const rightZ = -Math.sin(v.heading);
      const diveSlope = -Math.sin(pitchAngle) * 0.85 - (airborne ? 0.12 : 0);
      for (const sx of [-3.4, 3.4]) {
        const launchX = v.x + fwdX * 3.8 + rightX * sx;
        const launchY = v.y + 1.25;
        const launchZ = v.z + fwdZ * 3.8 + rightZ * sx;
        const rocketSpeed = Math.max(92, v.speed + 48);
        this.spawnProjectile(
          'rocket',
          launchX,
          launchY,
          launchZ,
          fwdX * rocketSpeed,
          diveSlope * rocketSpeed,
          fwdZ * rocketSpeed,
          true,
          v,
        );
      }
      gameAudio.playExplosion(0.45);
      this.camShake = Math.max(this.camShake, 0.14);
      if (this.wantedLevel < 3) this.raiseWanted(3);
    }

    gameAudio.updateEngine(true, 0.4 + 0.6 * (v.speed / spec.maxSpeed));
  }

  private updateTankDriving(v: VehicleEntity, dt: number) {
    this.updatePlayerDriving(v, dt);

    // Rotate 360-deg turret smoothly toward camera look direction
    const aimWorldYaw = this.camYaw + Math.PI;
    let relYaw = aimWorldYaw - v.heading;
    while (relYaw > Math.PI) relYaw -= Math.PI * 2;
    while (relYaw < -Math.PI) relYaw += Math.PI * 2;
    if (v.rig.turretPivot) {
      let cur = v.rig.turretPivot.rotation.y;
      let diff = relYaw - cur;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v.rig.turretPivot.rotation.y = cur + diff * (1 - Math.exp(-7.5 * dt));
    }
    const aimPitch = THREE.MathUtils.clamp(-this.camPitch * 0.65, -0.38, 0.2);
    if (v.rig.barrelPivot) {
      v.rig.barrelPivot.rotation.x = THREE.MathUtils.damp(
        v.rig.barrelPivot.rotation.x,
        aimPitch,
        8,
        dt,
      );
    }

    // Fire 120mm Heavy Explosive Cannon Shell
    v.fireCooldown = Math.max(0, (v.fireCooldown ?? 0) - dt);
    if (this.input.fireHeld && v.fireCooldown <= 0) {
      v.fireCooldown = 1.05;
      const turretWorldYaw = v.heading + (v.rig.turretPivot?.rotation.y ?? 0);
      const dirX = Math.sin(turretWorldYaw);
      const dirZ = Math.cos(turretWorldYaw);
      const elev = -(v.rig.barrelPivot?.rotation.x ?? 0);
      const muzzleX = v.x + dirX * 5.2;
      const muzzleY = v.y + 2.0 + Math.sin(elev) * 3.8;
      const muzzleZ = v.z + dirZ * 5.2;
      const shellSpeed = 76;
      this.spawnProjectile(
        'shell',
        muzzleX,
        muzzleY,
        muzzleZ,
        dirX * shellSpeed,
        Math.sin(elev) * shellSpeed + 1.5,
        dirZ * shellSpeed,
        true,
        v,
      );
      this.spawnParticles(muzzleX, muzzleY, muzzleZ, 0xfbbf24, 10, 6.5);
      gameAudio.playExplosion(0.85);
      this.camShake = Math.max(this.camShake, 0.34);
      if (this.wantedLevel < 3) this.raiseWanted(3);
    }
  }

  private spawnProjectile(
    kind: 'rocket' | 'shell',
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    fromPlayer: boolean,
    owner: VehicleEntity | null,
  ) {
    const geo =
      kind === 'rocket'
        ? new THREE.CylinderGeometry(0.12, 0.12, 1.35, 8)
        : new THREE.SphereGeometry(0.24, 8, 8);
    if (kind === 'rocket') geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: kind === 'rocket' ? 0xf97316 : 0xfef08a,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(x + vx, y + vy, z + vz);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh,
      kind,
      x,
      y,
      z,
      vx,
      vy,
      vz,
      life: kind === 'rocket' ? 3.2 : 2.6,
      fromPlayer,
      owner,
    });
  }

  private explodeAt(
    x: number,
    y: number,
    z: number,
    radius: number,
    damage: number,
    fromPlayer: boolean,
  ) {
    this.spawnParticles(x, y + 0.5, z, 0xf97316, 16, 11.5);
    this.spawnParticles(x, y + 0.8, z, 0xfef08a, 10, 8.5);
    this.spawnParticles(x, y + 1.1, z, 0x334155, 8, 6.5);
    gameAudio.playExplosion(1.0);
    const distCam = Math.hypot(x - this.playerX, z - this.playerZ);
    if (distCam < 90) {
      this.camShake = Math.max(this.camShake, (1 - distCam / 90) * 0.55);
    }

    // Damage nearby vehicles
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const veh = this.vehicles[i];
      const d = Math.hypot(veh.x - x, veh.z - z);
      if (d <= radius && Math.abs(veh.y - y) < 12) {
        if (veh === this.activeVehicle && fromPlayer) continue;
        const falloff = 1 - d / (radius + 2);
        veh.hp = Math.max(0, veh.hp - Math.round(damage * falloff));
        if (veh.hp <= 0 && veh !== this.activeVehicle && veh.isAi) {
          this.scene.remove(veh.rig.group);
          this.vehicles.splice(i, 1);
          if (veh === this.policeChopper) this.policeChopper = null;
          if (fromPlayer) {
            this.cash += veh.isTank ? 280 : 120;
            this.saveProgress();
          }
        }
      }
    }

    // Damage player if hit by hostile tank shell
    if (!fromPlayer) {
      const dp = Math.hypot(this.playerX - x, this.playerZ - z);
      if (dp <= radius && Math.abs(this.playerY - y) < 8) {
        const dmg = Math.round(damage * 0.28 * (1 - dp / (radius + 2)));
        this.applyPlayerDamage(Math.max(4, dmg));
      }
    }

    // Damage hostiles & NPCs
    for (let i = this.policeOfficers.length - 1; i >= 0; i--) {
      const off = this.policeOfficers[i];
      if (Math.hypot(off.x - x, off.z - z) <= radius) {
        off.hp -= damage;
        if (off.hp <= 0) {
          this.scene.remove(off.rig.group);
          this.policeOfficers.splice(i, 1);
          if (fromPlayer) this.cash += 50;
        }
      }
    }
    for (let i = this.gangMembers.length - 1; i >= 0; i--) {
      const gm = this.gangMembers[i];
      if (Math.hypot(gm.x - x, gm.z - z) <= radius) {
        gm.hp -= damage;
        if (gm.hp <= 0) {
          this.scene.remove(gm.rig.group);
          this.gangMembers.splice(i, 1);
          if (fromPlayer) this.cash += 60;
        }
      }
    }
    for (let i = this.militarySoldiers.length - 1; i >= 0; i--) {
      const ms = this.militarySoldiers[i];
      if (Math.hypot(ms.x - x, ms.z - z) <= radius) {
        ms.hp -= damage;
        if (ms.hp <= 0) {
          this.scene.remove(ms.rig.group);
          this.militarySoldiers.splice(i, 1);
          if (fromPlayer) this.cash += 85;
        }
      }
    }
    for (const crim of this.criminals) {
      if (crim.crimeActive && Math.hypot(crim.x - x, crim.z - z) <= radius) {
        this.resetCriminal(crim, true);
        if (fromPlayer) this.cash += 90;
      }
    }
    if (fromPlayer) this.saveProgress();
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.kind === 'shell') {
        p.vy -= 9.5 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);

      if (Math.random() < dt * 28) {
        this.spawnParticles(p.x, p.y, p.z, 0xe2e8f0, 1, 1.4);
      }

      let hit = p.life <= 0 || p.y <= Math.max(SEA_SURFACE_Y, groundHeightAt(p.x, p.z)) + 0.15;

      if (!hit) {
        for (const box of this.world.colliders) {
          const floorRef = groundHeightAt((box.minX + box.maxX) * 0.5, (box.minZ + box.maxZ) * 0.5);
          if (
            p.x >= box.minX &&
            p.x <= box.maxX &&
            p.z >= box.minZ &&
            p.z <= box.maxZ &&
            p.y >= floorRef + (box.minY ?? 0) &&
            p.y <= floorRef + box.height
          ) {
            hit = true;
            break;
          }
        }
      }
      if (!hit) {
        for (const v of this.vehicles) {
          if (v === p.owner) continue;
          if (Math.hypot(v.x - p.x, v.z - p.z) < (v.isTank ? 3.0 : 2.2) && Math.abs(v.y + 1.2 - p.y) < 2.6) {
            hit = true;
            break;
          }
        }
      }
      if (!hit && !p.fromPlayer) {
        if (Math.hypot(this.playerX - p.x, this.playerZ - p.z) < 2.6 && Math.abs(this.playerY + 1.0 - p.y) < 2.6) {
          hit = true;
        }
      }

      if (hit) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
        this.explodeAt(
          p.x,
          p.y,
          p.z,
          p.kind === 'shell' ? 11.5 : 10.0,
          p.kind === 'shell' ? 185 : 155,
          p.fromPlayer,
        );
      }
    }
  }

  private updateHelicopterFlight(v: VehicleEntity, dt: number) {
    const spec = VEHICLE_SPECS[v.type];
    const groundY = this.supportSurfaceHeightAt(v.x, v.z, v.y);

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

    // Ensure ground floor or solid rooftop pushes helicopter cleanly
    const newGroundY = this.supportSurfaceHeightAt(v.x, v.z, v.y);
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

    const hitBuilding = this.resolveVehicleCollisions(
      v,
      v.isMotorcycle ? 0.52 : spec.width * 0.62,
    );
    if (hitBuilding && v.speed > 7) {
      this.onVehicleCrash(v, v.speed);
    }

    for (const other of this.vehicles) {
      if (other === v) continue;
      const dx = v.x - other.x;
      const dz = v.z - other.z;
      const minD = other.isHeli
        ? 3.2
        : v.isMotorcycle || other.isMotorcycle
          ? 1.95
          : 2.75;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD * minD && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const nz = dz / d;
        const overlap = minD - d;
        v.x += nx * overlap * 0.55;
        v.z += nz * overlap * 0.55;
        other.x -= nx * overlap * 0.45;
        other.z -= nz * overlap * 0.45;

        // Impulse transfer along collision normal for realistic momentum deflection
        const rvx = v.vx - other.vx;
        const rvz = v.vz - other.vz;
        const relNormal = rvx * nx + rvz * nz;
        if (relNormal < 0) {
          const impulse = -relNormal * 0.72;
          v.vx += nx * impulse * 0.45;
          v.vz += nz * impulse * 0.45;
          other.vx -= nx * impulse * 0.75;
          other.vz -= nz * impulse * 0.75;
          other.speed = Math.hypot(other.vx, other.vz);
        }

        if (v.speed > 8) {
          this.onVehicleCrash(v, v.speed * 0.65);
          if (other.isPolice) {
            this.raiseWanted(Math.max(2, this.wantedLevel));
          } else if (v.speed > 17) {
            this.raiseWanted(1);
          }
        }
      }
    }

    // Intercept active criminals if player rams them with a vehicle
    if (v.speed > 7) {
      for (const crim of this.criminals) {
        if (!crim.crimeActive) continue;
        if (Math.hypot(v.x - crim.x, v.z - crim.z) < 2.3) {
          this.resetCriminal(crim, true);
          this.cash += 90;
          this.saveProgress();
          this.triggerNotify(
            'مواطن صالح! أوقفت لصاً (+$90)',
            'Good citizen! Stopped an active thief (+$90)',
            2.8,
          );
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
      slopePitch - throttle * (v.isMotorcycle ? 0.045 : 0.03),
      10,
      dt,
    );
    const targetLean = v.isMotorcycle
      ? -steerInput * Math.min(1, Math.abs(v.speed) / 14) * 0.44
      : -steerInput * Math.min(1, v.speed / 22) * 0.07;
    v.rig.chassis.rotation.z = THREE.MathUtils.damp(
      v.rig.chassis.rotation.z,
      targetLean,
      11,
      dt,
    );

    if (v.isMotorcycle) {
      this.playerRig.group.visible = true;
      this.playerRig.group.position.set(v.x, v.y, v.z);
      this.playerRig.group.rotation.y = v.heading;
      this.playerRig.hips.rotation.z = v.rig.chassis.rotation.z * 0.9;
      animateCharacterRig(this.playerRig, Math.abs(v.speed), true, this.elapsed, {
        riderMode: true,
        riderSteer: steerInput,
      });
    }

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
    v.hp = Math.max(8, v.hp - Math.round(intensity * (v.isTank ? 4 : 18)));
    this.camShake = Math.max(this.camShake, intensity * 0.75);
    if (intensity > 0.45) {
      this.hitstopTimer = 0.04;
    }
    this.applyPlayerDamage(Math.round(intensity * (v.isTank ? 2 : 9)), 5);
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
    let chosen: { x: number; z: number } | null = null;
    for (const node of POLICE_SPAWN_NODES) {
      const d = Math.hypot(node.x - this.playerX, node.z - this.playerZ);
      if (d >= 52 && d <= 130) {
        chosen = node;
        break;
      }
    }
    if (!chosen) chosen = POLICE_SPAWN_NODES[0];

    const activePoliceTanks = this.vehicles.filter(
      (v) => v.isPolice && v.isAi && v.isTank,
    ).length;
    const spawnTank = this.wantedLevel >= 5 && activePoliceTanks < 2;
    const isSwat = !spawnTank && this.wantedLevel >= 4;
    const type: VehicleType = spawnTank
      ? 'tank'
      : isSwat
        ? 'tactical_swat'
        : 'police_cruiser';
    const heading = Math.atan2(this.playerX - chosen.x, this.playerZ - chosen.z);

    this.addVehicle(`pursuit_${Date.now()}_${Math.floor(Math.random() * 999)}`, type, chosen.x, chosen.z, heading, true, {
      aiSpeed: spawnTank ? 13.5 : isSwat ? 24 : 21 + this.wantedLevel * 2,
      isPolice: true,
      isSwat,
    });
    if (spawnTank && activePoliceTanks === 0) {
      this.triggerNotify(
        'حالة طوارئ 5 نجوم: الدبابات الثقيلة تلاحقك الآن!',
        '5-Star Threat: Hostile Battle Tanks deployed!',
        3.4,
      );
    }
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

    // Ensure target number of active police vehicles matches 1-5 Star level (plus 2 Tanks at 5 stars)
    const desiredPoliceUnits = this.wantedLevel >= 5 ? 6 : this.wantedLevel;
    const currentPolice = this.vehicles.filter(
      (v) => v.isPolice && v.isAi && v !== this.activeVehicle,
    ).length;

    this.policeSpawnTimer -= dt;
    if (currentPolice < desiredPoliceUnits && this.policeSpawnTimer <= 0) {
      this.spawnPoliceReinforcement();
      this.policeSpawnTimer = 3.6;
    }

    // Spawn Airborne Police Pursuit Helicopter at 3+ Stars
    if (this.wantedLevel >= 3 && !this.policeChopper) {
      const spawnAngle = Math.random() * Math.PI * 2;
      const sx = THREE.MathUtils.clamp(
        this.playerX + Math.cos(spawnAngle) * 78,
        WORLD_BOUNDS.minX + 10,
        WORLD_BOUNDS.maxX - 10,
      );
      const sz = THREE.MathUtils.clamp(
        this.playerZ + Math.sin(spawnAngle) * 78,
        WORLD_BOUNDS.minZ + 10,
        WORLD_BOUNDS.maxZ - 10,
      );
      const rig = createVehicleModel('helicopter', this.textures, 0x0f172a);
      if (rig.searchLightCone) rig.searchLightCone.visible = true;
      const sy = groundHeightAt(sx, sz) + 30;
      rig.group.position.set(sx, sy, sz);
      this.scene.add(rig.group);
      this.policeChopper = {
        id: 'police_chopper',
        type: 'helicopter',
        rig,
        x: sx,
        y: sy,
        z: sz,
        heading: Math.atan2(this.playerX - sx, this.playerZ - sz),
        vx: 0,
        vy: 0,
        vz: 0,
        speed: 0,
        steerAngle: 0,
        wheelSpin: 0,
        rotorSpeed: 26,
        isHeli: true,
        hp: 260,
        maxHp: 260,
        isAi: true,
        aiWpIdx: 0,
        aiSpeed: 28,
        isPolice: true,
        doorOpenTimer: 0,
      };
      this.policeChopperFireCd = 1.4;
      this.triggerNotify(
        'مروحية الشرطة الجوية تلاحقك الآن!',
        'Police Air Support Chopper incoming!',
        3.2,
      );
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
    if (this.policeChopper) {
      const dChopper = Math.hypot(
        this.policeChopper.x - this.playerX,
        this.policeChopper.z - this.playerZ,
      );
      if (dChopper < minPoliceD) minPoliceD = dChopper;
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

  private updatePoliceChopper(dt: number) {
    const ch = this.policeChopper;
    if (!ch) return;
    if (this.wantedLevel < 2) {
      this.scene.remove(ch.rig.group);
      this.policeChopper = null;
      return;
    }

    const orbitAngle = this.elapsed * 0.42;
    const goalX = this.playerX + Math.cos(orbitAngle) * 19;
    const goalZ = this.playerZ + Math.sin(orbitAngle) * 19;
    const goalY = Math.max(this.playerY + 25, groundHeightAt(goalX, goalZ) + 27);

    const dx = goalX - ch.x;
    const dz = goalZ - ch.z;
    const dist = Math.hypot(dx, dz) || 1;
    const moveSpd = Math.min(34, dist * 1.4);

    ch.vx = THREE.MathUtils.damp(ch.vx, (dx / dist) * moveSpd, 2.5, dt);
    ch.vz = THREE.MathUtils.damp(ch.vz, (dz / dist) * moveSpd, 2.5, dt);
    ch.x += ch.vx * dt;
    ch.z += ch.vz * dt;
    ch.y = THREE.MathUtils.damp(ch.y, goalY, 2.2, dt);

    const lookH = Math.atan2(this.playerX - ch.x, this.playerZ - ch.z);
    let diff = lookH - ch.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ch.heading += diff * (1 - Math.exp(-3.5 * dt));

    if (ch.rig.mainRotor) ch.rig.mainRotor.rotation.y += 28 * dt;
    if (ch.rig.tailRotor) ch.rig.tailRotor.rotation.x += 38 * dt;
    if (ch.rig.sirenRed && ch.rig.sirenBlue) {
      const flash = Math.sin(this.elapsed * 16) > 0;
      ch.rig.sirenRed.emissiveIntensity = flash ? 3.0 : 0.2;
      ch.rig.sirenBlue.emissiveIntensity = flash ? 0.2 : 3.0;
    }
    ch.rig.group.position.set(ch.x, ch.y, ch.z);
    ch.rig.group.rotation.y = ch.heading;
    ch.rig.chassis.rotation.x = 0.14;

    if (this.wantedLevel >= 4) {
      this.policeChopperFireCd -= dt;
      const distPlayer = Math.hypot(this.playerX - ch.x, this.playerZ - ch.z);
      if (distPlayer < 55 && this.policeChopperFireCd <= 0) {
        this.policeChopperFireCd = 0.95;
        const start = new THREE.Vector3(ch.x, ch.y + 0.6, ch.z);
        const target = new THREE.Vector3(
          this.playerX + (Math.random() - 0.5) * 2.2,
          this.playerY + 1.0,
          this.playerZ + (Math.random() - 0.5) * 2.2,
        );
        this.spawnTracer(start, target, 0xf87171);
        gameAudio.playGunshot('rifle');
        if (Math.random() < (this.activeVehicle ? 0.25 : 0.35)) {
          this.applyPlayerDamage(4);
          this.camShake = Math.max(this.camShake, 0.08);
        }
      }
    }
  }

  private updateBirdsAndAnimals(dt: number) {
    for (const b of this.birds) {
      b.angle += b.speed * dt;
      const nx = b.cx + Math.cos(b.angle) * b.radius;
      const nz = b.cz + Math.sin(b.angle) * b.radius;
      const dx = nx - b.rig.group.position.x;
      const dz = nz - b.rig.group.position.z;
      const bob = Math.sin(this.elapsed * 2.2 + b.phase) * 1.1;
      b.rig.group.position.set(nx, b.alt + bob, nz);
      if (dx * dx + dz * dz > 0.0001) {
        b.rig.group.rotation.y = Math.atan2(dx, dz);
        b.rig.group.rotation.z = -0.18;
      }
      const flap = Math.sin(this.elapsed * 10.5 + b.phase) * 0.65;
      b.rig.leftWingPivot.rotation.z = flap;
      b.rig.rightWingPivot.rotation.z = -flap;
    }

    for (const a of this.animals) {
      const distPlayer = Math.hypot(this.playerX - a.x, this.playerZ - a.z);
      if (
        (this.activeVehicle && this.activeVehicle.speed > 7 && distPlayer < 9) ||
        (this.muzzleFlashTimer > 0 && distPlayer < 22) ||
        (this.input.hornJustPressed && distPlayer < 16)
      ) {
        a.scaredTimer = 2.8;
      }

      let spd = a.species === 'dog' ? 2.1 : 1.5;
      if (a.scaredTimer > 0) {
        a.scaredTimer -= dt;
        spd = a.species === 'dog' ? 5.6 : 4.9;
        const targetH = Math.atan2(a.x - this.playerX, a.z - this.playerZ);
        let diff = targetH - a.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        a.heading += diff * (1 - Math.exp(-8 * dt));
      } else {
        a.pauseTimer -= dt;
        if (a.pauseTimer <= 0) {
          a.pauseTimer = 2.5 + Math.random() * 2.8;
          const distHome = Math.hypot(a.homeX - a.x, a.homeZ - a.z);
          if (distHome > 12) {
            a.heading = Math.atan2(a.homeX - a.x, a.homeZ - a.z);
          } else {
            a.heading += (Math.random() - 0.5) * 2.2;
          }
        }
      }

      const prevAx = a.x;
      const prevAz = a.z;
      const steeredAH = this.steerNpcAroundObstacles(a.x, a.z, a.heading, 1.8);
      const nextA = this.resolveNpcCollisions(
        a.x + Math.sin(steeredAH) * spd * dt,
        a.z + Math.cos(steeredAH) * spd * dt,
        0.42,
        prevAx,
        prevAz,
      );
      a.x = nextA.x;
      a.z = nextA.z;
      const ay = groundHeightAt(a.x, a.z);
      a.rig.group.position.set(a.x, ay, a.z);
      a.rig.group.rotation.y = a.heading;

      a.walkPhase += spd * dt * 3.8;
      const swing = Math.sin(a.walkPhase) * 0.55;
      a.rig.legs[0].rotation.x = swing;
      a.rig.legs[3].rotation.x = swing;
      a.rig.legs[1].rotation.x = -swing;
      a.rig.legs[2].rotation.x = -swing;
      a.rig.tailPivot.rotation.z = Math.sin(this.elapsed * (a.species === 'dog' ? 9 : 4)) * 0.35;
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

      const desiredH = this.steerNpcAroundObstacles(
        off.x,
        off.z,
        Math.atan2(dx, dz),
        2.3,
      );
      let diff = desiredH - off.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      off.heading += diff * (1 - Math.exp(-10 * dt));

      const spd = dist > 11 ? 5.1 : 0;
      if (spd > 0) {
        const nextOff = this.resolveNpcCollisions(
          off.x + Math.sin(off.heading) * spd * dt,
          off.z + Math.cos(off.heading) * spd * dt,
          0.52,
          off.x,
          off.z,
        );
        off.x = nextOff.x;
        off.z = nextOff.z;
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
          this.applyPlayerDamage(this.activeVehicle ? 4 : 8);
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
        const desiredH = this.steerNpcAroundObstacles(
          gm.x,
          gm.z,
          Math.atan2(dx, dz),
          2.3,
        );
        let diff = desiredH - gm.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        gm.heading += diff * (1 - Math.exp(-10 * dt));

        const homeDist = Math.hypot(gm.x - gm.homeX, gm.z - gm.homeZ);
        if (dist > 11 && homeDist < 42) {
          spd = 4.6;
          const nextGm = this.resolveNpcCollisions(
            gm.x + Math.sin(gm.heading) * spd * dt,
            gm.z + Math.cos(gm.heading) * spd * dt,
            0.52,
            gm.x,
            gm.z,
          );
          gm.x = nextGm.x;
          gm.z = nextGm.z;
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
            this.applyPlayerDamage(this.activeVehicle ? 3 : 6);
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
          const nextGm = this.resolveNpcCollisions(
            gm.x + (pdx / pd) * spd * dt,
            gm.z + (pdz / pd) * spd * dt,
            0.52,
            gm.x,
            gm.z,
          );
          gm.x = nextGm.x;
          gm.z = nextGm.z;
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

  private resetCriminal(crim: CriminalEntity, spawnBurst: boolean) {
    if (spawnBurst) {
      this.spawnParticles(crim.x, groundHeightAt(crim.x, crim.z) + 1.0, crim.z, 0x38bdf8, 6, 3.5);
    }
    if (crim.stolenVehicle) {
      crim.stolenVehicle.isAi = false;
      crim.stolenVehicle.speed = 0;
      crim.stolenVehicle.vx = 0;
      crim.stolenVehicle.vz = 0;
      crim.stolenVehicle.hijackedBy = null;
      crim.stolenVehicle = null;
    }
    crim.crimeActive = false;
    crim.state = 'prowl';
    crim.hp = 65;
    crim.cooldownTimer = 18 + Math.random() * 14;
    crim.x = crim.homeX;
    crim.z = crim.homeZ;
    crim.rig.group.visible = true;
    crim.rig.group.position.set(crim.x, groundHeightAt(crim.x, crim.z), crim.z);
  }

  private updateCriminals(dt: number) {
    for (let i = 0; i < this.criminals.length; i++) {
      const crim = this.criminals[i];
      if (crim.state === 'prowl') {
        crim.cooldownTimer -= dt;
        crim.patrolAngle += dt * 0.5;
        const tx = crim.homeX + Math.cos(crim.patrolAngle) * 7.5;
        const tz = crim.homeZ + Math.sin(crim.patrolAngle) * 7.5;
        const dx = tx - crim.x;
        const dz = tz - crim.z;
        const d = Math.hypot(dx, dz) || 1;
        const spd = 1.9;
        const nextP = this.resolveNpcCollisions(
          crim.x + (dx / d) * spd * dt,
          crim.z + (dz / d) * spd * dt,
          0.48,
          crim.x,
          crim.z,
        );
        crim.x = nextP.x;
        crim.z = nextP.z;
        crim.heading = Math.atan2(dx, dz);
        const cy = groundHeightAt(crim.x, crim.z);
        crim.rig.group.visible = true;
        crim.rig.group.position.set(crim.x, cy, crim.z);
        crim.rig.group.rotation.y = crim.heading;
        animateCharacterRig(crim.rig, spd, true, this.elapsed + i * 0.6);

        if (crim.cooldownTimer <= 0) {
          // Attempt car theft first if an unoccupied parked non-heli car is close
          let targetCar: VehicleEntity | null = null;
          for (const v of this.vehicles) {
            if (
              v === this.activeVehicle ||
              v.isHeli ||
              v.isRival ||
              v.isPolice ||
              v.isMilitary ||
              v.isAi ||
              v.hijackedBy ||
              v.speed > 1.2
            ) {
              continue;
            }
            if (Math.hypot(v.x - crim.x, v.z - crim.z) < 22) {
              targetCar = v;
              break;
            }
          }

          if (targetCar) {
            crim.state = 'flee_car';
            crim.crimeActive = true;
            crim.crimeTimer = 26;
            crim.stolenVehicle = targetCar;
            targetCar.hijackedBy = crim;
            targetCar.isAi = true;
            targetCar.aiSpeed = 23;
            targetCar.aiWaypoints = TRAFFIC_LOOPS[i % 5];
            targetCar.aiWpIdx = 0;
            crim.rig.group.visible = false;
            this.spawnParticles(targetCar.x, targetCar.y + 1.1, targetCar.z, 0xf97316, 6, 3.2);
            if (Math.hypot(this.playerX - crim.x, this.playerZ - crim.z) < 55) {
              this.triggerNotify(
                'تنبيه: لص سرق مركبة ويهرب من الشرطة!',
                'Crime Alert: Thief hijacked a vehicle nearby!',
                2.8,
              );
            }
          } else {
            // Snatch bag/cash from a nearby pedestrian
            let victim: PedestrianEntity | null = null;
            for (const ped of this.pedestrians) {
              if (Math.hypot(ped.x - crim.x, ped.z - crim.z) < 15) {
                victim = ped;
                break;
              }
            }
            if (victim) {
              victim.scaredTimer = 7.5;
              this.spawnParticles(
                victim.x,
                groundHeightAt(victim.x, victim.z) + 1.2,
                victim.z,
                0xfbbf24,
                5,
                2.8,
              );
              crim.state = 'flee_foot';
              crim.crimeActive = true;
              crim.crimeTimer = 22;
              if (Math.hypot(this.playerX - crim.x, this.playerZ - crim.z) < 48) {
                this.triggerNotify(
                  'تنبيه: عملية سرقة مارة بالقرب منك!',
                  'Crime Alert: Street mugging reported nearby!',
                  2.6,
                );
              }
            } else {
              crim.cooldownTimer = 6;
            }
          }
        }
      } else if (crim.state === 'flee_foot') {
        crim.crimeTimer -= dt;
        const fleeAngle = this.steerNpcAroundObstacles(
          crim.x,
          crim.z,
          Math.atan2(crim.x - crim.homeX, crim.z - crim.homeZ) + Math.sin(this.elapsed * 0.4 + i) * 0.45,
          2.2,
        );
        let diff = fleeAngle - crim.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        crim.heading += diff * (1 - Math.exp(-9 * dt));
        const spd = 6.8;
        const nextF = this.resolveNpcCollisions(
          crim.x + Math.sin(crim.heading) * spd * dt,
          crim.z + Math.cos(crim.heading) * spd * dt,
          0.48,
          crim.x,
          crim.z,
        );
        crim.x = nextF.x;
        crim.z = nextF.z;
        const cy = groundHeightAt(crim.x, crim.z);
        crim.rig.group.visible = true;
        crim.rig.group.position.set(crim.x, cy, crim.z);
        crim.rig.group.rotation.y = crim.heading;
        animateCharacterRig(crim.rig, spd, true, this.elapsed + i, { panicking: true });

        if (crim.crimeTimer <= 0) {
          this.resetCriminal(crim, false);
        }
      } else if (crim.state === 'flee_car') {
        crim.crimeTimer -= dt;
        if (!crim.stolenVehicle || crim.stolenVehicle === this.activeVehicle) {
          this.resetCriminal(crim, false);
          continue;
        }
        crim.x = crim.stolenVehicle.x;
        crim.z = crim.stolenVehicle.z;
        if (crim.crimeTimer <= 0) {
          this.resetCriminal(crim, false);
        }
      }
    }
  }

  private updateMilitaryAndPrison(dt: number) {
    if (this.militaryHostileTimer > 0) {
      this.militaryHostileTimer = Math.max(0, this.militaryHostileTimer - dt);
    }
    if (this.prisonHostileTimer > 0) {
      this.prisonHostileTimer = Math.max(0, this.prisonHostileTimer - dt);
    }

    // Restricted Military Airbase perimeter intrusion check
    const inMilitaryAirbase =
      this.playerX <= -455 &&
      this.playerZ >= 200 &&
      this.playerZ <= 575 &&
      this.playerY < 26;
    if (inMilitaryAirbase && this.militaryHostileTimer <= 0) {
      this.militaryHostileTimer = 45;
      this.raiseWanted(Math.max(4, this.wantedLevel));
      this.triggerNotify(
        'منطقة عسكرية محظورة! القوات المسلحة في حالة تأهب!',
        'Restricted Military Airbase! Forces alerted!',
        3.2,
      );
    }

    // Restricted Central Prison courtyard breach check
    const inPrisonYard =
      this.playerX >= 170 &&
      this.playerX <= 240 &&
      this.playerZ >= 168 &&
      this.playerZ <= 264 &&
      this.playerY < 16;
    if (inPrisonYard && this.prisonHostileTimer <= 0) {
      this.prisonHostileTimer = 40;
      this.raiseWanted(Math.max(3, this.wantedLevel));
      this.triggerNotify(
        'اختراق محيط السجن المركزي! الحراس يستهدفونك!',
        'Central Prison perimeter breached! Guards alerted!',
        3.0,
      );
    }

    // Update Military Soldiers
    const milHostile = this.militaryHostileTimer > 0;
    for (let i = 0; i < this.militarySoldiers.length; i++) {
      const ms = this.militarySoldiers[i];
      const dx = this.playerX - ms.x;
      const dz = this.playerZ - ms.z;
      const dist = Math.hypot(dx, dz);
      let spd = 0;

      if (milHostile && dist < 58) {
        const desiredH = this.steerNpcAroundObstacles(
          ms.x,
          ms.z,
          Math.atan2(dx, dz),
          2.2,
        );
        let diff = desiredH - ms.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ms.heading += diff * (1 - Math.exp(-10 * dt));

        if (dist > 14 && Math.hypot(ms.x - ms.homeX, ms.z - ms.homeZ) < 35) {
          spd = 4.5;
          const nextM = this.resolveNpcCollisions(
            ms.x + Math.sin(ms.heading) * spd * dt,
            ms.z + Math.cos(ms.heading) * spd * dt,
            0.5,
            ms.x,
            ms.z,
          );
          ms.x = nextM.x;
          ms.z = nextM.z;
        }

        ms.fireCooldown -= dt;
        const my = groundHeightAt(ms.x, ms.z);
        if (dist < 42 && ms.fireCooldown <= 0 && Math.abs(this.playerY - my) < 16) {
          ms.fireCooldown = 0.72 + Math.random() * 0.45;
          const start = new THREE.Vector3(ms.x, my + 1.35, ms.z);
          const target = new THREE.Vector3(
            this.playerX + (Math.random() - 0.5) * 1.4,
            this.playerY + 1.15,
            this.playerZ + (Math.random() - 0.5) * 1.4,
          );
          this.spawnTracer(start, target, 0xfef08a);
          gameAudio.playGunshot('rifle');
          if (Math.random() < (this.activeVehicle ? 0.35 : 0.48)) {
            this.applyPlayerDamage(this.activeVehicle ? 4 : 7);
            this.camShake = Math.max(this.camShake, 0.11);
          }
        }
      } else {
        ms.patrolAngle += dt * 0.42;
        const tx = ms.homeX + Math.cos(ms.patrolAngle) * 3.8;
        const tz = ms.homeZ + Math.sin(ms.patrolAngle) * 3.8;
        const pdx = tx - ms.x;
        const pdz = tz - ms.z;
        const pd = Math.hypot(pdx, pdz);
        if (pd > 0.25) {
          spd = 1.7;
          const nextM = this.resolveNpcCollisions(
            ms.x + (pdx / pd) * spd * dt,
            ms.z + (pdz / pd) * spd * dt,
            0.5,
            ms.x,
            ms.z,
          );
          ms.x = nextM.x;
          ms.z = nextM.z;
          ms.heading = Math.atan2(pdx, pdz);
        }
      }

      const my = groundHeightAt(ms.x, ms.z);
      ms.rig.group.position.set(ms.x, my, ms.z);
      ms.rig.group.rotation.y = ms.heading;
      animateCharacterRig(ms.rig, spd, true, this.elapsed + i * 0.6, {
        aiming: milHostile && dist < 44,
        equippedWeapon: 'rifle',
      });
    }

    // Update Central Prison Guards & Inmates
    const prisHostile = this.prisonHostileTimer > 0;
    for (let i = 0; i < this.prisonActors.length; i++) {
      const pa = this.prisonActors[i];
      const dx = this.playerX - pa.x;
      const dz = this.playerZ - pa.z;
      const dist = Math.hypot(dx, dz);
      let spd = 0;

      if (pa.role === 'guard' && prisHostile && dist < 50) {
        const desiredH = this.steerNpcAroundObstacles(pa.x, pa.z, Math.atan2(dx, dz), 2.2);
        let diff = desiredH - pa.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        pa.heading += diff * (1 - Math.exp(-10 * dt));

        if (dist > 12 && Math.hypot(pa.x - pa.homeX, pa.z - pa.homeZ) < 28) {
          spd = 4.4;
          const nextP = this.resolveNpcCollisions(
            pa.x + Math.sin(pa.heading) * spd * dt,
            pa.z + Math.cos(pa.heading) * spd * dt,
            0.5,
            pa.x,
            pa.z,
          );
          pa.x = nextP.x;
          pa.z = nextP.z;
        }

        pa.fireCooldown -= dt;
        const py = groundHeightAt(pa.x, pa.z);
        if (dist < 34 && pa.fireCooldown <= 0 && Math.abs(this.playerY - py) < 12) {
          pa.fireCooldown = 0.95 + Math.random() * 0.45;
          const start = new THREE.Vector3(pa.x, py + 1.35, pa.z);
          const target = new THREE.Vector3(
            this.playerX + (Math.random() - 0.5) * 1.4,
            this.playerY + 1.15,
            this.playerZ + (Math.random() - 0.5) * 1.4,
          );
          this.spawnTracer(start, target, 0xf87171);
          gameAudio.playGunshot('pistol');
          if (Math.random() < (this.activeVehicle ? 0.3 : 0.45)) {
            this.applyPlayerDamage(this.activeVehicle ? 3 : 6);
            this.camShake = Math.max(this.camShake, 0.09);
          }
        }
      } else {
        pa.patrolAngle += dt * (pa.role === 'prisoner' ? 0.65 : 0.4);
        const rad = pa.role === 'prisoner' ? 5.2 : 3.4;
        const tx = pa.homeX + Math.cos(pa.patrolAngle) * rad;
        const tz = pa.homeZ + Math.sin(pa.patrolAngle) * rad;
        const pdx = tx - pa.x;
        const pdz = tz - pa.z;
        const pd = Math.hypot(pdx, pdz);
        if (pd > 0.25) {
          spd = pa.role === 'prisoner' ? 2.1 : 1.6;
          const nextP = this.resolveNpcCollisions(
            pa.x + (pdx / pd) * spd * dt,
            pa.z + (pdz / pd) * spd * dt,
            0.48,
            pa.x,
            pa.z,
          );
          pa.x = nextP.x;
          pa.z = nextP.z;
          pa.heading = Math.atan2(pdx, pdz);
        }
      }

      const py = groundHeightAt(pa.x, pa.z);
      pa.rig.group.position.set(pa.x, py, pa.z);
      pa.rig.group.rotation.y = pa.heading;
      animateCharacterRig(pa.rig, spd, true, this.elapsed + i * 0.5, {
        aiming: pa.role === 'guard' && prisHostile && dist < 36,
        equippedWeapon: pa.role === 'guard' ? 'pistol' : 'unarmed',
      });
    }
  }

  private updateTrafficAndPeds(dt: number) {
    for (const v of this.vehicles) {
      if (!v.isAi || v === this.activeVehicle) continue;

      let targetX = v.x;
      let targetZ = v.z;
      let desiredSpeed = v.aiSpeed;
      v.pursuingCrime = false;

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
      } else {
        // Police cruisers dynamically intercept active NPC street criminals!
        let pursuedCrime: CriminalEntity | null = null;
        if (v.isPolice && this.wantedLevel === 0) {
          let bestCrimeD = 125 * 125;
          for (const crim of this.criminals) {
            if (!crim.crimeActive) continue;
            const d2 = (crim.x - v.x) ** 2 + (crim.z - v.z) ** 2;
            if (d2 < bestCrimeD) {
              bestCrimeD = d2;
              pursuedCrime = crim;
            }
          }
        }

        if (pursuedCrime) {
          v.pursuingCrime = true;
          targetX = pursuedCrime.x;
          targetZ = pursuedCrime.z;
          desiredSpeed = 22;
          const arrestRange = pursuedCrime.stolenVehicle ? 6.5 : 4.2;
          if (Math.hypot(targetX - v.x, targetZ - v.z) < arrestRange) {
            const nearPlayer = Math.hypot(this.playerX - v.x, this.playerZ - v.z) < 75;
            this.resetCriminal(pursuedCrime, true);
            if (nearPlayer) {
              this.triggerNotify(
                'ألقت الشرطة القبض على اللص وأوقفت الجريمة!',
                'Police intercepted and arrested the thief!',
                2.8,
              );
            }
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
      }

      if (!v.pursuingCrime && (!v.isPolice || this.wantedLevel === 0)) {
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
      let blockedAhead = false;
      for (const box of this.world.colliders) {
        if (
          fwdProbeX >= box.minX - 1.5 &&
          fwdProbeX <= box.maxX + 1.5 &&
          fwdProbeZ >= box.minZ - 1.5 &&
          fwdProbeZ <= box.maxZ + 1.5
        ) {
          blockedAhead = true;
          break;
        }
      }
      if (blockedAhead) {
        const leftX = v.x + Math.sin(v.heading + 0.85) * 9.5;
        const leftZ = v.z + Math.cos(v.heading + 0.85) * 9.5;
        const rightX = v.x + Math.sin(v.heading - 0.85) * 9.5;
        const rightZ = v.z + Math.cos(v.heading - 0.85) * 9.5;
        let leftClear = true;
        let rightClear = true;
        for (const box of this.world.colliders) {
          if (leftX >= box.minX - 1.2 && leftX <= box.maxX + 1.2 && leftZ >= box.minZ - 1.2 && leftZ <= box.maxZ + 1.2) {
            leftClear = false;
          }
          if (rightX >= box.minX - 1.2 && rightX <= box.maxX + 1.2 && rightZ >= box.minZ - 1.2 && rightZ <= box.maxZ + 1.2) {
            rightClear = false;
          }
        }
        steerBias = leftClear && !rightClear ? 1.15 : rightClear && !leftClear ? -1.15 : 1.05;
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
      this.resolveVehicleCollisions(v, v.isMotorcycle ? 0.55 : 1.4);
      v.y = groundHeightAt(v.x, v.z);

      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.y = v.heading;
      v.wheelSpin += (v.speed / 0.34) * dt;
      for (const w of v.rig.wheels) w.rotation.x = v.wheelSpin;

      if (v.rig.sirenRed && v.rig.sirenBlue) {
        const active = this.wantedLevel > 0 || Boolean(v.pursuingCrime);
        const flash = Math.sin(this.elapsed * 14) > 0;
        v.rig.sirenRed.emissiveIntensity = active ? (flash ? 2.6 : 0.2) : 0.25;
        v.rig.sirenBlue.emissiveIntensity = active ? (flash ? 0.2 : 2.6) : 0.25;
      }

      if (v.isPolice && this.wantedLevel > 0) {
        const dPlayer = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
        if (dPlayer < 2.9 && this.activeVehicle) {
          this.camShake = Math.max(this.camShake, 0.35);
          this.applyPlayerDamage(7 * dt);
        }
        // Hostile 5-Star Police Battle Tanks rotate turret & fire cannon shells
        if (v.isTank && v.rig.turretPivot) {
          const aimWorld = Math.atan2(this.playerX - v.x, this.playerZ - v.z);
          let rel = aimWorld - v.heading;
          while (rel > Math.PI) rel -= Math.PI * 2;
          while (rel < -Math.PI) rel += Math.PI * 2;
          let diffT = rel - v.rig.turretPivot.rotation.y;
          while (diffT > Math.PI) diffT -= Math.PI * 2;
          while (diffT < -Math.PI) diffT += Math.PI * 2;
          v.rig.turretPivot.rotation.y += diffT * (1 - Math.exp(-4.5 * dt));
          v.fireCooldown = Math.max(0, (v.fireCooldown ?? 0) - dt);
          if (dPlayer < 88 && dPlayer > 12 && v.fireCooldown <= 0) {
            v.fireCooldown = 3.2;
            const aimX = Math.sin(aimWorld);
            const aimZ = Math.cos(aimWorld);
            const muzzleX = v.x + aimX * 5.0;
            const muzzleY = v.y + 2.1;
            const muzzleZ = v.z + aimZ * 5.0;
            const spdShell = 62;
            const dy = this.playerY + 1.0 - muzzleY;
            const tFlight = Math.max(0.25, dPlayer / spdShell);
            const vyShell = dy / tFlight + 0.5 * 9.5 * tFlight;
            this.spawnProjectile(
              'shell',
              muzzleX,
              muzzleY,
              muzzleZ,
              aimX * spdShell,
              vyShell,
              aimZ * spdShell,
              false,
              v,
            );
            this.spawnParticles(muzzleX, muzzleY, muzzleZ, 0xfbbf24, 8, 5.0);
            gameAudio.playExplosion(0.65);
          }
        }
      }
    }

    for (const ped of this.pedestrians) {
      const distToPlayer = Math.hypot(this.playerX - ped.x, this.playerZ - ped.z);
      let targetX: number;
      let targetZ: number;
      let spd = ped.speed;

      if (ped.hitTimer > 0) {
        ped.hitTimer = Math.max(0, ped.hitTimer - dt);
      }

      const aimingWeaponNear =
        !this.activeVehicle &&
        this.input.aim &&
        this.equippedWeapon !== 'unarmed' &&
        distToPlayer < 13;

      if (
        (this.activeVehicle && this.activeVehicle.speed > 6 && distToPlayer < 9.5) ||
        (this.muzzleFlashTimer > 0 && distToPlayer < 28) ||
        (this.input.hornJustPressed && distToPlayer < 16) ||
        aimingWeaponNear
      ) {
        ped.scaredTimer = Math.max(ped.scaredTimer, 5.5);
      }

      if (ped.scaredTimer > 0) {
        ped.scaredTimer -= dt;
        const dx = ped.x - this.playerX;
        const dz = ped.z - this.playerZ;
        const d = Math.hypot(dx, dz) || 1;
        targetX = ped.x + (dx / d) * 12;
        targetZ = ped.z + (dz / d) * 12;
        spd = ped.hitTimer > 0 ? 1.8 : 6.2;
      } else {
        const wp = ped.waypoints[ped.wpIdx];
        targetX = wp.x;
        targetZ = wp.z;
        if (Math.hypot(targetX - ped.x, targetZ - ped.z) < 2.2) {
          ped.wpIdx = (ped.wpIdx + 1) % ped.waypoints.length;
        }
      }

      const desiredH = this.steerNpcAroundObstacles(
        ped.x,
        ped.z,
        Math.atan2(targetX - ped.x, targetZ - ped.z),
        2.1,
      );
      let diff = desiredH - ped.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ped.heading += diff * (1 - Math.exp(-8 * dt));

      const nextPed = this.resolveNpcCollisions(
        ped.x + Math.sin(ped.heading) * spd * dt,
        ped.z + Math.cos(ped.heading) * spd * dt,
        0.48,
        ped.x,
        ped.z,
      );
      ped.x = nextPed.x;
      ped.z = nextPed.z;
      const py = groundHeightAt(ped.x, ped.z);
      ped.rig.group.position.set(ped.x, py, ped.z);
      ped.rig.group.rotation.y = ped.heading;
      animateCharacterRig(ped.rig, spd, true, this.elapsed + ped.x * 0.2, {
        panicking: ped.scaredTimer > 0,
      });
    }
  }

  private updateMissionProgress(dt: number) {
    if (!this.activeMission) return;
    const def = MISSION_MAP[this.activeMission];
    if (!def) return;

    if (def.survivalWaveSeconds) {
      const cp = def.checkpoints[0];
      if (!cp) return;
      const d = Math.hypot(this.playerX - cp.x, this.playerZ - cp.z);
      if (d <= cp.radius) {
        this.survivalTimer = Math.max(0, this.survivalTimer - dt);
        this.missionTimer = this.survivalTimer;
        if (this.survivalTimer <= 0) {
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
            `مبروك! صمدت وأتممت المهمة (+$${def.reward})`,
            `Survival Complete! (+$${def.reward})`,
            4.2,
          );
          this.pushHud();
        }
      }
      return;
    }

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
    const lookUpLift = Math.max(0, -this.camPitch) * 4.6;

    _camTarget.set(this.playerX + rightX, focusY + lookUpLift, this.playerZ + rightZ);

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
      const floorRef = groundHeightAt((box.minX + box.maxX) * 0.5, (box.minZ + box.maxZ) * 0.5);
      const bMinX = box.minX - 0.35;
      const bMaxX = box.maxX + 0.35;
      const bMinZ = box.minZ - 0.35;
      const bMaxZ = box.maxZ + 0.35;
      const invDx = Math.abs(rayDx) > 1e-5 ? 1 / rayDx : 1e5;
      const invDy = Math.abs(rayDy) > 1e-5 ? 1 / rayDy : 1e5;
      const invDz = Math.abs(rayDz) > 1e-5 ? 1 / rayDz : 1e5;
      const tx1 = (bMinX - _camTarget.x) * invDx;
      const tx2 = (bMaxX - _camTarget.x) * invDx;
      const ty1 = (floorRef + (box.minY ?? 0) - _camTarget.y) * invDy;
      const ty2 = (floorRef + box.height + 0.4 - _camTarget.y) * invDy;
      const tz1 = (bMinZ - _camTarget.z) * invDz;
      const tz2 = (bMaxZ - _camTarget.z) * invDz;
      const tEnter = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2), Math.min(tz1, tz2));
      const tExit = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2), Math.max(tz1, tz2));
      if (tExit >= Math.max(0, tEnter) && tEnter > 0.05 && tEnter < minCamT) {
        minCamT = Math.max(0.26, tEnter - 0.06);
      }
    }
    if (minCamT < 1.0) {
      _camGoal.set(
        _camTarget.x + rayDx * minCamT,
        _camTarget.y + rayDy * minCamT,
        _camTarget.z + rayDz * minCamT,
      );
    }

    const camFloor = groundHeightAt(_camGoal.x, _camGoal.z) + 0.42;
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
    const isShortLandscape =
      this.container &&
      this.container.clientWidth > this.container.clientHeight &&
      this.container.clientHeight < 500;
    const baseFov = isShortLandscape ? 64 : 58;
    const targetFov = isAiming ? 46 : baseFov + speedNorm * 13;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 9, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(_camTarget);

    this.sunLight.position.set(
      this.playerX - 60,
      this.playerY + 95,
      this.playerZ + 55,
    );
    this.sunLight.target.position.set(this.playerX, this.playerY, this.playerZ);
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
          : v.isBoat
            ? 'boat'
            : v.isJet
              ? 'jet'
              : v.isTank
                ? 'tank'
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
    for (const crim of this.criminals) {
      if (crim.crimeActive) {
        minimapEntities.push({ x: crim.x, z: crim.z, kind: 'criminal' });
      }
    }
    for (const ms of this.militarySoldiers) {
      if (
        this.militaryHostileTimer > 0 ||
        Math.hypot(ms.x - this.playerX, ms.z - this.playerZ) < 160
      ) {
        minimapEntities.push({ x: ms.x, z: ms.z, kind: 'military' });
      }
    }
    if (this.prisonHostileTimer > 0) {
      for (const pa of this.prisonActors) {
        if (pa.role === 'guard') {
          minimapEntities.push({ x: pa.x, z: pa.z, kind: 'officer' });
        }
      }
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
    if (this.policeChopper) {
      minimapEntities.push({
        x: this.policeChopper.x,
        z: this.policeChopper.z,
        kind: 'police',
        heading: this.policeChopper.heading,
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
                    : s.kind === 'casino'
                      ? 'casino'
                      : s.kind === 'hospital'
                        ? 'hospital'
                        : s.kind === 'store'
                          ? 'store'
                          : s.kind === 'courthouse'
                            ? 'courthouse'
                            : s.kind === 'intel'
                              ? 'intel'
                              : s.kind === 'dock'
                                ? 'dock'
                                : 'spot',
      });
    }

    const controlMode: ControlMode = !this.activeVehicle
      ? 'foot'
      : this.activeVehicle.isHeli
        ? 'heli'
        : this.activeVehicle.isJet
          ? 'jet'
          : this.activeVehicle.isBoat
            ? 'boat'
            : this.activeVehicle.isTank
              ? 'tank'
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
      armor: Math.round(this.armor),
      maxArmor: this.maxArmor,
      stamina: Math.round(this.stamina),
      inventory: { ...this.inventory },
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
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
