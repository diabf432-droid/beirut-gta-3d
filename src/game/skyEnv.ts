import * as THREE from 'three';

/**
 * Phase 1 lighting upgrade.
 *
 * The game previously lit its outdoor world with `RoomEnvironment` — an indoor
 * photo-studio probe — so metal, glass and car paint reflected a white room
 * instead of the sky. This builds a small procedural environment from the
 * actual time-of-day sky colours and bakes it into a PMREM cubemap, which is
 * what MeshStandardMaterial uses for image-based lighting.
 *
 * Cost: one off-screen bake, regenerated only when the player changes the time
 * of day (rare), never per frame. Safe for mobile.
 */
export interface SkyEnvironmentParams {
  top: THREE.Color;
  horizon: THREE.Color;
  sun: THREE.Color;
  sunDir: THREE.Vector3;
  night: number;
}

const VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uGround;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  varying vec3 vDir;

  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;

    // Upper hemisphere: horizon glow fading into deep sky.
    vec3 sky = mix(uHorizon, uTop, smoothstep(0.0, 0.62, h));
    // Lower hemisphere: warm bounce light off pavement and sand.
    vec3 ground = mix(uGround, uHorizon, smoothstep(-0.42, 0.02, h));
    vec3 col = h >= 0.0 ? sky : ground;

    // Sun disc plus a soft halo so glossy surfaces get a believable highlight.
    float sd = max(dot(dir, normalize(uSunDir)), 0.0);
    col += uSun * pow(sd, 256.0) * 2.4;
    col += uSun * pow(sd, 9.0) * 0.14;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Bakes a sky environment map. The returned render target owns the texture;
 * dispose it when replacing it so GPU memory does not grow.
 */
export function createSkyEnvironment(
  renderer: THREE.WebGLRenderer,
  params: SkyEnvironmentParams,
): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();

  const geometry = new THREE.SphereGeometry(50, 48, 24);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: params.top.clone() },
      uHorizon: { value: params.horizon.clone() },
      uGround: { value: new THREE.Color(0x9a8b74).multiplyScalar(0.55) },
      uSun: { value: params.sun.clone() },
      uSunDir: { value: params.sunDir.clone().normalize() },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
  });

  const dome = new THREE.Mesh(geometry, material);
  envScene.add(dome);

  const pmrem = new THREE.PMREMGenerator(renderer);
  // Radius 50 sits inside the generator's default far plane (100).
  const target = pmrem.fromScene(envScene, 0.035, 0.1, 100);

  pmrem.dispose();
  geometry.dispose();
  material.dispose();

  return target;
}
