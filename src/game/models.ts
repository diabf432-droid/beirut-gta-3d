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
  brakeLightsMat: THREE.MeshStandardMaterial;
  headLightMat: THREE.MeshStandardMaterial;
  headLightBeamMat?: THREE.MeshBasicMaterial;
  sirenRed?: THREE.MeshStandardMaterial;
  sirenBlue?: THREE.MeshStandardMaterial;
  mainRotor?: THREE.Group;
  tailRotor?: THREE.Group;
  bodyMat: THREE.MeshPhysicalMaterial;
  shadow: THREE.Mesh;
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
    castShadow?: boolean;
  },
): CharacterRig {
  const skinColor = opts?.skinHex ?? 0xd8a17e;
  const shirtColor = opts?.shirtHex ?? 0xf4f1ea;
  const jacketColor = opts?.isPolice ? 0x172554 : (opts?.jacketHex ?? 0x3b4d3f);
  const pantsColor = opts?.isPolice ? 0x0f172a : (opts?.pantsHex ?? 0x27313d);
  const hairColor = opts?.hairHex ?? 0x1c1714;
  const castShadow = opts?.castShadow ?? true;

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

  if (opts?.isPolice) {
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.27),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78 }),
    );
    vest.position.set(0, 0.26, 0);
    torso.add(vest);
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

  if (opts?.hasBeard ?? true) {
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

  if (opts?.isPolice) {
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
  },
) {
  const crouching = Boolean(opts?.crouching);
  const aiming = Boolean(opts?.aiming) && (opts?.equippedWeapon ?? 'unarmed') !== 'unarmed';
  const reloading = Boolean(opts?.reloading);
  const recoil = opts?.recoilKick ?? 0;

  const baseHipY = crouching ? 0.66 : 0.92;

  if (!isGrounded) {
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0.45, 0.25);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, -0.35, 0.25);
    rig.hips.position.y = THREE.MathUtils.lerp(rig.hips.position.y, baseHipY, 0.25);
  } else if (speed > 0.35) {
    const isSprint = speed > 7.5 && !crouching;
    const freq = isSprint ? 12.5 : crouching ? 6.2 : 8.4;
    const amp = isSprint ? 0.82 : crouching ? 0.38 : 0.5;
    const phase = timeSec * freq;

    rig.leftLeg.rotation.x = Math.sin(phase) * amp + (crouching ? -0.32 : 0);
    rig.rightLeg.rotation.x = -Math.sin(phase) * amp + (crouching ? -0.32 : 0);
    rig.hips.position.y =
      baseHipY + Math.abs(Math.cos(phase)) * (isSprint ? 0.075 : 0.032);
    rig.torso.rotation.x = crouching ? 0.24 : isSprint ? 0.16 : 0.06;
    rig.torso.rotation.y = aiming ? -0.22 : Math.cos(phase) * (isSprint ? 0.08 : 0.04);
    rig.head.rotation.y = aiming ? 0.22 : -rig.torso.rotation.y * 0.6;

    if (!aiming) {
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
    if (!aiming) {
      rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, breath, 0.2);
      rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, -breath, 0.2);
    }
  }

  // Aiming & Reloading Upper-Body Pose with Recoil Kick
  if (reloading) {
    rig.rightArm.rotation.x = -1.05;
    rig.leftArm.rotation.x = -1.15 + Math.sin(timeSec * 14) * 0.22;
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
  } else {
    rig.leftArm.rotation.z = THREE.MathUtils.lerp(rig.leftArm.rotation.z, 0, 0.25);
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

    // Wrap-around glass cockpit canopy
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.88, 1.48),
      glassMat,
    );
    canopy.position.set(0, 1.66, 1.38);
    canopy.rotation.x = 0.22;
    chassis.add(canopy);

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

    // Nose searchlight + tail beacon
    const searchLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 8),
      headLightMat,
    );
    searchLight.position.set(0, 0.85, 2.38);
    chassis.add(searchLight);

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
      brakeLightsMat,
      headLightMat,
      sirenRed,
      sirenBlue,
      mainRotor,
      tailRotor,
      bodyMat,
      shadow,
    };
  }

  // ==================== SCULPTED REALISTIC CAR MODELS ====================
  const halfL = L / 2;
  const isFerrari = type === 'ferrari_gt';
  const isLambo = type === 'lamborghini_v12';
  const isPorsche = type === 'porsche_911';
  const isSupercar = isFerrari || isLambo || isPorsche;
  const isSuv = type === 'mountain_suv' || type === 'tactical_swat';
  const isSport = type === 'sport_coupe' || isSupercar;
  const isCompact = type === 'city_compact';

  const wheelRadius = isSuv ? 0.43 : isSupercar ? 0.35 : 0.34;
  const wheelWidth = isSupercar ? 0.28 : 0.24;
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

  // Subtle B-pillars & window frame mullions
  for (const sx of [-1, 1]) {
    const bPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, roofY - beltY - 0.04, 0.12),
      trimMat,
    );
    bPillar.position.set(sx * (W * 0.43), (beltY + roofY) * 0.5, -0.12);
    chassis.add(bPillar);
  }

  // Subtle dark B-pillar & door seam accents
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

  // Front grille / intake
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(W * (isSupercar ? 0.62 : 0.46), isSupercar ? 0.16 : 0.22, 0.07),
    isSupercar ? trimMat : chromeMat,
  );
  grille.position.set(0, isSupercar ? groundClear + 0.18 : 0.56, halfL + 0.03);
  chassis.add(grille);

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

  // Headlights, Taillights, Door Handles & Side Mirrors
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

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.12), bodyMat);
    mirror.position.set(s * (W * 0.51), beltY + 0.09, cabinFrontZ - 0.24);
    chassis.add(mirror);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
    handle.position.set(s * (W * 0.49), beltY - 0.06, -0.15);
    chassis.add(handle);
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
  } else if (type === 'mountain_suv') {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, 0.06, L * 0.48), trimMat);
    rack.position.set(0, roofY + 0.04, -0.2);
    chassis.add(rack);
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), tireMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 0.78, -halfL - 0.08);
    chassis.add(spare);
  } else if (type === 'police_cruiser' || type === 'tactical_swat') {
    const stripeColor = type === 'tactical_swat' ? 0x1e293b : 0x1e3a8a;
    const navyStripe = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.98, 0.34, L * 0.44),
      new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.3 }),
    );
    navyStripe.position.set(0, 0.58, 0);
    chassis.add(navyStripe);

    if (type === 'tactical_swat') {
      const bullbar = new THREE.Mesh(
        new THREE.BoxGeometry(W * 0.75, 0.34, 0.18),
        trimMat,
      );
      bullbar.position.set(0, 0.52, halfL + 0.12);
      chassis.add(bullbar);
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
    const barCenter = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.26), chromeMat);
    barCenter.position.set(0, roofY + 0.05, 0);
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.11, 0.26), sirenRed);
    barL.position.set(-0.38, roofY + 0.05, 0);
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.11, 0.26), sirenBlue);
    barR.position.set(0.38, roofY + 0.05, 0);
    chassis.add(barCenter, barL, barR);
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
    brakeLightsMat,
    headLightMat,
    headLightBeamMat,
    sirenRed,
    sirenBlue,
    bodyMat,
    shadow,
  };
}
