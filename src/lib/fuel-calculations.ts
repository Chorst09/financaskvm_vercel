import { format, isValid, parseISO } from 'date-fns';
import type { VehicleExpense } from './types';

export const FUEL_CALCULATION_NOTE =
  'Consumo calculado pela distância percorrida desde este abastecimento até o próximo (Km Final − Km Inicial) ÷ litros abastecidos neste registro. O abastecimento mais recente aguarda o próximo registro para fechar o trecho.';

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

/**
 * Calcula cada abastecimento usando os litros e o valor deste registro
 * divididos pela distância percorrida até o próximo abastecimento.
 */
export function calculateFuelRecords(expenses: VehicleExpense[], vehicleId?: string): FuelRecord[] {
  const filtered = expenses.filter(
    (e) => e.expenseType === 'fuel' && (!vehicleId || e.vehicleId === vehicleId)
  );
  // A record without a date cannot be placed in the timeline safely.
  const undatedVehicles = new Set(
    filtered.filter((e) => !isValid(parseISO(e.date))).map((e) => e.vehicleId)
  );

  const byVehicle = new Map<string, VehicleExpense[]>();
  for (const expense of [...filtered].sort(compareFuelExpenses)) {
    const list = byVehicle.get(expense.vehicleId) ?? [];
    list.push(expense);
    byVehicle.set(expense.vehicleId, list);
  }

  const records: FuelRecord[] = [];

  for (const [vId, list] of byVehicle.entries()) {
    const hasInvalidTimeline = undatedVehicles.has(vId);

    for (let i = 0; i < list.length; i++) {
      const expense = list[i];
      const nextExpense = i + 1 < list.length ? list[i + 1] : null;

      const dateValid = isValid(parseISO(expense.date));
      const nextDateValid = nextExpense ? isValid(parseISO(nextExpense.date)) : false;

      const kmInitial = validOdometer(expense.odometer) ? expense.odometer : null;
      const kmFinal = nextExpense && validOdometer(nextExpense.odometer) ? nextExpense.odometer : null;

      const distance =
        !hasInvalidTimeline &&
        dateValid &&
        nextDateValid &&
        kmInitial !== null &&
        kmFinal !== null &&
        kmFinal > kmInitial
          ? kmFinal - kmInitial
          : 0;

      const liters = isPositiveFinite(expense.liters) ? expense.liters : 0;
      const totalCost = isPositiveFinite(expense.amount) ? expense.amount : 0;
      const validInterval = distance > 0 && liters > 0 && totalCost > 0;

      records.push({
        id: expense.id,
        date: expense.date,
        kmInitial,
        kmFinal,
        kmDriven: distance > 0 ? distance : null,
        liters,
        totalCost,
        costPerLiter: liters > 0 && totalCost > 0 ? totalCost / liters : null,
        kmPerLiter: validInterval ? distance / liters : null,
        costPerKm: validInterval ? totalCost / distance : null,
        originalExpense: expense,
      });
    }
  }

  return records.sort((a, b) => compareFuelExpenses(a.originalExpense, b.originalExpense));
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
    totalCost,
    totalLiters,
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
