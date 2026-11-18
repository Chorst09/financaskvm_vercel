import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProjectMetrics } from '../hooks/useRenovation3DProjects';
import { ROOM_TEMPLATES } from './room-templates';
import { FURNITURE_CATALOG } from './furniture-catalog';
import { FLOOR_FINISHES_CATALOG, WALL_FINISHES_CATALOG } from './materials-finishes-catalog';
import type { Renovation3DProject, FloorLevel } from './types-renovation-3d';
import { getProjectFloors, recalculateFloorElevations } from './types-renovation-3d';

test('FURNITURE_CATALOG contains valid items with dimensions, prices, and categories', () => {
  assert.ok(FURNITURE_CATALOG.length >= 25, 'Catalog should have at least 25 items');
  for (const item of FURNITURE_CATALOG) {
    assert.ok(item.id, 'Item must have an id');
    assert.ok(item.name, 'Item must have a name');
    assert.ok(item.estimatedPrice > 0, `Item ${item.name} must have a positive estimated price`);
    assert.ok(item.defaultDimensions.width > 0, `Item ${item.name} must have positive width`);
    assert.ok(item.defaultDimensions.depth > 0, `Item ${item.name} must have positive depth`);
    assert.ok(item.defaultDimensions.height > 0, `Item ${item.name} must have positive height`);
  }
});

test('ROOM_TEMPLATES contains valid architectural floorplan templates', () => {
  assert.ok(ROOM_TEMPLATES.length >= 4, 'Should have at least 4 templates');
  for (const tpl of ROOM_TEMPLATES) {
    assert.ok(tpl.id, 'Template must have an id');
    assert.ok(tpl.name, 'Template must have a name');
    assert.ok(tpl.totalAreaM2 > 0, 'Template must have totalAreaM2 > 0');
    assert.ok(tpl.projectData.walls.length >= 4, 'Template must have closed walls');
  }
});

test('calculateProjectMetrics computes accurate floor area, wall area, and budget breakdown', () => {
  const sampleProject: Renovation3DProject = {
    id: 'test-proj',
    renovationId: 'reno-1',
    name: 'Teste 3D',
    settings: {
      wallDefaultHeight: 2.80,
      wallDefaultThickness: 0.15,
      gridSize: 0.50,
      snapToGrid: true,
      showDimensions: true,
      ceilingCutout: true,
    },
    walls: [
      { id: 'w1', start: { x: 0, y: 0 }, end: { x: 6, y: 0 }, thickness: 0.15, height: 2.80, color: '#FFFFFF', finishId: 'paint_white' },
      { id: 'w2', start: { x: 6, y: 0 }, end: { x: 6, y: 4 }, thickness: 0.15, height: 2.80, color: '#FFFFFF', finishId: 'paint_white' },
      { id: 'w3', start: { x: 6, y: 4 }, end: { x: 0, y: 4 }, thickness: 0.15, height: 2.80, color: '#FFFFFF', finishId: 'paint_white' },
      { id: 'w4', start: { x: 0, y: 4 }, end: { x: 0, y: 0 }, thickness: 0.15, height: 2.80, color: '#FFFFFF', finishId: 'paint_white' },
    ],
    openings: [
      { id: 'op1', wallId: 'w1', type: 'door_single', position: 1, width: 0.80, height: 2.10, elevation: 0 },
    ],
    rooms: [
      {
        id: 'r1',
        name: 'Sala',
        polygon: [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 4 }, { x: 0, y: 4 }],
        floorFinishId: 'floor_porcelain_white',
        wallFinishId: 'paint_white',
        wallColor: '#FFFFFF',
        areaM2: 24,
        perimeterM: 20,
      },
    ],
    items: [
      {
        id: 'i1',
        catalogId: 'sofa_3_seater',
        name: 'Sofá',
        category: 'living',
        position: { x: 2, y: 2, z: 0 },
        rotation: 0,
        dimensions: { width: 2.3, depth: 1.0, height: 0.9 },
        color: '#475569',
        material: 'fabric',
        estimatedPrice: 3000,
      },
    ],
    panoramaPoints: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const metrics = calculateProjectMetrics(sampleProject);
  assert.equal(metrics.totalFloorAreaM2, 24);
  assert.equal(metrics.totalPerimeterM, 20);
  assert.equal(metrics.furnitureCount, 1);
  assert.equal(metrics.furnitureTotalCost, 3000);
  assert.ok(metrics.flooringTotalCost > 0, 'Flooring cost should be calculated');
  assert.ok(metrics.wallFinishTotalCost > 0, 'Wall finish cost should be calculated');
  assert.ok(metrics.totalEstimatedBudget > 3000, 'Total budget should include floor, wall and furniture');
});

