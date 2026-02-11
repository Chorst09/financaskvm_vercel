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
  LineChart,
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
  GitCompare,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

const menuItems = [
  { id: 'home', label: 'Página Principal', href: '/home', icon: LayoutDashboard },
  { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transações', href: '/transactions', icon: CreditCard },
  { id: 'forecasts', label: 'Previsões', href: '/forecasts', icon: LineChart },
  { id: 'monthly-analysis', label: 'Análise Mensal', href: '/monthly-analysis', icon: TrendingUp },
  { id: 'previsto-vs-realizado', label: 'Previsto vs Realizado', href: '/previsto-vs-realizado', icon: GitCompare },
  { id: 'investments', label: 'Investimentos', href: '/investments', icon: TrendingUp },
  { id: 'financial-goals', label: 'Metas Financeiras', href: '/financial-goals', icon: Target },
  { id: 'financial-planning', label: 'Planejamento Financeiro', href: '/planejamento-financeiro', icon: TrendingUp },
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
  { id: 'admin-payments', label: 'Gerenciar Pagamentos', href: '/admin/payments', icon: Wallet },
  { id: 'admin-diagnostics', label: 'Diagnóstico OAuth', href: '/admin/diagnostics', icon: Settings },
];

export default function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false); // Fechado por padrão no mobile
  const [isMobile, setIsMobile] = useState(false);
  const [branding, setBranding] = useState<{ logoUrl?: string; companyName?: string } | null>(null);

  // Log da sessão para debug
  useEffect(() => {
    if (session?.user) {
      console.log('[SIDEBAR] Session loaded:', {
        email: session.user.email,
        role: (session.user as any).role,
        id: (session.user as any).id,
        status: (session.user as any).status,
      });
    }
  }, [session]);

  // Detectar se é mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsOpen(true); // Aberto por padrão no desktop
      } else {
        setIsOpen(false); // Fechado por padrão no mobile
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Carregar branding do localStorage
  useEffect(() => {
    const loadBranding = () => {
      if (typeof window !== 'undefined') {
        try {
          const saved = localStorage.getItem('branding-settings');
          if (saved) {
            const parsed = JSON.parse(saved);
            setBranding(parsed);
            console.log('✅ Sidebar: Branding carregado:', parsed);
          } else {
            setBranding({});
            console.log('ℹ️ Sidebar: Nenhum branding salvo');
          }
        } catch (error) {
          console.error('❌ Sidebar: Erro ao carregar branding:', error);
          setBranding({});
        }
      }
    };

    loadBranding();

    // Escutar evento de atualização
    const handleBrandingUpdate = () => {
      console.log('🔄 Sidebar: Evento branding-updated recebido');
      loadBranding();
    };
    
    window.addEventListener('branding-updated', handleBrandingUpdate);
    return () => window.removeEventListener('branding-updated', handleBrandingUpdate);
  }, []);

  return (
    <>
      {/* Overlay para mobile */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <aside
        className={`${
          isMobile 
            ? `fixed left-0 top-0 z-50 h-full w-80 transform transition-transform duration-300 ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
              }`
            : `${isOpen ? 'w-80' : 'w-16'} sticky top-0 h-screen`
        } bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 flex flex-col`}
      >
        {/* Header */}
        <div className="p-2 sm:p-3 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-3">
          {branding && branding.logoUrl ? (
            <div className="flex-1 flex items-center justify-center py-2">
              <img
                src={branding.logoUrl}
                alt="Logo"
                className="h-20 sm:h-24 object-contain"
                onError={(e) => console.error('❌ Erro ao carregar logo:', e)}
                onLoad={() => console.log('✅ Logo carregado com sucesso')}
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center py-2">
              <div className={`flex items-center justify-center ${isOpen || isMobile ? 'gap-3' : ''}`}>
                <img
                  src="/logo.svg"
                  alt="Finanças Zen"
                  className={`${isOpen || isMobile ? 'h-16 sm:h-20 w-auto' : 'h-10 w-auto'} object-contain flex-shrink-0`}
                />
                {(isOpen || isMobile) && (
                  <h1 className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400 truncate">
                    {branding?.companyName || 'Finanças Zen'}
                  </h1>
                )}
              </div>
            </div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg flex-shrink-0"
          >
            <Menu className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-2 sm:p-3 space-y-0.5 sm:space-y-1 overflow-y-auto overflow-x-hidden">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link key={item.id} href={item.href} onClick={() => isMobile && setIsOpen(false)}>
              <div
                className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-colors min-w-0 ${
                  isActive
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                {(isOpen || isMobile) && (
                  <span className="text-xs sm:text-sm whitespace-nowrap truncate">{item.label}</span>
                )}
              </div>
            </Link>
          );
        })}

        {/* Admin Menu */}
        {session?.user && ((session.user as any).role === 'admin' || (session.user as any).role === 'ADMIN') && (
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
                <Link key={item.id} href={item.href} onClick={() => isMobile && setIsOpen(false)}>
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
          onClick={() => {
            // NÃO limpar dados locais - preservar veículos e previsões
            console.log('⚠️ Limpeza de dados DESABILITADA no logout');
            
            signOut({ callbackUrl: '/auth/signin' });
          }}
        >
          <LogOut className="w-4 h-4" />
          {isOpen && <span className="whitespace-nowrap">Sair</span>}
        </Button>
      </div>
      </aside>
    </>
  );
}
