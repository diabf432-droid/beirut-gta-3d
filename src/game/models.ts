import * as THREE from 'three';
import { BeirutTexturePack } from './textures';
import { VehicleType, WeaponId } from './types';
import { VEHICLE_SPECS } from './worldData';

export interface CharacterRig {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  weaponMount: THREE.Group;
  weaponMeshes: Partial<Record<WeaponId, THREE.Group>>;
  muzzleFlash: THREE.Mesh;
  shadow: THREE.Mesh;
}

export interface VehicleRig {
  group: THREE.Group;
  chassis: THREE.Group;
  wheels: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  frontSteerPivots: [THREE.Group, THREE.Group];
  leftDoorPivot?: THREE.Group;
  rightDoorPivot?: THREE.Group;
  brakeLightsMat: THREE.MeshStandardMaterial;
  headLightMat: THREE.MeshStandardMaterial;
  headLightBeamMat?: THREE.MeshBasicMaterial;
  searchLightCone?: THREE.Mesh;
  sirenRed?: THREE.MeshStandardMaterial;
  sirenBlue?: THREE.MeshStandardMaterial;
  mainRotor?: THREE.Group;
  tailRotor?: THREE.Group;
  turretPivot?: THREE.Group;
  barrelPivot?: THREE.Group;
  afterburners?: THREE.Mesh[];
  wakeMesh?: THREE.Mesh;
  bodyMat: THREE.MeshPhysicalMaterial;
  shadow: THREE.Mesh;
}

export interface BirdRig {
  group: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
}

export interface AnimalRig {
  group: THREE.Group;
  legs: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  tailPivot: THREE.Group;
  head: THREE.Group;
}

function createWeaponMeshes(): {
  meshes: Partial<Record<WeaponId, THREE.Group>>;
  muzzleFlash: THREE.Mesh;
} {
  const gunMetal = new THREE.MeshStandardMaterial({
    color: 0x1d232b,
    metalness: 0.86,
    roughness: 0.24,
  });
  const brushedSteel = new THREE.MeshStandardMaterial({
    color: 0x8b95a3,
    metalness: 0.92,
    roughness: 0.22,
  });
  const polymerMat = new THREE.MeshStandardMaterial({
    color: 0x121519,
    metalness: 0.1,
    roughness: 0.78,
  });
  const woodStock = new THREE.MeshStandardMaterial({
    color: 0x6b3d22,
    metalness: 0.04,
    roughness: 0.56,
  });
  const opticGlass = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.25,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.75,
  });
  const sightGlow = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 1.4,
  });

  // 1. 9mm Tactical Pistol (multi-part slide, ejection port, frame, rail, trigger guard, tritium sights)
  const pistol = new THREE.Group();
  const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.115, 0.054), polymerMat);
  pGrip.position.set(0, -0.042, 0.018);
  pGrip.rotation.x = 0.22;
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.026, 0.21), polymerMat);
  pFrame.position.set(0, 0.008, 0.095);
  const pGuard = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.036, 0.05), polymerMat);
  pGuard.position.set(0, -0.018, 0.088);
  const pTrigger = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.022, 0.012), brushedSteel);
  pTrigger.position.set(0, -0.012, 0.085);
  pTrigger.rotation.x = 0.35;
  const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, 0.225), gunMetal);
  pSlide.position.set(0, 0.036, 0.098);
  const pPort = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.016, 0.055), brushedSteel);
  pPort.position.set(0.002, 0.046, 0.095);
  const pMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.035, 8), brushedSteel);
  pMuzzle.rotation.x = Math.PI / 2;
  pMuzzle.position.set(0, 0.034, 0.215);
  const pFrontSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.01, 0.012), sightGlow);
  pFrontSight.position.set(0, 0.06, 0.195);
  const pRearSight = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.01, 0.012), gunMetal);
  pRearSight.position.set(0, 0.06, 0.005);
  pistol.add(pGrip, pFrame, pGuard, pTrigger, pSlide, pPort, pMuzzle, pFrontSight, pRearSight);

  // 2. Pump-Action Tactical Shotgun (contoured stock, receiver, top rail, dual barrel/tube, ribbed pump)
  const shotgun = new THREE.Group();
  const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.082, 0.28), woodStock);
  sStock.position.set(0, -0.008, -0.09);
  sStock.rotation.x = 0.14;
  const sPad = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.092, 0.028), polymerMat);
  sPad.position.set(0, -0.025, -0.225);
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.072, 0.26), gunMetal);
  sBody.position.set(0, 0.024, 0.13);
  const sPort = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.024, 0.075), brushedSteel);
  sPort.position.set(0.002, 0.03, 0.15);
  const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.5, 10), gunMetal);
  sBarrel.rotation.x = Math.PI / 2;
  sBarrel.position.set(0, 0.048, 0.46);
  const sMagTube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), gunMetal);
  sMagTube.rotation.x = Math.PI / 2;
  sMagTube.position.set(0, 0.016, 0.42);
  const sPump = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.046, 0.18), woodStock);
  sPump.position.set(0, 0.014, 0.37);
  const sBead = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), sightGlow);
  sBead.position.set(0, 0.068, 0.69);
  shotgun.add(sStock, sPad, sBody, sPort, sBarrel, sMagTube, sPump, sBead);

  // 3. Tactical MP5 SMG (stock, receiver, curved mag, handguard, reflex optic, suppressor barrel)
  const smg = new THREE.Group();
  const mStock = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.072, 0.19), polymerMat);
  mStock.position.set(0, 0.016, -0.07);
  const mBody = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.072, 0.27), gunMetal);
  mBody.position.set(0, 0.024, 0.12);
  const mGrip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.095, 0.044), polymerMat);
  mGrip.position.set(0, -0.045, 0.04);
  mGrip.rotation.x = 0.25;
  const mMagTop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.08, 0.044), gunMetal);
  mMagTop.position.set(0, -0.042, 0.155);
  mMagTop.rotation.x = 0.16;
  const mMagBot = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.085, 0.042), gunMetal);
  mMagBot.position.set(0, -0.105, 0.175);
  mMagBot.rotation.x = 0.34;
  const mGuard = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.058, 0.14), polymerMat);
  mGuard.position.set(0, 0.022, 0.27);
  const mBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.18, 10), polymerMat);
  mBarrel.rotation.x = Math.PI / 2;
  mBarrel.position.set(0, 0.028, 0.41);
  const mOpticHousing = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.038, 0.072), gunMetal);
  mOpticHousing.position.set(0, 0.075, 0.13);
  const mOpticLens = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.076, 10), opticGlass);
  mOpticLens.rotation.x = Math.PI / 2;
  mOpticLens.position.set(0, 0.076, 0.13);
  smg.add(mStock, mBody, mGrip, mMagTop, mMagBot, mGuard, mBarrel, mOpticHousing, mOpticLens);

  // 4. Tactical M4 Rifle (tactical stock, receiver, STANAG mag, quad rail, foregrip, scope, muzzle brake)
  const rifle = new THREE.Group();
  const rTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 8), gunMetal);
  rTube.rotation.x = Math.PI / 2;
  rTube.position.set(0, 0.022, -0.08);
  const rStock = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.105, 0.16), polymerMat);
  rStock.position.set(0, 0.002, -0.16);
  const rReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.076, 0.27), gunMetal);
  rReceiver.position.set(0, 0.024, 0.13);
  const rGrip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.105, 0.045), polymerMat);
  rGrip.position.set(0, -0.048, 0.035);
  rGrip.rotation.x = 0.26;
  const rMag = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.155, 0.068), brushedSteel);
  rMag.position.set(0, -0.078, 0.175);
  rMag.rotation.x = 0.22;
  const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.058, 0.24), polymerMat);
  rRail.position.set(0, 0.03, 0.37);
  const rForegrip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.09, 8), polymerMat);
  rForegrip.position.set(0, -0.035, 0.36);
  const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.38, 10), gunMetal);
  rBarrel.rotation.x = Math.PI / 2;
  rBarrel.position.set(0, 0.034, 0.53);
  const rBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8), brushedSteel);
  rBrake.rotation.x = Math.PI / 2;
  rBrake.position.set(0, 0.034, 0.72);
  const rScopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.16, 10), gunMetal);
  rScopeTube.rotation.x = Math.PI / 2;
  rScopeTube.position.set(0, 0.085, 0.14);
  const rScopeLens = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.164, 10), opticGlass);
  rScopeLens.rotation.x = Math.PI / 2;
  rScopeLens.position.set(0, 0.085, 0.14);
  rifle.add(
    rTube,
    rStock,
    rReceiver,
    rGrip,
    rMag,
    rRail,
    rForegrip,
    rBarrel,
    rBrake,
    rScopeTube,
    rScopeLens,
  );

  pistol.visible = false;
  shotgun.visible = false;
  smg.visible = false;
  rifle.visible = false;

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 7, 7),
    new THREE.MeshBasicMaterial({ color: 0xfde047 }),
  );
  muzzleFlash.scale.set(0.85, 0.85, 2.4);
  muzzleFlash.position.set(0, 0.034, 0.74);
  muzzleFlash.visible = false;

  return {
    meshes: { pistol, shotgun, smg, rifle },
    muzzleFlash,
  };
}

export function createSingleWeaponMesh(id: WeaponId): THREE.Group {
  const { meshes } = createWeaponMeshes();
  const chosen = meshes[id];
  if (chosen) {
    chosen.visible = true;
    return chosen;
  }
  return new THREE.Group();
}

