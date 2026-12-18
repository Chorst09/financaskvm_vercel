import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Pipeline de renderização fotorrealista compartilhado pela vista 3D e pelo tour 360°.
 *
 * - Tone mapping e espaço de cor corretos (cores das texturas não "lavam").
 * - Mapa de ambiente (iluminação indireta + reflexos em vidro, metal e porcelanato).
 * - Sombras suaves do sol.
 * - Oclusão de ambiente (GTAO): escurece cantos, rodapés e o contato dos móveis com o piso.
 */

export function configureRealisticRenderer(renderer: THREE.WebGLRenderer, exposure = 1.0) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
}

const envCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

/** Ambiente HDR procedural (estúdio interno) pré-filtrado para materiais PBR. */
export function applyRoomEnvironment(scene: THREE.Scene, renderer: THREE.WebGLRenderer, intensity = 0.6) {
  let env = envCache.get(renderer);
  if (!env) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    env = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    envCache.set(renderer, env);
  }
  scene.environment = env;
  scene.environmentIntensity = intensity;
  return env;
}

export function disposeRoomEnvironment(renderer: THREE.WebGLRenderer) {
  const env = envCache.get(renderer);
  if (env) {
    env.dispose();
    envCache.delete(renderer);
  }
}

/** Ajusta a sombra do sol para ser suave e sem "acne" nas paredes. */
export function configureSunShadow(sun: THREE.DirectionalLight, extent = 14) {
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 60;
  sun.shadow.camera.left = -extent;
  sun.shadow.camera.right = extent;
  sun.shadow.camera.top = extent;
  sun.shadow.camera.bottom = -extent;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 3;
  sun.shadow.camera.updateProjectionMatrix();
}

/** Plano de chão que só recebe sombra, para a casa "assentar" no terreno. */
export function createShadowGround(size = 60): THREE.Mesh {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.35 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.005;
  ground.receiveShadow = true;
  ground.name = 'shadow_ground';
  return ground;
}

export interface RealisticComposer {
  render: () => void;
  setSize: (width: number, height: number) => void;
  setEnabled: (enabled: boolean) => void;
  dispose: () => void;
}

/**
 * Pós-processamento com oclusão de ambiente. Se a GPU não suportar,
 * cai automaticamente para a renderização direta.
 */
export function createRealisticComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number
): RealisticComposer {
  let enabled = true;
  let composer: EffectComposer | null = null;
  let gtao: GTAOPass | null = null;

  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    gtao = new GTAOPass(scene, camera, width, height);
    gtao.blendIntensity = 0.85;
    gtao.updateGtaoMaterial({
      radius: 0.35,
      distanceExponent: 1.5,
      thickness: 1.2,
      scale: 1.1,
      samples: 16,
      screenSpaceRadius: false,
    });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
    composer.addPass(gtao);
    composer.addPass(new OutputPass());
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(width, height);
  } catch (e) {
    console.warn('[Planner3D] Oclusão de ambiente indisponível, usando render direto.', e);
    composer = null;
  }

  return {
    render: () => {
      if (enabled && composer) {
        try {
          composer.render();
          return;
        } catch (e) {
          console.warn('[Planner3D] Falha no pós-processamento, desativando.', e);
          composer = null;
        }
      }
      renderer.render(scene, camera);
    },
    setSize: (w: number, h: number) => {
      if (composer) {
        composer.setPixelRatio(renderer.getPixelRatio());
        composer.setSize(w, h);
      }
    },
    setEnabled: (value: boolean) => {
      enabled = value;
    },
    dispose: () => {
      gtao?.dispose();
      composer?.dispose();
    },
  };
}

/**
 * Gera UVs em escala real (1 unidade = 1 metro) por projeção triplanar
 * usando a normal de cada vértice. Assim a textura mantém o tamanho real
 * das peças (tábuas, porcelanato, tijolos) independente do tamanho da parede ou móvel.
 */
export function applyWorldScaleUVs(geometry: THREE.BufferGeometry, offset?: THREE.Vector3) {
  const pos = geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
  const normal = geometry.getAttribute('normal') as THREE.BufferAttribute | undefined;
  if (!pos || !normal) return;
  const ox = offset?.x ?? 0;
  const oy = offset?.y ?? 0;
  const oz = offset?.z ?? 0;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + ox;
    const y = pos.getY(i) + oy;
    const z = pos.getZ(i) + oz;
    const nx = Math.abs(normal.getX(i));
    const ny = Math.abs(normal.getY(i));
    const nz = Math.abs(normal.getZ(i));
    if (ny >= nx && ny >= nz) {
      uv[i * 2] = x;
      uv[i * 2 + 1] = z;
    } else if (nx >= nz) {
      uv[i * 2] = z;
      uv[i * 2 + 1] = y;
    } else {
      uv[i * 2] = x;
      uv[i * 2 + 1] = y;
    }
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/**
 * Equilíbrio entre luz direta (sol), luz ambiente e mapa de ambiente.
 * Os valores de cada horário do dia continuam definidos na vista 3D; aqui ficam
 * só os fatores do novo pipeline, para ajustar o "clima" em um único lugar.
 */
export const LIGHTING_BALANCE = {
  exposure: 0.92,
  ambientScale: 0.3,
  sunScale: 1.7,
  environment: {
    morning: 0.42,
    noon: 0.48,
    sunset: 0.34,
    night: 0.1,
  } as Record<string, number>,
};
