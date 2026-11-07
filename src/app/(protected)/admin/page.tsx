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
    <div className="w-full px-6 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">ADMINISTRAÇÃO</h1>
        <p className="text-muted-foreground mt-2">
          Painel de controle administrativo
        </p>
      </div>

      {/* Admin Menu */}
      <div className="mb-8">
        <AdminMenu />
      </div>

      {/* Dashboard Content */}
      <div className="space-y-6">

      {/* Main Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.activeUsers} ativos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Licenças Ativas</CardTitle>
            <Key className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeLicenses}</div>
            <p className="text-xs text-muted-foreground mt-1">
              de {stats.totalLicenses} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {stats.totalRevenue.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              R$ {stats.monthlyRevenue.toFixed(2)} este mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expirando em 30 dias</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.expiringLicenses}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Licenças a renovar
            </p>
          </CardContent>
        </Card>
      </div>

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
              R$ {stats.monthlyRevenue.toFixed(2)}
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
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                  data={userStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status das Licenças</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                  data={licenseStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {licenseStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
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
