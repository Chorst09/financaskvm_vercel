import * as THREE from 'three';
import type { 
  Renovation3DProject, 
  Wall, 
  PlacedFurnitureItem, 
  Opening,
  RoomZone 
} from '@/lib/types-renovation-3d';
import { FLOOR_FINISHES_CATALOG, WALL_FINISHES_CATALOG } from '@/lib/materials-finishes-catalog';

// Helper de geração de texturas procedurais via Canvas
const textureCache = new Map<string, THREE.CanvasTexture>();

function getProceduralTexture(type: string, colorHex: string): THREE.CanvasTexture {
  const cacheKey = `${type}_${colorHex}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 512, 512);

  if (type === 'grid') {
    // Rejunte de porcelanato 90x90
    ctx.strokeStyle = '#D1D5DB';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 512, 512);
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 512);
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.stroke();
  } else if (type === 'plank') {
    // Réguas de piso vinílico amadeirado
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 3;
    for (let y = 0; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    for (let x = 0; x < 512; x += 170) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
  } else if (type === 'brick') {
    // Tijolinho aparente
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 3;
    for (let y = 0; y < 512; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      const offset = (y / 32) % 2 === 0 ? 0 : 40;
      for (let x = offset; x < 512; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
      }
    }
  } else if (type === 'slats') {
    // Painel ripado
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let x = 0; x < 512; x += 24) {
      ctx.fillRect(x, 0, 6, 512);
    }
  } else if (type === 'subway') {
    // Azulejo Metro White
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 3;
    for (let y = 0; y < 512; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      const offset = (y / 48) % 2 === 0 ? 0 : 50;
      for (let x = offset; x < 512; x += 100) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 48);
        ctx.stroke();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  textureCache.set(cacheKey, texture);
  return texture;
}

export function buildSceneFromProject(
  scene: THREE.Scene, 
  project: Renovation3DProject,
  selectedId: string | null
): { interactiveObjects: THREE.Object3D[] } {
  // Limpar objetos anteriores exceto luzes padrão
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

  // ================= 1. PISOS DOS CÔMODOS =================
  project.rooms.forEach(room => {
    if (!room.polygon || room.polygon.length < 3) return;

    const shape = new THREE.Shape();
    shape.moveTo(room.polygon[0].x, room.polygon[0].y);
    for (let i = 1; i < room.polygon.length; i++) {
      shape.lineTo(room.polygon[i].x, room.polygon[i].y);
    }
    shape.closePath();

    const floorGeometry = new THREE.ShapeGeometry(shape);
    // Rotacionar para o plano horizontal XZ
    floorGeometry.rotateX(-Math.PI / 2);

    const floorFinish = FLOOR_FINISHES_CATALOG.find(f => f.id === room.floorFinishId);
    const floorColor = floorFinish?.color || '#E2E8F0';
    const pattern = floorFinish?.texturePattern || 'grid';

    let texture: THREE.CanvasTexture | null = null;
    if (typeof window !== 'undefined') {
      try {
        texture = getProceduralTexture(pattern, floorColor);
      } catch (e) {
        // fallback
      }
    }

    const floorMaterial = new THREE.MeshStandardMaterial({
      color: texture ? 0xffffff : new THREE.Color(floorColor),
      map: texture || null,
      roughness: floorFinish?.category === 'porcelain' || floorFinish?.category === 'marble' ? 0.2 : 0.6,
      metalness: 0.1,
    });

    const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
    floorMesh.position.y = 0.002; // Levemente acima de y=0 para evitar z-fighting
    floorMesh.receiveShadow = true;
    floorMesh.userData = { isProjectElement: true, type: 'room', id: room.id };

    scene.add(floorMesh);
    interactiveObjects.push(floorMesh);
  });

  // ================= 2. PAREDES E VÃOS =================
  const wallHeight = project.settings?.wallDefaultHeight || 2.80;
  const isCutaway = project.settings?.ceilingCutout;
  const renderedWallHeight = isCutaway ? Math.min(wallHeight, 1.80) : wallHeight;

  project.walls.forEach(wall => {
    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length < 0.05) return;

    const angle = Math.atan2(dy, dx);
    const thickness = wall.thickness || 0.15;

    // Verificar se há aberturas (portas / janelas) nesta parede
    const wallOpenings = project.openings.filter(op => op.wallId === wall.id);

    const wallFinish = WALL_FINISHES_CATALOG.find(w => w.id === wall.finishId);
    const wallColorHex = wall.color || wallFinish?.color || '#F1F5F9';
    const isSelected = selectedId === wall.id;

    let wallTexture: THREE.CanvasTexture | null = null;
    if (typeof window !== 'undefined' && wallFinish?.texturePattern && wallFinish.texturePattern !== 'smooth') {
      try {
        wallTexture = getProceduralTexture(wallFinish.texturePattern, wallColorHex);
      } catch (e) {}
    }

    const wallMaterial = new THREE.MeshStandardMaterial({
      color: isSelected ? 0x60A5FA : (wallTexture ? 0xffffff : new THREE.Color(wallColorHex)),
      map: isSelected ? null : wallTexture,
      roughness: 0.85,
      metalness: 0.05,
    });

    if (wallOpenings.length === 0) {
      // Parede sólida simples
      const wallGeom = new THREE.BoxGeometry(length, renderedWallHeight, thickness);
      const wallMesh = new THREE.Mesh(wallGeom, wallMaterial);
      
      const midX = (wall.start.x + wall.end.x) / 2;
      const midZ = (wall.start.y + wall.end.y) / 2;
      
      wallMesh.position.set(midX, renderedWallHeight / 2, midZ);
      wallMesh.rotation.y = -angle;
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      wallMesh.userData = { isProjectElement: true, type: 'wall', id: wall.id };

      scene.add(wallMesh);
      interactiveObjects.push(wallMesh);
    } else {
      // Parede com vãos: construir segmentos contínuos com recortes
      const wallGroup = new THREE.Group();
      wallGroup.userData = { isProjectElement: true, type: 'wall', id: wall.id };

      // Ordenar aberturas por posição ao longo da parede
      const sortedOpenings = [...wallOpenings].sort((a, b) => a.position - b.position);

      let currentPos = 0;
      sortedOpenings.forEach(op => {
        const opStart = Math.max(0, op.position - op.width / 2);
        const opEnd = Math.min(length, op.position + op.width / 2);

        // Segmento de parede antes da abertura
        const segLength = opStart - currentPos;
        if (segLength > 0.02) {
          const segGeom = new THREE.BoxGeometry(segLength, renderedWallHeight, thickness);
          const segMesh = new THREE.Mesh(segGeom, wallMaterial);
          const segMid = currentPos + segLength / 2 - length / 2;
          segMesh.position.set(segMid, renderedWallHeight / 2, 0);
          segMesh.castShadow = true;
          segMesh.receiveShadow = true;
          segMesh.userData = { isProjectElement: true, type: 'wall', id: wall.id };
          wallGroup.add(segMesh);
        }

        // Abertura: se for janela, adiciona peitoril embaixo e verga em cima
        if (op.type.startsWith('window')) {
          const breastHeight = op.elevation || 1.0;
          if (breastHeight > 0.05) {
            const breastGeom = new THREE.BoxGeometry(op.width, breastHeight, thickness);
            const breastMesh = new THREE.Mesh(breastGeom, wallMaterial);
            const opMid = op.position - length / 2;
            breastMesh.position.set(opMid, breastHeight / 2, 0);
            breastMesh.castShadow = true;
            breastMesh.receiveShadow = true;
            wallGroup.add(breastMesh);
          }

          // Vidro translúcido da janela
          const glassGeom = new THREE.BoxGeometry(op.width * 0.95, op.height * 0.95, 0.02);
          const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0x93C5FD,
            transparent: true,
            opacity: 0.35,
            roughness: 0.1,
            transmission: 0.8,
            thickness: 0.05,
          });
          const glassMesh = new THREE.Mesh(glassGeom, glassMat);
          const opMid = op.position - length / 2;
          glassMesh.position.set(opMid, breastHeight + op.height / 2, 0);
          wallGroup.add(glassMesh);

          // Esquadria da janela
          const frameGeom = new THREE.BoxGeometry(op.width, op.height, thickness * 0.4);
          const frameMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.5 });
          const frameMesh = new THREE.Mesh(frameGeom, frameMat);
          frameMesh.position.set(opMid, breastHeight + op.height / 2, 0);
          frameMesh.scale.set(0.98, 0.98, 0.3);
          wallGroup.add(frameMesh);
        } else {
          // Porta: folha da porta semi-aberta e batente
          const opMid = op.position - length / 2;
          const doorGeom = new THREE.BoxGeometry(op.width * 0.96, Math.min(op.height, renderedWallHeight), 0.04);
          const doorMat = new THREE.MeshStandardMaterial({ color: 0x854D0E, roughness: 0.7 });
          const doorMesh = new THREE.Mesh(doorGeom, doorMat);
          doorMesh.position.set(opMid, Math.min(op.height, renderedWallHeight) / 2, 0);
          doorMesh.castShadow = true;
          wallGroup.add(doorMesh);
        }

        currentPos = opEnd;
      });

      // Segmento final após a última abertura
      const remainingLength = length - currentPos;
      if (remainingLength > 0.02) {
        const lastGeom = new THREE.BoxGeometry(remainingLength, renderedWallHeight, thickness);
        const lastMesh = new THREE.Mesh(lastGeom, wallMaterial);
        const lastMid = currentPos + remainingLength / 2 - length / 2;
        lastMesh.position.set(lastMid, renderedWallHeight / 2, 0);
        lastMesh.castShadow = true;
        lastMesh.receiveShadow = true;
        lastMesh.userData = { isProjectElement: true, type: 'wall', id: wall.id };
        wallGroup.add(lastMesh);
      }

      const midX = (wall.start.x + wall.end.x) / 2;
      const midZ = (wall.start.y + wall.end.y) / 2;
      wallGroup.position.set(midX, 0, midZ);
      wallGroup.rotation.y = -angle;

      scene.add(wallGroup);
      interactiveObjects.push(wallGroup);
    }
  });

  // ================= 3. MÓVEIS PROCEDURAIS =================
  project.items.forEach(item => {
    const furnitureGroup = buildProceduralFurnitureMesh(item, selectedId === item.id);
    furnitureGroup.userData = { isProjectElement: true, type: 'furniture', id: item.id };
    scene.add(furnitureGroup);
    interactiveObjects.push(furnitureGroup);
  });

  return { interactiveObjects };
}

// Construtor procedural de geometrias de móveis realistas
function buildProceduralFurnitureMesh(item: PlacedFurnitureItem, isSelected: boolean): THREE.Group {
  const group = new THREE.Group();
  const { width, depth, height } = item.dimensions;
  const color = isSelected ? 0x3B82F6 : new THREE.Color(item.color || '#64748B');

  const mainMat = new THREE.MeshStandardMaterial({
    color,
    roughness: item.material === 'leather' ? 0.4 : item.material === 'wood' ? 0.6 : 0.8,
    metalness: item.material === 'metal' ? 0.8 : 0.05,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: isSelected ? 0x60A5FA : 0x1E293B,
    roughness: 0.4,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x854D0E,
    roughness: 0.6,
  });

  // Posição base
  group.position.set(item.position.x, item.position.z || 0, item.position.y);
  group.rotation.y = THREE.MathUtils.degToRad(-item.rotation || 0);

  // Submodelos procedurais com riqueza de detalhes
  if (item.category === 'living' && item.name.toLowerCase().includes('sofá')) {
    // SOFÁ
    // Base assento
    const baseGeom = new THREE.BoxGeometry(width, height * 0.4, depth);
    const base = new THREE.Mesh(baseGeom, mainMat);
    base.position.y = height * 0.2;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Encosto
    const backGeom = new THREE.BoxGeometry(width, height * 0.6, depth * 0.25);
    const back = new THREE.Mesh(backGeom, mainMat);
    back.position.set(0, height * 0.7, -depth * 0.375);
    back.castShadow = true;
    group.add(back);

    // Braços
    const armGeom = new THREE.BoxGeometry(width * 0.12, height * 0.5, depth);
    const armL = new THREE.Mesh(armGeom, mainMat);
    armL.position.set(-width * 0.44, height * 0.45, 0);
    armL.castShadow = true;
    group.add(armL);

    const armR = armL.clone();
    armR.position.x = width * 0.44;
    group.add(armR);

    // Almofadas de assento (3 gomos)
    const cushionCount = 3;
    const cWidth = (width * 0.76) / cushionCount;
    for (let i = 0; i < cushionCount; i++) {
      const cGeom = new THREE.BoxGeometry(cWidth * 0.95, height * 0.15, depth * 0.65);
      const cushion = new THREE.Mesh(cGeom, mainMat);
      const cx = -width * 0.38 + cWidth * (i + 0.5);
      cushion.position.set(cx, height * 0.45, depth * 0.1);
      cushion.castShadow = true;
      group.add(cushion);
    }
  } else if (item.category === 'bedroom' && item.name.toLowerCase().includes('cama')) {
    // CAMA
    // Estrutura box
    const boxGeom = new THREE.BoxGeometry(width, height * 0.35, depth);
    const box = new THREE.Mesh(boxGeom, accentMat);
    box.position.y = height * 0.175;
    box.castShadow = true;
    group.add(box);

    // Colchão com edredom
    const mattressGeom = new THREE.BoxGeometry(width * 0.96, height * 0.25, depth * 0.96);
    const mattress = new THREE.Mesh(mattressGeom, mainMat);
    mattress.position.y = height * 0.45;
    mattress.castShadow = true;
    group.add(mattress);

    // Cabeceira estofada
    const headGeom = new THREE.BoxGeometry(width, height, depth * 0.12);
    const head = new THREE.Mesh(headGeom, mainMat);
    head.position.set(0, height * 0.5, -depth * 0.44);
    head.castShadow = true;
    group.add(head);

    // Travesseiros duplos
    const pillowGeom = new THREE.BoxGeometry(width * 0.38, height * 0.12, depth * 0.2);
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 });
    const p1 = new THREE.Mesh(pillowGeom, pillowMat);
    p1.position.set(-width * 0.22, height * 0.62, -depth * 0.28);
    p1.rotation.x = 0.2;
    group.add(p1);

    const p2 = p1.clone();
    p2.position.x = width * 0.22;
    group.add(p2);
  } else if (item.name.toLowerCase().includes('mesa')) {
    // MESA DE JANTAR OU CENTRO
    // Tampo chanfrado
    const topGeom = new THREE.BoxGeometry(width, height * 0.08, depth);
    const top = new THREE.Mesh(topGeom, mainMat);
    top.position.y = height * 0.96;
    top.castShadow = true;
    group.add(top);

    // 4 pernas metálicas ou de madeira
    const legRadius = Math.min(width, depth) * 0.04;
    const legGeom = new THREE.CylinderGeometry(legRadius, legRadius * 0.7, height * 0.92, 12);
    const lx = width * 0.42;
    const lz = depth * 0.42;

    const legPositions = [
      [-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]
    ];
    legPositions.forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeom, accentMat);
      leg.position.set(x, height * 0.46, z);
      leg.castShadow = true;
      group.add(leg);
    });
  } else if (item.name.toLowerCase().includes('tv')) {
    // TV 4K COM TELA E SUPORTE
    const screenGeom = new THREE.BoxGeometry(width, height, depth);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x050505,
      roughness: 0.1,
      metalness: 0.9,
    });
    const screen = new THREE.Mesh(screenGeom, screenMat);
    screen.position.y = height * 0.5;
    screen.castShadow = true;
    group.add(screen);

    // Moldura ultrafina
    const borderGeom = new THREE.BoxGeometry(width * 1.02, height * 1.02, depth * 0.8);
    const border = new THREE.Mesh(borderGeom, accentMat);
    border.position.y = height * 0.5;
    group.add(border);
  } else if (item.name.toLowerCase().includes('geladeira')) {
    // GELADEIRA INVERSE INOX
    const fridgeGeom = new THREE.BoxGeometry(width, height, depth);
    const fridgeMat = new THREE.MeshStandardMaterial({
      color: 0xD1D5DB,
      metalness: 0.8,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(fridgeGeom, fridgeMat);
    body.position.y = height * 0.5;
    body.castShadow = true;
    group.add(body);

    // Divisão portas
    const splitLineGeom = new THREE.BoxGeometry(width * 1.01, 0.02, depth * 1.01);
    const splitLine = new THREE.Mesh(splitLineGeom, accentMat);
    splitLine.position.y = height * 0.4;
    group.add(splitLine);

    // Puxadores verticais
    const handleGeom = new THREE.CylinderGeometry(0.015, 0.015, height * 0.3, 8);
    const handle = new THREE.Mesh(handleGeom, accentMat);
    handle.position.set(width * 0.4, height * 0.65, depth * 0.52);
    group.add(handle);
  } else if (item.name.toLowerCase().includes('planta') || item.name.toLowerCase().includes('vaso')) {
    // PLANTA ORNAMENTAL
    const potGeom = new THREE.CylinderGeometry(width * 0.45, width * 0.35, height * 0.4, 16);
    const pot = new THREE.Mesh(potGeom, accentMat);
    pot.position.y = height * 0.2;
    pot.castShadow = true;
    group.add(pot);

    // Folhagem verde volumétrica
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7 });
    for (let i = 0; i < 7; i++) {
      const leafGeom = new THREE.SphereGeometry(width * 0.35, 8, 8);
      leafGeom.scale(1.2, 0.5, 0.8);
      const leaf = new THREE.Mesh(leafGeom, foliageMat);
      const ang = (i / 7) * Math.PI * 2;
      leaf.position.set(Math.cos(ang) * width * 0.25, height * (0.55 + Math.random() * 0.3), Math.sin(ang) * width * 0.25);
      leaf.rotation.set(0.3, ang, 0.2);
      leaf.castShadow = true;
      group.add(leaf);
    }
  } else {
    // OBJETO PADRÃO GERAL (Armários, Gabinetes, Racks, Box, etc.)
    const bodyGeom = new THREE.BoxGeometry(width, height, depth);
    const body = new THREE.Mesh(bodyGeom, mainMat);
    body.position.y = height * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Contorno estético de chanfro
    const trimGeom = new THREE.BoxGeometry(width * 1.01, height * 0.04, depth * 1.01);
    const trim = new THREE.Mesh(trimGeom, accentMat);
    trim.position.y = height * 0.98;
    group.add(trim);
  }

  // Se selecionado, adicionar contorno de destaque (Bounding Box brilhante)
  if (isSelected) {
    const boxHelper = new THREE.BoxHelper(group, 0x38BDF8);
    group.add(boxHelper);
  }

  return group;
}
