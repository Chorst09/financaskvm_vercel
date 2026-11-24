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
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type MenuItem = {
  id: string;
  label: string;
  href: string;
  icon: any;
  gradient: string;
  shadow: string;
  badge?: string;
  badgeColor?: string;
  avatarImg?: string;
};

type MenuSection = {
  title: string;
  items: MenuItem[];
};

const mainSections: MenuSection[] = [
  {
    title: 'Visão Geral',
    items: [
      { id: 'home', label: 'Página Principal', href: '/home', icon: Home, gradient: 'from-emerald-400 to-teal-600', shadow: 'rgba(16,185,129,0.35)' },
      { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, gradient: 'from-cyan-400 to-blue-600', shadow: 'rgba(6,182,212,0.35)' },
      { id: 'analytics', label: 'Analytics', href: '/analytics', icon: BarChart3, gradient: 'from-purple-400 to-indigo-600', shadow: 'rgba(168,85,247,0.35)', badge: 'IA', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-400/30' },
      { id: 'monthly-analysis', label: 'Análise Mensal', href: '/monthly-analysis', icon: ClipboardCheck, gradient: 'from-teal-400 to-cyan-600', shadow: 'rgba(20,184,166,0.35)' },
      { id: 'previsto-vs-realizado', label: 'Previsto vs Realizado', href: '/previsto-vs-realizado', icon: GitCompare, gradient: 'from-amber-400 to-rose-500', shadow: 'rgba(245,158,11,0.35)' },
    ],
  },
  {
    title: 'Financeiro',
    items: [
      { id: 'forecasts', label: 'Previsões', href: '/forecasts', icon: TrendingUp, gradient: 'from-emerald-400 to-teal-600', shadow: 'rgba(16,185,129,0.35)', badge: 'PRO', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' },
      { id: 'transactions', label: 'Transações', href: '/transactions', icon: ArrowLeftRight, gradient: 'from-teal-400 to-emerald-600', shadow: 'rgba(20,184,166,0.35)' },
      { id: 'credit-cards', label: 'Cartões de Crédito', href: '/credit-cards', icon: CreditCard, gradient: 'from-rose-400 to-pink-600', shadow: 'rgba(244,63,94,0.35)' },
      { id: 'bank-accounts', label: 'Contas Bancárias', href: '/bank-accounts', icon: Landmark, gradient: 'from-blue-400 to-indigo-600', shadow: 'rgba(59,130,246,0.35)' },
      { id: 'interest-calculator', label: 'Cálculos de Juros', href: '/interest-calculator', icon: Calculator, gradient: 'from-amber-400 to-orange-600', shadow: 'rgba(245,158,11,0.35)' },
      { id: 'vehicles', label: 'Veículos', href: '/vehicles', icon: Car, gradient: 'from-orange-500 to-red-600', shadow: 'rgba(249,115,22,0.35)' },
    ],
  },
  {
    title: 'Planejamento',
    items: [
      { id: 'financial-goals', label: 'Metas', href: '/financial-goals', icon: Target, gradient: 'from-lime-400 to-emerald-600', shadow: 'rgba(132,204,22,0.35)' },
      { id: 'investments', label: 'Investimentos', href: '/investments', icon: TrendingUp, gradient: 'from-emerald-400 to-cyan-600', shadow: 'rgba(16,185,129,0.35)' },
      { id: 'travel', label: 'Viagens e Lazer', href: '/travel', icon: Plane, gradient: 'from-sky-400 to-blue-600', shadow: 'rgba(14,165,233,0.35)' },
    ],
  },
  {
    title: 'Projetos',
    items: [
      { id: 'financial-planning', label: 'Planejamento Financeiro', href: '/planejamento-financeiro', icon: LineChart, gradient: 'from-purple-400 to-fuchsia-600', shadow: 'rgba(168,85,247,0.35)' },
      { id: 'projetos-3d', label: 'Projetos 3D / 360°', href: '/projetos-3d', icon: Box, gradient: 'from-violet-500 to-indigo-700', shadow: 'rgba(139,92,246,0.4)', badge: '3D', badgeColor: 'bg-violet-500/25 text-violet-200 border-violet-400/40 shadow-[0_0_8px_rgba(139,92,246,0.5)]' },
      { id: 'renovations', label: 'Reformas', href: '/renovations', icon: Hammer, gradient: 'from-amber-400 to-yellow-600', shadow: 'rgba(245,158,11,0.35)' },
    ],
  },
];

const accountItems: MenuItem[] = [
  { id: 'my-family', label: 'Minha família', href: '/family', icon: Users, gradient: 'from-rose-400 to-amber-500', shadow: 'rgba(244,63,94,0.35)', avatarImg: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=100&h=100&fit=crop&crop=face' },
  { id: 'profile', label: 'Meu Perfil', href: '/profile', icon: UserRound, gradient: 'from-emerald-400 to-teal-600', shadow: 'rgba(16,185,129,0.35)' },
  { id: 'settings', label: 'Configurações', href: '/settings', icon: Settings, gradient: 'from-slate-400 to-zinc-600', shadow: 'rgba(148,163,184,0.35)' },
  { id: 'documentation', label: 'Documentação', href: '/documentation', icon: BookOpen, gradient: 'from-indigo-400 to-blue-600', shadow: 'rgba(99,102,241,0.35)', badge: 'DOC', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30' },
];

const adminItems: MenuItem[] = [
  { id: 'admin-families', label: 'Gerenciar Famílias', href: '/admin/families', icon: Home, gradient: 'from-amber-400 to-orange-600', shadow: 'rgba(245,158,11,0.35)' },
  { id: 'admin-users', label: 'Gerenciar Usuários', href: '/admin/users', icon: Users, gradient: 'from-cyan-400 to-blue-600', shadow: 'rgba(6,182,212,0.35)' },
  { id: 'admin-licenses', label: 'Gerenciar Licenças', href: '/admin/licenses', icon: Key, gradient: 'from-emerald-400 to-teal-600', shadow: 'rgba(16,185,129,0.35)' },
  { id: 'admin-plans', label: 'Gestão de Planos', href: '/admin/plans', icon: CreditCard, gradient: 'from-purple-400 to-pink-600', shadow: 'rgba(168,85,247,0.35)' },
  { id: 'admin-payments', label: 'Gerenciar Pagamentos', href: '/admin/payments', icon: Landmark, gradient: 'from-blue-400 to-indigo-600', shadow: 'rgba(59,130,246,0.35)' },
  { id: 'admin-diagnostics', label: 'Diagnóstico OAuth', href: '/admin/diagnostics', icon: Settings, gradient: 'from-slate-400 to-slate-600', shadow: 'rgba(148,163,184,0.35)' },
];

const DESKTOP_COLLAPSED_WIDTH = 'w-[4.75rem]';
const DESKTOP_EXPANDED_WIDTH = 'w-[17.5rem]';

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
    window.addEventListener('storage', loadBranding);
    return () => {
      window.removeEventListener('branding-updated', loadBranding);
      window.removeEventListener('storage', loadBranding);
    };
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
                branding?.logoUrl ? (
                  <div className="flex flex-col items-center justify-center relative py-1 px-1">
                    {/* Glow neon sutil atrás do logo aumentado */}
                    <div className="pointer-events-none absolute h-28 w-44 rounded-full bg-emerald-500/20 blur-2xl opacity-75 group-hover:opacity-100 transition-opacity" />
                    <img
                      src={branding.logoUrl}
                      alt={branding.companyName || "Logo"}
                      className="max-h-[118px] sm:max-h-[124px] max-w-[215px] w-auto h-auto object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-105"
                      onError={() => {
                        setBranding((prev) => ({ ...prev, logoUrl: undefined }));
                      }}
                    />
                    {branding.companyName && branding.companyName.trim() !== '' && branding.companyName !== 'Finanças Zen' && (
                      <span className="text-[11.5px] font-semibold text-slate-300 mt-2 tracking-tight truncate max-w-[210px]">
                        {branding.companyName}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center relative">
                    {/* Glow sutil atrás do Zen */}
                    <div className="pointer-events-none absolute top-4 h-12 w-28 rounded-full bg-emerald-500/20 blur-xl opacity-75 group-hover:opacity-100 transition-opacity" />
                    <span className="text-[26px] font-black tracking-tight text-white leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                      {branding?.companyName ? branding.companyName.split(' ')[0] : 'Finanças'}
                    </span>
                    <span className="text-[26px] font-black tracking-tight text-[#10b981] leading-tight mt-0.5 drop-shadow-[0_0_16px_rgba(16,185,129,0.7)] group-hover:drop-shadow-[0_0_22px_rgba(16,185,129,0.95)] transition-all">
                      {branding?.companyName && branding.companyName.split(' ').length > 1
                        ? branding.companyName.split(' ').slice(1).join(' ')
                        : (!branding?.companyName ? 'Zen' : '')}
                    </span>
                    <p className="text-[11.5px] font-medium text-slate-300 mt-1.5 tracking-tight flex items-center gap-1.5">
                      <span>Sua família no controle</span>
                      <span className="inline-block animate-pulse text-emerald-400">✨</span>
                    </p>
                  </div>
                )
              ) : (
                branding?.logoUrl ? (
                  <div className="flex flex-col items-center justify-center py-1">
                    <img
                      src={branding.logoUrl}
                      alt={branding.companyName || "Logo"}
                      className="h-12 w-12 object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
                      onError={() => {
                        setBranding((prev) => ({ ...prev, logoUrl: undefined }));
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-1">
                    <span className="text-xl font-black text-white leading-none">F</span>
                    <span className="text-xl font-black text-[#10b981] leading-none mt-0.5">Z</span>
                  </div>
                )
              )}
            </Link>
          </div>
        </div>

        {/* Navegação */}
        <nav className="relative z-10 flex-1 space-y-4 overflow-y-auto px-3 py-3.5 custom-scrollbar">
          {allSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {visibleLabel && (
                <div className="flex items-center gap-2 px-3 pt-3 pb-1 text-[10.5px] font-black uppercase tracking-widest text-slate-400/90 select-none">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  <span>{section.title}</span>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent ml-1" />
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
                    className="block"
                  >
                    <div
                      className={cn(
                        'group/menu relative flex items-center gap-2.5 overflow-hidden rounded-2xl px-2.5 py-2 text-sm font-medium transition-all duration-300',
                        visibleLabel ? 'justify-start' : 'justify-center',
                        active
                          ? 'bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-semibold shadow-[0_0_24px_rgba(16,185,129,0.5),inset_0_1px_1px_rgba(255,255,255,0.35)] border border-emerald-400/40 translate-x-1'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/60 hover:border-white/10 border border-transparent hover:translate-x-1 hover:shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
                      )}
                    >
                      {/* Glow de fundo sutil no hover */}
                      {!active && (
                        <div
                          className="pointer-events-none absolute -left-10 -top-10 h-24 w-24 rounded-full opacity-0 group-hover/menu:opacity-35 blur-xl transition-opacity duration-300"
                          style={{ backgroundColor: item.shadow }}
                        />
                      )}

                      {/* Squircle Icon / Imagem com Degradê Vibrante */}
                      <div
                        className={cn(
                          'relative h-8 w-8 rounded-xl shrink-0 flex items-center justify-center transition-all duration-300 overflow-hidden shadow-md',
                          active
                            ? 'bg-white/20 text-white shadow-[0_0_12px_rgba(255,255,255,0.4)] ring-1 ring-white/40'
                            : `bg-gradient-to-br ${item.gradient} text-white group-hover/menu:scale-110 group-hover/menu:rotate-2 group-hover/menu:shadow-[0_0_15px_${item.shadow}]`
                        )}
                      >
                        {item.avatarImg && !active ? (
                          <img
                            src={item.avatarImg}
                            alt={item.label}
                            className="h-full w-full object-cover rounded-xl"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0 transition-transform duration-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]',
                              active ? 'text-white' : 'text-white stroke-[2.2]'
                            )}
                          />
                        )}
                      </div>

                      {visibleLabel && (
                        <div className="flex-1 min-w-0 flex items-center justify-between gap-1.5">
                          <span
                            className={cn(
                              'truncate text-[13px] transition-colors duration-200',
                              active
                                ? 'text-white font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
                                : 'text-slate-300 group-hover/menu:text-white'
                            )}
                          >
                            {item.label}
                          </span>

                          {/* Badges e Indicadores */}
                          <div className="flex items-center gap-1 shrink-0">
                            {item.badge && (
                              <span
                                className={cn(
                                  'px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border shadow-sm transition-transform duration-200 group-hover/menu:scale-105',
                                  active
                                    ? 'bg-white/20 text-white border-white/30'
                                    : item.badgeColor || 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                                )}
                              >
                                {item.badge}
                              </span>
                            )}

                            {active ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_#ffffff] animate-pulse ml-0.5" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 text-slate-500 opacity-0 -translate-x-1 group-hover/menu:opacity-70 group-hover/menu:translate-x-0 transition-all duration-200" />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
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
              <Link
                href="/profile"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-2.5 backdrop-blur-md hover:border-emerald-500/40 hover:shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all duration-300 cursor-pointer group"
              >
                <div className="relative">
                  <img
                    src={session?.user?.image || "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=100&h=100&fit=crop&crop=face"}
                    alt={session?.user?.name || "Carlos Horst"}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-emerald-500/50 group-hover:ring-emerald-400 transition-all"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face';
                    }}
                  />
                  {/* Status dot Online */}
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-slate-950 shadow-[0_0_8px_#10b981]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {session?.user?.name || "Carlos Horst"}
                    </p>
                    <span className="px-1.5 py-0.2 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      PRO
                    </span>
                  </div>
                  <p className="truncate text-[10.5px] text-slate-400">
                    {session?.user?.email || "chorstson.sul@gmail.com"}
                  </p>
                </div>
                <ChevronRight className="text-slate-400 group-hover:text-emerald-400 transition-all group-hover:translate-x-0.5 h-4 w-4" />
              </Link>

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