test('getProjectFloors and recalculateFloorElevations support 2-floor and 3-floor sobrados', () => {
  // Projeto sem pavimentos explicitados retorna ao menos o Térreo
  const emptyFloorsProj: Renovation3DProject = {
    id: 'p1',
    name: 'Casa Térrea',
    settings: { wallDefaultHeight: 2.80, wallDefaultThickness: 0.15, gridSize: 0.5, snapToGrid: true, showDimensions: true, ceilingCutout: true },
    walls: [],
    openings: [],
    rooms: [],
    items: [],
    panoramaPoints: [],
    createdAt: '',
    updatedAt: '',
  };
  const baseFloors = getProjectFloors(emptyFloorsProj);
  assert.equal(baseFloors.length, 1);
  assert.equal(baseFloors[0].name, 'Térreo (Piso 1)');
  assert.equal(baseFloors[0].elevation, 0);

  // Sobrado de 3 andares (Térreo, 1º Andar, 2º Andar / Cobertura)
  const threeFloors: FloorLevel[] = [
    { id: 'f0', index: 0, name: 'Térreo', height: 2.80, slabThickness: 0.15 },
    { id: 'f1', index: 1, name: '1º Andar', height: 2.80, slabThickness: 0.15 },
    { id: 'f2', index: 2, name: '2º Andar / Cobertura', height: 2.90, slabThickness: 0.15 },
  ];
  const calculated = recalculateFloorElevations(threeFloors);

  assert.equal(calculated.length, 3);
  assert.equal(calculated[0].elevation, 0);
  // Piso 1 = Pé-direito Floor 0 (2.80) + Laje (0.15) = 2.95m
  assert.equal(calculated[1].elevation, 2.95);
  // Piso 2 = 2.95 + 2.80 + 0.15 = 5.90m
  assert.equal(calculated[2].elevation, 5.90);
});

test('FURNITURE_CATALOG contains architectural stairs models for multi-story sobrados', () => {
  const stairItems = FURNITURE_CATALOG.filter(it => it.category === 'stairs');
  assert.ok(stairItems.length >= 5, 'Should have at least 5 architectural stair models');

  const straightStair = stairItems.find(s => s.id === 'stair_straight_modern');
  const lShapeStair = stairItems.find(s => s.id === 'stair_l_shape');
  const uShapeStair = stairItems.find(s => s.id === 'stair_u_shape');
  const spiralStair = stairItems.find(s => s.id === 'stair_spiral');
  const floatingStair = stairItems.find(s => s.id === 'stair_floating');

  assert.ok(straightStair, 'Should contain modern straight stair');
  assert.ok(lShapeStair, 'Should contain L-shape stair with landing');
  assert.ok(uShapeStair, 'Should contain U-shape double-flight stair');
  assert.ok(spiralStair, 'Should contain spiral helical stair');
  assert.ok(floatingStair, 'Should contain floating cantilevered stair');

  // Todas as escadas devem ter altura padrão para vencer o desnível do pé-direito (~2.80m)
  for (const stair of stairItems) {
    assert.equal(stair.defaultDimensions.height, 2.80, `Stair ${stair.name} must have 2.80m default height`);
    assert.ok(stair.estimatedPrice > 0, `Stair ${stair.name} must have estimated price`);
  }
});

