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

export interface BeirutTexturePack {
  asphalt: THREE.CanvasTexture;
  asphaltCrosswalk: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  facades: THREE.CanvasTexture[];
  facadeGlassTower: THREE.CanvasTexture;
  facadeWindowEmissive: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  billboardCedar: THREE.CanvasTexture;
  billboardMotors: THREE.CanvasTexture;
  billboardCoffee: THREE.CanvasTexture;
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
  signJouniehPolice: THREE.CanvasTexture;
  signVerdun: THREE.CanvasTexture;
  signCasino: THREE.CanvasTexture;
  signAirport: THREE.CanvasTexture;
  signJounieh: THREE.CanvasTexture;
  signMilitary: THREE.CanvasTexture;
  signPrison: THREE.CanvasTexture;
  signBeach: THREE.CanvasTexture;
  signHospital: THREE.CanvasTexture;
  signSupermarket: THREE.CanvasTexture;
  signCourthouse: THREE.CanvasTexture;
  signIntelHQ: THREE.CanvasTexture;
  signIntelOutpost: THREE.CanvasTexture;
  signHarbor: THREE.CanvasTexture;
  hospitalCross: THREE.CanvasTexture;
  shipWoodDeck: THREE.CanvasTexture;
  roadSignStop: THREE.CanvasTexture;
  roadSignSpeed: THREE.CanvasTexture;
  roadSignHighway: THREE.CanvasTexture;
  limestoneCladding: THREE.CanvasTexture;
  policeCrest: THREE.CanvasTexture;
  planeFuselage: THREE.CanvasTexture;
  runwayAsphalt: THREE.CanvasTexture;
  militaryRunwayAsphalt: THREE.CanvasTexture;
  militaryCamo: THREE.CanvasTexture;
  beachSand: THREE.CanvasTexture;
  prisonBlock: THREE.CanvasTexture;
  casinoCarpet: THREE.CanvasTexture;
  parkGrass: THREE.CanvasTexture;
  interiorTile: THREE.CanvasTexture;
  helipad: THREE.CanvasTexture;
  parkingLot: THREE.CanvasTexture;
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
    makeLebaneseFacade('#d6a25e', '#ebd2a9', '#2d5745', true, 4),
    makeLebaneseFacade('#c89d72', '#e5cfb3', '#23455e', true, 3),
    makeLebaneseFacade('#c97e68', '#e6c2b5', '#34584c', false, 4),
    makeLebaneseFacade('#7d9b85', '#c8d9cd', '#4e382a', false, 4),
    makeLebaneseFacade('#bd8556', '#e0bfa0', '#234457', true, 3),
    makeLebaneseFacade('#768da3', '#c6d2de', '#543528', false, 4),
    makeLebaneseFacade('#b99768', '#decca9', '#1b4757', true, 4),
    makeLebaneseFacade('#a87e8e', '#d6c1ca', '#2f4357', false, 3),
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