export function createCharacterModel(
  textures: BeirutTexturePack,
  opts?: {
    skinHex?: number;
    shirtHex?: number;
    jacketHex?: number;
    pantsHex?: number;
    hairHex?: number;
    hasBeard?: boolean;
    hasSunglasses?: boolean;
    bandanaHex?: number;
    isPolice?: boolean;
    isMilitary?: boolean;
    isPrisoner?: boolean;
    isDoctor?: boolean;
    isOfficial?: boolean;
    isAgent?: boolean;
    castShadow?: boolean;
    gender?: 'male' | 'female';
    hairStyle?: 'short' | 'long' | 'bun' | 'hijab';
  },
): CharacterRig {
  const isFemale = opts?.gender === 'female';
  const skinColor = opts?.skinHex ?? 0xd8a17e;
  const shirtColor = opts?.isPrisoner
    ? 0xea580c
    : opts?.isDoctor
      ? 0x0f766e
      : opts?.isOfficial
        ? 0xf1f5f9
        : opts?.isAgent
          ? 0x1e293b
          : opts?.isMilitary
            ? 0x4b583e
            : (opts?.shirtHex ?? 0xf4f1ea);
  const jacketColor = opts?.isPolice
    ? 0x172554
    : opts?.isDoctor
      ? 0xe2e8f0
      : opts?.isOfficial
        ? 0x111827
        : opts?.isAgent
          ? 0x0f172a
          : opts?.isMilitary
            ? 0x3b4731
            : opts?.isPrisoner
              ? 0xc2410c
              : (opts?.jacketHex ?? 0x3b4d3f);
  const pantsColor = opts?.isPolice
    ? 0x0f172a
    : opts?.isDoctor
      ? 0x0f766e
      : opts?.isOfficial
        ? 0x18181b
        : opts?.isAgent
          ? 0x0f172a
          : opts?.isMilitary
            ? 0x36402c
            : opts?.isPrisoner
              ? 0xd97706
              : (opts?.pantsHex ?? 0x27313d);
  const hairColor = opts?.hairHex ?? 0x1c1714;
  const castShadow = opts?.castShadow ?? true;
  if (isFemale && !opts?.isPolice) {
    // Slightly narrower shoulder/waist proportions handled below
  }

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.62,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.85,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacketColor,
    roughness: 0.7,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: pantsColor,
    roughness: 0.82,
    metalness: 0.03,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e23,
    roughness: 0.52,
    metalness: 0.1,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xede9e0,
    roughness: 0.75,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    roughness: 0.88,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xfafafa,
    roughness: 0.25,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x241710,
    roughness: 0.15,
  });

  const group = new THREE.Group();

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const hips = new THREE.Group();
  hips.position.y = 0.92;
  group.add(hips);

  const pelvis = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.18, 0.24),
    pantsMat,
  );
  pelvis.castShadow = castShadow;
  hips.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.395, 0.045, 0.255),
    new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.45, metalness: 0.2 }),
  );
  belt.position.y = 0.075;
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.052, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.22 }),
  );
  buckle.position.set(0, 0.075, 0.125);
  hips.add(belt, buckle);

  const makeLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.11, -0.05, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.072, 0.44, 10),
      pantsMat,
    );
    thigh.position.y = -0.22;
    thigh.castShadow = castShadow;
    legPivot.add(thigh);

    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.055, 0.42, 10),
      pantsMat,
    );
    calf.position.y = -0.62;
    calf.castShadow = castShadow;
    legPivot.add(calf);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.08, 0.24),
      shoeMat,
    );
    shoe.position.set(0, -0.82, 0.04);
    shoe.castShadow = castShadow;
    legPivot.add(shoe);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(0.122, 0.025, 0.25),
      soleMat,
    );
    sole.position.set(0, -0.855, 0.04);
    legPivot.add(sole);

    return legPivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  hips.add(leftLeg, rightLeg);

  const torso = new THREE.Group();
  torso.position.y = 0.09;
  hips.add(torso);

  const chest = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.48, 0.24),
    opts?.isPolice ? jacketMat : shirtMat,
  );
  chest.position.y = 0.25;
  chest.castShadow = castShadow;
  torso.add(chest);

  const jacketBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.445, 0.49, 0.14),
    jacketMat,
  );
  jacketBack.position.set(0, 0.25, -0.065);
  jacketBack.castShadow = castShadow;
  torso.add(jacketBack);

  const jacketLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.48, 0.13),
    jacketMat,
  );
  jacketLeft.position.set(-0.15, 0.25, 0.065);
  torso.add(jacketLeft);

  const jacketRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.48, 0.13),
    jacketMat,
  );
  jacketRight.position.set(0.15, 0.25, 0.065);
  torso.add(jacketRight);

  if (opts?.isPolice || opts?.isMilitary) {
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.27),
      new THREE.MeshStandardMaterial({
        color: opts?.isMilitary ? 0x293322 : 0x0f172a,
        map: opts?.isMilitary ? textures.militaryCamo : undefined,
        roughness: 0.78,
      }),
    );
    vest.position.set(0, 0.26, 0);
    torso.add(vest);
  } else if (opts?.isDoctor) {
    const steth = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.014, 6, 12, Math.PI * 1.25),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.28 }),
    );
    steth.rotation.x = Math.PI / 2 - 0.35;
    steth.rotation.z = Math.PI * 0.88;
    steth.position.set(0, 0.45, 0.05);
    const idBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.05, 0.015),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }),
    );
    idBadge.position.set(-0.12, 0.34, 0.13);
    torso.add(steth, idBadge);
  } else if (opts?.isOfficial) {
    const sash = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.46, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }),
    );
    sash.position.set(0, 0.25, 0);
    const goldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.06, 0.27),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.78, roughness: 0.25 }),
    );
    goldTrim.position.set(0, 0.44, 0);
    torso.add(sash, goldTrim);
  } else if (opts?.isAgent) {
    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.34, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }),
    );
    tie.position.set(0, 0.28, 0.128);
    torso.add(tie);
  }

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.06, 12),
    jacketMat,
  );
  collar.position.set(0, 0.5, -0.01);
  torso.add(collar);

  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.27, 0.46, 0);

    const shoulder = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      jacketMat,
    );
    armPivot.add(shoulder);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.056, 0.29, 10),
      jacketMat,
    );
    upperArm.position.y = -0.14;
    upperArm.castShadow = castShadow;
    armPivot.add(upperArm);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.044, 0.26, 10),
      opts?.isPolice ? jacketMat : skinMat,
    );
    forearm.position.y = -0.39;
    forearm.castShadow = castShadow;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 8, 8),
      skinMat,
    );
    hand.position.y = -0.54;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Weapon Socket attached to right hand
  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.54, 0.03);
  weaponMount.rotation.x = Math.PI / 2; // Point along arm forward when arm lifts
  rightArm.add(weaponMount);

  const { meshes: weaponMeshes, muzzleFlash } = createWeaponMeshes();
  Object.values(weaponMeshes).forEach((m) => {
    if (m) weaponMount.add(m);
  });
  weaponMount.add(muzzleFlash);

  // Neck & Sculpted Face
  const head = new THREE.Group();
  head.position.y = 0.54;
  torso.add(head);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.064, 0.1, 10),
    skinMat,
  );
  neck.position.y = 0.02;
  head.add(neck);

  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 16, 14),
    skinMat,
  );
  cranium.scale.set(0.92, 1.08, 0.98);
  cranium.position.y = 0.165;
  cranium.castShadow = castShadow;
  head.add(cranium);

  const jaw = new THREE.Mesh(
    new THREE.BoxGeometry(0.155, 0.08, 0.15),
    skinMat,
  );
  jaw.position.set(0, 0.1, 0.025);
  head.add(jaw);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), skinMat);
    ear.scale.set(0.45, 1.15, 0.7);
    ear.position.set(s * 0.122, 0.16, -0.01);
    head.add(ear);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.013, 0.02), hairMat);
    brow.position.set(s * 0.045, 0.2, 0.118);
    brow.rotation.z = s * -0.06;
    head.add(brow);

    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), eyeWhiteMat);
    eyeWhite.scale.set(1.1, 0.78, 0.6);
    eyeWhite.position.set(s * 0.044, 0.178, 0.114);
    head.add(eyeWhite);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), irisMat);
    iris.position.set(s * 0.044, 0.178, 0.123);
    head.add(iris);
  }

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.055, 0.045), skinMat);
  nose.position.set(0, 0.16, 0.125);
  nose.rotation.x = -0.18;
  head.add(nose);

  const lips = new THREE.Mesh(
    new THREE.BoxGeometry(0.052, 0.014, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xa6695b, roughness: 0.55 }),
  );
  lips.position.set(0, 0.105, 0.118);
  head.add(lips);

  if ((opts?.hasBeard ?? !isFemale) && !isFemale) {
    const beard = new THREE.Mesh(
      new THREE.BoxGeometry(0.168, 0.075, 0.155),
      hairMat,
    );
    beard.position.set(0, 0.09, 0.028);
    head.add(beard);
  }

  if (opts?.hasSunglasses) {
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0x090d14,
      metalness: 0.75,
      roughness: 0.12,
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.02), shadeMat);
    bridge.position.set(0, 0.184, 0.125);
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.03, 0.018), shadeMat);
    lensL.position.set(-0.044, 0.178, 0.126);
    const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.03, 0.018), shadeMat);
    lensR.position.set(0.044, 0.178, 0.126);
    head.add(bridge, lensL, lensR);
  }

  if (opts?.bandanaHex !== undefined) {
    const bandMat = new THREE.MeshStandardMaterial({
      color: opts.bandanaHex,
      roughness: 0.75,
    });
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.138, 0.136, 0.055, 14),
      bandMat,
    );
    band.position.set(0, 0.228, -0.005);
    head.add(band);
  }

  if (opts?.isMilitary) {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.155, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
      new THREE.MeshStandardMaterial({
        color: 0x36412d,
        map: textures.militaryCamo,
        roughness: 0.72,
      }),
    );
    helmet.position.set(0, 0.2, -0.01);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.158, 0.162, 0.032, 12),
      new THREE.MeshStandardMaterial({ color: 0x283121, roughness: 0.7 }),
    );
    rim.position.set(0, 0.205, 0);
    head.add(helmet, rim);
  } else if (opts?.isPolice) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.09, 12),
      jacketMat,
    );
    cap.position.set(0, 0.255, 0);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.02, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x090d14, roughness: 0.3 }),
    );
    visor.position.set(0, 0.22, 0.12);
    head.add(cap, visor);
  } else if (opts?.hairStyle === 'hijab') {
    const scarfMat = new THREE.MeshStandardMaterial({
      color: opts?.shirtHex ?? 0xf1f5f9,
      roughness: 0.78,
    });
    const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.148, 14, 12), scarfMat);
    wrap.scale.set(0.98, 1.12, 1.06);
    wrap.position.set(0, 0.165, -0.018);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.17, 0.22, 12), scarfMat);
    drape.position.set(0, 0.02, -0.02);
    head.add(wrap, drape);
  } else {
    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.138, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat,
    );
    hairTop.scale.set(0.95, 1.04, 1.03);
    hairTop.position.set(0, 0.178, -0.015);
    hairTop.rotation.x = -0.18;
    head.add(hairTop);

    const hairFront = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.055, 0.09),
      hairMat,
    );
    hairFront.position.set(0, 0.275, 0.055);
    hairFront.rotation.x = 0.22;
    head.add(hairFront);

    if (opts?.hairStyle === 'long' || (isFemale && !opts?.hairStyle)) {
      const backCurtain = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.34, 0.1),
        hairMat,
      );
      backCurtain.position.set(0, 0.07, -0.1);
      head.add(backCurtain);
    } else if (opts?.hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), hairMat);
      bun.position.set(0, 0.26, -0.13);
      head.add(bun);
    }
  }
  if (isFemale) {
    torso.scale.set(0.88, 0.97, 0.9);
    hips.scale.set(0.95, 0.98, 0.95);
  }

  return {
    group,
    hips,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weaponMount,
    weaponMeshes,
    muzzleFlash,
    shadow,
  };
}

export function setCharacterEquippedWeapon(rig: CharacterRig, weapon: WeaponId) {
  (Object.keys(rig.weaponMeshes) as WeaponId[]).forEach((w) => {
    const mesh = rig.weaponMeshes[w];
    if (mesh) mesh.visible = w === weapon;
  });
}

