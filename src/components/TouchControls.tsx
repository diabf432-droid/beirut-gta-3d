import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  RefreshCw,
} from 'lucide-react';
import { ControlMode, InputState, Language, WeaponId } from '../game/types';

interface TouchControlsProps {
  inputRef: React.MutableRefObject<InputState>;
  controlMode: ControlMode;
  nearVehicle: boolean;
  hasSpot: boolean;
  crouching: boolean;
  aiming: boolean;
  equippedWeapon: WeaponId;
  onCycleWeapon: () => void;
  lang: Language;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  inputRef,
  controlMode,
  nearVehicle,
  hasSpot,
  crouching,
  aiming,
  equippedWeapon,
  onCycleWeapon,
  lang,
}) => {
  const joyPointerId = useRef<number | null>(null);
  const joyCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const maxRadius = 44;

  // Dedicated driving & helicopter UI state for visual feedback
  const [steerUi, setSteerUi] = useState<number>(0); // -1 right, 0 center, +1 left
  const [gasUi, setGasUi] = useState(false);
  const [brakeUi, setBrakeUi] = useState(false);
  const [reverseUi, setReverseUi] = useState(false);
  const [heliPitchUi, setHeliPitchUi] = useState(0);
  const [heliYawUi, setHeliYawUi] = useState(0);
  const [heliUpUi, setHeliUpUi] = useState(false);
  const [heliDownUi, setHeliDownUi] = useState(false);
  const wheelPointerId = useRef<number | null>(null);
  const wheelCenterX = useRef<number>(0);

  // Reset UI states automatically when toggling between foot, car, and helicopter
  useEffect(() => {
    setKnob({ x: 0, y: 0 });
    joyPointerId.current = null;
    wheelPointerId.current = null;
    setSteerUi(0);
    setGasUi(false);
    setBrakeUi(false);
    setReverseUi(false);
    setHeliPitchUi(0);
    setHeliYawUi(0);
    setHeliUpUi(false);
    setHeliDownUi(false);
  }, [controlMode]);

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyPointerId.current = e.pointerId;
    joyCenter.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateJoy(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoy(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setKnob({ x: 0, y: 0 });
    inputRef.current.joyActive = false;
    inputRef.current.joyX = 0;
    inputRef.current.joyY = 0;
  };

  const updateJoy = (cx: number, cy: number) => {
    const dx = cx - joyCenter.current.x;
    const dy = cy - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxRadius, dist);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    setKnob({ x: kx, y: ky });
    inputRef.current.joyActive = true;
    inputRef.current.joyX = kx / maxRadius;
    inputRef.current.joyY = ky / maxRadius;
  };

  // Dedicated Steering Wheel Slider (left = +1, right = -1)
  const updateWheelSteer = (clientX: number) => {
    const dx = clientX - wheelCenterX.current;
    const val = Math.max(-1, Math.min(1, -dx / 46));
    inputRef.current.steerAnalog = val;
    setSteerUi(val);
  };

  const handleWheelDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    wheelPointerId.current = e.pointerId;
    wheelCenterX.current = rect.left + rect.width / 2;
    updateWheelSteer(e.clientX);
  };

  const handleWheelMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wheelPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateWheelSteer(e.clientX);
  };

  const handleWheelUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wheelPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    wheelPointerId.current = null;
    inputRef.current.steerAnalog = 0;
    setSteerUi(0);
  };

  const setSteerButton = (val: number) => {
    inputRef.current.steerAnalog = val;
    setSteerUi(val);
  };

  const holdGas = (active: boolean) => {
    inputRef.current.gasHeld = active;
    setGasUi(active);
  };

  const holdBrake = (active: boolean) => {
    inputRef.current.brakeHeld = active;
    setBrakeUi(active);
  };

  const holdReverse = (active: boolean) => {
    inputRef.current.reverseHeld = active;
    setReverseUi(active);
  };

  const holdSprint = (active: boolean) => {
    inputRef.current.sprint = active;
  };

  const holdFire = (active: boolean) => {
    inputRef.current.fireHeld = active;
  };

  const holdHeliUp = (active: boolean) => {
    inputRef.current.heliUpHeld = active;
    setHeliUpUi(active);
  };

  const holdHeliDown = (active: boolean) => {
    inputRef.current.heliDownHeld = active;
    setHeliDownUi(active);
  };

  const setHeliPitch = (val: number) => {
    inputRef.current.heliPitch = val;
    setHeliPitchUi(val);
  };

  const setHeliYaw = (val: number) => {
    inputRef.current.heliYaw = val;
    setHeliYawUi(val);
  };

  const isArmed = equippedWeapon !== 'unarmed';

  // ==================== DEDICATED HELICOPTER FLIGHT CONTROLS ====================
  if (controlMode === 'heli') {
    return (
      <div
        dir="ltr"
        className="fixed inset-x-0 bottom-0 z-20 flex items-end justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pointer-events-none select-none [@media(max-height:500px)]:pb-2"
      >
        {/* Left Cluster: Cyclic Pitch (Fwd/Back) & Tail Rotor Yaw (Left/Right) */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5 touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-left">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              setHeliPitch(1);
            }}
            onPointerUp={() => setHeliPitch(0)}
            onPointerCancel={() => setHeliPitch(0)}
            aria-label="Helicopter Forward"
            className={`w-14 h-13 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
              heliPitchUi > 0.3
                ? 'bg-sky-400 text-slate-950 border-sky-100'
                : 'bg-slate-950/80 text-white border-white/25'
            }`}
          >
            <ArrowUp className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setHeliYaw(1);
              }}
              onPointerUp={() => setHeliYaw(0)}
              onPointerCancel={() => setHeliYaw(0)}
              aria-label="Rotate Left"
              className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                heliYawUi > 0.3
                  ? 'bg-sky-400 text-slate-950 border-sky-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ChevronLeft className="w-7 h-7" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setHeliPitch(-1);
              }}
              onPointerUp={() => setHeliPitch(0)}
              onPointerCancel={() => setHeliPitch(0)}
              aria-label="Helicopter Back"
              className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                heliPitchUi < -0.3
                  ? 'bg-sky-400 text-slate-950 border-sky-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ArrowDown className="w-6 h-6" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setHeliYaw(-1);
              }}
              onPointerUp={() => setHeliYaw(0)}
              onPointerCancel={() => setHeliYaw(0)}
              aria-label="Rotate Right"
              className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                heliYawUi < -0.3
                  ? 'bg-sky-400 text-slate-950 border-sky-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* Right Cluster: Boost, Exit, Descend, Ascend */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-right">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdSprint(true);
              }}
              onPointerUp={() => holdSprint(false)}
              onPointerCancel={() => holdSprint(false)}
              className="h-11 px-3 rounded-xl bg-sky-500/85 text-slate-950 font-extrabold text-xs border border-sky-200 active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'تربو' : 'Boost'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                inputRef.current.enterCarJustPressed = true;
              }}
              className="h-11 px-3.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs border border-amber-200 shadow-md active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'نزول' : 'Exit'}
            </button>
          </div>

          <div className="flex items-end gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdHeliDown(true);
              }}
              onPointerUp={() => holdHeliDown(false)}
              onPointerCancel={() => holdHeliDown(false)}
              className={`w-16 h-16 rounded-2xl font-extrabold text-xs border-2 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                heliDownUi
                  ? 'bg-rose-500 text-white border-rose-200'
                  : 'bg-rose-950/90 text-rose-200 border-rose-400/50'
              }`}
            >
              <ArrowDown className="w-5 h-5" />
              <span>{lang === 'ar' ? 'هبوط' : 'Down'}</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdHeliUp(true);
              }}
              onPointerUp={() => holdHeliUp(false)}
              onPointerCancel={() => holdHeliUp(false)}
              className={`w-16 h-20 rounded-2xl font-extrabold text-xs border-2 flex flex-col items-center justify-center gap-0.5 shadow-lg transition-colors ${
                heliUpUi
                  ? 'bg-emerald-400 text-slate-950 border-emerald-100'
                  : 'bg-emerald-700/90 text-white border-emerald-300/60'
              }`}
            >
              <ArrowUp className="w-5 h-5" />
              <span>{lang === 'ar' ? 'صعود' : 'Up'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== DEDICATED FIGHTER JET FLIGHT CONTROLS ====================
  if (controlMode === 'jet') {
    return (
      <div
        dir="ltr"
        className="fixed inset-x-0 bottom-0 z-20 flex items-end justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pointer-events-none select-none [@media(max-height:500px)]:pb-2"
      >
        {/* Left Cluster: Jet Yaw/Roll & Throttle/Brake */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5 touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-left">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              holdGas(true);
            }}
            onPointerUp={() => holdGas(false)}
            onPointerCancel={() => holdGas(false)}
            aria-label="Jet Throttle"
            className={`w-14 h-13 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
              gasUi
                ? 'bg-sky-400 text-slate-950 border-sky-100'
                : 'bg-slate-950/80 text-white border-white/25'
            }`}
          >
            <ArrowUp className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setHeliYaw(1);
              }}
              onPointerUp={() => setHeliYaw(0)}
              onPointerCancel={() => setHeliYaw(0)}
              aria-label="Jet Left"
              className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                heliYawUi > 0.3
                  ? 'bg-sky-400 text-slate-950 border-sky-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ChevronLeft className="w-7 h-7" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdReverse(true);
              }}
              onPointerUp={() => holdReverse(false)}
              onPointerCancel={() => holdReverse(false)}
              aria-label="Jet Slow"
              className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                reverseUi
                  ? 'bg-amber-400 text-slate-950 border-amber-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ArrowDown className="w-6 h-6" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setHeliYaw(-1);
              }}
              onPointerUp={() => setHeliYaw(0)}
              onPointerCancel={() => setHeliYaw(0)}
              aria-label="Jet Right"
              className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                heliYawUi < -0.3
                  ? 'bg-sky-400 text-slate-950 border-sky-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* Right Cluster: Afterburner, Exit, Missile Fire, Descend, Ascend */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-right">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdSprint(true);
              }}
              onPointerUp={() => holdSprint(false)}
              onPointerCancel={() => holdSprint(false)}
              className="h-11 px-3 rounded-xl bg-sky-500/85 text-slate-950 font-extrabold text-xs border border-sky-200 active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'تيربو' : 'Turbo'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                inputRef.current.enterCarJustPressed = true;
              }}
              className="h-11 px-3.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs border border-amber-200 shadow-md active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'قفز' : 'Eject'}
            </button>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdFire(true);
              }}
              onPointerUp={() => holdFire(false)}
              onPointerCancel={() => holdFire(false)}
              className="w-16 h-16 rounded-full bg-rose-600/95 text-white font-extrabold text-xs border-2 border-rose-200 shadow-lg active:scale-95 active:bg-rose-500 transition-transform"
            >
              {lang === 'ar' ? 'صاروخ' : 'Missile'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdHeliDown(true);
              }}
              onPointerUp={() => holdHeliDown(false)}
              onPointerCancel={() => holdHeliDown(false)}
              className={`w-15 h-16 rounded-2xl font-extrabold text-xs border-2 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                heliDownUi
                  ? 'bg-amber-500 text-slate-950 border-amber-200'
                  : 'bg-slate-900/90 text-amber-200 border-amber-400/50'
              }`}
            >
              <ArrowDown className="w-5 h-5" />
              <span>{lang === 'ar' ? 'هبوط' : 'Down'}</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdHeliUp(true);
              }}
              onPointerUp={() => holdHeliUp(false)}
              onPointerCancel={() => holdHeliUp(false)}
              className={`w-16 h-20 rounded-2xl font-extrabold text-xs border-2 flex flex-col items-center justify-center gap-0.5 shadow-lg transition-colors ${
                heliUpUi
                  ? 'bg-emerald-400 text-slate-950 border-emerald-100'
                  : 'bg-emerald-700/90 text-white border-emerald-300/60'
              }`}
            >
              <ArrowUp className="w-5 h-5" />
              <span>{lang === 'ar' ? 'إقلاع' : 'Climb'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== DEDICATED VEHICLE, BOAT & TANK DRIVING CONTROLS ====================
  if (controlMode === 'car' || controlMode === 'boat' || controlMode === 'tank') {
    return (
      <div
        dir="ltr"
        className="fixed inset-x-0 bottom-0 z-20 flex items-end justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pointer-events-none select-none [@media(max-height:500px)]:pb-2"
      >
        {/* Left Cluster: Dedicated Steering Wheel + Left / Right Steering Paddles */}
        <div className="pointer-events-auto flex flex-col items-center gap-2 touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-left">
          {/* Draggable Steering Wheel Indicator */}
          <div
            onPointerDown={handleWheelDown}
            onPointerMove={handleWheelMove}
            onPointerUp={handleWheelUp}
            onPointerCancel={handleWheelUp}
            className="w-28 h-12 rounded-2xl bg-slate-950/75 border border-amber-400/45 flex items-center justify-center relative cursor-grab active:cursor-grabbing"
          >
            <svg
              viewBox="0 0 48 48"
              style={{ transform: `rotate(${-steerUi * 58}deg)` }}
              className="w-9 h-9 text-amber-300 transition-transform duration-75 pointer-events-none"
            >
              <circle
                cx="24"
                cy="24"
                r="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
              />
              <circle cx="24" cy="24" r="4" fill="currentColor" />
              <line
                x1="7"
                y1="24"
                x2="41"
                y2="24"
                stroke="currentColor"
                strokeWidth="3.5"
              />
              <line
                x1="24"
                y1="24"
                x2="24"
                y2="41"
                stroke="currentColor"
                strokeWidth="3.5"
              />
            </svg>
          </div>

          {/* Left & Right Directional Steering Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setSteerButton(1);
              }}
              onPointerUp={() => setSteerButton(0)}
              onPointerCancel={() => setSteerButton(0)}
              aria-label="Steer Left"
              className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                steerUi > 0.3
                  ? 'bg-amber-400 text-slate-950 border-amber-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ChevronLeft className="w-8 h-8" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setSteerButton(-1);
              }}
              onPointerUp={() => setSteerButton(0)}
              onPointerCancel={() => setSteerButton(0)}
              aria-label="Steer Right"
              className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-colors ${
                steerUi < -0.3
                  ? 'bg-amber-400 text-slate-950 border-amber-100'
                  : 'bg-slate-950/80 text-white border-white/25'
              }`}
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          </div>
        </div>

        {/* Right Cluster: Exit + Horn + Boost + Tank Cannon + Reverse / Brake / Gas Pedals */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-right">
          <div className="flex items-center gap-2">
            {controlMode === 'tank' && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  holdFire(true);
                }}
                onPointerUp={() => holdFire(false)}
                onPointerCancel={() => holdFire(false)}
                className="h-11 px-3.5 rounded-xl bg-rose-600 text-white font-extrabold text-xs border border-rose-200 shadow-md active:scale-95 transition-transform"
              >
                {lang === 'ar' ? 'قذيفة' : 'Cannon'}
              </button>
            )}

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                inputRef.current.hornJustPressed = true;
              }}
              className="h-11 px-3 rounded-xl bg-slate-900/85 text-amber-300 font-bold text-xs border border-amber-400/40 active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'زمور' : 'Horn'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdSprint(true);
              }}
              onPointerUp={() => holdSprint(false)}
              onPointerCancel={() => holdSprint(false)}
              className="h-11 px-3 rounded-xl bg-sky-500/85 text-slate-950 font-extrabold text-xs border border-sky-200 active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'تربو' : 'Boost'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                inputRef.current.enterCarJustPressed = true;
              }}
              className="h-11 px-3.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs border border-amber-200 shadow-md active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'نزول' : 'Exit'}
            </button>
          </div>

          {/* Dedicated Driving Pedals: Reverse, Brake, Gas */}
          <div className="flex items-end gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdReverse(true);
              }}
              onPointerUp={() => holdReverse(false)}
              onPointerCancel={() => holdReverse(false)}
              className={`w-14 h-14 rounded-2xl font-bold text-xs border-2 transition-colors ${
                reverseUi
                  ? 'bg-amber-400 text-slate-950 border-amber-100'
                  : 'bg-slate-900/85 text-amber-200 border-white/25'
              }`}
            >
              {lang === 'ar' ? 'رجوع' : 'Rev'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdBrake(true);
              }}
              onPointerUp={() => holdBrake(false)}
              onPointerCancel={() => holdBrake(false)}
              className={`w-15 h-16 rounded-2xl font-extrabold text-xs border-2 transition-colors ${
                brakeUi
                  ? 'bg-rose-500 text-white border-rose-200'
                  : 'bg-rose-950/90 text-rose-200 border-rose-400/50'
              }`}
            >
              {controlMode === 'boat'
                ? lang === 'ar'
                  ? 'توقف'
                  : 'Stop'
                : lang === 'ar'
                  ? 'فرامل'
                  : 'Brake'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                holdGas(true);
              }}
              onPointerUp={() => holdGas(false)}
              onPointerCancel={() => holdGas(false)}
              className={`w-16 h-20 rounded-2xl font-extrabold text-sm border-2 shadow-lg transition-colors ${
                gasUi
                  ? 'bg-emerald-400 text-slate-950 border-emerald-100'
                  : 'bg-emerald-700/90 text-white border-emerald-300/60'
              }`}
            >
              {controlMode === 'boat'
                ? lang === 'ar'
                  ? 'إبحار'
                  : 'Sail'
                : lang === 'ar'
                  ? 'بنزين'
                  : 'Gas'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== ON-FOOT & COMBAT TOUCH CONTROLS ====================
  return (
    <div
      dir="ltr"
      className="fixed inset-x-0 bottom-0 z-20 flex items-end justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pointer-events-none select-none [@media(max-height:500px)]:pb-2"
    >
      {/* Left Virtual Analog Joystick (On Foot Only) */}
      <div
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyUp}
        onPointerCancel={handleJoyUp}
        className="pointer-events-auto relative w-32 h-32 rounded-full bg-slate-950/65 border-2 border-amber-400/50 flex items-center justify-center touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-left"
      >
        <div className="w-12 h-12 rounded-full border border-white/15 pointer-events-none" />
        <div
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
          className="absolute w-14 h-14 rounded-full bg-amber-400/90 border-2 border-amber-100 shadow-md pointer-events-none"
        />
      </div>

      {/* Right Ergonomic On-Foot Thumb Cluster */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none [@media(max-height:500px)]:scale-[0.82] [@media(max-height:500px)]:origin-bottom-right">
        {/* Contextual Row: Enter Car / Interact / Weapon Cycle */}
        <div className="flex items-center gap-2">
          {nearVehicle && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                inputRef.current.enterCarJustPressed = true;
              }}
              className="min-w-[58px] h-12 px-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs border border-amber-200 shadow-md active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'ركوب' : 'Drive'}
            </button>
          )}

          {hasSpot && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                inputRef.current.interactJustPressed = true;
              }}
              className="min-w-[58px] h-12 px-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs border border-emerald-200 shadow-md active:scale-95 transition-transform"
            >
              {lang === 'ar' ? 'تفاعل' : 'Use'}
            </button>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onCycleWeapon();
            }}
            className="min-w-[58px] h-12 px-3 rounded-xl bg-slate-900/85 text-amber-300 font-bold text-xs border border-amber-400/40 active:scale-95 transition-transform"
          >
            {lang === 'ar' ? 'سلاح' : 'Weapon'}
          </button>
        </div>

        {/* Combat & Stealth Row */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              inputRef.current.crouch = !inputRef.current.crouch;
            }}
            className={`min-w-[54px] h-12 px-3 rounded-full font-bold text-xs border transition-colors ${
              crouching
                ? 'bg-sky-400 text-slate-950 border-sky-200'
                : 'bg-slate-900/85 text-slate-200 border-white/25'
            }`}
          >
            {lang === 'ar' ? 'انحناء' : 'Crouch'}
          </button>

          {isArmed && (
            <>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  inputRef.current.reloadJustPressed = true;
                }}
                aria-label="Reload"
                className="w-12 h-12 rounded-full bg-slate-900/85 text-slate-200 border border-white/25 flex items-center justify-center active:bg-amber-400 active:text-slate-950"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  inputRef.current.aim = !inputRef.current.aim;
                }}
                aria-label="Aim"
                className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors ${
                  aiming
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-slate-900/85 text-amber-300 border-amber-400/40'
                }`}
              >
                <Crosshair className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Primary Action Row: Fire + Sprint + Jump */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              holdFire(true);
            }}
            onPointerUp={() => holdFire(false)}
            onPointerCancel={() => holdFire(false)}
            className="w-16 h-16 rounded-full bg-rose-600/90 text-white font-extrabold text-xs border-2 border-rose-300 shadow-lg active:scale-95 active:bg-rose-500 transition-transform"
          >
            {isArmed
              ? lang === 'ar'
                ? 'إطلاق'
                : 'Fire'
              : lang === 'ar'
                ? 'ضرب'
                : 'Hit'}
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              holdSprint(true);
            }}
            onPointerUp={() => holdSprint(false)}
            onPointerCancel={() => holdSprint(false)}
            className="w-14 h-14 rounded-full bg-slate-900/85 text-white font-bold text-xs border border-white/25 active:bg-amber-500 active:text-slate-950 transition-colors"
          >
            {lang === 'ar' ? 'ركض' : 'Sprint'}
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              inputRef.current.jumpJustPressed = true;
            }}
            className="w-14 h-14 rounded-full bg-slate-900/85 text-white font-bold text-xs border border-white/25 active:bg-sky-400 active:text-slate-950 transition-colors"
          >
            {lang === 'ar' ? 'قفز' : 'Jump'}
          </button>
        </div>
      </div>
    </div>
  );
};
