import React, { useEffect, useRef } from 'react';
import { MapPin, Navigation, Trash2, X } from 'lucide-react';
import { I18N } from '../game/i18n';
import { HudSnapshot, Language } from '../game/types';
import { GANG_ZONES, HELIPADS, ROAD_SEGMENTS } from '../game/worldData';

interface CityMapModalProps {
  hud: HudSnapshot;
  lang: Language;
  onSetPin: (x: number, z: number) => void;
  onClearPin: () => void;
  onClose: () => void;
}

const MAP_BOUNDS = {
  minX: -195,
  maxX: 435,
  minZ: -335,
  maxZ: 335,
};

export const CityMapModal: React.FC<CityMapModalProps> = ({
  hud,
  lang,
  onSetPin,
  onClearPin,
  onClose,
}) => {
  const t = I18N[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const wSpan = MAP_BOUNDS.maxX - MAP_BOUNDS.minX;
  const hSpan = MAP_BOUNDS.maxZ - MAP_BOUNDS.minZ;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 760;
    const height = Math.round((hSpan / wSpan) * width);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    const toPx = (wx: number, wz: number) => ({
      x: ((wx - MAP_BOUNDS.minX) / wSpan) * width,
      y: ((wz - MAP_BOUNDS.minZ) / hSpan) * height,
    });

    // City landmass
    ctx.fillStyle = '#182230';
    ctx.fillRect(0, 0, width, height);

    // Mediterranean Sea (west of x = -175)
    const seaRight = toPx(-175, 0).x;
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, seaRight, height);

    // Coastal promenade line
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(seaRight, 0);
    ctx.lineTo(seaRight, height);
    ctx.stroke();

    // Eastern Mountain elevation zone (east of x = 130)
    const mtnLeft = toPx(130, 0).x;
    const mtnGrad = ctx.createLinearGradient(mtnLeft, 0, width, 0);
    mtnGrad.addColorStop(0, '#1f3327');
    mtnGrad.addColorStop(1, '#2b4735');
    ctx.fillStyle = mtnGrad;
    ctx.fillRect(mtnLeft, 0, width - mtnLeft, height);

    // Sanayeh Park & Badaro Park
    const parkTl = toPx(-54, 118);
    const parkBr = toPx(-18, 154);
    ctx.fillStyle = '#166534';
    ctx.fillRect(parkTl.x, parkTl.y, parkBr.x - parkTl.x, parkBr.y - parkTl.y);

    const badaroTl = toPx(9, 253);
    const badaroBr = toPx(55, 303);
    ctx.fillRect(
      badaroTl.x,
      badaroTl.y,
      badaroBr.x - badaroTl.x,
      badaroBr.y - badaroTl.y,
    );

    // Grid subtle lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let gx = -150; gx <= 400; gx += 50) {
      const px = toPx(gx, 0).x;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
    for (let gz = -300; gz <= 300; gz += 50) {
      const py = toPx(0, gz).y;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }

    // Gang Territory Circles + Labels
    for (const gz of GANG_ZONES) {
      const c = toPx(gz.centerX, gz.centerZ);
      const rPx = (gz.radius / wSpan) * width;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = gz.colorHex;
      ctx.beginPath();
      ctx.arc(c.x, c.y, rPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = gz.colorHex;
      ctx.lineWidth = 1.75;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lang === 'ar' ? gz.nameAr : gz.nameEn, c.x, c.y - rPx - 5);
    }

    // Beirut Roads
    ctx.strokeStyle = '#64748b';
    ctx.lineCap = 'round';
    for (const seg of ROAD_SEGMENTS) {
      const p1 = toPx(seg.x1, seg.z1);
      const p2 = toPx(seg.x2, seg.z2);
      ctx.lineWidth = Math.max(4, (seg.width / wSpan) * width * 0.82);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // District Watermark Labels
    const districtLabels: { x: number; z: number; ar: string; en: string }[] = [
      { x: 0, z: -285, ar: 'سوليدير والمرفأ', en: 'SOLIDERE' },
      { x: -35, z: -215, ar: 'مارينا بيروت', en: 'MARINA' },
      { x: 0, z: -148, ar: 'وسط بيروت', en: 'DOWNTOWN' },
      { x: -45, z: -5, ar: 'الحمرا', en: 'HAMRA' },
      { x: -152, z: 70, ar: 'الكورنيش', en: 'CORNICHE' },
      { x: 65, z: 70, ar: 'الأشرفية', en: 'ACHRAFIEH' },
      { x: -35, z: 278, ar: 'فردان وبادارو', en: 'VERDUN' },
      { x: 285, z: -30, ar: 'طريق الجبل', en: 'MOUNTAIN' },
    ];
    ctx.fillStyle = 'rgba(226, 232, 240, 0.34)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    for (const dl of districtLabels) {
      const dp = toPx(dl.x, dl.z);
      ctx.fillText(lang === 'ar' ? dl.ar : dl.en, dp.x, dp.y);
    }

    // Entities & POIs
    for (const ent of hud.minimapEntities) {
      const p = toPx(ent.x, ent.z);
      if (ent.kind === 'weapon_shop') {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (ent.kind === 'police_station') {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(p.x - 6, p.y - 6, 12, 12);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(p.x - 6, p.y - 6, 12, 12);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', p.x, p.y + 0.5);
      } else if (ent.kind === 'mission_start') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 8.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('M', p.x, p.y + 0.5);
      } else if (ent.kind === 'garage') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(p.x - 5, p.y - 5, 10, 10);
      } else if (ent.kind === 'gas') {
        ctx.fillStyle = '#84cc16';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'helicopter') {
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'gang') {
        ctx.fillStyle = ent.color || '#ef4444';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'car') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      }
    }

    // Helipad Badges
    for (const hp of HELIPADS) {
      const p = toPx(hp.x, hp.z);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(p.x - 7, p.y - 7, 14, 14);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x - 7, p.y - 7, 14, 14);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', p.x, p.y + 0.5);
    }

    const playerPx = toPx(hud.playerX, hud.playerZ);

    // GPS Route Line to Active Mission Target
    if (hud.targetX !== null && hud.targetZ !== null) {
      const tp = toPx(hud.targetX, hud.targetZ);
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(playerPx.x, playerPx.y);
      ctx.lineTo(tp.x, tp.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // GPS Route Line to Custom Map Pin
    if (hud.customPinX !== null && hud.customPinZ !== null) {
      const cp = toPx(hud.customPinX, hud.customPinZ);
      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(playerPx.x, playerPx.y);
      ctx.lineTo(cp.x, cp.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Player Marker
    ctx.save();
    ctx.translate(playerPx.x, playerPx.y);
    ctx.rotate(-hud.playerHeading + Math.PI);
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6.5, 6.5);
    ctx.lineTo(0, 3);
    ctx.lineTo(-6.5, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }, [hud, lang, wSpan, hSpan]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const wx = MAP_BOUNDS.minX + nx * wSpan;
    const wz = MAP_BOUNDS.minZ + ny * hSpan;
    onSetPin(wx, wz);
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-4xl rounded-2xl bg-[#0e151f] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
              {t.cityMapTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {hud.customPinX !== null && (
              <button
                type="button"
                onClick={onClearPin}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearPin}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>{t.close}</span>
            </button>
          </div>
        </div>

        {/* Interactive Canvas */}
        <div className="p-3 sm:p-4 overflow-auto flex flex-col items-center gap-2.5">
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-cyan-200">
            <p className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{t.mapHint}</span>
            </p>
            {hud.customPinX !== null && hud.customPinZ !== null && (
              <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 font-mono-num font-bold text-cyan-200">
                GPS: {Math.round(Math.hypot(hud.customPinX - hud.playerX, hud.customPinZ - hud.playerZ))}m
              </span>
            )}
          </div>

          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full max-w-[760px] rounded-xl border border-white/15 shadow-lg cursor-crosshair"
          />

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-300 pt-1">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-300 inline-block" />
              {lang === 'ar' ? 'موقعك' : 'Player'}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
              {lang === 'ar' ? 'وجهة GPS' : 'GPS Pin'}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              {lang === 'ar' ? 'مهام (M)' : 'Missions (M)'}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
              {t.weaponShopTitle}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-blue-600 inline-block" />
              {lang === 'ar' ? 'الشرطة (P)' : 'Police HQ (P)'}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-sky-400 inline-block" />
              {t.garageTitle}
            </span>
            <span className="flex items-center gap-1">
              <span className="px-1 bg-slate-900 border border-amber-400 text-amber-400 font-bold text-[9px]">
                H
              </span>
              {t.helipadLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
