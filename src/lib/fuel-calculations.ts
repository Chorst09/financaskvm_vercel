import { format, isValid, parseISO } from 'date-fns';
import type { VehicleExpense } from './types';

export const FUEL_CALCULATION_NOTE = 'Consumo estimado: distância desde o abastecimento anterior ÷ litros repostos no atual. A estimativa pressupõe tanque completo nos dois registros. O primeiro registro serve de referência. Trechos entre meses entram no mês do abastecimento atual.';

export const isPositiveFinite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

const validOdometer = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

export function compareFuelExpenses(a: VehicleExpense, b: VehicleExpense) {
  return new Date(a.date).getTime() - new Date(b.date).getTime()
    || (validOdometer(a.odometer) && validOdometer(b.odometer) ? a.odometer - b.odometer : 0)
    || a.id.localeCompare(b.id);
}

export interface FuelRecord {
  id: string;
  date: string;
  kmInitial: number | null;
  kmFinal: number | null;
  kmDriven: number | null;
  liters: number;
  totalCost: number;
  costPerLiter: number | null;
  kmPerLiter: number | null;
  costPerKm: number | null;
  originalExpense: VehicleExpense;
}

/** Each interval uses the refill at its end. Never bridge missing refills/readings. */
export function calculateFuelRecords(expenses: VehicleExpense[], vehicleId?: string): FuelRecord[] {
  const sorted = expenses.filter(e => e.expenseType === 'fuel' && (!vehicleId || e.vehicleId === vehicleId));
  const previousByVehicle = new Map<string, { expense: VehicleExpense; valid: boolean; highWater: number }>();
  // A record without a date cannot be placed in the timeline safely.
  const undatedVehicles = new Set(sorted.filter(e => !isValid(parseISO(e.date))).map(e => e.vehicleId));

  return [...sorted].sort(compareFuelExpenses).map(expense => {
    const previous = previousByVehicle.get(expense.vehicleId);
    const odometerValid = validOdometer(expense.odometer)
      && (!previous || expense.odometer >= previous.highWater);
    const dateValid = isValid(parseISO(expense.date));
    const kmInitial = previous && validOdometer(previous.expense.odometer) ? previous.expense.odometer : null;
    const distance = odometerValid && previous?.valid && kmInitial !== null
      && dateValid && !undatedVehicles.has(expense.vehicleId) ? expense.odometer - kmInitial : 0;
    const liters = isPositiveFinite(expense.liters) ? expense.liters : 0;
    const totalCost = isPositiveFinite(expense.amount) ? expense.amount : 0;
    const validInterval = distance > 0 && liters > 0 && totalCost > 0;

    previousByVehicle.set(expense.vehicleId, {
      expense,
      valid: odometerValid && dateValid,
      highWater: Math.max(previous?.highWater ?? 0, validOdometer(expense.odometer) ? expense.odometer : 0),
    });

    return {
      id: expense.id, date: expense.date, kmInitial,
      kmFinal: validOdometer(expense.odometer) ? expense.odometer : null,
      kmDriven: distance > 0 ? distance : null, liters, totalCost,
      costPerLiter: liters > 0 && totalCost > 0 ? totalCost / liters : null,
      kmPerLiter: validInterval ? distance / liters : null,
      costPerKm: validInterval ? totalCost / distance : null,
      originalExpense: expense,
    };
  });
}

export function summarizeFuelRecords(records: FuelRecord[]) {
  const totalCost = records.reduce((sum, r) => sum + Math.round(r.totalCost * 100), 0) / 100;
  const totalLiters = records.reduce((sum, r) => sum + r.liters, 0);
  const priced = records.filter(r => r.costPerLiter !== null);
  const pricedLiters = priced.reduce((sum, r) => sum + r.liters, 0);
  const pricedCost = priced.reduce((sum, r) => sum + Math.round(r.totalCost * 100), 0) / 100;
  const intervals = records.filter(r => r.kmPerLiter !== null && r.costPerKm !== null);
  const measuredKm = intervals.reduce((sum, r) => sum + r.kmDriven!, 0);
  const measuredLiters = intervals.reduce((sum, r) => sum + r.liters, 0);
  const measuredCost = intervals.reduce((sum, r) => sum + Math.round(r.totalCost * 100), 0) / 100;
  return {
    totalCost, totalLiters,
    totalKmDriven: records.reduce((sum, r) => sum + (r.kmDriven ?? 0), 0),
    avgCostPerLiter: pricedLiters > 0 ? pricedCost / pricedLiters : null,
    avgKmPerLiter: measuredLiters > 0 ? measuredKm / measuredLiters : null,
    avgCostPerKm: measuredKm > 0 ? measuredCost / measuredKm : null,
    validIntervalCount: intervals.length,
  };
}

export function calculateMonthlyFuelData(expenses: VehicleExpense[]) {
  const months = new Map<string, FuelRecord[]>();
  for (const record of calculateFuelRecords(expenses)) {
    const date = parseISO(record.date);
    if (!isValid(date)) continue;
    const month = format(date, 'yyyy-MM');
    months.set(month, [...(months.get(month) ?? []), record]);
  }
  return [...months].sort(([a], [b]) => a.localeCompare(b)).map(([month, records]) => ({
    month, ...summarizeFuelRecords(records),
  }));
}

export function getVehicleFuelEstimate(expenses: VehicleExpense[], vehicleId: string) {
  const records = calculateFuelRecords(expenses, vehicleId);
  const summary = summarizeFuelRecords(records);
  const lastPrice = [...records].reverse().find(r => r.costPerLiter !== null)?.costPerLiter ?? null;
  return { avgConsumption: summary.avgKmPerLiter, lastPrice };
}

export function calculateTripFuel(distanceKm: number, consumptionKmPerLiter: number, pricePerLiter: number) {
  if (![distanceKm, consumptionKmPerLiter, pricePerLiter].every(isPositiveFinite)) {
    throw new Error('Distância, consumo e preço devem ser números maiores que zero.');
  }
  const litersNeeded = distanceKm / consumptionKmPerLiter;
  const fuelCost = litersNeeded * pricePerLiter;
  if (![litersNeeded, fuelCost].every(isPositiveFinite)) {
    throw new Error('Os valores informados excedem o limite de cálculo.');
  }
  return { litersNeeded, fuelCost };
}
