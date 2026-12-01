import {
  DistrictId,
  GangZoneDef,
  InteractSpot,
  MissionDef,
  MissionId,
  RoadSegment,
  StoreItemId,
  StoreItemSpec,
  VehicleSpec,
  VehicleType,
  WeaponId,
  WeaponSpec,
} from './types';

export const SEA_SURFACE_Y = -1.35;
export const HOSPITAL_RESPAWN_POS = { x: 75, z: -14 };

export const STORE_ITEMS: Record<StoreItemId, StoreItemSpec> = {
  manoushe: {
    id: 'manoushe',
    price: 18,
    heal: 35,
    stamina: 50,
    armor: 0,
    cashValue: 18,
  },
  energy_drink: {
    id: 'energy_drink',
    price: 28,
    heal: 15,
    stamina: 100,
    armor: 0,
    cashValue: 28,
  },
  medkit: {
    id: 'medkit',
    price: 65,
    heal: 85,
    stamina: 40,
    armor: 0,
    cashValue: 65,
  },
  kevlar_vest: {
    id: 'kevlar_vest',
    price: 160,
    heal: 0,
    stamina: 0,
    armor: 100,
    cashValue: 160,
  },
  luxury_watch: {
    id: 'luxury_watch',
    price: 220,
    heal: 0,
    stamina: 0,
    armor: 0,
    cashValue: 180,
  },
};

export const MOUNTAIN_HOMES_POS = [
  { id: 'villa_cedar_south', x: 225, z: 106, y: 11.0, facing: Math.PI },
  { id: 'villa_pine_crest', x: 285, z: 96, y: 16.0, facing: Math.PI },
  { id: 'villa_ridge_east', x: 345, z: -116, y: 27.0, facing: 0 },
  { id: 'villa_summit_north', x: 365, z: -186, y: 29.0, facing: 0 },
];

export const WORLD_BOUNDS = {
  minX: -660, // New Jounieh & Military Airbase West
  maxX: 430,  // High Lebanese Cedar mountain ridges
  minZ: -355, // North Marina / Solidere & Bridge Gateway
  maxZ: 745,  // Southern Beirut International Airport Runway
};

export const WEAPON_SPECS: Record<WeaponId, WeaponSpec> = {
  unarmed: {
    id: 'unarmed',
    price: 0,
    ammoPrice: 0,
    ammoPackSize: 0,
    magSize: 0,
    fireRate: 2.2,
    reloadTime: 0,
    damage: 28,
    range: 2.8,
    spread: 0,
    pellets: 1,
  },
  pistol: {
    id: 'pistol',
    price: 180,
    ammoPrice: 45,
    ammoPackSize: 24,
    magSize: 12,
    fireRate: 4.0,
    reloadTime: 1.0,
    damage: 38,
    range: 55,
    spread: 0.018,
    pellets: 1,
  },
  shotgun: {
    id: 'shotgun',
    price: 450,
    ammoPrice: 70,
    ammoPackSize: 12,
    magSize: 6,
    fireRate: 1.25,
    reloadTime: 1.4,
    damage: 24,
    range: 34,
    spread: 0.085,
    pellets: 5,
  },
  smg: {
    id: 'smg',
    price: 620,
    ammoPrice: 75,
    ammoPackSize: 50,
    magSize: 25,
    fireRate: 10.5,
    reloadTime: 1.25,
    damage: 21,
    range: 52,
    spread: 0.036,
    pellets: 1,
  },
  rifle: {
    id: 'rifle',
    price: 920,
    ammoPrice: 95,
    ammoPackSize: 60,
    magSize: 30,
    fireRate: 8.5,
    reloadTime: 1.5,
    damage: 31,
    range: 84,
    spread: 0.022,
    pellets: 1,
  },
};

export const VEHICLE_SPECS: Record<VehicleType, VehicleSpec> = {
  service_taxi: {
    type: 'service_taxi',
    maxSpeed: 34,
    accel: 18,
    brake: 28,
    turnSpeed: 2.4,
    grip: 6.5,
    price: 0,
    defaultColor: 0xeae2cf,
    length: 4.3,
    width: 1.9,
    maxHp: 120,
  },
  city_compact: {
    type: 'city_compact',
    maxSpeed: 32,
    accel: 21,
    brake: 30,
    turnSpeed: 2.85,
    grip: 7.4,
    price: 250,
    defaultColor: 0x2b6cb0,
    length: 3.7,
    width: 1.75,
    maxHp: 100,
  },
  sport_coupe: {
    type: 'sport_coupe',
    maxSpeed: 47,
    accel: 28,
    brake: 35,
    turnSpeed: 2.65,
    grip: 5.8,
    price: 750,
    defaultColor: 0x1d4ed8,
    length: 4.45,
    width: 1.96,
    maxHp: 115,
  },
  ferrari_gt: {
    type: 'ferrari_gt',
    maxSpeed: 62,
    accel: 38,
    brake: 42,
    turnSpeed: 2.85,
    grip: 7.4,
    price: 1950,
    defaultColor: 0xd41c1c,
    length: 4.55,
    width: 2.02,
    maxHp: 125,
  },
  lamborghini_v12: {
    type: 'lamborghini_v12',
    maxSpeed: 65,
    accel: 40,
    brake: 44,
    turnSpeed: 2.78,
    grip: 7.2,
    price: 2400,
    defaultColor: 0xf5b301,
    length: 4.65,
    width: 2.08,
    maxHp: 130,
  },
  porsche_911: {
    type: 'porsche_911',
    maxSpeed: 58,
    accel: 35,
    brake: 41,
    turnSpeed: 2.95,
    grip: 7.8,
    price: 1650,
    defaultColor: 0xd1d5db,
    length: 4.48,
    width: 1.96,
    maxHp: 128,
  },
  mountain_suv: {
    type: 'mountain_suv',
    maxSpeed: 39,
    accel: 24,
    brake: 32,
    turnSpeed: 2.25,
    grip: 7.2,
    price: 550,
    defaultColor: 0x3b424c,
    length: 4.6,
    width: 2.08,
    maxHp: 165,
  },
  sport_bike: {
    type: 'sport_bike',
    maxSpeed: 59,
    accel: 39,
    brake: 42,
    turnSpeed: 3.35,
    grip: 8.6,
    price: 680,
    defaultColor: 0xdc2626,
    length: 2.25,
    width: 0.88,
    maxHp: 90,
    isMotorcycle: true,
  },
  cruiser_moto: {
    type: 'cruiser_moto',
    maxSpeed: 48,
    accel: 30,
    brake: 36,
    turnSpeed: 3.0,
    grip: 8.2,
    price: 420,
    defaultColor: 0x7c2d12,
    length: 2.38,
    width: 0.94,
    maxHp: 105,
    isMotorcycle: true,
  },
  police_moto: {
    type: 'police_moto',
    maxSpeed: 54,
    accel: 35,
    brake: 40,
    turnSpeed: 3.2,
    grip: 8.5,
    price: 950,
    defaultColor: 0x1e3a8a,
    length: 2.32,
    width: 0.92,
    maxHp: 110,
    isMotorcycle: true,
  },
  police_cruiser: {
    type: 'police_cruiser',
    maxSpeed: 43,
    accel: 26,
    brake: 34,
    turnSpeed: 2.55,
    grip: 6.8,
    price: 1200,
    defaultColor: 0xdce4ee,
    length: 4.4,
    width: 1.95,
    maxHp: 140,
  },
  tactical_swat: {
    type: 'tactical_swat',
    maxSpeed: 40,
    accel: 24,
    brake: 32,
    turnSpeed: 2.15,
    grip: 7.6,
    price: 1850,
    defaultColor: 0x111827,
    length: 4.9,
    width: 2.18,
    maxHp: 240,
  },
  military_jeep: {
    type: 'military_jeep',
    maxSpeed: 42,
    accel: 26,
    brake: 33,
    turnSpeed: 2.35,
    grip: 7.6,
    price: 1450,
    defaultColor: 0x4d5d40,
    length: 4.65,
    width: 2.14,
    maxHp: 220,
    isMilitary: true,
  },
  military_apc: {
    type: 'military_apc',
    maxSpeed: 37,
    accel: 22,
    brake: 30,
    turnSpeed: 2.0,
    grip: 8.2,
    price: 2600,
    defaultColor: 0x3b4734,
    length: 5.35,
    width: 2.36,
    maxHp: 340,
    isMilitary: true,
  },
  helicopter: {
    type: 'helicopter',
    maxSpeed: 54,
    accel: 24,
    brake: 20,
    turnSpeed: 2.3,
    grip: 4.0,
    price: 1600,
    defaultColor: 0x1d4ed8,
    length: 7.2,
    width: 2.5,
    maxHp: 210,
    isHelicopter: true,
  },
  ambulance: {
    type: 'ambulance',
    maxSpeed: 40,
    accel: 25,
    brake: 34,
    turnSpeed: 2.35,
    grip: 7.2,
    price: 900,
    defaultColor: 0xf8fafc,
    length: 4.9,
    width: 2.1,
    maxHp: 180,
  },
  speedboat: {
    type: 'speedboat',
    maxSpeed: 46,
    accel: 26,
    brake: 18,
    turnSpeed: 2.5,
    grip: 4.5,
    price: 1350,
    defaultColor: 0x0ea5e9,
    length: 5.8,
    width: 2.2,
    maxHp: 170,
    isBoat: true,
  },
  yacht_ship: {
    type: 'yacht_ship',
    maxSpeed: 34,
    accel: 16,
    brake: 12,
    turnSpeed: 1.55,
    grip: 3.4,
    price: 3200,
    defaultColor: 0xf1f5f9,
    length: 11.4,
    width: 3.8,
    maxHp: 320,
    isBoat: true,
  },
  cargo_boat: {
    type: 'cargo_boat',
    maxSpeed: 28,
    accel: 13,
    brake: 10,
    turnSpeed: 1.25,
    grip: 3.0,
    price: 2400,
    defaultColor: 0xb91c1c,
    length: 12.6,
    width: 4.2,
    maxHp: 380,
    isBoat: true,
  },
  fighter_jet: {
    type: 'fighter_jet',
    maxSpeed: 98,
    accel: 46,
    brake: 28,
    turnSpeed: 2.4,
    grip: 5.5,
    price: 4500,
    defaultColor: 0x475569,
    length: 10.6,
    width: 7.4,
    maxHp: 280,
    isJet: true,
    isMilitary: true,
  },
  tank: {
    type: 'tank',
    maxSpeed: 24,
    accel: 16,
    brake: 24,
    turnSpeed: 1.65,
    grip: 9.5,
    price: 3900,
    defaultColor: 0x3f4d36,
    length: 6.8,
    width: 3.3,
    maxHp: 620,
    isTank: true,
    isMilitary: true,
  },
};