export function animateCharacterRig(
  rig: CharacterRig,
  speed: number,
  isGrounded: boolean,
  timeSec: number,
  opts?: {
    crouching?: boolean;
    aiming?: boolean;
    reloading?: boolean;
    equippedWeapon?: WeaponId;
    recoilKick?: number;
    panicking?: boolean;
    riderMode?: boolean;
    riderSteer?: number;
  },
) {
  if (opts?.riderMode) {
    const steer = opts.riderSteer ?? 0;
    rig.hips.position.y = 0.62;
    rig.torso.rotation.x = 0.34;
    rig.torso.rotation.y = steer * 0.14;
    rig.head.rotation.y = steer * 0.28;
    rig.leftLeg.rotation.x = -0.88;
    rig.rightLeg.rotation.x = -0.88;
    rig.leftLeg.rotation.z = -0.22;
    rig.rightLeg.rotation.z = 0.22;
    rig.leftArm.rotation.x = -1.12;
    rig.rightArm.rotation.x = -1.12;
    rig.leftArm.rotation.z = -0.18;
    rig.rightArm.rotation.z = 0.18;
    return;
  }
  rig.leftLeg.rotation.z = 0;
  rig.rightLeg.rotation.z = 0;

  const crouching = Boolean(opts?.crouching);
  const aiming = Boolean(opts?.aiming) && (opts?.equippedWeapon ?? 'unarmed') !== 'unarmed';
  const reloading = Boolean(opts?.reloading);
  const panicking = Boolean(opts?.panicking);
  const recoil = opts?.recoilKick ?? 0;

  const baseHipY = crouching ? 0.66 : 0.92;

  if (!isGrounded) {
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0.45, 0.25);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, -0.35, 0.25);
    rig.hips.position.y = THREE.MathUtils.lerp(rig.hips.position.y, baseHipY, 0.25);
  } else if (speed > 0.35) {
    const isSprint = speed > 6.8 && !crouching;
    const freq = panicking ? 14.2 : isSprint ? 12.5 : crouching ? 6.2 : 8.4;
    const amp = panicking ? 0.88 : isSprint ? 0.82 : crouching ? 0.38 : 0.5;
    const phase = timeSec * freq;

    rig.leftLeg.rotation.x = Math.sin(phase) * amp + (crouching ? -0.32 : 0);
    rig.rightLeg.rotation.x = -Math.sin(phase) * amp + (crouching ? -0.32 : 0);
    rig.hips.position.y =
      baseHipY + Math.abs(Math.cos(phase)) * (isSprint ? 0.075 : 0.032);
    rig.torso.rotation.x = crouching ? 0.24 : isSprint ? 0.16 : 0.06;
    rig.torso.rotation.y = aiming ? -0.22 : Math.cos(phase) * (isSprint ? 0.08 : 0.04);
    rig.head.rotation.y = aiming ? 0.22 : -rig.torso.rotation.y * 0.6;

    if (!aiming && !panicking) {
      rig.leftArm.rotation.x = -Math.sin(phase) * amp * 0.85;
      rig.rightArm.rotation.x = Math.sin(phase) * amp * 0.72;
    }
  } else {
    const breath = Math.sin(timeSec * 2.2) * 0.015;
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(
      rig.leftLeg.rotation.x,
      crouching ? -0.38 : 0,
      0.22,
    );
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(
      rig.rightLeg.rotation.x,
      crouching ? 0.28 : 0,
      0.22,
    );
    rig.hips.position.y = THREE.MathUtils.lerp(rig.hips.position.y, baseHipY + breath * 0.5, 0.22);
    rig.torso.rotation.x = THREE.MathUtils.lerp(
      rig.torso.rotation.x,
      crouching ? 0.22 : 0,
      0.22,
    );
    rig.torso.rotation.y = THREE.MathUtils.lerp(rig.torso.rotation.y, aiming ? -0.22 : 0, 0.24);
    rig.head.rotation.y = THREE.MathUtils.lerp(rig.head.rotation.y, aiming ? 0.22 : 0, 0.24);
    if (!aiming && !panicking) {
      rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, breath, 0.2);
      rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, -breath, 0.2);
    }
  }

  // Panic, Aiming & Reloading Upper-Body Pose with Recoil Kick
  if (panicking && !aiming) {
    rig.leftArm.rotation.x = -2.45 + Math.sin(timeSec * 15) * 0.35;
    rig.rightArm.rotation.x = -2.45 - Math.sin(timeSec * 15) * 0.35;
    rig.leftArm.rotation.z = -0.36 + Math.cos(timeSec * 12) * 0.14;
    rig.rightArm.rotation.z = 0.36 - Math.cos(timeSec * 12) * 0.14;
  } else if (reloading) {
    rig.rightArm.rotation.x = -1.05;
    rig.leftArm.rotation.x = -1.15 + Math.sin(timeSec * 14) * 0.22;
    rig.rightArm.rotation.z = THREE.MathUtils.lerp(rig.rightArm.rotation.z, 0, 0.25);
  } else if (aiming) {
    rig.rightArm.rotation.x = THREE.MathUtils.lerp(
      rig.rightArm.rotation.x,
      -Math.PI / 2 - recoil * 0.35,
      0.42,
    );
    rig.leftArm.rotation.x = THREE.MathUtils.lerp(
      rig.leftArm.rotation.x,
      (opts?.equippedWeapon === 'pistol' ? -0.95 : -1.44) - recoil * 0.25,
      0.42,
    );
    rig.leftArm.rotation.z = THREE.MathUtils.lerp(rig.leftArm.rotation.z, -0.22, 0.3);
    rig.rightArm.rotation.z = THREE.MathUtils.lerp(rig.rightArm.rotation.z, 0, 0.25);
  } else {
    rig.leftArm.rotation.z = THREE.MathUtils.lerp(rig.leftArm.rotation.z, 0, 0.25);
    rig.rightArm.rotation.z = THREE.MathUtils.lerp(rig.rightArm.rotation.z, 0, 0.25);
  }
}

