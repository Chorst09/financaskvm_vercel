export type RiskProfile = 'CONSERVADOR' | 'MODERADO' | 'ARROJADO';

export type FinancialHealth = 'endividados' | 'equilibrados' | 'poupadores';

export type ObjectiveHorizon = 'Curto' | 'Médio' | 'Longo';

export interface FamilyFinancialPlanningInput {
  monthlyNetIncome: number;
  familyComposition: string;
  fixedExpenses: number;
  debts: string;
  objectives: string[];
  riskProfile: RiskProfile;
}

export interface BudgetSuggestionRow {
  group: 'Essenciais' | 'Estilo de Vida' | 'Objetivos Financeiros';
  percent: number; // 0..1
  ceiling: number; // BRL
  notes: string;
}

export interface ObjectivePlan {
  objective: string;
  horizon: ObjectiveHorizon;
  investmentCategories: string[];
  actions: string[];
}

export interface FamilyFinancialPlanningReport {
  analysis: {
    health: FinancialHealth;
    summary: string;
    actions: string[];
  };
  emergencyFund: {
    monthsMin: number;
    monthsMax: number;
    recommendedMonths: number;
    valueMin: number;
    valueMax: number;
    valueRecommended: number;
    allocationSuggestions: string[];
    actions: string[];
  };
  budget: {
    rows: BudgetSuggestionRow[];
    actions: string[];
  };
  objectivePlans: ObjectivePlan[];
  protectionChecklist: string[];
  goldenTips: string[];
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function normalizeText(text: string) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function hasDebts(debts: string) {
  const t = normalizeText(debts);
  if (!t) return false;
  return !['nenhuma', 'nenhum', 'nao', 'não', '0', 'sem', 'sem dividas', 'sem divida'].includes(t);
}

function inferObjectiveHorizon(objective: string): ObjectiveHorizon {
  const t = normalizeText(objective);

  if (/aposent|previd/.test(t)) return 'Longo';
  if (/faculd|educa|univers|pos[- ]?grad|intercamb/.test(t)) return 'Longo';
  if (/reserva|emergenc/.test(t)) return 'Curto';
  if (/viagem|ferias|lua de mel|turism|cruzeir/.test(t)) return 'Curto';
  if (/reforma|moveis|mobilia|mobili|eletron|computador|celular/.test(t)) return 'Médio';
  if (/carro|moto|veicul|troca de carro/.test(t)) return 'Médio';
  if (/casa|imovel|apart|terreno|entrada/.test(t)) return 'Longo';

  return 'Médio';
}

function investmentSuggestionsFor(horizon: ObjectiveHorizon, risk: RiskProfile): string[] {
  // Categorias (como no prompt): Renda Fixa, Multimercado, Acoes, etc.
  if (horizon === 'Curto') {
    return [
      'Renda Fixa pós-fixada com liquidez (Tesouro Selic, CDB com liquidez diária, fundo DI)',
    ];
  }

  if (horizon === 'Médio') {
    if (risk === 'CONSERVADOR') {
      return [
        'Renda Fixa (CDB/LCI/LCA, Tesouro IPCA+ com prazo compatível)',
        'Multimercado conservador (opcional, com baixa volatilidade)',
      ];
    }
    if (risk === 'MODERADO') {
      return [
        'Renda Fixa (CDB/LCI/LCA, Tesouro IPCA+)',
        'Multimercado (moderado, bem diversificado)',
        'Pequena parcela em Ações/ETFs (se tolerar oscilação)',
      ];
    }
    return [
      'Renda Fixa (para estabilidade e caixa)',
      'Multimercado (moderado a agressivo)',
      'Ações/ETFs (parcela relevante, se o prazo permitir)',
    ];
  }

  // Longo
  if (risk === 'CONSERVADOR') {
    return [
      'Renda Fixa indexada à inflação (Tesouro IPCA+ / crédito privado de qualidade)',
      'Previdência (PGBL/VGBL) com taxas baixas e perfil conservador/moderado',
      'Pequena parcela em Ações/ETFs (opcional, para proteção no longo prazo)',
    ];
  }
  if (risk === 'MODERADO') {
    return [
      'Carteira diversificada: Renda Fixa (IPCA+) + Ações/ETFs',
      'Multimercado (como diversificador)',
      'Previdência (PGBL/VGBL) com taxas baixas',
    ];
  }
  return [
    'Ações/ETFs (diversificados, foco em longo prazo)',
    'Fundos imobiliários (FII) / renda variável diversificada',
    'Renda Fixa (IPCA+) para balancear risco',
  ];
}

export function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

// Aceita entradas como: "10000", "10.000,50", "R$ 10.000", "10,000.50"
export function parseBRLAmount(input: string): number | null {
  const raw = input?.trim();
  if (!raw) return null;

  const stripped = raw
    .replace(/\s+/g, '')
    .replace(/r\$/gi, '')
    .replace(/[^\d.,-]/g, '');

  if (!stripped) return null;

  const hasComma = stripped.includes(',');
  const hasDot = stripped.includes('.');

  let nstr = stripped;
  if (hasComma && hasDot) {
    // Heuristica: pt-BR "10.000,50"
    const lastComma = stripped.lastIndexOf(',');
    const lastDot = stripped.lastIndexOf('.');
    if (lastComma > lastDot) {
      nstr = stripped.replace(/\./g, '').replace(/,/g, '.');
    } else {
      // en-US "10,000.50"
      nstr = stripped.replace(/,/g, '');
    }
  } else if (hasComma) {
    // "10000,50"
    nstr = stripped.replace(/\./g, '').replace(/,/g, '.');
  } else {
    // "10000.50" ou "10000"
    nstr = stripped.replace(/,/g, '');
  }

  const n = Number(nstr);
  if (!Number.isFinite(n)) return null;
  return n;
}

export function generateFamilyFinancialPlanningReport(
  input: FamilyFinancialPlanningInput
): FamilyFinancialPlanningReport {
  const income = input.monthlyNetIncome;
  const fixed = input.fixedExpenses;
  const debtsPresent = hasDebts(input.debts);
  const objectives = input.objectives.map((o) => o.trim()).filter(Boolean);

  if (!Number.isFinite(income) || income <= 0) {
    throw new Error('Renda mensal líquida total inválida.');
  }
  if (!Number.isFinite(fixed) || fixed < 0) {
    throw new Error('Gastos fixos inválidos.');
  }

  const fixedRatio = fixed / income;
  const savingsPotential = income - fixed;
  const savingsRate = savingsPotential / income;

  let health: FinancialHealth;
  if (fixed > income || (debtsPresent && savingsPotential <= 0)) {
    health = 'endividados';
  } else if (!debtsPresent && savingsRate >= 0.2) {
    health = 'poupadores';
  } else {
    health = 'equilibrados';
  }

  const analysisActions: string[] = [];
  analysisActions.push(`Renda mensal líquida total: ${formatBRL(income)}.`);
  analysisActions.push(`Gastos fixos estimados: ${formatBRL(fixed)} (${Math.round(fixedRatio * 100)}% da renda).`);
  analysisActions.push(`Margem mensal estimada (antes de variáveis): ${formatBRL(savingsPotential)}.`);
  if (debtsPresent) {
    analysisActions.push('Existe dívida: trate como prioridade (especialmente juros altos).');
  } else {
    analysisActions.push('Sem dívidas declaradas: bom sinal para acelerar reserva e investimentos.');
  }
  if (health === 'endividados') {
    analysisActions.push('Foco imediato: parar o déficit, renegociar dívidas e reduzir gastos fixos/variáveis.');
  } else if (health === 'equilibrados') {
    analysisActions.push('Foco: garantir reserva de emergência e automatizar aportes para objetivos.');
  } else {
    analysisActions.push('Foco: manter disciplina, aumentar aportes e diversificar para objetivos de longo prazo.');
  }

  const analysisSummary = (() => {
    if (health === 'endividados') {
      return 'Pelos números informados, a situação pede ajuste: a renda está apertada para o custo fixo e/ou dívidas, o que aumenta o risco financeiro. A boa notícia é que com prioridade e um plano claro, dá para retomar o controle rapidamente.';
    }
    if (health === 'equilibrados') {
      return 'Pelos números informados, vocês estão em uma situação equilibrada: existe espaço para organizar reserva, proteger a família e perseguir objetivos. O ganho vem de transformar isso em processo (rotina + metas).';
    }
    return 'Pelos números informados, vocês estão em modo poupador: há boa folga para construir reserva e acelerar objetivos. O próximo passo é dar eficiência (alocação adequada e metas claras).';
  })();

  const monthsMin = 6;
  const monthsMax = 12;
  const baseMonths: Record<RiskProfile, number> = { CONSERVADOR: 12, MODERADO: 9, ARROJADO: 6 };
  let recommendedMonths = baseMonths[input.riskProfile];
  if (debtsPresent) recommendedMonths = Math.max(recommendedMonths, 9);
  if (fixedRatio >= 0.85) recommendedMonths = 12;
  if (fixedRatio >= 0.7) recommendedMonths = Math.max(recommendedMonths, 9);
  recommendedMonths = clamp(recommendedMonths, monthsMin, monthsMax);

  const emergencyValueMin = fixed * monthsMin;
  const emergencyValueMax = fixed * monthsMax;
  const emergencyValueRecommended = fixed * recommendedMonths;

  const emergencyAllocationSuggestions = [
    'Tesouro Selic (liquidez diária via Tesouro Direto, resgate em D+1).',
    'CDB com liquidez diária (preferir bancos com boa taxa e cobertura FGC).',
    'Fundo DI com taxa baixa (evitar taxa de administração alta).',
  ];

  const emergencyActions = [
    `Meta de reserva (6 a 12 meses): entre ${formatBRL(emergencyValueMin)} e ${formatBRL(emergencyValueMax)}.`,
    `Recomendação para o seu perfil (${input.riskProfile}): ${recommendedMonths} meses -> ${formatBRL(emergencyValueRecommended)}.`,
    'Manter a reserva separada dos investimentos de objetivos, com liquidez diária e baixo risco.',
  ];

  // 50-30-20 ajustada
  const essentialTarget = 0.5;
  const lifestyleTarget = 0.3;
  const objectivesTarget = 0.2;

  const essentialsPct = clamp(Math.max(essentialTarget, fixedRatio), 0, 1);

  let lifestylePct = lifestyleTarget;
  let objectivesPct = objectivesTarget;
  const total = essentialsPct + lifestylePct + objectivesPct;

  if (total < 1) {
    // Se sobrar espaco, direcionar para objetivos (economia/investimentos).
    objectivesPct += 1 - total;
  } else if (essentialsPct + objectivesPct <= 1) {
    // Apertado: reduzir estilo de vida primeiro.
    lifestylePct = 1 - essentialsPct - objectivesPct;
  } else {
    // Muito apertado: todo restante vai para objetivos (ou zero).
    objectivesPct = Math.max(0, 1 - essentialsPct);
    lifestylePct = 0;
  }

  const budgetRows: BudgetSuggestionRow[] = [
    {
      group: 'Essenciais',
      percent: essentialsPct,
      ceiling: essentialsPct * income,
      notes:
        fixedRatio > 0.5
          ? 'Seu custo fixo estimado já está acima de 50%, então o teto precisa refletir isso.'
          : 'Tente manter essenciais <= 50% (moradia, alimentação básica, contas, transporte, escola).',
    },
    {
      group: 'Estilo de Vida',
      percent: lifestylePct,
      ceiling: lifestylePct * income,
      notes:
        lifestylePct < 0.3
          ? 'Ajustado para caber no seu custo fixo e priorizar objetivos.'
          : 'Aqui entram lazer, restaurantes, viagens pequenas, assinaturas, conforto.',
    },
    {
      group: 'Objetivos Financeiros',
      percent: objectivesPct,
      ceiling: objectivesPct * income,
      notes:
        objectivesPct < 0.2
          ? 'Abaixo do ideal (20%). Priorize reduzir custos/renegociar para voltar a 20%.'
          : 'Inclui reserva de emergência, investimentos e aportes para metas.',
    },
  ];

  const budgetActions: string[] = [];
  budgetActions.push(`Essenciais (teto): ${formatBRL(budgetRows[0].ceiling)}.`);
  budgetActions.push(`Estilo de vida (teto): ${formatBRL(budgetRows[1].ceiling)}.`);
  budgetActions.push(`Objetivos financeiros (teto): ${formatBRL(budgetRows[2].ceiling)}.`);
  if (debtsPresent) {
    budgetActions.push('Se houver dívidas caras (cartão/cheque especial), use parte dos "objetivos" para quitação acelerada.');
  }
  budgetActions.push('Automatize no dia do recebimento: primeiro objetivos (aportes), depois o resto.');

  const monthlyForObjectives = objectivesPct * income;
  const perObjective = objectives.length > 0 ? monthlyForObjectives / objectives.length : monthlyForObjectives;

  const objectivePlans: ObjectivePlan[] = objectives.map((objective) => {
    const horizon = inferObjectiveHorizon(objective);
    const categories = investmentSuggestionsFor(horizon, input.riskProfile);

    const actions: string[] = [];
    actions.push('Definir valor-alvo e prazo (data) para transformar em aporte mensal exato.');
    if (monthlyForObjectives > 0 && objectives.length > 0) {
      actions.push(`Aporte sugerido inicial: ~${formatBRL(perObjective)}/mês (ajuste depois por prioridade/prazo).`);
    }
    if (debtsPresent) {
      actions.push('Antes de aumentar risco, priorize quitar dívidas de juros altos.');
    }
    actions.push('Revisar a estratégia a cada 6 meses (ou quando renda/gastos mudarem).');

    return {
      objective,
      horizon,
      investmentCategories: categories,
      actions,
    };
  });

  const compositionNorm = normalizeText(input.familyComposition);
  const hasKids = /filh|crianc|bebe|depend/.test(compositionNorm);
  const isCouple = /casal|espos|marid|companheir/.test(compositionNorm);

  const protectionChecklist: string[] = [
    'Reserva de emergência separada (liquidez diária).',
    'Seguro de vida (principalmente para quem gera renda) com cobertura compatível (incluindo invalidez).',
    'Plano/seguro saúde adequado (ou estratégia de cobertura para eventos graves).',
    'Seguro residencial (se houver imóvel) e seguro de responsabilidade civil (se aplicável).',
    'Seguro auto/moto (se houver veículo), com coberturas alinhadas ao uso.',
    'Beneficiários atualizados (seguros, previdência, contas) e documentos organizados (senhas, contatos, apólices).',
  ];

  if (hasKids) {
    protectionChecklist.push('Planejamento para dependentes: beneficiários atualizados e cobertura que garanta continuidade (educação/moradia).');
  }
  if (isCouple) {
    protectionChecklist.push('Organização patrimonial do casal: beneficiários, contas e combinados de contingência (quem faz o quê em emergências).');
  }
  protectionChecklist.push('Revisão anual de contratos, taxas e proteções (seguros, cartões, assinaturas).');

  const objectiveBudget = monthlyForObjectives > 0 ? monthlyForObjectives : income * 0.01;
  const objectiveBudgetLabel = monthlyForObjectives > 0 ? formatBRL(monthlyForObjectives) : `${formatBRL(objectiveBudget)} (comece pequeno e aumente)`;

  const goldenTips: string[] = [
    `Automatize ${objectiveBudgetLabel}/mês para "Objetivos Financeiros" no dia do recebimento.`,
    'Crie uma rotina semanal de 15 minutos: revisar gastos, ajustar limites e planejar a semana.',
    'Mantenha 1 meta por vez com prioridade máxima (a que mais reduz risco: reserva ou quitação de dívidas).',
  ];

  return {
    analysis: {
      health,
      summary: analysisSummary,
      actions: analysisActions,
    },
    emergencyFund: {
      monthsMin,
      monthsMax,
      recommendedMonths,
      valueMin: emergencyValueMin,
      valueMax: emergencyValueMax,
      valueRecommended: emergencyValueRecommended,
      allocationSuggestions: emergencyAllocationSuggestions,
      actions: emergencyActions,
    },
    budget: {
      rows: budgetRows,
      actions: budgetActions,
    },
    objectivePlans,
    protectionChecklist,
    goldenTips,
  };
}
