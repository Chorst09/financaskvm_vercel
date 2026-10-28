/** Retorna todos os vencidos: limitar aqui oculta o total e repõe alertas após pagar. */
export function getOverdueDueDates<T extends { dueDate: Date | null }>(items: T[], today: Date): T[] {
  return items
    .filter((item) => item.dueDate && item.dueDate < today)
    .sort((a, b) => b.dueDate!.getTime() - a.dueDate!.getTime());
}
