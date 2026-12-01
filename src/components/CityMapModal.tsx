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
  minX: -670,
  maxX: 440,
  minZ: -375,
  maxZ: 760,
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

    const fillWorldRect = (x1: number, z1: number, x2: number, z2: number) => {
      const tl = toPx(x1, z1);
      const br = toPx(x2, z2);
      ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
    };

    // Mediterranean Sea Base
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, width, height);

    // Beirut Mainland (x: -175..440, z: -375..345)
    ctx.fillStyle = '#182230';
    fillWorldRect(-175, -375, 440, 345);

    // Second City: New Jounieh Landmass (x: -625..-335, z: -355..85)
    fillWorldRect(-625, -355, -335, 85);

    // Military Airport & Base Peninsula (x: -645..-345, z: 165..600)
    ctx.fillStyle = '#1b2622';
    fillWorldRect(-645, 165, -345, 600);

    // Beirut International Airport Peninsula (x: -220..130, z: 335..760)
    ctx.fillStyle = '#182230';
    fillWorldRect(-220, 335, 130, 760);

    // Eastern Mountain elevation zone (east of x = 130)
    const mtnTl = toPx(130, -375);
    const mtnBr = toPx(440, 345);
    const mtnGrad = ctx.createLinearGradient(mtnTl.x, 0, mtnBr.x, 0);
    mtnGrad.addColorStop(0, '#1f3327');
    mtnGrad.addColorStop(1, '#2b4735');
    ctx.fillStyle = mtnGrad;
    ctx.fillRect(mtnTl.x, mtnTl.y, mtnBr.x - mtnTl.x, mtnBr.y - mtnTl.y);

    // Ramlet al-Bayda Sandy Beach Shore
    ctx.fillStyle = '#d4af6a';
    fillWorldRect(-246, 145, -188, 325);

    // Central Prison Compound
    ctx.fillStyle = '#334155';
    fillWorldRect(156, 156, 260, 276);
    ctx.fillStyle = '#475569';
    fillWorldRect(172, 192, 238, 240);

    // Coastal promenade outlines
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    const coast1Top = toPx(-175, -355);
    const coast1Bot = toPx(-175, 145);
    ctx.beginPath();
    ctx.moveTo(coast1Top.x, coast1Top.y);
    ctx.lineTo(coast1Bot.x, coast1Bot.y);
    ctx.stroke();

    const jTl = toPx(-625, -355);
    const jBr = toPx(-335, 85);
    ctx.strokeRect(jTl.x, jTl.y, jBr.x - jTl.x, jBr.y - jTl.y);

    const mTl = toPx(-645, 165);
    const mBr = toPx(-345, 600);
    ctx.strokeStyle = '#84cc16';
    ctx.strokeRect(mTl.x, mTl.y, mBr.x - mTl.x, mBr.y - mTl.y);

    // Airport Paved Runway Strip & Military Airbase Runway Strip
    ctx.fillStyle = '#27303d';
    fillWorldRect(-24, 450, 4, 720);
    fillWorldRect(-578, 205, -552, 565);
    ctx.save();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 6]);
    const rw1 = toPx(-10, 455);
    const rw2 = toPx(-10, 715);
    ctx.beginPath();
    ctx.moveTo(rw1.x, rw1.y);
    ctx.lineTo(rw2.x, rw2.y);
    const mrw1 = toPx(-565, 210);
    const mrw2 = toPx(-565, 560);
    ctx.moveTo(mrw1.x, mrw1.y);
    ctx.lineTo(mrw2.x, mrw2.y);
    ctx.stroke();
    ctx.restore();

    // Parks (Sanayeh, Badaro, Jounieh Waterfront Park)
    ctx.fillStyle = '#166534';
    fillWorldRect(-54, 118, -18, 154);
    fillWorldRect(9, 253, 55, 303);
    fillWorldRect(-415, -192, -375, -152);

    // Harbor Piers, Hospital, Courthouse & Intelligence HQs
    ctx.fillStyle = '#92400e';
    fillWorldRect(-202, -220, -174, -202);
    fillWorldRect(-340, -182, -306, -166);
    ctx.fillStyle = '#334155';
    fillWorldRect(76, -32, 110, 0);
    fillWorldRect(235, -200, 275, -160);
    ctx.fillStyle = '#1e293b';
    fillWorldRect(72, -234, 112, -200);
    fillWorldRect(-562, -6, -528, 26);

    // Grid subtle lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let gx = -600; gx <= 400; gx += 100) {
      const px = toPx(gx, 0).x;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
    for (let gz = -300; gz <= 700; gz += 100) {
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
      ctx.font = 'bold 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lang === 'ar' ? gz.nameAr : gz.nameEn, c.x, c.y - rPx - 4);
    }

    // Beirut, Bridge, Jounieh & Airport Roads
    ctx.strokeStyle = '#64748b';
    ctx.lineCap = 'round';
    for (const seg of ROAD_SEGMENTS) {
      const p1 = toPx(seg.x1, seg.z1);
      const p2 = toPx(seg.x2, seg.z2);
      ctx.lineWidth = Math.max(3, (seg.width / wSpan) * width * 0.85);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Highlight Grand Connecting Bridge & Military Causeway Bridge
    const br1 = toPx(-142, -315);
    const br2 = toPx(-360, -315);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(br1.x, br1.y - 5);
    ctx.lineTo(br2.x, br2.y - 5);
    ctx.moveTo(br1.x, br1.y + 5);
    ctx.lineTo(br2.x, br2.y + 5);
    ctx.stroke();

    const mb1 = toPx(-430, 55);
    const mb2 = toPx(-430, 185);
    ctx.strokeStyle = '#84cc16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mb1.x - 4, mb1.y);
    ctx.lineTo(mb2.x - 4, mb2.y);
    ctx.moveTo(mb1.x + 4, mb1.y);
    ctx.lineTo(mb2.x + 4, mb2.y);
    ctx.stroke();

    // District Watermark Labels
    const districtLabels: { x: number; z: number; ar: string; en: string }[] = [
      { x: -480, z: -135, ar: 'مدينة جونيه', en: 'JOUNIEH' },
      { x: -545, z: -288, ar: 'الكازينو', en: 'CASINO' },
      { x: -250, z: -338, ar: 'الجسر الكبير', en: 'BAY BRIDGE' },
      { x: -495, z: 425, ar: 'القاعدة العسكرية', en: 'MILITARY AIRBASE' },
      { x: -215, z: 235, ar: 'الشاطئ', en: 'BEACH' },
      { x: 208, z: 215, ar: 'السجن المركزي', en: 'PRISON' },
      { x: 0, z: -285, ar: 'سوليدير والمرفأ', en: 'SOLIDERE' },
      { x: -35, z: -215, ar: 'مارينا بيروت', en: 'MARINA' },
      { x: 0, z: -148, ar: 'وسط بيروت', en: 'DOWNTOWN' },
      { x: -45, z: -5, ar: 'الحمرا', en: 'HAMRA' },
      { x: -152, z: 70, ar: 'الكورنيش', en: 'CORNICHE' },
      { x: 65, z: 70, ar: 'الأشرفية', en: 'ACHRAFIEH' },
      { x: -35, z: 278, ar: 'فردان وبادارو', en: 'VERDUN' },
      { x: 285, z: -30, ar: 'طريق الجبل', en: 'MOUNTAIN' },
      { x: 93, z: -16, ar: 'المستشفى', en: 'HOSPITAL' },
      { x: 255, z: -178, ar: 'قصر العدل', en: 'COURTHOUSE' },
      { x: 295, z: 102, ar: 'بيوت الجبل', en: 'VILLAS' },
      { x: -245, z: -200, ar: 'المرفأ', en: 'HARBOR' },
      { x: 92, z: -217, ar: 'المخابرات', en: 'INTEL HQ' },
      { x: -55, z: 585, ar: 'مطار بيروت الدولي', en: 'BEIRUT AIRPORT' },
    ];
    ctx.fillStyle = 'rgba(226, 232, 240, 0.44)';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'center';
    for (const dl of districtLabels) {
      const dp = toPx(dl.x, dl.z);
      ctx.fillText(lang === 'ar' ? dl.ar : dl.en, dp.x, dp.y);
    }

    // Entities & POIs
    for (const ent of hud.minimapEntities) {
      const p = toPx(ent.x, ent.z);
      if (ent.kind === 'casino') {
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('C', p.x, p.y + 0.5);
      } else if (ent.kind === 'weapon_shop') {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (ent.kind === 'police_station') {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(p.x - 5.5, p.y - 5.5, 11, 11);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(p.x - 5.5, p.y - 5.5, 11, 11);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 7.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', p.x, p.y + 0.5);
      } else if (ent.kind === 'mission_start') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('M', p.x, p.y + 0.5);
      } else if (ent.kind === 'hospital') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x - 5.5, p.y - 5.5, 11, 11);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(p.x - 5.5, p.y - 5.5, 11, 11);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', p.x, p.y + 0.5);
      } else if (ent.kind === 'store') {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(p.x - 5, p.y - 5, 10, 10);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', p.x, p.y + 0.5);
      } else if (ent.kind === 'courthouse') {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(p.x - 5.5, p.y - 5.5, 11, 11);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('J', p.x, p.y + 0.5);
      } else if (ent.kind === 'intel') {
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 6.5);
        ctx.lineTo(p.x + 6.5, p.y);
        ctx.lineTo(p.x, p.y + 6.5);
        ctx.lineTo(p.x - 6.5, p.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (ent.kind === 'dock') {
        ctx.fillStyle = '#14b8a6';
        ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
      } else if (ent.kind === 'boat') {
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'jet') {
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 5.5);
        ctx.lineTo(p.x + 4.5, p.y + 4);
        ctx.lineTo(p.x - 4.5, p.y + 4);
        ctx.closePath();
        ctx.fill();
      } else if (ent.kind === 'tank') {
        ctx.fillStyle = ent.color || '#65a30d';
        ctx.fillRect(p.x - 4, p.y - 4, 8, 8);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 4, p.y - 4, 8, 8);
      } else if (ent.kind === 'garage') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
      } else if (ent.kind === 'gas') {
        ctx.fillStyle = '#84cc16';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'helicopter') {
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'criminal') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (ent.kind === 'military') {
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(p.x - 2.4, p.y - 2.4, 4.8, 4.8);
      } else if (ent.kind === 'gang') {
        ctx.fillStyle = ent.color || '#ef4444';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'car') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(p.x - 1.8, p.y - 1.8, 3.6, 3.6);
      }
    }

    // Helipad Badges
    for (const hp of HELIPADS) {
      const p = toPx(hp.x, hp.z);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(p.x - 6.5, p.y - 6.5, 13, 13);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(p.x - 6.5, p.y - 6.5, 13, 13);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 8.5px sans-serif';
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
      className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-2 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-4xl rounded-2xl bg-[#0e151f] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:py-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display text-sm sm:text-lg font-extrabold text-white">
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
        <div className="p-2.5 sm:p-4 overflow-auto flex flex-col items-center gap-2">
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
            className="w-full max-w-[740px] max-h-[62dvh] object-contain rounded-xl border border-white/15 shadow-lg cursor-crosshair"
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
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" />
              {lang === 'ar' ? 'الكازينو (C)' : 'Casino (C)'}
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
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
              {lang === 'ar' ? 'جريمة/لص' : 'Crime / Thief'}
            </span>
            <span className="flex items-center gap-1">
              <span className="px-1 bg-white border border-red-500 text-red-600 font-extrabold text-[9px]">
                +
              </span>
              {lang === 'ar' ? 'المستشفى' : 'Hospital'}
            </span>
            <span className="flex items-center gap-1">
              <span className="px-1 bg-emerald-500 text-slate-950 font-bold text-[9px]">
                $
              </span>
              {lang === 'ar' ? 'السوبرماركت' : 'Stores'}
            </span>
            <span className="flex items-center gap-1">
              <span className="px-1 bg-yellow-500 text-slate-950 font-bold text-[9px]">
                J
              </span>
              {lang === 'ar' ? 'قصر العدل' : 'Courthouse'}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rotate-45 bg-cyan-500 inline-block" />
              {lang === 'ar' ? 'المخابرات' : 'Intel HQ'}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-lime-500 inline-block" />
              {lang === 'ar' ? 'القاعدة والدبابات' : 'Military / Tanks'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