  // Linear-space procedural bump maps for Lebanese masonry & road aggregate
  const stoneBump = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2800; i++) {
          const v = 105 + Math.floor(Math.random() * 55);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
        ctx.strokeStyle = '#383838';
        ctx.lineWidth = 2;
        for (let y = 0; y < h; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
          const off = ((y / 32) % 2) * 32;
          for (let x = off; x < w; x += 64) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 32);
            ctx.stroke();
          }
        }
      },
      { repeatX: 2, repeatY: 2, anisotropy: maxAniso, srgb: false },
    ),
  );

  const asphaltBump = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#787878';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 6500; i++) {
          const v = 70 + Math.floor(Math.random() * 115);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
      },
      { repeatX: 2, repeatY: 2, anisotropy: maxAniso, srgb: false },
    ),
  );

  const makeBillboard = (
    topHex: string,
    botHex: string,
    accentHex: string,
    headline: string,
    subline: string,
  ) =>
    track(
      makeCanvasTexture(
        512,
        256,
        (ctx, w, h) => {
          const g = ctx.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, topHex);
          g.addColorStop(1, botHex);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);

          ctx.fillStyle = accentHex;
          ctx.fillRect(0, 0, w, 12);
          ctx.fillRect(0, h - 12, w, 12);

          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.beginPath();
          ctx.arc(w * 0.85, h * 0.5, 110, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.font = 'bold 46px Cairo, sans-serif';
          ctx.fillText(headline, w / 2, 118);
          ctx.fillStyle = accentHex;
          ctx.font = 'bold 24px Chakra Petch, sans-serif';
          ctx.fillText(subline, w / 2, 174);
        },
        { anisotropy: maxAniso },
      ),
    );

  const billboardCedar = makeBillboard(
    '#0f3d2e',
    '#0a192f',
    '#fbbf24',
    'أرز لبنان · جبل وبحر',
    'CEDAR RIDGE & CORNICHE · BEIRUT',
  );
  const billboardMotors = makeBillboard(
    '#450a0a',
    '#18181b',
    '#f59e0b',
    'سوبركار بيروت · فردان',
    'FERRARI · LAMBORGHINI · PORSCHE',
  );
  const billboardCoffee = makeBillboard(
    '#422006',
    '#1c1917',
    '#fde68a',
    'قهوة بيروت الأصلية',
    'HAMRA ROASTERY · SINCE 1968',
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
  const signJouniehPolice = makeShopSign('#0b1b3a', '#38bdf8', 'مخفر شرطة جونية', 'JOUNIEH POLICE HQ · ISF');
  const signVerdun = makeShopSign('#18181b', '#f59e0b', 'صالة فردان للسوبركار', 'VERDUN SUPERCAR GALLERY');
  const signCasino = makeShopSign('#3b0712', '#fbbf24', 'كازينو بيروت الكبير', 'GRAND BEIRUT CASINO · VIP');
  const signAirport = makeShopSign('#0c2340', '#38bdf8', 'مطار بيروت الدولي', 'BEIRUT INTL AIRPORT · BEY');
  const signJounieh = makeShopSign('#064e3b', '#5eead4', 'خليج جونيه الجديد', 'NEW JOUNIEH BAYFRONT');
  const signMilitary = makeShopSign('#1f291a', '#f59e0b', 'القاعدة الجوية العسكرية', 'RESTRICTED MILITARY AIRBASE');
  const signPrison = makeShopSign('#27272a', '#ef4444', 'السجن المركزي - بيروت', 'BEIRUT CENTRAL PRISON');
  const signBeach = makeShopSign('#0e7490', '#fde047', 'شاطئ الرملة البيضاء', 'RAMLET AL-BAYDA BEACH');
  const signHospital = makeShopSign('#0f172a', '#ef4444', 'مستشفى بيروت الطبي · ER', 'BEIRUT MEDICAL CENTER');
  const signSupermarket = makeShopSign('#065f46', '#fde047', 'سوبرماركت بيروت ٢٤/٧', 'FRESH MARKET · OPEN 24/7');
  const signCourthouse = makeShopSign('#1e293b', '#d4af37', 'قصر العدل الجبلي', 'SUPREME MOUNTAIN COURTHOUSE');
  const signIntelHQ = makeShopSign('#090d16', '#38bdf8', 'المقر العام للاستخبارات', 'STRATEGIC INTELLIGENCE HQ');
  const signIntelOutpost = makeShopSign('#0f172a', '#22d3ee', 'مركز الرصد والاستخبارات', 'REGIONAL INTEL FACILITY');
  const signHarbor = makeShopSign('#082f49', '#38bdf8', 'مرفأ السفن والقوارب', 'MARINA BOAT & SHIP HARBOR');

  const hospitalCross = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(w / 2 - 26, 36, 52, h - 72);
        ctx.fillRect(36, h / 2 - 26, w - 72, 52);
      },
      { anisotropy: maxAniso },
    ),
  );

  const shipWoodDeck = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#8b5a34';
        ctx.fillRect(0, 0, w, h);
        const plankW = 32;
        for (let x = 0; x < w; x += plankW) {
          const shade = ((x / plankW) * 11) % 18;
          ctx.fillStyle = `rgb(${132 + shade},${84 + shade},${48 + shade})`;
          ctx.fillRect(x + 2, 0, plankW - 3, h);
          ctx.fillStyle = '#291a10';
          ctx.fillRect(x, 0, 2, h);
        }
        ctx.fillStyle = 'rgba(255,235,205,0.06)';
        for (let y = 0; y < h; y += 64) {
          ctx.fillRect(0, y, w, 2);
        }
      },
      { repeatX: 2, repeatY: 4, anisotropy: maxAniso },
    ),
  );

  const roadSignStop = track(
    makeCanvasTexture(
      128,
      128,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        const r = 56;
        const cx = w / 2;
        const cy = h / 2;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 28px Cairo, sans-serif';
        ctx.fillText('قف', cx, cy - 2);
        ctx.font = 'bold 22px Chakra Petch, sans-serif';
        ctx.fillText('STOP', cx, cy + 26);
      },
      { anisotropy: maxAniso },
    ),
  );

  const roadSignSpeed = track(
    makeCanvasTexture(
      128,
      128,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 12;
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.font = 'bold 46px Chakra Petch, sans-serif';
        ctx.fillText('50', w / 2, h / 2 + 16);
      },
      { anisotropy: maxAniso },
    ),
  );

  const roadSignHighway = track(
    makeCanvasTexture(
      512,
      160,
      (ctx, w, h) => {
        ctx.fillStyle = '#065f46';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 34px Cairo, sans-serif';
        ctx.fillText('جونيه  ·  المطار  ·  القاعدة  ·  الشاطئ', w / 2, 62);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 24px Chakra Petch, sans-serif';
        ctx.fillText('JOUNIEH   ·   BEIRUT AIRPORT   ·   AIRBASE   ·   BEACH', w / 2, 114);
      },
      { anisotropy: maxAniso },
    ),
  );

  const limestoneCladding = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#cfc3ad';
        ctx.fillRect(0, 0, w, h);
        const rows = 8;
        const rowH = h / rows;
        for (let r = 0; r < rows; r++) {
          const cols = 4;
          const colW = w / cols;
          const offset = (r % 2) * (colW * 0.5);
          for (let c = -1; c <= cols; c++) {
            const x = c * colW + offset;
            const y = r * rowH;
            const shade = ((r * 7 + c * 13) & 15) - 7;
            ctx.fillStyle = `rgb(${208 + shade},${196 + shade},${174 + shade})`;
            ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
            ctx.fillStyle = 'rgba(92,82,66,0.22)';
            ctx.fillRect(x, y, colW, 2);
            ctx.fillRect(x, y, 2, rowH);
          }
        }
        for (let i = 0; i < 1600; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,240,0.08)' : 'rgba(60,50,38,0.06)';
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
      },
      { repeatX: 2, repeatY: 2, anisotropy: maxAniso },
    ),
  );

  const policeCrest = track(
    makeCanvasTexture(
      256,
      128,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#0f2557';
        ctx.fillRect(0, 12, w, h - 24);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(0, 12, w, 6);
        ctx.fillRect(0, h - 18, w, 6);
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        ctx.font = 'bold 28px Cairo, sans-serif';
        ctx.fillText('قوى الأمن · ISF', w / 2, 58);
        ctx.fillStyle = '#93c5fd';
        ctx.font = 'bold 20px Chakra Petch, sans-serif';
        ctx.fillText('POLICE · 112', w / 2, 94);
      },
      { anisotropy: maxAniso },
    ),
  );

  const planeFuselage = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        // u=0 / u=1 is belly (-Y), u=0.25 is right side, u=0.5 is top crown (+Y), u=0.75 is left side
        ctx.fillStyle = '#e6eaf0';
        ctx.fillRect(0, 0, w, h);
        // Dark slate metallic belly around u=0 and u=1
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 0, w * 0.14, h);
        ctx.fillRect(w * 0.86, 0, w * 0.14, h);
        // Emerald & cedar red Mediterranean airliner cheatlines along both sides
        for (const sideBase of [w * 0.14, w * 0.82]) {
          ctx.fillStyle = '#047857';
          ctx.fillRect(sideBase, 0, 14, h);
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(sideBase + (sideBase < w * 0.5 ? 14 : -10), 0, 10, h);
        }
        // Cabin passenger window rows along both left (u~0.75) and right (u~0.25) sides
        for (const cx of [w * 0.25, w * 0.75]) {
          for (let wy = 44; wy < h - 44; wy += 24) {
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(cx - 10, wy - 2, 20, 14);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - 8, wy, 16, 10);
          }
          // Forward & aft boarding doors
          for (const dy of [18, h - 52]) {
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 22, dy, 44, 24);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(cx - 6, dy + 6, 12, 12);
          }
        }
      },
      { anisotropy: maxAniso },
    ),
  );

  const runwayAsphalt = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#242933';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 3500; i++) {
          const v = 32 + Math.floor(Math.random() * 18);
          ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
        // Runway edge stripes
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(16, 0, 10, h);
        ctx.fillRect(w - 26, 0, 10, h);
        // Centerline dashed white stripes
        for (let y = 18; y < h; y += 84) {
          ctx.fillRect(w / 2 - 8, y, 16, 48);
        }
      },
      { repeatX: 1, repeatY: 12, anisotropy: maxAniso },
    ),
  );

  const casinoCarpet = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#5c0a18';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 3;
        for (let y = 0; y < h; y += 64) {
          for (let x = 0; x < w; x += 64) {
            ctx.strokeRect(x + 8, y + 8, 48, 48);
            ctx.beginPath();
            ctx.arc(x + 32, y + 32, 12, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      },
      { repeatX: 4, repeatY: 3, anisotropy: maxAniso },
    ),
  );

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

  const militaryRunwayAsphalt = track(
    makeCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#1f252b';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 3500; i++) {
          const v = 28 + Math.floor(Math.random() * 18);
          ctx.fillStyle = `rgb(${v},${v + 4},${v + 2})`;
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(14, 0, 8, h);
        ctx.fillRect(w - 22, 0, 8, h);
        for (let y = 20; y < h; y += 84) {
          ctx.fillRect(w / 2 - 7, y, 14, 46);
        }
      },
      { repeatX: 1, repeatY: 12, anisotropy: maxAniso },
    ),
  );

  const militaryCamo = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#4b583e';
        ctx.fillRect(0, 0, w, h);
        const colors = ['#36412d', '#626c48', '#463b2c', '#293022'];
        for (let i = 0; i < 55; i++) {
          ctx.fillStyle = colors[i % colors.length];
          ctx.beginPath();
          ctx.ellipse(
            ((i * 73) % w),
            ((i * 137) % h),
            16 + (i % 24),
            10 + ((i * 3) % 18),
            (i * 0.7) % Math.PI,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      },
      { repeatX: 2, repeatY: 2, anisotropy: maxAniso },
    ),
  );

  const beachSand = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#d9be8b';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 3600; i++) {
          ctx.fillStyle =
            i % 3 === 0 ? 'rgba(246,230,192,0.28)' : 'rgba(155,126,82,0.22)';
          ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
      },
      { repeatX: 6, repeatY: 6, anisotropy: maxAniso },
    ),
  );

  const prisonBlock = track(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#6b7075';
        ctx.fillRect(0, 0, w, h);
        const rows = 8;
        const cols = 4;
        const rw = w / cols;
        const rh = h / rows;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (rw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const x = c * rw + off;
            const y = r * rh;
            const s = ((r * 11 + c * 7) % 14) - 7;
            ctx.fillStyle = `rgb(${108 + s},${112 + s},${116 + s})`;
            ctx.fillRect(x + 2, y + 2, rw - 4, rh - 4);
          }
        }
      },
      { repeatX: 3, repeatY: 3, anisotropy: maxAniso },
    ),
  );

  return {
    asphalt,
    asphaltCrosswalk,
    sidewalk,
    facades,
    facadeGlassTower,
    facadeWindowEmissive,
    stoneBump,
    asphaltBump,
    billboardCedar,
    billboardMotors,
    billboardCoffee,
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
    signJouniehPolice,
    signVerdun,
    signCasino,
    signAirport,
    signJounieh,
    signMilitary,
    signPrison,
    signBeach,
    signHospital,
    signSupermarket,
    signCourthouse,
    signIntelHQ,
    signIntelOutpost,
    signHarbor,
    hospitalCross,
    shipWoodDeck,
    roadSignStop,
    roadSignSpeed,
    roadSignHighway,
    limestoneCladding,
    policeCrest,
    planeFuselage,
    runwayAsphalt,
    militaryRunwayAsphalt,
    militaryCamo,
    beachSand,
    prisonBlock,
    casinoCarpet,
    parkGrass,
    interiorTile,
    helipad,
    parkingLot,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
