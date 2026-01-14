"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { UserPlus, Users, Eye, Edit, Shield, Trash2, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface SharedAccess {
  id: string;
  inviteEmail?: string;
  grantee?: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
  owner?: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
  role: 'viewer' | 'editor' | 'admin';
  status: 'pending' | 'active' | 'revoked';
  createdAt: string;
  acceptedAt?: string;
  expiresAt?: string;
  inviteToken?: string;
}

export default function SharedAccessPage() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [sentInvites, setSentInvites] = React.useState<SharedAccess[]>([]);
  const [receivedInvites, setReceivedInvites] = React.useState<SharedAccess[]>([]);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState('');
  const [inviteRole, setInviteRole] = React.useState<'viewer' | 'editor' | 'admin'>('editor');
  const [sending, setSending] = React.useState(false);
  const [revokeAccessId, setRevokeAccessId] = React.useState<string | null>(null);
  const [revoking, setRevoking] = React.useState(false);

  React.useEffect(() => {
    fetchInvites();
  }, []);

  const fetchInvites = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/shared-access/invites');
      if (response.ok) {
        const data = await response.json();
        setSentInvites(data.sent || []);
        setReceivedInvites(data.received || []);
      }
    } catch (error) {
      console.error('Erro ao buscar convites:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível carregar os convites'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendInvite = async () => {
    if (!inviteEmail || !inviteRole) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Preencha todos os campos'
      });
      return;
    }

    try {
      setSending(true);
      const response = await fetch('/api/shared-access/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole })
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: 'Convite enviado!',
          description: `Convite enviado para ${inviteEmail}`
        });
        setIsInviteDialogOpen(false);
        setInviteEmail('');
        setInviteRole('editor');
        fetchInvites();
      } else {
        toast({
          variant: 'destructive',
          title: 'Erro',
          description: data.error || 'Não foi possível enviar o convite'
        });
      }
    } catch (error) {
      console.error('Erro ao enviar convite:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível enviar o convite'
      });
    } finally {
      setSending(false);
    }
  };

  const handleRevokeAccess = async () => {
    if (!revokeAccessId) return;

    try {
      setRevoking(true);
      const response = await fetch('/api/shared-access/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessId: revokeAccessId })
      });

      if (response.ok) {
        toast({
          title: 'Acesso revogado',
          description: 'O acesso foi revogado com sucesso'
        });
        setRevokeAccessId(null);
        fetchInvites();
      } else {
        const data = await response.json();
        toast({
          variant: 'destructive',
          title: 'Erro',
          description: data.error || 'Não foi possível revogar o acesso'
        });
      }
    } catch (error) {
      console.error('Erro ao revogar acesso:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível revogar o acesso'
      });
    } finally {
      setRevoking(false);
    }
  };

  const handleAcceptInvite = async (token: string) => {
    try {
      const response = await fetch('/api/shared-access/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: 'Convite aceito!',
          description: `Você agora tem acesso às finanças de ${data.access.owner.name}`
        });
        fetchInvites();
      } else {
        toast({
          variant: 'destructive',
          title: 'Erro',
          description: data.error || 'Não foi possível aceitar o convite'
        });
      }
    } catch (error) {
      console.error('Erro ao aceitar convite:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível aceitar o convite'
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'viewer':
        return <Eye className="h-4 w-4" />;
      case 'editor':
        return <Edit className="h-4 w-4" />;
      case 'admin':
        return <Shield className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'viewer':
        return 'Visualizador';
      case 'editor':
        return 'Editor';
      case 'admin':
        return 'Administrador';
      default:
        return role;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'viewer':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'editor':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            Compartilhamento de Acesso
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie quem tem acesso às suas finanças
          </p>
        </div>

        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Convidar Pessoa
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Convidar Pessoa</DialogTitle>
              <DialogDescription>
                Envie um convite para compartilhar o acesso às suas finanças
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="exemplo@email.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Nível de Permissão</Label>
                <Select value={inviteRole} onValueChange={(value: any) => setInviteRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        <div>
                          <p className="font-medium">Visualizador</p>
                          <p className="text-xs text-muted-foreground">Apenas visualiza</p>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="editor">
                      <div className="flex items-center gap-2">
                        <Edit className="h-4 w-4" />
                        <div>
                          <p className="font-medium">Editor</p>
                          <p className="text-xs text-muted-foreground">Visualiza e edita</p>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        <div>
                          <p className="font-medium">Administrador</p>
                          <p className="text-xs text-muted-foreground">Controle total</p>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSendInvite} disabled={sending}>
                {sending ? 'Enviando...' : 'Enviar Convite'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Convites Recebidos */}
      {receivedInvites.length > 0 && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              Convites Pendentes
            </CardTitle>
            <CardDescription>
              Você foi convidado para acessar as finanças de outras pessoas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {receivedInvites.filter(inv => inv.status === 'pending').map((invite) => (
                <div
                  key={invite.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{invite.owner?.name || 'Usuário'}</p>
                      <p className="text-sm text-muted-foreground">{invite.owner?.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={getRoleBadgeColor(invite.role)}>
                          <span className="flex items-center gap-1">
                            {getRoleIcon(invite.role)}
                            {getRoleLabel(invite.role)}
                          </span>
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => invite.inviteToken && handleAcceptInvite(invite.inviteToken)}
                  >
                    Aceitar Convite
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pessoas com Acesso */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Pessoas com Acesso
          </CardTitle>
          <CardDescription>
            Pessoas que têm acesso às suas finanças
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sentInvites.filter(inv => inv.status === 'active').length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Nenhuma pessoa com acesso ainda</p>
              <p className="text-sm mt-1">Clique em "Convidar Pessoa" para começar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sentInvites.filter(inv => inv.status === 'active').map((access) => (
                <div
                  key={access.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="font-medium">{access.grantee?.name || 'Usuário'}</p>
                      <p className="text-sm text-muted-foreground">{access.grantee?.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={getRoleBadgeColor(access.role)}>
                          <span className="flex items-center gap-1">
                            {getRoleIcon(access.role)}
                            {getRoleLabel(access.role)}
                          </span>
                        </Badge>
                        {access.acceptedAt && (
                          <span className="text-xs text-muted-foreground">
                            Aceito em {format(new Date(access.acceptedAt), "dd/MM/yyyy", { locale: ptBR })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setRevokeAccessId(access.id)}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Revogar
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Convites Pendentes Enviados */}
      {sentInvites.filter(inv => inv.status === 'pending').length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-500" />
              Convites Pendentes Enviados
            </CardTitle>
            <CardDescription>
              Aguardando aceitação
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sentInvites.filter(inv => inv.status === 'pending').map((invite) => (
                <div
                  key={invite.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                      <p className="font-medium">{invite.inviteEmail}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={getRoleBadgeColor(invite.role)}>
                          <span className="flex items-center gap-1">
                            {getRoleIcon(invite.role)}
                            {getRoleLabel(invite.role)}
                          </span>
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Enviado em {format(new Date(invite.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                        </span>
                      </div>
                      {invite.expiresAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Expira em {format(new Date(invite.expiresAt), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRevokeAccessId(invite.id)}
                    className="gap-2"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancelar
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialog de Confirmação de Revogação */}
      <AlertDialog open={!!revokeAccessId} onOpenChange={() => setRevokeAccessId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revogar Acesso</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja revogar este acesso? A pessoa não poderá mais visualizar ou gerenciar suas finanças.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRevokeAccess} disabled={revoking}>
              {revoking ? 'Revogando...' : 'Revogar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