export function createVehicleModel(
  type: VehicleType,
  textures: BeirutTexturePack,
  customColor?: number,
): VehicleRig {
  const spec = VEHICLE_SPECS[type];
  const color = customColor ?? spec.defaultColor;
  const L = spec.length;
  const W = spec.width;

  const group = new THREE.Group();
  const chassis = new THREE.Group();
  group.add(chassis);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 1.48, L * 1.24),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color,
    metalness: type === 'sport_coupe' ? 0.68 : type === 'tactical_swat' ? 0.3 : 0.38,
    roughness: type === 'mountain_suv' || type === 'tactical_swat' ? 0.48 : 0.22,
    clearcoat: type === 'tactical_swat' ? 0.25 : 0.9,
    clearcoatRoughness: 0.12,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3346,
    metalness: 0.18,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.54,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    roughness: 0.65,
    metalness: 0.2,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    metalness: 0.92,
    roughness: 0.16,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.88,
    metalness: 0.05,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xcfd6de,
    metalness: 0.88,
    roughness: 0.22,
  });

  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffe8a3,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const brakeLightsMat = new THREE.MeshStandardMaterial({
    color: 0xaa1111,
    emissive: 0xff2222,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });

  // ==================== MULTI-PART 3D HELICOPTER MODEL ====================
  if (type === 'helicopter') {
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.8, 0.65);
    hullShape.lineTo(1.15, 0.62);
    hullShape.lineTo(2.45, 0.92);
    hullShape.lineTo(2.1, 1.85);
    hullShape.lineTo(0.85, 2.38);
    hullShape.lineTo(-1.15, 2.35);
    hullShape.lineTo(-2.1, 1.55);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 1.56,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    hullGeo.rotateY(Math.PI / 2);
    hullGeo.translate(-0.78, 0, 0);

    const fuselage = new THREE.Mesh(hullGeo, bodyMat);
    fuselage.castShadow = true;
    fuselage.receiveShadow = true;
    chassis.add(fuselage);

    // Accent stripe along fuselage
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
      metalness: 0.4,
    });
    const sideStripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.86, 0.16, 2.7),
      stripeMat,
    );
    sideStripe.position.set(0, 1.25, 0.05);
    chassis.add(sideStripe);

    // Wrap-around translucent glass cockpit canopy showing real pilot interior
    const heliGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3b54,
      metalness: 0.12,
      roughness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.42,
    });
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.9, 1.54),
      heliGlassMat,
    );
    canopy.position.set(0, 1.66, 1.38);
    canopy.rotation.x = 0.22;
    chassis.add(canopy);

    // 3D Helicopter Cockpit Interior: Dual Pilot Seats, Cyclic Sticks & Avionics Panel
    const hSeatMat = new THREE.MeshStandardMaterial({ color: 0x1f242b, roughness: 0.72 });
    const hDashMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });
    const hScreenMat = new THREE.MeshStandardMaterial({
      color: 0x052e16,
      emissive: 0x22c55e,
      emissiveIntensity: 0.9,
    });
    const cockpitFloor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 1.7), hDashMat);
    cockpitFloor.position.set(0, 0.96, 1.05);
    const avionicsConsole = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.46), hDashMat);
    avionicsConsole.position.set(0, 1.24, 1.72);
    const mfdScreen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.04), hScreenMat);
    mfdScreen.position.set(0, 1.34, 1.49);
    chassis.add(cockpitFloor, avionicsConsole, mfdScreen);

    for (const sx of [-1, 1]) {
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.44), hSeatMat);
      seatBase.position.set(sx * 0.36, 1.08, 1.05);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.56, 0.12), hSeatMat);
      seatBack.position.set(sx * 0.36, 1.38, 0.85);
      seatBack.rotation.x = -0.14;
      const cyclicStick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.42, 6), trimMat);
      cyclicStick.position.set(sx * 0.36, 1.22, 1.38);
      cyclicStick.rotation.x = -0.2;
      chassis.add(seatBase, seatBack, cyclicStick);
    }

    // Hinged Heli Side Cockpit Doors (swing open smoothly when boarding/exiting)
    const makeHeliDoor = (side: -1 | 1) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.84, 1.24, 1.48);
      const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.96), bodyMat);
      lowerPanel.position.set(0, -0.05, -0.48);
      const doorWindow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.86), heliGlassMat);
      doorWindow.position.set(0, 0.44, -0.48);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.16), chromeMat);
      handle.position.set(side * 0.03, 0.05, -0.78);
      pivot.add(lowerPanel, doorWindow, handle);
      chassis.add(pivot);
      return pivot;
    };
    const leftDoorPivot = makeHeliDoor(-1);
    const rightDoorPivot = makeHeliDoor(1);

    // Overhead turbine engine cowling & exhausts
    const engineDeck = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.56, 2.15),
      trimMat,
    );
    engineDeck.position.set(0, 2.55, -0.35);
    engineDeck.castShadow = true;
    chassis.add(engineDeck);

    // Tapered tail boom & stabilizer fins
    const tailBoom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.34, 3.65, 10),
      bodyMat,
    );
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 1.68, -3.25);
    tailBoom.castShadow = true;
    chassis.add(tailBoom);

    const hStab = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.08, 0.48),
      stripeMat,
    );
    hStab.position.set(0, 1.68, -4.15);
    chassis.add(hStab);

    const vFin = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.05, 0.58),
      bodyMat,
    );
    vFin.position.set(0, 2.12, -4.92);
    vFin.rotation.x = -0.25;
    chassis.add(vFin);

    // Landing skids + 4 angled struts
    for (const s of [-1, 1]) {
      const skid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 3.8, 8),
        chromeMat,
      );
      skid.rotation.x = Math.PI / 2;
      skid.position.set(s * 0.98, 0.08, 0.25);
      chassis.add(skid);

      const tip = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.18, 0.25),
        trimMat,
      );
      tip.position.set(s * 0.98, 0.16, 2.18);
      tip.rotation.x = -0.5;
      chassis.add(tip);

      for (const sz of [-0.95, 1.15]) {
        const strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, 0.72, 6),
          trimMat,
        );
        strut.position.set(s * 0.84, 0.38, sz);
        strut.rotation.z = s * 0.32;
        chassis.add(strut);
      }
    }

    // Nose searchlight + downward searchlight beam cone (for Police Chopper)
    const searchLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 8),
      headLightMat,
    );
    searchLight.position.set(0, 0.85, 2.38);
    chassis.add(searchLight);

    const searchLightCone = new THREE.Mesh(
      new THREE.ConeGeometry(4.8, 32, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef9c3,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    searchLightCone.position.set(0, -14.8, 4.2);
    searchLightCone.rotation.x = 0.22;
    searchLightCone.visible = false;
    chassis.add(searchLightCone);

    const sirenRed = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xff1111,
      emissiveIntensity: 1.8,
    });
    const sirenBlue = new THREE.MeshStandardMaterial({
      color: 0x2288ff,
      emissive: 0x1166ff,
      emissiveIntensity: 1.8,
    });
    const tailBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      sirenRed,
    );
    tailBeacon.position.set(0, 2.68, -5.0);
    const noseStrobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      sirenBlue,
    );
    noseStrobe.position.set(0, 0.6, 0.8);
    chassis.add(tailBeacon, noseStrobe);

    // Main Rotor Mast + 4 Blades
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.15, 0.55, 10),
      chromeMat,
    );
    mast.position.set(0, 2.95, 0.1);
    chassis.add(mast);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.22, 0.1);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.18, 12),
      trimMat,
    );
    mainRotor.add(hub);
    for (let i = 0; i < 4; i++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.y = (i * Math.PI) / 2;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.035, 3.45),
        trimMat,
      );
      blade.position.set(0, 0, 1.82);
      const bladeTip = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.038, 0.34),
        stripeMat,
      );
      bladeTip.position.set(0, 0, 3.42);
      bladePivot.add(blade, bladeTip);
      mainRotor.add(bladePivot);
    }
    chassis.add(mainRotor);

    // Tail Rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.18, 2.24, -4.95);
    const tHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.12, 8),
      chromeMat,
    );
    tHub.rotation.z = Math.PI / 2;
    tailRotor.add(tHub);
    for (let i = 0; i < 2; i++) {
      const tb = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 1.15, 0.11),
        stripeMat,
      );
      tb.rotation.x = i * (Math.PI / 2);
      tailRotor.add(tb);
    }
    chassis.add(tailRotor);

    const d1 = new THREE.Group();
    const d2 = new THREE.Group();
    const d3 = new THREE.Group();
    const d4 = new THREE.Group();
    const p1 = new THREE.Group();
    const p2 = new THREE.Group();

    return {
      group,
      chassis,
      wheels: [d1, d2, d3, d4],
      frontSteerPivots: [p1, p2],
      leftDoorPivot,
      rightDoorPivot,
      brakeLightsMat,
      headLightMat,
      searchLightCone,
      sirenRed,
      sirenBlue,
      mainRotor,
      tailRotor,
      bodyMat,
      shadow,
    };
  }

  // ==================== MULTI-PART 3D SUPERSONIC FIGHTER JET ====================
  if (type === 'fighter_jet') {
    const stealthMat = new THREE.MeshPhysicalMaterial({
      color: 0x475569,
      metalness: 0.55,
      roughness: 0.34,
      clearcoat: 0.45,
    });
    const darkStealth = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.65,
      roughness: 0.36,
    });
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.2,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.48,
    });
    const hudMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.4,
    });
    const burnerMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
    });
    const missileMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32 });

    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.96, 9.6, 14), stealthMat);
    fuse.rotation.x = Math.PI / 2;
    fuse.scale.set(1.26, 0.82, 1);
    fuse.position.set(0, 1.42, -0.3);
    fuse.castShadow = true;

    const radome = new THREE.Mesh(new THREE.ConeGeometry(0.75, 3.6, 14), darkStealth);
    radome.rotation.x = Math.PI / 2;
    radome.position.set(0, 1.42, 6.25);

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), canopyMat);
    canopy.scale.set(0.84, 0.7, 2.5);
    canopy.position.set(0, 2.04, 3.15);

    // Cockpit pilot seat & glowing HUD
    const pilotSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.46), darkStealth);
    pilotSeat.position.set(0, 1.85, 2.9);
    const hudGlass = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.04), hudMat);
    hudGlass.position.set(0, 2.02, 3.8);
    hudGlass.rotation.x = -0.35;
    chassis.add(fuse, radome, canopy, pilotSeat, hudGlass);

    const afterburners: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.14, 3.2), stealthMat);
      wing.position.set(s * 2.7, 1.36, -0.95);
      wing.rotation.y = s * -0.45;
      wing.castShadow = true;

      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.68, 4.1), darkStealth);
      intake.position.set(s * 0.9, 1.32, 1.35);

      const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.95, 1.85), darkStealth);
      vTail.position.set(s * 0.9, 2.48, -4.1);
      vTail.rotation.z = s * -0.22;
      vTail.rotation.x = -0.28;

      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 1.05, 10), darkStealth);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(s * 0.54, 1.4, -5.35);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.55, 10), burnerMat.clone());
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(s * 0.54, 1.4, -6.5);
      flame.scale.set(1, 0.35, 1);
      afterburners.push(flame);

      const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.3, 8), missileMat);
      missile.rotation.x = Math.PI / 2;
      missile.position.set(s * 4.25, 1.26, -1.9);

      const gearStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 6), chromeMat);
      gearStrut.position.set(s * 1.15, 0.68, -1.1);
      const gearWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 10), tireMat);
      gearWheel.rotation.z = Math.PI / 2;
      gearWheel.position.set(s * 1.15, 0.27, -1.1);
      chassis.add(wing, intake, vTail, nozzle, flame, missile, gearStrut, gearWheel);
    }
    const noseStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 6), chromeMat);
    noseStrut.position.set(0, 0.65, 4.1);
    const noseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 10), tireMat);
    noseWheel.rotation.z = Math.PI / 2;
    noseWheel.position.set(0, 0.24, 4.1);
    chassis.add(noseStrut, noseWheel);

    const d1 = new THREE.Group();
    const d2 = new THREE.Group();
    const d3 = new THREE.Group();
    const d4 = new THREE.Group();
    const p1 = new THREE.Group();
    const p2 = new THREE.Group();
    return {
      group,
      chassis,
      wheels: [d1, d2, d3, d4],
      frontSteerPivots: [p1, p2],
      brakeLightsMat,
      headLightMat,
      afterburners,
      bodyMat: stealthMat,
      shadow,
    };
  }

  // ==================== MULTI-PART 3D HEAVY BATTLE TANK ====================
  if (type === 'tank') {
    const armorMat = new THREE.MeshPhysicalMaterial({
      color: customColor ?? 0x3f4d36,
      map: textures.militaryCamo,
      roughness: 0.72,
      metalness: 0.25,
      clearcoat: 0.1,
    });
    const darkArmor = new THREE.MeshStandardMaterial({
      color: 0x262e20,
      roughness: 0.78,
      metalness: 0.35,
    });

    // Armored Lower Hull + Sloped Front Glacis
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-3.2, 0.56);
    hullShape.lineTo(2.75, 0.56);
    hullShape.lineTo(3.38, 1.08);
    hullShape.lineTo(2.25, 1.48);
    hullShape.lineTo(-2.7, 1.48);
    hullShape.lineTo(-3.35, 1.08);
    hullShape.closePath();
    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 2.36,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    hullGeo.rotateY(Math.PI / 2);
    hullGeo.translate(-1.18, 0, 0);
    const hullMesh = new THREE.Mesh(hullGeo, armorMat);
    hullMesh.castShadow = true;
    hullMesh.receiveShadow = true;
    chassis.add(hullMesh);

    // Armored Track Sponsons & 6 Road Wheels per Side
    const wheelSpins: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      const trackBelt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 6.2), tireMat);
      trackBelt.position.set(sx * 1.38, 0.56, 0);
      trackBelt.castShadow = true;
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.44, 6.35), darkArmor);
      skirt.position.set(sx * 1.4, 0.88, 0);
      chassis.add(trackBelt, skirt);

      for (let wi = 0; wi < 4; wi++) {
        const wz = -2.1 + wi * 1.4;
        const wPivot = new THREE.Group();
        wPivot.position.set(sx * 1.42, 0.42, wz);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.58, 12), darkArmor);
        rim.rotation.z = Math.PI / 2;
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 8), trimMat);
        hub.rotation.z = Math.PI / 2;
        wPivot.add(rim, hub);
        chassis.add(wPivot);
        if (wi === 0 || wi === 3) wheelSpins.push(wPivot);
      }

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.12), headLightMat);
      hl.position.set(sx * 0.92, 1.24, 3.16);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.1), brakeLightsMat);
      tl.position.set(sx * 0.92, 1.22, -3.28);
      chassis.add(hl, tl);
    }

    // 360-Degree Rotating Turret + Cupola + Reactive Cheek Armor
    const turretPivot = new THREE.Group();
    turretPivot.position.set(0, 1.52, -0.15);

    const turretBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.78, 2.95), armorMat);
    turretBody.position.set(0, 0.42, -0.2);
    turretBody.castShadow = true;
    const turretCheekL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 1.15), darkArmor);
    turretCheekL.position.set(-0.56, 0.4, 1.15);
    turretCheekL.rotation.y = 0.28;
    const turretCheekR = turretCheekL.clone();
    turretCheekR.position.x = 0.56;
    turretCheekR.rotation.y = -0.28;

    const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.26, 12), darkArmor);
    cupola.position.set(-0.48, 0.92, -0.35);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.024, 1.85, 6), trimMat);
    antenna.position.set(0.86, 1.68, -1.25);
    turretPivot.add(turretBody, turretCheekL, turretCheekR, cupola, antenna);

    // Elevating 120mm Main Cannon Barrel Pivot
    const barrelPivot = new THREE.Group();
    barrelPivot.position.set(0, 0.46, 1.48);

    const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.55), darkArmor);
    const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.85, 12), armorMat);
    mainTube.rotation.x = Math.PI / 2;
    mainTube.position.set(0, 0, 1.95);
    mainTube.castShadow = true;
    const boreEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.72, 12), darkArmor);
    boreEvac.rotation.x = Math.PI / 2;
    boreEvac.position.set(0, 0, 1.55);
    const muzzleBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.34, 10), trimMat);
    muzzleBrake.rotation.x = Math.PI / 2;
    muzzleBrake.position.set(0, 0, 3.88);
    barrelPivot.add(mantlet, mainTube, boreEvac, muzzleBrake);

    turretPivot.add(barrelPivot);
    chassis.add(turretPivot);

    const p1 = new THREE.Group();
    const p2 = new THREE.Group();
    return {
      group,
      chassis,
      wheels: [
        wheelSpins[0] ?? new THREE.Group(),
        wheelSpins[1] ?? new THREE.Group(),
        wheelSpins[2] ?? new THREE.Group(),
        wheelSpins[3] ?? new THREE.Group(),
      ],
      frontSteerPivots: [p1, p2],
      brakeLightsMat,
      headLightMat,
      turretPivot,
      barrelPivot,
      bodyMat: armorMat,
      shadow,
    };
  }

  // ==================== MULTI-PART 3D SHIPS & BOATS ====================
  if (spec.isBoat) {
    const isSpeedboat = type === 'speedboat';
    const isYacht = type === 'yacht_ship';
    const isCargo = type === 'cargo_boat';

    const hullColor = isYacht ? 0xdbe3ec : isCargo ? 0x991b1b : (customColor ?? 0x0284c7);
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: hullColor,
      roughness: isCargo ? 0.55 : 0.2,
      metalness: isCargo ? 0.35 : 0.18,
      clearcoat: isCargo ? 0.15 : 0.9,
    });
    const teakMat = new THREE.MeshStandardMaterial({
      map: textures.shipWoodDeck,
      roughness: 0.68,
    });
    const navyAccentMat = new THREE.MeshStandardMaterial({
      color: isCargo ? 0x1e293b : 0x0f172a,
      roughness: 0.45,
      metalness: 0.3,
    });

    // Sculpted V-Bow Hull Shape (Extruded along X then rotated so +Z is bow)
    const hLen = L * 0.5;
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-hLen, 0.05);
    hullShape.lineTo(hLen * 0.72, 0.08);
    hullShape.lineTo(hLen, isSpeedboat ? 0.95 : 1.75);
    hullShape.lineTo(hLen * 0.78, isSpeedboat ? 1.1 : 1.85);
    hullShape.lineTo(-hLen, isSpeedboat ? 0.95 : 1.55);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: W * 0.92,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 2,
    });
    hullGeo.rotateY(Math.PI / 2);
    hullGeo.translate(-(W * 0.92) / 2, 0, 0);
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    hullMesh.castShadow = true;
    hullMesh.receiveShadow = true;
    chassis.add(hullMesh);

    // Waterline Bootstripe + Teak Deck
    const deckY = isSpeedboat ? 1.04 : 1.72;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(W * 1.01, 0.22, L * 0.92),
      navyAccentMat,
    );
    stripe.position.set(0, 0.52, -0.05);
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.88, 0.12, L * 0.86),
      teakMat,
    );
    deck.position.set(0, deckY, -0.1);
    chassis.add(stripe, deck);

    if (isSpeedboat) {
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, 0.52, 0.7), glassMat);
      windshield.position.set(0, deckY + 0.32, 0.65);
      windshield.rotation.x = -0.35;
      const helm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.55), navyAccentMat);
      helm.position.set(0.32, deckY + 0.25, 0.15);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.68), chromeMat);
      seat.position.set(0, deckY + 0.24, -1.2);
      chassis.add(windshield, helm, seat);
      for (const sx of [-0.42, 0.42]) {
        const motor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.78, 0.52), navyAccentMat);
        motor.position.set(sx, deckY - 0.05, -hLen - 0.18);
        chassis.add(motor);
      }
    } else if (isYacht) {
      const salon = new THREE.Mesh(
        new THREE.BoxGeometry(W * 0.78, 1.35, L * 0.46),
        new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.25, clearcoat: 0.8 }),
      );
      salon.position.set(0, deckY + 0.7, -0.4);
      const salonGlass = new THREE.Mesh(
        new THREE.BoxGeometry(W * 0.8, 0.72, L * 0.42),
        glassMat,
      );
      salonGlass.position.set(0, deckY + 0.82, -0.35);
      const flyBridge = new THREE.Mesh(new THREE.BoxGeometry(W * 0.66, 0.85, L * 0.28), navyAccentMat);
      flyBridge.position.set(0, deckY + 1.82, -0.75);
      const radarArch = new THREE.Mesh(new THREE.TorusGeometry(W * 0.32, 0.1, 6, 12, Math.PI), chromeMat);
      radarArch.position.set(0, deckY + 2.35, -1.2);
      const railBow = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, 0.52, 0.08), chromeMat);
      railBow.position.set(0, deckY + 0.34, hLen * 0.72);
      chassis.add(salon, salonGlass, flyBridge, radarArch, railBow);
    } else if (isCargo) {
      // Aft Bridge Superstructure + Forward Cargo Containers + Crane
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(W * 0.82, 2.8, 2.8),
        new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.48 }),
      );
      bridge.position.set(0, deckY + 1.45, -hLen + 2.1);
      const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, 0.65, 2.1), glassMat);
      bridgeWin.position.set(0, deckY + 2.25, -hLen + 2.2);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.4, 10), navyAccentMat);
      stack.position.set(0, deckY + 3.4, -hLen + 1.5);
      chassis.add(bridge, bridgeWin, stack);

      const containerColors = [0x0284c7, 0xd97706, 0x059669, 0x475569];
      for (let row = 0; row < 2; row++) {
        for (const sx of [-0.92, 0.92]) {
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(1.62, 1.25, 2.9),
            new THREE.MeshStandardMaterial({
              color: containerColors[(row * 2 + (sx > 0 ? 1 : 0)) % containerColors.length],
              roughness: 0.62,
            }),
          );
          box.position.set(sx, deckY + 0.7, 0.4 + row * 3.15);
          chassis.add(box);
        }
      }
    }

    // Port (Red) & Starboard (Green) Marine Navigation Lights + Bow Headlight
    const portLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }),
    );
    portLight.position.set(-W * 0.46, deckY + 0.45, hLen * 0.45);
    const stbdLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.4 }),
    );
    stbdLight.position.set(W * 0.46, deckY + 0.45, hLen * 0.45);
    const bowLight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.12), headLightMat);
    bowLight.position.set(0, deckY + 0.25, hLen - 0.15);
    chassis.add(portLight, stbdLight, bowLight);

    const wakeMesh = new THREE.Mesh(
      new THREE.ConeGeometry(W * 0.72, L * 0.9, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    wakeMesh.rotation.x = Math.PI / 2;
    wakeMesh.scale.set(1, 1, 0.12);
    wakeMesh.position.set(0, 0.14, -hLen - L * 0.4);
    group.add(wakeMesh);

    shadow.visible = false;
    const d1 = new THREE.Group();
    const d2 = new THREE.Group();
    const d3 = new THREE.Group();
    const d4 = new THREE.Group();
    const p1 = new THREE.Group();
    const p2 = new THREE.Group();
    return {
      group,
      chassis,
      wheels: [d1, d2, d3, d4],
      frontSteerPivots: [p1, p2],
      brakeLightsMat,
      headLightMat,
      wakeMesh,
      bodyMat: hullMat,
      shadow,
    };
  }

  // ==================== MULTI-PART 3D MOTORCYCLES ====================
  if (spec.isMotorcycle) {
    const isSportBike = type === 'sport_bike';
    const isPoliceBike = type === 'police_moto';
    const wheelR = 0.34;
    const bikeWheelZFront = 0.78;
    const bikeWheelZRear = -0.74;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 1.15), trimMat);
    frame.position.set(0, 0.52, -0.04);
    frame.castShadow = true;

    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.44), chromeMat);
    engineBlock.position.set(0, 0.42, 0.08);

    const fuelTank = new THREE.Mesh(
      new THREE.BoxGeometry(isSportBike ? 0.34 : 0.38, 0.24, 0.56),
      bodyMat,
    );
    fuelTank.position.set(0, 0.78, 0.2);
    fuelTank.rotation.x = isSportBike ? 0.24 : 0.1;
    fuelTank.castShadow = true;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.62), trimMat);
    seat.position.set(0, 0.72, -0.34);

    const tailSection = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.54), bodyMat);
    tailSection.position.set(0, 0.78, -0.68);
    tailSection.rotation.x = -0.18;

    const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.36), trimMat);
    rearFender.position.set(0, 0.62, -0.82);

    const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), brakeLightsMat);
    taillight.position.set(0, 0.78, -0.96);

    chassis.add(frame, engineBlock, fuelTank, seat, tailSection, rearFender, taillight);

    // Exhaust pipes
    for (const sx of [-1, 1]) {
      if (isSportBike && sx < 0) continue;
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.85, 8),
        chromeMat,
      );
      pipe.rotation.x = Math.PI / 2 - 0.16;
      pipe.position.set(sx * 0.21, 0.36, -0.45);
      chassis.add(pipe);
    }

    // Front Steerable Fork, Handlebars, Fairing & Headlight
    const forkPivot = new THREE.Group();
    forkPivot.position.set(0, 0.34, bikeWheelZFront);

    const makeBikeWheel = () => {
      const spin = new THREE.Group();
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelR, wheelR, 0.16, 18),
        tireMat,
      );
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelR * 0.66, wheelR * 0.66, 0.17, 14),
        rimMat,
      );
      rim.rotation.z = Math.PI / 2;
      spin.add(tire, rim);
      for (let k = 0; k < 5; k++) {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, wheelR * 1.15, 0.03),
          trimMat,
        );
        spoke.rotation.x = (k * Math.PI) / 5;
        spin.add(spoke);
      }
      return spin;
    };

    const frontSpin = makeBikeWheel();
    forkPivot.add(frontSpin);

    const rearPivot = new THREE.Group();
    rearPivot.position.set(0, 0.34, bikeWheelZRear);
    const rearSpin = makeBikeWheel();
    rearPivot.add(rearSpin);
    chassis.add(rearPivot);

    for (const sx of [-1, 1]) {
      const forkTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.78, 8),
        chromeMat,
      );
      forkTube.position.set(sx * 0.11, 0.32, -0.1);
      forkTube.rotation.x = 0.34;
      forkPivot.add(forkTube);
    }

    const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.42), bodyMat);
    frontFender.position.set(0, 0.36, 0.04);
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), chromeMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 0.64, -0.24);

    const headLamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10),
      headLightMat,
    );
    headLamp.rotation.x = Math.PI / 2;
    headLamp.position.set(0, 0.56, -0.04);
    forkPivot.add(frontFender, handlebar, headLamp);

    if (isSportBike || isPoliceBike) {
      const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.42), bodyMat);
      fairing.position.set(0, 0.55, -0.05);
      fairing.rotation.x = -0.35;
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.06), glassMat);
      windshield.position.set(0, 0.74, -0.14);
      windshield.rotation.x = -0.55;
      forkPivot.add(fairing, windshield);
    }

    let sirenRed: THREE.MeshStandardMaterial | undefined;
    let sirenBlue: THREE.MeshStandardMaterial | undefined;
    if (isPoliceBike) {
      sirenRed = new THREE.MeshStandardMaterial({
        color: 0xff2222,
        emissive: 0xff1111,
        emissiveIntensity: 1.8,
      });
      sirenBlue = new THREE.MeshStandardMaterial({
        color: 0x2288ff,
        emissive: 0x1166ff,
        emissiveIntensity: 1.8,
      });
      const strobeL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.12), sirenRed);
      strobeL.position.set(-0.18, 0.88, -0.92);
      const strobeR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.12), sirenBlue);
      strobeR.position.set(0.18, 0.88, -0.92);
      const saddleBoxL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.42), trimMat);
      saddleBoxL.position.set(-0.22, 0.56, -0.68);
      const saddleBoxR = saddleBoxL.clone();
      saddleBoxR.position.x = 0.22;
      chassis.add(strobeL, strobeR, saddleBoxL, saddleBoxR);
    }

    chassis.add(forkPivot);

    const headLightBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamCone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 6.4, 10, 1, true), headLightBeamMat);
    beamCone.rotation.x = Math.PI / 2;
    beamCone.scale.set(1.0, 1.0, 0.25);
    beamCone.position.set(0, 0.34, bikeWheelZFront + 3.2);
    chassis.add(beamCone);

    const dummyPivot = new THREE.Group();
    return {
      group,
      chassis,
      wheels: [frontSpin, frontSpin, rearSpin, rearSpin],
      frontSteerPivots: [forkPivot, dummyPivot],
      brakeLightsMat,
      headLightMat,
      headLightBeamMat,
      sirenRed,
      sirenBlue,
      bodyMat,
      shadow,
    };
  }

  // ==================== SCULPTED REALISTIC CAR & MILITARY VEHICLE MODELS ====================
  const halfL = L / 2;
  const isFerrari = type === 'ferrari_gt';
  const isLambo = type === 'lamborghini_v12';
  const isPorsche = type === 'porsche_911';
  const isSupercar = isFerrari || isLambo || isPorsche;
  const isMilitaryJeep = type === 'military_jeep';
  const isMilitaryApc = type === 'military_apc';
  const isAmbulance = type === 'ambulance';
  const isSuv =
    type === 'mountain_suv' ||
    type === 'tactical_swat' ||
    isMilitaryJeep ||
    isMilitaryApc ||
    isAmbulance;
  const isSport = type === 'sport_coupe' || isSupercar;
  const isCompact = type === 'city_compact';

  if (isMilitaryJeep || isMilitaryApc) {
    bodyMat.map = textures.militaryCamo;
    bodyMat.clearcoat = 0.08;
    bodyMat.roughness = 0.72;
    bodyMat.needsUpdate = true;
  }
  if (isAmbulance) {
    bodyMat.color.setHex(0xdfe6ee);
    bodyMat.clearcoat = 0.65;
    bodyMat.needsUpdate = true;
  }

  const wheelRadius = isMilitaryApc ? 0.48 : isSuv ? 0.43 : isSupercar ? 0.35 : 0.34;
  const wheelWidth = isMilitaryApc ? 0.34 : isSupercar ? 0.28 : 0.24;
  const wheelZFront = isSupercar ? halfL * 0.62 : halfL * 0.61;
  const wheelZRear = -halfL * (isSupercar ? 0.63 : 0.64);
  const wheelX = W * 0.485;

  const groundClear = isSuv ? 0.28 : isSupercar ? 0.14 : 0.21;
  const beltY = isSuv ? 1.06 : isSupercar ? 0.68 : isSport ? 0.78 : 0.86;
  const roofY = isSuv ? 1.78 : isSupercar ? 1.15 : isSport ? 1.24 : 1.44;
  const noseY = isLambo ? 0.44 : isFerrari ? 0.48 : isPorsche ? 0.56 : isSuv ? 0.92 : 0.68;
  const hoodZ = halfL * (isSupercar ? 0.42 : isSport ? 0.48 : 0.42);
  const cabinFrontZ = halfL * (isCompact ? 0.34 : isSupercar ? 0.38 : 0.26);
  const cabinBackZ = -halfL * (isCompact || isSuv ? 0.84 : isSupercar ? 0.66 : 0.58);

  // Full sculpted side-profile lower + upper body silhouette (no blocky rectangle!)
  const archR = wheelRadius + 0.08;
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-halfL + 0.06, groundClear + 0.06);
  // Rear lower diffuser -> rear wheel arch cutout
  bodyShape.lineTo(wheelZRear - archR, groundClear);
  bodyShape.absarc(wheelZRear, wheelRadius, archR, Math.PI, 0, true);
  // Side rocker skirt -> front wheel arch cutout
  bodyShape.lineTo(wheelZFront - archR, groundClear);
  bodyShape.absarc(wheelZFront, wheelRadius, archR, Math.PI, 0, true);
  // Front splitter lip -> sculpted nose
  bodyShape.lineTo(halfL - 0.05, groundClear + 0.04);
  bodyShape.lineTo(halfL, noseY);
  // Hood line -> windshield base
  if (isPorsche) {
    bodyShape.quadraticCurveTo(halfL * 0.7, noseY + 0.14, cabinFrontZ, beltY + 0.02);
  } else if (isLambo) {
    bodyShape.lineTo(cabinFrontZ + 0.12, beltY - 0.02);
  } else {
    bodyShape.quadraticCurveTo(hoodZ, beltY - 0.02, cabinFrontZ, beltY);
  }
  // Windshield -> roofline -> rear fastback/hatch
  bodyShape.lineTo(cabinFrontZ - (isSupercar ? 0.78 : isSport ? 0.55 : 0.38), roofY);
  if (isPorsche) {
    bodyShape.quadraticCurveTo(-0.35, roofY + 0.05, -halfL + 0.18, beltY + 0.04);
  } else if (isFerrari || isLambo) {
    bodyShape.lineTo(cabinBackZ + 0.35, roofY - 0.02);
    bodyShape.lineTo(-halfL + 0.12, beltY + 0.05);
  } else {
    bodyShape.lineTo(cabinBackZ + (isSuv || isCompact ? 0.18 : 0.42), roofY);
    bodyShape.lineTo(cabinBackZ, beltY + 0.02);
    bodyShape.lineTo(-halfL + 0.06, beltY - 0.02);
  }
  bodyShape.lineTo(-halfL, noseY * 0.92);
  bodyShape.closePath();

  const bodyW = W * 0.94;
  const hullGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: bodyW,
    bevelEnabled: true,
    bevelThickness: isLambo ? 0.035 : 0.065,
    bevelSize: isLambo ? 0.03 : 0.055,
    bevelSegments: isLambo ? 1 : 3,
    curveSegments: 10,
  });
  hullGeo.rotateY(Math.PI / 2);
  hullGeo.translate(-bodyW / 2, 0, 0);

  const hullMesh = new THREE.Mesh(hullGeo, bodyMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  chassis.add(hullMesh);

  // Dark inner wheel-well liners so wheel arches have real depth
  const wellMat = trimMat;
  for (const wz of [wheelZFront, wheelZRear]) {
    const liner = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius + 0.05, wheelRadius + 0.05, W * 0.88, 14),
      wellMat,
    );
    liner.rotation.z = Math.PI / 2;
    liner.position.set(0, wheelRadius + 0.02, wz);
    chassis.add(liner);
  }

  // Real 3D Cabin Interior (Dashboard, Steering Wheel, Bucket Seats visible through tinted glass)
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({
    color: isFerrari ? 0x7c2d12 : isSupercar ? 0x1e293b : 0x292524,
    roughness: 0.72,
  });
  const cabinTub = new THREE.Mesh(
    new THREE.BoxGeometry(W * 0.76, 0.28, Math.max(1.2, cabinFrontZ - cabinBackZ - 0.15)),
    interiorMat,
  );
  cabinTub.position.set(0, beltY - 0.16, (cabinFrontZ + cabinBackZ) * 0.5);
  chassis.add(cabinTub);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(W * 0.74, 0.16, 0.28), interiorMat);
  dash.position.set(0, beltY - 0.02, cabinFrontZ - 0.25);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 6, 14), trimMat);
  steerWheel.position.set(-W * 0.2, beltY + 0.06, cabinFrontZ - 0.42);
  steerWheel.rotation.x = 0.45;
  chassis.add(dash, steerWheel);

  for (const sx of [-1, 1]) {
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.11), seatMat);
    seatBack.position.set(sx * (W * 0.2), beltY + 0.1, (cabinFrontZ + cabinBackZ) * 0.42 - 0.28);
    seatBack.rotation.x = -0.18;
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.09), seatMat);
    headrest.position.set(sx * (W * 0.2), beltY + 0.35, (cabinFrontZ + cabinBackZ) * 0.42 - 0.34);
    chassis.add(seatBack, headrest);
  }

  // Sculpted wrap-around greenhouse glass canopy (windshield + side windows + rear glass)
  const glassShape = new THREE.Shape();
  glassShape.moveTo(cabinBackZ + 0.06, beltY + 0.02);
  glassShape.lineTo(cabinFrontZ - 0.06, beltY + 0.02);
  glassShape.lineTo(cabinFrontZ - (isSupercar ? 0.76 : isSport ? 0.54 : 0.38), roofY - 0.04);
  glassShape.lineTo(cabinBackZ + (isSuv || isCompact ? 0.2 : 0.45), roofY - 0.04);
  glassShape.closePath();

  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: W * 0.85,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  glassGeo.rotateY(Math.PI / 2);
  glassGeo.translate(-(W * 0.85) / 2, 0, 0);
  const glassCanopy = new THREE.Mesh(glassGeo, glassMat);
  chassis.add(glassCanopy);

  // Explicit A-pillars, B-pillars, C-pillars & Windshield Trim Frame
  const roofFrontZ = cabinFrontZ - (isSupercar ? 0.76 : isSport ? 0.54 : 0.38);
  const roofBackZ = cabinBackZ + (isSuv || isCompact ? 0.2 : 0.45);
  const aLen = Math.hypot(cabinFrontZ - roofFrontZ, roofY - beltY);
  const aTilt = Math.atan2(cabinFrontZ - roofFrontZ, roofY - beltY);
  const cLen = Math.hypot(roofBackZ - cabinBackZ, roofY - beltY);
  const cTilt = Math.atan2(roofBackZ - cabinBackZ, roofY - beltY);

  for (const sx of [-1, 1]) {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, aLen, 0.08), trimMat);
    aPillar.position.set(sx * (W * 0.425), (beltY + roofY) * 0.5, (cabinFrontZ + roofFrontZ) * 0.5);
    aPillar.rotation.x = -aTilt;

    const bPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, roofY - beltY - 0.03, 0.11),
      trimMat,
    );
    bPillar.position.set(sx * (W * 0.435), (beltY + roofY) * 0.5, -0.14);

    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, cLen, 0.09), trimMat);
    cPillar.position.set(sx * (W * 0.425), (beltY + roofY) * 0.5, (cabinBackZ + roofBackZ) * 0.5);
    cPillar.rotation.x = cTilt;
    chassis.add(aPillar, bPillar, cPillar);
  }

  // Windshield cowl & wiper bar
  const cowlBar = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.04, 0.1), trimMat);
  cowlBar.position.set(0, beltY + 0.04, cabinFrontZ - 0.04);
  chassis.add(cowlBar);

  // Subtle dark door-sill & belt trim accents
  const sideTrim = new THREE.Mesh(
    new THREE.BoxGeometry(W * 0.99, 0.05, L * 0.44),
    trimMat,
  );
  sideTrim.position.set(0, beltY - 0.08, 0);
  chassis.add(sideTrim);

  // Aerodynamic front splitter & rear diffuser
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(W * 1.0, isSupercar ? 0.1 : 0.18, 0.22),
    trimMat,
  );
  frontBumper.position.set(0, groundClear + 0.06, halfL + 0.02);
  chassis.add(frontBumper);

  const rearDiffuser = new THREE.Mesh(
    new THREE.BoxGeometry(W * 0.98, isSupercar ? 0.16 : 0.2, 0.2),
    trimMat,
  );
  rearDiffuser.position.set(0, groundClear + 0.1, -halfL - 0.01);
  chassis.add(rearDiffuser);

  // Front grille / intake + amber side indicators
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(W * (isSupercar ? 0.62 : 0.46), isSupercar ? 0.16 : 0.22, 0.07),
    isSupercar ? trimMat : chromeMat,
  );
  grille.position.set(0, isSupercar ? groundClear + 0.18 : 0.56, halfL + 0.03);
  chassis.add(grille);

  const indicatorMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
  });
  for (const s of [-1, 1]) {
    const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.12), indicatorMat);
    blinker.position.set(s * (W * 0.48), isSupercar ? noseY + 0.02 : 0.56, halfL - 0.18);
    chassis.add(blinker);
  }

  // Dual exhaust tips (quad for Ferrari/Lambo!)
  for (const s of [-1, 1]) {
    const ex = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10),
      chromeMat,
    );
    ex.rotation.x = Math.PI / 2;
    ex.position.set(s * (W * (isLambo ? 0.1 : 0.28)), groundClear + 0.12, -halfL - 0.07);
    chassis.add(ex);
    if (isFerrari || isLambo) {
      const ex2 = ex.clone();
      ex2.position.x = s * (W * (isLambo ? 0.2 : 0.36));
      chassis.add(ex2);
    }
  }

  // Hinged Pivoting Side Doors (Driver Left & Passenger Right) with Framed Glass, Mirrors & Handles
  const makeCarDoor = (side: -1 | 1) => {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(side * (W * 0.475), beltY - 0.16, cabinFrontZ - 0.16);
    const doorLen = Math.min(1.12, Math.max(0.88, (cabinFrontZ - cabinBackZ) * 0.55));
    const doorH = beltY - groundClear - 0.1;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.065, doorH, doorLen), bodyMat);
    panel.position.set(0, -doorH * 0.18, -doorLen * 0.5);
    const sillStrip = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.055, doorLen * 0.94), trimMat);
    sillStrip.position.set(side * 0.005, -doorH * 0.48, -doorLen * 0.5);

    const winH = (roofY - beltY) * 0.72;
    const windowGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, winH, doorLen * 0.76),
      glassMat,
    );
    windowGlass.position.set(-side * 0.035, (roofY - beltY) * 0.42, -doorLen * 0.52);

    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, doorLen * 0.78), trimMat);
    topFrame.position.set(-side * 0.035, (roofY - beltY) * 0.42 + winH * 0.5, -doorLen * 0.52);

    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.045), trimMat);
    mirrorStem.position.set(side * 0.05, 0.2, -0.09);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.11), bodyMat);
    mirror.position.set(side * 0.11, 0.22, -0.09);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
    handle.position.set(side * 0.035, 0.06, -doorLen * 0.8);

    doorPivot.add(panel, sillStrip, windowGlass, topFrame, mirrorStem, mirror, handle);

    if (type === 'police_cruiser' || type === 'tactical_swat') {
      const crest = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 0.38),
        new THREE.MeshStandardMaterial({
          map: textures.policeCrest,
          roughness: 0.35,
          transparent: true,
        }),
      );
      crest.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2;
      crest.position.set(side * 0.04, -0.06, -doorLen * 0.5);
      doorPivot.add(crest);
    }

    chassis.add(doorPivot);
    return doorPivot;
  };
  const leftCarDoor = makeCarDoor(-1);
  const rightCarDoor = makeCarDoor(1);

  for (const s of [-1, 1]) {
    if (isPorsche) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), headLightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(s * (W * 0.34), noseY + 0.08, halfL - 0.12);
      chassis.add(hl);
    } else {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(isSupercar ? 0.34 : 0.28, isSupercar ? 0.09 : 0.14, 0.1),
        headLightMat,
      );
      hl.position.set(s * (W * 0.34), isSupercar ? noseY + 0.06 : 0.58, halfL - 0.02);
      hl.rotation.y = s * -0.18;
      chassis.add(hl);
    }

    if (isFerrari) {
      // Iconic Ferrari twin round LED taillights
      for (const offset of [0.24, 0.38]) {
        const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 12), brakeLightsMat);
        tl.rotation.x = Math.PI / 2;
        tl.position.set(s * (W * offset), beltY - 0.02, -halfL - 0.02);
        chassis.add(tl);
      }
    } else {
      const tl = new THREE.Mesh(
        new THREE.BoxGeometry(isSupercar ? 0.38 : 0.32, isSupercar ? 0.08 : 0.14, 0.08),
        brakeLightsMat,
      );
      tl.position.set(s * (W * 0.32), beltY - 0.02, -halfL - 0.02);
      chassis.add(tl);
    }

    // Side air intakes on Ferrari & Lamborghini
    if (isFerrari || isLambo) {
      const intake = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.24, 0.56),
        trimMat,
      );
      intake.position.set(s * (W * 0.48), beltY - 0.15, -0.45);
      chassis.add(intake);
    }
  }

  // Lebanese License Plates
  const plateTex =
    type === 'service_taxi' ? textures.taxiPlate : textures.lebanesePlate;
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4 });
  const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), plateMat);
  frontPlate.position.set(0, groundClear + 0.16, halfL + 0.14);
  chassis.add(frontPlate);

  const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), plateMat);
  rearPlate.rotation.y = Math.PI;
  rearPlate.position.set(0, groundClear + 0.26, -halfL - 0.12);
  chassis.add(rearPlate);

  let sirenRed: THREE.MeshStandardMaterial | undefined;
  let sirenBlue: THREE.MeshStandardMaterial | undefined;

  if (type === 'service_taxi') {
    const signBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.14, 0.24),
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x991b1b,
        emissiveIntensity: 0.5,
        roughness: 0.3,
      }),
    );
    signBase.position.set(0, roofY + 0.07, 0.1);
    chassis.add(signBase);
  } else if (isSport) {
    // Rear aero wing for Lamborghini / Ferrari / Porsche / Sport Coupe
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(W * (isLambo ? 0.96 : 0.88), 0.05, isLambo ? 0.32 : 0.22),
      trimMat,
    );
    wing.position.set(0, beltY + (isLambo ? 0.26 : 0.16), -halfL + 0.22);
    chassis.add(wing);
    for (const sx of [-0.38, 0.38]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, isLambo ? 0.2 : 0.12, 0.12), trimMat);
      strut.position.set(sx, beltY + (isLambo ? 0.16 : 0.1), -halfL + 0.22);
      chassis.add(strut);
    }
    if (isFerrari) {
      // Mid-engine rear glass window cover
      const engGlass = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.85), glassMat);
      engGlass.position.set(0, beltY + 0.08, -0.82);
      engGlass.rotation.x = -0.15;
      chassis.add(engGlass);
    }
  } else if (isMilitaryJeep || isMilitaryApc) {
    const milDark = new THREE.MeshStandardMaterial({ color: 0x262e20, roughness: 0.8 });
    // Armored roof hatch / turret cupola
    const turretBase = new THREE.Mesh(
      new THREE.CylinderGeometry(isMilitaryApc ? 0.62 : 0.42, isMilitaryApc ? 0.68 : 0.48, 0.24, 10),
      milDark,
    );
    turretBase.position.set(0, roofY + 0.12, -0.15);
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, isMilitaryApc ? 1.55 : 0.95, 8),
      trimMat,
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, roofY + 0.22, isMilitaryApc ? 0.68 : 0.35);
    const bumper = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.9, 0.28, 0.24),
      milDark,
    );
    bumper.position.set(0, 0.5, halfL + 0.14);
    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.02, 1.35, 6),
      trimMat,
    );
    antenna.position.set(-W * 0.4, roofY + 0.6, -halfL * 0.72);
    chassis.add(turretBase, barrel, bumper, antenna);
  } else if (type === 'mountain_suv') {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, 0.06, L * 0.48), trimMat);
    rack.position.set(0, roofY + 0.04, -0.2);
    chassis.add(rack);
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), tireMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 0.78, -halfL - 0.08);
    chassis.add(spare);
  } else if (type === 'police_cruiser' || type === 'tactical_swat') {
    const stripeColor = type === 'tactical_swat' ? 0x1e293b : 0x16316e;
    const navyMat = new THREE.MeshStandardMaterial({
      color: stripeColor,
      roughness: 0.28,
      metalness: 0.35,
    });
    // Two-tone Police Livery: Navy Hood Panel, Trunk Lid & Lower Waist Band + Front Push-Bar
    const navyStripe = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.99, 0.34, L * 0.44),
      navyMat,
    );
    navyStripe.position.set(0, 0.56, -0.02);
    chassis.add(navyStripe);

    const hoodPanel = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.78, 0.05, L * 0.25),
      navyMat,
    );
    hoodPanel.position.set(0, noseY + 0.09, halfL * 0.58);
    hoodPanel.rotation.x = 0.14;
    const trunkPanel = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.82, 0.06, L * 0.18),
      navyMat,
    );
    trunkPanel.position.set(0, beltY - 0.02, -halfL * 0.74);
    const roofBand = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.74, 0.035, 0.78),
      navyMat,
    );
    roofBand.position.set(0, roofY + 0.015, -0.1);
    const hoodCrest = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.36),
      new THREE.MeshStandardMaterial({
        map: textures.policeCrest,
        transparent: true,
        roughness: 0.35,
      }),
    );
    hoodCrest.rotation.x = -Math.PI / 2 + 0.14;
    hoodCrest.position.set(0, noseY + 0.125, halfL * 0.62);
    chassis.add(hoodPanel, trunkPanel, roofBand, hoodCrest);

    const pushBar = new THREE.Mesh(
      new THREE.BoxGeometry(W * (type === 'tactical_swat' ? 0.78 : 0.62), 0.28, 0.16),
      trimMat,
    );
    pushBar.position.set(0, 0.48, halfL + 0.11);
    chassis.add(pushBar);

    sirenRed = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xff1111,
      emissiveIntensity: 1.8,
    });
    sirenBlue = new THREE.MeshStandardMaterial({
      color: 0x2288ff,
      emissive: 0x1166ff,
      emissiveIntensity: 1.8,
    });
    const barCenter = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.26), chromeMat);
    barCenter.position.set(0, roofY + 0.05, 0);
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.11, 0.26), sirenRed);
    barL.position.set(-0.38, roofY + 0.05, 0);
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.11, 0.26), sirenBlue);
    barR.position.set(0.38, roofY + 0.05, 0);
    chassis.add(barCenter, barL, barR);
  } else if (isAmbulance) {
    const medRedMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.35,
      metalness: 0.15,
    });
    const medAmberMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
    });
    const medBox = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.98, 1.38, L * 0.56),
      bodyMat,
    );
    medBox.position.set(0, beltY + 0.58, -halfL * 0.36);
    medBox.castShadow = true;
    const stripeRed = new THREE.Mesh(
      new THREE.BoxGeometry(W * 1.01, 0.2, L * 0.57),
      medRedMat,
    );
    stripeRed.position.set(0, beltY + 0.24, -halfL * 0.36);
    const stripeAmb = new THREE.Mesh(
      new THREE.BoxGeometry(W * 1.01, 0.1, L * 0.57),
      medAmberMat,
    );
    stripeAmb.position.set(0, beltY + 0.08, -halfL * 0.36);
    chassis.add(medBox, stripeRed, stripeAmb);

    const crossMat = new THREE.MeshStandardMaterial({ map: textures.hospitalCross, roughness: 0.3 });
    for (const sx of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), crossMat);
      decal.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
      decal.position.set(sx * (W * 0.502), beltY + 0.72, -halfL * 0.36);
      chassis.add(decal);
    }

    sirenRed = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xff1111,
      emissiveIntensity: 1.8,
    });
    sirenBlue = new THREE.MeshStandardMaterial({
      color: 0x2288ff,
      emissive: 0x1166ff,
      emissiveIntensity: 1.8,
    });
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.28), sirenRed);
    barL.position.set(-0.36, beltY + 1.34, 0.2);
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.28), sirenBlue);
    barR.position.set(0.36, beltY + 1.34, 0.2);
    chassis.add(barL, barR);
  }

  const caliperMat = new THREE.MeshStandardMaterial({
    color: isFerrari ? 0xfbbf24 : isSupercar ? 0xdc2626 : 0x475569,
    roughness: 0.35,
  });

  const makeWheel = (x: number, z: number) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(x, wheelRadius, z);

    const spinGroup = new THREE.Group();
    steerPivot.add(spinGroup);

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 18),
      tireMat,
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    spinGroup.add(tire);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius * 0.66, wheelRadius * 0.66, wheelWidth + 0.02, 14),
      isLambo ? trimMat : rimMat,
    );
    rim.rotation.z = Math.PI / 2;
    spinGroup.add(rim);

    // 5-spoke star alloy wheel pattern
    for (let k = 0; k < 5; k++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(wheelWidth + 0.03, wheelRadius * 1.15, 0.045),
        isLambo ? chromeMat : trimMat,
      );
      spoke.rotation.x = (k * Math.PI) / 5;
      spinGroup.add(spoke);
    }

    // Brake caliper visible inside rim
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.14), caliperMat);
    caliper.position.set(x < 0 ? -0.02 : 0.02, 0.08, 0.08);
    steerPivot.add(caliper);

    group.add(steerPivot);
    return { steerPivot, spinGroup };
  };

  const fl = makeWheel(-wheelX, wheelZFront);
  const fr = makeWheel(wheelX, wheelZFront);
  const rl = makeWheel(-wheelX, wheelZRear);
  const rr = makeWheel(wheelX, wheelZRear);

  // Soft ground headlight projection beam cones (toggled by time of day in BeirutEngine)
  const headLightBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfff3c4,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const sx of [-1, 1]) {
    const beamCone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 7.2, 10, 1, true), headLightBeamMat);
    beamCone.rotation.x = Math.PI / 2;
    beamCone.scale.set(1.0, 1.0, 0.25);
    beamCone.position.set(sx * (W * 0.34), 0.36, halfL + 3.6);
    chassis.add(beamCone);
  }

  return {
    group,
    chassis,
    wheels: [fl.spinGroup, fr.spinGroup, rl.spinGroup, rr.spinGroup],
    frontSteerPivots: [fl.steerPivot, fr.steerPivot],
    leftDoorPivot: leftCarDoor,
    rightDoorPivot: rightCarDoor,
    brakeLightsMat,
    headLightMat,
    headLightBeamMat,
    sirenRed,
    sirenBlue,
    bodyMat,
    shadow,
  };
}

