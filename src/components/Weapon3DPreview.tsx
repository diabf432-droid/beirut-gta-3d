import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createSingleWeaponMesh } from '../game/models';
import { WeaponId } from '../game/types';

const SNAPSHOT_CACHE = new Map<WeaponId, string>();
let snapshotAttempted = false;

function generateWeaponSnapshots() {
  if (snapshotAttempted || typeof document === 'undefined') return;
  snapshotAttempted = true;

  let renderer: THREE.WebGLRenderer | null = null;
  let envTex: THREE.Texture | null = null;
  try {
    const width = 320;
    const height = 160;
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(2.4, 3.0, 3.2);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.4);
    rimLight.position.set(-2.6, 1.2, -2.2);
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x334155, 0.9);
    scene.add(keyLight, rimLight, hemi);

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.05, 20);
    const ids: WeaponId[] = ['pistol', 'shotgun', 'smg', 'rifle'];

    for (const id of ids) {
      const group = createSingleWeaponMesh(id);
      group.rotation.set(0.08, Math.PI * 0.44, -0.05);
      scene.add(group);
      group.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(group);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);
      group.position.sub(center);

      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const fitH = size.y / (2 * Math.tan(fovRad / 2));
      const fitW = size.x / (2 * Math.tan(fovRad / 2) * camera.aspect);
      const dist = Math.max(fitH, fitW) * 1.42 + size.z * 0.5;
      camera.position.set(0, 0.02, Math.max(0.45, dist));
      camera.lookAt(0, 0, 0);

      renderer.clear();
      renderer.render(scene, camera);
      SNAPSHOT_CACHE.set(id, renderer.domElement.toDataURL('image/png'));

      scene.remove(group);
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
    }
  } catch {
    // Graceful SVG fallback below if offscreen WebGL is unavailable
  } finally {
    envTex?.dispose();
    if (renderer) {
      const gl = renderer.getContext();
      renderer.dispose();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }
}

const FallbackSvg: React.FC<{ id: WeaponId; className?: string }> = ({
  id,
  className = 'w-28 h-12',
}) => {
  if (id === 'pistol') {
    return (
      <svg viewBox="0 0 120 56" className={className} aria-hidden="true">
        <rect x="26" y="14" width="62" height="11" rx="2" fill="#cbd5e1" />
        <rect x="26" y="25" width="54" height="4" fill="#64748b" />
        <rect x="88" y="16" width="6" height="6" rx="1" fill="#475569" />
        <polygon points="30,29 44,29 38,50 23,50" fill="#334155" />
        <path d="M44,29 L56,29 L56,37 L44,37" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
      </svg>
    );
  }
  if (id === 'shotgun') {
    return (
      <svg viewBox="0 0 140 56" className={className} aria-hidden="true">
        <polygon points="8,24 38,21 38,31 12,41 6,38" fill="#7c3f1d" />
        <rect x="38" y="20" width="34" height="12" rx="2" fill="#334155" />
        <rect x="72" y="20" width="60" height="5" rx="1" fill="#94a3b8" />
        <rect x="72" y="26" width="48" height="4" rx="1" fill="#64748b" />
        <rect x="82" y="25" width="22" height="7" rx="1.5" fill="#92400e" />
      </svg>
    );
  }
  if (id === 'smg') {
    return (
      <svg viewBox="0 0 140 56" className={className} aria-hidden="true">
        <rect x="14" y="20" width="16" height="5" fill="#475569" />
        <rect x="30" y="17" width="64" height="12" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
        <rect x="46" y="12" width="16" height="5" rx="1" fill="#475569" />
        <rect x="94" y="20" width="28" height="5" rx="1" fill="#94a3b8" />
        <polygon points="42,29 53,29 49,47 38,47" fill="#334155" />
        <polygon points="68,29 78,29 82,51 72,52" fill="#475569" />
      </svg>
    );
  }
  if (id === 'rifle') {
    return (
      <svg viewBox="0 0 150 56" className={className} aria-hidden="true">
        <polygon points="6,20 34,20 34,30 8,37" fill="#1e293b" />
        <rect x="34" y="18" width="42" height="12" rx="1.5" fill="#334155" />
        <rect x="46" y="11" width="22" height="6" rx="1" fill="#475569" />
        <rect x="76" y="19" width="38" height="9" rx="1.5" fill="#1e293b" />
        <rect x="114" y="21" width="28" height="4" fill="#cbd5e1" />
        <polygon points="42,30 51,30 47,47 37,47" fill="#1e293b" />
        <path d="M62,30 L72,30 L76,51 L65,52 Z" fill="#64748b" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 56" className={className} aria-hidden="true">
      <circle cx="60" cy="28" r="16" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
      <rect x="49" y="20" width="22" height="16" rx="5" fill="#cbd5e1" />
      <line x1="54" y1="20" x2="54" y2="28" stroke="#475569" strokeWidth="1.5" />
      <line x1="60" y1="20" x2="60" y2="28" stroke="#475569" strokeWidth="1.5" />
      <line x1="66" y1="20" x2="66" y2="28" stroke="#475569" strokeWidth="1.5" />
    </svg>
  );
};

export const Weapon3DPreview: React.FC<{
  id: WeaponId;
  className?: string;
}> = ({ id, className = 'w-28 h-14' }) => {
  const src = useMemo(() => {
    if (id === 'unarmed') return null;
    generateWeaponSnapshots();
    return SNAPSHOT_CACHE.get(id) ?? null;
  }, [id]);

  if (!src) {
    return <FallbackSvg id={id} className={`${className} shrink-0`} />;
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`${className} object-contain shrink-0 pointer-events-none select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]`}
    />
  );
};