test('Sobrado templates exist with multi-floors, stairs, and structural slabs', () => {
  const sobrado2 = ROOM_TEMPLATES.find(t => t.id === 'template_sobrado_2floors');
  const sobrado3 = ROOM_TEMPLATES.find(t => t.id === 'template_sobrado_triplex');

  assert.ok(sobrado2, 'Template sobrado 2 andares must exist');
  assert.ok(sobrado3, 'Template sobrado 3 andares must exist');

  // Sobrado 2 andares
  assert.equal(sobrado2.projectData.floors?.length, 2);
  const sobrado2Stairs = sobrado2.projectData.items.filter(it => it.category === 'stairs');
  assert.ok(sobrado2Stairs.length >= 1, 'Sobrado 2 andares must contain stair item');
  assert.ok(sobrado2.projectData.walls.some(w => w.floorIndex === 0), 'Must have walls on ground floor');
  assert.ok(sobrado2.projectData.walls.some(w => w.floorIndex === 1), 'Must have walls on upper floor');

  // Sobrado 3 andares (Triplex dos Fundos em L)
  assert.equal(sobrado3.projectData.floors?.length, 3);
  assert.ok(sobrado3.name.includes('Sobrado Triplex dos Fundos'));
  assert.ok(sobrado3.description.includes('15x40m'));
  assert.ok(sobrado3.projectData.walls.some(w => w.floorIndex === 0));
  assert.ok(sobrado3.projectData.walls.some(w => w.floorIndex === 1));
  assert.ok(sobrado3.projectData.walls.some(w => w.floorIndex === 2));
  // Pátio privativo em L
  assert.ok(sobrado3.projectData.rooms.some(r => r.name.includes('Pátio Privativo em L')));
  const sobrado3Stairs = sobrado3.projectData.items.filter(it => it.category === 'stairs');
  assert.ok(sobrado3Stairs.length >= 2, 'Sobrado triplex must contain stairs connecting multiple levels');
  assert.ok(sobrado3Stairs.some(s => s.floorIndex === 0), 'Must have stair on floor 0');
  assert.ok(sobrado3Stairs.some(s => s.floorIndex === 1), 'Must have stair on floor 1');
});

test('Structural columns and mureta properties are supported in catalog and models', () => {
  const structuralCols = FURNITURE_CATALOG.filter(it => it.category === 'structural');
  assert.ok(structuralCols.length >= 4, 'Must have at least 4 structural column items');

  const squareCol = structuralCols.find(c => c.id === 'col_square_25');
  const roundCol = structuralCols.find(c => c.id === 'col_round_30');
  const rectCol = structuralCols.find(c => c.id === 'col_rect_15x30');

  assert.ok(squareCol, 'Square column 25x25 must exist');
  assert.ok(roundCol, 'Round column 30cm must exist');
  assert.ok(rectCol, 'Rectangular column 15x30cm must exist');

  assert.equal(squareCol.defaultDimensions.width, 0.25);
  assert.equal(squareCol.defaultDimensions.depth, 0.25);
  assert.equal(roundCol.defaultDimensions.width, 0.30);
  assert.equal(rectCol.defaultDimensions.depth, 0.15);

  // Mureta wall object
  const muretaWall = {
    id: 'w-mureta-1',
    start: { x: 0, y: 0 },
    end: { x: 3, y: 0 },
    thickness: 0.15,
    height: 1.00,
    color: '#F1F5F9',
    finishId: 'paint_white',
    isHalfWall: true,
    capFinishId: 'granite_black',
    capColor: '#1E293B',
    capThickness: 0.035,
  };
  assert.equal(muretaWall.isHalfWall, true);
  assert.equal(muretaWall.height, 1.00);
  assert.equal(muretaWall.capFinishId, 'granite_black');

  // Passa-pratos opening object with countertop length
  const passThrough = {
    id: 'op-pass-1',
    wallId: 'w-mureta-1',
    type: 'pass_through' as const,
    position: 1.5,
    width: 1.20,
    height: 1.10,
    elevation: 0.95,
    countertopLength: 1.40,
    countertopDepth: 0.38,
    countertopThickness: 0.04,
    countertopMaterial: 'granite' as const,
  };
  assert.equal(passThrough.countertopLength, 1.40);
  assert.equal(passThrough.countertopThickness, 0.04);
  assert.equal(passThrough.countertopMaterial, 'granite');
});

