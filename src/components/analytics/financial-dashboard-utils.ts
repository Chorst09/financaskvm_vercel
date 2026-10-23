import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export const percentage = (value: number | null) =>
  value === null
    ? "—"
    : `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
export const monthName = (month: string) =>
  format(new Date(`${month}-15T12:00:00`), "MMM/yyyy", { locale: ptBR });
export const downloadCsv = (csv: string, filename: string) => {
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
