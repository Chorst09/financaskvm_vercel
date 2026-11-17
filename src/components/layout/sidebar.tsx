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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type MenuItem = {
  id: string;
  label: string;
  href: string;
  icon: typeof Home;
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
      { id: 'forecasts', label: 'Previsões', href: '/forecasts', icon: LineChart },
      { id: 'transactions', label: 'Transações', href: '/transactions', icon: CreditCard },
      { id: 'credit-cards', label: 'Cartões de Crédito', href: '/credit-cards', icon: CreditCard },
      { id: 'bank-accounts', label: 'Contas Bancárias', href: '/bank-accounts', icon: Landmark },
      { id: 'interest-calculator', label: 'Cálculos de Juros', href: '/interest-calculator', icon: Calculator },
      { id: 'vehicles', label: 'Veículos', href: '/vehicles', icon: Car },
    ],
  },
  {
    title: 'Planejamento',
    items: [
      { id: 'investments', label: 'Investimentos', href: '/investments', icon: TrendingUp },
      { id: 'financial-goals', label: 'Metas Financeiras', href: '/financial-goals', icon: Target },
      { id: 'travel', label: 'Viagens e Lazer', href: '/travel', icon: Plane },
    ],
  },
  {
    title: 'Projetos',
    items: [
      { id: 'financial-planning', label: 'Planejamento Financeiro', href: '/planejamento-financeiro', icon: TrendingUp },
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
const DESKTOP_EXPANDED_WIDTH = 'w-[20.5rem]';
const LOGO_BACKGROUND_SLIDES = [
  'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=400&fit=crop',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=400&fit=crop',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=400&fit=crop',
] as const;

function isRouteActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function Sidebar({ mobileOpen, onMobileClose }: SidebarProps = {}) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [currentLogoSlide, setCurrentLogoSlide] = useState(0);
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
    const timer = window.setInterval(() => {
      setCurrentLogoSlide((prev) => (prev + 1) % LOGO_BACKGROUND_SLIDES.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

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
      'group/menu relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3 py-2.5 text-sm font-medium transition-all duration-300',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
      visibleLabel ? 'justify-start' : 'justify-center',
      active
        ? 'border-primary/35 bg-gradient-to-r from-primary/25 via-primary/10 to-accent/10 text-foreground shadow-[0_8px_30px_-16px_hsl(var(--primary)/0.8)]'
        : 'border-transparent text-foreground/80 hover:border-primary/20 hover:bg-gradient-to-r hover:from-primary/10 hover:to-transparent hover:text-foreground'
    );

  return (
    <>
      {isMobile && isOpen && (
        <button
          aria-label="Fechar menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          'z-50 flex h-screen flex-col border-r border-white/20 dark:border-slate-800/70',
          'bg-[linear-gradient(180deg,rgba(255,255,255,0.95)_0%,rgba(241,245,249,0.88)_100%)]',
          'dark:bg-[linear-gradient(180deg,rgba(2,6,23,0.95)_0%,rgba(15,23,42,0.9)_100%)]',
          'backdrop-blur-xl shadow-2xl transition-all duration-300 ease-out',
          isMobile
            ? cn(
                'fixed left-0 top-0 w-[20.5rem] max-w-[85vw] transform',
                isOpen ? 'translate-x-0' : '-translate-x-full'
              )
            : cn('sticky top-0', isOpen ? DESKTOP_EXPANDED_WIDTH : DESKTOP_COLLAPSED_WIDTH)
        )}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-16 top-8 h-36 w-36 rounded-full bg-cyan-400/20 blur-3xl dark:bg-cyan-500/20" />
          <div className="absolute -right-20 bottom-20 h-44 w-44 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/20" />
        </div>

        <div className="relative z-10 border-b border-white/20 px-3 py-4 dark:border-slate-800/70">
          <div className={cn('flex items-center', visibleLabel ? 'gap-3' : 'justify-center')}>
            <Link
              href="/home"
              onClick={closeMobileMenu}
              className={cn(
                'group/logo relative flex min-w-0 items-center overflow-hidden rounded-2xl border border-white/30 bg-white/40 p-2 shadow-lg backdrop-blur',
                'dark:border-slate-700/80 dark:bg-slate-900/60',
                visibleLabel ? 'min-h-[11rem] flex-1 justify-center' : 'h-12 w-12 justify-center'
              )}
            >
              <div className="pointer-events-none absolute inset-0">
                {LOGO_BACKGROUND_SLIDES.map((slide, index) => (
                  <div
                    key={`${slide}-${index}`}
                    className={cn(
                      'absolute inset-0 transition-opacity duration-1000',
                      index === currentLogoSlide ? 'opacity-100' : 'opacity-0'
                    )}
                    style={{
                      backgroundImage: `linear-gradient(rgba(2, 6, 23, 0.55), rgba(2, 6, 23, 0.55)), url(${slide})`,
                      backgroundPosition: 'center',
                      backgroundSize: 'cover',
                    }}
                  />
                ))}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(125,211,252,0.35),transparent_45%)]" />
              </div>

              <div className={cn('relative z-10 mx-auto flex items-center justify-center', visibleLabel ? 'h-[9.6rem] w-[9.6rem]' : 'h-8 w-8')}>
                {branding.logoUrl ? (
                  <img
                    src={branding.logoUrl}
                    alt="Logo"
                    className={cn('h-full w-full object-contain', visibleLabel && 'scale-[1.2]')}
                    onError={(event) => {
                      (event.target as HTMLImageElement).src = '/logo.svg';
                    }}
                  />
                ) : (
                  <img src="/logo.svg" alt="Finanças Zen" className={cn('h-full w-full object-contain', visibleLabel && 'scale-[1.2]')} />
                )}
              </div>
            </Link>

            <button
              aria-label={isMobile ? "Fechar menu lateral" : "Alternar menu lateral"}
              onClick={() => {
                if (isMobile) {
                  closeMobileMenu();
                } else {
                  setIsOpen((prev) => !prev);
                }
              }}
              className="rounded-xl border border-white/30 bg-white/50 p-2 text-foreground transition-all duration-300 hover:scale-105 hover:bg-white/70 dark:border-slate-700/80 dark:bg-slate-900/60 dark:hover:bg-slate-900"
            >
              {isMobile ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <nav className="relative z-10 flex-1 space-y-4 overflow-y-auto px-2 py-3 custom-scrollbar">
          {allSections.map((section) => (
            <div key={section.title} className="space-y-1.5">
              {visibleLabel && (
                <div className="px-2 pt-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
                  {section.title}
                </div>
              )}

              {section.items.map((item, index) => {
                const Icon = item.icon;
                const active = isRouteActive(pathname, item.href);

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
                      className={menuItemClass(active)}
                      style={{ transitionDelay: `${Math.min(index, 6) * 30}ms` }}
                    >
                      <span
                        className={cn(
                          'absolute left-0 top-2 h-[65%] w-1 rounded-r-full transition-all duration-300',
                          active ? 'bg-gradient-to-b from-cyan-400 to-indigo-500 opacity-100' : 'opacity-0 group-hover/menu:opacity-70'
                        )}
                      />
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-all duration-300',
                          active ? 'text-primary' : 'text-foreground/70 group-hover/menu:text-foreground'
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

        <div className="relative z-10 border-t border-white/20 p-3 dark:border-slate-800/70">
          {visibleLabel && session?.user && (
            <div className="mb-3 rounded-2xl border border-white/35 bg-white/45 p-3 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/60">
              <p className="truncate text-sm font-semibold text-foreground">{session.user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{session.user.email}</p>
            </div>
          )}

          <div className={cn('grid gap-2', visibleLabel ? 'grid-cols-2' : 'grid-cols-1')}>
            <Button
              variant="outline"
              className={cn(
                'rounded-xl border-white/30 bg-white/45 text-foreground backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/70',
                'dark:border-slate-700 dark:bg-slate-900/65 dark:hover:bg-slate-900',
                !visibleLabel && 'col-span-1'
              )}
              onClick={toggleTheme}
            >
              {mounted && resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {visibleLabel && <span className="truncate">Tema</span>}
            </Button>

            <Button
              variant="outline"
              className={cn(
                'rounded-xl border-white/30 bg-white/45 text-foreground backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/70',
                'dark:border-slate-700 dark:bg-slate-900/65 dark:hover:bg-slate-900',
                !visibleLabel && 'col-span-1'
              )}
              onClick={() => signOut({ callbackUrl: '/auth/signin' })}
            >
              <LogOut className="h-4 w-4" />
              {visibleLabel && <span className="truncate">Sair</span>}
            </Button>
          </div>

          {visibleLabel && (
            <div className="mt-3 flex items-center justify-center gap-2 text-[0.72rem] text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Carlos Horst</span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
