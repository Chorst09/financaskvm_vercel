
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Home, LayoutDashboard, List, Target, Package2, Settings, CreditCard as CreditCardIcon, CreditCard, Landmark as BankIcon, Car, AreaChart, BarChart3, ClipboardCheck, LineChart, Plane, Hammer, Shield, Users, Key, Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SimpleThemeToggle } from '@/components/theme/theme-toggle';
import { useBrandingSettings } from '@/hooks/useBrandingSettings';


const navItems = [
  { href: '/', label: 'Página Principal', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transações', icon: List },
  { href: '/forecasts', label: 'Previsões', icon: AreaChart },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/monthly-analysis', label: 'Análise Mensal', icon: ClipboardCheck },
  { href: '/previsto-vs-realizado', label: 'Previsto x Realizado', icon: LineChart },
  { href: '/investments', label: 'Investimentos', icon: Target },
  { href: '/financial-goals', label: 'Metas Financeiras', icon: Target },
  { href: '/renovations', label: 'Reformas', icon: Hammer },
  { href: '/travel', label: 'Viagens e Lazer', icon: Plane },
  { href: '/credit-cards', label: 'Cartões de Crédito', icon: CreditCardIcon },
  { href: '/bank-accounts', label: 'Contas Bancárias', icon: BankIcon },
  { href: '/interest-calculator', label: 'Cálculos de Juros', icon: Calculator },
  { href: '/vehicles', label: 'Veículos', icon: Car },
  { href: '/debug-data', label: '🔧 Debug Dados', icon: Settings },
];

const adminItems = [
  { href: '/admin/users', label: 'Gerenciar Usuários', icon: Users },
  { href: '/admin/licenses', label: 'Gerenciar Licenças', icon: Key },
  { href: '/admin/plans', label: 'Gestão de Planos', icon: CreditCard },
  { href: '/admin/diagnostics', label: 'Diagnóstico OAuth', icon: Settings },
];

function AdminMenu({ onLinkClick }: { onLinkClick: () => void }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { open, isMobile } = useSidebar();
  
  // Debug: verificar sessão
  console.log('AdminMenu - Session:', session);
  console.log('AdminMenu - User role:', (session?.user as any)?.role);
  
  // Só mostra para admins
  if (!session?.user || (session.user as any).role !== 'admin') {
    console.log('AdminMenu - Não é admin, ocultando menu');
    return null;
  }
  
  console.log('AdminMenu - É admin, mostrando menu');

  return (
    <>
      <Separator className="my-2" />
      <div className="space-y-1">
        <div className="px-2 py-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-orange-500">
            <Shield className="h-4 w-4" />
            <span className={cn(!open && "hidden", isMobile && "inline-block", "whitespace-nowrap")}>Administração</span>
          </div>
        </div>
        {adminItems.map((item) => (
          <Link key={item.href} href={item.href} onClick={onLinkClick}>
            <Button
              variant={pathname === item.href ? "secondary" : "ghost"}
              className={cn("w-full justify-start gap-2 min-w-0", !open && "justify-center", isMobile && "justify-start")}
              size="sm"
            >
              <item.icon className="h-4 w-4" />
              <span className={cn(!open && "hidden", isMobile && "inline-block", "whitespace-nowrap")}>{item.label}</span>
            </Button>
          </Link>
        ))}
      </div>
    </>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { open, isMobile, setOpenMobile } = useSidebar();
  const { branding, isLoading } = useBrandingSettings();
  const [mounted, setMounted] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setMounted(true);
    
    // Escutar evento de atualização de branding
    const handleBrandingUpdate = () => {
      setRefreshKey(prev => prev + 1);
    };
    
    window.addEventListener('branding-updated', handleBrandingUpdate);
    return () => window.removeEventListener('branding-updated', handleBrandingUpdate);
  }, []);

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  // Show default logo while loading
  if (!mounted || isLoading) {
    return (
      <>
        <SidebarHeader className="p-4">
          <Link href="/" className="flex items-center gap-2" onClick={handleLinkClick}>
            <Package2 className="h-8 w-8 text-primary" />
            <h1 className={cn(
              "font-headline text-xl font-semibold text-primary",
              !open && "hidden",
              isMobile && "block"
            )}>
              Finanças Zen
            </h1>
          </Link>
        </SidebarHeader>
        <Separator />
        <SidebarContent className="p-2">
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} onClick={handleLinkClick}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="justify-start w-full min-w-0"
                  >
                    <item.icon className="h-5 w-5" />
                    <span className={cn(!open && "hidden", isMobile && "inline-block", "whitespace-nowrap")}>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <Separator />
        <SidebarFooter className="p-4 mt-auto">
          <AdminMenu onLinkClick={handleLinkClick} />
          <Link href="/settings" onClick={handleLinkClick}>
            <Button variant="ghost" className={cn("w-full justify-start gap-2 min-w-0", !open && "justify-center", isMobile && "justify-start")}>
              <Settings className="h-5 w-5" />
              <span className={cn(!open && "hidden", isMobile && "inline-block", "whitespace-nowrap")}>Configurações</span>
            </Button>
          </Link>
          <Separator className="my-2" />
          <div className="flex items-center justify-center">
            <SimpleThemeToggle />
          </div>
          <div className={cn(
            "pt-4 text-center text-xs text-muted-foreground",
            !open && "hidden",
            isMobile && "block"
          )}>
            Carlos Horst®
          </div>
        </SidebarFooter>
      </>
    );
  }

  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2" onClick={handleLinkClick}>
          {branding.logoUrl ? (
            <div className="relative w-8 h-8 flex-shrink-0">
              <Image
                src={branding.logoUrl}
                alt="Logo"
                fill
                className="object-contain"
              />
            </div>
          ) : (
            <>
              <Package2 className="h-8 w-8 text-primary" />
              <h1 className={cn(
                "font-headline text-xl font-semibold text-primary",
                !open && "hidden",
                isMobile && "block"
              )}>
                {branding.companyName || 'Finanças Zen'}
              </h1>
            </>
          )}
        </Link>
      </SidebarHeader>
      <Separator />
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} onClick={handleLinkClick}>
                <SidebarMenuButton
                  isActive={pathname === item.href}
                  tooltip={item.label}
                  className="justify-start w-full min-w-0"
                >
                  <item.icon className="h-5 w-5" />
                  <span className={cn(!open && "hidden", isMobile && "inline-block", "whitespace-nowrap")}>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <Separator />
      <SidebarFooter className="p-4 mt-auto">
        {/* Menu Administração - Só para admins */}
        <AdminMenu onLinkClick={handleLinkClick} />
        <Link href="/settings" onClick={handleLinkClick}>
          <Button variant="ghost" className={cn("w-full justify-start gap-2 min-w-0", !open && "justify-center", isMobile && "justify-start")}>
            <Settings className="h-5 w-5" />
            <span className={cn(!open && "hidden", isMobile && "inline-block", "whitespace-nowrap")}>Configurações</span>
          </Button>
        </Link>

        <Separator className="my-2" />

        <div className="flex items-center justify-center">
          <SimpleThemeToggle />
        </div>

        <div className={cn(
          "pt-4 text-center text-xs text-muted-foreground",
          !open && "hidden",
          isMobile && "block"
        )}>
          Carlos Horst®
        </div>
      </SidebarFooter>
    </>
  );
}
