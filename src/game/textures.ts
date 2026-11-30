import * as THREE from 'three';

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts?: { repeatX?: number; repeatY?: number; anisotropy?: number; srgb?: boolean },
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  if (opts?.srgb !== false) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (opts?.repeatX || opts?.repeatY) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  if (opts?.anisotropy) {
    tex.anisotropy = opts.anisotropy;
  }
  tex.needsUpdate = true;
  return tex;
}

/* ------------------------------------------------------------------------- *
 * Phase 1: derived PBR detail maps.
 *
 * The world's albedo maps are drawn on a 2D canvas, so we can synthesise the
 * missing surface-relief channels (normal / roughness / ambient occlusion)
 * directly from those same canvases. This gives the existing materials real
 * micro-detail under directional light without shipping a single image file.
 * ------------------------------------------------------------------------- */

/** Downsample a source canvas so derived maps stay cheap (mobile friendly). */
function toSquareCanvas(source: HTMLCanvasElement, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, 0, 0, size, size);
  return canvas;
}

function luminanceGrid(canvas: HTMLCanvasElement): Float32Array {
  const size = canvas.width;
  const ctx = canvas.getContext('2d')!;
  const px = ctx.getImageData(0, 0, size, size).data;
  const out = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    out[i] = (px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114) / 255;
  }
  return out;
}

/** Match a derived map's tiling to the albedo map it was generated from. */
function alignUv(tex: THREE.CanvasTexture, src: THREE.Texture): THREE.CanvasTexture {
  tex.wrapS = src.wrapS;
  tex.wrapT = src.wrapT;
  tex.repeat.copy(src.repeat);
  tex.offset.copy(src.offset);
  tex.center.copy(src.center);
  tex.rotation = src.rotation;
  return tex;
}

