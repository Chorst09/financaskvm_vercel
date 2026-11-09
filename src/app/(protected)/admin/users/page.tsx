'use client';

import { Bar3DShape, Pie3DShape } from "@/components/ui/chart-shapes-3d";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useSession } from 'next-auth/react';
import { Check, X, Loader2, UserCheck, UserX, AlertTriangle, Clock, Trash2, Plus, Edit, Eye, EyeOff } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface User {
  id: string;
  name: string;
  email: string;
  status: string;
  licenseStatus: string;
  role: string;
  createdAt: string;
  familyRole?: 'ADMIN' | 'MEMBER' | null;
  family?: { id: string; name: string } | null;
}

interface UserFormData {
  name: string;
  email: string;
  password: string;
  role: string;
  status: string;
  licenseStatus: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    name: '',
    email: '',
    password: '',
    role: 'user',
    status: 'active',
    licenseStatus: 'trial'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const { toast } = useToast();
  const { data: session, update } = useSession();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível carregar os usuários',
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      status: 'active',
      licenseStatus: 'trial'
    });
    setEditingUser(null);
    setShowPassword(false);
  };

  const openAddDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (user: User) => {
    setFormData({
      name: user.name,
      email: user.email,
      password: '', // Não preencher senha ao editar
      role: user.role,
      status: user.status,
      licenseStatus: user.licenseStatus
    });
    setEditingUser(user);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const url = editingUser ? `/api/admin/users/${editingUser.id}` : '/api/admin/users';
      const method = editingUser ? 'PUT' : 'POST';
      
      // Para edição, só enviar senha se foi preenchida
      const payload = editingUser && !formData.password 
        ? { ...formData, password: undefined }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        // Verificar se a role foi alterada
        const roleChanged = editingUser && formData.role !== editingUser.role;
        const becameAdmin = roleChanged && formData.role === 'admin';
        const isCurrentUser = editingUser && session?.user?.email === editingUser.email;
        
        toast({
          title: 'Sucesso',
          description: editingUser ? 'Usuário atualizado com sucesso' : 'Usuário criado com sucesso',
        });
        
        // Se o usuário estiver editando a si mesmo e virou admin, atualizar a sessão
        if (isCurrentUser && becameAdmin) {
          toast({
            title: '✅ Você agora é Admin!',
            description: 'Atualizando sessão e recarregando página...',
            duration: 3000,
          });
          
          // Atualizar a sessão
          await update();
          
          // Aguardar um pouco e recarregar a página
          setTimeout(() => {
            window.location.reload();
          }, 1500);
          return;
        }
        
        // Se o usuário estiver editando a si mesmo (mas não virou admin), atualizar a sessão
        if (isCurrentUser && roleChanged) {
          await update();
          setTimeout(() => {
            window.location.reload();
          }, 500);
          return;
        }
        
        // Se outro usuário foi promovido a admin
        if (becameAdmin && !isCurrentUser) {
          toast({
            title: '⚠️ Importante',
            description: 'O usuário promovido a admin precisará fazer logout e login novamente para ver o menu Administração.',
            duration: 8000,
          });
        }
        
        setIsDialogOpen(false);
        resetForm();
        fetchUsers();
      } else {
        throw new Error(result.error || 'Erro ao salvar usuário');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Erro ao salvar usuário',
      });
    } finally {
      setFormLoading(false);
    }
  };

  const handleApprove = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'active' }),
      });

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: 'Usuário aprovado com sucesso',
        });
        fetchUsers();
      } else {
        throw new Error('Erro ao aprovar usuário');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível aprovar o usuário',
      });
    }
  };

  const handleSuspend = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'suspended' }),
      });

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: 'Usuário suspenso com sucesso',
        });
        fetchUsers();
      } else {
        throw new Error('Erro ao suspender usuário');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível suspender o usuário',
      });
    }
  };

  const handleReject = async (userId: string) => {
    console.log('Reprovando usuário:', userId);
    
    if (!confirm('Tem certeza que deseja reprovar este usuário? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      console.log('Fazendo requisição para reprovar usuário...');
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' }),
      });

      console.log('Resposta da API:', response.status);

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: 'Usuário reprovado com sucesso',
        });
        fetchUsers();
      } else {
        const errorData = await response.json();
        console.error('Erro da API:', errorData);
        throw new Error(errorData.error || 'Erro ao reprovar usuário');
      }
    } catch (error) {
      console.error('Erro ao reprovar:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Não foi possível reprovar o usuário',
      });
    }
  };



  const handleDelete = async (userId: string) => {
    console.log('Excluindo usuário:', userId);
    
    if (!confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita e todos os dados do usuário serão perdidos.')) {
      return;
    }

    try {
      console.log('Fazendo requisição para excluir usuário...');
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      console.log('Resposta da API:', response.status);

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: 'Usuário excluído com sucesso',
        });
        fetchUsers();
      } else {
        const errorData = await response.json();
        console.error('Erro da API:', errorData);
        throw new Error(errorData.error || 'Erro ao excluir usuário');
      }
    } catch (error) {
      console.error('Erro ao excluir:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Não foi possível excluir o usuário',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'outline',
      active: 'default',
      suspended: 'destructive',
      rejected: 'destructive',
    };
    
    const labels: Record<string, string> = {
      pending: 'Pendente',
      active: 'Ativo',
      suspended: 'Suspenso',
      rejected: 'Reprovado',
    };
    
    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>;
  };

  // Calcular estatísticas
  const getStatistics = () => {
    const active = users.filter(u => u.status === 'active').length;
    const suspended = users.filter(u => u.status === 'suspended').length;
    const pending = users.filter(u => u.status === 'pending').length;
    const rejected = users.filter(u => u.status === 'rejected').length;
    const expiredLicense = users.filter(u => u.licenseStatus === 'expired').length;
    const trialUsers = users.filter(u => u.licenseStatus === 'trial').length;
    const activeLicense = users.filter(u => u.licenseStatus === 'active').length;

    return { 
      active, 
      suspended, 
      pending, 
      rejected,
      expiredLicense, 
      trialUsers,
      activeLicense,
      total: users.length 
    };
  };

  const stats = getStatistics();

  // Dados para o gráfico de pizza - Status dos Usuários
  const pieDataStatus = [
    { name: 'Ativos', value: stats.active, color: '#22c55e' },
    { name: 'Suspensos', value: stats.suspended, color: '#ef4444' },
    { name: 'Pendentes', value: stats.pending, color: '#f59e0b' },
    { name: 'Reprovados', value: stats.rejected, color: '#dc2626' },
  ].filter(item => item.value > 0);

  // Dados para o gráfico de pizza - Status das Licenças
  const pieDataLicense = [
    { name: 'Licença Ativa', value: stats.activeLicense, color: '#22c55e' },
    { name: 'Trial', value: stats.trialUsers, color: '#3b82f6' },
    { name: 'Licença Expirada', value: stats.expiredLicense, color: '#ef4444' },
  ].filter(item => item.value > 0);

  // Dados para o gráfico de barras
  const barData = [
    { name: 'Ativos', value: stats.active, fill: '#22c55e' },
    { name: 'Suspensos', value: stats.suspended, fill: '#ef4444' },
    { name: 'Pendentes', value: stats.pending, fill: '#f59e0b' },
    { name: 'Reprovados', value: stats.rejected, fill: '#dc2626' },
    { name: 'Lic. Expirada', value: stats.expiredLicense, fill: '#991b1b' },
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
          <h1 className="text-2xl font-bold">Gerenciar Usuários</h1>
          <p className="text-muted-foreground">Aprove, suspenda ou gerencie usuários do sistema</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Adicionar Usuário
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? 'Editar Usuário' : 'Adicionar Novo Usuário'}
              </DialogTitle>
              <DialogDescription>
                {editingUser 
                  ? 'Atualize as informações do usuário abaixo.'
                  : 'Preencha as informações para criar um novo usuário.'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nome completo"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@exemplo.com"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">
                  {editingUser ? 'Nova Senha (deixe vazio para manter atual)' : 'Senha'}
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingUser ? 'Nova senha (opcional)' : 'Senha'}
                    required={!editingUser}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="role">Função</Label>
                  <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a função" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Usuário</SelectItem>
                      <SelectItem value="admin">MASTER do sistema</SelectItem>
                      <SelectItem value="director">Diretor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="pending">Pendente</SelectItem>
                      <SelectItem value="suspended">Suspenso</SelectItem>
                      <SelectItem value="rejected">Reprovado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="licenseStatus">Status da Licença</Label>
                <Select value={formData.licenseStatus} onValueChange={(value) => setFormData({ ...formData, licenseStatus: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status da licença" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="active">Ativa</SelectItem>
                    <SelectItem value="expired">Expirada</SelectItem>
                    <SelectItem value="suspended">Suspensa</SelectItem>
                    <SelectItem value="inactive">Inativa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={formLoading}>
                  {formLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {editingUser ? 'Atualizando...' : 'Criando...'}
                    </>
                  ) : (
                    editingUser ? 'Atualizar' : 'Criar'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">Usuários Ativos</CardTitle>
            <div className="p-2 bg-green-500 rounded-full">
              <UserCheck className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.active}</div>
            <p className="text-xs text-green-600 dark:text-green-400">
              {((stats.active / stats.total) * 100 || 0).toFixed(1)}% do total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800 dark:text-red-200">Usuários Suspensos</CardTitle>
            <div className="p-2 bg-red-500 rounded-full">
              <UserX className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">{stats.suspended}</div>
            <p className="text-xs text-red-600 dark:text-red-400">
              {((stats.suspended / stats.total) * 100 || 0).toFixed(1)}% do total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-800 dark:text-orange-200">Licenças Expiradas</CardTitle>
            <div className="p-2 bg-orange-500 rounded-full">
              <AlertTriangle className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">{stats.expiredLicense}</div>
            <p className="text-xs text-orange-600 dark:text-orange-400">
              Requerem renovação
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Aguardando Aprovação</CardTitle>
            <div className="p-2 bg-yellow-500 rounded-full">
              <Clock className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{stats.pending}</div>
            <p className="text-xs text-yellow-600 dark:text-yellow-400">
              Pendentes de aprovação
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="text-blue-800 dark:text-blue-200 flex items-center gap-2">
              <div className="p-2 bg-blue-500 rounded-full">
                <UserCheck className="h-4 w-4 text-white" />
              </div>
              Status dos Usuários
            </CardTitle>
            <CardDescription className="text-blue-600 dark:text-blue-400">Distribuição por status de conta</CardDescription>
          </CardHeader>
          <CardContent>
            {pieDataStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                    data={pieDataStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieDataStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-blue-600 dark:text-blue-400">
                Nenhum usuário para exibir
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="text-purple-800 dark:text-purple-200 flex items-center gap-2">
              <div className="p-2 bg-purple-500 rounded-full">
                <AlertTriangle className="h-4 w-4 text-white" />
              </div>
              Status das Licenças
            </CardTitle>
            <CardDescription className="text-purple-600 dark:text-purple-400">Distribuição por tipo de licença</CardDescription>
          </CardHeader>
          <CardContent>
            {pieDataLicense.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                    data={pieDataLicense}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieDataLicense.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-purple-600 dark:text-purple-400">
                Nenhum usuário para exibir
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Barras Comparativo */}
      <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 shadow-lg hover:shadow-xl transition-shadow">
        <CardHeader>
          <CardTitle className="text-indigo-800 dark:text-indigo-200 flex items-center gap-2">
            <div className="p-2 bg-indigo-500 rounded-full">
              <UserX className="h-4 w-4 text-white" />
            </div>
            Comparativo Geral
          </CardTitle>
          <CardDescription className="text-indigo-600 dark:text-indigo-400">Visão consolidada de todos os status</CardDescription>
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
              Nenhum usuário para exibir
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-teal-500 bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20 shadow-lg hover:shadow-xl transition-shadow">
        <CardHeader>
          <CardTitle className="text-teal-800 dark:text-teal-200 flex items-center gap-2">
            <div className="p-2 bg-teal-500 rounded-full">
              <Clock className="h-4 w-4 text-white" />
            </div>
            Usuários Cadastrados
          </CardTitle>
          <CardDescription className="text-teal-600 dark:text-teal-400">
            Total de {users.length} usuário(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.length === 0 ? (
              <p className="text-center text-teal-600 dark:text-teal-400 py-8">
                Nenhum usuário encontrado
              </p>
            ) : (
              users.map((user) => {
                // Definir cores baseadas no status
                const getCardStyling = (status: string) => {
                  switch (status) {
                    case 'active':
                      return 'border-l-4 border-l-green-500 bg-gradient-to-r from-green-50 to-white dark:from-green-900/10 dark:to-gray-900/50';
                    case 'suspended':
                      return 'border-l-4 border-l-red-500 bg-gradient-to-r from-red-50 to-white dark:from-red-900/10 dark:to-gray-900/50';
                    case 'pending':
                      return 'border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-yellow-900/10 dark:to-gray-900/50';
                    case 'rejected':
                      return 'border-l-4 border-l-red-700 bg-gradient-to-r from-red-100 to-white dark:from-red-900/20 dark:to-gray-900/50';
                    default:
                      return 'border-l-4 border-l-gray-500 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900/10 dark:to-gray-900/50';
                  }
                };

                return (
                  <div
                    key={user.id}
                    className={`flex items-center justify-between p-4 border rounded-lg transition-all hover:shadow-md ${getCardStyling(user.status)}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{user.name}</h3>
                        {getStatusBadge(user.status)}
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                          {user.role === 'admin' ? 'MASTER' : user.role}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{user.email}</p>
                      {user.family ? <Link href={`/admin/families?family=${encodeURIComponent(user.family.id)}`} className="mt-1 inline-block text-sm text-blue-600 underline dark:text-blue-400">
                        {user.family.name} · {user.familyRole === 'ADMIN' ? 'Administrador da família' : 'Membro'}
                      </Link> : <p className="mt-1 text-xs text-muted-foreground">Sem família vinculada</p>}
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${
                            user.licenseStatus === 'active' ? 'bg-green-500' :
                            user.licenseStatus === 'trial' ? 'bg-blue-500' :
                            user.licenseStatus === 'expired' ? 'bg-red-500' : 'bg-gray-500'
                          }`}></span>
                          Licença: {user.licenseStatus}
                        </span>
                        {' • '}
                        Cadastrado em: {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {/* Botão Editar - sempre disponível */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(user)}
                        className="shadow-sm"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>

                      {/* Botões de Status */}
                      {user.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(user.id)}
                            className="bg-green-600 hover:bg-green-700 text-white shadow-sm"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Aprovar
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(user.id)}
                            className="shadow-sm bg-orange-600 hover:bg-orange-700"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reprovar
                          </Button>
                        </>
                      )}
                      {user.status === 'active' && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleSuspend(user.id)}
                          className="shadow-sm"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Suspender
                        </Button>
                      )}
                      {user.status === 'suspended' && (
                        <Button
                          size="sm"
                          onClick={() => handleApprove(user.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Reativar
                        </Button>
                      )}
                      {user.status === 'rejected' && (
                        <Button
                          size="sm"
                          onClick={() => handleApprove(user.id)}
                          className="bg-green-600 hover:bg-green-700 text-white shadow-sm"
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Aprovar
                        </Button>
                      )}

                      {/* Botão Excluir - sempre disponível */}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(user.id)}
                        className="shadow-sm bg-red-700 hover:bg-red-800"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Excluir
                      </Button>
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