export const HELIPADS: {
  id: string;
  x: number;
  z: number;
  nameAr: string;
  nameEn: string;
}[] = [
  {
    id: 'hamra_helipad',
    x: -112,
    z: -14,
    nameAr: 'مهبط الحمرا والكورنيش',
    nameEn: 'Hamra-Corniche Helipad',
  },
  {
    id: 'marina_helipad',
    x: -112,
    z: -218,
    nameAr: 'مهبط مارينا بيروت',
    nameEn: 'Beirut Marina Helipad',
  },
  {
    id: 'mountain_helipad',
    x: 280,
    z: -68,
    nameAr: 'مهبط الجبل البانورامي',
    nameEn: 'Mountain Panorama Helipad',
  },
  {
    id: 'airport_helipad',
    x: -145,
    z: 490,
    nameAr: 'مهبط مطار بيروت الدولي',
    nameEn: 'Beirut Airport Helipad',
  },
  {
    id: 'jounieh_helipad',
    x: -468,
    z: -80,
    nameAr: 'مهبط مدينة جونيه والكازينو',
    nameEn: 'Jounieh & Casino Helipad',
  },
  {
    id: 'military_helipad',
    x: -478,
    z: 255,
    nameAr: 'مهبط القاعدة الجوية العسكرية',
    nameEn: 'Military Airbase Helipad',
  },
  {
    id: 'prison_helipad',
    x: 242,
    z: 215,
    nameAr: 'مهبط السجن المركزي',
    nameEn: 'Central Prison Helipad',
  },
];

export const GANG_ZONES: GangZoneDef[] = [
  {
    id: 'marina_syndicate',
    centerX: -36,
    centerZ: -216,
    radius: 48,
    colorHex: '#ef4444',
    jacketHex: 0x991b1b,
    carColorHex: 0xb91c1c,
    nameAr: 'عصابة المرفأ الحمراء',
    nameEn: 'Red Harbor Syndicate',
  },
  {
    id: 'corniche_wolves',
    centerX: -102,
    centerZ: 202,
    radius: 44,
    colorHex: '#818cf8',
    jacketHex: 0x3730a3,
    carColorHex: 0x312e81,
    nameAr: 'ذئاب الكورنيش',
    nameEn: 'Corniche Wolves',
  },
  {
    id: 'east_falcons',
    centerX: 90,
    centerZ: 145,
    radius: 46,
    colorHex: '#10b981',
    jacketHex: 0x065f46,
    carColorHex: 0x064e3b,
    nameAr: 'صقور الأشرفية',
    nameEn: 'Eastside Falcons',
  },
];

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export interface GradedMountainRoad extends RoadSegment {
  e1: number;
  e2: number;
}

export const MOUNTAIN_GRADED_SEGMENTS: GradedMountainRoad[] = [
  // Main Beirut-Mountain Highway Switchbacks
  { x1: 122, z1: 20, e1: 0, x2: 195, z2: 50, e2: 8.5, width: 12 },
  { x1: 195, z1: 50, e1: 8.5, x2: 245, z2: -10, e2: 17.5, width: 12 },
  { x1: 245, z1: -10, e1: 17.5, x2: 292, z2: -55, e2: 26.0, width: 13 },
  { x1: 292, z1: -55, e1: 26.0, x2: 352, z2: -15, e2: 34.0, width: 12 },
  { x1: 352, z1: -15, e1: 34.0, x2: 384, z2: 45, e2: 41.0, width: 12 },
  // Mountain Courthouse Spur Road (245,-10 -> 255,-160)
  { x1: 245, z1: -10, e1: 17.5, x2: 252, z2: -95, e2: 20.0, width: 11 },
  { x1: 252, z1: -95, e1: 20.0, x2: 255, z2: -162, e2: 22.0, width: 11 },
  // Mountain Homes South-Central Terrace Spur (195,50 -> 225,95 -> 285,85)
  { x1: 195, z1: 50, e1: 8.5, x2: 225, z2: 92, e2: 11.0, width: 10 },
  { x1: 225, z1: 92, e1: 11.0, x2: 285, z2: 82, e2: 16.0, width: 10 },
  // Mountain Homes North-East Ridge Spur (292,-55 -> 345,-105 -> 365,-175)
  { x1: 292, z1: -55, e1: 26.0, x2: 345, z2: -102, e2: 27.0, width: 10 },
  { x1: 345, z1: -102, e1: 27.0, x2: 365, z2: -172, e2: 29.0, width: 10 },
];

export const MOUNTAIN_ROAD_SEGMENTS: RoadSegment[] = MOUNTAIN_GRADED_SEGMENTS.map(
  ({ x1, z1, x2, z2, width }) => ({ x1, z1, x2, z2, width }),
);

function baseMountainHeight(x: number, z: number): number {
  const rise = smoothstep(130, 440, x);
  const ridgeA = Math.sin(z * 0.017 + x * 0.012) * 0.5 + 0.5;
  const ridgeB = Math.cos(z * 0.031 - x * 0.019) * 0.5 + 0.5;
  const terrace = Math.sin(x * 0.045 + ridgeA * 1.4) * 1.6;
  const peakFactor = 32 + ridgeA * 26 + ridgeB * 18;
  const foothillBlend = smoothstep(130, 195, x);
  return rise * peakFactor + foothillBlend * (terrace + ridgeB * 4.5);
}

function segmentClosestT(
  px: number,
  pz: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
): { dist: number; t: number } {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / len2));
  const cx = x1 + t * dx;
  const cz = z1 + t * dz;
  return { dist: Math.hypot(px - cx, pz - cz), t };
}

export function isPointOnDock(x: number, z: number): boolean {
  // Beirut Marina Pier A (Speedboats) & Pier B (Ships)
  if (x >= -222 && x <= -173 && z >= -242 && z <= -228) return true;
  if (x >= -222 && x <= -173 && z >= -212 && z <= -198) return true;
  // Jounieh Bay Harbor Pier
  if (x >= -337 && x <= -294 && z >= -182 && z <= -168) return true;
  return false;
}

export function bridgeDeckHeightAt(x: number): number {
  if (x >= -155 || x <= -355) return 0;
  const t = (x - -355) / (-155 - -355);
  const s = Math.sin(Math.PI * t);
  return 7.2 * s * s;
}

export function militaryBridgeDeckHeightAt(z: number): number {
  if (z <= 80 || z >= 170) return 0;
  const t = (z - 80) / (170 - 80);
  const s = Math.sin(Math.PI * t);
  return 5.2 * s * s;
}

