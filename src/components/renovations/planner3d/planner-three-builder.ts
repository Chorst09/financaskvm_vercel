import * as THREE from 'three';
import type { 
  Renovation3DProject, 
  Wall, 
  PlacedFurnitureItem, 
  Opening,
  RoomZone,
  FloorLevel
} from '@/lib/types-renovation-3d';
import { getProjectFloors, recalculateFloorElevations } from '@/lib/types-renovation-3d';
import { FLOOR_FINISHES_CATALOG, WALL_FINISHES_CATALOG } from '@/lib/materials-finishes-catalog';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { applyWorldScaleUVs } from './planner-realism';

// Cache de texturas procedurais via HTML5 Canvas e texturas importadas
const textureCache = new Map<string, THREE.Texture>();

// Cache para instâncias de modelos 3D carregados (Meshy.ai GLB ou Blender .glb/.gltf/.obj)
const gltfModelCache = new Map<string, THREE.Group>();

/**
 * Ajusta a escala e centraliza qualquer modelo 3D importado (Meshy.ai / Blender)
 * nas dimensões métricas exatas especificadas para o ambiente.
 */
function fitModelToDimensions(model: THREE.Object3D, targetW: number, targetH: number, targetD: number) {
  model.scale.set(1, 1, 1);
  model.position.set(0, 0, 0);

  const bbox = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  bbox.getSize(size);

  const sx = targetW / Math.max(0.01, size.x);
  const sy = targetH / Math.max(0.01, size.y);
  const sz = targetD / Math.max(0.01, size.z);

  model.scale.set(sx, sy, sz);

  // Recalcular bounding box com a escala aplicada
  const scaledBbox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBbox.getCenter(scaledCenter);

  // Centralizar na base (x = 0, z = 0, y = 0 no piso)
  model.position.x = -scaledCenter.x;
  model.position.z = -scaledCenter.z;
  model.position.y = -scaledBbox.min.y;
}

/**
 * Gerador de texturas arquitetônicas ultra-realistas procedurais
 */
