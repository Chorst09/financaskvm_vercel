import { strict as assert } from 'node:assert';
import { afterEach, mock, test } from 'node:test';
import { computeDrivingRoute, geocodeFirst } from './osm-service';

afterEach(() => mock.restoreAll());

test('routing preserves latitude/longitude order and converts OSRM geometry and legs', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({
    code: 'Ok', routes: [{ distance: 1200, duration: 600, geometry: { coordinates: [[-46, -23], [-47, -24]] }, legs: [{ distance: 1200, duration: 600 }] }],
  }));
  const result = await computeDrivingRoute([{ lat: -23, lng: -46 }, { lat: -24, lng: -47 }]);
  assert.ok(String(fetchMock.mock.calls[0].arguments[0]).includes('/driving/-46,-23;-47,-24?'));
  assert.deepEqual(result.points, [{ lat: -23, lng: -46 }, { lat: -24, lng: -47 }]);
  assert.equal(result.distanceMeters, 1200);
  assert.deepEqual(result.legs, [{ distanceMeters: 1200, durationSeconds: 600 }]);
});

test('routing reports missing points and unavailable road routes', async () => {
  await assert.rejects(computeDrivingRoute([{ lat: -23, lng: -46 }]), /dois pontos/);
  mock.method(globalThis, 'fetch', async () => Response.json({ code: 'NoRoute', routes: [] }));
  await assert.rejects(computeDrivingRoute([{ lat: -23, lng: -46 }, { lat: -24, lng: -47 }]), /Nenhuma rota/);
});

test('geocoding returns numeric coordinates and reuses cached addresses', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json([{ lat: '-23.5', lon: '-46.6', display_name: 'São Paulo, Brasil' }]));
  const result = await geocodeFirst('São Paulo teste');
  assert.deepEqual(result, { lat: -23.5, lng: -46.6, name: 'São Paulo', address: 'São Paulo, Brasil' });
  assert.deepEqual(await geocodeFirst('São Paulo teste'), result);
  assert.equal(fetchMock.mock.callCount(), 1);
});