export function createAirplaneModel(
  variant: 'airliner' | 'jet' | 'cargo' = 'airliner',
  textures?: BeirutTexturePack,
): THREE.Group {
  const g = new THREE.Group();
  const isAirliner = variant === 'airliner';
  const isCargo = variant === 'cargo';
  const scale = isAirliner ? 1.0 : isCargo ? 0.88 : 0.56;

  const hullPaintMat = new THREE.MeshPhysicalMaterial({
    color: isCargo ? 0x4b5842 : 0xdbe2eb,
    roughness: isCargo ? 0.65 : 0.26,
    metalness: isCargo ? 0.18 : 0.12,
    clearcoat: isCargo ? 0.15 : 0.75,
  });
  const fuselageMat =
    textures && !isCargo
      ? new THREE.MeshPhysicalMaterial({
          map: textures.planeFuselage,
          roughness: 0.26,
          metalness: 0.12,
          clearcoat: 0.75,
        })
      : hullPaintMat;
  const cedarRed = new THREE.MeshStandardMaterial({
    color: isCargo ? 0x36412d : 0xb91c1c,
    roughness: 0.4,
  });
  const cedarGreen = new THREE.MeshStandardMaterial({
    color: isCargo ? 0xf59e0b : 0x047857,
    roughness: 0.45,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: isCargo ? 0x3f4a37 : 0xb8c2cf,
    metalness: 0.4,
    roughness: 0.35,
  });
  const engineMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.3 });
  const intakeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.25 });
  const cockpitGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.06,
    metalness: 0.4,
    clearcoat: 1.0,
  });

  // Main cylindrical fuselage with passenger windows & door trim
  const fuseLen = 28 * scale;
  const fuseR = 2.15 * scale;
  const fuse = new THREE.Mesh(
    new THREE.CylinderGeometry(fuseR, fuseR, fuseLen, 20),
    fuselageMat,
  );
  fuse.rotation.x = Math.PI / 2;
  fuse.position.y = 3.5 * scale;
  g.add(fuse);

  // Nose cone & tail cone
  const nose = new THREE.Mesh(new THREE.SphereGeometry(fuseR, 14, 12), hullPaintMat);
  nose.scale.set(1, 0.92, 1.85);
  nose.position.set(0, 3.45 * scale, fuseLen / 2);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(fuseR, 6.2 * scale, 16), hullPaintMat);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, 3.65 * scale, -fuseLen / 2 - 3.0 * scale);
  g.add(nose, tailCone);

  // Cockpit windshield
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(2.1 * scale, 0.75 * scale, 1.4 * scale),
    cockpitGlass,
  );
  windshield.position.set(0, 4.1 * scale, fuseLen / 2 + 1.2 * scale);
  windshield.rotation.x = 0.35;
  g.add(windshield);

  // Lebanese Cedar livery trim & vertical tail fin
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(fuseR * 2.02, 0.38 * scale, fuseLen * 0.92),
    cedarGreen,
  );
  stripe.position.set(0, 3.35 * scale, 0);
  const vFin = new THREE.Mesh(
    new THREE.BoxGeometry(0.32 * scale, 5.2 * scale, 4.4 * scale),
    cedarRed,
  );
  vFin.position.set(0, 6.5 * scale, -fuseLen / 2 - 1.2 * scale);
  vFin.rotation.x = -0.34;
  const hStab = new THREE.Mesh(
    new THREE.BoxGeometry(9.6 * scale, 0.24 * scale, 2.4 * scale),
    wingMat,
  );
  hStab.position.set(0, 4.0 * scale, -fuseLen / 2 - 1.8 * scale);
  g.add(stripe, vFin, hStab);

  // Swept main wings + twin turbine nacelles + wingtip strobes
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(14.5 * scale, 0.32 * scale, 4.2 * scale),
      wingMat,
    );
    wing.position.set(s * 7.8 * scale, 2.9 * scale, -1.2 * scale);
    wing.rotation.y = s * -0.28;
    wing.rotation.z = s * 0.06;
    g.add(wing);

    const eng = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88 * scale, 0.78 * scale, 3.2 * scale, 12),
      engineMat,
    );
    eng.rotation.x = Math.PI / 2;
    eng.position.set(s * 6.2 * scale, 2.15 * scale, 0.6 * scale);
    const fan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76 * scale, 0.76 * scale, 0.16 * scale, 12),
      intakeMat,
    );
    fan.rotation.x = Math.PI / 2;
    fan.position.set(s * 6.2 * scale, 2.15 * scale, 2.18 * scale);
    g.add(eng, fan);

    // Main landing gear struts & wheels
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * scale, 0.14 * scale, 2.1 * scale, 8),
      engineMat,
    );
    strut.position.set(s * 2.4 * scale, 1.15 * scale, -0.5 * scale);
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55 * scale, 0.55 * scale, 0.45 * scale, 10),
      intakeMat,
    );
    tire.rotation.z = Math.PI / 2;
    tire.position.set(s * 2.4 * scale, 0.55 * scale, -0.5 * scale);
    g.add(strut, tire);
  }
  const noseGear = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.11 * scale, 2.0 * scale, 8),
    engineMat,
  );
  noseGear.position.set(0, 1.1 * scale, fuseLen / 2 - 1.2 * scale);
  g.add(noseGear);

  return g;
}