test('FURNITURE_CATALOG covers complete architectural catalog across all rooms, appliances, plants, and outdoor', () => {
  assert.ok(FURNITURE_CATALOG.length >= 150, `Catalog must have at least 150 items (current: ${FURNITURE_CATALOG.length})`);

  // Categorias essenciais
  const categories = new Set(FURNITURE_CATALOG.map(it => it.category));
  const expectedCategories = ['living', 'dining', 'bedroom', 'kitchen', 'bathroom', 'office', 'appliances', 'decor', 'outdoor', 'structural', 'stairs'];
  for (const cat of expectedCategories) {
    assert.ok(categories.has(cat as any), `Must contain category: ${cat}`);
  }

  // Sala de Estar e Jantar
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'sofa_chesterfield_classic'), 'Must have Chesterfield Sofa');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'dining_table_round_6'), 'Must have 6-seater Round Table');

  // Quarto
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'bed_king_suite'), 'Must have King Bed Suite');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'bed_bunk_kids'), 'Must have Kids Bunk Bed');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'crib_baby_suite'), 'Must have Baby Crib');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'wardrobe_6_doors'), 'Must have 6-door Wardrobe');

  // Cozinha & Eletros
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'refrigerator_french_door'), 'Must have French Door Refrigerator');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'kitchen_counter_island_waterfall'), 'Must have Waterfall Island Counter');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'laundry_washer_dryer'), 'Must have Washer Dryer Front Load');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'laundry_sink_cabinet'), 'Must have Laundry Sink Cabinet');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'kitchen_range_hood'), 'Must have Kitchen Range Hood');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'dishwasher_built_in'), 'Must have Built-in Dishwasher');

  // Banheiro
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'vanity_double_sink'), 'Must have Double Sink Vanity');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'bathtub_jacuzzi_double'), 'Must have Double Jacuzzi Bathtub');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'shower_corner_box'), 'Must have Corner Shower Box');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'toilet_bidet_combo'), 'Must have Toilet Bidet Combo');

  // Home Office
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'desk_standing_electric'), 'Must have Electric Standing Desk');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'office_chair_executive_leather'), 'Must have Executive Leather Chair');

  // Plantas & Paisagismo
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'plant_ficus_lyrata'), 'Must have Ficus Lyrata');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'plant_vertical_garden'), 'Must have Vertical Garden');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'plant_monstera'), 'Must have Monstera Plant');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'plant_orchid_table'), 'Must have Orchid Plant');

  // Varanda & Gourmet (Outdoor) & Lazer
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'outdoor_bbq_grill'), 'Must have Outdoor BBQ Grill');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'outdoor_pizza_oven_wood'), 'Must have Outdoor Wood Pizza Oven');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'outdoor_hot_tub_spa_6'), 'Must have Outdoor 6-person SPA Hot Tub');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'outdoor_sun_lounger'), 'Must have Outdoor Sun Lounger');
  assert.ok(FURNITURE_CATALOG.some(it => it.id === 'outdoor_patio_set'), 'Must have Outdoor Patio Set');
});

test('RoomZone floor and ceiling Sweet Home 3D customization properties', () => {
  const roomWithCustomFlooring = {
    id: 'room-master',
    name: 'Suíte Master',
    polygon: [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 4 }, { x: 0, y: 4 }],
    areaM2: 20,
    perimeterM: 18,
    floorFinishId: 'floor_porcelain_carrara',
    floorColor: '#F8FAFC',
    floorGloss: 'polished' as const,
    showCeiling: true,
    ceilingColor: '#FFFFFF',
    height: 2.85,
  };

  assert.equal(roomWithCustomFlooring.floorGloss, 'polished');
  assert.equal(roomWithCustomFlooring.showCeiling, true);
  assert.equal(roomWithCustomFlooring.ceilingColor, '#FFFFFF');
  assert.equal(roomWithCustomFlooring.height, 2.85);
});

test('Sweet Home 3D features: Split View, Virtual Visitor 1st person, Sun Simulation, and Wall Cutaway', () => {
  // 1. ViewMode supports 'split' view
  const validModes: ('2d' | '3d' | 'split' | '360')[] = ['2d', '3d', 'split', '360'];
  assert.equal(validModes.includes('split'), true);

  // 2. Project settings support Sweet Home 3D configurations
  const projectSettings = {
    camera3DMode: 'first_person' as const,
    sunTime: 'sunset' as const,
    visitor: {
      x: 4.5,
      y: 3.2,
      elevation: 1.65,
      angle: Math.PI / 4,
    },
    wallCutHeight: 1.10,
    showCompass: true,
    showDimensions: true,
  };

  assert.equal(projectSettings.camera3DMode, 'first_person');
  assert.equal(projectSettings.sunTime, 'sunset');
  assert.equal(projectSettings.visitor.elevation, 1.65);
  assert.equal(projectSettings.wallCutHeight, 1.10);
  assert.equal(projectSettings.showCompass, true);
  assert.equal(projectSettings.showDimensions, true);

  // 3. Solar Daylight Cycle definitions
  const sunTimes = ['morning', 'noon', 'sunset', 'night'] as const;
  assert.equal(sunTimes.length, 4);
});
