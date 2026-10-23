import { calculateFuelRecords, compareFuelExpenses } from './fuel-calculations';
import type { VehicleExpense, VehicleExpenseFormData } from './types';

export function prepareVehicleExpenseExport(expenses: VehicleExpense[]) {
  const records = new Map(calculateFuelRecords(expenses).map(r => [r.id, r]));
  return [...expenses].sort(compareFuelExpenses).reverse().map(expense => {
    const r = records.get(expense.id);
    return {
      ...expense,
      kmInicial: r?.kmInitial ?? null,
      kmFinal: r?.kmFinal ?? null,
      kmRodados: r?.kmDriven ?? null,
      kmPorLitro: r?.kmPerLiter ?? null,
      precoPorKm: r?.costPerKm ?? null,
      precoPorLitro: r?.costPerLiter ?? null,
    };
  });
}

/** Supports comma/semicolon files, quoted commas/decimals, escaped quotes and line breaks. */
export function readVehicleExpenseCSV(text: string): Record<string, string>[] {
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delimiter = firstLine.includes(';') ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (ch === delimiter && !quoted) { row.push(field.trim()); field = ''; }
    else if (ch === '\n' && !quoted) {
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; field = '';
    } else field += ch;
  }
  if (quoted) throw new Error('CSV contém aspas sem fechamento.');
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  const headers = rows.shift() ?? [];
  return rows.map(values => Object.fromEntries(headers.map((h, i) => [h.replace(/^\uFEFF/, ''), values[i] ?? ''])));
}

export function parseExpenseNumber(value: string): number | undefined {
  let number = value.replace(/R\$|\s/g, '');
  if (!number) return undefined;
  if (number.includes(',')) number = number.replace(/\./g, '').replace(',', '.');
  const parsed = Number(number);
  return Number.isFinite(parsed) ? parsed : undefined;
}

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function parseVehicleExpenseCSV(text: string, vehicleId: string): VehicleExpenseFormData[] {
  return readVehicleExpenseCSV(text).map(row => {
    const fields = Object.fromEntries(Object.entries(row).map(([k, v]) => [normalize(k), v]));
    const get = (...keys: string[]) => keys.map(k => fields[k]).find(v => v !== undefined && v !== '') ?? '';
    const typeValue = normalize(get('tipo', 'type', 'expensetype', 'categoria'));
    const expenseType: VehicleExpense['expenseType'] = /fuel|combustivel|gasolina|alcool|etanol|diesel/.test(typeValue) ? 'fuel'
      : /maintenance|manutencao|reparo|conserto/.test(typeValue) ? 'maintenance'
      : /insurance|seguro/.test(typeValue) ? 'insurance'
      : /documents|documento|ipva|licenciamento/.test(typeValue) ? 'documents' : 'other';
    const dateValue = get('data', 'date');
    const brDate = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateValue);
    // Preserve the calendar day rather than silently assigning today's date.
    const date = brDate ? `${brDate[3]}-${brDate[2]}-${brDate[1]}T12:00:00` : dateValue;
    const fuelValue = normalize(get('combustivel', 'tipo combustivel', 'fueltype'));
    const fuelType = /common|comum/.test(fuelValue) ? 'common_gasoline'
      : /additive|aditivada/.test(fuelValue) ? 'additive_gasoline'
      : /premium/.test(fuelValue) ? 'premium_gasoline'
      : /alcohol|alcool|etanol|ethanol/.test(fuelValue) ? 'alcohol' : undefined;
    const odometerValue = get('quilometragem', 'odometer', 'km final', 'km');
    return {
      vehicleId, date, expenseType, fuelType,
      description: get('descricao', 'description') || (expenseType === 'fuel' ? 'Abastecimento' : ''),
      amount: parseExpenseNumber(get('valor', 'amount', 'custo total')),
      odometer: parseExpenseNumber(/^\d{1,3}(\.\d{3})+$/.test(odometerValue) ? odometerValue.replace(/\./g, '') : odometerValue),
      liters: expenseType === 'fuel' ? parseExpenseNumber(get('litros', 'liters', 'quantidade', 'quantity')) : undefined,
      station: get('posto', 'station') || undefined,
      maintenanceType: get('tipo manutencao', 'manutencao', 'maintenancetype') || undefined,
      quantity: expenseType === 'maintenance' ? parseExpenseNumber(get('quantidade', 'quantity')) : undefined,
    };
  });
}
