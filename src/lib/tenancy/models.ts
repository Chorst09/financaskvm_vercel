// Keep aligned with prisma/tenant/schema.prisma.
export const financialModels = {
  "bankAccount": "bank_accounts",
  "creditCard": "credit_cards",
  "category": "categories",
  "transaction": "transactions",
  "financialGoal": "financial_goals",
  "financialGoalContribution": "financial_goal_contributions",
  "financialPlan": "financial_plans",
  "planAction": "plan_actions",
  "financialPlanBudget": "financial_plan_budgets",
  "familyFinancialPlanning": "family_financial_plannings",
  "investment": "investments",
  "vehicle": "vehicles",
  "renovation": "renovations",
  "travel": "travels",
  "forecastItem": "forecast_items",
  "vehicleFixedCost": "vehicle_fixed_costs",
  "vehicleExpense": "vehicle_expenses",
  "vehicleHistory": "vehicle_history",
  "scheduledMaintenance": "scheduled_maintenances",
  "supplier": "suppliers",
  "material": "materials",
  "simulatedRoute": "simulated_routes",
  "renovationExpense": "renovation_expenses",
  "cashFlowProjection": "cash_flow_projections"
} as const;
export const financialTables = Object.values(financialModels);
