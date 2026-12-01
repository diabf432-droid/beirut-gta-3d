import { SaveData, VehicleType } from './types';
import { VEHICLE_SPECS } from './worldData';

const SAVE_KEY = 'beirut_streets_save_v2';

export function getDefaultSaveData(): SaveData {
  return {
    version: 2,
    cash: 650,
    armor: 0,
    equippedWeapon: 'unarmed',
    weapons: {
      unarmed: { owned: true, ammoInMag: 0, ammoReserve: 0 },
      pistol: { owned: false, ammoInMag: 0, ammoReserve: 0 },
      shotgun: { owned: false, ammoInMag: 0, ammoReserve: 0 },
      smg: { owned: false, ammoInMag: 0, ammoReserve: 0 },
      rifle: { owned: false, ammoInMag: 0, ammoReserve: 0 },
    },
    inventory: {
      manoushe: 1,
      energy_drink: 0,
      medkit: 0,
      kevlar_vest: 0,
      luxury_watch: 0,
    },
    unlockedVehicles: ['service_taxi'],
    selectedGarageVehicle: 'service_taxi',
    completedMissions: [],
    wantedLevel: 0,
    timeOfDay: 'day',
  };
}

export function loadGameSave(): SaveData {
  const def = getDefaultSaveData();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const validUnlocked = Array.isArray(parsed.unlockedVehicles)
      ? parsed.unlockedVehicles.filter(
          (v): v is VehicleType => typeof v === 'string' && v in VEHICLE_SPECS,
        )
      : [];
    const unlockedVehicles = validUnlocked.length > 0 ? validUnlocked : def.unlockedVehicles;
    const selectedGarageVehicle =
      typeof parsed.selectedGarageVehicle === 'string' &&
      parsed.selectedGarageVehicle in VEHICLE_SPECS
        ? (parsed.selectedGarageVehicle as VehicleType)
        : def.selectedGarageVehicle;
    return {
      ...def,
      ...parsed,
      armor: typeof parsed.armor === 'number' ? Math.max(0, Math.min(100, parsed.armor)) : def.armor,
      weapons: {
        ...def.weapons,
        ...(parsed.weapons ?? {}),
      },
      inventory: {
        ...def.inventory,
        ...(parsed.inventory ?? {}),
      },
      unlockedVehicles,
      selectedGarageVehicle,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions
        : [],
    };
  } catch {
    return def;
  }
}

export function persistGameSave(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGameSave(): SaveData {
  const def = getDefaultSaveData();
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  return def;
}
