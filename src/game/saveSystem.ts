import { SaveData } from './types';

const SAVE_KEY = 'beirut_streets_save_v2';

export function getDefaultSaveData(): SaveData {
  return {
    version: 2,
    cash: 650,
    equippedWeapon: 'unarmed',
    weapons: {
      unarmed: { owned: true, ammoInMag: 0, ammoReserve: 0 },
      pistol: { owned: false, ammoInMag: 0, ammoReserve: 0 },
      shotgun: { owned: false, ammoInMag: 0, ammoReserve: 0 },
      smg: { owned: false, ammoInMag: 0, ammoReserve: 0 },
      rifle: { owned: false, ammoInMag: 0, ammoReserve: 0 },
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
    return {
      ...def,
      ...parsed,
      weapons: {
        ...def.weapons,
        ...(parsed.weapons ?? {}),
      },
      unlockedVehicles:
        Array.isArray(parsed.unlockedVehicles) && parsed.unlockedVehicles.length > 0
          ? parsed.unlockedVehicles
          : def.unlockedVehicles,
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
