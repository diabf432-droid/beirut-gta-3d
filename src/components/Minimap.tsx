import React, { useEffect, useRef } from 'react';
import { HudSnapshot } from '../game/types';
import { GANG_ZONES, ROAD_SEGMENTS } from '../game/worldData';

interface MinimapProps {
  hud: HudSnapshot;
  size?: number;
}

export const Minimap: React.FC<MinimapProps> = ({ hud, size = 148 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    const r = size / 2;
    const scale = 0.56; // pixels per meter (wider overview for expanded Beirut)

    // Clip circular radar
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.clip();

    // Sea Base across radar
    ctx.fillStyle = '#0e4c66';
    ctx.fillRect(0, 0, size, size);

    const toMap = (wx: number, wz: number) => ({
      x: r + (wx - hud.playerX) * scale,
      y: r + (wz - hud.playerZ) * scale,
    });

    const fillMapRect = (x1: number, z1: number, x2: number, z2: number) => {
      const tl = toMap(x1, z1);
      const br = toMap(x2, z2);
      ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
    };

    const landColor = hud.timeOfDay === 'night' ? '#101824' : '#1b2430';
    ctx.fillStyle = landColor;
    // Beirut Mainland
    fillMapRect(-175, -375, 440, 345);
    // New Jounieh Landmass
    fillMapRect(-625, -355, -335, 85);
    // Military Airport & Base Peninsula
    fillMapRect(-645, 165, -345, 600);
    // Airport Peninsula
    fillMapRect(-220, 335, 130, 760);

    // Airport & Military Runway Strips
    ctx.fillStyle = '#293241';
    fillMapRect(-24, 450, 4, 720);
    fillMapRect(-578, 205, -552, 565);

    // Ramlet al-Bayda Golden Beach
    ctx.fillStyle = '#d4af6a';
    fillMapRect(-246, 145, -188, 325);

    // Mountain ridge east of x = 130
    ctx.fillStyle = '#243528';
    fillMapRect(130, -375, 440, 345);

    // Central Prison Compound
    ctx.fillStyle = '#334155';
    fillMapRect(156, 156, 260, 276);
    ctx.fillStyle = '#475569';
    fillMapRect(172, 192, 238, 240);

    // Parks (Sanayeh, Badaro, Jounieh Waterfront Park)
    ctx.fillStyle = '#1f4d35';
    fillMapRect(-54, 118, -18, 154);
    fillMapRect(9, 253, 55, 303);
    fillMapRect(-415, -192, -375, -152);

    // Harbor Wooden Piers (Beirut Marina Pier & Jounieh Pier)
    ctx.fillStyle = '#92400e';
    fillMapRect(-202, -220, -174, -202);
    fillMapRect(-340, -182, -306, -166);

    // Gang territory zones
    for (const gz of GANG_ZONES) {
      const c = toMap(gz.centerX, gz.centerZ);
      const radPx = gz.radius * scale;
      if (c.x + radPx < 0 || c.x - radPx > size || c.y + radPx < 0 || c.y - radPx > size) {
        continue;
      }
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = gz.colorHex;
      ctx.beginPath();
      ctx.arc(c.x, c.y, radPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = gz.colorHex;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Draw roads across Beirut, Bridge, Jounieh & Airport
    ctx.strokeStyle = '#475569';
    ctx.lineCap = 'round';
    for (const seg of ROAD_SEGMENTS) {
      const p1 = toMap(seg.x1, seg.z1);
      const p2 = toMap(seg.x2, seg.z2);
      ctx.lineWidth = Math.max(3.5, seg.width * scale * 0.72);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Entities
    for (const ent of hud.minimapEntities) {
      const p = toMap(ent.x, ent.z);
      if (p.x < -8 || p.x > size + 8 || p.y < -8 || p.y > size + 8) continue;

      if (ent.kind === 'casino') {
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('C', p.x, p.y + 0.4);
      } else if (ent.kind === 'weapon_shop') {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (ent.kind === 'police_station') {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 4.5, p.y - 4.5, 9, 9);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', p.x, p.y + 0.5);
      } else if (ent.kind === 'helipad') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 4.5, p.y - 4.5, 9, 9);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', p.x, p.y + 0.5);
      } else if (ent.kind === 'helicopter') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (ent.kind === 'mission_start') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('M', p.x, p.y + 0.4);
      } else if (ent.kind === 'hospital') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(p.x - 4.5, p.y - 4.5, 9, 9);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', p.x, p.y + 0.5);
      } else if (ent.kind === 'store') {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(p.x - 4, p.y - 4, 8, 8);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', p.x, p.y + 0.5);
      } else if (ent.kind === 'courthouse') {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(p.x - 4.5, p.y - 4.5, 9, 9);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('J', p.x, p.y + 0.5);
      } else if (ent.kind === 'intel') {
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 5);
        ctx.lineTo(p.x + 5, p.y);
        ctx.lineTo(p.x, p.y + 5);
        ctx.lineTo(p.x - 5, p.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (ent.kind === 'dock') {
        ctx.fillStyle = '#14b8a6';
        ctx.fillRect(p.x - 3.5, p.y - 3.5, 7, 7);
      } else if (ent.kind === 'boat') {
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'jet') {
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 4.5);
        ctx.lineTo(p.x + 3.8, p.y + 3.5);
        ctx.lineTo(p.x - 3.8, p.y + 3.5);
        ctx.closePath();
        ctx.fill();
      } else if (ent.kind === 'tank') {
        ctx.fillStyle = ent.color || '#65a30d';
        ctx.fillRect(p.x - 3.6, p.y - 3.6, 7.2, 7.2);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 3.6, p.y - 3.6, 7.2, 7.2);
      } else if (ent.kind === 'garage') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(p.x - 3.5, p.y - 3.5, 7, 7);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 3.5, p.y - 3.5, 7, 7);
      } else if (ent.kind === 'gas') {
        ctx.fillStyle = '#84cc16';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'spot') {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.0, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'gang') {
        ctx.fillStyle = ent.color || '#ef4444';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'criminal') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (ent.kind === 'military') {
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(p.x - 2.6, p.y - 2.6, 5.2, 5.2);
      } else if (ent.kind === 'officer') {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.0, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'police') {
        ctx.fillStyle = hud.wantedLevel > 0 ? '#ef4444' : '#60a5fa';
        ctx.fillRect(p.x - 2.6, p.y - 2.6, 5.2, 5.2);
      } else if (ent.kind === 'rival') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(p.x - 1.8, p.y - 1.8, 3.6, 3.6);
      }
    }

    // Custom GPS Pin + Dashed Route Line
    if (hud.customPinX !== null && hud.customPinZ !== null) {
      const cp = toMap(hud.customPinX, hud.customPinZ);
      const dx = cp.x - r;
      const dy = cp.y - r;
      const dist = Math.hypot(dx, dy);
      const maxR = r - 10;
      const mx = dist > maxR ? r + (dx / dist) * maxR : cp.x;
      const my = dist > maxR ? r + (dy / dist) * maxR : cp.y;

      ctx.save();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.lineTo(mx, my);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Active Mission Waypoint (clamped to radar edge if far away)
    if (hud.targetX !== null && hud.targetZ !== null) {
      const tp = toMap(hud.targetX, hud.targetZ);
      const dx = tp.x - r;
      const dy = tp.y - r;
      const dist = Math.hypot(dx, dy);
      const maxR = r - 10;
      const mx = dist > maxR ? r + (dx / dist) * maxR : tp.x;
      const my = dist > maxR ? r + (dy / dist) * maxR : tp.y;

      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.lineTo(mx, my);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Player Arrow at Center
    ctx.save();
    ctx.translate(r, r);
    ctx.rotate(-hud.playerHeading + Math.PI);
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Outer brass/slate bezel ring
    ctx.strokeStyle =
      hud.wantedLevel > 0 && !hud.wantedEvading
        ? 'rgba(244, 63, 94, 0.85)'
        : 'rgba(245, 196, 81, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.stroke();
  }, [hud, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="rounded-full shadow-lg bg-[#141b24]"
      aria-label="Beirut Minimap"
    />
  );
};
