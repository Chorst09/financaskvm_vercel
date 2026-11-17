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

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Cor base
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 512, 512);

  if (type === 'carrara' || type === 'marble') {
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

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  textureCache.set(cacheKey, texture);
  return texture;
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

      const floorGeometry = new THREE.ShapeGeometry(shape);
      floorGeometry.rotateX(-Math.PI / 2);

      const floorFinish = FLOOR_FINISHES_CATALOG.find(f => f.id === room.floorFinishId);
      const floorColor = floorFinish?.color || '#FAF9F6';
      const pattern = floorFinish?.texturePattern || 'carrara';

      let texture: THREE.CanvasTexture | null = null;
      if (typeof window !== 'undefined') {
        try {
          texture = getProceduralTexture(pattern, floorColor);
        } catch (e) {}
      }

      const isMarble = floorFinish?.category === 'porcelain' || floorFinish?.category === 'marble';
      const floorMaterial = new THREE.MeshStandardMaterial({
        color: texture ? 0xffffff : new THREE.Color(floorColor),
        map: texture || null,
        roughness: isMarble ? 0.15 : 0.52,
        metalness: isMarble ? 0.12 : 0.04,
      });

      const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
      floorMesh.position.y = baseElev + 0.003;
      floorMesh.receiveShadow = true;
      floorMesh.userData = { isProjectElement: true, type: 'room', id: room.id, floorIndex };

      scene.add(floorMesh);
      interactiveObjects.push(floorMesh);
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
      const renderedWallHeight = isMureta ? effectiveWallHeight : (isCutaway ? Math.min(effectiveWallHeight, 1.80) : effectiveWallHeight);

      const wallOpenings = floorOpenings.filter(op => op.wallId === wall.id);
      const wallFinish = WALL_FINISHES_CATALOG.find(w => w.id === wall.finishId);
      const wallColorHex = wall.color || wallFinish?.color || '#F8FAFC';
      const isSelected = selectedId === wall.id;

      let wallTexture: THREE.CanvasTexture | null = null;
      if (typeof window !== 'undefined' && wallFinish?.texturePattern && wallFinish.texturePattern !== 'smooth') {
        try {
          wallTexture = getProceduralTexture(wallFinish.texturePattern, wallColorHex);
        } catch (e) {}
      }

      const wallMaterial = new THREE.MeshStandardMaterial({
        color: isSelected ? 0x38BDF8 : (wallTexture ? 0xffffff : new THREE.Color(wallColorHex)),
        map: isSelected ? null : wallTexture,
        roughness: 0.85,
        metalness: 0.02,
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

        scene.add(wallGroup);
        interactiveObjects.push(wallGroup);
      }
    });

    // ================= MÓVEIS / ESCADAS DESTE ANDAR =================
    floorItems.forEach(item => {
      const furnitureGroup = buildProceduralFurnitureMesh(item, selectedId === item.id, baseElev);
      furnitureGroup.userData = { isProjectElement: true, type: 'furniture', id: item.id, floorIndex };
      scene.add(furnitureGroup);
      interactiveObjects.push(furnitureGroup);
    });
  });

  return { interactiveObjects };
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
  const isArtwork = drawingType === 'artwork' || normName.includes('quadro') || normName.includes('arte') || normName.includes('pintura') || normName.includes('poster');
  const isSofa = drawingType === 'sofa' || normName.includes('sofa') || normName.includes('estofado') || normName.includes('chaise') || normName.includes('diva');
  const isChair = drawingType === 'chair' || normName.includes('poltrona') || normName.includes('cadeira') || normName.includes('banqueta') || normName.includes('puff') || normName.includes('assento');
  const isTable = drawingType === 'table' || normName.includes('mesa') || normName.includes('aparador') || normName.includes('escrivaninha');
  const isBed = drawingType === 'bed' || normName.includes('cama') || normName.includes('colchao') || normName.includes('cabeceira');
  const isCabinet = drawingType === 'cabinet' || normName.includes('armario') || normName.includes('closet') || normName.includes('guarda-roupa') || normName.includes('roupeiro') || normName.includes('gaveteiro') || normName.includes('comoda');
  const isTv = normName.includes('tv') || normName.includes('televisao') || normName.includes('monitor');
  const isRackPanel = normName.includes('painel') || normName.includes('rack') || normName.includes('home theater');
  const isKitchen = normName.includes('ilha') || normName.includes('cozinha') || normName.includes('bancada') || normName.includes('pia');
  const isPlant = normName.includes('planta') || normName.includes('vaso') || normName.includes('ficus') || normName.includes('costela');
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

  // =================== CAMA QUEEN / KING DE HOTEL BOUTIQUE ===================
  } else if (isBed) {
    // 1. Cabeceira estofada com gomos verticais elegantes
    const headH = height * 1.35;
    const headGeom = new THREE.BoxGeometry(width * 1.12, headH, depth * 0.08);
    const head = new THREE.Mesh(headGeom, mainMat);
    head.position.set(0, headH / 2, -depth * 0.46);
    head.castShadow = true;
    group.add(head);

    if (facadeMat) {
      const headFacadeGeom = new THREE.PlaneGeometry(width * 1.08, headH * 0.95);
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

    // 2. Base da cama estofada
    const baseH = height * 0.32;
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(width, baseH, depth * 0.92), blackSteelMat);
    bedBase.position.set(0, baseH / 2, -depth * 0.02);
    bedBase.castShadow = true;
    group.add(bedBase);

    // 3. Colchão com pillow top
    const mattressH = height * 0.28;
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 });
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, mattressH, depth * 0.88), mattressMat);
    mattress.position.set(0, baseH + mattressH / 2, -depth * 0.02);
    mattress.castShadow = true;
    group.add(mattress);

    // 4. Edredom dobrado com drapeado decorativo
    const duvetMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.85 });
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(width * 0.97, 0.06, depth * 0.62), duvetMat);
    duvet.position.set(0, baseH + mattressH + 0.03, depth * 0.12);
    duvet.castShadow = true;
    group.add(duvet);

    // Manta peseira terrosa de contraste no pé da cama
    const throwMat = new THREE.MeshStandardMaterial({ color: 0x9A6B3C, roughness: 0.9 });
    const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.07, depth * 0.24), throwMat);
    throwBlanket.position.set(0, baseH + mattressH + 0.04, depth * 0.31);
    group.add(throwBlanket);

    // 5. Quatro travesseiros empilhados em 2 camadas
    for (let side = -1; side <= 1; side += 2) {
      // Travesseiro de trás
      const pBack = new THREE.Mesh(new THREE.BoxGeometry(width * 0.38, 0.12, 0.26), mattressMat);
      pBack.position.set(side * width * 0.24, baseH + mattressH + 0.08, -depth * 0.32);
      pBack.rotation.x = 0.3;
      group.add(pBack);

      // Travesseiro da frente
      const pFront = new THREE.Mesh(new THREE.BoxGeometry(width * 0.34, 0.10, 0.22), throwMat);
      pFront.position.set(side * width * 0.24, baseH + mattressH + 0.09, -depth * 0.24);
      pFront.rotation.x = 0.2;
      group.add(pFront);
    }

  // =================== MESA DE JANTAR OU CENTRO ===================
  } else if (isTable) {
    const isCoffeeTable = height < 0.6;
    const topThick = isCoffeeTable ? 0.04 : 0.06;

    // Tampo com borda nobre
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

    // Pés de design afilados metálicos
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

    // Arranjo decorativo no centro
    if (isCoffeeTable) {
      const centerVase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 }));
      centerVase.position.set(0, height + 0.09, 0);
      centerVase.castShadow = true;
      group.add(centerVase);
    }

  // =================== COZINHA PLANEJADA / ILHA GOURMET ===================
  } else if (isKitchen) {
    // 1. Corpo dos armários com rodapé rebaixado
    const cabinetH = height - 0.04;
    const body = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, cabinetH, depth * 0.92), new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.4 }));
    body.position.set(0, cabinetH / 2 + 0.02, 0);
    body.castShadow = true;
    group.add(body);

    // 2. Tampo de mármore Calacatta com borda espessa 4cm
    const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, depth), calacattaMarbleMat);
    top.position.y = height - 0.02;
    top.castShadow = true;
    group.add(top);

    // 3. Cooktop de indução preto embutido
    const cooktop = new THREE.Mesh(new THREE.BoxGeometry(width * 0.38, 0.01, depth * 0.55), new THREE.MeshStandardMaterial({ color: 0x0A0A0A, roughness: 0.1, metalness: 0.9 }));
    cooktop.position.set(-width * 0.22, height + 0.005, 0);
    group.add(cooktop);

    // 4. Cuba de inox esculpida
    const sink = new THREE.Mesh(new THREE.BoxGeometry(width * 0.32, 0.01, depth * 0.45), new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.85, roughness: 0.2 }));
    sink.position.set(width * 0.22, height + 0.005, 0);
    group.add(sink);

    // 5. Torneira gourmet monocomando curva de bica alta
    const faucetMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.9, roughness: 0.2 });
    const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 12), faucetMat);
    faucetStem.position.set(width * 0.22, height + 0.14, -depth * 0.2);
    group.add(faucetStem);

    const faucetArc = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 16, Math.PI), faucetMat);
    faucetArc.position.set(width * 0.22, height + 0.28, -depth * 0.12);
    faucetArc.rotation.z = Math.PI / 2;
    group.add(faucetArc);

  // =================== PLANTA ORNAMENTAL (Costela de Adão / Ficus) ===================
  } else if (isPlant) {
    // Vaso cônico contemporâneo
    const potH = height * 0.42;
    const potGeom = new THREE.CylinderGeometry(width * 0.45, width * 0.32, potH, 20);
    const pot = new THREE.Mesh(potGeom, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }));
    pot.position.y = potH / 2;
    pot.castShadow = true;
    group.add(pot);

    // Terra preta
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.42, width * 0.42, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.95 }));
    soil.position.y = potH;
    group.add(soil);

    // Folhagem exuberante com rotações orgânicas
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

  // =================== LUSTRE / PENDENTE DE DESIGN ===================
  } else if (isLighting) {
    // Fio de sustentação suspenso
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1.2, 8), blackSteelMat);
    cord.position.y = height + 0.6;
    group.add(cord);

    // Anel de LED dourado ou globo leitoso
    const ring = new THREE.Mesh(new THREE.TorusGeometry(width * 0.45, 0.025, 12, 32), goldBrassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = height;
    ring.castShadow = true;
    group.add(ring);

    // Luz difusa interna
    const lightGlow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: 0xFDE68A }));
    lightGlow.position.y = height;
    group.add(lightGlow);

  // =================== OBJETO ARQUITETÔNICO GERAL ===================
  } else {
    // Bloco volumétrico arquitetônico
    const bodyGeom = new THREE.BoxGeometry(width, height, depth);
    const body = new THREE.Mesh(bodyGeom, mainMat);
    body.position.y = height * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Se houver desenho importado, projeta na fachada frontal sem distorcer as laterais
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
