
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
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
import { Home, LayoutDashboard, List, Target, Package2, Settings, CreditCard as CreditCardIcon, Landmark as BankIcon, Car, AreaChart, BarChart3, ClipboardCheck, LineChart, Plane, Hammer, Shield, Users, Key } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SimpleThemeToggle } from '@/components/theme/theme-toggle';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';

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
  { href: '/vehicles', label: 'Veículos', icon: Car },
];

const adminItems = [
  { href: '/admin/users', label: 'Gerenciar Usuários', icon: Users },
  { href: '/admin/licenses', label: 'Gerenciar Licenças', icon: Key },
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
      <Collapsible defaultOpen className="group/collapsible">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className={cn("w-full justify-between gap-2", !open && "justify-center", isMobile && "justify-between")}>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-orange-500" />
              <span className={cn(!open && "hidden", isMobile && "inline-block")}>Administração</span>
            </div>
            <ChevronDown className={cn("h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180", !open && "hidden", isMobile && "inline-block")} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-1 pt-2">
          {adminItems.map((item) => (
            <Link key={item.href} href={item.href} onClick={onLinkClick}>
              <Button
                variant={pathname === item.href ? "secondary" : "ghost"}
                className={cn("w-full justify-start gap-2 pl-8", !open && "justify-center pl-2", isMobile && "justify-start pl-8")}
                size="sm"
              >
                <item.icon className="h-4 w-4" />
                <span className={cn(!open && "hidden", isMobile && "inline-block")}>{item.label}</span>
              </Button>
            </Link>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { open, isMobile, setOpenMobile }
    = useSidebar();

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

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
            Finanças em Mãos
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
                  className="justify-start"
                >
                  <item.icon className="h-5 w-5" />
                  <span className={cn(!open && "hidden", isMobile && "inline-block")}>{item.label}</span>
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
          <Button variant="ghost" className={cn("w-full justify-start gap-2", !open && "justify-center", isMobile && "justify-start")}>
            <Settings className="h-5 w-5" />
            <span className={cn(!open && "hidden", isMobile && "inline-block")}>Configurações</span>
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
        )}
        >
          Carlos Horst®
        </div>
      </SidebarFooter>
    </>
  );
}
