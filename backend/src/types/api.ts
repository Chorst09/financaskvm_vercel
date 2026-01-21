export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  status: string;
  licenseStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vehicle {
  id: string;
  userId: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  plate?: string | null;
  color?: string | null;
  purchaseOdometer?: number | null;
  photoUrl?: string | null;
  logoKey?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface VehicleExpense {
  id: string;
  userId: string;
  vehicleId: string;
  description: string;
  amount: number;
  type: 'fuel' | 'maintenance' | 'documents' | 'insurance' | 'other';
  date: Date;
  odometer?: number | null;
  fuelType?: 'gasoline' | 'ethanol' | 'diesel' | null;
  quantity?: number | null;
  pricePerLiter?: number | null;
  createdAt: Date;
  updatedAt: Date;
  vehicle?: Vehicle;
}

export interface Forecast {
  id: string;
  userId: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: Date;
  dueDate?: Date | null;
  categoryId?: string | null;
  bankAccountId?: string | null;
  creditCardId?: string | null;
  status: 'pending' | 'completed' | 'cancelled';
  isRecurring: boolean;
  recurrenceType?: 'monthly' | 'weekly' | 'yearly' | null;
  recurrenceEnd?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BankAccount {
  id: string;
  userId: string;
  name: string;
  bankName: string; // Mapped from name for frontend compatibility
  accountNumber: string;
  agency?: string | null;
  accountType: 'corrente' | 'poupança' | 'investimento';
  balance: number;
  accountLimit?: number | null;
  logoKey?: string | null;
  photoUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
  transactions?: any[];
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreditCard {
  id: string;
  userId: string;
  name: string;
  bankName: string; // Mapped from name for frontend compatibility
  cardNumber: string;
  cardFlag: string; // Mapped from cardNumber for frontend compatibility
  limit: number;
  creditLimit: number; // Mapped from limit for frontend compatibility
  dueDay: number;
  dueDateDay: number; // Mapped from dueDay for frontend compatibility
  closingDay: number;
  logoKey?: string | null;
  photoUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
  transactions?: any[];
}

export interface Transaction {
  id: string;
  userId: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: Date;
  status: 'pending' | 'completed' | 'cancelled';
  categoryId?: string | null;
  bankAccountId?: string | null;
  creditCardId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  category?: Category;
  bankAccount?: BankAccount;
  creditCard?: CreditCard;
}