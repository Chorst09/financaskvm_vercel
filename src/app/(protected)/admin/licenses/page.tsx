'use client';

import { Bar3DShape, Pie3DShape } from "@/components/ui/chart-shapes-3d";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Key, Loader2, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface License {
  id: string;
  licenseKey: string;
  status: string;
  startDate: string;
  expiryDate: string;
  paymentStatus: string;
  user: {
    name: string;
    email: string;
  };
  plan: {
    displayName: string;
  };
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface Plan {
  id: string;
  displayName: string;
  price: number;
}

export default function AdminLicensesPage() {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchLicenses();
    fetchUsers();
    fetchPlans();
  }, []);

  const fetchLicenses = async () => {
    try {
      const response = await fetch('/api/admin/licenses');
      const data = await response.json();
      setLicenses(Array.isArray(data?.licenses) ? data.licenses : []);
    } catch (error) {
      console.error('Erro ao carregar licenças:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      setUsers(Array.isArray(data?.users) ? data.users : []);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/license-plans');
      const data = await response.json();
      setPlans(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
    }
  };

  const handleCreateLicense = async () => {
    if (!selectedUser || !selectedPlan) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Selecione um usuário e um plano',
      });
      return;
    }

    setCreating(true);
    try {
      const response = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser,
          planId: selectedPlan,
        }),
      });

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: 'Licença criada com sucesso',
        });
        setOpen(false);
        setSelectedUser('');
        setSelectedPlan('');
        fetchLicenses();
      } else {
        throw new Error('Erro ao criar licença');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível criar a licença',
      });
    } finally {
      setCreating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'outline',
      active: 'default',
      expired: 'destructive',
      cancelled: 'secondary',
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  // Calcular estatísticas
  const getStatistics = () => {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const active = licenses.filter(l => l.status === 'active').length;
    const expired = licenses.filter(l => l.status === 'expired').length;
    const expiringSoon = licenses.filter(l => {
      const expiryDate = new Date(l.expiryDate);
      return l.status === 'active' && expiryDate <= thirtyDaysFromNow && expiryDate > now;
    }).length;
    const pending = licenses.filter(l => l.status === 'pending').length;

    return { active, expired, expiringSoon, pending, total: licenses.length };
  };

  const stats = getStatistics();

  // Dados para o gráfico de pizza
  const pieData = [
    { name: 'Ativas', value: stats.active, color: '#22c55e' },
    { name: 'A Vencer (30 dias)', value: stats.expiringSoon, color: '#f59e0b' },
    { name: 'Expiradas', value: stats.expired, color: '#ef4444' },
    { name: 'Pendentes', value: stats.pending, color: '#6b7280' },
  ].filter(item => item.value > 0);

  // Dados para o gráfico de barras
  const barData = [
    { name: 'Ativas', value: stats.active, fill: '#22c55e' },
    { name: 'A Vencer', value: stats.expiringSoon, fill: '#f59e0b' },
    { name: 'Expiradas', value: stats.expired, fill: '#ef4444' },
    { name: 'Pendentes', value: stats.pending, fill: '#6b7280' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gerenciar Licenças</h1>
          <p className="text-muted-foreground">Crie e gerencie licenças de usuários</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nova Licença
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Nova Licença</DialogTitle>
              <DialogDescription>
                Selecione um usuário e um plano para criar uma nova licença
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Usuário</Label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Plano</Label>
                <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um plano" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.displayName} - R$ {plan.price.toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateLicense} disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Criando...
                  </>
                ) : (
                  'Criar Licença'
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">Licenças Ativas</CardTitle>
            <div className="p-2 bg-green-500 rounded-full">
              <CheckCircle className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.active}</div>
            <p className="text-xs text-green-600 dark:text-green-400">
              {((stats.active / stats.total) * 100 || 0).toFixed(1)}% do total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-800 dark:text-orange-200">A Vencer (30 dias)</CardTitle>
            <div className="p-2 bg-orange-500 rounded-full">
              <AlertTriangle className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">{stats.expiringSoon}</div>
            <p className="text-xs text-orange-600 dark:text-orange-400">
              Requerem atenção em breve
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800 dark:text-red-200">Licenças Expiradas</CardTitle>
            <div className="p-2 bg-red-500 rounded-full">
              <XCircle className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">{stats.expired}</div>
            <p className="text-xs text-red-600 dark:text-red-400">
              {((stats.expired / stats.total) * 100 || 0).toFixed(1)}% do total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">Total de Licenças</CardTitle>
            <div className="p-2 bg-blue-500 rounded-full">
              <Key className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{stats.total}</div>
            <p className="text-xs text-blue-600 dark:text-blue-400">
              Todas as licenças cadastradas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="text-purple-800 dark:text-purple-200 flex items-center gap-2">
              <div className="p-2 bg-purple-500 rounded-full">
                <Key className="h-4 w-4 text-white" />
              </div>
              Distribuição de Licenças
            </CardTitle>
            <CardDescription className="text-purple-600 dark:text-purple-400">Visão geral por status</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-purple-600 dark:text-purple-400">
                Nenhuma licença para exibir
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="text-indigo-800 dark:text-indigo-200 flex items-center gap-2">
              <div className="p-2 bg-indigo-500 rounded-full">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
              Comparativo de Status
            </CardTitle>
            <CardDescription className="text-indigo-600 dark:text-indigo-400">Quantidade por categoria</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.total > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" className="text-indigo-700 dark:text-indigo-300" />
                  <YAxis className="text-indigo-700 dark:text-indigo-300" />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(99, 102, 241, 0.1)',
                      border: '1px solid rgba(99, 102, 241, 0.3)',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar shape={<Bar3DShape />} isAnimationActive={false} activeBar={<Bar3DShape />} dataKey="value" radius={[8, 8, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-indigo-600 dark:text-indigo-400">
                Nenhuma licença para exibir
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-l-4 border-l-teal-500 bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20 shadow-lg hover:shadow-xl transition-shadow">
        <CardHeader>
          <CardTitle className="text-teal-800 dark:text-teal-200 flex items-center gap-2">
            <div className="p-2 bg-teal-500 rounded-full">
              <Clock className="h-4 w-4 text-white" />
            </div>
            Licenças Cadastradas
          </CardTitle>
          <CardDescription className="text-teal-600 dark:text-teal-400">
            Total de {licenses.length} licença(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {licenses.length === 0 ? (
              <p className="text-center text-teal-600 dark:text-teal-400 py-8">
                Nenhuma licença encontrada
              </p>
            ) : (
              licenses.map((license) => {
                // Definir cores baseadas no status
                const getCardStyling = (status: string) => {
                  switch (status) {
                    case 'active':
                      return 'border-l-4 border-l-green-500 bg-gradient-to-r from-green-50 to-white dark:from-green-900/10 dark:to-gray-900/50';
                    case 'expired':
                      return 'border-l-4 border-l-red-500 bg-gradient-to-r from-red-50 to-white dark:from-red-900/10 dark:to-gray-900/50';
                    case 'pending':
                      return 'border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-yellow-900/10 dark:to-gray-900/50';
                    default:
                      return 'border-l-4 border-l-gray-500 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900/10 dark:to-gray-900/50';
                  }
                };

                return (
                  <div
                    key={license.id}
                    className={`flex items-center justify-between p-4 border rounded-lg transition-all hover:shadow-md ${getCardStyling(license.status)}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Key className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        <code className="text-sm font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200">
                          {license.licenseKey}
                        </code>
                        {getStatusBadge(license.status)}
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{license.user.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{license.user.email}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${
                            license.status === 'active' ? 'bg-green-500' :
                            license.status === 'pending' ? 'bg-yellow-500' :
                            license.status === 'expired' ? 'bg-red-500' : 'bg-gray-500'
                          }`}></span>
                          Plano: {license.plan.displayName}
                        </span>
                        {' • '}
                        Expira em: {new Date(license.expiryDate).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={license.paymentStatus === 'paid' ? 'default' : 'outline'}
                        className={license.paymentStatus === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : ''}
                      >
                        {license.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