export function getProceduralTexture(type: string, colorHex: string): THREE.CanvasTexture {
  const cacheKey = `${type}_${colorHex}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)! as THREE.CanvasTexture;
  }

  // Canvas em 1024px (desenho em coordenadas lógicas de 512) para mais nitidez de perto
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  // Cor base
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 512, 512);

  if (drawExtraPattern(ctx, type, colorHex)) {
    // padrões adicionais (reboco, cimento queimado, ladrilho hidráulico, tecidos...)
  } else if (type === 'carrara' || type === 'marble') {
    // 1. PORCELANATO MARMORIZADO CARRARA / CALACATTA GOLD
    // Base com gradiente sutil de luz
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, colorHex);
    grad.addColorStop(0.5, '#FFFFFF');
    grad.addColorStop(1, colorHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Veios orgânicos de mármore (curvas de Bézier suaves)
    const isDark = colorHex.toLowerCase() === '#111827' || colorHex.toLowerCase() === '#1e293b';
    const veinColor1 = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(100, 116, 139, 0.22)';
    const veinColor2 = isDark ? 'rgba(217, 119, 6, 0.35)' : 'rgba(180, 130, 60, 0.25)'; // Veios dourados

    // Veio principal 1
    ctx.strokeStyle = veinColor1;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.bezierCurveTo(120, 140, 200, 220, 360, 350);
    ctx.bezierCurveTo(420, 400, 480, 480, 512, 510);
    ctx.stroke();

    // Ramificações finas
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(200, 220);
    ctx.bezierCurveTo(280, 200, 340, 160, 480, 180);
    ctx.stroke();

    // Veio dourado 2
    ctx.strokeStyle = veinColor2;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.bezierCurveTo(140, 320, 220, 360, 280, 512);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(140, 320);
    ctx.bezierCurveTo(110, 420, 80, 460, 60, 512);
    ctx.stroke();

    // Micro-veios com ruído
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(148, 163, 184, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const sx = Math.random() * 512;
      const sy = Math.random() * 512;
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + (Math.random() - 0.5) * 120, sy + (Math.random() - 0.5) * 120, sx + (Math.random() - 0.5) * 200, sy + (Math.random() - 0.5) * 200);
      ctx.stroke();
    }

    // Rejunte fino retificado 1.5mm em 2x2 placas
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(203, 213, 225, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 0, 512, 512);
    ctx.beginPath();
    ctx.moveTo(256, 0); ctx.lineTo(256, 512);
    ctx.moveTo(0, 256); ctx.lineTo(512, 256);
    ctx.stroke();

  } else if (type === 'plank') {
    // 2. PISO VINÍLICO / MADEIRA EM TÁBUAS CORRIDAS
    const plankHeight = 102.4; // 5 réguas por bloco
    const rows = 5;

    for (let r = 0; r < rows; r++) {
      const y = r * plankHeight;
      // Variação orgânica de tonalidade régua por régua
      const toneOffset = (r % 2 === 0 ? 12 : -8);
      ctx.fillStyle = adjustBrightness(colorHex, toneOffset);
      ctx.fillRect(0, y, 512, plankHeight);

      // Veios amadeirados finos ondulados
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 1.2;
      for (let v = 10; v < plankHeight; v += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y + v);
        for (let x = 0; x <= 512; x += 32) {
          const wave = Math.sin((x + r * 80) * 0.03) * 3.5;
          ctx.lineTo(x, y + v + wave);
        }
        ctx.stroke();
      }

      // Nó de madeira ocasional
      if (r === 1 || r === 3) {
        const kx = (r * 180 + 90) % 450;
        const ky = y + plankHeight * 0.5;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.beginPath();
        ctx.ellipse(kx, ky, 9, 5, 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(kx, ky, 18, 10, 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Emenda vertical desencontrada de réguas (offset staggered)
      const jointX = ((r * 190 + 80) % 420) + 40;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(jointX, y);
      ctx.lineTo(jointX, y + plankHeight);
      ctx.stroke();

      // Friso chanfro V-groove entre réguas horizontais
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y + plankHeight);
      ctx.lineTo(512, y + plankHeight);
      ctx.stroke();
    }

  } else if (type === 'herringbone' || type === 'chevron') {
    // 3. TACO ESPINHA DE PEIXE / HERRINGBONE
    const slatW = 48;
    const slatH = 144;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;

    for (let y = -slatH; y < 512 + slatH; y += slatW * 2) {
      for (let x = -slatH; x < 512 + slatH; x += slatW * 2) {
        // Bloco A (inclinado a 45°)
        ctx.fillStyle = adjustBrightness(colorHex, 8);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(0, 0, slatW, slatH);
        ctx.strokeRect(0, 0, slatW, slatH);
        // Veio suave
        ctx.strokeStyle = 'rgba(0,0,0,0.06)';
        ctx.beginPath(); ctx.moveTo(slatW * 0.5, 0); ctx.lineTo(slatW * 0.5, slatH); ctx.stroke();
        ctx.restore();

        // Bloco B (inclinado a -45°)
        ctx.fillStyle = adjustBrightness(colorHex, -8);
        ctx.save();
        ctx.translate(x + slatW, y + slatW);
        ctx.rotate(-Math.PI / 4);
        ctx.fillRect(0, 0, slatW, slatH);
        ctx.strokeRect(0, 0, slatW, slatH);
        ctx.restore();
      }
    }

  } else if (type === 'terrazzo') {
    // 4. GRANILITE / TERRAZZO
    // Pontinhos e pedras minerais coloridas
    const chips = [
      '#C2410C', '#78716C', '#1E293B', '#D97706', '#E2E8F0', '#0F766E'
    ];
    for (let i = 0; i < 350; i++) {
      const cx = Math.random() * 512;
      const cy = Math.random() * 512;
      const size = Math.random() * 7 + 2;
      ctx.fillStyle = chips[Math.floor(Math.random() * chips.length)];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + size, cy + (Math.random() - 0.5) * size);
      ctx.lineTo(cx + size * 0.6, cy + size);
      ctx.lineTo(cx - size * 0.4, cy + size * 0.8);
      ctx.closePath();
      ctx.fill();
    }

  } else if (type === 'slats') {
    // 5. PAINEL RIPADO 3D (Madeira Freijó / Carvalho)
    const slatWidth = 24;
    const gapWidth = 8;
    for (let x = 0; x < 512; x += slatWidth + gapWidth) {
      // Fenda escura de sombra profunda
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(x + slatWidth, 0, gapWidth, 512);

      // Ripa de madeira em relevo
      ctx.fillStyle = colorHex;
      ctx.fillRect(x, 0, slatWidth, 512);

      // Veio da madeira vertical na ripa
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(x + 4, 0, 2, 512);
      ctx.fillRect(x + 16, 0, 1.5, 512);

      // Brilho de quina iluminada
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(x, 0, 1.5, 512);
    }

  } else if (type === 'boiserie') {
    // 6. MOLDURA BOISERIE CLÁSSICA CONTEMPORÂNEA
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.lineWidth = 8;
    // Moldura externa
    ctx.strokeRect(32, 32, 448, 448);
    // Sombra interna e luz da moldura
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, 444, 444);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, 452, 452);

    // Painel interno central
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 5;
    ctx.strokeRect(70, 70, 372, 372);

  } else if (type === 'brick') {
    // 7. TIJOLINHO RÚSTICO TIPO LOFT
    const rowHeight = 32;
    for (let y = 0; y < 512; y += rowHeight) {
      const isShifted = (Math.floor(y / rowHeight) % 2) === 1;
      const offset = isShifted ? 40 : 0;
      
      // Argamassa
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.fillRect(0, y + rowHeight - 4, 512, 4);

      for (let x = -40 + offset; x < 512 + 40; x += 80) {
        ctx.fillStyle = adjustBrightness(colorHex, (Math.random() - 0.5) * 16);
        ctx.fillRect(x, y, 76, rowHeight - 4);
        // Junta vertical
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(x + 76, y, 4, rowHeight);
      }
    }

  } else if (type === 'subway') {
    // 8. AZULEJO METRO WHITE BISOTADO
    const tileH = 48;
    const tileW = 96;
    for (let y = 0; y < 512; y += tileH) {
      const isShifted = (Math.floor(y / tileH) % 2) === 1;
      const offset = isShifted ? tileW / 2 : 0;

      for (let x = -tileW + offset; x < 512 + tileW; x += tileW) {
        ctx.fillStyle = colorHex;
        ctx.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);

        // Bisote (chanfro 3D sombreado)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, tileW - 8, tileH - 8);

        // Rejunte escuro
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, tileW, tileH);
      }
    }

  } else {
    // 9. REVESTIMENTO RETIFICADO PADRÃO (GRID)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 512, 512);
    ctx.beginPath();
    ctx.moveTo(256, 0); ctx.lineTo(256, 512);
    ctx.moveTo(0, 256); ctx.lineTo(512, 256);
    ctx.stroke();
  }

  // Variação natural de tonalidade (evita o aspecto "chapado" de computação gráfica)
  addOrganicNoise(ctx, type);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  // As geometrias usam UV em metros: 1 repetição = tamanho real do padrão
  const tile = PATTERN_TILE_METERS[type] ?? 1.2;
  texture.repeat.set(1 / tile, 1 / tile);
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Tamanho real (em metros) que um bloco de 512px de cada padrão representa.
 * Ex.: 'plank' desenha 5 réguas => réguas de ~20 cm; 'grid' desenha 2x2 placas => 60x60 cm.
 */
const PATTERN_TILE_METERS: Record<string, number> = {
  carrara: 1.8,
  marble: 1.8,
  grid: 1.2,
  plank: 1.0,
  herringbone: 0.7,
  chevron: 0.7,
  terrazzo: 0.8,
  slats: 0.7,
  boiserie: 1.1,
  brick: 1.0,
  subway: 0.75,
  smooth: 1.5,
  concrete: 2.0,
  pattern: 0.4,
  hexagon: 0.3,
  grass: 1.0,
  fabric: 0.25,
  wood: 0.8,
  leather: 0.5,
};

/** Relevo (bump) derivado da própria textura: rejuntes e frisos ficam afundados. */
export function getProceduralBumpTexture(type: string, colorHex: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const cacheKey = `bump_${type}_${colorHex}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey)! as THREE.CanvasTexture;
  const base = getProceduralTexture(type, colorHex);
  const src = base.image as HTMLCanvasElement;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(src, 0, 0, 512, 512);
  const img = ctx.getImageData(0, 0, 512, 512);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
    d[i] = d[i + 1] = d[i + 2] = l;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.copy(base.repeat);
  tex.anisotropy = 4;
  textureCache.set(cacheKey, tex);
  return tex;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function addOrganicNoise(ctx: CanvasRenderingContext2D, type: string) {
  const strength: Record<string, number> = {
    smooth: 0.035, concrete: 0.08, grass: 0.1, fabric: 0.06, leather: 0.05,
    plank: 0.05, wood: 0.05, herringbone: 0.05, terrazzo: 0.04, brick: 0.07,
  };
  const a = strength[type] ?? 0.025;
  const rnd = seededRandom(type.length * 7919 + 17);
  // Texturas de móveis repetem em blocos pequenos: manchas grandes ficariam visíveis
  const blotches = type === 'fabric' || type === 'leather' || type === 'wood' ? 0 : 40;
  // Manchas grandes e suaves
  for (let i = 0; i < blotches; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 30 + rnd() * 90;
    const dark = rnd() > 0.5;
    drawWrappedBlotch(ctx, x, y, r, dark ? '0,0,0' : '255,255,255', a);
  }
  // Granulação fina
  for (let i = 0; i < 2600; i++) {
    const v = rnd() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${a * 1.4})`;
    ctx.fillRect(rnd() * 512, rnd() * 512, 1, 1);
  }
}

/** Mancha radial desenhada também nos lados opostos, para a textura repetir sem emenda. */
function drawWrappedBlotch(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, alpha: number) {
  for (const dx of [-512, 0, 512]) {
    for (const dy of [-512, 0, 512]) {
      const cx = x + dx, cy = y + dy;
      if (cx + r < 0 || cx - r > 512 || cy + r < 0 || cy - r > 512) continue;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  }
}

/** Padrões que não existiam no gerador original. Retorna true se desenhou. */
function drawExtraPattern(ctx: CanvasRenderingContext2D, type: string, colorHex: string): boolean {
  const rnd = seededRandom(colorHex.length * 131 + type.length * 977);
  if (type === 'smooth') {
    // Reboco pintado: textura de rolo de pintura muito sutil
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = `rgba(0,0,0,${0.006 + rnd() * 0.01})`;
      ctx.beginPath();
      ctx.ellipse(8 + rnd() * 496, 8 + rnd() * 496, 1 + rnd() * 4, 1 + rnd() * 2, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }
  if (type === 'concrete') {
    // Cimento queimado / microcimento: nuvens de espátula + poros
    for (let i = 0; i < 60; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 40 + rnd() * 120;
      const c = rnd() > 0.5 ? '255,255,255' : '0,0,0';
      drawWrappedBlotch(ctx, x, y, r, c, 0.05 + rnd() * 0.06);
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = `rgba(0,0,0,${0.15 + rnd() * 0.2})`;
      ctx.beginPath();
      ctx.arc(rnd() * 512, rnd() * 512, 0.5 + rnd() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }
  if (type === 'pattern') {
    // Ladrilho hidráulico português 20x20 (desenhado em 2x2 peças)
    const s = 256;
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * s, oy = ty * s;
        ctx.fillStyle = '#F5F1E6';
        ctx.fillRect(ox, oy, s, s);
        ctx.fillStyle = colorHex;
        ctx.save();
        ctx.translate(ox + s / 2, oy + s / 2);
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(50, -20, 70, -70);
          ctx.quadraticCurveTo(20, -50, 0, 0);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(s / 2 - 8, s / 2 - 8, 40, Math.PI, Math.PI * 1.5);
          ctx.lineTo(s / 2 - 8, s / 2 - 8);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#F5F1E6';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fillStyle = colorHex;
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(ox + 1, oy + 1, s - 2, s - 2);
      }
    }
    return true;
  }
  if (type === 'hexagon') {
    // Pastilha hexagonal com rejunte
    ctx.fillStyle = '#A8A29E';
    ctx.fillRect(0, 0, 512, 512);
    // Dimensões escolhidas para o padrão repetir sem emenda no bloco de 512px
    const r = 512 / 12;
    const h = 512 / 7;
    const ky = h / (Math.sqrt(3) * r);
    for (let row = -1; row <= 7; row++) {
      for (let col = -1; col <= 8; col++) {
        const cx = col * r * 1.5;
        const cy = row * h + (col % 2 ? h / 2 : 0);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k;
          const px = cx + (r - 6) * Math.cos(a);
          const py = cy + (r - 6) * Math.sin(a) * ky;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = adjustBrightness(colorHex, (rnd() - 0.5) * 6);
        ctx.fill();
      }
    }
    return true;
  }
  if (type === 'grass') {
    for (let i = 0; i < 9000; i++) {
      const x = rnd() * 512, y = rnd() * 512;
      ctx.strokeStyle = adjustBrightness(colorHex, (rnd() - 0.5) * 30);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rnd() - 0.5) * 4, y - 3 - rnd() * 6);
      ctx.stroke();
    }
    return true;
  }
  if (type === 'fabric') {
    // Trama de tecido (neutra, multiplicada pela cor do móvel)
    ctx.fillStyle = '#F2F2F2';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 4) {
      ctx.fillStyle = `rgba(0,0,0,${0.06 + rnd() * 0.04})`;
      ctx.fillRect(0, y, 512, 1.5);
    }
    for (let x = 0; x < 512; x += 4) {
      ctx.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.04})`;
      ctx.fillRect(x, 0, 1.5, 512);
    }
    return true;
  }
  if (type === 'leather') {
    ctx.fillStyle = '#EDEDED';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1800; i++) {
      ctx.strokeStyle = `rgba(0,0,0,${0.05 + rnd() * 0.05})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      const x = rnd() * 512, y = rnd() * 512;
      ctx.arc(x, y, 3 + rnd() * 5, rnd() * 6, rnd() * 6 + 2);
      ctx.stroke();
    }
    return true;
  }
  if (type === 'wood') {
    // Veio de madeira neutro (multiplicado pela cor do móvel)
    ctx.fillStyle = '#E8E8E8';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3 + rnd() * 5) {
      ctx.strokeStyle = `rgba(60,30,0,${0.05 + rnd() * 0.12})`;
      ctx.lineWidth = 0.8 + rnd() * 1.8;
      ctx.beginPath();
      const phase = rnd() * 10;
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 16) {
        ctx.lineTo(x, y + Math.sin(x * 0.012 + phase) * 6 + Math.sin(x * 0.05 + phase) * 1.5);
      }
      ctx.stroke();
    }
    return true;
  }
  return false;
}

/** Alguns acabamentos do catálogo reaproveitam padrões genéricos; aqui escolhemos o desenho certo. */
function resolveFinishPattern(finishId: string | undefined, pattern: string): string {
  const id = finishId || '';
  if (id.includes('grass')) return 'grass';
  if (id.includes('hexagonal')) return 'hexagon';
  return pattern;
}

function adjustBrightness(hex: string, percent: number): string {
  let num = parseInt(hex.replace('#', ''), 16);
  if (isNaN(num)) num = 0xCBD5E1;
  let r = (num >> 16) + percent * 2;
  let g = ((num >> 8) & 0x00FF) + percent * 2;
  let b = (num & 0x0000FF) + percent * 2;
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Construtor Mestre de Cena 3D Realista
 */
export function buildSceneFromProject(
  scene: THREE.Scene, 
  project: Renovation3DProject,
  selectedId: string | null
): { interactiveObjects: THREE.Object3D[] } {
  // 1. Limpar objetos anteriores
  const objectsToRemove: THREE.Object3D[] = [];
  scene.traverse(child => {
    if (child.userData && child.userData.isProjectElement) {
      objectsToRemove.push(child);
    }
  });
  objectsToRemove.forEach(obj => {
    scene.remove(obj);
    if ((obj as any).geometry) (obj as any).geometry.dispose();
  });

  const interactiveObjects: THREE.Object3D[] = [];

  // ================= SOBRADO: CARREGA PAVIMENTOS E COTAS =================
  const rawFloors = getProjectFloors(project);
  const floors = recalculateFloorElevations(rawFloors);
  const viewFloorMode = project.settings?.viewFloorMode || 'all';
  const activeFloorIdx = project.activeFloorIndex || 0;

  // Se 'active', renderiza somente o andar selecionado no nível 0;
  // Se 'all', renderiza todos os andares empilhados verticalmente formando o sobrado completo.
  const floorsToRender = viewFloorMode === 'active'
    ? [floors.find(f => f.index === activeFloorIdx) || floors[0]]
    : floors;

  floorsToRender.forEach(fl => {
    const baseElev = viewFloorMode === 'active' ? 0 : (fl.elevation || 0);
    const floorIndex = fl.index;

    const floorRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === floorIndex);
    const floorWalls = project.walls.filter(w => (w.floorIndex ?? 0) === floorIndex);
    const floorOpenings = project.openings.filter(op => (op.floorIndex ?? 0) === floorIndex);
    const floorItems = project.items.filter(it => (it.floorIndex ?? 0) === floorIndex);

    // ================= LAJE ESTRUTURAL ENTRE ANDARES (PARA ANDARES SUPERIORES) =================
    if (floorIndex > 0 && viewFloorMode === 'all') {
      floorRooms.forEach(room => {
        if (!room.polygon || room.polygon.length < 3) return;
        try {
          const slabShape = new THREE.Shape();
          slabShape.moveTo(room.polygon[0].x, room.polygon[0].y);
          for (let i = 1; i < room.polygon.length; i++) {
            slabShape.lineTo(room.polygon[i].x, room.polygon[i].y);
          }
          slabShape.closePath();

          const slabThick = fl.slabThickness || 0.15;
          const extrudeGeom = new THREE.ExtrudeGeometry(slabShape, {
            depth: slabThick,
            bevelEnabled: false,
          });
          extrudeGeom.rotateX(Math.PI / 2);

          const slabMat = new THREE.MeshStandardMaterial({
            color: 0xE2E8F0,
            roughness: 0.85,
            metalness: 0.05,
          });
          const slabMesh = new THREE.Mesh(extrudeGeom, slabMat);
          slabMesh.position.y = baseElev;
          slabMesh.receiveShadow = true;
          slabMesh.castShadow = true;
          slabMesh.userData = { isProjectElement: true, type: 'slab', id: `slab-${room.id}` };
          scene.add(slabMesh);
          interactiveObjects.push(slabMesh);
        } catch (e) {}
      });
    }

    // ================= PISOS DOS CÔMODOS DESTE ANDAR =================
    floorRooms.forEach(room => {
      if (!room.polygon || room.polygon.length < 3) return;

      const shape = new THREE.Shape();
      shape.moveTo(room.polygon[0].x, room.polygon[0].y);
      for (let i = 1; i < room.polygon.length; i++) {
        shape.lineTo(room.polygon[i].x, room.polygon[i].y);
      }
      shape.closePath();

      // O plano 2D usa (x, y) e o 3D usa (x, z = y). Como rotateX(-90°) leva y para -z,
      // o polígono é construído com y invertido para o piso ficar exatamente sob as paredes.
      const floorShape = new THREE.Shape();
      floorShape.moveTo(room.polygon[0].x, -room.polygon[0].y);
      for (let i = 1; i < room.polygon.length; i++) {
        floorShape.lineTo(room.polygon[i].x, -room.polygon[i].y);
      }
      floorShape.closePath();

      const floorGeometry = new THREE.ShapeGeometry(floorShape);
      floorGeometry.rotateX(-Math.PI / 2);

      const floorFinish = FLOOR_FINISHES_CATALOG.find(f => f.id === room.floorFinishId);
      const floorColor = room.floorColor || floorFinish?.color || '#FAF9F6';
      const pattern = resolveFinishPattern(room.floorFinishId, floorFinish?.texturePattern || 'carrara');

      let texture: THREE.CanvasTexture | null = null;
      let bump: THREE.CanvasTexture | null = null;
      if (typeof window !== 'undefined') {
        try {
          texture = getProceduralTexture(pattern, floorColor);
          bump = getProceduralBumpTexture(pattern, floorColor);
        } catch (e) {}
      }

      // Pisos são dielétricos (metalness ~0); o brilho vem da rugosidade + reflexo do ambiente
      const isMarble = floorFinish?.category === 'porcelain' || floorFinish?.category === 'marble';
      const isWood = pattern === 'plank' || pattern === 'herringbone' || pattern === 'chevron';
      let roughness = isMarble ? 0.22 : isWood ? 0.55 : pattern === 'grass' ? 0.95 : 0.6;
      if (room.floorGloss === 'polished') {
        roughness = 0.1;
      } else if (room.floorGloss === 'satin') {
        roughness = 0.35;
      } else if (room.floorGloss === 'matte') {
        roughness = 0.85;
      }

      const floorMaterial = new THREE.MeshStandardMaterial({
        // A textura já é gerada com a cor escolhida; tingir de novo escurecia o piso
        color: texture ? 0xffffff : new THREE.Color(floorColor),
        map: texture || null,
        bumpMap: bump || null,
        bumpScale: 1.2,
        roughness,
        metalness: 0,
      });

      const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
      floorMesh.position.y = baseElev + 0.003;
      floorMesh.receiveShadow = true;
      floorMesh.userData = { isProjectElement: true, type: 'room', id: room.id, floorIndex };

      scene.add(floorMesh);
      interactiveObjects.push(floorMesh);

      // Sweet Home 3D: Teto / Forro de Gesso caso habilitado
      if (room.showCeiling && !project.settings?.ceilingCutout) {
        const ceilingGeom = new THREE.ShapeGeometry(shape);
        ceilingGeom.rotateX(Math.PI / 2);
        const ceilingH = room.height || fl.height || project.settings?.wallDefaultHeight || 2.80;
        const ceilingMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(room.ceilingColor || '#FFFFFF'),
          roughness: 0.85,
          side: THREE.DoubleSide,
        });
        const ceilingMesh = new THREE.Mesh(ceilingGeom, ceilingMat);
        ceilingMesh.position.y = baseElev + ceilingH;
        ceilingMesh.userData = { isProjectElement: true, type: 'ceiling', id: `ceiling-${room.id}`, floorIndex };
        scene.add(ceilingMesh);
      }
    });

    // ================= PAREDES, RODAPÉS E VÃOS DESTE ANDAR =================
    const defaultWallHeight = fl.height || project.settings?.wallDefaultHeight || 2.80;
    const isCutaway = project.settings?.ceilingCutout;
    const baseboardHeight = project.settings?.baseboardHeight || 0.14;

    const baseboardMat = new THREE.MeshStandardMaterial({
      color: 0xF8FAFC,
      roughness: 0.35,
      metalness: 0.05,
    });

    floorWalls.forEach(wall => {
      const dx = wall.end.x - wall.start.x;
      const dy = wall.end.y - wall.start.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      if (length < 0.05) return;

      const angle = Math.atan2(dy, dx);
      const thickness = wall.thickness || 0.15;
      const baseboardThick = thickness + 0.024;

      const isMureta = wall.isHalfWall || (wall.height !== undefined && wall.height <= 1.40);
      const effectiveWallHeight = wall.height || (isMureta ? 1.00 : defaultWallHeight);
      const wallCutH = project.settings?.wallCutHeight || 1.10;
      const renderedWallHeight = isMureta ? effectiveWallHeight : (isCutaway ? Math.min(effectiveWallHeight, wallCutH) : effectiveWallHeight);

      const wallOpenings = floorOpenings.filter(op => op.wallId === wall.id);
      const wallFinish = WALL_FINISHES_CATALOG.find(w => w.id === wall.finishId);
      const wallColorHex = wall.color || wallFinish?.color || '#F8FAFC';
      const isSelected = selectedId === wall.id;

      // Paredes lisas também recebem uma textura sutil de reboco pintado
      const wallPattern = resolveFinishPattern(wall.finishId, wallFinish?.texturePattern || 'smooth');
      let wallTexture: THREE.CanvasTexture | null = null;
      let wallBump: THREE.CanvasTexture | null = null;
      if (typeof window !== 'undefined') {
        try {
          wallTexture = getProceduralTexture(wallPattern, wallColorHex);
          wallBump = getProceduralBumpTexture(wallPattern, wallColorHex);
        } catch (e) {}
      }

      const wallMaterial = new THREE.MeshStandardMaterial({
        color: isSelected ? 0x38BDF8 : (wallTexture ? 0xffffff : new THREE.Color(wallColorHex)),
        map: isSelected ? null : wallTexture,
        bumpMap: isSelected ? null : wallBump,
        bumpScale: wallPattern === 'smooth' ? 0.5 : 1.5,
        roughness: wallPattern === 'subway' ? 0.25 : wallPattern === 'slats' ? 0.6 : 0.9,
        metalness: 0,
      });

      if (wallOpenings.length === 0) {
        const wallGroup = new THREE.Group();
        wallGroup.userData = { isProjectElement: true, type: 'wall', id: wall.id, floorIndex };

        const wallGeom = new THREE.BoxGeometry(length, renderedWallHeight, thickness);
        const wallMesh = new THREE.Mesh(wallGeom, wallMaterial);
        wallMesh.position.set(0, renderedWallHeight / 2, 0);
        wallMesh.castShadow = true;
        wallMesh.receiveShadow = true;
        wallGroup.add(wallMesh);

        const bbGeom = new THREE.BoxGeometry(length, baseboardHeight, baseboardThick);
        const bbMesh = new THREE.Mesh(bbGeom, baseboardMat);
        bbMesh.position.set(0, baseboardHeight / 2, 0);
        bbMesh.castShadow = true;
        bbMesh.receiveShadow = true;
        wallGroup.add(bbMesh);

        // Pingadeira / Chapim de pedra para Mureta / Meia-parede
        if (isMureta) {
          const capThick = wall.capThickness || 0.035;
          const capOverhang = 0.04;
          const capGeom = new THREE.BoxGeometry(length + 0.02, capThick, thickness + capOverhang);
          const capColorHex = wall.capColor || '#1E293B';
          const capMat = new THREE.MeshStandardMaterial({
            color: isSelected ? 0x38BDF8 : new THREE.Color(capColorHex),
            roughness: 0.25,
            metalness: 0.1,
          });
          const capMesh = new THREE.Mesh(capGeom, capMat);
          capMesh.position.set(0, renderedWallHeight + capThick / 2, 0);
          capMesh.castShadow = true;
          capMesh.receiveShadow = true;
          wallGroup.add(capMesh);
        }

        const midX = (wall.start.x + wall.end.x) / 2;
        const midZ = (wall.start.y + wall.end.y) / 2;
        wallGroup.position.set(midX, baseElev, midZ);
        wallGroup.rotation.y = -angle;

        finalizeWallGroup(wallGroup, wallMaterial);
        scene.add(wallGroup);
        interactiveObjects.push(wallGroup);
      } else {
        const wallGroup = new THREE.Group();
        wallGroup.userData = { isProjectElement: true, type: 'wall', id: wall.id, floorIndex };

        const sortedOpenings = [...wallOpenings].sort((a, b) => a.position - b.position);
        let currentPos = 0;

        sortedOpenings.forEach(op => {
          const opStart = Math.max(0, op.position - op.width / 2);
          const opEnd = Math.min(length, op.position + op.width / 2);

          const segLength = opStart - currentPos;
          if (segLength > 0.02) {
            const segGeom = new THREE.BoxGeometry(segLength, renderedWallHeight, thickness);
            const segMesh = new THREE.Mesh(segGeom, wallMaterial);
            const segMid = currentPos + segLength / 2 - length / 2;
            segMesh.position.set(segMid, renderedWallHeight / 2, 0);
            segMesh.castShadow = true;
            segMesh.receiveShadow = true;
            wallGroup.add(segMesh);

            const segBbGeom = new THREE.BoxGeometry(segLength, baseboardHeight, baseboardThick);
            const segBbMesh = new THREE.Mesh(segBbGeom, baseboardMat);
            segBbMesh.position.set(segMid, baseboardHeight / 2, 0);
            segBbMesh.castShadow = true;
            wallGroup.add(segBbMesh);
          }

          const opMid = op.position - length / 2;

          if (op.type === 'pass_through') {
            // ================= 3D: PASSA-PRATOS COM BANCADA DE MÁRMORE OU GRANITO =================
            const breastHeight = op.elevation || 0.95;
            if (breastHeight > 0.05) {
              const breastGeom = new THREE.BoxGeometry(op.width, breastHeight, thickness);
              const breastMesh = new THREE.Mesh(breastGeom, wallMaterial);
              breastMesh.position.set(opMid, breastHeight / 2, 0);
              breastMesh.castShadow = true;
              breastMesh.receiveShadow = true;
              wallGroup.add(breastMesh);

              const windowBbGeom = new THREE.BoxGeometry(op.width, baseboardHeight, baseboardThick);
              const windowBbMesh = new THREE.Mesh(windowBbGeom, baseboardMat);
              windowBbMesh.position.set(opMid, baseboardHeight / 2, 0);
              wallGroup.add(windowBbMesh);
            }

            // Bancada de Pedra (Mármore ou Granito polido saliente)
            const cDepth = op.countertopDepth || 0.38;
            const cWidth = op.countertopLength || (op.width + 0.12);
            const cThick = op.countertopThickness || 0.04;
            const stoneColorHex = op.countertopColor
              ? parseInt(op.countertopColor.replace('#', '0x'), 16)
              : (op.countertopMaterial === 'marble' ? 0xF8FAFC : 0x1E293B);

            const stoneMat = new THREE.MeshStandardMaterial({
              color: stoneColorHex,
              roughness: 0.15,
              metalness: 0.08,
            });
            const counterGeom = new THREE.BoxGeometry(cWidth, cThick, cDepth);
            const counterMesh = new THREE.Mesh(counterGeom, stoneMat);
            counterMesh.position.set(opMid, breastHeight + cThick / 2, 0);
            counterMesh.castShadow = true;
            counterMesh.receiveShadow = true;
            wallGroup.add(counterMesh);

            // Alisar superior do vão
            const trimMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.4 });
            const topTrimGeom = new THREE.BoxGeometry(op.width + 0.08, 0.04, thickness + 0.02);
            const topTrim = new THREE.Mesh(topTrimGeom, trimMat);
            const passTop = breastHeight + op.height;
            topTrim.position.set(opMid, passTop, 0);
            wallGroup.add(topTrim);

            // Verga de alvenaria acima do passa-pratos
            const lintelH = renderedWallHeight - passTop;
            if (lintelH > 0.02) {
              const lintelGeom = new THREE.BoxGeometry(op.width, lintelH, thickness);
              const lintelMesh = new THREE.Mesh(lintelGeom, wallMaterial);
              lintelMesh.position.set(opMid, passTop + lintelH / 2, 0);
              lintelMesh.castShadow = true;
              lintelMesh.receiveShadow = true;
              wallGroup.add(lintelMesh);
            }
          } else if (op.type === 'door_glass_sliding') {
            // ================= 3D: PORTA DE VIDRO DE CORRER =================
            const doorHeight = Math.min(op.height, renderedWallHeight);
            const frameColorHex = op.frameColor ? parseInt(op.frameColor.replace('#', '0x'), 16) : 0x1E293B;
            const glassColorHex = op.glassColor ? parseInt(op.glassColor.replace('#', '0x'), 16) : 0xBAE6FD;

            const trackMat = new THREE.MeshStandardMaterial({ color: frameColorHex, roughness: 0.3, metalness: 0.8 });

            // Trilho superior de alumínio
            const topTrackGeom = new THREE.BoxGeometry(op.width, 0.05, thickness * 0.45);
            const topTrack = new THREE.Mesh(topTrackGeom, trackMat);
            topTrack.position.set(opMid, doorHeight - 0.025, 0);
            wallGroup.add(topTrack);

            // Trilho inferior
            const botTrackGeom = new THREE.BoxGeometry(op.width, 0.015, thickness * 0.45);
            const botTrack = new THREE.Mesh(botTrackGeom, trackMat);
            botTrack.position.set(opMid, 0.0075, 0);
            wallGroup.add(botTrack);

            // Duas folhas de vidro deslizantes transpassadas
            const panelW = op.width * 0.54;
            const panelH = doorHeight - 0.06;
            const glassMat = new THREE.MeshPhysicalMaterial({
              color: glassColorHex,
              transparent: true,
              opacity: op.glassOpacity ?? 0.38,
              roughness: 0.05,
              transmission: 0.88,
              thickness: 0.03,
            });

            const glassGeom = new THREE.BoxGeometry(panelW, panelH, 0.012);
            const glass1 = new THREE.Mesh(glassGeom, glassMat);
            glass1.position.set(opMid - op.width * 0.23, doorHeight / 2, 0.02);
            wallGroup.add(glass1);

            const glass2 = new THREE.Mesh(glassGeom, glassMat);
            glass2.position.set(opMid + op.width * 0.23, doorHeight / 2, -0.02);
            wallGroup.add(glass2);

            // Puxadores verticais em alumínio
            const handleGeom = new THREE.BoxGeometry(0.025, 0.40, 0.03);
            const h1 = new THREE.Mesh(handleGeom, trackMat);
            h1.position.set(opMid - 0.02, 1.05, 0.04);
            wallGroup.add(h1);

            const h2 = new THREE.Mesh(handleGeom, trackMat);
            h2.position.set(opMid + 0.02, 1.05, -0.04);
            wallGroup.add(h2);

            // Verga de alvenaria acima da porta de vidro
            const doorLintelH = renderedWallHeight - doorHeight;
            if (doorLintelH > 0.02) {
              const dLintelGeom = new THREE.BoxGeometry(op.width, doorLintelH, thickness);
              const dLintelMesh = new THREE.Mesh(dLintelGeom, wallMaterial);
              dLintelMesh.position.set(opMid, doorHeight + doorLintelH / 2, 0);
              dLintelMesh.castShadow = true;
              dLintelMesh.receiveShadow = true;
              wallGroup.add(dLintelMesh);
            }
          } else if (op.type === 'opening_passage') {
            // ================= 3D: VÃO LIVRE / PASSAGEM SEM PORTA =================
            const doorHeight = Math.min(op.height, renderedWallHeight);
            const casingMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 });

            // Guarnições/alisares laterais e superiores
            const topCasingGeom = new THREE.BoxGeometry(op.width + 0.12, 0.06, thickness + 0.02);
            const topCasing = new THREE.Mesh(topCasingGeom, casingMat);
            topCasing.position.set(opMid, doorHeight + 0.03, 0);
            wallGroup.add(topCasing);

            const sideCasingGeom = new THREE.BoxGeometry(0.05, doorHeight, thickness + 0.02);
            const sideLeft = new THREE.Mesh(sideCasingGeom, casingMat);
            sideLeft.position.set(opMid - op.width / 2 + 0.025, doorHeight / 2, 0);
            wallGroup.add(sideLeft);

            const sideRight = new THREE.Mesh(sideCasingGeom, casingMat);
            sideRight.position.set(opMid + op.width / 2 - 0.025, doorHeight / 2, 0);
            wallGroup.add(sideRight);

            // Verga de alvenaria acima da passagem
            const doorLintelH = renderedWallHeight - doorHeight;
            if (doorLintelH > 0.02) {
              const dLintelGeom = new THREE.BoxGeometry(op.width, doorLintelH, thickness);
              const dLintelMesh = new THREE.Mesh(dLintelGeom, wallMaterial);
              dLintelMesh.position.set(opMid, doorHeight + doorLintelH / 2, 0);
              dLintelMesh.castShadow = true;
              dLintelMesh.receiveShadow = true;
              wallGroup.add(dLintelMesh);
            }
          } else if (op.type.startsWith('window')) {
            const breastHeight = op.elevation || 1.0;
            if (breastHeight > 0.05) {
              const breastGeom = new THREE.BoxGeometry(op.width, breastHeight, thickness);
              const breastMesh = new THREE.Mesh(breastGeom, wallMaterial);
              breastMesh.position.set(opMid, breastHeight / 2, 0);
              breastMesh.castShadow = true;
              wallGroup.add(breastMesh);

              const windowBbGeom = new THREE.BoxGeometry(op.width, baseboardHeight, baseboardThick);
              const windowBbMesh = new THREE.Mesh(windowBbGeom, baseboardMat);
              windowBbMesh.position.set(opMid, baseboardHeight / 2, 0);
              wallGroup.add(windowBbMesh);

              const sillGeom = new THREE.BoxGeometry(op.width + 0.08, 0.04, thickness + 0.08);
              const sillMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.2 });
              const sill = new THREE.Mesh(sillGeom, sillMat);
              sill.position.set(opMid, breastHeight + 0.02, 0);
              sill.castShadow = true;
              wallGroup.add(sill);
            }

            const glassGeom = new THREE.BoxGeometry(op.width * 0.96, op.height * 0.94, 0.015);
            const glassMat = new THREE.MeshPhysicalMaterial({
              color: 0xBAE6FD,
              transparent: true,
              opacity: 0.35,
              roughness: 0.05,
              transmission: 0.85,
              thickness: 0.04,
            });
            const glassMesh = new THREE.Mesh(glassGeom, glassMat);
            glassMesh.position.set(opMid, breastHeight + op.height / 2, 0);
            wallGroup.add(glassMesh);

            const frameMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.3, metalness: 0.8 });
            const frameGeom = new THREE.BoxGeometry(op.width, op.height, thickness * 0.5);
            const frameMesh = new THREE.Mesh(frameGeom, frameMat);
            frameMesh.position.set(opMid, breastHeight + op.height / 2, 0);
            frameMesh.scale.set(0.99, 0.99, 0.4);
            wallGroup.add(frameMesh);

            const splitGeom = new THREE.BoxGeometry(0.04, op.height * 0.95, thickness * 0.55);
            const splitMesh = new THREE.Mesh(splitGeom, frameMat);
            splitMesh.position.set(opMid, breastHeight + op.height / 2, 0);
            wallGroup.add(splitMesh);

            const windowTop = breastHeight + op.height;
            const lintelH = renderedWallHeight - windowTop;
            if (lintelH > 0.02) {
              const lintelGeom = new THREE.BoxGeometry(op.width, lintelH, thickness);
              const lintelMesh = new THREE.Mesh(lintelGeom, wallMaterial);
              lintelMesh.position.set(opMid, windowTop + lintelH / 2, 0);
              lintelMesh.castShadow = true;
              lintelMesh.receiveShadow = true;
              wallGroup.add(lintelMesh);
            }
          } else {
            const trimMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 });
            const trimTopGeom = new THREE.BoxGeometry(op.width + 0.14, 0.07, thickness + 0.02);
            const trimTop = new THREE.Mesh(trimTopGeom, trimMat);
            trimTop.position.set(opMid, Math.min(op.height, renderedWallHeight) + 0.035, 0);
            wallGroup.add(trimTop);

            const doorHeight = Math.min(op.height, renderedWallHeight);
            const doorGeom = new THREE.BoxGeometry(op.width * 0.94, doorHeight * 0.98, 0.038);
            const doorMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.6 });
            const doorMesh = new THREE.Mesh(doorGeom, doorMat);
            doorMesh.position.set(opMid, doorHeight / 2, 0.02);
            doorMesh.castShadow = true;
            wallGroup.add(doorMesh);

            const doorLintelH = renderedWallHeight - doorHeight;
            if (doorLintelH > 0.02) {
              const dLintelGeom = new THREE.BoxGeometry(op.width, doorLintelH, thickness);
              const dLintelMesh = new THREE.Mesh(dLintelGeom, wallMaterial);
              dLintelMesh.position.set(opMid, doorHeight + doorLintelH / 2, 0);
              dLintelMesh.castShadow = true;
              dLintelMesh.receiveShadow = true;
              wallGroup.add(dLintelMesh);
            }

            const handleMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9, roughness: 0.2 });
            const leverGeom = new THREE.BoxGeometry(0.12, 0.02, 0.05);
            const lever = new THREE.Mesh(leverGeom, handleMat);
            lever.position.set(opMid + (op.width * 0.38), 1.05, 0.055);
            wallGroup.add(lever);
          }

          currentPos = opEnd;
        });

        const remainingLength = length - currentPos;
        if (remainingLength > 0.02) {
          const lastGeom = new THREE.BoxGeometry(remainingLength, renderedWallHeight, thickness);
          const lastMesh = new THREE.Mesh(lastGeom, wallMaterial);
          const lastMid = currentPos + remainingLength / 2 - length / 2;
          lastMesh.position.set(lastMid, renderedWallHeight / 2, 0);
          lastMesh.castShadow = true;
          lastMesh.receiveShadow = true;
          wallGroup.add(lastMesh);

          const lastBbGeom = new THREE.BoxGeometry(remainingLength, baseboardHeight, baseboardThick);
          const lastBbMesh = new THREE.Mesh(lastBbGeom, baseboardMat);
          lastBbMesh.position.set(lastMid, baseboardHeight / 2, 0);
          lastBbMesh.castShadow = true;
          wallGroup.add(lastBbMesh);
        }

        // Pingadeira / Chapim de pedra para Mureta / Meia-parede
        if (isMureta) {
          const capThick = wall.capThickness || 0.035;
          const capOverhang = 0.04;
          const capGeom = new THREE.BoxGeometry(length + 0.02, capThick, thickness + capOverhang);
          const capColorHex = wall.capColor || '#1E293B';
          const capMat = new THREE.MeshStandardMaterial({
            color: isSelected ? 0x38BDF8 : new THREE.Color(capColorHex),
            roughness: 0.25,
            metalness: 0.1,
          });
          const capMesh = new THREE.Mesh(capGeom, capMat);
          capMesh.position.set(0, renderedWallHeight + capThick / 2, 0);
          capMesh.castShadow = true;
          capMesh.receiveShadow = true;
          wallGroup.add(capMesh);
        }

        const midX = (wall.start.x + wall.end.x) / 2;
        const midZ = (wall.start.y + wall.end.y) / 2;
        wallGroup.position.set(midX, baseElev, midZ);
        wallGroup.rotation.y = -angle;

        finalizeWallGroup(wallGroup, wallMaterial);
        scene.add(wallGroup);
        interactiveObjects.push(wallGroup);
      }
    });

    // ================= MÓVEIS / ESCADAS DESTE ANDAR =================
    floorItems.forEach(item => {
      const furnitureGroup = buildProceduralFurnitureMesh(item, selectedId === item.id, baseElev);
      if (!item.modelUrl && selectedId !== item.id) {
        try {
          enhanceFurnitureRealism(furnitureGroup, item);
        } catch (e) {}
      }
      furnitureGroup.userData = { isProjectElement: true, type: 'furniture', id: item.id, floorIndex };
      scene.add(furnitureGroup);
      interactiveObjects.push(furnitureGroup);
    });
  });

  return { interactiveObjects };
}

/** Paredes: UV em metros (textura no tamanho real) e sombras em todos os segmentos. */
function finalizeWallGroup(wallGroup: THREE.Group, wallMaterial: THREE.Material) {
  wallGroup.children.forEach(child => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (mesh.material === wallMaterial && mesh.rotation.x === 0 && mesh.rotation.y === 0 && mesh.rotation.z === 0) {
      applyWorldScaleUVs(mesh.geometry, mesh.position);
    }
  });
}

/**
 * Acabamento realista para os móveis procedurais:
 * - quinas levemente arredondadas (caixas perfeitas denunciam "maquete de computador");
 * - trama de tecido, veio de madeira e textura de couro conforme o material;
 * - todos os elementos projetam e recebem sombra.
 */
function enhanceFurnitureRealism(group: THREE.Group, item: PlacedFurnitureItem) {
  const tunedMaterials = new Set<THREE.Material>();
  const hsl = { h: 0, s: 0, l: 0 };

  group.traverse(child => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (!mat || Array.isArray(mat) || !(mat as any).isMeshStandardMaterial || (mat as any).isMeshPhysicalMaterial) return;
    const alreadyTuned = tunedMaterials.has(mat);
    if (!alreadyTuned && (mat.transparent || mat.wireframe || mat.map)) return;

    // Quinas arredondadas
    const geom = mesh.geometry as THREE.BoxGeometry;
    if ((geom as any).type === 'BoxGeometry' && geom.parameters) {
      const { width, height, depth } = geom.parameters;
      const minDim = Math.min(width, height, depth);
      if (minDim >= 0.02) {
        const radius = Math.min(0.025, minDim * 0.18);
        const rounded = new RoundedBoxGeometry(width, height, depth, 2, radius);
        geom.dispose();
        mesh.geometry = rounded;
      }
    }

    if (alreadyTuned) {
      applyWorldScaleUVs(mesh.geometry);
      return;
    }

    if (mat.metalness > 0.5 || mat.emissiveIntensity > 0 && mat.emissive && mat.emissive.getHex() !== 0) {
      tunedMaterials.add(mat);
      return;
    }

    mat.color.getHSL(hsl);
    let pattern: string | null = null;
    const isWoodTone = hsl.h >= 0.03 && hsl.h <= 0.13 && hsl.s >= 0.25 && hsl.l >= 0.12 && hsl.l <= 0.62;
    if (item.material === 'leather' && mat.roughness < 0.5) {
      pattern = 'leather';
    } else if (isWoodTone && mat.roughness >= 0.4 && mat.roughness < 0.8) {
      pattern = 'wood';
    } else if (mat.roughness >= 0.75) {
      pattern = 'fabric';
    }

    // Não-metais com "metalness" intermediário ficam acinzentados sob o mapa de ambiente
    if (mat.metalness < 0.3) mat.metalness = 0;

    if (pattern) {
      try {
        mat.map = getProceduralTexture(pattern, '#FFFFFF');
        mat.bumpMap = getProceduralBumpTexture(pattern, '#FFFFFF');
        mat.bumpScale = pattern === 'fabric' ? 0.8 : 0.4;
        mat.needsUpdate = true;
      } catch (e) {}
    }
    tunedMaterials.add(mat);
    applyWorldScaleUVs(mesh.geometry);
  });
}

/**
 * Construtor procedural de mobiliário de arquitetura contemporânea
 */
function buildProceduralFurnitureMesh(item: PlacedFurnitureItem, isSelected: boolean, baseY: number = 0): THREE.Group {
  const group = new THREE.Group();
  const { width, depth, height } = item.dimensions;
  const name = item.name.toLowerCase();
  const color = isSelected ? 0x38BDF8 : new THREE.Color(item.color || '#64748B');

  // Textura customizada caso seja um desenho/foto importado
  let customTexture: THREE.Texture | null = null;
  if (item.customImageUrl && typeof window !== 'undefined') {
    try {
      if (textureCache.has(item.customImageUrl)) {
        customTexture = textureCache.get(item.customImageUrl)!;
      } else {
        const loader = new THREE.TextureLoader();
        customTexture = loader.load(item.customImageUrl);
        customTexture.wrapS = THREE.ClampToEdgeWrapping;
        customTexture.wrapT = THREE.ClampToEdgeWrapping;
        customTexture.colorSpace = THREE.SRGBColorSpace;
        textureCache.set(item.customImageUrl, customTexture);
      }
    } catch (e) {}
  }

  // Normalização do nome para match sem acentos e case-insensitive
  const normName = (item.name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const drawingType = item.customDrawingType;

  // Reconhecimento universal de tipo (por tipo importado ou termos em português)
  const isArtwork = drawingType === 'artwork' || normName.includes('quadro') || normName.includes('arte') || normName.includes('pintura') || normName.includes('poster') || (normName.includes('espelho') && !normName.includes('espelheira') && !normName.includes('gabinete'));
  const isSofa = drawingType === 'sofa' || normName.includes('sofa') || normName.includes('estofado') || normName.includes('chaise') || normName.includes('diva');
  const isChair = drawingType === 'chair' || normName.includes('poltrona') || normName.includes('cadeira') || normName.includes('banqueta') || normName.includes('puff') || normName.includes('assento') || normName.includes('banco');
  const isTable = drawingType === 'table' || normName.includes('mesa') || normName.includes('aparador') || normName.includes('escrivaninha') || normName.includes('carrinho bar');
  const isBed = drawingType === 'bed' || normName.includes('cama') || normName.includes('colchao') || normName.includes('cabeceira') || normName.includes('beliche') || normName.includes('berco');
  const isCabinet = drawingType === 'cabinet' || normName.includes('armario') || normName.includes('closet') || normName.includes('guarda-roupa') || normName.includes('roupeiro') || normName.includes('gaveteiro') || normName.includes('comoda') || normName.includes('despensa') || normName.includes('cristaleira') || normName.includes('buffet');
  const isTv = normName.includes('tv') || normName.includes('televisao') || normName.includes('monitor');
  const isRackPanel = normName.includes('painel') || normName.includes('rack') || normName.includes('home theater');
  const isToilet = normName.includes('sanitario') || normName.includes('bacia') || (normName.includes('vaso') && !normName.includes('planta') && !normName.includes('costela') && !normName.includes('ficus') && !normName.includes('palmeira') && !normName.includes('orquidea') && !normName.includes('espada'));
  const isBathroom = !isToilet && (normName.includes('banheiro') || normName.includes('box') || normName.includes('banheira') || normName.includes('ducha') || normName.includes('espelheira') || normName.includes('toalheiro') || normName.includes('shampoo') || normName.includes('gabinete duplo') || item.category === 'bathroom');
  const isFridge = normName.includes('geladeira') || normName.includes('refrigerador');
  const isWasher = normName.includes('lava e seca') || normName.includes('lavadora') || normName.includes('tanque') || normName.includes('lava-loucas') || normName.includes('adega') || normName.includes('coifa');
  const isKitchen = (normName.includes('ilha') || normName.includes('bancada') || normName.includes('balcao') || item.category === 'kitchen') && !isFridge && !isWasher && !isBathroom && !isToilet && !normName.includes('banqueta');
  const isBbq = normName.includes('churrasqueira') || normName.includes('espreguicadeira');
  const isRug = normName.includes('tapete') || item.catalogId?.includes('rug');
  const isPlant = (normName.includes('planta') || normName.includes('ficus') || normName.includes('costela') || normName.includes('jardim') || normName.includes('palmeira') || normName.includes('orquidea') || normName.includes('espada') || (normName.includes('vaso') && !isToilet)) && !isToilet;
  const isLighting = normName.includes('lustre') || normName.includes('pendente') || normName.includes('iluminacao') || normName.includes('abajur') || normName.includes('arandela');

  // Materiais refinados
  const fabricColor = isSelected ? 0x38BDF8 : new THREE.Color(item.color || '#CBD5E1');
  const mainMat = new THREE.MeshStandardMaterial({
    color: fabricColor,
    roughness: item.material === 'leather' ? 0.35 : item.material === 'wood' ? 0.55 : 0.85,
    metalness: item.material === 'metal' ? 0.85 : 0.05,
  });

  const facadeMat = customTexture ? new THREE.MeshStandardMaterial({
    map: customTexture,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.7,
    side: THREE.DoubleSide,
  }) : null;

  const blackSteelMat = new THREE.MeshStandardMaterial({
    color: 0x0F172A,
    roughness: 0.3,
    metalness: 0.85,
  });

  const goldBrassMat = new THREE.MeshStandardMaterial({
    color: 0xD97706,
    roughness: 0.35,
    metalness: 0.9,
  });

  const freijoWoodMat = new THREE.MeshStandardMaterial({
    color: 0x9A6B3C,
    roughness: 0.6,
  });

  const calacattaMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xFAF9F6,
    roughness: 0.18,
    metalness: 0.15,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xF1F5F9,
    metalness: 0.95,
    roughness: 0.1,
  });

  const stainlessSteelMat = new THREE.MeshStandardMaterial({
    color: 0xD1D5DB,
    metalness: 0.88,
    roughness: 0.25,
  });

  const ceramicWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    roughness: 0.15,
    metalness: 0.05,
  });

  // Posição base e rotação (considerando cota de elevação do pavimento)
  group.position.set(item.position.x, baseY + (item.position.z || 0), item.position.y);
  group.rotation.y = THREE.MathUtils.degToRad(-item.rotation || 0);

  // =================== MODELO 3D REAL (MESHY.AI / BLENDER .GLB / .GLTF / .OBJ) ===================
  if (item.modelUrl && typeof window !== 'undefined') {
    const modelUrl = item.modelUrl;
    const targetW = width;
    const targetH = height;
    const targetD = depth;

    if (gltfModelCache.has(modelUrl)) {
      const cached = gltfModelCache.get(modelUrl)!;
      const modelClone = cached.clone(true);
      fitModelToDimensions(modelClone, targetW, targetH, targetD);
      group.add(modelClone);
    } else {
      const placeholderGeom = new THREE.BoxGeometry(targetW, targetH, targetD);
      const placeholderMat = new THREE.MeshStandardMaterial({
        color: 0x38BDF8,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
      });
      const placeholder = new THREE.Mesh(placeholderGeom, placeholderMat);
      placeholder.position.y = targetH * 0.5;
      placeholder.name = 'loading_placeholder';
      group.add(placeholder);

      import('three/examples/jsm/loaders/GLTFLoader.js').then(({ GLTFLoader }) => {
        const loader = new GLTFLoader();
        loader.load(
          modelUrl,
          (gltf) => {
            const loadedModel = gltf.scene;
            loadedModel.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            gltfModelCache.set(modelUrl, loadedModel);

            const ph = group.getObjectByName('loading_placeholder');
            if (ph) group.remove(ph);

            const modelClone = loadedModel.clone(true);
            fitModelToDimensions(modelClone, targetW, targetH, targetD);
            group.add(modelClone);
          },
          undefined,
          (err) => {
            console.warn('GLTFLoader não pôde carregar modelo 3D:', err);
          }
        );
      }).catch((e) => {
        console.error('Erro ao importar GLTFLoader:', e);
      });
    }

    if (isSelected) {
      group.add(new THREE.BoxHelper(group, 0x38BDF8));
    }
    return group;
  }

  // =================== PILARES E COLUNAS ESTRUTURAIS (VÃOS ABERTOS / MURETAS / SOBRADOS) ===================
  const isColumn = item.category === 'structural' || item.catalogId?.startsWith('col_') || normName.includes('pilar') || normName.includes('coluna');
  if (isColumn) {
    const colHeight = Math.max(0.50, height || 2.80);
    const isRound = item.catalogId === 'col_round_30' || normName.includes('redond') || normName.includes('cilind');
    const isClassic = item.catalogId === 'col_classic_35' || normName.includes('classica') || normName.includes('capitel');

    const colMat = item.material === 'marble' 
      ? calacattaMarbleMat 
      : item.material === 'wood' 
      ? freijoWoodMat 
      : new THREE.MeshStandardMaterial({
          color: isSelected ? 0x38BDF8 : new THREE.Color(item.color || '#94A3B8'),
          roughness: 0.85,
          metalness: 0.05,
        });

    if (isClassic) {
      // Base clássica moldada (sapata)
      const baseGeom1 = new THREE.BoxGeometry(width + 0.08, 0.08, depth + 0.08);
      const baseMesh1 = new THREE.Mesh(baseGeom1, colMat);
      baseMesh1.position.y = 0.04;
      baseMesh1.castShadow = true;
      group.add(baseMesh1);

      const baseGeom2 = new THREE.CylinderGeometry(width * 0.52, width * 0.55, 0.08, 32);
      const baseMesh2 = new THREE.Mesh(baseGeom2, colMat);
      baseMesh2.position.y = 0.12;
      baseMesh2.castShadow = true;
      group.add(baseMesh2);

      // Fuste / Shaft cilíndrico
      const shaftH = colHeight - 0.32;
      const shaftGeom = new THREE.CylinderGeometry(width * 0.44, width * 0.48, shaftH, 32);
      const shaftMesh = new THREE.Mesh(shaftGeom, colMat);
      shaftMesh.position.y = 0.16 + shaftH / 2;
      shaftMesh.castShadow = true;
      shaftMesh.receiveShadow = true;
      group.add(shaftMesh);

      // Capitel clássico no topo (equino + ábaco)
      const capGeom1 = new THREE.CylinderGeometry(width * 0.54, width * 0.46, 0.08, 32);
      const capMesh1 = new THREE.Mesh(capGeom1, colMat);
      capMesh1.position.y = colHeight - 0.12;
      capMesh1.castShadow = true;
      group.add(capMesh1);

      const capGeom2 = new THREE.BoxGeometry(width + 0.08, 0.08, depth + 0.08);
      const capMesh2 = new THREE.Mesh(capGeom2, colMat);
      capMesh2.position.y = colHeight - 0.04;
      capMesh2.castShadow = true;
      group.add(capMesh2);

    } else if (isRound) {
      // Coluna Cilíndrica moderna
      const radius = width / 2;
      const shaftH = colHeight - 0.12;
      const cylGeom = new THREE.CylinderGeometry(radius, radius, shaftH, 32);
      const cylMesh = new THREE.Mesh(cylGeom, colMat);
      cylMesh.position.y = 0.06 + shaftH / 2;
      cylMesh.castShadow = true;
      cylMesh.receiveShadow = true;
      group.add(cylMesh);

      // Anel base
      const baseGeom = new THREE.CylinderGeometry(radius + 0.02, radius + 0.03, 0.06, 32);
      const baseMesh = new THREE.Mesh(baseGeom, colMat);
      baseMesh.position.y = 0.03;
      baseMesh.castShadow = true;
      group.add(baseMesh);

      // Anel topo
      const topGeom = new THREE.CylinderGeometry(radius + 0.03, radius + 0.02, 0.06, 32);
      const topMesh = new THREE.Mesh(topGeom, colMat);
      topMesh.position.y = colHeight - 0.03;
      topMesh.castShadow = true;
      group.add(topMesh);

    } else {
      // Pilar Quadrado / Retangular estrutural
      const shaftH = colHeight - 0.16;
      const boxGeom = new THREE.BoxGeometry(width, shaftH, depth);
      const boxMesh = new THREE.Mesh(boxGeom, colMat);
      boxMesh.position.y = 0.08 + shaftH / 2;
      boxMesh.castShadow = true;
      boxMesh.receiveShadow = true;
      group.add(boxMesh);

      // Rodapé / base estrutural
      const baseGeom = new THREE.BoxGeometry(width + 0.03, 0.08, depth + 0.03);
      const baseMesh = new THREE.Mesh(baseGeom, colMat);
      baseMesh.position.y = 0.04;
      baseMesh.castShadow = true;
      group.add(baseMesh);

      // Apoio de viga superior / capitel estrutural
      const topGeom = new THREE.BoxGeometry(width + 0.04, 0.08, depth + 0.04);
      const topMesh = new THREE.Mesh(topGeom, colMat);
      topMesh.position.y = colHeight - 0.04;
      topMesh.castShadow = true;
      group.add(topMesh);
    }

    if (isSelected) {
      group.add(new THREE.BoxHelper(group, 0x38BDF8));
    }
    return group;
  }

  // =================== ESCADAS ARQUITETÔNICAS (SOBRADOS / PAVIMENTOS) ===================
  const isStair = normName.includes('escada') || item.category === 'stairs' || normName.includes('degrau') || item.catalogId?.startsWith('stair_');
  if (isStair) {
    const isSpiral = normName.includes('caracol') || normName.includes('helicoidal') || item.catalogId === 'stair_spiral';
    const isLShape = normName.includes(' em l') || item.catalogId === 'stair_l_shape';
    const isUShape = normName.includes(' em u') || item.catalogId === 'stair_u_shape';

    const stairHeight = Math.max(1.80, height || 2.80);
    const numSteps = Math.max(12, Math.round(stairHeight / 0.175)); // Regra de Blondel (~17.5cm por degrau)
    const stepRiser = stairHeight / numSteps;

    const treadMat = item.material === 'wood' 
      ? freijoWoodMat 
      : item.material === 'marble' 
      ? calacattaMarbleMat 
      : item.material === 'metal' 
      ? blackSteelMat 
      : mainMat;

    const handrailMat = item.material === 'metal' || isSpiral ? blackSteelMat : goldBrassMat;

    if (isSpiral) {
      // --- ESCADA CARACOL HELICOIDAL ---
      const radius = Math.min(width, depth) / 2;
      const poleRadius = 0.08;
      // Coluna central cilíndrica de aço
      const poleGeom = new THREE.CylinderGeometry(poleRadius, poleRadius, stairHeight, 24);
      const pole = new THREE.Mesh(poleGeom, blackSteelMat);
      pole.position.y = stairHeight / 2;
      pole.castShadow = true;
      group.add(pole);

      const angleStep = (Math.PI * 1.85) / numSteps;
      for (let s = 0; s < numSteps; s++) {
        const currentAngle = s * angleStep;
        const currentY = s * stepRiser;
        // Degrau radial trapezoidal
        const stepGeom = new THREE.BoxGeometry(radius * 0.95, 0.045, 0.28);
        const stepMesh = new THREE.Mesh(stepGeom, treadMat);
        stepMesh.position.set(Math.cos(currentAngle) * (radius * 0.48), currentY + 0.0225, Math.sin(currentAngle) * (radius * 0.48));
        stepMesh.rotation.y = -currentAngle;
        stepMesh.castShadow = true;
        group.add(stepMesh);

        // Haste vertical do guarda-corpo
        const balusterGeom = new THREE.CylinderGeometry(0.012, 0.012, 0.90, 8);
        const baluster = new THREE.Mesh(balusterGeom, handrailMat);
        const outerX = Math.cos(currentAngle) * (radius * 0.90);
        const outerZ = Math.sin(currentAngle) * (radius * 0.90);
        baluster.position.set(outerX, currentY + 0.45, outerZ);
        baluster.castShadow = true;
        group.add(baluster);
      }
    } else if (isLShape || isUShape) {
      // --- ESCADA EM L / EM U COM PATAMAR ---
      const halfSteps = Math.floor(numSteps / 2);
      const flightWidth = width * 0.48;
      const landingDepth = Math.min(1.10, depth * 0.40);
      const stepTread = (depth - landingDepth) / halfSteps;

      // Lance 1 (inferior)
      for (let s = 0; s < halfSteps; s++) {
        const stepY = s * stepRiser;
        const stepZ = -depth / 2 + s * stepTread + stepTread / 2;
        const stepGeom = new THREE.BoxGeometry(flightWidth, 0.045, stepTread * 1.05);
        const stepMesh = new THREE.Mesh(stepGeom, treadMat);
        stepMesh.position.set(-width / 4, stepY + 0.022, stepZ);
        stepMesh.castShadow = true;
        group.add(stepMesh);
      }

      // Patamar intermediário de descanso
      const landingY = halfSteps * stepRiser;
      const landingGeom = new THREE.BoxGeometry(width * 0.96, 0.08, landingDepth);
      const landing = new THREE.Mesh(landingGeom, treadMat);
      landing.position.set(0, landingY + 0.04, depth / 2 - landingDepth / 2);
      landing.castShadow = true;
      group.add(landing);

      // Lance 2 (superior)
      for (let s = halfSteps; s < numSteps; s++) {
        const localS = s - halfSteps;
        const stepY = s * stepRiser;
        const stepZ = depth / 2 - landingDepth - (localS * stepTread + stepTread / 2);
        const stepGeom = new THREE.BoxGeometry(flightWidth, 0.045, stepTread * 1.05);
        const stepMesh = new THREE.Mesh(stepGeom, treadMat);
        stepMesh.position.set(width / 4, stepY + 0.022, stepZ);
        stepMesh.castShadow = true;
        group.add(stepMesh);
      }
    } else {
      // --- ESCADA RETA CONTEMPORÂNEA COM VIGA, DEGRAUS E VIDRO ---
      const stepTread = depth / numSteps;
      const stairWidth = width;

      // Longarinas laterais estruturais metálicas
      const stringerGeom = new THREE.BoxGeometry(0.04, 0.18, depth * 1.04);
      const stringer1 = new THREE.Mesh(stringerGeom, blackSteelMat);
      const stringer2 = new THREE.Mesh(stringerGeom, blackSteelMat);
      const stairAngle = Math.atan2(stairHeight, depth);
      stringer1.position.set(-stairWidth / 2 + 0.02, stairHeight / 2, 0);
      stringer1.rotation.x = stairAngle;
      stringer2.position.set(stairWidth / 2 - 0.02, stairHeight / 2, 0);
      stringer2.rotation.x = stairAngle;
      group.add(stringer1);
      group.add(stringer2);

      // Degraus
      for (let s = 0; s < numSteps; s++) {
        const stepY = s * stepRiser;
        const stepZ = -depth / 2 + s * stepTread + stepTread / 2;

        const stepGeom = new THREE.BoxGeometry(stairWidth * 0.96, 0.045, stepTread * 1.05);
        const stepMesh = new THREE.Mesh(stepGeom, treadMat);
        stepMesh.position.set(0, stepY + 0.022, stepZ);
        stepMesh.castShadow = true;
        stepMesh.receiveShadow = true;
        group.add(stepMesh);

        // Guarda-corpo e corrimão
        if (s % 2 === 0) {
          const postGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.92, 8);
          const post = new THREE.Mesh(postGeom, handrailMat);
          post.position.set(stairWidth / 2 - 0.02, stepY + 0.46, stepZ);
          group.add(post);
        }
      }

      // Corrimão contínuo inclinado
      const railLength = Math.hypot(depth, stairHeight);
      const railGeom = new THREE.CylinderGeometry(0.025, 0.025, railLength, 12);
      const rail = new THREE.Mesh(railGeom, handrailMat);
      rail.position.set(stairWidth / 2 - 0.02, stairHeight / 2 + 0.92, 0);
      rail.rotation.x = stairAngle + Math.PI / 2;
      group.add(rail);

      // Painel de vidro temperado translúcido
      const glassGuardGeom = new THREE.PlaneGeometry(railLength * 0.98, 0.85);
      const glassGuardMat = new THREE.MeshPhysicalMaterial({
        color: 0xBAE6FD,
        transparent: true,
        opacity: 0.35,
        roughness: 0.05,
        transmission: 0.85,
        side: THREE.DoubleSide,
      });
      const glassGuard = new THREE.Mesh(glassGuardGeom, glassGuardMat);
      glassGuard.position.set(stairWidth / 2 - 0.02, stairHeight / 2 + 0.45, 0);
      glassGuard.rotation.x = stairAngle;
      glassGuard.rotation.y = Math.PI / 2;
      group.add(glassGuard);
    }

    if (isSelected) {
      group.add(new THREE.BoxHelper(group, 0x38BDF8));
    }
    return group;
  }

  // =================== DESENHO IMPORTADO: QUADRO / ARTE ===================
  if (isArtwork) {
    const frameDepth = 0.04;
    const frameBorder = 0.04;

    // Moldura chanfrada de luxo
    const frameGeom = new THREE.BoxGeometry(width, height, frameDepth);
    const frame = new THREE.Mesh(frameGeom, blackSteelMat);
    frame.position.y = height * 0.5;
    frame.castShadow = true;
    group.add(frame);

    // Arte impressa em alta resolução
    const artGeom = new THREE.PlaneGeometry(width - frameBorder * 2, height - frameBorder * 2);
    const artMat = customTexture 
      ? new THREE.MeshBasicMaterial({ map: customTexture }) 
      : new THREE.MeshStandardMaterial({ color: 0xF8FAFC });
    const artMesh = new THREE.Mesh(artGeom, artMat);
    artMesh.position.set(0, height * 0.5, frameDepth / 2 + 0.002);
    group.add(artMesh);

    // Vidro protetor translúcido
    const glassGeom = new THREE.PlaneGeometry(width - frameBorder * 2, height - frameBorder * 2);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.2,
      roughness: 0.05,
      transmission: 0.88,
    });
    const glass = new THREE.Mesh(glassGeom, glassMat);
    glass.position.set(0, height * 0.5, frameDepth / 2 + 0.004);
    group.add(glass);

    if (isSelected) {
      group.add(new THREE.BoxHelper(group, 0x38BDF8));
    }
    return group;
  }

  // =================== ARMÁRIO / MARCENARIA SOB MEDIDA ===================
  if (isCabinet) {
    const plinthH = 0.08;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, plinthH, depth * 0.90), blackSteelMat);
    plinth.position.y = plinthH / 2;
    group.add(plinth);

    const bodyH = Math.max(0.2, height - plinthH);
    const bodyGeom = new THREE.BoxGeometry(width, bodyH, depth);
    const body = new THREE.Mesh(bodyGeom, freijoWoodMat);
    body.position.y = plinthH + bodyH * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    if (facadeMat) {
      const facadeGeom = new THREE.PlaneGeometry(width * 0.98, bodyH * 0.98);
      const facade = new THREE.Mesh(facadeGeom, facadeMat);
      facade.position.set(0, plinthH + bodyH * 0.5, depth / 2 + 0.003);
      group.add(facade);
    } else {
      const doorCount = Math.max(2, Math.round(width / 0.5));
      const doorW = width / doorCount;
      for (let d = 1; d < doorCount; d++) {
        const gap = new THREE.Mesh(new THREE.BoxGeometry(0.004, bodyH * 0.98, 0.005), blackSteelMat);
        gap.position.set(-width / 2 + doorW * d, plinthH + bodyH * 0.5, depth / 2 + 0.002);
        group.add(gap);
      }
      const handleGeom = new THREE.BoxGeometry(0.015, bodyH * 0.35, 0.01);
      const handle = new THREE.Mesh(handleGeom, blackSteelMat);
      handle.position.set(doorW * 0.1, plinthH + bodyH * 0.5, depth / 2 + 0.008);
      group.add(handle);
    }

    if (isSelected) {
      group.add(new THREE.BoxHelper(group, 0x38BDF8));
    }
    return group;
  }

  // =================== SOFÁ MODULAR CONFORT / LIVING / DESENHO IMPORTADO ===================
  if (isSofa) {
    const legH = 0.14;
    const baseH = 0.08;
    const seatH = height * 0.32;
    const backH = height * 0.60;
    const armW = Math.min(0.20, Math.max(0.08, width * 0.11));
    const armH = height * 0.58;
    const seatingW = Math.max(0.4, width - armW * 2);

    // 4 Pés afilados de aço carbono preto com ponteiras de latão (Estilo Blender)
    const legGeom = new THREE.CylinderGeometry(0.015, 0.01, legH, 14);
    const brassCapGeom = new THREE.CylinderGeometry(0.017, 0.012, 0.025, 14);
    const lx = width * 0.44;
    const lz = depth * 0.42;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeom, blackSteelMat);
      leg.position.set(x, legH / 2, z);
      leg.castShadow = true;
      group.add(leg);

      const cap = new THREE.Mesh(brassCapGeom, goldBrassMat);
      cap.position.set(x, 0.0125, z);
      group.add(cap);
    });

    if (width > 2.2) {
      const centerLeg = new THREE.Mesh(legGeom, blackSteelMat);
      centerLeg.position.set(0, legH / 2, 0);
      centerLeg.castShadow = true;
      group.add(centerLeg);
    }

    // Base inferior estrutural
    const baseGeom = new THREE.BoxGeometry(width * 0.98, baseH, depth * 0.94);
    const base = new THREE.Mesh(baseGeom, blackSteelMat);
    base.position.y = legH + baseH / 2;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Braços laterais confortáveis
    const armGeom = new THREE.BoxGeometry(armW, armH, depth * 0.95);
    const armL = new THREE.Mesh(armGeom, mainMat);
    armL.position.set(-width / 2 + armW / 2, legH + baseH + armH / 2 - 0.04, 0);
    armL.castShadow = true;
    armL.receiveShadow = true;
    group.add(armL);

    const armR = new THREE.Mesh(armGeom, mainMat);
    armR.position.set(width / 2 - armW / 2, legH + baseH + armH / 2 - 0.04, 0);
    armR.castShadow = true;
    armR.receiveShadow = true;
    group.add(armR);

    // Encosto estofado estrutural
    const backThick = depth * 0.22;
    const backGeom = new THREE.BoxGeometry(seatingW, backH, backThick);
    const back = new THREE.Mesh(backGeom, mainMat);
    back.position.set(0, legH + baseH + backH / 2, -depth / 2 + backThick / 2);
    back.rotation.x = -0.04;
    back.castShadow = true;
    back.receiveShadow = true;
    group.add(back);

    // Almofadas de assento macias volumosas (2 ou 3 módulos)
    const cushionCount = seatingW > 1.8 ? 3 : 2;
    const cWidth = seatingW / cushionCount;
    for (let i = 0; i < cushionCount; i++) {
      const cGeom = new THREE.BoxGeometry(cWidth * 0.96, seatH, depth * 0.70);
      const cushion = new THREE.Mesh(cGeom, mainMat);
      const cx = -seatingW / 2 + cWidth * (i + 0.5);
      cushion.position.set(cx, legH + baseH + seatH / 2, depth * 0.08);
      cushion.castShadow = true;
      cushion.receiveShadow = true;
      group.add(cushion);
    }

    // Almofadas de encosto macias
    const backCushionH = height * 0.46;
    for (let i = 0; i < cushionCount; i++) {
      const bcGeom = new THREE.BoxGeometry(cWidth * 0.96, backCushionH, 0.16);
      const bc = new THREE.Mesh(bcGeom, mainMat);
      const cx = -seatingW / 2 + cWidth * (i + 0.5);
      bc.position.set(cx, legH + baseH + seatH + backCushionH / 2 - 0.06, -depth * 0.22);
      bc.rotation.x = -0.08;
      bc.castShadow = true;
      group.add(bc);
    }

    // Almofadas decorativas soltas de contraste
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xC2410C, roughness: 0.8 }); // Terracota
    const pillowGeom = new THREE.BoxGeometry(0.38, 0.35, 0.12);
    const pL = new THREE.Mesh(pillowGeom, pillowMat);
    pL.position.set(-seatingW * 0.40, legH + baseH + seatH + 0.14, -depth * 0.18);
    pL.rotation.set(-0.2, 0.25, 0);
    pL.castShadow = true;
    group.add(pL);

    const pR = new THREE.Mesh(pillowGeom, new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.8 })); // Verde escuro
    pR.position.set(seatingW * 0.40, legH + baseH + seatH + 0.14, -depth * 0.18);
    pR.rotation.set(-0.2, -0.25, 0);
    pR.castShadow = true;
    group.add(pR);

    // Se houver desenho importado, projeta a textura com proporção frontal real
    if (facadeMat) {
      const facadeGeom = new THREE.PlaneGeometry(seatingW * 0.98, height * 0.72);
      const facade = new THREE.Mesh(facadeGeom, facadeMat);
      facade.position.set(0, legH + baseH + (height * 0.72) / 2, -depth * 0.12);
      facade.castShadow = true;
      group.add(facade);

      const seatFrontGeom = new THREE.PlaneGeometry(seatingW * 0.98, seatH * 0.88);
      const seatFront = new THREE.Mesh(seatFrontGeom, facadeMat);
      seatFront.position.set(0, legH + baseH + seatH / 2, depth * 0.43);
      group.add(seatFront);
    }

  // =================== POLTRONA / CADEIRA DE DESIGN ===================
  } else if (isChair) {
    const legH = height * 0.28;
    const seatH = height * 0.22;
    const backH = height * 0.58;

    // 4 Pés afilados
    const legGeom = new THREE.CylinderGeometry(0.015, 0.01, legH, 12);
    const lx = width * 0.40;
    const lz = depth * 0.40;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeom, blackSteelMat);
      leg.position.set(x, legH / 2, z);
      leg.castShadow = true;
      group.add(leg);
    });

    // Base do assento estofada
    const seatGeom = new THREE.BoxGeometry(width * 0.92, seatH, depth * 0.88);
    const seat = new THREE.Mesh(seatGeom, mainMat);
    seat.position.set(0, legH + seatH / 2, depth * 0.04);
    seat.castShadow = true;
    group.add(seat);

    // Encosto estofado
    const backGeom = new THREE.BoxGeometry(width * 0.88, backH, depth * 0.18);
    const back = new THREE.Mesh(backGeom, mainMat);
    back.position.set(0, legH + seatH + backH / 2 - 0.04, -depth * 0.36);
    back.rotation.x = -0.08;
    back.castShadow = true;
    group.add(back);

    // Braços laterais curvos
    const armGeom = new THREE.BoxGeometry(width * 0.09, height * 0.45, depth * 0.85);
    const armL = new THREE.Mesh(armGeom, mainMat);
    armL.position.set(-width * 0.42, legH + seatH / 2 + (height * 0.45) / 2, 0);
    armL.castShadow = true;
    group.add(armL);

    const armR = armL.clone();
    armR.position.x = width * 0.42;
    group.add(armR);

    if (facadeMat) {
      const facadeGeom = new THREE.PlaneGeometry(width * 0.85, height * 0.78);
      const facade = new THREE.Mesh(facadeGeom, facadeMat);
      facade.position.set(0, legH + (height * 0.78) / 2 + 0.05, -depth * 0.15);
      facade.castShadow = true;
      group.add(facade);
    }

  // =================== HOME THEATER / PAINEL RIPADO & RACK ===================
  } else if (isRackPanel) {
    // 1. Painel ripado de madeira no fundo
    const panelThick = 0.04;
    const panelGeom = new THREE.BoxGeometry(width, height * 0.9, panelThick);
    const panel = new THREE.Mesh(panelGeom, freijoWoodMat);
    panel.position.set(0, height * 0.55, -depth * 0.45);
    panel.castShadow = true;
    group.add(panel);

    // Fita de LED indireta superior/inferior
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xFDE68A });
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.02, 0.015), ledMat);
    ledStrip.position.set(0, height * 0.98, -depth * 0.44);
    group.add(ledStrip);

    // 2. Rack suspenso com nichos e gavetas
    const rackH = height * 0.32;
    const rackGeom = new THREE.BoxGeometry(width * 0.96, rackH, depth * 0.8);
    const rack = new THREE.Mesh(rackGeom, new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.4 }));
    rack.position.set(0, rackH / 2 + 0.1, -depth * 0.05);
    rack.castShadow = true;
    group.add(rack);

    // Detalhe de nicho aberto em freijó no centro
    const niche = new THREE.Mesh(new THREE.BoxGeometry(width * 0.4, rackH * 0.6, depth * 0.82), freijoWoodMat);
    niche.position.set(0, rackH / 2 + 0.1, -depth * 0.05);
    group.add(niche);

    if (facadeMat) {
      const facadeGeom = new THREE.PlaneGeometry(width * 0.96, height * 0.85);
      const facade = new THREE.Mesh(facadeGeom, facadeMat);
      facade.position.set(0, height * 0.55, -depth * 0.45 + 0.025);
      group.add(facade);
    }

  // =================== SMART TV 4K / OLED ===================
  } else if (isTv) {
    // Tela ultrafina de bordas infinitas
    const screenGeom = new THREE.BoxGeometry(width, height, depth * 0.3);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x0A0F1D,
      roughness: 0.1,
      metalness: 0.92,
    });
    const screen = new THREE.Mesh(screenGeom, screenMat);
    screen.position.y = height * 0.5;
    screen.castShadow = true;
    group.add(screen);

    // Borda metálica premium
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(width * 1.01, height * 1.01, depth * 0.25), blackSteelMat);
    bezel.position.y = height * 0.5;
    group.add(bezel);

  // =================== CAMA QUEEN / KING / BELICHE / BERÇO ===================
  } else if (isBed) {
    const isBunk = normName.includes('beliche');
    const isCrib = normName.includes('berco');
    const isKingWithTables = (normName.includes('king') || width >= 2.40) && !isBunk && !isCrib;

    if (isBunk) {
      // Beliche Juvenil em Madeira Maciça com Escada e Guarda-corpo
      const postRadius = 0.03;
      const postH = height;
      const lx = width * 0.46;
      const lz = depth * 0.46;

      // 4 Colunas verticais nos cantos
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, postH, 0.06), freijoWoodMat);
        post.position.set(x, postH / 2, z);
        post.castShadow = true;
        group.add(post);
      });

      // Cama inferior
      const bed1Y = 0.35;
      const frame1 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.10, depth * 0.92), freijoWoodMat);
      frame1.position.set(0, bed1Y, 0);
      group.add(frame1);

      const matt1 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.90, 0.16, depth * 0.88), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 }));
      matt1.position.set(0, bed1Y + 0.12, 0);
      matt1.castShadow = true;
      group.add(matt1);

      // Cama superior
      const bed2Y = height * 0.65;
      const frame2 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.10, depth * 0.92), freijoWoodMat);
      frame2.position.set(0, bed2Y, 0);
      group.add(frame2);

      const matt2 = new THREE.Mesh(new THREE.BoxGeometry(width * 0.90, 0.16, depth * 0.88), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 }));
      matt2.position.set(0, bed2Y + 0.12, 0);
      matt2.castShadow = true;
      group.add(matt2);

      // Grade de proteção superior
      const rail = new THREE.Mesh(new THREE.BoxGeometry(width * 0.70, 0.22, 0.03), freijoWoodMat);
      rail.position.set(-width * 0.10, bed2Y + 0.24, depth * 0.45);
      group.add(rail);

      // Escada frontal de acesso
      const ladderX = width * 0.36;
      for (let r = 0; r < 4; r++) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.04), freijoWoodMat);
        rung.position.set(ladderX, bed1Y + (r + 1) * 0.22, depth * 0.48);
        group.add(rung);
      }

    } else if (isCrib) {
      // Berço Americano Retrô com Grades Palito
      const cribH = height;
      const legH = 0.20;

      // 4 Pés cônicos de madeira
      const lx = width * 0.44;
      const lz = depth * 0.44;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, legH, 12), freijoWoodMat);
        leg.position.set(x, legH / 2, z);
        group.add(leg);
      });

      // Estrutura do berço
      const bodyH = cribH - legH;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, depth), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 }));
      frame.position.y = legH + 0.03;
      group.add(frame);

      // Cabeceira e peseira fechadas
      const headL = new THREE.Mesh(new THREE.BoxGeometry(0.04, bodyH, depth), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 }));
      headL.position.set(-width / 2 + 0.02, legH + bodyH / 2, 0);
      headL.castShadow = true;
      group.add(headL);

      const headR = new THREE.Mesh(new THREE.BoxGeometry(0.04, bodyH, depth), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 }));
      headR.position.set(width / 2 - 0.02, legH + bodyH / 2, 0);
      headR.castShadow = true;
      group.add(headR);

      // Grades laterais palito
      for (let s = -width * 0.40; s <= width * 0.40; s += 0.08) {
        const slatF = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, bodyH * 0.85, 8), freijoWoodMat);
        slatF.position.set(s, legH + bodyH * 0.48, depth / 2 - 0.02);
        group.add(slatF);

        const slatB = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, bodyH * 0.85, 8), freijoWoodMat);
        slatB.position.set(s, legH + bodyH * 0.48, -depth / 2 + 0.02);
        group.add(slatB);
      }

      // Colchão de bebê com lençol macio
      const babyMatt = new THREE.Mesh(new THREE.BoxGeometry(width * 0.90, 0.12, depth * 0.88), new THREE.MeshStandardMaterial({ color: 0xFEF08A, roughness: 0.8 }));
      babyMatt.position.set(0, legH + 0.12, 0);
      group.add(babyMatt);

    } else {
      // Cama King/Queen de Luxo com Cabeceira Estofada e Mesinhas Integradas
      const bedWidth = isKingWithTables ? width * 0.68 : width;
      const headH = height * 1.35;
      const headGeom = new THREE.BoxGeometry(width * 1.05, headH, depth * 0.08);
      const head = new THREE.Mesh(headGeom, mainMat);
      head.position.set(0, headH / 2, -depth * 0.46);
      head.castShadow = true;
      group.add(head);

      if (facadeMat) {
        const headFacadeGeom = new THREE.PlaneGeometry(width * 1.02, headH * 0.95);
        const headFacade = new THREE.Mesh(headFacadeGeom, facadeMat);
        headFacade.position.set(0, headH / 2, -depth * 0.46 + 0.045);
        group.add(headFacade);
      } else {
        // Frisos verticais estofados na cabeceira
        for (let f = -width * 0.48; f <= width * 0.48; f += 0.24) {
          const groove = new THREE.Mesh(new THREE.BoxGeometry(0.015, headH * 0.96, depth * 0.085), blackSteelMat);
          groove.position.set(f, headH / 2, -depth * 0.46);
          group.add(groove);
        }
      }

      // Mesinhas de cabeceira suspensas integradas (King Size)
      if (isKingWithTables) {
        const tableW = (width - bedWidth) * 0.46;
        const tableH = 0.16;
        const tableD = depth * 0.40;
        const tableMat = freijoWoodMat;

        [-1, 1].forEach(side => {
          const tx = side * (bedWidth / 2 + tableW / 2 + 0.04);
          const table = new THREE.Mesh(new THREE.BoxGeometry(tableW, tableH, tableD), tableMat);
          table.position.set(tx, height * 0.38, -depth * 0.22);
          table.castShadow = true;
          group.add(table);

          // Abajur de cabeceira
          const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.02, 12), goldBrassMat);
          lampBase.position.set(tx, height * 0.38 + tableH / 2 + 0.01, -depth * 0.22);
          group.add(lampBase);

          const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xFEF3C7, roughness: 0.6 }));
          shade.position.set(tx, height * 0.38 + tableH / 2 + 0.12, -depth * 0.22);
          group.add(shade);
        });
      }

      // Base da cama estofada
      const baseH = height * 0.32;
      const bedBase = new THREE.Mesh(new THREE.BoxGeometry(bedWidth, baseH, depth * 0.92), blackSteelMat);
      bedBase.position.set(0, baseH / 2, -depth * 0.02);
      bedBase.castShadow = true;
      group.add(bedBase);

      // Colchão com pillow top
      const mattressH = height * 0.28;
      const mattressMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 });
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedWidth * 0.96, mattressH, depth * 0.88), mattressMat);
      mattress.position.set(0, baseH + mattressH / 2, -depth * 0.02);
      mattress.castShadow = true;
      group.add(mattress);

      // Edredom dobrado
      const duvetMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.85 });
      const duvet = new THREE.Mesh(new THREE.BoxGeometry(bedWidth * 0.97, 0.06, depth * 0.62), duvetMat);
      duvet.position.set(0, baseH + mattressH + 0.03, depth * 0.12);
      duvet.castShadow = true;
      group.add(duvet);

      // Manta peseira
      const throwMat = new THREE.MeshStandardMaterial({ color: 0x9A6B3C, roughness: 0.9 });
      const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(bedWidth * 0.98, 0.07, depth * 0.24), throwMat);
      throwBlanket.position.set(0, baseH + mattressH + 0.04, depth * 0.31);
      group.add(throwBlanket);

      // Travesseiros
      for (let side = -1; side <= 1; side += 2) {
        const pBack = new THREE.Mesh(new THREE.BoxGeometry(bedWidth * 0.38, 0.12, 0.26), mattressMat);
        pBack.position.set(side * bedWidth * 0.24, baseH + mattressH + 0.08, -depth * 0.32);
        pBack.rotation.x = 0.3;
        group.add(pBack);

        const pFront = new THREE.Mesh(new THREE.BoxGeometry(bedWidth * 0.34, 0.10, 0.22), throwMat);
        pFront.position.set(side * bedWidth * 0.24, baseH + mattressH + 0.09, -depth * 0.24);
        pFront.rotation.x = 0.2;
        group.add(pFront);
      }
    }

  // =================== MESA DE JANTAR / REDONDA / CENTRO / CARRINHO BAR ===================
  } else if (isTable) {
    const isCoffeeTable = height < 0.6;
    const isRound = normName.includes('redond') || item.catalogId === 'dining_table_round_4';
    const isBarCart = normName.includes('carrinho bar') || item.catalogId === 'bar_cart_gold';

    if (isBarCart) {
      // Carrinho Bar com Rodízios e Estrutura Dourada
      const cartMat = goldBrassMat;
      const shelfMat = new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.45, roughness: 0.1, transmission: 0.85 });

      // Estrutura tubular dourada
      const postGeom = new THREE.CylinderGeometry(0.012, 0.012, height, 12);
      const lx = width * 0.45;
      const lz = depth * 0.42;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        const post = new THREE.Mesh(postGeom, cartMat);
        post.position.set(x, height / 2, z);
        group.add(post);

        // Rodinhas
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.015, 12), cartMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.025, z);
        group.add(wheel);
      });

      // Prateleira inferior e superior em vidro
      [height * 0.25, height - 0.02].forEach(y => {
        const glassShelf = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.01, depth * 0.90), shelfMat);
        glassShelf.position.y = y;
        group.add(glassShelf);

        // Grade de proteção perimetral
        const rim = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.04, depth * 0.92), cartMat);
        rim.position.y = y + 0.02;
        group.add(rim);
      });

      // Alça para empurrar
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, depth * 0.7, 12), cartMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.set(width / 2 + 0.04, height - 0.02, 0);
      group.add(handle);

    } else if (isRound) {
      // Mesa Redonda Saarinen com Tampo Calacatta e Base Tulipa
      const radius = width / 2;
      const topThick = 0.04;
      const topMat = normName.includes('marmore') || item.material === 'marble' ? calacattaMarbleMat : freijoWoodMat;

      // Tampo circular bisotado
      const top = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, topThick, 36), topMat);
      top.position.y = height - topThick / 2;
      top.castShadow = true;
      group.add(top);

      // Base tulipa central escultural
      const baseRadius = radius * 0.48;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, baseRadius, 0.08, 32), blackSteelMat);
      base.position.y = 0.04;
      base.castShadow = true;
      group.add(base);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, height - topThick - 0.08, 24), blackSteelMat);
      stem.position.y = 0.08 + (height - topThick - 0.08) / 2;
      stem.castShadow = true;
      group.add(stem);

    } else {
      // Mesa Retangular de Jantar ou Centro
      const topThick = isCoffeeTable ? 0.04 : 0.06;
      const topMat = normName.includes('marmore') ? calacattaMarbleMat : freijoWoodMat;
      const top = new THREE.Mesh(new THREE.BoxGeometry(width, topThick, depth), topMat);
      top.position.y = height - topThick / 2;
      top.castShadow = true;
      group.add(top);

      if (facadeMat) {
        const topFacadeGeom = new THREE.PlaneGeometry(width * 0.98, depth * 0.98);
        const topFacade = new THREE.Mesh(topFacadeGeom, facadeMat);
        topFacade.rotation.x = -Math.PI / 2;
        topFacade.position.set(0, height + 0.002, 0);
        group.add(topFacade);
      }

      // Pés ou base escultural
      if (width >= 2.0) {
        // Base escultural dupla em trapézio / V para mesa de 8 lugares
        [-width * 0.28, width * 0.28].forEach(bx => {
          const legBlock = new THREE.Mesh(new THREE.BoxGeometry(0.12, height - topThick, depth * 0.65), blackSteelMat);
          legBlock.position.set(bx, (height - topThick) / 2, 0);
          legBlock.castShadow = true;
          group.add(legBlock);
        });
      } else {
        const legRadius = isCoffeeTable ? 0.015 : 0.03;
        const legGeom = new THREE.CylinderGeometry(legRadius * 0.7, legRadius, height - topThick, 12);
        const lx = width * 0.42;
        const lz = depth * 0.42;

        [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
          const leg = new THREE.Mesh(legGeom, blackSteelMat);
          leg.position.set(x, (height - topThick) / 2, z);
          leg.castShadow = true;
          group.add(leg);
        });
      }

      if (isCoffeeTable) {
        const centerVase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 }));
        centerVase.position.set(0, height + 0.09, 0);
        centerVase.castShadow = true;
        group.add(centerVase);
      }
    }

  // =================== COZINHA PLANEJADA / ILHA GOURMET / BALCÃO ===================
  } else if (isKitchen) {
    const cabinetH = height - 0.04;
    const body = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, cabinetH, depth * 0.92), new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.4 }));
    body.position.set(0, cabinetH / 2 + 0.02, 0);
    body.castShadow = true;
    group.add(body);

    const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, depth), calacattaMarbleMat);
    top.position.y = height - 0.02;
    top.castShadow = true;
    group.add(top);

    // Cooktop de indução
    const cooktop = new THREE.Mesh(new THREE.BoxGeometry(Math.min(width * 0.38, 0.70), 0.01, depth * 0.55), new THREE.MeshStandardMaterial({ color: 0x0A0A0A, roughness: 0.1, metalness: 0.9 }));
    cooktop.position.set(-width * 0.22, height + 0.005, 0);
    group.add(cooktop);

    // Cuba de inox
    const sink = new THREE.Mesh(new THREE.BoxGeometry(Math.min(width * 0.32, 0.60), 0.01, depth * 0.45), stainlessSteelMat);
    sink.position.set(width * 0.22, height + 0.005, 0);
    group.add(sink);

    // Torneira gourmet monocomando
    const faucetMat = blackSteelMat;
    const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 12), faucetMat);
    faucetStem.position.set(width * 0.22, height + 0.14, -depth * 0.2);
    group.add(faucetStem);

    const faucetArc = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 16, Math.PI), faucetMat);
    faucetArc.position.set(width * 0.22, height + 0.28, -depth * 0.12);
    faucetArc.rotation.z = Math.PI / 2;
    group.add(faucetArc);

  // =================== VASO SANITÁRIO COM CAIXA ACOPLADA & DUCHA ===================
  } else if (isToilet) {
    // 1. Base / Pedestal da bacia
    const baseH = height * 0.45;
    const baseGeom = new THREE.CylinderGeometry(width * 0.35, width * 0.30, baseH, 24);
    baseGeom.scale(1.0, 1.0, 1.25);
    const base = new THREE.Mesh(baseGeom, ceramicWhiteMat);
    base.position.set(0, baseH / 2, depth * 0.08);
    base.castShadow = true;
    group.add(base);

    // 2. Bacia sanitária oval
    const bowlH = height * 0.18;
    const bowlGeom = new THREE.CylinderGeometry(width * 0.42, width * 0.35, bowlH, 24);
    bowlGeom.scale(1.0, 1.0, 1.28);
    const bowl = new THREE.Mesh(bowlGeom, ceramicWhiteMat);
    bowl.position.set(0, baseH + bowlH / 2, depth * 0.08);
    bowl.castShadow = true;
    group.add(bowl);

    // 3. Assento e tampa fechada
    const seatGeom = new THREE.CylinderGeometry(width * 0.43, width * 0.43, 0.03, 24);
    seatGeom.scale(1.0, 1.0, 1.28);
    const seat = new THREE.Mesh(seatGeom, ceramicWhiteMat);
    seat.position.set(0, baseH + bowlH + 0.015, depth * 0.08);
    seat.castShadow = true;
    group.add(seat);

    // 4. Caixa acoplada traseira
    const tankW = width * 0.92;
    const tankH = height * 0.48;
    const tankD = depth * 0.32;
    const tankGeom = new THREE.BoxGeometry(tankW, tankH, tankD);
    const tank = new THREE.Mesh(tankGeom, ceramicWhiteMat);
    tank.position.set(0, baseH + tankH / 2 - 0.02, -depth / 2 + tankD / 2);
    tank.castShadow = true;
    group.add(tank);

    // Botão de duplo acionamento cromado
    const btnGeom = new THREE.CylinderGeometry(0.025, 0.025, 0.015, 16);
    const btn = new THREE.Mesh(btnGeom, chromeMat);
    btn.position.set(0, baseH + tankH - 0.01, -depth / 2 + tankD / 2);
    group.add(btn);

    // Ducha higiênica cromada lateral
    const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 8), chromeMat);
    hose.position.set(width * 0.46, baseH * 0.7, 0);
    group.add(hose);

  // =================== BANHEIRO: BOX BLINDEX / BANHEIRA / GABINETE CUBAS DUPLAS ===================
  } else if (isBathroom) {
    const isShowerBox = normName.includes('box');
    const isBathtub = normName.includes('banheira');

    if (isShowerBox) {
      // Box de Vidro Temperado até o teto com roldanas de inox
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xBAE6FD,
        transparent: true,
        opacity: 0.3,
        roughness: 0.05,
        transmission: 0.92,
        side: THREE.DoubleSide,
      });

      // Trilho superior de correr cromado
      const trackGeom = new THREE.BoxGeometry(width, 0.04, 0.04);
      const track = new THREE.Mesh(trackGeom, chromeMat);
      track.position.set(0, height - 0.02, depth / 2 - 0.02);
      group.add(track);

      // Folha fixa de vidro
      const fixedGlass = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.52, height - 0.05), glassMat);
      fixedGlass.position.set(-width * 0.24, (height - 0.05) / 2, depth / 2 - 0.03);
      group.add(fixedGlass);

      // Folha móvel de vidro
      const slidingGlass = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.52, height - 0.07), glassMat);
      slidingGlass.position.set(width * 0.23, (height - 0.07) / 2, depth / 2 - 0.01);
      group.add(slidingGlass);

      // Puxador tubular inox
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 12), chromeMat);
      handle.position.set(0.02, height * 0.45, depth / 2 + 0.01);
      group.add(handle);

      // Ducha de teto/parede com jato quadrado
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.35, 12), chromeMat);
      pipe.position.set(0, height * 0.88, -depth * 0.35);
      pipe.rotation.x = Math.PI / 2;
      group.add(pipe);

      const showerSquare = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.24), chromeMat);
      showerSquare.position.set(0, height * 0.86, -depth * 0.18);
      group.add(showerSquare);

      // Ralo linear em inox
      const drain = new THREE.Mesh(new THREE.BoxGeometry(width * 0.75, 0.008, 0.08), chromeMat);
      drain.position.set(0, 0.004, -depth * 0.4);
      group.add(drain);

    } else if (isBathtub) {
      // Banheira de Imersão Freestanding Contemporânea
      const tubGeom = new THREE.CylinderGeometry(width * 0.48, width * 0.40, height, 32);
      tubGeom.scale(1.0, 1.0, depth / width);
      const tub = new THREE.Mesh(tubGeom, ceramicWhiteMat);
      tub.position.y = height / 2;
      tub.castShadow = true;
      group.add(tub);

      // Borda rim
      const rimGeom = new THREE.TorusGeometry(width * 0.47, 0.035, 16, 32);
      rimGeom.scale(1.0, depth / width, 1.0);
      rimGeom.rotateX(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeom, ceramicWhiteMat);
      rim.position.y = height;
      group.add(rim);

      // Torneira de piso monocomando
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, height + 0.25, 16), chromeMat);
      stand.position.set(width * 0.48, (height + 0.25) / 2, 0);
      group.add(stand);

      const swan = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 16, Math.PI), chromeMat);
      swan.position.set(width * 0.40, height + 0.25, 0);
      swan.rotation.z = Math.PI / 2;
      group.add(swan);

    } else {
      // Gabinete de Banheiro / Bancada com Cubas esculpidas e Espelho LED
      const vanityH = height * 0.55;
      const body = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, vanityH, depth * 0.88), freijoWoodMat);
      body.position.set(0, vanityH / 2, 0);
      body.castShadow = true;
      group.add(body);

      // Tampo em mármore esculpido
      const topThick = 0.05;
      const top = new THREE.Mesh(new THREE.BoxGeometry(width, topThick, depth), calacattaMarbleMat);
      top.position.y = vanityH + topThick / 2;
      top.castShadow = true;
      group.add(top);

      // Cubas de apoio ou esculpidas (1 ou 2 dependendo da largura)
      const isDouble = width >= 1.30 || normName.includes('duplo');
      const basinCount = isDouble ? 2 : 1;
      const basinOffset = isDouble ? width * 0.25 : 0;

      for (let b = 0; b < basinCount; b++) {
        const bx = isDouble ? (b === 0 ? -basinOffset : basinOffset) : 0;
        const basin = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.34), ceramicWhiteMat);
        basin.position.set(bx, vanityH + topThick + 0.06, 0);
        basin.castShadow = true;
        group.add(basin);

        const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 12), blackSteelMat);
        faucet.position.set(bx, vanityH + topThick + 0.12, -0.16);
        group.add(faucet);
      }

      // Espelho com iluminação LED retroiluminada
      const mirrorH = height * 0.70;
      const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, metalness: 0.95, roughness: 0.05 });
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, mirrorH, 0.03), mirrorMat);
      mirror.position.set(0, vanityH + topThick + mirrorH / 2 + 0.15, -depth * 0.44);
      group.add(mirror);

      const ledGlow = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, mirrorH + 0.04, 0.01), new THREE.MeshBasicMaterial({ color: 0xFDE68A }));
      ledGlow.position.set(0, vanityH + topThick + mirrorH / 2 + 0.15, -depth * 0.45);
      group.add(ledGlow);
    }

  // =================== GELADEIRA FRENCH DOOR / DUPLEX ===================
  } else if (isFridge) {
    const fridgeMat = stainlessSteelMat;
    const bodyGeom = new THREE.BoxGeometry(width * 0.98, height, depth * 0.95);
    const body = new THREE.Mesh(bodyGeom, fridgeMat);
    body.position.y = height / 2;
    body.castShadow = true;
    group.add(body);

    const isFrenchDoor = width > 0.80 || normName.includes('french');

    if (isFrenchDoor) {
      // Duas portas superiores verticais
      const doorH = height * 0.65;
      const doorW = width * 0.47;
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.04), fridgeMat);
      doorL.position.set(-width * 0.24, height - doorH / 2, depth / 2 + 0.01);
      group.add(doorL);

      const doorR = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.04), fridgeMat);
      doorR.position.set(width * 0.24, height - doorH / 2, depth / 2 + 0.01);
      group.add(doorR);

      // Gaveta inferior freezer
      const drawerH = height * 0.32;
      const drawer = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, drawerH, 0.04), fridgeMat);
      drawer.position.set(0, drawerH / 2 + 0.02, depth / 2 + 0.01);
      group.add(drawer);

      // Painel touch digital / dispenser de água na porta esquerda
      const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.015), new THREE.MeshStandardMaterial({ color: 0x0A0F1D, roughness: 0.1, metalness: 0.9 }));
      dispenser.position.set(-width * 0.24, height - doorH / 2 + 0.05, depth / 2 + 0.035);
      group.add(dispenser);

      // Puxadores tubulares verticais
      const handleGeom = new THREE.CylinderGeometry(0.012, 0.012, doorH * 0.6, 12);
      const hL = new THREE.Mesh(handleGeom, blackSteelMat);
      hL.position.set(-0.04, height - doorH / 2, depth / 2 + 0.045);
      group.add(hL);

      const hR = new THREE.Mesh(handleGeom, blackSteelMat);
      hR.position.set(0.04, height - doorH / 2, depth / 2 + 0.045);
      group.add(hR);
    } else {
      const topDoorH = height * 0.35;
      const botDoorH = height * 0.62;
      const topDoor = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, topDoorH, 0.03), fridgeMat);
      topDoor.position.set(0, height - topDoorH / 2, depth / 2 + 0.01);
      group.add(topDoor);

      const botDoor = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, botDoorH, 0.03), fridgeMat);
      botDoor.position.set(0, botDoorH / 2 + 0.02, depth / 2 + 0.01);
      group.add(botDoor);
    }

  // =================== LAVA E SECA / LAVA-LOUÇAS / TANQUE / COIFA / ADEGA ===================
  } else if (isWasher) {
    const isCoifa = normName.includes('coifa');
    const isTanque = normName.includes('tanque');
    const isAdega = normName.includes('adega');

    if (isCoifa) {
      // Coifa Piramidal Inox
      const baseH = height * 0.35;
      const hoodBase = new THREE.Mesh(new THREE.BoxGeometry(width, baseH, depth), stainlessSteelMat);
      hoodBase.position.y = baseH / 2;
      hoodBase.castShadow = true;
      group.add(hoodBase);

      // Chaminé telescópica
      const chimneyW = Math.min(width * 0.45, 0.35);
      const chimneyD = Math.min(depth * 0.55, 0.32);
      const chimneyH = height - baseH;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(chimneyW, chimneyH, chimneyD), stainlessSteelMat);
      chimney.position.set(0, baseH + chimneyH / 2, -depth * 0.05);
      chimney.castShadow = true;
      group.add(chimney);

      const filter = new THREE.Mesh(new THREE.BoxGeometry(width * 0.85, 0.01, depth * 0.80), blackSteelMat);
      filter.position.y = 0.01;
      group.add(filter);

    } else if (isTanque) {
      // Tanque Inox com Gabinete
      const cabH = height - 0.28;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, cabH, depth * 0.92), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 }));
      cab.position.y = cabH / 2;
      cab.castShadow = true;
      group.add(cab);

      const basin = new THREE.Mesh(new THREE.BoxGeometry(width, 0.28, depth), stainlessSteelMat);
      basin.position.y = cabH + 0.14;
      basin.castShadow = true;
      group.add(basin);

      const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 12), chromeMat);
      faucet.position.set(0, height + 0.12, -depth * 0.35);
      group.add(faucet);

    } else if (isAdega) {
      // Adega Climatizada Embutida
      const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), blackSteelMat);
      body.position.y = height / 2;
      body.castShadow = true;
      group.add(body);

      const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, height * 0.94, 0.02), new THREE.MeshPhysicalMaterial({ color: 0x1E293B, transparent: true, opacity: 0.45, roughness: 0.1, transmission: 0.85 }));
      glassDoor.position.set(0, height / 2, depth / 2 + 0.01);
      group.add(glassDoor);

      for (let s = 1; s <= 5; s++) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(width * 0.85, 0.015, depth * 0.75), freijoWoodMat);
        shelf.position.set(0, (height / 6) * s, 0);
        group.add(shelf);
      }

    } else {
      // Lava e Seca Frontal ou Lava-Louças
      const applianceMat = normName.includes('titanium') || item.color === '#334155'
        ? new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
        : stainlessSteelMat;

      const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), applianceMat);
      body.position.y = height / 2;
      body.castShadow = true;
      group.add(body);

      const panelH = height * 0.18;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, panelH, 0.02), new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.2 }));
      panel.position.set(0, height - panelH / 2 - 0.02, depth / 2 + 0.01);
      group.add(panel);

      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.015, 16), chromeMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(0, height - panelH / 2 - 0.02, depth / 2 + 0.025);
      group.add(knob);

      const drumRadius = Math.min(width, height) * 0.32;
      const doorRim = new THREE.Mesh(new THREE.TorusGeometry(drumRadius, 0.035, 16, 32), chromeMat);
      doorRim.position.set(0, height * 0.42, depth / 2 + 0.01);
      group.add(doorRim);

      const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(drumRadius * 0.92, drumRadius * 0.92, 0.015, 24), new THREE.MeshPhysicalMaterial({ color: 0x0A0F1D, transparent: true, opacity: 0.6, roughness: 0.1 }));
      drumGlass.rotation.x = Math.PI / 2;
      drumGlass.position.set(0, height * 0.42, depth / 2 + 0.015);
      group.add(drumGlass);
    }

  // =================== CHURRASQUEIRA GOURMET & ÁREA EXTERNA ===================
  } else if (isBbq) {
    const isSunbed = normName.includes('espreguicadeira');

    if (isSunbed) {
      // Espreguiçadeira Reclinável para Deck
      const bedH = height * 0.35;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(width, bedH, depth), freijoWoodMat);
      frame.position.y = bedH / 2;
      frame.castShadow = true;
      group.add(frame);

      const reclineH = depth * 0.40;
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.05, reclineH), mainMat);
      backrest.position.set(0, bedH + 0.15, -depth * 0.28);
      backrest.rotation.x = 0.45;
      backrest.castShadow = true;
      group.add(backrest);

      const cushion = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.06, depth * 0.60), mainMat);
      cushion.position.set(0, bedH + 0.03, depth * 0.18);
      cushion.castShadow = true;
      group.add(cushion);

    } else {
      // Churrasqueira Gourmet em Alvenaria com Braseiro Inox e Coifa
      const brickMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.9 });
      const baseH = height * 0.38;

      const base = new THREE.Mesh(new THREE.BoxGeometry(width, baseH, depth), brickMat);
      base.position.y = baseH / 2;
      base.castShadow = true;
      group.add(base);

      const hearthH = height * 0.28;
      const hearthWalls = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, hearthH, depth * 0.98), brickMat);
      hearthWalls.position.y = baseH + hearthH / 2;
      hearthWalls.castShadow = true;
      group.add(hearthWalls);

      const firebox = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, hearthH * 0.85, depth * 0.75), new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.95 }));
      firebox.position.set(0, baseH + hearthH / 2, 0.04);
      group.add(firebox);

      for (let g = -width * 0.32; g <= width * 0.32; g += 0.06) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, depth * 0.65, 8), stainlessSteelMat);
        bar.rotation.x = Math.PI / 2;
        bar.position.set(g, baseH + 0.10, 0.04);
        group.add(bar);
      }

      const hoodH = height - (baseH + hearthH);
      const hoodGeom = new THREE.CylinderGeometry(width * 0.25, width * 0.48, hoodH, 4);
      hoodGeom.rotateY(Math.PI / 4);
      const hood = new THREE.Mesh(hoodGeom, blackSteelMat);
      hood.position.set(0, baseH + hearthH + hoodH / 2, 0);
      hood.castShadow = true;
      group.add(hood);
    }

  // =================== TAPETE CONTEMPORÂNEO ===================
  } else if (isRug) {
    const rugH = 0.012;
    const rugMat = new THREE.MeshStandardMaterial({
      color: isSelected ? 0x38BDF8 : new THREE.Color(item.color || '#CBD5E1'),
      roughness: 0.95,
      metalness: 0.0,
    });
    const rugMesh = new THREE.Mesh(new THREE.BoxGeometry(width, rugH, depth), rugMat);
    rugMesh.position.y = rugH / 2 + 0.003;
    rugMesh.receiveShadow = true;
    group.add(rugMesh);

    const borderMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.9 });
    const borderMesh = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.008, depth + 0.02), borderMat);
    borderMesh.position.y = 0.004;
    group.add(borderMesh);

  // =================== PLANTAS ORNAMENTAIS / JARDIM VERTICAL / ÁRVORES ===================
  } else if (isPlant) {
    const isVerticalGarden = normName.includes('vertical') || normName.includes('jardim');
    const isTallTree = normName.includes('ficus') || normName.includes('palmeira') || height > 1.2;
    const isOrchid = normName.includes('orquidea');
    const isSansevieria = normName.includes('espada') || normName.includes('tripe');

    if (isVerticalGarden) {
      // Painel de Jardim Vertical de Parede
      const panel = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.06), freijoWoodMat);
      panel.position.set(0, height / 2, 0);
      panel.castShadow = true;
      group.add(panel);

      const plantMat1 = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.7 });
      const plantMat2 = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
      const plantMat3 = new THREE.MeshStandardMaterial({ color: 0x4ADE80, roughness: 0.65 });

      const cols = Math.max(3, Math.round(width / 0.25));
      const rows = Math.max(4, Math.round(height / 0.25));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const mat = (r + c) % 3 === 0 ? plantMat1 : (r + c) % 3 === 1 ? plantMat2 : plantMat3;
          const tuftGeom = new THREE.DodecahedronGeometry(0.10, 1);
          tuftGeom.scale(1.2, 0.8, 0.9);
          const tuft = new THREE.Mesh(tuftGeom, mat);
          const x = -width / 2 + (width / (cols + 1)) * (c + 1) + (Math.sin(r + c) * 0.02);
          const y = (height / (rows + 1)) * (r + 1) + (Math.cos(r + c) * 0.02);
          tuft.position.set(x, y, 0.07);
          tuft.rotation.set(Math.random() * 0.4, Math.random() * 0.4, Math.random() * 0.4);
          tuft.castShadow = true;
          group.add(tuft);
        }
      }
    } else if (isTallTree) {
      // Ficus Lyrata / Palmeira Raphis em Vaso Alto
      const potH = height * 0.30;
      const potRadius = width * 0.38;
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(potRadius, potRadius * 0.75, potH, 24), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 }));
      pot.position.y = potH / 2;
      pot.castShadow = true;
      group.add(pot);

      const trunkH = height * 0.65;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, trunkH, 12), freijoWoodMat);
      trunk.position.y = potH + trunkH / 2 - 0.05;
      trunk.castShadow = true;
      group.add(trunk);

      const foliageMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6, side: THREE.DoubleSide });
      const leafCount = 14;
      for (let l = 0; l < leafCount; l++) {
        const leafGeom = new THREE.SphereGeometry(width * 0.28, 8, 8);
        leafGeom.scale(1.5, 0.12, 0.8);
        const leaf = new THREE.Mesh(leafGeom, foliageMat);
        const ang = (l / leafCount) * Math.PI * 2;
        const ly = potH + trunkH * 0.45 + (l * 0.04);
        const rDist = width * 0.30;
        leaf.position.set(Math.cos(ang) * rDist, ly, Math.sin(ang) * rDist);
        leaf.rotation.set(0.35 + Math.sin(l) * 0.15, ang, 0.2);
        leaf.castShadow = true;
        group.add(leaf);
      }
    } else if (isOrchid) {
      // Vaso de Orquídea com Flores Delicadas
      const potH = height * 0.32;
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.4, width * 0.3, potH, 16), ceramicWhiteMat);
      pot.position.y = potH / 2;
      group.add(pot);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.5 });
      for (let i = 0; i < 4; i++) {
        const lf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.08), leafMat);
        const ang = (i * Math.PI) / 2;
        lf.position.set(Math.cos(ang) * 0.06, potH + 0.02, Math.sin(ang) * 0.06);
        lf.rotation.y = ang;
        group.add(lf);
      }

      const stem = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.006, 8, 16, Math.PI * 0.65), leafMat);
      stem.position.set(0, potH + 0.18, 0);
      stem.rotation.z = -Math.PI / 4;
      group.add(stem);

      const flowerMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.3 });
      for (let f = 0; f < 5; f++) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), flowerMat);
        flower.scale.set(1.2, 0.6, 1.2);
        flower.position.set(0.04 * f, potH + 0.22 + f * 0.05, 0.02 * f);
        group.add(flower);
      }
    } else {
      // Vaso Cônico Contemporâneo (Costela de Adão / Espada de São Jorge)
      const potH = height * 0.42;
      const potGeom = new THREE.CylinderGeometry(width * 0.45, width * 0.32, potH, 20);
      const pot = new THREE.Mesh(potGeom, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }));
      pot.position.y = potH / 2;
      pot.castShadow = true;
      group.add(pot);

      if (isSansevieria) {
        for (let t = 0; t < 3; t++) {
          const ang = (t * Math.PI * 2) / 3;
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, potH * 0.8, 8), freijoWoodMat);
          leg.position.set(Math.cos(ang) * (width * 0.38), potH * 0.3, Math.sin(ang) * (width * 0.38));
          group.add(leg);
        }
      }

      const soil = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.42, width * 0.42, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.95 }));
      soil.position.y = potH;
      group.add(soil);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.65 });
      for (let i = 0; i < 9; i++) {
        const leafGeom = new THREE.SphereGeometry(width * 0.32, 8, 8);
        leafGeom.scale(1.4, 0.15, 0.85);
        const leaf = new THREE.Mesh(leafGeom, leafMat);
        const ang = (i / 9) * Math.PI * 2;
        const rDist = width * 0.28;
        leaf.position.set(Math.cos(ang) * rDist, potH + 0.15 + (i * 0.04), Math.sin(ang) * rDist);
        leaf.rotation.set(0.35, ang, 0.25);
        leaf.castShadow = true;
        group.add(leaf);
      }
    }

  // =================== LUSTRE / PENDENTE DE DESIGN ===================
  } else if (isLighting) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1.2, 8), blackSteelMat);
    cord.position.y = height + 0.6;
    group.add(cord);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(width * 0.45, 0.025, 12, 32), goldBrassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = height;
    ring.castShadow = true;
    group.add(ring);

    const lightGlow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: 0xFDE68A }));
    lightGlow.position.y = height;
    group.add(lightGlow);

  // =================== OBJETO ARQUITETÔNICO GERAL ===================
  } else {
    const bodyGeom = new THREE.BoxGeometry(width, height, depth);
    const body = new THREE.Mesh(bodyGeom, mainMat);
    body.position.y = height * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    if (facadeMat) {
      const facadeGeom = new THREE.PlaneGeometry(width * 0.98, height * 0.98);
      const facade = new THREE.Mesh(facadeGeom, facadeMat);
      facade.position.set(0, height * 0.5, depth / 2 + 0.003);
      group.add(facade);
    }
  }

  // Se selecionado, contorno brilhante
  if (isSelected) {
    const boxHelper = new THREE.BoxHelper(group, 0x38BDF8);
    group.add(boxHelper);
  }

  return group;
}