export function createFighterJetModel(): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x525d6b,
    metalness: 0.45,
    roughness: 0.36,
  });
  const darkStealth = new THREE.MeshStandardMaterial({
    color: 0x262f3b,
    metalness: 0.55,
    roughness: 0.4,
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    metalness: 0.2,
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.75,
  });
  const burnerMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
  });
  const missileMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35 });

  // Sleek fuselage + pointed radome nose
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 11.2, 12), hullMat);
  fuse.rotation.x = Math.PI / 2;
  fuse.scale.set(1.25, 0.82, 1);
  fuse.position.set(0, 1.55, 0);
  const radome = new THREE.Mesh(new THREE.ConeGeometry(0.74, 3.8, 12), darkStealth);
  radome.rotation.x = Math.PI / 2;
  radome.position.set(0, 1.55, 7.4);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), canopyMat);
  canopy.scale.set(0.86, 0.72, 2.55);
  canopy.position.set(0, 2.2, 3.8);
  g.add(fuse, radome, canopy);

  // Swept delta wings, twin intakes, twin vertical tails & afterburners
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 3.4), hullMat);
    wing.position.set(s * 2.8, 1.48, -0.9);
    wing.rotation.y = s * -0.46;
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 4.4), darkStealth);
    intake.position.set(s * 0.92, 1.42, 1.6);
    const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 2.0), darkStealth);
    vTail.position.set(s * 0.92, 2.65, -4.4);
    vTail.rotation.z = s * -0.22;
    vTail.rotation.x = -0.3;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.1, 10), darkStealth);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(s * 0.56, 1.52, -5.85);
    const flame = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.2, 10), burnerMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(s * 0.56, 1.52, -6.4);
    const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.4, 8), missileMat);
    missile.rotation.x = Math.PI / 2;
    missile.position.set(s * 4.5, 1.38, -2.0);
    const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.25, 6), darkStealth);
    gear.position.set(s * 1.15, 0.72, -1.2);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 10), darkStealth);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(s * 1.15, 0.28, -1.2);
    g.add(wing, intake, vTail, nozzle, flame, missile, gear, wheel);
  }
  const noseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 10), darkStealth);
  noseWheel.rotation.z = Math.PI / 2;
  noseWheel.position.set(0, 0.24, 4.6);
  g.add(noseWheel);
  return g;
}

