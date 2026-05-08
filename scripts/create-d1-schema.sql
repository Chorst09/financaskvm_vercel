-- Cloudflare D1 Schema para Finanças Zen
-- Convertido de PostgreSQL para SQLite

-- ============================================================================
-- TABELAS DE AUTENTICAÇÃO
-- ============================================================================

CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  providerAccountId TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  UNIQUE(provider, providerAccountId),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  sessionToken TEXT UNIQUE NOT NULL,
  userId TEXT NOT NULL,
  expires TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS verificationtokens (
  identifier TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires TEXT NOT NULL,
  UNIQUE(identifier, token)
);

-- ============================================================================
-- TABELA DE USUÁRIOS
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  emailVerified TEXT,
  name TEXT,
  image TEXT,
  password TEXT,
  role TEXT DEFAULT 'user',
  status TEXT DEFAULT 'active',
  googleDriveConnected INTEGER DEFAULT 0,
  licenseStatus TEXT DEFAULT 'trial',
  licenseExpiry TEXT,
  trialEndsAt TEXT,
  resetToken TEXT,
  resetTokenExpiry TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- TABELAS DE COMPARTILHAMENTO
-- ============================================================================

CREATE TABLE IF NOT EXISTS shared_accesses (
  id TEXT PRIMARY KEY,
  ownerId TEXT NOT NULL,
  granteeId TEXT,
  role TEXT DEFAULT 'viewer',
  status TEXT DEFAULT 'pending',
  inviteEmail TEXT,
  inviteToken TEXT UNIQUE,
  expiresAt TEXT,
  acceptedAt TEXT,
  revokedAt TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(ownerId, granteeId),
  FOREIGN KEY (ownerId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (granteeId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_shared_accesses_inviteToken ON shared_accesses(inviteToken);
CREATE INDEX IF NOT EXISTS idx_shared_accesses_owner_status ON shared_accesses(ownerId, status);

-- ============================================================================
-- TABELAS DE LICENÇAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS license_plans (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  displayName TEXT NOT NULL,
  durationDays INTEGER NOT NULL,
  price REAL NOT NULL,
  isActive INTEGER DEFAULT 1,
  features TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS licenses (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  planId TEXT NOT NULL,
  licenseKey TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'active',
  startDate TEXT DEFAULT CURRENT_TIMESTAMP,
  expiryDate TEXT NOT NULL,
  autoRenew INTEGER DEFAULT 0,
  paymentStatus TEXT DEFAULT 'pending',
  paymentAmount REAL NOT NULL,
  paymentDate TEXT,
  notes TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (planId) REFERENCES license_plans(id)
);

CREATE INDEX IF NOT EXISTS idx_licenses_user_status ON licenses(userId, status);
CREATE INDEX IF NOT EXISTS idx_licenses_expiryDate ON licenses(expiryDate);

-- ============================================================================
-- TABELAS DE CONTAS BANCÁRIAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS bank_accounts (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  accountNumber TEXT NOT NULL,
  agency TEXT,
  balance REAL DEFAULT 0,
  accountLimit REAL DEFAULT 0,
  accountType TEXT NOT NULL,
  logoKey TEXT,
  photoUrl TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  UNIQUE(userId, accountNumber),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_familyId ON bank_accounts(familyId);

-- ============================================================================
-- TABELAS DE CARTÕES DE CRÉDITO
-- ============================================================================

CREATE TABLE IF NOT EXISTS credit_cards (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  cardNumber TEXT NOT NULL,
  limit REAL DEFAULT 0,
  currentBalance REAL DEFAULT 0,
  dueDay INTEGER NOT NULL,
  closingDay INTEGER NOT NULL,
  logoKey TEXT,
  photoUrl TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_credit_cards_familyId ON credit_cards(familyId);

-- ============================================================================
-- TABELAS DE CATEGORIAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  color TEXT DEFAULT '#3b82f6',
  icon TEXT DEFAULT 'HelpCircle',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  UNIQUE(familyId, name),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_categories_familyId ON categories(familyId);

-- ============================================================================
-- TABELAS DE TRANSAÇÕES
-- ============================================================================

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  type TEXT NOT NULL,
  date TEXT NOT NULL,
  status TEXT DEFAULT 'completed',
  categoryId TEXT,
  bankAccountId TEXT,
  creditCardId TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (categoryId) REFERENCES categories(id),
  FOREIGN KEY (bankAccountId) REFERENCES bank_accounts(id),
  FOREIGN KEY (creditCardId) REFERENCES credit_cards(id),
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_transactions_familyId_date ON transactions(familyId, date);
CREATE INDEX IF NOT EXISTS idx_transactions_userId ON transactions(userId);

-- ============================================================================
-- TABELAS DE METAS FINANCEIRAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS financial_goals (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  targetAmount REAL NOT NULL,
  currentAmount REAL DEFAULT 0,
  startDate TEXT DEFAULT CURRENT_TIMESTAMP,
  deadline TEXT NOT NULL,
  category TEXT,
  priority INTEGER DEFAULT 3,
  status TEXT DEFAULT 'active',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_financial_goals_familyId ON financial_goals(familyId);
CREATE INDEX IF NOT EXISTS idx_financial_goals_userId ON financial_goals(userId);

CREATE TABLE IF NOT EXISTS financial_goal_contributions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  goalId TEXT NOT NULL,
  date TEXT NOT NULL,
  type TEXT DEFAULT 'contribution',
  amount REAL NOT NULL,
  description TEXT NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (goalId) REFERENCES financial_goals(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_financial_goal_contributions_goalId_date ON financial_goal_contributions(goalId, date);
CREATE INDEX IF NOT EXISTS idx_financial_goal_contributions_userId ON financial_goal_contributions(userId);
CREATE INDEX IF NOT EXISTS idx_financial_goal_contributions_familyId ON financial_goal_contributions(familyId);

-- ============================================================================
-- TABELAS DE PLANEJAMENTO FINANCEIRO
-- ============================================================================

CREATE TABLE IF NOT EXISTS financial_plans (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  startMonth TEXT NOT NULL,
  endMonth TEXT,
  monthlySavingsTarget REAL DEFAULT 0,
  status TEXT DEFAULT 'active',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_financial_plans_familyId ON financial_plans(familyId);
CREATE INDEX IF NOT EXISTS idx_financial_plans_userId ON financial_plans(userId);

CREATE TABLE IF NOT EXISTS financial_plan_budgets (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  planId TEXT NOT NULL,
  month TEXT NOT NULL,
  categoryId TEXT NOT NULL,
  plannedAmount REAL NOT NULL,
  notes TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  UNIQUE(planId, month, categoryId),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (planId) REFERENCES financial_plans(id) ON DELETE CASCADE,
  FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_financial_plan_budgets_planId_month ON financial_plan_budgets(planId, month);
CREATE INDEX IF NOT EXISTS idx_financial_plan_budgets_familyId ON financial_plan_budgets(familyId);
CREATE INDEX IF NOT EXISTS idx_financial_plan_budgets_userId ON financial_plan_budgets(userId);

-- ============================================================================
-- TABELAS DE PLANEJAMENTO FAMILIAR
-- ============================================================================

CREATE TABLE IF NOT EXISTS family_financial_plannings (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  monthlyNetIncome REAL NOT NULL,
  familyComposition TEXT NOT NULL,
  fixedExpenses REAL NOT NULL,
  debts TEXT NOT NULL,
  objectives TEXT,
  riskProfile TEXT DEFAULT 'MODERADO',
  report TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_family_financial_plannings_userId_updatedAt ON family_financial_plannings(userId, updatedAt);
CREATE INDEX IF NOT EXISTS idx_family_financial_plannings_familyId ON family_financial_plannings(familyId);

-- ============================================================================
-- TABELAS DE INVESTIMENTOS
-- ============================================================================

CREATE TABLE IF NOT EXISTS investments (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  initialAmount REAL NOT NULL,
  currentAmount REAL NOT NULL,
  purchaseDate TEXT NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_investments_familyId ON investments(familyId);

-- ============================================================================
-- TABELAS DE VEÍCULOS
-- ============================================================================

CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  licensePlate TEXT NOT NULL,
  plate TEXT,
  color TEXT,
  purchaseOdometer INTEGER,
  photoUrl TEXT,
  logoKey TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  UNIQUE(familyId, licensePlate),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vehicles_familyId ON vehicles(familyId);

CREATE TABLE IF NOT EXISTS vehicle_expenses (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  vehicleId TEXT NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  type TEXT NOT NULL,
  date TEXT NOT NULL,
  odometer INTEGER,
  fuelType TEXT,
  quantity REAL,
  pricePerLiter REAL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  maintenanceType TEXT,
  station TEXT,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vehicle_expenses_familyId ON vehicle_expenses(familyId);

CREATE TABLE IF NOT EXISTS scheduled_maintenances (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  vehicleId TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  type TEXT NOT NULL,
  isCompleted INTEGER DEFAULT 0,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_scheduled_maintenances_familyId ON scheduled_maintenances(familyId);

CREATE TABLE IF NOT EXISTS vehicle_history (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  vehicleId TEXT NOT NULL,
  eventType TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  eventDate TEXT NOT NULL,
  odometer INTEGER,
  amount REAL,
  location TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vehicle_history_familyId ON vehicle_history(familyId);
CREATE INDEX IF NOT EXISTS idx_vehicle_history_user_vehicle_date ON vehicle_history(userId, vehicleId, eventDate DESC);

-- ============================================================================
-- TABELAS DE REFORMAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS renovations (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  budget REAL NOT NULL,
  spent REAL DEFAULT 0,
  status TEXT DEFAULT 'planning',
  startDate TEXT,
  endDate TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_renovations_familyId ON renovations(familyId);

CREATE TABLE IF NOT EXISTS renovation_expenses (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  renovationId TEXT NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT,
  date TEXT NOT NULL,
  supplier TEXT,
  notes TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (renovationId) REFERENCES renovations(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_renovation_expenses_familyId ON renovation_expenses(familyId);

-- ============================================================================
-- TABELAS DE VIAGENS
-- ============================================================================

CREATE TABLE IF NOT EXISTS travels (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  destination TEXT NOT NULL,
  budget REAL NOT NULL,
  spent REAL DEFAULT 0,
  startDate TEXT NOT NULL,
  endDate TEXT NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_travels_familyId ON travels(familyId);

-- ============================================================================
-- TABELAS DE PREVISÕES
-- ============================================================================

CREATE TABLE IF NOT EXISTS forecast_items (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  type TEXT NOT NULL,
  category TEXT NOT NULL,
  date TEXT NOT NULL,
  dueDate TEXT,
  creditCardId TEXT,
  explicitBankName TEXT,
  bankAccountId TEXT,
  isFixed INTEGER DEFAULT 0,
  installmentId TEXT,
  currentInstallment INTEGER,
  totalInstallments INTEGER,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_forecast_items_familyId ON forecast_items(familyId);

-- ============================================================================
-- TABELAS DE FORNECEDORES E MATERIAIS
-- ============================================================================

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  contact TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  category TEXT,
  notes TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  UNIQUE(familyId, name),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_suppliers_familyId ON suppliers(familyId);

CREATE TABLE IF NOT EXISTS materials (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT,
  unit TEXT,
  unitPrice REAL,
  supplier TEXT,
  description TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  UNIQUE(familyId, name),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_materials_familyId ON materials(familyId);

-- ============================================================================
-- TABELAS DE ROTAS SIMULADAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS simulated_routes (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  distance REAL,
  estimatedTime INTEGER,
  fuelCost REAL,
  tollCost REAL,
  totalCost REAL,
  notes TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  familyId TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_simulated_routes_familyId ON simulated_routes(familyId);

-- ============================================================================
-- TABELAS DE PROJEÇÕES DE FLUXO DE CAIXA
-- ============================================================================

CREATE TABLE IF NOT EXISTS cash_flow_projections (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  date TEXT NOT NULL,
  projectedBalance REAL NOT NULL,
  generatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_cash_flow_projections_userId_date ON cash_flow_projections(userId, date);

-- ============================================================================
-- TABELAS DE CONFIGURAÇÕES
-- ============================================================================

CREATE TABLE IF NOT EXISTS app_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  appName TEXT DEFAULT 'Finanças Zen',
  appLogo TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- TABELAS DE FAMÍLIAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS families (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS family_invitations (
  id TEXT PRIMARY KEY,
  familyId TEXT,
  invitedBy TEXT NOT NULL,
  email TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'member',
  status TEXT DEFAULT 'pending',
  expiresAt TEXT NOT NULL,
  acceptedAt TEXT,
  revokedAt TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE,
  FOREIGN KEY (invitedBy) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_family_invitations_email_status ON family_invitations(email, status);
CREATE INDEX IF NOT EXISTS idx_family_invitations_familyId_status ON family_invitations(familyId, status);
CREATE INDEX IF NOT EXISTS idx_family_invitations_token ON family_invitations(token);

CREATE TABLE IF NOT EXISTS family_members (
  id TEXT PRIMARY KEY,
  familyId TEXT,
  userId TEXT NOT NULL,
  role TEXT DEFAULT 'member',
  joinedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(familyId, userId),
  FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_family_members_familyId_role ON family_members(familyId, role);
CREATE INDEX IF NOT EXISTS idx_family_members_userId ON family_members(userId);
