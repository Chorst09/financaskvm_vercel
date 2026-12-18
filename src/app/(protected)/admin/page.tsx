'use client';

import { Pie3DShape } from "@/components/ui/chart-shapes-3d";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  Key,
  DollarSign,
  TrendingUp,
  UserCheck,
  UserX,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';
import { AdminMenu } from '@/components/admin/admin-menu';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { ShieldCheck } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  pendingUsers: number;
  suspendedUsers: number;
  totalLicenses: number;
  activeLicenses: number;
  expiredLicenses: number;
  totalRevenue: number;
  monthlyRevenue: number;
  expiringLicenses: number;
}

export default function AdminDashboardPage() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    pendingUsers: 0,
    suspendedUsers: 0,
    totalLicenses: 0,
    activeLicenses: 0,
    expiredLicenses: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    expiringLicenses: 0,
  });
  const [loading, setLoading] = useState(true);

  const role = (session?.user as { role?: string } | undefined)?.role;
  useEffect(() => {
    if (status === 'authenticated' && role === 'admin') void fetchStats();
  }, [status, role]);

  // Aguardar sessão carregar
  if (status === 'loading') {
    return (
      <div className="w-full px-6 py-8 space-y-6">
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Carregando...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Verificar se é admin
  if (!session?.user || (session?.user as any)?.role !== 'admin') {
    return (
      <div className="w-full px-6 py-8 space-y-6">
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-red-600">
              Acesso negado. Apenas administradores podem acessar esta página.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fetchStats = async () => {
    try {
      const [usersRes, licensesRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/licenses'),
      ]);

      if (usersRes.ok && licensesRes.ok) {
        const usersData = await usersRes.json();
        const licensesData = await licensesRes.json();

        const users = Array.isArray(usersData?.users) ? usersData.users : [];
        const licenses = Array.isArray(licensesData?.licenses) ? licensesData.licenses : [];

        // Calcular estatísticas
        const now = new Date();
        const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

        const totalRevenue = licenses
          .filter((l: any) => l.paymentStatus === 'paid')
          .reduce((sum: number, l: any) => sum + l.paymentAmount, 0);

        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const monthlyRevenue = licenses
          .filter((l: any) => {
            const date = new Date(l.createdAt);
            return (
              l.paymentStatus === 'paid' &&
              date.getMonth() === currentMonth &&
              date.getFullYear() === currentYear
            );
          })
          .reduce((sum: number, l: any) => sum + l.paymentAmount, 0);

        const expiringLicenses = licenses.filter((l: any) => {
          const expiryDate = new Date(l.expiryDate);
          return l.status === 'active' && expiryDate <= thirtyDaysFromNow;
        }).length;

        setStats({
          totalUsers: users.length,
          activeUsers: users.filter((u: any) => u.status === 'active').length,
          pendingUsers: users.filter((u: any) => u.status === 'pending').length,
          suspendedUsers: users.filter((u: any) => u.status === 'suspended').length,
          totalLicenses: licenses.length,
          activeLicenses: licenses.filter((l: any) => l.status === 'active').length,
          expiredLicenses: licenses.filter((l: any) => l.status === 'expired').length,
          totalRevenue,
          monthlyRevenue,
          expiringLicenses,
        });
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  // Dados para gráficos
  const userStatusData = [
    { name: 'Ativos', value: stats.activeUsers, color: '#10b981' },
    { name: 'Pendentes', value: stats.pendingUsers, color: '#f59e0b' },
    { name: 'Suspensos', value: stats.suspendedUsers, color: '#ef4444' },
  ];

  const licenseStatusData = [
    { name: 'Ativas', value: stats.activeLicenses, color: '#3b82f6' },
    { name: 'Expiradas', value: stats.expiredLicenses, color: '#ef4444' },
  ];

  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <ZenV2ModuleHeader
        title="Painel Administrativo"
        subtitle="Controle global de usuários, licenças ativas, faturamento e planos do SaaS"
        icon={ShieldCheck}
        iconColor="purple"
        badge="Master Admin"
      />

      {/* Admin Menu */}
      <div className="mb-2">
        <AdminMenu />
      </div>

      {/* Dashboard Content */}
      <div className="space-y-6">

      {/* Main Stats no Padrão V2 Neon */}
      <ZenV2KpiCards
        cards={[
          {
            title: 'Total de Usuários',
            value: stats.totalUsers.toString(),
            color: 'emerald',
            badge: `${stats.activeUsers} ativos`,
            badgePositive: true,
            icon: Users,
            footNote: `${stats.pendingUsers} pendentes | ${stats.suspendedUsers} suspensos`,
          },
          {
            title: 'Licenças Ativas',
            value: stats.activeLicenses.toString(),
            color: 'cyan',
            badge: `de ${stats.totalLicenses} emitidas`,
            badgePositive: true,
            icon: Key,
            footNote: `${stats.expiredLicenses} licenças expiradas`,
          },
          {
            title: 'Receita Total',
            value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalRevenue),
            color: 'purple',
            badge: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.monthlyRevenue),
            badgePositive: true,
            icon: DollarSign,
            footNote: 'Faturamento acumulado na plataforma',
          },
          {
            title: 'A Vencer em 30 Dias',
            value: stats.expiringLicenses.toString(),
            color: 'amber',
            badge: stats.expiringLicenses > 0 ? 'Atenção' : 'Tudo em dia',
            badgePositive: stats.expiringLicenses === 0,
            icon: AlertTriangle,
            footNote: 'Licenças próximas da renovação',
          },
        ]}
      />

      {/* Action Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-yellow-600" />
              Usuários Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">{stats.pendingUsers}</div>
            <p className="text-sm text-muted-foreground mb-4">
              Aguardando aprovação para acessar o sistema
            </p>
            <Link href="/admin/users">
              <Button className="w-full">Gerenciar Usuários</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-blue-600" />
              Licenças
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">{stats.totalLicenses}</div>
            <p className="text-sm text-muted-foreground mb-4">
              Total de licenças emitidas no sistema
            </p>
            <Link href="/admin/licenses">
              <Button className="w-full" variant="outline">
                Ver Licenças
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Receita Mensal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">
              {(Number(stats.monthlyRevenue) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Receita gerada no mês atual
            </p>
            <Button className="w-full" variant="outline" disabled>
              Ver Relatório
            </Button>
          </CardContent>
        </Card>
      </div>

      <ChartPanel3D title="Visão operacional" description="Contagens atuais de usuários e licenças. Cada coluna representa o indicador informado." unit="number" allowPie={false} data={[
        { name: 'Usuários ativos', value: stats.activeUsers, color: '#14b8a6' },
        { name: 'Usuários pendentes', value: stats.pendingUsers, color: '#f59e0b' },
        { name: 'Licenças ativas', value: stats.activeLicenses, color: '#0ea5e9' },
        { name: 'Licenças expiradas', value: stats.expiredLicenses, color: '#8b5cf6' },
      ]} />

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status dos Usuários</CardTitle>
          </CardHeader>
          <CardContent>
            {userStatusData.every((entry) => !entry.value) ? (
              <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
                Nenhum registro para exibir.
              </div>
            ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                  data={userStatusData.filter((entry) => entry.value > 0)}
                  cx="50%"
                  cy="45%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userStatusData.filter((entry) => entry.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend formatter={(value, entry: any) => `${value}: ${entry?.payload?.value ?? 0}`} />
              </PieChart>
            </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status das Licenças</CardTitle>
          </CardHeader>
          <CardContent>
            {licenseStatusData.every((entry) => !entry.value) ? (
              <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
                Nenhum registro para exibir.
              </div>
            ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                  data={licenseStatusData.filter((entry) => entry.value > 0)}
                  cx="50%"
                  cy="45%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {licenseStatusData.filter((entry) => entry.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend formatter={(value, entry: any) => `${value}: ${entry?.payload?.value ?? 0}`} />
              </PieChart>
            </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(stats.pendingUsers > 0 || stats.expiringLicenses > 0) && (
        <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
              <AlertTriangle className="h-5 w-5" />
              Ações Necessárias
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats.pendingUsers > 0 && (
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800/50 rounded-lg">
                <div>
                  <p className="font-medium">
                    {stats.pendingUsers} usuário(s) aguardando aprovação
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Revise e aprove novos cadastros
                  </p>
                </div>
                <Link href="/admin/users">
                  <Button size="sm">Revisar</Button>
                </Link>
              </div>
            )}
            {stats.expiringLicenses > 0 && (
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800/50 rounded-lg">
                <div>
                  <p className="font-medium">
                    {stats.expiringLicenses} licença(s) expirando em 30 dias
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Entre em contato com os usuários para renovação
                  </p>
                </div>
                <Link href="/admin/licenses">
                  <Button size="sm" variant="outline">
                    Ver Licenças
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      )}
      </div>
    </div>
  );
}
