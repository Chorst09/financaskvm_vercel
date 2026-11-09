'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Users,
  Key,
  CreditCard,
  Wallet,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
  {
    label: 'Gerenciar Famílias',
    href: '/admin/families',
    icon: Users,
  },
  {
    label: 'Gerenciar Usuários',
    href: '/admin/users',
    icon: Users,
  },
  {
    label: 'Gerenciar Licenças',
    href: '/admin/licenses',
    icon: Key,
  },
  {
    label: 'Gestão de Planos',
    href: '/admin/plans',
    icon: CreditCard,
  },
  {
    label: 'Gerenciar Pagamentos',
    href: '/admin/payments',
    icon: Wallet,
  },
  {
    label: 'Diagnóstico OAuth',
    href: '/admin/diagnostics',
    icon: Settings,
  },
];

export function AdminMenu() {
  const pathname = usePathname();

  return (
    <div className="space-y-2">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
              isActive
                ? 'bg-red-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
