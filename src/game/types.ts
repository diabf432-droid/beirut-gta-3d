export type Language = 'ar' | 'en';

export type GamePhase = 'title' | 'playing' | 'paused' | 'busted';

export type TimeOfDay = 'sunrise' | 'day' | 'sunset' | 'night';

export type ControlMode = 'foot' | 'car' | 'heli' | 'jet' | 'boat' | 'tank';

export type DistrictId =
  | 'hamra'
  | 'downtown'
  | 'corniche'
  | 'residential'
  | 'mountain'
  | 'marina'
  | 'verdun'
  | 'bridge'
  | 'jounieh'
  | 'casino'
  | 'airport'
  | 'beach'
  | 'prison'
  | 'military_base'
  | 'hospital'
  | 'courthouse'
  | 'mountain_homes'
  | 'harbor'
  | 'intel_hq';

export type GangId = 'marina_syndicate' | 'corniche_wolves' | 'east_falcons';

export type VehicleType =
  | 'service_taxi'
  | 'city_compact'
  | 'sport_coupe'
  | 'ferrari_gt'
  | 'lamborghini_v12'
  | 'porsche_911'
  | 'mountain_suv'
  | 'sport_bike'
  | 'cruiser_moto'
  | 'police_moto'
  | 'police_cruiser'
  | 'tactical_swat'
  | 'military_jeep'
  | 'military_apc'
  | 'helicopter'
  | 'ambulance'
  | 'speedboat'
  | 'yacht_ship'
  | 'cargo_boat'
  | 'fighter_jet'
  | 'tank';

export interface VehicleSpec {
  type: VehicleType;
  maxSpeed: number;
  accel: number;
  brake: number;
  turnSpeed: number;
  grip: number;
  price: number;
  defaultColor: number;
  length: number;
  width: number;
  maxHp: number;
  isHelicopter?: boolean;
  isMotorcycle?: boolean;
  isMilitary?: boolean;
  isBoat?: boolean;
  isJet?: boolean;
  isTank?: boolean;
}

export type WeaponId = 'unarmed' | 'pistol' | 'shotgun' | 'smg' | 'rifle';

export interface WeaponSpec {
  id: WeaponId;
  price: number;
  ammoPrice: number;
  ammoPackSize: number;
  magSize: number;
  fireRate: number; // shots per second
  reloadTime: number;
  damage: number;
  range: number;
  spread: number;
  pellets: number;
}

export interface WeaponInventoryItem {
  owned: boolean;
  ammoInMag: number;
  ammoReserve: number;
}

export type StoreItemId =
  | 'manoushe'
  | 'energy_drink'
  | 'medkit'
  | 'kevlar_vest'
  | 'luxury_watch';

export type StoreInventory = Record<StoreItemId, number>;

export interface StoreItemSpec {
  id: StoreItemId;
  price: number;
  heal: number;
  stamina: number;
  armor: number;
  cashValue: number;
}

export type MissionId =
  | 'hamra_express'
  | 'corniche_sprint'
  | 'service_hustle'
  | 'beirut_collectors'
  | 'mountain_climb'
  | 'downtown_heist'
  | 'marina_recovery'
  | 'gang_marina_clash'
  | 'gang_achrafieh_raid'
  | 'supercar_grand_tour'
  | 'five_star_heat'
  | 'beirut_finale'
  | 'bridge_jounieh_run'
  | 'casino_vip_escape'
  | 'airport_skyline_op'
  | 'beach_moto_rush'
  | 'prison_perimeter_break'
  | 'military_jet_intel'
  | 'hospital_emergency_run'
  | 'supermarket_supply_run'
  | 'store_heist_escape'
  | 'courthouse_evidence_op'
  | 'mountain_villas_patrol'
  | 'harbor_smuggler_chase'
  | 'bay_yacht_delivery'
  | 'fighter_jet_airstrike'
  | 'sky_recon_patrol'
  | 'tank_armor_assault'
  | 'intel_hq_breach'
  | 'intel_outpost_survival';

export type MissionCategory =
  | 'story'
  | 'delivery'
  | 'race'
  | 'driving'
  | 'robbery'
  | 'chase'
  | 'collect'
  | 'gang'
  | 'theft'
  | 'survival'
  | 'special'
  | 'side';

export interface MissionCheckpoint {
  x: number;
  z: number;
  radius: number;
  labelAr: string;
  labelEn: string;
  triggerWanted?: number;
  isCollectible?: boolean;
}

export interface MissionDef {
  id: MissionId;
  category: MissionCategory;
  reward: number;
  timeLimit: number; // seconds, 0 = no timer
  unlockAfterCompleted: number; // minimum completed missions to unlock
  startPos: { x: number; z: number };
  checkpoints: MissionCheckpoint[];
  requiresCar?: boolean;
  wantedStars?: number;
  isRace?: boolean;
  spawnHostilesAtStep?: number;
  gangId?: GangId;
  repeatable?: boolean;
  requiredVehicle?: 'boat' | 'jet' | 'tank';
  survivalWaveSeconds?: number;
}

