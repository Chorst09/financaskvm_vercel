const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const DATE_PREFIX_REGEX = /^(\d{4}-\d{2}-\d{2})/;

const pad = (value: number) => value.toString().padStart(2, '0');

const formatDateParts = (year: number, month: number, day: number) =>
  `${year}-${pad(month)}-${pad(day)}`;

const extractDatePrefix = (dateValue: string): string | null => {
  const match = DATE_PREFIX_REGEX.exec(dateValue);
  return match ? match[1] : null;
};

export function isCompletedLikeStatus(status?: string | null): boolean {
  return status === 'completed' || status === 'paid';
}

export function normalizeTransactionStatusForUi(
  status?: string | null
): 'completed' | 'pending' | 'cancelled' {
  if (status === 'completed' || status === 'pending' || status === 'cancelled') {
    return status;
  }

  if (status === 'paid') {
    return 'completed';
  }

  return 'pending';
}

export function normalizeDateParamForQuery(dateValue?: string): string | undefined {
  if (!dateValue) {
    return undefined;
  }

  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return dateValue;
  }

  return formatDateParts(
    parsed.getFullYear(),
    parsed.getMonth() + 1,
    parsed.getDate()
  );
}

export function parseDateRangeBoundary(
  dateValue: string,
  boundary: 'start' | 'end'
): Date | null {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  if (DATE_ONLY_REGEX.test(dateValue)) {
    if (boundary === 'start') {
      parsed.setUTCHours(0, 0, 0, 0);
    } else {
      parsed.setUTCHours(23, 59, 59, 999);
    }
  }

  return parsed;
}

export function toUtcNoonDate(dateValue: string | Date): Date {
  if (dateValue instanceof Date) {
    if (Number.isNaN(dateValue.getTime())) {
      throw new Error('Invalid transaction date');
    }

    const datePart = formatDateParts(
      dateValue.getFullYear(),
      dateValue.getMonth() + 1,
      dateValue.getDate()
    );

    return new Date(`${datePart}T12:00:00.000Z`);
  }

  const datePrefix = extractDatePrefix(dateValue);
  if (datePrefix) {
    return new Date(`${datePrefix}T12:00:00.000Z`);
  }

  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Invalid transaction date');
  }

  const datePart = formatDateParts(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth() + 1,
    parsed.getUTCDate()
  );

  return new Date(`${datePart}T12:00:00.000Z`);
}

export function normalizeTransactionDateForUi(dateValue: string): string {
  const datePrefix = extractDatePrefix(dateValue);
  if (datePrefix) {
    return `${datePrefix}T12:00:00.000Z`;
  }

  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return dateValue;
  }

  const datePart = formatDateParts(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth() + 1,
    parsed.getUTCDate()
  );

  return `${datePart}T12:00:00.000Z`;
}
