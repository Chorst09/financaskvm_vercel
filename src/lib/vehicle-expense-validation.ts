import { z } from 'zod';
import { isValid, parseISO } from 'date-fns';

const positive = z.number().finite().positive();
const expenseType = z.enum(['fuel', 'maintenance', 'documents', 'insurance', 'other']);

const fields = {
  vehicleId: z.string().min(1, 'Veículo é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: positive.max(Number.MAX_SAFE_INTEGER / 100).transform(value => Math.round((value + Number.EPSILON) * 100) / 100).pipe(positive),
  expenseType,
  date: z.string().refine(value => /^\d{4}-\d{2}-\d{2}(T|$)/.test(value) && isValid(parseISO(value)), 'Data inválida'),
  odometer: z.number().finite().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
  fuelType: z.enum(['gasoline', 'ethanol', 'diesel', 'alcohol', 'common_gasoline', 'additive_gasoline', 'premium_gasoline']).optional(),
  quantity: positive.optional(),
  liters: positive.optional(),
  pricePerLiter: positive.optional(),
  station: z.string().optional(),
  maintenanceType: z.string().optional(),
  fileDataUri: z.string().max(1500000).optional(),
  fileName: z.string().max(255).optional(),
  fileType: z.string().max(150).optional(),
};

export const vehicleExpenseCreateSchema = z.object(fields);
export const vehicleExpenseUpdateSchema = z.object(fields).partial().extend({ type: expenseType.optional() });

/** Resolve partial updates before deriving price; amount and liters are authoritative. */
export function resolveVehicleExpenseValues(
  data: z.infer<typeof vehicleExpenseUpdateSchema>,
  existing?: { type: string; amount: number; quantity?: number | null; odometer?: number | null },
) {
  const type = data.expenseType ?? data.type ?? existing?.type;
  const quantity = type === 'fuel' ? data.liters ?? data.quantity ?? existing?.quantity : data.quantity ?? existing?.quantity;
  const amount = data.amount ?? existing?.amount;
  const odometer = data.odometer ?? existing?.odometer;
  if (type === 'fuel') {
    const issues: z.ZodIssue[] = [];
    if (data.liters !== undefined && data.quantity !== undefined && data.liters !== data.quantity) {
      issues.push({ code: 'custom', path: ['liters'], message: 'Litros e quantidade devem informar o mesmo volume.' });
    }
    if (quantity == null || !Number.isFinite(quantity) || quantity <= 0) {
      issues.push({ code: 'custom', path: ['liters'], message: 'Informe os litros abastecidos, maiores que zero.' });
    }
    if (odometer == null || !Number.isSafeInteger(odometer) || odometer < 0) {
      issues.push({ code: 'custom', path: ['odometer'], message: 'Informe a quilometragem do abastecimento.' });
    }
    if (issues.length) throw new z.ZodError(issues);
  }
  const pricePerLiter = type === 'fuel' ? amount! / quantity! : null;
  if (pricePerLiter !== null && (!Number.isFinite(pricePerLiter) || pricePerLiter <= 0)) {
    throw new z.ZodError([{ code: 'custom', path: ['liters'], message: 'O volume informado resulta em preço por litro inválido.' }]);
  }
  return { type, quantity: quantity ?? null, pricePerLiter };
}