export function createBirdModel(): BirdRig {
  const group = new THREE.Group();
  const featherMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), featherMat);
  body.scale.set(0.75, 0.7, 1.65);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 6), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.02, 0.34);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.25), tipMat);
  tail.position.set(0, 0.02, -0.34);
  group.add(body, beak, tail);

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.1, 0.04, 0.02);
  const lwInner = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.24), featherMat);
  lwInner.position.set(-0.22, 0, 0);
  const lwTip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.16), tipMat);
  lwTip.position.set(-0.56, 0, -0.04);
  leftWingPivot.add(lwInner, lwTip);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.1, 0.04, 0.02);
  const rwInner = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.24), featherMat);
  rwInner.position.set(0.22, 0, 0);
  const rwTip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.16), tipMat);
  rwTip.position.set(0.56, 0, -0.04);
  rightWingPivot.add(rwInner, rwTip);

  group.add(leftWingPivot, rightWingPivot);
  return { group, leftWingPivot, rightWingPivot };
}

export function createQuadrupedAnimalModel(
  species: 'dog' | 'cat',
  colorHex: number,
): AnimalRig {
  const group = new THREE.Group();
  const isDog = species === 'dog';
  const furMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });

  const bodyLen = isDog ? 0.72 : 0.48;
  const bodyH = isDog ? 0.42 : 0.26;
  const legH = isDog ? 0.34 : 0.21;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(isDog ? 0.28 : 0.18, isDog ? 0.24 : 0.16, bodyLen),
    furMat,
  );
  body.position.set(0, bodyH, 0);
  group.add(body);

  const head = new THREE.Group();
  head.position.set(0, bodyH + (isDog ? 0.14 : 0.08), bodyLen * 0.52);
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(isDog ? 0.14 : 0.1, 10, 8),
    furMat,
  );
  const snout = new THREE.Mesh(
    new THREE.BoxGeometry(isDog ? 0.11 : 0.07, isDog ? 0.08 : 0.05, isDog ? 0.14 : 0.06),
    furMat,
  );
  snout.position.set(0, -0.02, isDog ? 0.14 : 0.09);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), noseMat);
  nose.position.set(0, 0.0, isDog ? 0.21 : 0.12);
  head.add(cranium, snout, nose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.ConeGeometry(isDog ? 0.045 : 0.036, isDog ? 0.1 : 0.08, 4),
      furMat,
    );
    ear.position.set(s * (isDog ? 0.09 : 0.065), isDog ? 0.12 : 0.1, 0);
    if (isDog) ear.rotation.z = s * -0.45;
    head.add(ear);
  }
  group.add(head);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, bodyH + 0.06, -bodyLen * 0.48);
  const tailMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.032, isDog ? 0.28 : 0.34, 6),
    furMat,
  );
  tailMesh.position.set(0, isDog ? 0.11 : 0.15, -0.08);
  tailMesh.rotation.x = -0.65;
  tailPivot.add(tailMesh);
  group.add(tailPivot);

  const makeLeg = (lx: number, lz: number) => {
    const leg = new THREE.Group();
    leg.position.set(lx, legH, lz);
    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(isDog ? 0.042 : 0.028, isDog ? 0.032 : 0.022, legH, 6),
      furMat,
    );
    limb.position.y = -legH * 0.5;
    leg.add(limb);
    group.add(leg);
    return leg;
  };

  const legX = isDog ? 0.1 : 0.065;
  const legZ = bodyLen * 0.36;
  const fl = makeLeg(-legX, legZ);
  const fr = makeLeg(legX, legZ);
  const rl = makeLeg(-legX, -legZ);
  const rr = makeLeg(legX, -legZ);

  return { group, legs: [fl, fr, rl, rr], tailPivot, head };
}