export function groundHeightAt(x: number, z: number): number {
  // Walkable Beirut Marina & Jounieh Bay Harbor Piers (above water surface)
  if (x >= -222 && x <= -173 && ((z >= -242 && z <= -228) || (z >= -212 && z <= -198))) {
    if (x >= -184) {
      return -0.35 * smoothstep(-174, -184, x);
    }
    return -0.35;
  }
  if (x >= -337 && x <= -294 && z >= -182 && z <= -168) {
    if (x <= -326) {
      return -0.35 * smoothstep(-336, -326, x);
    }
    return -0.35;
  }

  // Drivable Cable-Stayed Connecting Bridge Deck (z in [-324, -306], x in [-355, -155])
  if (z >= -324 && z <= -306 && x <= -155 && x >= -355) {
    return bridgeDeckHeightAt(x);
  }

  // Drivable Military Causeway Bridge (Jounieh z = 80 -> Military Base Gate z = 170, x in [-439, -421])
  if (x >= -439 && x <= -421 && z >= 80 && z <= 170) {
    return militaryBridgeDeckHeightAt(z);
  }

  // Military Airport & Military Base Peninsula (x in [-645, -345], z in [165, 600])
  if (x <= -345 && x >= -645 && z >= 165 && z <= 600) {
    return 0;
  }
  if (x <= -335 && z > 125) {
    const dx = Math.max(-645 - x, x - -345, 0);
    const dz = Math.max(165 - z, z - 600, 0);
    const edgeD = Math.hypot(dx, dz);
    if (edgeD > 0) {
      return -5.2 * smoothstep(0, 22, edgeD);
    }
    return 0;
  }

  // Second City Landmass: New Jounieh / Bayfront (x in [-625, -335], z in [-355, 85])
  if (x <= -335 && x >= -625 && z >= -355 && z <= 85) {
    return 0;
  }
  if (x < -335) {
    // Smooth coastal drop-off around Jounieh peninsula
    const dx = Math.max(-625 - x, x - -335, 0);
    const dz = Math.max(-355 - z, z - 85, 0);
    const edgeD = Math.hypot(dx, dz);
    if (edgeD > 0) {
      return -5.2 * smoothstep(0, 22, edgeD);
    }
    return 0;
  }

  // Ramlet al-Bayda Sandy Beach & Coastal Cove (x in [-275, -175], z in [135, 335])
  if (x < -175 && z >= 135 && z <= 335) {
    const zBlend =
      z < 150 ? smoothstep(135, 150, z) : z > 320 ? smoothstep(335, 320, z) : 1;
    if (x >= -190) {
      // Flat beachfront promenade strip
      return 0;
    }
    if (x >= -248) {
      // Gentle dry-to-wet sandy slope toward shallow surf
      const sandSlope = -1.25 * smoothstep(-190, -248, x);
      const seaDrop = -5.2 * smoothstep(-175, -198, x);
      return seaDrop * (1 - zBlend) + sandSlope * zBlend;
    }
    const deepSlope = -1.25 - 3.95 * smoothstep(-248, -276, x);
    const seaDrop = -5.2 * smoothstep(-175, -198, x);
    return seaDrop * (1 - zBlend) + deepSlope * zBlend;
  }

  // Southern Beirut International Airport Peninsula (x in [-220, 130], z in [335, 760])
  if (z > 335) {
    if (x >= -220 && x <= 130 && z <= 760) {
      return 0;
    }
    if (x < -220) {
      return -5.2 * smoothstep(-220, -242, x);
    }
    if (z > 760 && x <= 130) {
      return -5.2 * smoothstep(760, 782, z);
    }
  }

  if (x < -175) {
    const t = smoothstep(-175, -198, x);
    return -5.2 * t;
  }
  if (x <= 130) {
    return 0;
  }

  let h = baseMountainHeight(x, z);

  // Smoothly grade Mountain Switchback Roadbed & Spur Roads into natural mountain terrain
  let bestRoadDist = Infinity;
  let bestRoadElev = h;
  for (let i = 0; i < MOUNTAIN_GRADED_SEGMENTS.length; i++) {
    const seg = MOUNTAIN_GRADED_SEGMENTS[i];
    const { dist, t } = segmentClosestT(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
    if (dist < bestRoadDist) {
      bestRoadDist = dist;
      bestRoadElev = seg.e1 + (seg.e2 - seg.e1) * t;
    }
  }
  if (bestRoadDist < 26) {
    const roadBlend = 1 - smoothstep(7.5, 26, bestRoadDist);
    h = h * (1 - roadBlend) + bestRoadElev * roadBlend;
  }

  // Smoothly grade Central Prison Plateau (x in [145, 270], z in [145, 290]) to flat y = 0
  if (x >= 130 && x <= 290 && z >= 125 && z <= 310) {
    const pdx = Math.max(150 - x, x - 266, 0);
    const pdz = Math.max(150 - z, z - 284, 0);
    const pDist = Math.hypot(pdx, pdz);
    if (pDist < 22) {
      const prisonBlend = 1 - smoothstep(0, 22, pDist);
      h = h * (1 - prisonBlend);
    }
  }

  // Smooth flat terrace for Mountain Panorama Overlook & Helipad (280..302, z = -68..-50)
  const padDist = Math.hypot(x - 286, z + 60);
  if (padDist < 28) {
    const padBlend = 1 - smoothstep(13, 28, padDist);
    h = h * (1 - padBlend) + 26.0 * padBlend;
  }

  // Smooth scenic terrace at Cedar Ridge Summit (384, 45)
  const summitDist = Math.hypot(x - 384, z - 45);
  if (summitDist < 24) {
    const sumBlend = 1 - smoothstep(11, 24, summitDist);
    h = h * (1 - sumBlend) + 41.0 * sumBlend;
  }

  // Flat Plateau for Mountain Courthouse (255, -178, elev 22.0)
  const courtDist = Math.hypot(x - 255, z + 178);
  if (courtDist < 34) {
    const courtBlend = 1 - smoothstep(20, 34, courtDist);
    h = h * (1 - courtBlend) + 22.0 * courtBlend;
  }

  // Flat Terraces for Connected Mountain Homes
  for (const home of MOUNTAIN_HOMES_POS) {
    const hd = Math.hypot(x - home.x, z - home.z);
    if (hd < 24) {
      const hb = 1 - smoothstep(13, 24, hd);
      h = h * (1 - hb) + home.y * hb;
    }
  }

  return h;
}

export function getDistrictAt(x: number, z: number): DistrictId {
  if (x >= 72 && x <= 114 && z >= -34 && z <= 4) return 'hospital';
  if (x >= 70 && x <= 116 && z >= -236 && z <= -196) return 'intel_hq';
  if (x <= -522 && x >= -568 && z >= -8 && z <= 28) return 'intel_hq';
  if (x >= 225 && x <= 285 && z >= -208 && z <= -148) return 'courthouse';
  for (const home of MOUNTAIN_HOMES_POS) {
    if (Math.hypot(x - home.x, z - home.z) < 28) return 'mountain_homes';
  }
  if (x < -170 && x > -340 && z >= -332 && z <= -298) return 'bridge';
  if (x <= -335 && z >= 120) return 'military_base';
  if (x <= -510 && z >= -305 && z <= -215) return 'casino';
  if (x <= -335) return 'jounieh';
  if (x >= 145 && x <= 278 && z >= 145 && z <= 292) return 'prison';
  if (z >= 355) return 'airport';
  if (x < -164 && z >= 135 && z <= 338) return 'beach';
  if (isPointOnDock(x, z) || (x < -176 && z < 135 && z > -295 && x > -335)) return 'harbor';
  if (z < -185 && x < 30) return 'marina';
  if (x < -118) return 'corniche';
  if (x > 136) return 'mountain';
  if (z > 205) return 'verdun';
  if (z < -45) return 'downtown';
  if (x > 18) return 'residential';
  return 'hamra';
}

export const ROAD_SEGMENTS: RoadSegment[] = [
  // Corniche Coastal Boulevard (expanded North Marina Bay to Southern Beirut Ring)
  { x1: -142, z1: -320, x2: -142, z2: 315, width: 15, isHighway: true },

  // North Solidere / Marina Bay Drive (z = -315)
  { x1: -142, z1: -315, x2: 122, z2: -315, width: 14, isHighway: true },

  // North Marina Promenade Road (z = -245)
  { x1: -142, z1: -245, x2: 122, z2: -245, width: 13, isHighway: true },

  // North Ring Connector (z = -185)
  { x1: -142, z1: -185, x2: 122, z2: -185, width: 13 },

  // Downtown Boulevard (z = -120)
  { x1: -142, z1: -120, x2: 122, z2: -120, width: 15, isHighway: true },

  // Central Connector (z = -50)
  { x1: -142, z1: -50, x2: 122, z2: -50, width: 12 },

  // Hamra Main Street (z = 20)
  { x1: -142, z1: 20, x2: 128, z2: 20, width: 14 },

  // South Ring / Raouche-Achrafieh (z = 100)
  { x1: -142, z1: 100, x2: 122, z2: 100, width: 13 },

  // Gemmayzeh / South Connector (z = 175)
  { x1: -142, z1: 175, x2: 122, z2: 175, width: 13 },

  // Verdun Boulevard (z = 240)
  { x1: -142, z1: 240, x2: 122, z2: 240, width: 14, isHighway: true },

  // Southern Beirut Ring Highway (z = 315)
  { x1: -142, z1: 315, x2: 122, z2: 315, width: 14, isHighway: true },

  // Hamra West / Verdun Avenue (x = -72)
  { x1: -72, z1: -315, x2: -72, z2: 315, width: 13 },

  // Central / Clock Tower Axis (x = 0)
  { x1: 0, z1: -315, x2: 0, z2: 315, width: 14 },

  // Achrafieh / Residential Avenue (x = 65)
  { x1: 65, z1: -315, x2: 65, z2: 315, width: 13 },

  // Eastern Ring Highway (x = 122)
  { x1: 122, z1: -315, x2: 122, z2: 315, width: 14, isHighway: true },

  // Large Connecting Cable-Stayed Bay Bridge (Beirut -> Second City Jounieh)
  { x1: -142, z1: -315, x2: -360, z2: -315, width: 15, isHighway: true },

  // Second City: New Jounieh & Casino Bayfront Grid
  { x1: -360, z1: -315, x2: -585, z2: -315, width: 15, isHighway: true },
  { x1: -360, z1: -220, x2: -585, z2: -220, width: 14, isHighway: true },
  { x1: -360, z1: -125, x2: -585, z2: -125, width: 13 },
  { x1: -360, z1: -35, x2: -585, z2: -35, width: 13 },
  { x1: -360, z1: 55, x2: -585, z2: 55, width: 14, isHighway: true },
  { x1: -360, z1: -315, x2: -360, z2: 55, width: 14, isHighway: true },
  { x1: -430, z1: -315, x2: -430, z2: 55, width: 13 },
  { x1: -505, z1: -315, x2: -505, z2: 55, width: 14, isHighway: true },
  { x1: -585, z1: -315, x2: -585, z2: 55, width: 14 },

  // Southern Airport Access Connectors & Terminal Boulevard
  { x1: -142, z1: 315, x2: -142, z2: 400, width: 14, isHighway: true },
  { x1: -72, z1: 315, x2: -72, z2: 400, width: 13 },
  { x1: 0, z1: 315, x2: 0, z2: 400, width: 14, isHighway: true },
  { x1: -165, z1: 400, x2: 40, z2: 400, width: 15, isHighway: true },
  { x1: -165, z1: 400, x2: -165, z2: 540, width: 12 },
  { x1: 40, z1: 400, x2: 40, z2: 725, width: 12 },
  { x1: -165, z1: 540, x2: -55, z2: 540, width: 12 },

  // Beirut International Airport Main Paved Runway (x = -10, z = 450..720)
  { x1: -10, z1: 450, x2: -10, z2: 720, width: 28, isHighway: true },

  // Ramlet al-Bayda Coastal Beachfront Drive & Links
  { x1: -182, z1: 145, x2: -182, z2: 325, width: 11 },
  { x1: -182, z1: 175, x2: -142, z2: 175, width: 11 },
  { x1: -182, z1: 315, x2: -142, z2: 315, width: 12 },

  // Beirut Central Prison Access & Perimeter Patrol Loop
  { x1: 122, z1: 215, x2: 162, z2: 215, width: 12 },
  { x1: 156, z1: 156, x2: 260, z2: 156, width: 10 },
  { x1: 156, z1: 276, x2: 260, z2: 276, width: 10 },
  { x1: 156, z1: 156, x2: 156, z2: 276, width: 10 },
  { x1: 260, z1: 156, x2: 260, z2: 276, width: 10 },

  // Military Causeway Bridge (Jounieh South z = 55 -> Military Base Gate z = 185)
  { x1: -430, z1: 55, x2: -430, z2: 185, width: 14, isHighway: true },

  // Military Airbase & Fortified Base Road Network
  { x1: -430, z1: 185, x2: -430, z2: 555, width: 13, isHighway: true },
  { x1: -565, z1: 205, x2: -365, z2: 205, width: 12 },
  { x1: -520, z1: 350, x2: -365, z2: 350, width: 12 },
  { x1: -565, z1: 555, x2: -365, z2: 555, width: 12 },
  { x1: -365, z1: 205, x2: -365, z2: 555, width: 12 },
  // Separate Military Runway (x = -565, z = 205..565)
  { x1: -565, z1: 205, x2: -565, z2: 565, width: 26, isHighway: true },

  // Mountain Road Switchbacks & Cedar Ridge Summit
  ...MOUNTAIN_ROAD_SEGMENTS,
];

export function distanceToRoadEdge(x: number, z: number): number {
  let minEdgeDist = Infinity;
  for (const seg of ROAD_SEGMENTS) {
    const { dist } = segmentClosestT(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
    const edgeDist = dist - seg.width * 0.5;
    if (edgeDist < minEdgeDist) minEdgeDist = edgeDist;
  }
  return minEdgeDist;
}

export function isPointOnRoad(x: number, z: number, extraMargin = 0): boolean {
  return distanceToRoadEdge(x, z) < extraMargin;
}

export const INTERACT_SPOTS: InteractSpot[] = [
  {
    id: 'hamra_cafe',
    kind: 'cafe',
    x: -54,
    z: 33,
    radius: 4.5,
    nameAr: 'مقهى الروضة - الحمرا',
    nameEn: 'Rawda Café - Hamra',
  },
  {
    id: 'raouche_bakery',
    kind: 'cafe',
    x: -124,
    z: 108,
    radius: 4.5,
    nameAr: 'فرن الروشة',
    nameEn: 'Raouche Manoushe Bakery',
  },
  {
    id: 'beirut_garage',
    kind: 'garage',
    x: -16,
    z: 35,
    radius: 5.5,
    nameAr: 'معرض سيارات بيروت',
    nameEn: 'Beirut Motors Garage',
  },
  {
    id: 'achrafieh_garage',
    kind: 'garage',
    x: 80,
    z: 110,
    radius: 5.5,
    nameAr: 'كراج الأشرفية',
    nameEn: 'Achrafieh Motors Garage',
  },
  {
    id: 'beirut_armory',
    kind: 'weapon_shop',
    x: -46,
    z: -20,
    radius: 7.4,
    nameAr: 'متجر أسلحة بيروت (شراء وتجهيز)',
    nameEn: 'Beirut Armory Shop',
  },
  {
    id: 'police_hq_desk',
    kind: 'police_station',
    x: 34,
    z: -78,
    radius: 4.5,
    nameAr: 'مركز شرطة بيروت الرئيسي',
    nameEn: 'Beirut Police HQ',
  },
  {
    id: 'corniche_gas',
    kind: 'gas_station',
    x: -122,
    z: -32,
    radius: 6.5,
    nameAr: 'محطة وقود الكورنيش',
    nameEn: 'Corniche Fuel & Repair',
  },
  {
    id: 'east_gas',
    kind: 'gas_station',
    x: 108,
    z: 114,
    radius: 6.5,
    nameAr: 'محطة وقود الشرقية',
    nameEn: 'Eastern Ring Fuel Station',
  },
  {
    id: 'mission_hamra',
    kind: 'mission_board',
    x: -35,
    z: 30,
    radius: 4.5,
    nameAr: 'نقطة مهام الحمرا',
    nameEn: 'Hamra Mission Point',
  },
  {
    id: 'mission_park',
    kind: 'mission_board',
    x: -36,
    z: 114,
    radius: 4.5,
    nameAr: 'نقطة مهام حديقة الصنائع',
    nameEn: 'Sanayeh Park Collectibles',
  },
  {
    id: 'mission_corniche',
    kind: 'mission_board',
    x: -150,
    z: 12,
    radius: 4.5,
    nameAr: 'نقطة سباق الكورنيش',
    nameEn: 'Corniche Race Start',
  },
  {
    id: 'mission_downtown',
    kind: 'mission_board',
    x: 14,
    z: -108,
    radius: 4.5,
    nameAr: 'نقطة عمليات وسط البلد',
    nameEn: 'Downtown Heist Contact',
  },
  {
    id: 'mission_mountain',
    kind: 'mission_board',
    x: 108,
    z: 32,
    radius: 4.5,
    nameAr: 'انطلاق طريق الجبل',
    nameEn: 'Mountain Climb Start',
  },
  {
    id: 'mission_gang_marina',
    kind: 'mission_board',
    x: -55,
    z: -175,
    radius: 4.8,
    nameAr: 'نقطة مواجهة عصابة المرفأ',
    nameEn: 'Harbor Syndicate Turf Op',
  },
  {
    id: 'verdun_showroom',
    kind: 'garage',
    x: -36,
    z: 252,
    radius: 5.5,
    nameAr: 'صالة فيراري وبورش - فردان',
    nameEn: 'Verdun Supercar Showroom',
  },
  {
    id: 'mission_supercar_tour',
    kind: 'mission_board',
    x: -106,
    z: 252,
    radius: 5.0,
    nameAr: 'سباق السوبركار الكبير - فردان',
    nameEn: 'Beirut Supercar Grand Tour',
  },
  {
    id: 'grand_casino',
    kind: 'casino',
    x: -545,
    z: -245,
    radius: 6.5,
    nameAr: 'كازينو بيروت الكبير — دخول وألعاب',
    nameEn: 'Grand Beirut Casino — Tables & Wheel',
  },
  {
    id: 'jounieh_garage',
    kind: 'garage',
    x: -452,
    z: -234,
    radius: 5.5,
    nameAr: 'معرض سيارات جونيه',
    nameEn: 'Jounieh Waterfront Motors',
  },
  {
    id: 'jounieh_cafe',
    kind: 'cafe',
    x: -395,
    z: -298,
    radius: 4.5,
    nameAr: 'مقهى خليج جونيه',
    nameEn: 'Jounieh Bay Café',
  },
  {
    id: 'jounieh_police_desk',
    kind: 'police_station',
    x: -468,
    z: -169,
    radius: 5.0,
    nameAr: 'مخفر شرطة جونية (دخول)',
    nameEn: 'Jounieh Police HQ (Enter)',
  },
  {
    id: 'jounieh_gas',
    kind: 'gas_station',
    x: -468,
    z: 25,
    radius: 6.5,
    nameAr: 'محطة وقود جونيه',
    nameEn: 'Jounieh Fuel & Repair',
  },
  {
    id: 'airport_gas',
    kind: 'gas_station',
    x: -135,
    z: 455,
    radius: 6.5,
    nameAr: 'محطة وقود وصيانة المطار',
    nameEn: 'Airport Ground Fuel & Service',
  },
  {
    id: 'mission_jounieh',
    kind: 'mission_board',
    x: -468,
    z: -206,
    radius: 5.0,
    nameAr: 'نقطة مهام جونيه والكازينو',
    nameEn: 'Jounieh & Casino Mission Point',
  },
  {
    id: 'mission_airport',
    kind: 'mission_board',
    x: -85,
    z: 390,
    radius: 5.0,
    nameAr: 'نقطة عمليات مطار بيروت الدولي',
    nameEn: 'Beirut Airport Operations',
  },
  {
    id: 'beach_cafe',
    kind: 'cafe',
    x: -178,
    z: 235,
    radius: 4.8,
    nameAr: 'مقهى شاطئ الرملة البيضاء',
    nameEn: 'Ramlet al-Bayda Beach Café',
  },
  {
    id: 'moto_garage',
    kind: 'garage',
    x: -168,
    z: 192,
    radius: 5.2,
    nameAr: 'معرض الدراجات النارية - الكورنيش',
    nameEn: 'Beirut Moto & Coastal Garage',
  },
  {
    id: 'mission_beach_moto',
    kind: 'mission_board',
    x: -178,
    z: 204,
    radius: 4.8,
    nameAr: 'سباق دراجات الشاطئ والكورنيش',
    nameEn: 'Beachfront Moto Sprint Start',
  },
  {
    id: 'mission_prison',
    kind: 'mission_board',
    x: 142,
    z: 215,
    radius: 4.8,
    nameAr: 'نقطة عمليات السجن المركزي',
    nameEn: 'Central Prison Sector Op',
  },
  {
    id: 'military_armory',
    kind: 'weapon_shop',
    x: -404,
    z: 228,
    radius: 6.2,
    nameAr: 'مستودع تسليح القاعدة العسكرية',
    nameEn: 'Military Base Armory Depot',
  },
  {
    id: 'military_garage',
    kind: 'garage',
    x: -404,
    z: 325,
    radius: 5.8,
    nameAr: 'كراج الآليات العسكرية والمروحيات',
    nameEn: 'Military Motor Pool Garage',
  },
  {
    id: 'mission_military',
    kind: 'mission_board',
    x: -418,
    z: 184,
    radius: 5.0,
    nameAr: 'مهمة استطلاع القاعدة الجوية العسكرية',
    nameEn: 'Military Airbase Intel Op',
  },
  // Hospital, Supermarkets, Courthouse, Intelligence HQ/Outpost & Harbor Docks
  {
    id: 'beirut_hospital',
    kind: 'hospital',
    x: 80,
    z: -16,
    radius: 6.5,
    nameAr: 'مستشفى بيروت الطبي - الطوارئ ($20)',
    nameEn: 'Beirut Medical Center ER ($20)',
  },
  {
    id: 'hamra_supermarket',
    kind: 'store',
    x: -38,
    z: 70,
    radius: 6.2,
    nameAr: 'سوبرماركت الحمرا (شراء / سرقة)',
    nameEn: 'Hamra Hypermarket (Shop / Rob)',
  },
  {
    id: 'downtown_supermarket',
    kind: 'store',
    x: -36,
    z: -148,
    radius: 6.2,
    nameAr: 'سوق ومتجر وسط بيروت',
    nameEn: 'Downtown Market & Goods',
  },
  {
    id: 'jounieh_supermarket',
    kind: 'store',
    x: -468,
    z: -20,
    radius: 6.2,
    nameAr: 'سوبرماركت خليج جونيه',
    nameEn: 'Jounieh Waterfront Market',
  },
  {
    id: 'mountain_courthouse',
    kind: 'courthouse',
    x: 255,
    z: -166,
    radius: 6.5,
    nameAr: 'قصر العدل الجبلي (دخول القاعة)',
    nameEn: 'Mountain Courthouse (Enter Hall)',
  },
  {
    id: 'intel_hq_spot',
    kind: 'intel',
    x: 92,
    z: -205,
    radius: 6.5,
    nameAr: 'مقر المخابرات والاستخبارات الرئيسي',
    nameEn: 'Strategic Intelligence HQ',
  },
  {
    id: 'intel_outpost_spot',
    kind: 'intel',
    x: -535,
    z: 10,
    radius: 5.8,
    nameAr: 'مركز العمليات الاستخباراتي الفرعي',
    nameEn: 'Regional Intelligence Facility',
  },
  {
    id: 'beirut_harbor_dock',
    kind: 'dock',
    x: -188,
    z: -235,
    radius: 6.0,
    nameAr: 'مرفأ بيروت للقوارب والسفن',
    nameEn: 'Beirut Marina Boat Harbor',
  },
  {
    id: 'jounieh_harbor_dock',
    kind: 'dock',
    x: -316,
    z: -175,
    radius: 6.0,
    nameAr: 'رصيف سفن خليج جونيه',
    nameEn: 'Jounieh Bay Ship Pier',
  },
  {
    id: 'mission_hospital',
    kind: 'mission_board',
    x: 74,
    z: -6,
    radius: 4.8,
    nameAr: 'مهمة إسعاف الطوارئ السريع',
    nameEn: 'Hospital Emergency Ambulance Op',
  },
  {
    id: 'mission_courthouse',
    kind: 'mission_board',
    x: 245,
    z: -158,
    radius: 5.0,
    nameAr: 'عملية ملفات قصر العدل الجبلي',
    nameEn: 'Courthouse Evidence Op',
  },
  {
    id: 'mission_harbor',
    kind: 'mission_board',
    x: -182,
    z: -205,
    radius: 5.0,
    nameAr: 'مهام القوارب والمرفأ البحري',
    nameEn: 'Harbor & Naval Ops Board',
  },
  {
    id: 'mission_intel',
    kind: 'mission_board',
    x: 76,
    z: -204,
    radius: 5.0,
    nameAr: 'عمليات المخابرات والمقاتلات',
    nameEn: 'Intelligence & Jet Ops Board',
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'hamra_express',
    category: 'delivery',
    reward: 350,
    timeLimit: 80,
    unlockAfterCompleted: 0,
    startPos: { x: -35, z: 30 },
    checkpoints: [
      {
        x: -140,
        z: 20,
        radius: 9,
        labelAr: 'توجّه غرباً نحو تقاطع الكورنيش',
        labelEn: 'Head west to the Corniche junction',
      },
      {
        x: -140,
        z: -120,
        radius: 9,
        labelAr: 'انعطف شمالاً على الكورنيش نحو وسط بيروت',
        labelEn: 'Drive north along the Corniche toward Downtown',
      },
      {
        x: 0,
        z: -120,
        radius: 10,
        labelAr: 'سلّم المخططات عند برج الساعة في وسط بيروت',
        labelEn: 'Deliver blueprints at Downtown Clock Tower',
      },
    ],
  },
  {
    id: 'corniche_sprint',
    category: 'race',
    reward: 550,
    timeLimit: 90,
    unlockAfterCompleted: 0,
    startPos: { x: -150, z: 12 },
    requiresCar: true,
    isRace: true,
    checkpoints: [
      {
        x: -140,
        z: 135,
        radius: 10,
        labelAr: 'انطلق جنوباً نحو صخرة الروشة',
        labelEn: 'Sprint south past Raouche Rocks',
      },
      {
        x: -140,
        z: 225,
        radius: 10,
        labelAr: 'التف عند نهاية الكورنيش الجنوبية',
        labelEn: 'Loop around the Southern Corniche turn',
      },
      {
        x: -140,
        z: -95,
        radius: 10,
        labelAr: 'تجاوز المنافس باتجاه وسط البحر',
        labelEn: 'Overtake your rival heading north',
      },
      {
        x: -140,
        z: -235,
        radius: 12,
        labelAr: 'خط النهاية عند مارينا بيروت!',
        labelEn: 'Cross the finish line at Beirut Marina!',
      },
    ],
  },
  {
    id: 'beirut_collectors',
    category: 'collect',
    reward: 650,
    timeLimit: 140,
    unlockAfterCompleted: 0,
    startPos: { x: -36, z: 114 },
    checkpoints: [
      {
        x: -36,
        z: 138,
        radius: 5.5,
        isCollectible: true,
        labelAr: 'التقط الحقيبة الأولى بجانب نافورة حديقة الصنائع',
        labelEn: 'Collect briefcase #1 by Sanayeh Park fountain',
      },
      {
        x: -154,
        z: 65,
        radius: 6,
        isCollectible: true,
        labelAr: 'التقط الحقيبة الثانية على ممشى الكورنيش',
        labelEn: 'Collect briefcase #2 along the Corniche promenade',
      },
      {
        x: -12,
        z: -142,
        radius: 6.5,
        isCollectible: true,
        labelAr: 'التقط الحقيبة الثالثة قرب برج الساعة في وسط البلد',
        labelEn: 'Collect briefcase #3 beside Downtown Clock Tower',
      },
      {
        x: -162,
        z: -235,
        radius: 6.5,
        isCollectible: true,
        labelAr: 'التقط الحقيبة الرابعة على مدخل رصيف مارينا بيروت',
        labelEn: 'Collect briefcase #4 at Beirut Marina pier entrance',
      },
      {
        x: 65,
        z: 136,
        radius: 7,
        isCollectible: true,
        labelAr: 'التقط الحقيبة الخامسة والأخيرة في أحياء الأشرفية',
        labelEn: 'Collect the final briefcase #5 in Achrafieh',
      },
    ],
  },
  {
    id: 'service_hustle',
    category: 'driving',
    reward: 480,
    timeLimit: 105,
    unlockAfterCompleted: 0,
    repeatable: true,
    startPos: { x: -35, z: 30 },
    requiresCar: true,
    checkpoints: [
      {
        x: -72,
        z: 20,
        radius: 9,
        labelAr: 'اصطحب الراكب الأول من شارع الحمرا',
        labelEn: 'Pick up passenger #1 on Hamra Street',
      },
      {
        x: -140,
        z: 100,
        radius: 10,
        labelAr: 'أوصل الراكب إلى الكورنيش والروشة',
        labelEn: 'Drop off at Corniche & Raouche',
      },
      {
        x: 65,
        z: 175,
        radius: 10,
        labelAr: 'اصطحب الراكب الثاني من الجميزة والأشرفية',
        labelEn: 'Pick up passenger #2 in Gemmayzeh',
      },
      {
        x: 0,
        z: -245,
        radius: 11,
        labelAr: 'أوصل الراكب الأخير إلى مارينا بيروت',
        labelEn: 'Drop off at Beirut Marina promenade',
      },
    ],
  },
  {
    id: 'mountain_climb',
    category: 'driving',
    reward: 700,
    timeLimit: 95,
    unlockAfterCompleted: 1,
    startPos: { x: 108, z: 32 },
    requiresCar: true,
    checkpoints: [
      {
        x: 132,
        z: 24,
        radius: 10,
        labelAr: 'ادخل طريق الجبل شرقاً',
        labelEn: 'Enter the Eastern Mountain Road',
      },
      {
        x: 195,
        z: 50,
        radius: 10,
        labelAr: 'اصعد المنعطف الأول نحو التلال',
        labelEn: 'Climb the first hillside switchback',
      },
      {
        x: 245,
        z: -10,
        radius: 10,
        labelAr: 'تابع الصعود عبر غابات الصنوبر',
        labelEn: 'Push through the pine ridge curve',
      },
      {
        x: 292,
        z: -55,
        radius: 12,
        labelAr: 'وصل إلى مطل بيروت البانورامي!',
        labelEn: 'Reach the Beirut Panorama Overlook!',
      },
    ],
  },
  {
    id: 'downtown_heist',
    category: 'robbery',
    reward: 1200,
    timeLimit: 95,
    unlockAfterCompleted: 1,
    startPos: { x: 14, z: -108 },
    checkpoints: [
      {
        x: -24,
        z: -120,
        radius: 8,
        labelAr: 'توجّه إلى خزنة وسط البلد الوهمية',
        labelEn: 'Infiltrate the Downtown Vault entrance',
        triggerWanted: 3,
      },
      {
        x: 65,
        z: -120,
        radius: 10,
        labelAr: 'اهرب شرقاً من دوريات الـ3 نجوم!',
        labelEn: 'Break east away from the 3-star patrols!',
      },
      {
        x: 65,
        z: 100,
        radius: 10,
        labelAr: 'اخترق أحياء الأشرفية جنوباً',
        labelEn: 'Cut south through Achrafieh streets',
      },
      {
        x: 92,
        z: 175,
        radius: 11,
        labelAr: 'وصل إلى الملاذ الآمن في الجميزة!',
        labelEn: 'Reach the Gemmayzeh safehouse!',
      },
    ],
  },
  {
    id: 'marina_recovery',
    category: 'story',
    reward: 950,
    timeLimit: 110,
    unlockAfterCompleted: 2,
    startPos: { x: -35, z: 30 },
    spawnHostilesAtStep: 0,
    checkpoints: [
      {
        x: -72,
        z: -245,
        radius: 12,
        labelAr: 'اذهب إلى مارينا بيروت واستعد السيارة من الحراس',
        labelEn: 'Head to Beirut Marina and clear the armed guards',
        triggerWanted: 2,
      },
      {
        x: -72,
        z: -50,
        radius: 10,
        labelAr: 'قد السيارة المسروقة جنوباً نحو الحمرا',
        labelEn: 'Drive the recovered vehicle south toward Hamra',
      },
      {
        x: -16,
        z: 35,
        radius: 10,
        labelAr: 'أدخل السيارة إلى معرض بيروت!',
        labelEn: 'Deliver the coupe to Beirut Motors Garage!',
      },
    ],
  },
  {
    id: 'gang_marina_clash',
    category: 'gang',
    reward: 1100,
    timeLimit: 120,
    unlockAfterCompleted: 0,
    startPos: { x: -55, z: -182 },
    gangId: 'marina_syndicate',
    checkpoints: [
      {
        x: -36,
        z: -216,
        radius: 10,
        labelAr: 'ادخل معقل عصابة المرفأ الحمراء في شمال المارينا',
        labelEn: 'Enter the Red Harbor Syndicate stronghold in North Marina',
      },
      {
        x: -112,
        z: -218,
        radius: 10,
        labelAr: 'استولِ على الهليكوبتر أو السيارة واهرب من كمين العصابة',
        labelEn: 'Break out via the Marina Helipad or escape south',
        triggerWanted: 2,
      },
      {
        x: -35,
        z: 30,
        radius: 11,
        labelAr: 'وصل إلى نقطة الأمان في شارع الحمرا!',
        labelEn: 'Reach the Hamra safehouse!',
      },
    ],
  },
  {
    id: 'gang_achrafieh_raid',
    category: 'gang',
    reward: 1350,
    timeLimit: 125,
    unlockAfterCompleted: 1,
    startPos: { x: 80, z: 110 },
    gangId: 'east_falcons',
    checkpoints: [
      {
        x: 90,
        z: 145,
        radius: 10,
        isCollectible: true,
        labelAr: 'استعد حقيبة الأموال من ساحة صقور الأشرفية',
        labelEn: 'Recover the cash briefcase from Eastside Falcons plaza',
      },
      {
        x: -102,
        z: 202,
        radius: 11,
        isCollectible: true,
        labelAr: 'انتزع الحقيبة الثانية من منطقة ذئاب الكورنيش',
        labelEn: 'Intercept briefcase #2 in Corniche Wolves turf',
        triggerWanted: 3,
      },
      {
        x: 280,
        z: -68,
        radius: 13,
        labelAr: 'اهرب إلى مهبط الجبل البانورامي بالسيارة أو الهليكوبتر!',
        labelEn: 'Escape to Mountain Panorama Helipad by car or chopper!',
      },
    ],
  },
  {
    id: 'supercar_grand_tour',
    category: 'race',
    reward: 1600,
    timeLimit: 115,
    unlockAfterCompleted: 0,
    startPos: { x: -106, z: 252 },
    requiresCar: true,
    isRace: true,
    checkpoints: [
      {
        x: -142,
        z: 315,
        radius: 11,
        labelAr: 'انطلق عبر بوليفار فردان نحو الطريق السريع الجنوبي',
        labelEn: 'Launch onto Southern Beirut Ring Highway',
      },
      {
        x: 122,
        z: 315,
        radius: 11,
        labelAr: 'اضغط بأقصى سرعة شرقاً نحو الطريق الدائري الشرقي',
        labelEn: 'Full throttle east to the Eastern Ring Highway',
      },
      {
        x: 122,
        z: -315,
        radius: 11,
        labelAr: 'تجاوز المنافس على الطريق السريع حتى خليج سوليدير الشمالي',
        labelEn: 'Sprint north all the way to Solidere Marina Bay',
      },
      {
        x: -142,
        z: -315,
        radius: 12,
        labelAr: 'انعطف نحو الكورنيش البحري باتجاه الوسط',
        labelEn: 'Sweep west onto the Coastal Corniche',
      },
      {
        x: 0,
        z: -120,
        radius: 12,
        labelAr: 'خط النهاية في ساحة برج الساعة بوسط بيروت!',
        labelEn: 'Finish line at Downtown Clock Tower Plaza!',
      },
    ],
  },
  {
    id: 'five_star_heat',
    category: 'chase',
    reward: 1500,
    timeLimit: 105,
    unlockAfterCompleted: 3,
    startPos: { x: 14, z: -108 },
    wantedStars: 5,
    checkpoints: [
      {
        x: -140,
        z: -120,
        radius: 11,
        labelAr: 'تجنّب مدرعات التدخل السريع نحو الكورنيش',
        labelEn: 'Break west toward the Corniche past tactical units',
      },
      {
        x: -140,
        z: 175,
        radius: 11,
        labelAr: 'اتجه جنوباً بأقصى سرعة عبر الروشة',
        labelEn: 'Push full throttle south along Raouche',
      },
      {
        x: 120,
        z: 175,
        radius: 11,
        labelAr: 'اعبر نحو الطريق الشرقي الدائري',
        labelEn: 'Cut across to the Eastern Ring Road',
      },
      {
        x: 292,
        z: -55,
        radius: 13,
        labelAr: 'اصعد الجبل وتخلص من ملاحقة الـ5 نجوم!',
        labelEn: 'Climb to the Mountain Overlook to shake 5-star heat!',
      },
    ],
  },
  {
    id: 'beirut_finale',
    category: 'story',
    reward: 2200,
    timeLimit: 135,
    unlockAfterCompleted: 4,
    startPos: { x: -35, z: 30 },
    requiresCar: true,
    spawnHostilesAtStep: 0,
    checkpoints: [
      {
        x: 0,
        z: -245,
        radius: 11,
        labelAr: 'استلم الحقيبة الأخيرة من رصيف المارينا',
        labelEn: 'Seize the final briefcase at Beirut Marina pier',
        triggerWanted: 4,
      },
      {
        x: 0,
        z: -120,
        radius: 11,
        labelAr: 'اخترق حاجز وسط بيروت تحت المطاردة',
        labelEn: 'Punch through Downtown under 4-star pursuit',
      },
      {
        x: 120,
        z: 20,
        radius: 11,
        labelAr: 'توجّه إلى مدخل طريق الجبل الشرقي',
        labelEn: 'Hit the Eastern Mountain highway entrance',
        triggerWanted: 5,
      },
      {
        x: 292,
        z: -55,
        radius: 13,
        labelAr: 'أنهِ القصة في مطل بيروت البانورامي!',
        labelEn: 'Complete the finale at Beirut Mountain Overlook!',
      },
    ],
  },
  {
    id: 'bridge_jounieh_run',
    category: 'race',
    reward: 1150,
    timeLimit: 110,
    unlockAfterCompleted: 0,
    startPos: { x: -142, z: -245 },
    requiresCar: true,
    isRace: true,
    checkpoints: [
      {
        x: -165,
        z: -315,
        radius: 10,
        labelAr: 'اصعد مدخل الجسر الكبير نحو الغرب',
        labelEn: 'Enter the Grand Bay Bridge heading west',
      },
      {
        x: -255,
        z: -315,
        radius: 11,
        labelAr: 'اعبر قمة الجسر المعلّق فوق خليج بيروت',
        labelEn: 'Sprint across the suspension bridge crest',
      },
      {
        x: -360,
        z: -315,
        radius: 10,
        labelAr: 'ادخل مدينة جونيه الساحلية الجديدة',
        labelEn: 'Arrive in New Jounieh coastal avenue',
      },
      {
        x: -505,
        z: -220,
        radius: 11,
        labelAr: 'توجّه على بوليفار الكازينو البحري',
        labelEn: 'Sweep along Casino Waterfront Boulevard',
      },
      {
        x: -545,
        z: -245,
        radius: 12,
        labelAr: 'خط النهاية أمام مدخل كازينو بيروت الكبير!',
        labelEn: 'Finish at Grand Beirut Casino forecourt!',
      },
    ],
  },
  {
    id: 'casino_vip_escape',
    category: 'robbery',
    reward: 1650,
    timeLimit: 125,
    unlockAfterCompleted: 1,
    startPos: { x: -468, z: -206 },
    checkpoints: [
      {
        x: -545,
        z: -268,
        radius: 7.5,
        isCollectible: true,
        labelAr: 'ادخل قاعة الكازينو الكبرى واستلم حقيبة الـ VIP',
        labelEn: 'Enter the Grand Casino hall and grab the VIP case',
        triggerWanted: 3,
      },
      {
        x: -360,
        z: -315,
        radius: 11,
        labelAr: 'اهرب شرقاً عبر شوارع جونيه نحو الجسر المعلّق!',
        labelEn: 'Break east through Jounieh toward the Bay Bridge!',
      },
      {
        x: -142,
        z: -315,
        radius: 11,
        labelAr: 'اعبر الجسر عائداً إلى مارينا بيروت وسط المطاردة',
        labelEn: 'Cross the bridge back to Beirut Marina under pursuit',
      },
      {
        x: -112,
        z: -14,
        radius: 12,
        labelAr: 'وصل إلى مهبط الحمرا والكورنيش لإخفاء الشحنة!',
        labelEn: 'Reach Hamra-Corniche Helipad to secure the stash!',
      },
    ],
  },
  {
    id: 'airport_skyline_op',
    category: 'story',
    reward: 1900,
    timeLimit: 140,
    unlockAfterCompleted: 1,
    startPos: { x: -85, z: 390 },
    checkpoints: [
      {
        x: -10,
        z: 500,
        radius: 11,
        isCollectible: true,
        labelAr: 'التقط حقيبة الشحنة الجوية من مدرج مطار بيروت الدولي',
        labelEn: 'Collect the air-freight briefcase on Beirut Airport Runway',
        triggerWanted: 3,
      },
      {
        x: -145,
        z: 490,
        radius: 11,
        labelAr: 'اركب الهليكوبتر من مهبط المطار أو انطلق بأقصى سرعة',
        labelEn: 'Board the chopper at Airport Helipad or speed north',
      },
      {
        x: -468,
        z: -80,
        radius: 14,
        labelAr: 'حلّق أو قد السيارة إلى مهبط مدينة جونيه والكازينو!',
        labelEn: 'Fly or drive across the bay to Jounieh Helipad!',
      },
    ],
  },
  {
    id: 'beach_moto_rush',
    category: 'race',
    reward: 850,
    timeLimit: 95,
    unlockAfterCompleted: 0,
    startPos: { x: -178, z: 204 },
    requiresCar: true,
    isRace: true,
    checkpoints: [
      {
        x: -182,
        z: 315,
        radius: 10,
        labelAr: 'انطلق جنوباً على بوليفار شاطئ الرملة البيضاء',
        labelEn: 'Launch south along Ramlet al-Bayda Beach Drive',
      },
      {
        x: -142,
        z: 175,
        radius: 10,
        labelAr: 'انعطف عبر الكورنيش نحو الروشة',
        labelEn: 'Sweep back onto the Corniche toward Raouche',
      },
      {
        x: -142,
        z: -20,
        radius: 11,
        labelAr: 'اقطع الكورنيش شمالاً بأقصى سرعة',
        labelEn: 'Full throttle north along the waterfront',
      },
      {
        x: -182,
        z: 235,
        radius: 12,
        labelAr: 'خط النهاية عند مقهى شاطئ الرملة البيضاء!',
        labelEn: 'Finish at Ramlet al-Bayda Beach Café!',
      },
    ],
  },
  {
    id: 'prison_perimeter_break',
    category: 'story',
    reward: 1350,
    timeLimit: 115,
    unlockAfterCompleted: 0,
    startPos: { x: 142, z: 215 },
    checkpoints: [
      {
        x: 190,
        z: 215,
        radius: 9,
        isCollectible: true,
        labelAr: 'ادخل الباحة الداخلية للسجن المركزي والتقط ملف السجين السري',
        labelEn: 'Enter the Central Prison courtyard and grab the secret dossier',
        triggerWanted: 3,
      },
      {
        x: 260,
        z: 276,
        radius: 10,
        labelAr: 'اخترق الطوق الجنوبي حول أسوار وأبراج المراقبة',
        labelEn: 'Break out past the south prison watchtowers',
      },
      {
        x: 122,
        z: 175,
        radius: 11,
        labelAr: 'عد إلى الطريق الدائري الشرقي واهرب من الدوريات',
        labelEn: 'Reach the Eastern Ring Highway and shake patrols',
      },
      {
        x: 80,
        z: 110,
        radius: 12,
        labelAr: 'وصل إلى كراج الأشرفية لإتمام العملية!',
        labelEn: 'Reach Achrafieh Motors to complete the op!',
      },
    ],
  },
  {
    id: 'military_jet_intel',
    category: 'robbery',
    reward: 2100,
    timeLimit: 145,
    unlockAfterCompleted: 1,
    startPos: { x: -418, z: 184 },
    checkpoints: [
      {
        x: -518,
        z: 350,
        radius: 11,
        isCollectible: true,
        labelAr: 'تسلّل إلى حظائر الطائرات الحربية واستولِ على بيانات المقاتلات',
        labelEn: 'Infiltrate the military hangars and grab fighter flight data',
        triggerWanted: 4,
      },
      {
        x: -565,
        z: 225,
        radius: 12,
        labelAr: 'اندفع شمالاً عبر المدرج العسكري على متن آلية أو مروحية',
        labelEn: 'Sprint north along the Military Runway',
      },
      {
        x: -430,
        z: 95,
        radius: 11,
        labelAr: 'اعبر الجسر العسكري عائداً إلى مدينة جونيه',
        labelEn: 'Cross the Military Causeway Bridge into New Jounieh',
      },
      {
        x: -468,
        z: -80,
        radius: 13,
        labelAr: 'وصل إلى مهبط جونيه والكازينو بأمان!',
        labelEn: 'Reach Jounieh Helipad safely!',
      },
    ],
  },
  {
    id: 'hospital_emergency_run',
    category: 'driving',
    reward: 720,
    timeLimit: 100,
    unlockAfterCompleted: 0,
    repeatable: true,
    startPos: { x: 74, z: -6 },
    requiresCar: true,
    checkpoints: [
      {
        x: -54,
        z: 20,
        radius: 11,
        labelAr: 'استجب لبلاغ الطوارئ في شارع الحمرا بسيارة الإسعاف',
        labelEn: 'Respond to emergency call on Hamra Street',
      },
      {
        x: -142,
        z: 100,
        radius: 11,
        labelAr: 'انقل المصاب بسرعة عبر تقاطع الكورنيش والروشة',
        labelEn: 'Rush patient past Corniche & Raouche',
      },
      {
        x: 75,
        z: -16,
        radius: 12,
        labelAr: 'عد إلى مدخل الطوارئ في مستشفى بيروت الطبي!',
        labelEn: 'Return to Beirut Medical Center ER bay!',
      },
    ],
  },
  {
    id: 'supermarket_supply_run',
    category: 'side',
    reward: 540,
    timeLimit: 115,
    unlockAfterCompleted: 0,
    repeatable: true,
    startPos: { x: -38, z: 70 },
    requiresCar: true,
    checkpoints: [
      {
        x: -36,
        z: -148,
        radius: 11,
        labelAr: 'سلّم التموين إلى سوبرماركت وسط بيروت',
        labelEn: 'Deliver supplies to Downtown Market',
      },
      {
        x: -468,
        z: -20,
        radius: 12,
        labelAr: 'اعبر الجسر وسلّم الشحنة إلى سوبرماركت جونيه',
        labelEn: 'Cross the bay bridge to Jounieh Waterfront Market',
      },
      {
        x: -38,
        z: 70,
        radius: 12,
        labelAr: 'عد بالإيصال إلى سوبرماركت الحمرا!',
        labelEn: 'Return receipt to Hamra Hypermarket!',
      },
    ],
  },
  {
    id: 'store_heist_escape',
    category: 'theft',
    reward: 980,
    timeLimit: 95,
    unlockAfterCompleted: 0,
    repeatable: true,
    startPos: { x: -38, z: 70 },
    checkpoints: [
      {
        x: -38,
        z: 76,
        radius: 6.5,
        isCollectible: true,
        labelAr: 'اسرق الخزنة النقدية داخل سوبرماركت الحمرا',
        labelEn: 'Rob the cash register inside Hamra Hypermarket',
        triggerWanted: 2,
      },
      {
        x: -142,
        z: -50,
        radius: 11,
        labelAr: 'اهرب من دوريات الشرطة باتجاه الكورنيش',
        labelEn: 'Break away from patrol cars toward the Corniche',
      },
      {
        x: -102,
        z: 202,
        radius: 12,
        labelAr: 'وصل إلى نقطة التخفي قرب فردان والروشة!',
        labelEn: 'Reach the Verdun drop point safely!',
      },
    ],
  },
  {
    id: 'courthouse_evidence_op',
    category: 'special',
    reward: 1450,
    timeLimit: 130,
    unlockAfterCompleted: 0,
    startPos: { x: 245, z: -158 },
    checkpoints: [
      {
        x: 255,
        z: -178,
        radius: 8,
        isCollectible: true,
        labelAr: 'ادخل قاعة قصر العدل الجبلي والتقط الملف السري المختوم',
        labelEn: 'Enter the Mountain Courthouse hall and secure the sealed dossier',
        triggerWanted: 3,
      },
      {
        x: 245,
        z: -10,
        radius: 11,
        labelAr: 'انزل عبر الطريق الجبلي متفادياً الدوريات',
        labelEn: 'Descend the mountain spur road past patrols',
      },
      {
        x: 92,
        z: -205,
        radius: 12,
        labelAr: 'سلّم الأدلة إلى مقر الاستخبارات الرئيسي!',
        labelEn: 'Deliver evidence to Strategic Intelligence HQ!',
      },
    ],
  },
  {
    id: 'mountain_villas_patrol',
    category: 'side',
    reward: 680,
    timeLimit: 120,
    unlockAfterCompleted: 0,
    repeatable: true,
    startPos: { x: 108, z: 32 },
    requiresCar: true,
    checkpoints: [
      {
        x: 225,
        z: 96,
        radius: 12,
        labelAr: 'زر بيت الجبل الجنوبي الأول على طريق الأرز',
        labelEn: 'Check in at Cedar South Mountain Villa #1',
      },
      {
        x: 285,
        z: 86,
        radius: 12,
        labelAr: 'اصعد إلى فيلا التلة الشرقية #2',
        labelEn: 'Climb to Pine Crest Villa #2',
      },
      {
        x: 345,
        z: -106,
        radius: 12,
        labelAr: 'اعبر إلى بيوت الجبل الشمالية #3',
        labelEn: 'Cross to Ridge East Villa #3',
      },
      {
        x: 365,
        z: -176,
        radius: 13,
        labelAr: 'اختتم الجولة عند الفيلا العليا المطلة على الساحل!',
        labelEn: 'Finish tour at Summit North Mountain Villa #4!',
      },
    ],
  },
  {
    id: 'harbor_smuggler_chase',
    category: 'chase',
    reward: 1300,
    timeLimit: 125,
    unlockAfterCompleted: 0,
    requiredVehicle: 'boat',
    startPos: { x: -182, z: -205 },
    checkpoints: [
      {
        x: -245,
        z: -245,
        radius: 16,
        labelAr: 'اركب القارب السريع من الرصيف واعترض مسار المهربين',
        labelEn: 'Board a boat from the pier and intercept the sea route',
      },
      {
        x: -290,
        z: -185,
        radius: 16,
        isCollectible: true,
        labelAr: 'التقط شحنة البحر قرب رصيف خليج جونيه',
        labelEn: 'Seize the floating cargo off Jounieh Bay pier',
        triggerWanted: 2,
      },
      {
        x: -255,
        z: 40,
        radius: 18,
        labelAr: 'اندفع بالقارب جنوباً عبر المياه المفتوحة',
        labelEn: 'Speed south across the open bay',
      },
      {
        x: -205,
        z: -205,
        radius: 16,
        labelAr: 'عد بالقارب إلى مرفأ بيروت البحري!',
        labelEn: 'Return to Beirut Marina Boat Harbor!',
      },
    ],
  },
  {
    id: 'bay_yacht_delivery',
    category: 'delivery',
    reward: 880,
    timeLimit: 120,
    unlockAfterCompleted: 0,
    repeatable: true,
    requiredVehicle: 'boat',
    startPos: { x: -188, z: -235 },
    checkpoints: [
      {
        x: -308,
        z: -175,
        radius: 16,
        labelAr: 'أبحر باليخت أو السفينة إلى رصيف خليج جونيه',
        labelEn: 'Sail by yacht or ship to Jounieh Bay Pier',
      },
      {
        x: -260,
        z: 225,
        radius: 18,
        labelAr: 'قم بجولة ساحلية قبالة شاطئ الرملة البيضاء',
        labelEn: 'Cruise south off Ramlet al-Bayda Beach coast',
      },
      {
        x: -205,
        z: -235,
        radius: 16,
        labelAr: 'أعد السفينة إلى رصيف مارينا بيروت!',
        labelEn: 'Dock back at Beirut Marina Pier!',
      },
    ],
  },
  {
    id: 'fighter_jet_airstrike',
    category: 'special',
    reward: 2400,
    timeLimit: 145,
    unlockAfterCompleted: 0,
    requiredVehicle: 'jet',
    startPos: { x: -418, z: 184 },
    checkpoints: [
      {
        x: -565,
        z: 360,
        radius: 18,
        labelAr: 'اركب المقاتلة الحربية على مدرج القاعدة وأقلع نحو السماء',
        labelEn: 'Board a Fighter Jet on the Military Runway and take off',
        triggerWanted: 3,
      },
      {
        x: -360,
        z: -120,
        radius: 36,
        labelAr: 'حلّق فوق الخليج وأطلق الصواريخ نحو الأهداف البحرية',
        labelEn: 'Fly over the bay and test missile salvos offshore',
      },
      {
        x: 255,
        z: -175,
        radius: 40,
        labelAr: 'استعرض فوق قصر العدل الجبلي وسماء بيروت',
        labelEn: 'Perform high-altitude flyby above Mountain Courthouse',
      },
      {
        x: -10,
        z: 560,
        radius: 30,
        labelAr: 'اهبط بسلام على مدرج مطار بيروت الدولي!',
        labelEn: 'Land safely on Beirut International Airport Runway!',
      },
    ],
  },
  {
    id: 'sky_recon_patrol',
    category: 'side',
    reward: 1150,
    timeLimit: 130,
    unlockAfterCompleted: 0,
    repeatable: true,
    requiredVehicle: 'jet',
    startPos: { x: -85, z: 390 },
    checkpoints: [
      {
        x: -140,
        z: 100,
        radius: 38,
        labelAr: 'امسح أجواء الكورنيش والروشة بالمقاتلة',
        labelEn: 'Fly aerial recon pass over Corniche & Raouche',
      },
      {
        x: -480,
        z: -245,
        radius: 40,
        labelAr: 'حلّق فوق كازينو وخليج جونيه',
        labelEn: 'Sweep above Jounieh Bay & Grand Casino',
      },
      {
        x: -565,
        z: 420,
        radius: 32,
        labelAr: 'عد إلى مدرج القاعدة الجوية العسكرية!',
        labelEn: 'Touch down at Military Airbase Runway!',
      },
    ],
  },
  {
    id: 'tank_armor_assault',
    category: 'special',
    reward: 2300,
    timeLimit: 150,
    unlockAfterCompleted: 1,
    requiredVehicle: 'tank',
    startPos: { x: -418, z: 184 },
    wantedStars: 5,
    checkpoints: [
      {
        x: -430,
        z: 115,
        radius: 15,
        labelAr: 'قُد الدبابة المدرعة عبر الجسر العسكري نحو جونيه وسط مطاردة الـ5 نجوم',
        labelEn: 'Roll the battle tank across the Military Causeway under 5-star heat',
      },
      {
        x: -430,
        z: -220,
        radius: 15,
        labelAr: 'اخترق بوليفار جونيه ودمّر الحواجز بمدفع الدبابة',
        labelEn: 'Push through Jounieh Blvd and shell pursuing units',
      },
      {
        x: -255,
        z: -315,
        radius: 16,
        labelAr: 'اعبر الجسر الكبير نحو وسط بيروت',
        labelEn: 'Cross the Grand Bay Bridge back toward Beirut',
      },
      {
        x: 92,
        z: -205,
        radius: 16,
        labelAr: 'أوقف الدبابة في ساحة مقر المخابرات الرئيسي!',
        labelEn: 'Park the tank at Strategic Intelligence HQ plaza!',
      },
    ],
  },
  {
    id: 'intel_hq_breach',
    category: 'story',
    reward: 1950,
    timeLimit: 135,
    unlockAfterCompleted: 1,
    startPos: { x: 76, z: -204 },
    checkpoints: [
      {
        x: 92,
        z: -217,
        radius: 7.5,
        isCollectible: true,
        labelAr: 'ادخل غرفة عمليات مقر المخابرات والتقط القرص المشفّر',
        labelEn: 'Enter Strategic Intelligence HQ ops room and grab the encrypted drive',
        triggerWanted: 4,
      },
      {
        x: -360,
        z: -315,
        radius: 14,
        labelAr: 'انطلق عبر الجسر المعلّق نحو مدينة جونيه',
        labelEn: 'Escape across the Bay Bridge to New Jounieh',
      },
      {
        x: -545,
        z: 10,
        radius: 10,
        labelAr: 'سلّم الشفرة إلى المركز الاستخباراتي الفرعي في جونيه!',
        labelEn: 'Upload the cipher at the Regional Intelligence Facility!',
      },
    ],
  },
  {
    id: 'intel_outpost_survival',
    category: 'survival',
    reward: 2150,
    timeLimit: 0,
    survivalWaveSeconds: 60,
    unlockAfterCompleted: 1,
    repeatable: true,
    wantedStars: 5,
    startPos: { x: -535, z: 10 },
    checkpoints: [
      {
        x: -545,
        z: 10,
        radius: 34,
        labelAr: 'صمد 60 ثانية داخل محيط المركز الاستخباراتي أمام مطاردة الـ5 نجوم والدبابات!',
        labelEn: 'Survive 60s inside the Intelligence Facility perimeter vs 5-star tanks & units!',
      },
    ],
  },
];

export const MISSION_MAP: Record<MissionId, MissionDef> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m]),
) as Record<MissionId, MissionDef>;
