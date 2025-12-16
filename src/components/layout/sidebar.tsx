'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  LayoutDashboard,
  CreditCard,
  Wallet,
  TrendingUp,
  Target,
  Settings,
  LogOut,
  Menu,
  Sun,
  Moon,
  Users,
  Key,
  BookOpen,
  Calculator,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const menuItems = [
  { id: 'home', label: 'Página Principal', href: '/home', icon: LayoutDashboard },
  { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transações', href: '/transactions', icon: CreditCard },
  { id: 'forecasts', label: 'Previsões', href: '/forecasts', icon: TrendingUp },
  { id: 'monthly-analysis', label: 'Análise Mensal', href: '/monthly-analysis', icon: TrendingUp },
  { id: 'previsto-realizado', label: 'Previsto x Realizado', href: '/previsto-vs-realizado', icon: TrendingUp },
  { id: 'investments', label: 'Investimentos', href: '/investments', icon: TrendingUp },
  { id: 'financial-goals', label: 'Metas Financeiras', href: '/financial-goals', icon: Target },
  { id: 'renovations', label: 'Reformas', href: '/renovations', icon: Settings },
  { id: 'travel', label: 'Viagens e Lazer', href: '/travel', icon: Target },
  { id: 'credit-cards', label: 'Cartões de Crédito', href: '/credit-cards', icon: CreditCard },
  { id: 'bank-accounts', label: 'Contas Bancárias', href: '/bank-accounts', icon: Wallet },
  { id: 'interest-calculator', label: 'Cálculos de Juros', href: '/interest-calculator', icon: Calculator },
  { id: 'vehicles', label: 'Veículos', href: '/vehicles', icon: Wallet },
  { id: 'profile', label: 'Meu Perfil', href: '/profile', icon: Users },
  { id: 'settings', label: 'Configurações', href: '/settings', icon: Settings },
  { id: 'documentation', label: 'Documentação', href: '/documentation', icon: BookOpen },
];

const adminMenuItems = [
  { id: 'admin-users', label: 'Gerenciar Usuários', href: '/admin/users', icon: Users },
  { id: 'admin-licenses', label: 'Gerenciar Licenças', href: '/admin/licenses', icon: Key },
  { id: 'admin-plans', label: 'Gestão de Planos', href: '/admin/plans', icon: CreditCard },
  { id: 'admin-diagnostics', label: 'Diagnóstico OAuth', href: '/admin/diagnostics', icon: Settings },
];

export default function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <aside
      className={`${
        isOpen ? 'w-80' : 'w-20'
      } h-screen sticky top-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 flex flex-col`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        {isOpen && <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">Finanças em Mãos</h1>}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
        >
          <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto overflow-x-hidden">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link key={item.id} href={item.href}>
              <div
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors min-w-0 ${
                  isActive
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {isOpen && <span className="text-sm whitespace-nowrap">{item.label}</span>}
              </div>
            </Link>
          );
        })}

        {/* Admin Menu */}
        {session?.user && (session.user as any).role === 'admin' && (
          <>
            {isOpen && (
              <div className="px-4 py-2 mt-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Administração
              </div>
            )}
            {adminMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link key={item.id} href={item.href}>
                  <div
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors min-w-0 ${
                      isActive
                        ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {isOpen && <span className="text-sm whitespace-nowrap">{item.label}</span>}
                  </div>
                </Link>
              );
            })}
          </>
        )}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
        {isOpen && session?.user && (
          <div className="px-4 py-2">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{session.user.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{session.user.email}</p>
          </div>
        )}
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {isOpen && <span className="whitespace-nowrap">{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>}
        </Button>
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={() => signOut({ callbackUrl: '/auth/signin' })}
        >
          <LogOut className="w-4 h-4" />
          {isOpen && <span className="whitespace-nowrap">Sair</span>}
        </Button>
      </div>
    </aside>
  );
}
