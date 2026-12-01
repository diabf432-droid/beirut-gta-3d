import React, { useState } from 'react';
import {
  Car,
  Compass,
  Crosshair,
  Dice5,
  Eye,
  EyeOff,
  Flag,
  Gamepad2,
  Lock,
  Map as MapIcon,
  MapPin,
  Moon,
  Pause,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { I18N } from '../game/i18n';
import {
  HudSnapshot,
  Language,
  MissionId,
  StoreItemId,
  VehicleType,
  WeaponId,
} from '../game/types';
import { MISSIONS, STORE_ITEMS, VEHICLE_SPECS, WEAPON_SPECS } from '../game/worldData';
import { Minimap } from './Minimap';
import { Weapon3DPreview } from './Weapon3DPreview';

interface GameHUDProps {
  hud: HudSnapshot;
  lang: Language;
  showTouchControls: boolean;
  garageOpen: boolean;
  armoryOpen: boolean;
  casinoOpen: boolean;
  storeOpen: boolean;
  onSetGarageOpen: (open: boolean) => void;
  onSetArmoryOpen: (open: boolean) => void;
  onSetCasinoOpen: (open: boolean) => void;
  onSetStoreOpen: (open: boolean) => void;
  onBuyStoreItem: (id: StoreItemId) => boolean;
  onStealStoreItem: (id: StoreItemId) => boolean;
  onUseStoreItem: (id: StoreItemId) => boolean;
  onPlayCasino: (
    mode: 'roulette' | 'blackjack',
    bet: number,
  ) => {
    ok: boolean;
    won: boolean;
    delta: number;
    summaryAr: string;
    summaryEn: string;
  };
  onOpenMap: () => void;
  onRepairVehicle: () => boolean;
  onToggleLang: () => void;
  onToggleMute: () => void;
  onCycleTimeOfDay: () => void;
  onToggleTouchControls: () => void;
  onPauseToggle: () => void;
  onRestart: () => void;
  onResetSave: () => void;
  onRespawnFromBusted: () => void;
  onStartMission: (id: MissionId) => void;
  onAbortMission: () => void;
  onSelectVehicle: (type: VehicleType) => boolean;
  onEquipWeapon: (id: WeaponId) => void;
  onBuyOrEquipWeapon: (id: WeaponId) => boolean;
  onBuyAmmo: (id: WeaponId) => boolean;
}

const WEAPON_ORDER: WeaponId[] = [
  'unarmed',
  'pistol',
  'shotgun',
  'smg',
  'rifle',
];

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  lang,
  showTouchControls,
  garageOpen,
  armoryOpen,
  casinoOpen,
  storeOpen,
  onSetGarageOpen,
  onSetArmoryOpen,
  onSetCasinoOpen,
  onSetStoreOpen,
  onBuyStoreItem,
  onStealStoreItem,
  onUseStoreItem,
  onPlayCasino,
  onOpenMap,
  onRepairVehicle,
  onToggleLang,
  onToggleMute,
  onCycleTimeOfDay,
  onToggleTouchControls,
  onPauseToggle,
  onRestart,
  onResetSave,
  onRespawnFromBusted,
  onStartMission,
  onAbortMission,
  onSelectVehicle,
  onEquipWeapon,
  onBuyOrEquipWeapon,
  onBuyAmmo,
}) => {
  const t = I18N[lang];
  const [zenHud, setZenHud] = useState(false);
  const [modalTab, setModalTab] = useState<
    'missions' | 'store' | 'armory' | 'garage' | 'casino' | 'controls'
  >('missions');
  const [casinoBet, setCasinoBet] = useState(50);
  const [casinoOutcome, setCasinoOutcome] = useState<{
    won: boolean;
    summaryAr: string;
    summaryEn: string;
  } | null>(null);

  const isPaused = hud.phase === 'paused';
  const isBusted = hud.phase === 'busted';
  const showModal = !isBusted && (isPaused || garageOpen || armoryOpen || casinoOpen || storeOpen);
  const activeTab = garageOpen && !isPaused
    ? 'garage'
    : armoryOpen && !isPaused
      ? 'armory'
      : casinoOpen && !isPaused
        ? 'casino'
        : storeOpen && !isPaused
          ? 'store'
          : modalTab;

  const closeModal = () => {
    if (garageOpen) onSetGarageOpen(false);
    if (armoryOpen) onSetArmoryOpen(false);
    if (casinoOpen) onSetCasinoOpen(false);
    if (storeOpen) onSetStoreOpen(false);
    if (isPaused) onPauseToggle();
  };

  const equippedInv = hud.weapons[hud.equippedWeapon];
  const equippedSpec = WEAPON_SPECS[hud.equippedWeapon];
  const cycleNextOwnedWeapon = () => {
    const owned = WEAPON_ORDER.filter((w) => hud.weapons[w]?.owned);
    if (owned.length <= 1) return;
    const idx = owned.indexOf(hud.equippedWeapon);
    onEquipWeapon(owned[(idx + 1) % owned.length]);
  };
  const vehHpPct =
    hud.vehicleMaxHp > 0
      ? Math.max(0, Math.min(100, Math.round((hud.vehicleHp / hud.vehicleMaxHp) * 100)))
      : 100;

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-20 pointer-events-none select-none"
    >
      {/* Aiming Reticle */}
      {!zenHud &&
        !showModal &&
        !isBusted &&
        !hud.inVehicle &&
        hud.aiming &&
        hud.equippedWeapon !== 'unarmed' && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative w-7 h-7 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow" />
              <div className="absolute top-0 w-0.5 h-2 bg-white/85" />
              <div className="absolute bottom-0 w-0.5 h-2 bg-white/85" />
              <div className="absolute left-0 h-0.5 w-2 bg-white/85" />
              <div className="absolute right-0 h-0.5 w-2 bg-white/85" />
            </div>
          </div>
        )}

      {/* Top Perimeter Bar */}
      {!zenHud && (
        <div className="flex items-start justify-between gap-2 pt-[max(0.5rem,env(safe-area-inset-top))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4 [@media(max-height:500px)]:py-1.5">
          {/* Cluster 1: Cash, Health, 5-Star Wanted, District */}
          <div className="flex flex-col gap-1 pointer-events-none">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#0e151f]/90 border border-white/12 shadow-md [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:px-2.5">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-slate-400">{t.cashLabel}</span>
                <span className="font-mono-num text-base sm:text-lg font-bold text-emerald-400 tabular-nums">
                  ${hud.cash.toLocaleString()}
                </span>
              </div>

              <span className="text-white/20">|</span>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">{t.healthLabel}</span>
                <div className="w-16 sm:w-20 h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.health > 40 ? 'bg-amber-400' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.health))}%` }}
                  />
                </div>
              </div>

              {hud.armor > 0 && (
                <>
                  <span className="text-white/20">|</span>
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-300" />
                    <div className="w-14 sm:w-16 h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-cyan-400 transition-all duration-150"
                        style={{
                          width: `${Math.max(0, Math.min(100, Math.round((hud.armor / Math.max(1, hud.maxArmor)) * 100)))}%`,
                        }}
                      />
                    </div>
                  </div>
                </>
              )}

              {hud.wantedLevel > 0 && (
                <>
                  <span className="text-white/20">|</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= hud.wantedLevel
                            ? hud.wantedEvading
                              ? 'fill-amber-400 text-amber-300'
                              : 'fill-rose-500 text-rose-400'
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                    {hud.wantedEvading && (
                      <span className="text-[11px] font-mono-num font-bold text-amber-300 ms-1">
                        {t.evadingLabel} {hud.wantedCooldown}s
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* District & Stance/Vehicle Readout */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0e151f]/82 border border-white/10 w-fit text-xs text-slate-200">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-semibold">{t.districts[hud.district]}</span>
                <span className="text-white/30">·</span>
                <span className="text-slate-300">
                  {hud.inVehicle && hud.vehicleType
                    ? t.vehicles[hud.vehicleType].name
                    : hud.crouching
                      ? t.crouching
                      : t.onFoot}
                </span>
              </div>

              {hud.customPinX !== null && hud.customPinZ !== null && (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0e151f]/85 border border-cyan-400/40 text-xs font-mono-num font-bold text-cyan-300">
                  <span>GPS</span>
                  <span>
                    {Math.round(
                      Math.hypot(
                        hud.customPinX - hud.playerX,
                        hud.customPinZ - hud.playerZ,
                      ),
                    )}
                    m
                  </span>
                </div>
              )}

              {hud.activeGangZone && (
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${
                    hud.gangHostile
                      ? 'bg-rose-950/90 border-rose-400/60 text-rose-200'
                      : 'bg-[#0e151f]/82 border-amber-400/35 text-amber-200'
                  }`}
                >
                  <span>
                    {t.gangTerritoryLabel}: {t.gangs[hud.activeGangZone]}
                  </span>
                  {hud.gangHostile && (
                    <span className="text-rose-400 font-extrabold">
                      · {t.gangHostileTag}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Cluster 2: Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 pointer-events-auto [@media(max-height:500px)]:gap-1">
            <button
              type="button"
              onClick={onOpenMap}
              title={t.cityMapTitle}
              className="h-10 px-2.5 sm:px-3 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-cyan-400/35 text-cyan-300 flex items-center gap-1.5 text-xs font-bold cursor-pointer [@media(max-height:500px)]:h-8 [@media(max-height:500px)]:px-2"
            >
              <MapIcon className="w-4 h-4" />
              <span className="hidden sm:inline [@media(max-height:500px)]:hidden">{t.mapBtnLabel}</span>
            </button>

            <button
              type="button"
              onClick={onCycleTimeOfDay}
              title={t.timeOfDayLabels[hud.timeOfDay]}
              className="h-10 px-2.5 sm:px-3 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-white/15 text-amber-200 flex items-center gap-1.5 text-xs font-bold cursor-pointer [@media(max-height:500px)]:h-8 [@media(max-height:500px)]:px-2"
            >
              {hud.timeOfDay === 'sunrise' ? (
                <Sunrise className="w-4 h-4 text-amber-300" />
              ) : hud.timeOfDay === 'day' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : hud.timeOfDay === 'sunset' ? (
                <Sunset className="w-4 h-4 text-orange-400" />
              ) : (
                <Moon className="w-4 h-4 text-sky-300" />
              )}
              <span className="hidden md:inline [@media(max-height:500px)]:hidden">
                {t.timeOfDayLabels[hud.timeOfDay]}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSetGarageOpen(false);
                onSetArmoryOpen(false);
                onSetCasinoOpen(false);
                setModalTab('store');
                onSetStoreOpen(true);
              }}
              title={t.storeTitle}
              className="h-10 px-2.5 sm:px-3 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-emerald-400/35 text-emerald-300 flex items-center gap-1.5 text-xs font-bold cursor-pointer [@media(max-height:500px)]:h-8 [@media(max-height:500px)]:px-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden md:inline [@media(max-height:500px)]:hidden">{t.bagBtnLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSetGarageOpen(false);
                onSetCasinoOpen(false);
                onSetStoreOpen(false);
                setModalTab('armory');
                onSetArmoryOpen(true);
              }}
              title={t.weaponShopTitle}
              className="h-10 px-2.5 sm:px-3 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-white/15 text-rose-300 flex items-center gap-1.5 text-xs font-bold cursor-pointer [@media(max-height:500px)]:h-8 [@media(max-height:500px)]:px-2"
            >
              <Crosshair className="w-4 h-4" />
              <span className="hidden md:inline [@media(max-height:500px)]:hidden">{t.weaponShopTitle}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSetArmoryOpen(false);
                onSetCasinoOpen(false);
                onSetStoreOpen(false);
                setModalTab('garage');
                onSetGarageOpen(true);
              }}
              title={t.garageTitle}
              className="h-10 px-2.5 sm:px-3 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-white/15 text-sky-300 flex items-center gap-1.5 text-xs font-bold cursor-pointer [@media(max-height:500px)]:h-8 [@media(max-height:500px)]:px-2"
            >
              <Car className="w-4 h-4" />
              <span className="hidden md:inline [@media(max-height:500px)]:hidden">{t.garageTitle}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              title={hud.muted ? t.unmuteAudio : t.muteAudio}
              className="w-10 h-10 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer [@media(max-height:500px)]:w-8 [@media(max-height:500px)]:h-8"
            >
              {hud.muted ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="h-10 px-3 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-white/15 text-amber-300 text-xs font-bold cursor-pointer [@media(max-height:500px)]:h-8 [@media(max-height:500px)]:px-2"
            >
              {t.languageLabel}
            </button>

            <button
              type="button"
              onClick={() => setZenHud(true)}
              title={t.hideHud}
              className="w-10 h-10 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-white/15 text-slate-300 flex items-center justify-center cursor-pointer [@media(max-height:500px)]:w-8 [@media(max-height:500px)]:h-8"
            >
              <EyeOff className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onPauseToggle}
              title={t.pause}
              className="h-10 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer [@media(max-height:500px)]:h-8 [@media(max-height:500px)]:px-2.5"
            >
              <Pause className="w-4 h-4" />
              <span className="hidden sm:inline [@media(max-height:500px)]:hidden">{t.pause}</span>
            </button>
          </div>
        </div>
      )}

      {/* Restore HUD Button in Zen Mode */}
      {zenHud && (
        <div className="p-3 flex justify-end pointer-events-auto">
          <button
            type="button"
            onClick={() => setZenHud(false)}
            className="h-9 px-3 rounded-lg bg-[#0e151f]/85 border border-white/15 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t.showHud}</span>
          </button>
        </div>
      )}

      {/* Active Mission Objective Banner (Top-Center) */}
      {!zenHud && hud.activeMission && (
        <div className="mx-auto mt-1 max-w-md px-3 flex justify-center [@media(max-height:500px)]:mt-0.5 [@media(max-height:500px)]:max-w-sm">
          <div className="w-full px-4 py-2 rounded-xl bg-[#0e151f]/92 border border-amber-400/50 shadow-lg space-y-1.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
            <div className="flex items-center gap-3">
              <Compass className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="flex-1 text-xs sm:text-sm font-semibold text-white">
                {lang === 'ar' ? hud.missionObjectiveAr : hud.missionObjectiveEn}
              </div>
              <span className="text-xs text-slate-300 font-mono-num tabular-nums shrink-0">
                {hud.missionStep + 1}/{hud.missionTotalSteps}
              </span>
              {hud.missionTimer > 0 && (
                <span
                  className={`font-mono-num text-sm font-bold tabular-nums shrink-0 ${
                    hud.missionTimer <= 15 ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  {hud.missionTimer}s
                </span>
              )}
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-200"
                style={{
                  width: `${Math.round(
                    ((hud.missionStep + 0.25) /
                      Math.max(1, hud.missionTotalSteps)) *
                      100,
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Banner */}
      {(hud.notificationAr || hud.notificationEn) && (
        <div className="mx-auto mt-2 max-w-md px-3 flex justify-center [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:max-w-sm">
          <div className="px-4 py-2 rounded-xl bg-emerald-950/95 border border-emerald-400/50 text-emerald-100 text-xs sm:text-sm font-bold shadow-lg text-center [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:px-3">
            {lang === 'ar' ? hud.notificationAr : hud.notificationEn}
          </div>
        </div>
      )}

      {/* WebGL Context Lost Warning */}
      {hud.webglLost && (
        <div className="mx-auto mt-3 max-w-sm px-4 py-2 rounded-lg bg-rose-950/95 border border-rose-400/50 text-rose-100 text-xs text-center">
          {t.webglLostMsg}
        </div>
      )}

      {/* Contextual Action Prompt */}
      {!zenHud && !showModal && !isBusted && (hud.nearVehicle || hud.nearSpot) && (
        <div
          className={`fixed inset-x-0 flex justify-center px-4 ${
            showTouchControls
              ? 'bottom-48 [@media(max-height:500px)]:bottom-28'
              : 'bottom-8'
          }`}
        >
          {(!hud.inVehicle || hud.nearSpot?.kind === 'gas_station') && (
            <div className="px-4 py-2 rounded-xl bg-[#0e151f]/92 border border-amber-400/45 text-amber-200 text-xs sm:text-sm font-bold shadow-md [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:px-3">
              {hud.nearVehicle && !hud.inVehicle
                ? t.enterCarPrompt
                : hud.nearSpot?.kind === 'cafe'
                  ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.cafePrompt}`
                  : hud.nearSpot?.kind === 'garage'
                    ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.garagePrompt}`
                    : hud.nearSpot?.kind === 'weapon_shop'
                      ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.weaponShopPrompt}`
                      : hud.nearSpot?.kind === 'police_station'
                        ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.policeStationPrompt}`
                        : hud.nearSpot?.kind === 'gas_station'
                          ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.gasPrompt}`
                          : hud.nearSpot?.kind === 'casino'
                            ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.casinoPrompt}`
                            : hud.nearSpot?.kind === 'hospital'
                              ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.hospitalPrompt}`
                              : hud.nearSpot?.kind === 'store'
                                ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.storePrompt}`
                                : hud.nearSpot?.kind === 'courthouse'
                                  ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.courthousePrompt}`
                                  : hud.nearSpot?.kind === 'intel'
                                    ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.intelPrompt}`
                                    : hud.nearSpot?.kind === 'dock'
                                      ? `${hud.nearSpot[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.dockPrompt}`
                                      : `${hud.nearSpot?.[lang === 'ar' ? 'nameAr' : 'nameEn']} · ${t.missionPrompt}`}
            </div>
          )}
        </div>
      )}

      {/* Minimap & Speedometer/Damage Perimeter */}
      {!zenHud && (
        <div
          dir="ltr"
          className={`fixed z-20 flex items-end gap-3 pointer-events-none ${
            showTouchControls
              ? 'top-24 left-[max(0.75rem,env(safe-area-inset-left))] scale-75 origin-top-left [@media(max-height:500px)]:top-14 [@media(max-height:500px)]:scale-[0.62]'
              : 'bottom-4 left-4'
          }`}
        >
          <Minimap hud={hud} size={138} />

          {hud.inVehicle && (
            <div className="px-3.5 py-2 rounded-xl bg-[#0e151f]/90 border border-white/12 flex flex-col gap-1.5 shadow-md">
              <div className="flex items-baseline gap-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono-num text-2xl font-bold text-amber-300 tabular-nums">
                    {hud.speedKmh}
                  </span>
                  <span className="text-xs text-slate-300">{t.speedUnit}</span>
                </div>
                {(hud.controlMode === 'heli' || hud.controlMode === 'jet') && (
                  <div className="flex items-baseline gap-1 border-s border-white/15 ps-2">
                    <span className="font-mono-num text-lg font-bold text-cyan-300 tabular-nums">
                      {hud.altitudeM}
                    </span>
                    <span className="text-[11px] text-cyan-200">{t.altitudeUnit}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Wrench className="w-3 h-3 text-slate-400" />
                <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      vehHpPct > 45 ? 'bg-emerald-400' : 'bg-rose-500'
                    }`}
                    style={{ width: `${vehHpPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Equipped Weapon & Quick-Switch Bar (On Foot) */}
      {!zenHud && !hud.inVehicle && !showModal && !isBusted && (
        <div
          className={`fixed z-20 flex flex-col gap-1.5 pointer-events-auto ${
            showTouchControls
              ? 'top-20 right-[max(0.75rem,env(safe-area-inset-right))] items-end [@media(max-height:500px)]:top-12 [@media(max-height:500px)]:scale-[0.8] [@media(max-height:500px)]:origin-top-right'
              : 'bottom-4 right-4 items-end'
          }`}
        >
          <button
            type="button"
            onClick={cycleNextOwnedWeapon}
            className="px-3 py-2 rounded-xl bg-[#0e151f]/90 hover:bg-[#182333] border border-white/15 shadow-md flex items-center gap-3 cursor-pointer text-start transition-colors"
          >
            <div className="w-16 h-9 rounded-lg bg-[#090e16] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              <Weapon3DPreview id={hud.equippedWeapon} className="w-16 h-9" />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="text-xs font-bold text-white">
                {t.weapons[hud.equippedWeapon].name}
              </div>
              {hud.equippedWeapon !== 'unarmed' && equippedSpec && equippedInv && (
                <>
                  <div className="font-mono-num text-xs font-bold tabular-nums text-amber-300">
                    {hud.reloading
                      ? t.reloading
                      : `${equippedInv.ammoInMag} / ${equippedInv.ammoReserve}`}
                  </div>
                  <div className="w-24 h-1 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        hud.reloading ? 'bg-cyan-400' : 'bg-amber-400'
                      }`}
                      style={{
                        width: hud.reloading
                          ? '65%'
                          : `${Math.round(
                              (equippedInv.ammoInMag / Math.max(1, equippedSpec.magSize)) * 100,
                            )}%`,
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          </button>

          {!showTouchControls && (
            <div className="flex items-center gap-1">
              {WEAPON_ORDER.map((wId, idx) => {
                const owned = hud.weapons[wId]?.owned;
                if (!owned) return null;
                const active = hud.equippedWeapon === wId;
                return (
                  <button
                    key={wId}
                    type="button"
                    onClick={() => onEquipWeapon(wId)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-[#0e151f]/85 text-slate-300 border-white/10 hover:text-white'
                    }`}
                  >
                    {idx + 1}. {t.weapons[wId].name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Desktop Bottom-Right Exit & Weapon Hint when driving/flying */}
      {!zenHud && !showTouchControls && hud.inVehicle && (
        <div className="fixed bottom-4 right-4 flex flex-col items-end gap-1.5">
          {(hud.controlMode === 'jet' || hud.controlMode === 'tank') && (
            <div className="px-3 py-1.5 rounded-lg bg-rose-950/90 border border-rose-400/50 text-xs font-bold text-rose-200">
              {hud.controlMode === 'jet'
                ? `Ctrl / Click · ${t.fireMissileBtn} · Space / C`
                : `Space / Ctrl / Click · ${t.fireCannonBtn}`}
            </div>
          )}
          <div className="px-3 py-1.5 rounded-lg bg-[#0e151f]/85 border border-white/10 text-xs text-slate-300">
            {t.exitCarPrompt}
          </div>
        </div>
      )}

      {/* Busted / Hospitalized Overlay */}
      {isBusted && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-md rounded-2xl bg-[#101824] border border-rose-500/45 shadow-2xl p-6 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-rose-500/20 border border-rose-400/50 flex items-center justify-center">
              <ShieldAlert className="w-7 h-7 text-rose-400" />
            </div>
            <h2 className="font-display text-2xl font-black text-white">
              {t.bustedTitle}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t.bustedDesc}
            </p>
            <button
              type="button"
              onClick={onRespawnFromBusted}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm cursor-pointer"
            >
              {t.respawnBtn}
            </button>
          </div>
        </div>
      )}

      {/* Pause / Missions / Armory / Garage / Casino Modal */}
      {showModal && (
        <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-2.5 sm:p-4 pointer-events-auto">
          <div className="w-full max-w-3xl max-h-[92dvh] rounded-2xl bg-[#101824] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSetGarageOpen(false);
                    onSetArmoryOpen(false);
                    onSetCasinoOpen(false);
                    onSetStoreOpen(false);
                    setModalTab('missions');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'missions'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{t.missionsTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSetGarageOpen(false);
                    onSetArmoryOpen(false);
                    onSetCasinoOpen(false);
                    onSetStoreOpen(true);
                    setModalTab('store');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'store'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{t.storeTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSetGarageOpen(false);
                    onSetCasinoOpen(false);
                    onSetStoreOpen(false);
                    onSetArmoryOpen(true);
                    setModalTab('armory');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'armory'
                      ? 'bg-rose-400 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{t.weaponShopTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSetArmoryOpen(false);
                    onSetCasinoOpen(false);
                    onSetStoreOpen(false);
                    onSetGarageOpen(true);
                    setModalTab('garage');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'garage'
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  <span>{t.garageTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSetArmoryOpen(false);
                    onSetGarageOpen(false);
                    onSetStoreOpen(false);
                    onSetCasinoOpen(true);
                    setModalTab('casino');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'casino'
                      ? 'bg-pink-400 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Dice5 className="w-3.5 h-3.5" />
                  <span>{t.casinoTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSetGarageOpen(false);
                    onSetArmoryOpen(false);
                    onSetCasinoOpen(false);
                    onSetStoreOpen(false);
                    setModalTab('controls');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'controls'
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>{t.controlsTitle}</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-num text-sm font-bold text-emerald-400">
                  ${hud.cash.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                >
                  {isPaused ? t.resume : t.close}
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
              {activeTab === 'missions' && (
                <>
                  {hud.activeMission && (
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/40">
                      <span className="text-sm font-bold text-amber-200">
                        {t.missions[hud.activeMission].title} ({t.activeTag})
                      </span>
                      <button
                        type="button"
                        onClick={onAbortMission}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                      >
                        {t.abortMission}
                      </button>
                    </div>
                  )}

                  {MISSIONS.map((m) => {
                    const info = t.missions[m.id];
                    const done = hud.completedMissions.includes(m.id);
                    const isCurrent = hud.activeMission === m.id;
                    const locked =
                      hud.completedMissions.length < m.unlockAfterCompleted;
                    return (
                      <div
                        key={m.id}
                        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          locked
                            ? 'bg-[#121a25] border-white/5 opacity-70'
                            : 'bg-[#16202e] border-white/10'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-white">
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 text-[11px]">
                              {t.missionCategories[m.category]}
                            </span>
                            <span>{info.title}</span>
                            <span className="text-xs font-mono-num text-emerald-400">
                              +${m.reward}
                            </span>
                            {m.repeatable && (
                              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px]">
                                {t.repeatableTag}
                              </span>
                            )}
                            {done && (
                              <span className="text-xs text-amber-300">
                                · {t.completedTag}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {locked ? t.unlockRequirement : info.brief}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            onSetGarageOpen(false);
                            onSetArmoryOpen(false);
                            onSetStoreOpen(false);
                            onStartMission(m.id);
                          }}
                          className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                            locked
                              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              : isCurrent
                                ? 'bg-amber-500 text-slate-950 cursor-pointer'
                                : 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                          }`}
                        >
                          {locked && <Lock className="w-3.5 h-3.5" />}
                          <span>
                            {locked
                              ? t.lockedMission
                              : done && m.repeatable
                                ? t.replayMission
                                : t.startMission}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </>
              )}

              {activeTab === 'store' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-[#13222b] border border-emerald-400/30 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-200">{t.storeSubtitle}</p>
                    <div className="flex items-center gap-3 text-xs font-mono-num font-bold">
                      <span className="text-amber-300">
                        {t.healthLabel}: {hud.health}/{hud.maxHealth}
                      </span>
                      <span className="text-cyan-300">
                        {t.armorLabel}: {hud.armor}/{hud.maxArmor}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(STORE_ITEMS) as StoreItemId[]).map((id) => {
                      const spec = STORE_ITEMS[id];
                      const info = t.storeItems[id];
                      const qty = hud.inventory[id] ?? 0;
                      const canAfford = hud.cash >= spec.price;
                      return (
                        <div
                          key={id}
                          className="p-4 rounded-xl bg-[#16202e] border border-white/10 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-white">
                                {info.name}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-300 text-[11px] font-mono-num font-bold">
                                {t.inBagLabel}: {qty}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {info.desc}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyStoreItem(id)}
                              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold ${
                                canAfford
                                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {t.buyItemBtn} (${spec.price})
                            </button>

                            <button
                              type="button"
                              onClick={() => onStealStoreItem(id)}
                              className="py-2 px-3 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                            >
                              {t.stealItemBtn}
                            </button>

                            {qty > 0 && (
                              <button
                                type="button"
                                onClick={() => onUseStoreItem(id)}
                                className="py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
                              >
                                {id === 'luxury_watch'
                                  ? `+$${spec.cashValue}`
                                  : t.useItemBtn}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'armory' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {WEAPON_ORDER.map((wId) => {
                    const spec = WEAPON_SPECS[wId];
                    const inv = hud.weapons[wId];
                    const info = t.weapons[wId];
                    const owned = inv?.owned ?? false;
                    const equipped = hud.equippedWeapon === wId;
                    const canAffordWeapon = hud.cash >= spec.price;
                    const canAffordAmmo = hud.cash >= spec.ammoPrice;

                    return (
                      <div
                        key={wId}
                        className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                          equipped
                            ? 'bg-[#1c2838] border-amber-400/50'
                            : 'bg-[#16202e] border-white/10'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-white">
                              {info.name}
                            </span>
                            <span className="text-xs font-mono-num font-bold text-amber-300">
                              {equipped
                                ? t.equippedTag
                                : owned
                                  ? t.owned
                                  : `$${spec.price}`}
                            </span>
                          </div>

                          <div className="rounded-xl bg-[#0b111b] border border-white/10 px-3 py-2 flex items-center justify-between gap-3">
                            <Weapon3DPreview id={wId} className="w-32 h-16" />
                            {wId !== 'unarmed' && (
                              <div className="flex flex-col items-end text-[11px] font-mono-num tabular-nums text-slate-300 space-y-0.5">
                                <span>
                                  {t.damageLabel}: {spec.damage}
                                  {spec.pellets > 1 ? `×${spec.pellets}` : ''}
                                </span>
                                <span>
                                  {t.rangeLabel}: {spec.range}m · {spec.magSize}
                                </span>
                                {owned && (
                                  <span className="text-emerald-300 font-bold">
                                    {t.ammoLabel}: {inv.ammoInMag}/{inv.ammoReserve}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed">
                            {info.desc}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!owned && !canAffordWeapon}
                            onClick={() => onBuyOrEquipWeapon(wId)}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                              equipped
                                ? 'bg-emerald-500 text-slate-950 cursor-pointer'
                                : owned
                                  ? 'bg-sky-400 hover:bg-sky-300 text-slate-950 cursor-pointer'
                                  : canAffordWeapon
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {equipped
                              ? t.equippedTag
                              : owned
                                ? t.equipWeapon
                                : `${t.buyWeapon} ($${spec.price})`}
                          </button>

                          {owned && wId !== 'unarmed' && (
                            <button
                              type="button"
                              disabled={!canAffordAmmo}
                              onClick={() => onBuyAmmo(wId)}
                              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                                canAffordAmmo
                                  ? 'bg-slate-700 hover:bg-slate-600 text-amber-200 cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              +{spec.ammoPackSize} (${spec.ammoPrice})
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'garage' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const ok = onRepairVehicle();
                        if (ok) closeModal();
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>{t.repairVehicleBtn}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(VEHICLE_SPECS) as VehicleType[]).map((vType) => {
                      const spec = VEHICLE_SPECS[vType];
                      const info = t.vehicles[vType];
                      const owned = hud.unlockedVehicles.includes(vType);
                      const canAfford = hud.cash >= spec.price;
                      return (
                        <div
                          key={vType}
                          className="p-4 rounded-xl bg-[#16202e] border border-white/10 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-white">
                                {info.name}
                              </span>
                              <span className="text-xs font-mono-num text-amber-300">
                                {owned ? t.owned : `$${spec.price}`}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300">{info.desc}</p>
                            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono-num pt-1">
                              <span>
                                {Math.round(spec.maxSpeed * 3.6)} {t.speedUnit}
                              </span>
                              <span>HP {spec.maxHp}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!owned && !canAfford}
                            onClick={() => {
                              const ok = onSelectVehicle(vType);
                              if (ok) closeModal();
                            }}
                            className={`w-full py-2 rounded-lg text-xs font-bold ${
                              owned
                                ? 'bg-sky-400 hover:bg-sky-300 text-slate-950 cursor-pointer'
                                : canAfford
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {owned ? t.spawnVehicle : t.unlockAndDrive}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'casino' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-[#28132b] to-[#13192b] border border-pink-400/35 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-pink-200 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>{t.casinoTitle}</span>
                        </h3>
                        <p className="text-xs text-slate-300 mt-0.5">
                          {t.casinoSubtitle}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-black/40 border border-emerald-400/35 font-mono-num text-sm font-bold text-emerald-300">
                        ${hud.cash.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs font-bold text-slate-300">
                        {t.casinoBetLabel}:
                      </span>
                      {[25, 50, 100, 250].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => setCasinoBet(chip)}
                          className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold border cursor-pointer ${
                            casinoBet === chip
                              ? 'bg-amber-400 text-slate-950 border-amber-200'
                              : 'bg-slate-900/80 text-slate-200 border-white/15 hover:border-amber-300/50'
                          }`}
                        >
                          ${chip}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        disabled={hud.cash < casinoBet}
                        onClick={() => {
                          const res = onPlayCasino('roulette', casinoBet);
                          if (res.ok) setCasinoOutcome(res);
                        }}
                        className={`py-3 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 border ${
                          hud.cash >= casinoBet
                            ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-300/60 cursor-pointer'
                            : 'bg-slate-800 text-slate-500 border-white/5 cursor-not-allowed'
                        }`}
                      >
                        <Dice5 className="w-4 h-4" />
                        <span>
                          {t.casinoSpinBtn} (${casinoBet})
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={hud.cash < casinoBet}
                        onClick={() => {
                          const res = onPlayCasino('blackjack', casinoBet);
                          if (res.ok) setCasinoOutcome(res);
                        }}
                        className={`py-3 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 border ${
                          hud.cash >= casinoBet
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-200 cursor-pointer'
                            : 'bg-slate-800 text-slate-500 border-white/5 cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {t.casinoBlackjackBtn} (${casinoBet})
                        </span>
                      </button>
                    </div>

                    {casinoOutcome && (
                      <div
                        className={`p-3 rounded-xl border text-center text-xs sm:text-sm font-bold ${
                          casinoOutcome.won
                            ? 'bg-emerald-950/90 border-emerald-400/50 text-emerald-200'
                            : 'bg-slate-900/90 border-rose-400/40 text-rose-200'
                        }`}
                      >
                        {lang === 'ar'
                          ? casinoOutcome.summaryAr
                          : casinoOutcome.summaryEn}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'controls' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {t.controlsList.map((item) => (
                      <div
                        key={item.key}
                        className="p-3 rounded-xl bg-[#16202e] border border-white/10 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-slate-300">{item.action}</span>
                        <span className="font-mono-num font-bold text-amber-300">
                          {item.key}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={onToggleTouchControls}
                      className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold cursor-pointer"
                    >
                      {showTouchControls ? t.touchModeOn : t.touchModeOff}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={onRestart}
                        className="px-3.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold cursor-pointer"
                      >
                        {t.restart}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onResetSave();
                          closeModal();
                        }}
                        className="px-3.5 py-2 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t.resetSave}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
