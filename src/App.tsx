/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { CityMapModal } from './components/CityMapModal';
import { GameHUD } from './components/GameHUD';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import { BeirutEngine } from './game/BeirutEngine';
import {
  HudSnapshot,
  InputState,
  Language,
  MissionId,
  VehicleType,
  WeaponId,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  timeOfDay: 'day',
  controlMode: 'foot',
  cash: 600,
  health: 100,
  maxHealth: 100,
  armor: 0,
  maxArmor: 100,
  stamina: 100,
  crouching: false,
  aiming: false,
  reloading: false,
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
  wantedLevel: 0,
  wantedEvading: false,
  wantedCooldown: 0,
  district: 'hamra',
  activeGangZone: null,
  gangHostile: false,
  inVehicle: false,
  vehicleType: null,
  vehicleHp: 100,
  vehicleMaxHp: 100,
  speedKmh: 0,
  altitudeM: 0,
  nearVehicle: false,
  nearSpot: null,
  activeMission: null,
  missionStep: 0,
  missionTotalSteps: 0,
  missionTimer: 0,
  missionObjectiveAr: '',
  missionObjectiveEn: '',
  completedMissions: [],
  unlockedVehicles: ['service_taxi'],
  selectedGarageVehicle: 'service_taxi',
  notificationAr: null,
  notificationEn: null,
  playerX: -46,
  playerZ: 31,
  playerHeading: Math.PI,
  targetX: null,
  targetZ: null,
  customPinX: null,
  customPinZ: null,
  minimapEntities: [],
  muted: false,
  webglLost: false,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BeirutEngine | null>(null);
  const inputRef = useRef<InputState>({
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
  });

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [lang, setLang] = useState<Language>('ar');
  const [garageOpen, setGarageOpen] = useState(false);
  const [armoryOpen, setArmoryOpen] = useState(false);
  const [casinoOpen, setCasinoOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [forceTouchControls, setForceTouchControls] = useState<boolean | null>(
    null,
  );
  const mapOpenRef = useRef(mapOpen);
  mapOpenRef.current = mapOpen;

  const hudRef = useRef(hud);
  hudRef.current = hud;

  // Detect touch support on mount
  useEffect(() => {
    const touchCapable =
      'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(touchCapable);
  }, []);

  // Sync <html lang dir> with selected language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Mount Three.js engine once in isolated container
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new BeirutEngine(mount, (snap) => {
      setHud(snap);
    });
    inputRef.current = engine.input;
    engineRef.current = engine;

    const onOpenGarage = () => {
      setArmoryOpen(false);
      setCasinoOpen(false);
      setStoreOpen(false);
      setGarageOpen(true);
    };
    const onOpenArmory = () => {
      setGarageOpen(false);
      setCasinoOpen(false);
      setStoreOpen(false);
      setArmoryOpen(true);
    };
    const onOpenCasino = () => {
      setGarageOpen(false);
      setArmoryOpen(false);
      setStoreOpen(false);
      setCasinoOpen(true);
    };
    const onOpenStore = () => {
      setGarageOpen(false);
      setArmoryOpen(false);
      setCasinoOpen(false);
      setStoreOpen(true);
    };
    window.addEventListener('beirut-open-garage', onOpenGarage);
    window.addEventListener('beirut-open-armory', onOpenArmory);
    window.addEventListener('beirut-open-casino', onOpenCasino);
    window.addEventListener('beirut-open-store', onOpenStore);

    return () => {
      window.removeEventListener('beirut-open-garage', onOpenGarage);
      window.removeEventListener('beirut-open-armory', onOpenArmory);
      window.removeEventListener('beirut-open-casino', onOpenCasino);
      window.removeEventListener('beirut-open-store', onOpenStore);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Keyboard & Window Blur Controls
  useEffect(() => {
    const clearHeld = () => {
      const inp = inputRef.current;
      inp.forward = false;
      inp.backward = false;
      inp.left = false;
      inp.right = false;
      inp.sprint = false;
      inp.aim = false;
      inp.fireHeld = false;
      inp.joyActive = false;
      inp.joyX = 0;
      inp.joyY = 0;
      inp.steerAnalog = 0;
      inp.gasHeld = false;
      inp.brakeHeld = false;
      inp.reverseHeld = false;
      inp.heliUpHeld = false;
      inp.heliDownHeld = false;
      inp.heliPitch = 0;
      inp.heliYaw = 0;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      const phase = hudRef.current.phase;
      const mode = hudRef.current.controlMode;
      if (phase === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engineRef.current?.setPhase('playing');
        }
        return;
      }

      if (phase === 'busted') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engineRef.current?.respawnFromBusted();
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (mapOpenRef.current && e.code === 'Escape') {
          setMapOpen(false);
          return;
        }
        setMapOpen(false);
        setGarageOpen(false);
        setArmoryOpen(false);
        setCasinoOpen(false);
        setStoreOpen(false);
        const nextPhase = phase === 'paused' ? 'playing' : 'paused';
        engineRef.current?.setPhase(nextPhase);
        return;
      }

      if (phase !== 'playing') return;

      if (e.code === 'KeyM' && !e.repeat) {
        e.preventDefault();
        setGarageOpen(false);
        setArmoryOpen(false);
        setCasinoOpen(false);
        setStoreOpen(false);
        setMapOpen((prev) => !prev);
        return;
      }

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inp.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inp.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inp.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inp.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          inp.sprint = true;
          break;
        case 'KeyC':
          if (mode === 'heli' || mode === 'jet') {
            inp.heliDownHeld = true;
          } else if (!e.repeat) {
            inp.crouch = !inp.crouch;
          }
          break;
        case 'KeyZ':
          if (mode === 'heli' || mode === 'jet') {
            inp.heliDownHeld = true;
          }
          break;
        case 'KeyV':
          if (!e.repeat) inp.aim = !inp.aim;
          break;
        case 'ControlLeft':
        case 'ControlRight':
          if (mode === 'heli') {
            inp.heliDownHeld = true;
          } else {
            inp.fireHeld = true;
          }
          break;
        case 'KeyR':
          if (!e.repeat) inp.reloadJustPressed = true;
          break;
        case 'KeyT':
          if (!e.repeat) engineRef.current?.cycleTimeOfDay();
          break;
        case 'Digit1':
          if (!e.repeat) engineRef.current?.equipWeapon('unarmed');
          break;
        case 'Digit2':
          if (!e.repeat) engineRef.current?.equipWeapon('pistol');
          break;
        case 'Digit3':
          if (!e.repeat) engineRef.current?.equipWeapon('shotgun');
          break;
        case 'Digit4':
          if (!e.repeat) engineRef.current?.equipWeapon('smg');
          break;
        case 'Digit5':
          if (!e.repeat) engineRef.current?.equipWeapon('rifle');
          break;
        case 'Space':
          e.preventDefault();
          if (mode === 'heli' || mode === 'jet') {
            inp.heliUpHeld = true;
          } else if (mode === 'tank') {
            inp.fireHeld = true;
          } else if (!e.repeat) {
            inp.jumpJustPressed = true;
          }
          break;
        case 'KeyE':
          if (!e.repeat) inp.enterCarJustPressed = true;
          break;
        case 'KeyF':
          if (!e.repeat) inp.interactJustPressed = true;
          break;
        case 'KeyG':
          if (!e.repeat) inp.hornJustPressed = true;
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inp.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inp.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inp.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inp.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          inp.sprint = false;
          break;
        case 'Space':
          inp.heliUpHeld = false;
          if (hudRef.current.controlMode === 'tank') {
            inp.fireHeld = false;
          }
          break;
        case 'KeyC':
        case 'KeyZ':
          inp.heliDownHeld = false;
          break;
        case 'ControlLeft':
        case 'ControlRight':
          inp.fireHeld = false;
          inp.heliDownHeld = false;
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeld);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeld);
    };
  }, []);

  // Mouse & Touch Orbit Camera + Pinch-to-Zoom + Mouse Aim/Shoot on Canvas Container
  const dragPointerId = useRef<number | null>(null);
  const pointerDownPos = useRef<{ x: number; y: number; button: number }>({
    x: 0,
    y: 0,
    button: 0,
  });
  const pointerMoved = useRef(false);
  const lastPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rightAimActive = useRef(false);
  const activeTouches = useRef<Map<number, { x: number; y: number }>>(new Map());
  const lastPinchDist = useRef<number | null>(null);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (hud.phase !== 'playing') return;

    if (e.pointerType === 'touch') {
      activeTouches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.current.size === 2) {
        const pts = Array.from(activeTouches.current.values());
        lastPinchDist.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        dragPointerId.current = null;
        return;
      }
    }

    // Right mouse button holds Aim
    if (e.button === 2) {
      rightAimActive.current = true;
      inputRef.current.aim = true;
      if (dragPointerId.current === null) {
        dragPointerId.current = e.pointerId;
        lastPointer.current = { x: e.clientX, y: e.clientY };
      }
      return;
    }

    // Left mouse button: fire if armed & aiming, or click-to-shoot / drag-to-orbit
    if (e.button === 0 && !hud.inVehicle && e.pointerType === 'mouse') {
      if (inputRef.current.aim) {
        inputRef.current.fireHeld = true;
      }
    }

    if (dragPointerId.current !== null) return;
    dragPointerId.current = e.pointerId;
    pointerDownPos.current = { x: e.clientX, y: e.clientY, button: e.button };
    pointerMoved.current = false;
    lastPointer.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' && activeTouches.current.has(e.pointerId)) {
      activeTouches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.current.size >= 2) {
        const pts = Array.from(activeTouches.current.values());
        const curDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist.current !== null) {
          const delta = lastPinchDist.current - curDist;
          engineRef.current?.zoomCamera(delta * 0.025);
        }
        lastPinchDist.current = curDist;
        return;
      }
    }

    if (dragPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    lastPointer.current = { x: e.clientX, y: e.clientY };

    if (
      Math.hypot(
        e.clientX - pointerDownPos.current.x,
        e.clientY - pointerDownPos.current.y,
      ) > 5
    ) {
      pointerMoved.current = true;
    }

    inputRef.current.camDeltaYaw += dx * 0.0065;
    inputRef.current.camDeltaPitch += dy * 0.0055;
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      activeTouches.current.delete(e.pointerId);
      if (activeTouches.current.size < 2) {
        lastPinchDist.current = null;
      }
    }

    if (e.button === 2 && rightAimActive.current) {
      rightAimActive.current = false;
      inputRef.current.aim = false;
    }

    if (e.button === 0) {
      // Quick click on canvas fires weapon on foot or missiles/cannon in Jet & Tank
      if (
        hud.phase === 'playing' &&
        (!hud.inVehicle || hud.controlMode === 'jet' || hud.controlMode === 'tank') &&
        e.pointerType === 'mouse' &&
        !pointerMoved.current &&
        !inputRef.current.fireHeld
      ) {
        inputRef.current.fireHeld = true;
        window.setTimeout(() => {
          inputRef.current.fireHeld = false;
        }, 70);
      } else {
        inputRef.current.fireHeld = false;
      }
    }

    if (dragPointerId.current === e.pointerId) {
      dragPointerId.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (hud.phase !== 'playing') return;
    engineRef.current?.zoomCamera(e.deltaY * 0.006);
  };

  const showTouchControls =
    forceTouchControls !== null ? forceTouchControls : isTouchDevice;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b1016]">
      {/* Isolated WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        onWheel={handleWheel}
        className="fixed inset-0 z-0 touch-none cursor-grab active:cursor-grabbing"
      />

      {hud.phase === 'title' && (
        <TitleScreen
          lang={lang}
          isTouchDevice={isTouchDevice}
          onStart={() => engineRef.current?.setPhase('playing')}
          onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
        />
      )}

      {hud.phase !== 'title' && (
        <>
          <GameHUD
            hud={hud}
            lang={lang}
            showTouchControls={showTouchControls}
            garageOpen={garageOpen}
            armoryOpen={armoryOpen}
            casinoOpen={casinoOpen}
            storeOpen={storeOpen}
            onSetGarageOpen={setGarageOpen}
            onSetArmoryOpen={setArmoryOpen}
            onSetCasinoOpen={setCasinoOpen}
            onSetStoreOpen={setStoreOpen}
            onBuyStoreItem={(id) => engineRef.current?.buyStoreItem(id) ?? false}
            onStealStoreItem={(id) => engineRef.current?.stealStoreItem(id) ?? false}
            onUseStoreItem={(id) => engineRef.current?.useInventoryItem(id) ?? false}
            onPlayCasino={(mode, bet) =>
              engineRef.current?.playCasinoGame(mode, bet) ?? {
                ok: false,
                won: false,
                delta: 0,
                summaryAr: '',
                summaryEn: '',
              }
            }
            onOpenMap={() => {
              setGarageOpen(false);
              setArmoryOpen(false);
              setCasinoOpen(false);
              setStoreOpen(false);
              setMapOpen(true);
            }}
            onRepairVehicle={() =>
              engineRef.current?.repairActiveVehicle() ?? false
            }
            onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
            onToggleMute={() => engineRef.current?.setMuted(!hud.muted)}
            onCycleTimeOfDay={() => engineRef.current?.cycleTimeOfDay()}
            onToggleTouchControls={() =>
              setForceTouchControls((v) =>
                v === null ? !isTouchDevice : !v,
              )
            }
            onPauseToggle={() => {
              setMapOpen(false);
              setGarageOpen(false);
              setArmoryOpen(false);
              setCasinoOpen(false);
              setStoreOpen(false);
              engineRef.current?.setPhase(
                hud.phase === 'paused' ? 'playing' : 'paused',
              );
            }}
            onRestart={() => {
              setMapOpen(false);
              setGarageOpen(false);
              setArmoryOpen(false);
              setCasinoOpen(false);
              setStoreOpen(false);
              engineRef.current?.restartGame();
            }}
            onResetSave={() => {
              setMapOpen(false);
              setGarageOpen(false);
              setArmoryOpen(false);
              setCasinoOpen(false);
              setStoreOpen(false);
              engineRef.current?.resetSaveProgress();
            }}
            onRespawnFromBusted={() => engineRef.current?.respawnFromBusted()}
            onStartMission={(id: MissionId) => {
              setMapOpen(false);
              setCasinoOpen(false);
              setStoreOpen(false);
              engineRef.current?.startMission(id);
            }}
            onAbortMission={() => engineRef.current?.abortMission()}
            onSelectVehicle={(type: VehicleType) =>
              engineRef.current?.selectOrBuyVehicle(type) ?? false
            }
            onEquipWeapon={(id: WeaponId) =>
              engineRef.current?.equipWeapon(id)
            }
            onBuyOrEquipWeapon={(id: WeaponId) =>
              engineRef.current?.buyOrEquipWeapon(id) ?? false
            }
            onBuyAmmo={(id: WeaponId) =>
              engineRef.current?.buyAmmo(id) ?? false
            }
          />

          {mapOpen && hud.phase === 'playing' && (
            <CityMapModal
              hud={hud}
              lang={lang}
              onSetPin={(x, z) => engineRef.current?.setCustomPin(x, z)}
              onClearPin={() => engineRef.current?.clearCustomPin()}
              onClose={() => setMapOpen(false)}
            />
          )}

          {hud.phase === 'playing' &&
            showTouchControls &&
            !mapOpen &&
            !garageOpen &&
            !armoryOpen &&
            !casinoOpen &&
            !storeOpen && (
              <TouchControls
                inputRef={inputRef}
                controlMode={hud.controlMode}
                nearVehicle={hud.nearVehicle}
                hasSpot={hud.nearSpot !== null}
                crouching={hud.crouching}
                aiming={hud.aiming}
                equippedWeapon={hud.equippedWeapon}
                onCycleWeapon={() => engineRef.current?.cycleWeapon(1)}
                lang={lang}
              />
            )}
        </>
      )}
    </div>
  );
}