export interface GangZoneDef {
  id: GangId;
  centerX: number;
  centerZ: number;
  radius: number;
  colorHex: string;
  jacketHex: number;
  carColorHex: number;
  nameAr: string;
  nameEn: string;
}

export interface InteractSpot {
  id: string;
  kind:
    | 'cafe'
    | 'garage'
    | 'weapon_shop'
    | 'gas_station'
    | 'mission_board'
    | 'police_station'
    | 'casino'
    | 'hospital'
    | 'store'
    | 'courthouse'
    | 'intel'
    | 'dock';
  x: number;
  z: number;
  radius: number;
  nameAr: string;
  nameEn: string;
}

export interface RoadSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  isHighway?: boolean;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  minY?: number;
  kind: 'building' | 'wall' | 'prop';
}

export interface MinimapEntity {
  x: number;
  z: number;
  kind:
    | 'car'
    | 'helicopter'
    | 'boat'
    | 'jet'
    | 'tank'
    | 'police'
    | 'officer'
    | 'gang'
    | 'rival'
    | 'criminal'
    | 'military'
    | 'spot'
    | 'weapon_shop'
    | 'garage'
    | 'gas'
    | 'police_station'
    | 'mission_start'
    | 'helipad'
    | 'casino'
    | 'airport'
    | 'hospital'
    | 'store'
    | 'courthouse'
    | 'intel'
    | 'dock';
  heading?: number;
  color?: string;
}

export interface SaveData {
  version: number;
  cash: number;
  armor: number;
  equippedWeapon: WeaponId;
  weapons: Record<WeaponId, WeaponInventoryItem>;
  inventory: StoreInventory;
  unlockedVehicles: VehicleType[];
  selectedGarageVehicle: VehicleType;
  completedMissions: MissionId[];
  wantedLevel: number;
  timeOfDay: TimeOfDay;
}

export interface HudSnapshot {
  phase: GamePhase;
  timeOfDay: TimeOfDay;
  controlMode: ControlMode;
  cash: number;
  health: number;
  maxHealth: number;
  armor: number;
  maxArmor: number;
  stamina: number;
  crouching: boolean;
  aiming: boolean;
  reloading: boolean;
  equippedWeapon: WeaponId;
  weapons: Record<WeaponId, WeaponInventoryItem>;
  inventory: StoreInventory;
  wantedLevel: number;
  wantedEvading: boolean;
  wantedCooldown: number;
  district: DistrictId;
  activeGangZone: GangId | null;
  gangHostile: boolean;
  inVehicle: boolean;
  vehicleType: VehicleType | null;
  vehicleHp: number;
  vehicleMaxHp: number;
  speedKmh: number;
  altitudeM: number;
  nearVehicle: boolean;
  nearSpot: InteractSpot | null;
  activeMission: MissionId | null;
  missionStep: number;
  missionTotalSteps: number;
  missionTimer: number;
  missionObjectiveAr: string;
  missionObjectiveEn: string;
  completedMissions: MissionId[];
  unlockedVehicles: VehicleType[];
  selectedGarageVehicle: VehicleType;
  notificationAr: string | null;
  notificationEn: string | null;
  playerX: number;
  playerZ: number;
  playerHeading: number;
  targetX: number | null;
  targetZ: number | null;
  customPinX: number | null;
  customPinZ: number | null;
  minimapEntities: MinimapEntity[];
  muted: boolean;
  webglLost: boolean;
}

export interface InputState {
  // On-foot & keyboard movement
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  crouch: boolean;
  aim: boolean;
  fireHeld: boolean;
  jumpJustPressed: boolean;
  reloadJustPressed: boolean;
  interactJustPressed: boolean;
  enterCarJustPressed: boolean;
  hornJustPressed: boolean;
  // On-foot mobile analog joystick (-1..1)
  joyX: number;
  joyY: number;
  joyActive: boolean;
  // Dedicated Vehicle Driving Touch Controls (separate from walking stick)
  steerAnalog: number; // -1 (right) .. +1 (left)
  gasHeld: boolean;
  brakeHeld: boolean;
  reverseHeld: boolean;
  // Dedicated Helicopter Touch/Flight Controls
  heliUpHeld: boolean;
  heliDownHeld: boolean;
  heliPitch: number; // -1 (back) .. +1 (forward)
  heliYaw: number;   // -1 (right) .. +1 (left)
  // Camera orbit deltas
  camDeltaYaw: number;
  camDeltaPitch: number;
}
