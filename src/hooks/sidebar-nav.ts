import {
  LayoutDashboard,
  Repeat,
  Wallet,
  CreditCard,
  Landmark,
  TrendingUp,
  PieChart, // Ícone para o novo módulo
  Hammer,
  Plane,
  Settings,
} from 'lucide-react';

// Este é um arquivo de exemplo. Adapte à sua estrutura de navegação.
export const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transações', icon: Repeat },
  { href: '/accounts', label: 'Contas', icon: Wallet },
  { href: '/cards', label: 'Cartões', icon: CreditCard },
  { href: '/investments', label: 'Investimentos', icon: Landmark },
  { href: '/financial-goals', label: 'Metas Financeiras', icon: TrendingUp },
  // --- NOVO ITEM ADICIONADO ---
  {
    href: '/planning',
    label: 'Planejamento',
    icon: PieChart,
  },
  // ---------------------------
  { href: '/renovations', label: 'Reformas', icon: Hammer },
  { href: '/travel', label: 'Viagens e Lazer', icon: Plane },
  { href: '/settings', label: 'Configurações', icon: Settings },
];