import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateFuelRecords, summarizeFuelRecords } from './fuel-calculations';
import type { VehicleExpense } from './types';

const fuelEntry = (
  id: string,
  date: string,
  odometer: number,
  liters: number,
  amount: number
): VehicleExpense => ({
  id,
  vehicleId: 'v1',
  date,
  description: 'Abastecimento',
  amount,
  expenseType: 'fuel',
  odometer,
  liters,
  fuelType: 'additive_gasoline',
});

test('calculates km/L and cost/km using distance to the next refill over current refill liters', () => {
  const expenses: VehicleExpense[] = [
    fuelEntry('1', '2026-01-01', 27815, 13.71, 100.0),
    fuelEntry('2', '2026-01-05', 27924, 20.0, 143.8),
    fuelEntry('3', '2026-01-12', 28188, 38.9, 279.69),
    fuelEntry('4', '2026-01-20', 28793, 13.9, 100.0),
  ];

  const records = calculateFuelRecords(expenses, 'v1');
  assert.equal(records.length, 4);

  // Trecho 1: 27815 -> 27924 = 109 km / 13.71 L = 7.95 km/L
  assert.equal(records[0].kmInitial, 27815);
  assert.equal(records[0].kmFinal, 27924);
  assert.equal(records[0].kmDriven, 109);
  assert.equal(records[0].kmPerLiter?.toFixed(2), '7.95');
  assert.equal(records[0].costPerKm?.toFixed(3), '0.917');

  // Trecho 2: 27924 -> 28188 = 264 km / 20.00 L = 13.20 km/L
  assert.equal(records[1].kmInitial, 27924);
  assert.equal(records[1].kmFinal, 28188);
  assert.equal(records[1].kmDriven, 264);
  assert.equal(records[1].kmPerLiter?.toFixed(2), '13.20');
  assert.equal(records[1].costPerKm?.toFixed(3), '0.545');

  // Trecho 3: 28188 -> 28793 = 605 km / 38.90 L = 15.55 km/L
  assert.equal(records[2].kmInitial, 28188);
  assert.equal(records[2].kmFinal, 28793);
  assert.equal(records[2].kmDriven, 605);
  assert.equal(records[2].kmPerLiter?.toFixed(2), '15.55');
  assert.equal(records[2].costPerKm?.toFixed(3), '0.462');

  // Registro 4 (mais recente): ainda aguarda o próximo abastecimento
  assert.equal(records[3].kmInitial, 28793);
  assert.equal(records[3].kmFinal, null);
  assert.equal(records[3].kmDriven, null);
  assert.equal(records[3].kmPerLiter, null);
  assert.equal(records[3].costPerKm, null);
  assert.equal(records[3].costPerLiter?.toFixed(3), '7.194');

  const summary = summarizeFuelRecords(records);
  assert.equal(summary.validIntervalCount, 3);
  assert.equal(summary.totalKmDriven, 978);
  assert.equal(summary.avgKmPerLiter?.toFixed(2), '13.47');
});