/** Sobel-derived tangent-space normal map from albedo luminance. */
function deriveNormalMap(
  source: HTMLCanvasElement,
  strength = 2.4,
  size = 256,
  uvFrom?: THREE.Texture,
): THREE.CanvasTexture {
  const lum = luminanceGrid(toSquareCanvas(source, size));
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const at = (x: number, y: number) =>
    lum[((y + size) % size) * size + ((x + size) % size)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (y * size + x) * 4;
      data[i] = (nx * 0.5 + 0.5) * 255;
      data[i + 1] = (ny * 0.5 + 0.5) * 255;
      data[i + 2] = (nz * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = uvFrom && 'anisotropy' in uvFrom ? uvFrom.anisotropy : 1;
  tex.needsUpdate = true;
  return uvFrom ? alignUv(tex, uvFrom) : tex;
}

/** Roughness map: darker albedo detail reads as glossier (glass, wet asphalt). */
function deriveRoughnessMap(
  source: HTMLCanvasElement,
  base = 0.85,
  range = 0.4,
  size = 256,
  uvFrom?: THREE.Texture,
): THREE.CanvasTexture {
  const lum = luminanceGrid(toSquareCanvas(source, size));
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < size * size; i++) {
    const v = Math.min(1, Math.max(0, base + (0.5 - lum[i]) * range));
    const c = v * 255;
    data[i * 4] = c;
    data[i * 4 + 1] = c;
    data[i * 4 + 2] = c;
    data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return uvFrom ? alignUv(tex, uvFrom) : tex;
}

/** Ambient-occlusion map: recesses and dark joints receive less ambient light. */
function deriveAOMap(
  source: HTMLCanvasElement,
  floor = 0.55,
  size = 256,
  uvFrom?: THREE.Texture,
): THREE.CanvasTexture {
  const lum = luminanceGrid(toSquareCanvas(source, size));
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < size * size; i++) {
    const c = (floor + (1 - floor) * lum[i]) * 255;
    data[i * 4] = c;
    data[i * 4 + 1] = c;
    data[i * 4 + 2] = c;
    data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  // Use the primary UV set so no geometry needs a second uv channel.
  tex.channel = 0;
  tex.needsUpdate = true;
  return uvFrom ? alignUv(tex, uvFrom) : tex;
}

export interface BeirutTexturePack {
  asphalt: THREE.CanvasTexture;
  asphaltCrosswalk: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  facades: THREE.CanvasTexture[];
  facadeGlassTower: THREE.CanvasTexture;
  facadeWindowEmissive: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  lebanesePlate: THREE.CanvasTexture;
  taxiPlate: THREE.CanvasTexture;
  signHamra: THREE.CanvasTexture;
  signBakery: THREE.CanvasTexture;
  signCafe: THREE.CanvasTexture;
  signGarage: THREE.CanvasTexture;
  signCorniche: THREE.CanvasTexture;
  signArmory: THREE.CanvasTexture;
  signGas: THREE.CanvasTexture;
  signMarina: THREE.CanvasTexture;
  signPolice: THREE.CanvasTexture;
  signVerdun: THREE.CanvasTexture;
  parkGrass: THREE.CanvasTexture;
  interiorTile: THREE.CanvasTexture;
  helipad: THREE.CanvasTexture;
  parkingLot: THREE.CanvasTexture;

  // Derived PBR detail maps (Phase 1 lighting/materials upgrade)
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  asphaltCrosswalkNormal: THREE.CanvasTexture;
  sidewalkNormal: THREE.CanvasTexture;
  sidewalkRoughness: THREE.CanvasTexture;
  sidewalkAO: THREE.CanvasTexture;
  facadeNormals: THREE.CanvasTexture[];
  facadeGlassTowerNormal: THREE.CanvasTexture;
  parkGrassNormal: THREE.CanvasTexture;
  interiorTileNormal: THREE.CanvasTexture;
  interiorTileRoughness: THREE.CanvasTexture;
  parkingLotNormal: THREE.CanvasTexture;

  dispose: () => void;
}

export function createBeirutTextures(maxAniso: number): BeirutTexturePack {
  const all: THREE.Texture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  const asphalt = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#2a2e35';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 4200; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          const v = 35 + Math.floor(Math.random() * 22);
          ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
          ctx.fillRect(x, y, 2, 2);
        }
        ctx.fillStyle = '#e5b84b';
        for (let y = 16; y < h; y += 64) {
          ctx.fillRect(w / 2 - 4, y, 8, 34);
        }
        ctx.fillStyle = 'rgba(240,242,245,0.75)';
        ctx.fillRect(14, 0, 5, h);
        ctx.fillRect(w - 19, 0, 5, h);
      },
      { anisotropy: maxAniso },
    ),
  );

  const asphaltCrosswalk = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#2a2e35';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(245,245,245,0.85)';
        for (let x = 20; x < w - 20; x += 34) {
          ctx.fillRect(x, 28, 18, h - 56);
        }
      },
      { anisotropy: maxAniso },
    ),
  );

  const sidewalk = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#c8beae';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(110,98,82,0.35)';
        ctx.lineWidth = 2;
        const step = 32;
        for (let x = 0; x <= w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y <= h; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        for (let i = 0; i < 900; i++) {
          ctx.fillStyle =
            Math.random() > 0.5
              ? 'rgba(255,250,240,0.16)'
              : 'rgba(90,80,70,0.12)';
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
      },
      { repeatX: 24, repeatY: 24, anisotropy: maxAniso },
    ),
  );

  const makeLebaneseFacade = (
    baseHex: string,
    trimHex: string,
    shutterHex: string,
    arched: boolean,
    cols = 4,
  ) =>
    track(
      makeCanvasTexture(
        512,
        512,
        (ctx, w, h) => {
          ctx.fillStyle = baseHex;
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = 'rgba(85,68,48,0.14)';
          ctx.lineWidth = 2;
          for (let y = 0; y < h; y += 32) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }

          const rows = 4;
          const cellW = w / cols;
          const cellH = h / rows;

          for (let r = 0; r < rows; r++) {
            ctx.fillStyle = trimHex;
            ctx.fillRect(0, r * cellH, w, 9);

            for (let c = 0; c < cols; c++) {
              const wx = c * cellW + cellW * 0.24;
              const wy = r * cellH + cellH * 0.21;
              const ww = cellW * 0.52;
              const wh = cellH * 0.64;

              ctx.fillStyle = shutterHex;
              ctx.fillRect(wx - 10, wy + 8, 9, wh - 8);
              ctx.fillRect(wx + ww + 1, wy + 8, 9, wh - 8);

              ctx.fillStyle = '#1b2634';
              if (arched) {
                ctx.beginPath();
                ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
                ctx.lineTo(wx + ww, wy + wh);
                ctx.lineTo(wx, wy + wh);
                ctx.closePath();
                ctx.fill();
              } else {
                ctx.fillRect(wx, wy, ww, wh);
              }

              // Window mullions
              ctx.strokeStyle = trimHex;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(wx + ww / 2, wy + 8);
              ctx.lineTo(wx + ww / 2, wy + wh);
              ctx.stroke();

              ctx.fillStyle = 'rgba(175, 215, 240, 0.28)';
              ctx.fillRect(wx + 4, wy + 12, ww * 0.34, wh - 20);

              ctx.fillStyle = trimHex;
              ctx.fillRect(wx - 6, wy + wh, ww + 12, 7);
            }
          }
        },
        { anisotropy: maxAniso },
      ),
    );

  const facades = [
    makeLebaneseFacade('#dfb984', '#f2dcb7', '#355f4d', true, 4),
    makeLebaneseFacade('#e5d7c1', '#f5ede0', '#2b4f69', true, 3),
    makeLebaneseFacade('#dfa99a', '#f2e0d7', '#3c6356', false, 4),
    makeLebaneseFacade('#c2d3c6', '#e3ede6', '#5a4335', false, 4),
    makeLebaneseFacade('#d6a273', '#efd4b2', '#26495c', true, 3),
    makeLebaneseFacade('#e8dfc8', '#faf5ea', '#6e402f', false, 4),
    makeLebaneseFacade('#d5c4a1', '#eee4cd', '#1f4e5f', true, 4),
    makeLebaneseFacade('#ceb6c2', '#eae0e5', '#34495e', false, 3),
  ];

  const facadeGlassTower = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#1b3146';
        ctx.fillRect(0, 0, w, h);
        const cols = 6;
        const rows = 6;
        const cw = w / cols;
        const ch = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = c * cw + 5;
            const y = r * ch + 5;
            const grad = ctx.createLinearGradient(x, y, x + cw - 10, y + ch - 10);
            grad.addColorStop(0, '#4f82a8');
            grad.addColorStop(0.5, '#2b5575');
            grad.addColorStop(1, '#162f45');
            ctx.fillStyle = grad;
            ctx.fillRect(x, y, cw - 10, ch - 10);
          }
          ctx.fillStyle = '#b4c2cf';
          ctx.fillRect(0, r * ch, w, 5);
        }
      },
      { anisotropy: maxAniso },
    ),
  );

  // Night emissive window grid (lit apartments randomly)
  const facadeWindowEmissive = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);
        const rows = 4;
        const cols = 4;
        const cw = w / cols;
        const ch = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (((r * 7 + c * 13) % 5) < 3) {
              ctx.fillStyle = (r + c) % 2 === 0 ? '#ffd98e' : '#ffe9b8';
              ctx.fillRect(c * cw + cw * 0.28, r * ch + ch * 0.26, cw * 0.44, ch * 0.52);
            }
          }
        }
      },
      { anisotropy: maxAniso },
    ),
  );

  const contactShadow = track(
    makeCanvasTexture(128, 128, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(
        w / 2,
        h / 2,
        4,
        w / 2,
        h / 2,
        w / 2,
      );
      grad.addColorStop(0, 'rgba(8, 12, 18, 0.72)');
      grad.addColorStop(0.55, 'rgba(8, 12, 18, 0.34)');
      grad.addColorStop(1, 'rgba(8, 12, 18, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }),
  );

  const makePlate = (bg: string, stripe: string, num: string) =>
    track(
      makeCanvasTexture(256, 64, (ctx, w, h) => {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = stripe;
        ctx.fillRect(0, 0, 44, h);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('LB', 22, 40);
        ctx.fillStyle = '#111827';
        ctx.font = 'bold 34px monospace';
        ctx.fillText(num, 148, 44);
      }),
    );

  const lebanesePlate = makePlate('#f8fafc', '#1d4ed8', 'B 402918');
  const taxiPlate = makePlate('#f8fafc', '#b91c1c', 'M 18420');

  const makeShopSign = (
    bg: string,
    border: string,
    arText: string,
    enText: string,
    textColor = '#fffbeb',
  ) =>
    track(
      makeCanvasTexture(
        512,
        128,
        (ctx, w, h) => {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = border;
          ctx.lineWidth = 6;
          ctx.strokeRect(6, 6, w - 12, h - 12);
          ctx.fillStyle = textColor;
          ctx.textAlign = 'center';
          ctx.font = 'bold 40px Cairo, sans-serif';
          ctx.fillText(arText, w / 2, 60);
          ctx.font = '600 22px Chakra Petch, sans-serif';
          ctx.fillStyle = border;
          ctx.fillText(enText, w / 2, 102);
        },
        { anisotropy: maxAniso },
      ),
    );

  const signHamra = makeShopSign('#1e293b', '#f59e0b', 'شارع الحمرا · HAMRA', 'BEIRUT CENTRAL');
  const signBakery = makeShopSign('#7c2d12', '#fde68a', 'فرن ومناقيش بيروت', 'BEIRUT MANOUSHE');
  const signCafe = makeShopSign('#14532d', '#fcd34d', 'مقهى الروضة', 'RAWDA CAFÉ');
  const signGarage = makeShopSign('#172554', '#38bdf8', 'معرض سيارات بيروت', 'BEIRUT MOTORS');
  const signCorniche = makeShopSign('#0f172a', '#2dd4bf', 'كورنيش الروشة', 'RAOUCHE CORNICHE');
  const signArmory = makeShopSign('#271212', '#f87171', 'متجر أسلحة بيروت', 'BEIRUT ARMORY · OPEN');
  const signGas = makeShopSign('#064e3b', '#fbbf24', 'محطة وقود وصيانة', 'BEIRUT FUEL & REPAIR');
  const signMarina = makeShopSign('#0c2340', '#60a5fa', 'مارينا بيروت', 'BEIRUT MARINA');
  const signPolice = makeShopSign('#0f1f44', '#60a5fa', 'مركز شرطة بيروت', 'BEIRUT POLICE HQ · ISF');
  const signVerdun = makeShopSign('#18181b', '#f59e0b', 'صالة فردان للسوبركار', 'VERDUN SUPERCAR GALLERY');

  const parkGrass = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#3b7338';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2400; i++) {
          ctx.fillStyle =
            Math.random() > 0.5 ? 'rgba(110,175,85,0.28)' : 'rgba(28,62,25,0.26)';
          ctx.fillRect(Math.random() * w, Math.random() * h, 3, 4);
        }
      },
      { repeatX: 6, repeatY: 6, anisotropy: maxAniso },
    ),
  );

  const interiorTile = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#d4d0c8';
        ctx.fillRect(0, 0, w, h);
        const s = 64;
        for (let y = 0; y < h; y += s) {
          for (let x = 0; x < w; x += s) {
            ctx.fillStyle = (x / s + y / s) % 2 === 0 ? '#dbd6ce' : '#c6c0b6';
            ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
          }
        }
      },
      { repeatX: 4, repeatY: 4, anisotropy: maxAniso },
    ),
  );

  const helipad = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#2b323d';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 102, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.setLineDash([16, 12]);
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 84, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(w / 2 - 44, h / 2 - 52, 20, 104);
        ctx.fillRect(w / 2 + 24, h / 2 - 52, 20, 104);
        ctx.fillRect(w / 2 - 24, h / 2 - 12, 48, 24);
      },
      { anisotropy: maxAniso },
    ),
  );

  const parkingLot = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#2d333d';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 4;
        for (let x = 32; x < w; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, 10);
          ctx.lineTo(x, 96);
          ctx.moveTo(x, h - 96);
          ctx.lineTo(x, h - 10);
          ctx.stroke();
        }
        ctx.strokeStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(8, h / 2);
        ctx.lineTo(w - 8, h / 2);
        ctx.stroke();
      },
      { repeatX: 2, repeatY: 1, anisotropy: maxAniso },
    ),
  );

  // --- Phase 1: synthesise PBR detail channels from the albedo canvases ---
  const asphaltSrc = asphalt.image as HTMLCanvasElement;
  const crosswalkSrc = asphaltCrosswalk.image as HTMLCanvasElement;
  const sidewalkSrc = sidewalk.image as HTMLCanvasElement;
  const glassSrc = facadeGlassTower.image as HTMLCanvasElement;
  const grassSrc = parkGrass.image as HTMLCanvasElement;
  const tileSrc = interiorTile.image as HTMLCanvasElement;
  const parkingSrc = parkingLot.image as HTMLCanvasElement;

  const asphaltNormal = track(deriveNormalMap(asphaltSrc, 2.2, 256, asphalt));
  const asphaltRoughness = track(deriveRoughnessMap(asphaltSrc, 0.9, 0.32, 256, asphalt));
  const asphaltCrosswalkNormal = track(
    deriveNormalMap(crosswalkSrc, 1.8, 256, asphaltCrosswalk),
  );
  const sidewalkNormal = track(deriveNormalMap(sidewalkSrc, 2.8, 256, sidewalk));
  const sidewalkRoughness = track(deriveRoughnessMap(sidewalkSrc, 0.82, 0.26, 256, sidewalk));
  const sidewalkAO = track(deriveAOMap(sidewalkSrc, 0.62, 256, sidewalk));
  const facadeNormals = facades.map((f) =>
    track(deriveNormalMap(f.image as HTMLCanvasElement, 2.6, 256, f)),
  );
  const facadeGlassTowerNormal = track(deriveNormalMap(glassSrc, 1.4, 256, facadeGlassTower));
  const parkGrassNormal = track(deriveNormalMap(grassSrc, 1.6, 256, parkGrass));
  const interiorTileNormal = track(deriveNormalMap(tileSrc, 2.2, 256, interiorTile));
  const interiorTileRoughness = track(
    deriveRoughnessMap(tileSrc, 0.6, 0.3, 256, interiorTile),
  );
  const parkingLotNormal = track(deriveNormalMap(parkingSrc, 2.0, 256, parkingLot));

  return {
    asphalt,
    asphaltCrosswalk,
    sidewalk,
    facades,
    facadeGlassTower,
    facadeWindowEmissive,
    contactShadow,
    lebanesePlate,
    taxiPlate,
    signHamra,
    signBakery,
    signCafe,
    signGarage,
    signCorniche,
    signArmory,
    signGas,
    signMarina,
    signPolice,
    signVerdun,
    parkGrass,
    interiorTile,
    helipad,
    parkingLot,
    asphaltNormal,
    asphaltRoughness,
    asphaltCrosswalkNormal,
    sidewalkNormal,
    sidewalkRoughness,
    sidewalkAO,
    facadeNormals,
    facadeGlassTowerNormal,
    parkGrassNormal,
    interiorTileNormal,
    interiorTileRoughness,
    parkingLotNormal,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
