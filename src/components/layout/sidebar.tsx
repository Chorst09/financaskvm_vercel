'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  BarChart3,
  BookOpen,
  Calculator,
  Car,
  ClipboardCheck,
  CreditCard,
  GitCompare,
  Hammer,
  Box,
  Home,
  Key,
  Landmark,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Moon,
  Plane,
  Settings,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  UserRound,
  Users,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type MenuItem = {
  id: string;
  label: string;
  href: string;
  icon: any;
};

type MenuSection = {
  title: string;
  items: MenuItem[];
};

const mainSections: MenuSection[] = [
  {
    title: 'Visão Geral',
    items: [
      { id: 'home', label: 'Página Principal', href: '/home', icon: Home },
      { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics', href: '/analytics', icon: BarChart3 },
      { id: 'monthly-analysis', label: 'Análise Mensal', href: '/monthly-analysis', icon: ClipboardCheck },
      { id: 'previsto-vs-realizado', label: 'Previsto vs Realizado', href: '/previsto-vs-realizado', icon: GitCompare },
    ],
  },
  {
    title: 'Financeiro',
    items: [
      { id: 'forecasts', label: 'Previsões', href: '/forecasts', icon: TrendingUp },
      { id: 'transactions', label: 'Transações', href: '/transactions', icon: ArrowLeftRight },
      { id: 'credit-cards', label: 'Cartões de Crédito', href: '/credit-cards', icon: CreditCard },
      { id: 'bank-accounts', label: 'Contas Bancárias', href: '/bank-accounts', icon: Landmark },
      { id: 'interest-calculator', label: 'Cálculos de Juros', href: '/interest-calculator', icon: Calculator },
      { id: 'vehicles', label: 'Veículos', href: '/vehicles', icon: Car },
    ],
  },
  {
    title: 'Planejamento',
    items: [
      { id: 'financial-goals', label: 'Metas', href: '/financial-goals', icon: Target },
      { id: 'investments', label: 'Investimentos', href: '/investments', icon: TrendingUp },
      { id: 'travel', label: 'Viagens e Lazer', href: '/travel', icon: Plane },
    ],
  },
  {
    title: 'Projetos',
    items: [
      { id: 'financial-planning', label: 'Planejamento Financeiro', href: '/planejamento-financeiro', icon: LineChart },
      { id: 'projetos-3d', label: 'Projetos 3D / 360°', href: '/projetos-3d', icon: Box },
      { id: 'renovations', label: 'Reformas', href: '/renovations', icon: Hammer },
    ],
  },
];

const accountItems: MenuItem[] = [
  { id: 'my-family', label: 'Minha família', href: '/family', icon: Users },
  { id: 'profile', label: 'Meu Perfil', href: '/profile', icon: UserRound },
  { id: 'settings', label: 'Configurações', href: '/settings', icon: Settings },
  { id: 'documentation', label: 'Documentação', href: '/documentation', icon: BookOpen },
];

const adminItems: MenuItem[] = [
  { id: 'admin-families', label: 'Gerenciar Famílias', href: '/admin/families', icon: Home },
  { id: 'admin-users', label: 'Gerenciar Usuários', href: '/admin/users', icon: Users },
  { id: 'admin-licenses', label: 'Gerenciar Licenças', href: '/admin/licenses', icon: Key },
  { id: 'admin-plans', label: 'Gestão de Planos', href: '/admin/plans', icon: CreditCard },
  { id: 'admin-payments', label: 'Gerenciar Pagamentos', href: '/admin/payments', icon: Landmark },
  { id: 'admin-diagnostics', label: 'Diagnóstico OAuth', href: '/admin/diagnostics', icon: Settings },
];

const DESKTOP_COLLAPSED_WIDTH = 'w-[4.75rem]';
const DESKTOP_EXPANDED_WIDTH = 'w-[17rem]';

function isRouteActive(pathname: string, href: string) {
  if (href === '/home') {
    return pathname === '/home' || pathname === '/' || pathname === '/preview';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  currentPath?: string;
}

export default function Sidebar({ mobileOpen, onMobileClose, currentPath }: SidebarProps = {}) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const effectivePath = currentPath || pathname;
  const { resolvedTheme, setTheme } = useTheme();

  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [branding, setBranding] = useState<{ logoUrl?: string; companyName?: string }>({});

  const isAdmin = (session?.user as any)?.role === 'admin' || (session?.user as any)?.role === 'ADMIN';

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);

      const storedState = window.localStorage.getItem('sidebar-expanded');
      if (mobile) {
        setIsOpen(mobileOpen ?? false);
      } else if (storedState === null) {
        setIsOpen(true);
      } else {
        setIsOpen(storedState === 'true');
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [mobileOpen]);

  // Sincronizar estado externo do menu mobile
  useEffect(() => {
    if (isMobile && mobileOpen !== undefined) {
      setIsOpen(mobileOpen);
    }
  }, [isMobile, mobileOpen]);

  useEffect(() => {
    if (!isMobile) {
      window.localStorage.setItem('sidebar-expanded', String(isOpen));
    }
  }, [isOpen, isMobile]);


  useEffect(() => {
    const loadBranding = () => {
      try {
        const saved = localStorage.getItem('branding-settings');
        setBranding(saved ? JSON.parse(saved) : {});
      } catch {
        setBranding({});
      }
    };

    loadBranding();
    window.addEventListener('branding-updated', loadBranding);
    return () => window.removeEventListener('branding-updated', loadBranding);
  }, []);

  useEffect(() => {
    const handleToggle = () => setIsOpen((prev) => !prev);
    window.addEventListener('toggle-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-sidebar', handleToggle);
  }, []);

  const visibleLabel = isOpen || isMobile;

  const allSections = useMemo(() => {
    const sections = [...mainSections];
    sections.push({ title: 'Conta', items: accountItems });
    if (isAdmin) {
      sections.push({ title: 'Administração', items: adminItems });
    }
    return sections;
  }, [isAdmin]);

  const closeMobileMenu = () => {
    if (isMobile) {
      setIsOpen(false);
      onMobileClose?.();
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const menuItemClass = (active: boolean) =>
    cn(
      'group/menu relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
      visibleLabel ? 'justify-start' : 'justify-center',
      active
        ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold shadow-[0_0_20px_rgba(16,185,129,0.45)] border border-emerald-400/30'
        : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
    );

  return (
    <>
      {isMobile && isOpen && (
        <button
          aria-label="Fechar menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          'z-50 flex h-screen flex-col border-r border-white/10 dark:border-emerald-500/10',
          'bg-[#060B10]/95 text-slate-200 backdrop-blur-2xl shadow-2xl transition-all duration-300 ease-out',
          isMobile
            ? cn(
                'fixed left-0 top-0 w-[20.5rem] max-w-[85vw] transform',
                isOpen ? 'translate-x-0' : '-translate-x-full'
              )
            : cn('sticky top-0', isOpen ? DESKTOP_EXPANDED_WIDTH : DESKTOP_COLLAPSED_WIDTH)
        )}
      >
        {/* Glow neon de fundo na sidebar */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-12 -top-12 h-44 w-44 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="absolute -right-16 bottom-16 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>

        {/* Topo com Logo Finanças Zen versão 1 (Texto estilizado em duas linhas com subtítulo) */}
        <div className="relative z-10 border-b border-white/5 px-4 pt-6 pb-5">
          <div className="flex flex-col items-center justify-center relative">
            {isMobile && (
              <button
                aria-label="Fechar menu lateral"
                onClick={closeMobileMenu}
                className="absolute right-0 top-0 rounded-xl border border-white/10 bg-slate-900/60 p-1.5 text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            <Link
              href="/home"
              onClick={closeMobileMenu}
              className="flex flex-col items-center group transition-transform duration-300 hover:scale-[1.02] text-center select-none"
            >
              {visibleLabel ? (
                <div className="flex flex-col items-center justify-center">
                  <span className="text-[26px] font-black tracking-tight text-white leading-none">
                    Finanças
                  </span>
                  <span className="text-[26px] font-black tracking-tight text-[#10b981] leading-tight mt-0.5">
                    Zen
                  </span>
                  <p className="text-[11.5px] font-medium text-slate-400 mt-1.5 tracking-tight">
                    Sua família no controle
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-1">
                  <span className="text-xl font-black text-white leading-none">F</span>
                  <span className="text-xl font-black text-[#10b981] leading-none mt-0.5">Z</span>
                </div>
              )}
            </Link>
          </div>
        </div>

        {/* Navegação */}
        <nav className="relative z-10 flex-1 space-y-4 overflow-y-auto px-3 py-3.5 custom-scrollbar">
          {allSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {visibleLabel && (
                <div className="px-3.5 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400/90">
                  {section.title}
                </div>
              )}

              {section.items.map((item, index) => {
                const Icon = item.icon;
                const active = isRouteActive(effectivePath, item.href);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      closeMobileMenu();
                      if (item.href === '/transactions') {
                        window.dispatchEvent(new CustomEvent('nav-transactions'));
                      }
                    }}
                    title={visibleLabel ? undefined : item.label}
                  >
                    <span
                      className={cn(
                        'group/menu relative flex items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                        visibleLabel ? 'justify-start' : 'justify-center',
                        active
                          ? 'bg-[#10b981] text-white font-semibold shadow-[0_0_22px_rgba(16,185,129,0.5)] border border-emerald-400/30'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-[18px] w-[18px] shrink-0 transition-colors',
                          active ? 'text-white' : 'text-slate-400 group-hover/menu:text-slate-200'
                        )}
                      />
                      {visibleLabel && <span className="truncate">{item.label}</span>}
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Rodapé da Sidebar - Perfil Carlos Horst e Ações */}
        <div className="relative z-10 border-t border-emerald-500/10 p-3 bg-[#04080D]/90">
          {visibleLabel ? (
            <div className="flex flex-col gap-2.5">
              {/* Card de Usuário com Foto de Família, Nome e Email */}
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-2.5 backdrop-blur-md hover:border-emerald-500/30 transition-colors cursor-pointer group">
                <img
                  src="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=100&h=100&fit=crop&crop=face"
                  alt="Carlos Horst"
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-emerald-500/40 group-hover:ring-emerald-400"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face';
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">
                    Carlos Horst
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    chorstson.sul@gmail.com
                  </p>
                </div>
                <span className="text-slate-400 text-xs">⌄</span>
              </div>

              {/* Botões Tema e Sair lado a lado */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 rounded-xl border-white/10 bg-slate-900/60 text-xs text-slate-300 hover:text-white hover:bg-slate-800 hover:border-emerald-500/30"
                  onClick={toggleTheme}
                >
                  <Sun className="h-3.5 w-3.5 mr-1.5 text-amber-400" />
                  Tema
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 rounded-xl border-white/10 bg-slate-900/60 text-xs text-slate-300 hover:text-rose-300 hover:bg-rose-950/20 hover:border-rose-500/30"
                  onClick={() => signOut({ callbackUrl: '/auth/signin' })}
                >
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  Sair
                </Button>
              </div>

              {/* Assinatura inferior Finanças Zen v2.0 */}
              <div className="text-center pt-1 pb-0.5 space-y-0.5 text-slate-500">
                <p className="text-[10px] font-semibold text-slate-400">
                  Finanças Zen v2.0
                </p>
                <p className="text-[9px] text-slate-500">
                  Construindo um futuro mais tranquilo ♡
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
                onClick={toggleTheme}
                title="Alternar Tema"
              >
                <Sun className="h-4 w-4 text-amber-400" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/30"
                onClick={() => signOut({ callbackUrl: '/auth/signin' })}
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Folhas tropicais decorativas neon no canto inferior esquerdo */}
        <div className="pointer-events-none absolute -bottom-4 -left-4 w-28 h-28 opacity-30 overflow-hidden">
          <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-emerald-500">
            <path d="M0 100 C20 60 60 40 100 0 C60 40 40 60 0 100 Z" fill="currentColor" />
            <path d="M0 80 C30 50 50 30 80 0 C50 40 30 60 0 80 Z" fill="#34D399" opacity="0.6" />
          </svg>
        </div>
      </aside>
    </>
  );
}
