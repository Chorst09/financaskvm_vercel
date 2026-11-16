import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProjectMetrics } from '../hooks/useRenovation3DProjects';
import { ROOM_TEMPLATES } from './room-templates';
import { FURNITURE_CATALOG } from './furniture-catalog';
import { FLOOR_FINISHES_CATALOG, WALL_FINISHES_CATALOG } from './materials-finishes-catalog';
import type { Renovation3DProject } from './types-renovation-3d';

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
