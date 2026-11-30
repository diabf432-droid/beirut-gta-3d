import {
  DistrictId,
  GangZoneDef,
  InteractSpot,
  MissionDef,
  MissionId,
  RoadSegment,
  VehicleSpec,
  VehicleType,
  WeaponId,
  WeaponSpec,
} from './types';

export const WORLD_BOUNDS = {
  minX: -175, // Corniche sea wall promenade
  maxX: 430,  // High Lebanese Cedar mountain ridges
  minZ: -335, // Expanded North Marina / Solidere Bay
  maxZ: 335,  // Expanded South Verdun / Badaro / Raouche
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
  police_cruiser: {
    type: 'police_cruiser',
    maxSpeed: 43,
    accel: 26,
    brake: 34,
    turnSpeed: 2.55,
    grip: 6.8,
    price: 1200,
    defaultColor: 0xf8fafc,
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

export const MOUNTAIN_ROAD_SEGMENTS: RoadSegment[] = [
  { x1: 122, z1: 20, x2: 195, z2: 50, width: 12 },
  { x1: 195, z1: 50, x2: 245, z2: -10, width: 12 },
  { x1: 245, z1: -10, x2: 292, z2: -55, width: 13 },
  { x1: 292, z1: -55, x2: 352, z2: -15, width: 12 },
  { x1: 352, z1: -15, x2: 384, z2: 45, width: 12 },
];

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

const MOUNTAIN_NODE_ELEVATIONS = [0, 8.5, 17.5, 26.0, 34.0, 41.0];

export function groundHeightAt(x: number, z: number): number {
  if (x < -175) {
    const t = smoothstep(-175, -198, x);
    return -5.2 * t;
  }
  if (x <= 130) {
    return 0;
  }

  let h = baseMountainHeight(x, z);

  // Smoothly grade Mountain Switchback Roadbed into the natural mountain terrain
  let bestRoadDist = Infinity;
  let bestRoadElev = h;
  for (let i = 0; i < MOUNTAIN_ROAD_SEGMENTS.length; i++) {
    const seg = MOUNTAIN_ROAD_SEGMENTS[i];
    const { dist, t } = segmentClosestT(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
    if (dist < bestRoadDist) {
      bestRoadDist = dist;
      const e0 = MOUNTAIN_NODE_ELEVATIONS[i];
      const e1 = MOUNTAIN_NODE_ELEVATIONS[i + 1];
      bestRoadElev = e0 + (e1 - e0) * t;
    }
  }
  if (bestRoadDist < 26) {
    const roadBlend = 1 - smoothstep(7.5, 26, bestRoadDist);
    h = h * (1 - roadBlend) + bestRoadElev * roadBlend;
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

  return h;
}

export function getDistrictAt(x: number, z: number): DistrictId {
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
    z: -24,
    radius: 4.5,
    nameAr: 'متجر أسلحة بيروت (داخل المحل)',
    nameEn: 'Beirut Armory Counter',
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
];

export const MISSION_MAP: Record<MissionId, MissionDef> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m]),
) as Record<MissionId, MissionDef>;
