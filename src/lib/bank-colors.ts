/**
 * Mapeamento de cores dos bancos brasileiros
 * Cada banco tem cores primária e secundária para gradientes
 */

export const bankColors: Record<string, { from: string; to: string; text: string; border: string }> = {
  bradesco: {
    from: 'from-red-600',
    to: 'to-red-700',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  itau: {
    from: 'from-orange-500',
    to: 'to-orange-600',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
  nubank: {
    from: 'from-purple-600',
    to: 'to-purple-700',
    text: 'text-purple-700',
    border: 'border-purple-200',
  },
  banco_do_brasil: {
    from: 'from-yellow-400',
    to: 'to-yellow-500',
    text: 'text-yellow-700',
    border: 'border-yellow-200',
  },
  caixa: {
    from: 'from-blue-600',
    to: 'to-blue-700',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  santander: {
    from: 'from-red-600',
    to: 'to-red-700',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  inter: {
    from: 'from-orange-500',
    to: 'to-orange-600',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
  c6: {
    from: 'from-gray-800',
    to: 'to-gray-900',
    text: 'text-gray-700',
    border: 'border-gray-200',
  },
  // Cor padrão para bancos não mapeados
  default: {
    from: 'from-blue-500',
    to: 'to-purple-600',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
};

/**
 * Retorna as cores de um banco específico
 * Se o banco não estiver mapeado, retorna as cores padrão
 */
export function getBankColors(bankName: string | undefined | null): { from: string; to: string; text: string; border: string } {
  if (!bankName || typeof bankName !== 'string') {
    return bankColors.default;
  }

  const normalizedName = bankName.toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[áàâã]/g, 'a')
    .replace(/[éèê]/g, 'e')
    .replace(/[íìî]/g, 'i')
    .replace(/[óòôõ]/g, 'o')
    .replace(/[úùû]/g, 'u')
    .replace(/ç/g, 'c');

  // Tentar encontrar correspondência parcial
  for (const [key, colors] of Object.entries(bankColors)) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return colors;
    }
  }

  return bankColors.default;
}

/**
 * Detecta o logoKey baseado no nome do banco
 */
export function detectBankLogoKey(bankName: string | undefined | null): string | undefined {
  if (!bankName || typeof bankName !== 'string') {
    return undefined;
  }

  const normalizedName = bankName.toLowerCase();
  
  if (normalizedName.includes('bradesco')) return 'bradesco';
  if (normalizedName.includes('itau') || normalizedName.includes('itaú')) return 'itau';
  if (normalizedName.includes('nubank') || normalizedName.includes('nu')) return 'nubank';
  if (normalizedName.includes('brasil') || normalizedName.includes('bb')) return 'banco_do_brasil';
  if (normalizedName.includes('caixa')) return 'caixa';
  if (normalizedName.includes('santander')) return 'santander';
  if (normalizedName.includes('inter')) return 'inter';
  if (normalizedName.includes('c6')) return 'c6';
  
  return undefined;
}
