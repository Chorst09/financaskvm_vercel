'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Users, Mail, Eye, Edit, Shield, Trash2, Copy, Check } from 'lucide-react';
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

interface SharedAccess {
  id: string;
  inviteEmail?: string;
  email?: string;
  grantee?: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
  owner?: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
  inviter?: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
  family?: {
    id: string;
    name: string;
    membersCount?: number;
  };
  role: 'owner' | 'admin' | 'member' | 'viewer';
  status: string;
  createdAt: string;
  acceptedAt?: string;
  expiresAt?: string;
  inviteToken?: string;
  token?: string;
}

export default function SharedAccessPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'owner' | 'admin' | 'member' | 'viewer'>('member');
  const [loading, setLoading] = useState(false);
  const [sentInvites, setSentInvites] = useState<SharedAccess[]>([]);
  const [receivedInvites, setReceivedInvites] = useState<SharedAccess[]>([]);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadInvites();
  }, []);

  const loadInvites = async () => {
    try {
      const response = await fetch('/api/families/invitations');
      if (response.ok) {
        const data = await response.json();
        setSentInvites(data.sent || []);
        setReceivedInvites(data.received || []);
      }
    } catch (error) {
      console.error('Erro ao carregar convites:', error);
    }
  };

  const handleSendInvite = async () => {
    if (!email || !role) {
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/families/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: 'Convite enviado!',
          description: data.emailSent
            ? `Convite enviado para ${email}`
            : 'Convite criado. Copie o link abaixo para compartilhar manualmente.',
        });
        setEmail('');
        setRole('viewer');
        loadInvites();
      } else {
        toast({
          title: 'Erro',
          description: data.error || 'Erro ao enviar convite',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao enviar convite',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      const response = await fetch('/api/families/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId: id }),
      });

      if (response.ok) {
        toast({
          title: 'Convite revogado',
          description: 'O convite foi revogado com sucesso',
        });
        loadInvites();
      } else {
        const data = await response.json();
        toast({
          title: 'Erro',
          description: data.error || 'Erro ao revogar convite',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao revogar convite',
        variant: 'destructive',
      });
    }
    setRevokeId(null);
  };

  const copyInviteLink = (token: string) => {
    const link = `${window.location.origin}/families/accept-invite/${token}`;
    navigator.clipboard.writeText(link);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
    toast({
      title: 'Link copiado!',
      description: 'Link de convite copiado para a área de transferência',
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Shield className="h-4 w-4" />;
      case 'admin':
        return <Shield className="h-4 w-4" />;
      case 'member':
        return <Edit className="h-4 w-4" />;
      case 'viewer':
        return <Eye className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'owner':
        return 'Proprietário';
      case 'admin':
        return 'Administrador';
      case 'member':
        return 'Membro';
      case 'viewer':
        return 'Visualizador';
      default:
        return role;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Compartilhamento de Acesso</h1>
        <p className="text-muted-foreground">
          Compartilhe suas finanças com outras pessoas
        </p>
      </div>

      {/* Enviar Convite */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Enviar Convite
          </CardTitle>
          <CardDescription>
            Convide alguém para acessar suas finanças
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="email@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Nível de Permissão</Label>
            <Select value={role} onValueChange={(v: any) => setRole(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewer">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Visualizador (somente leitura)
                  </div>
                </SelectItem>
                <SelectItem value="member">
                  <div className="flex items-center gap-2">
                    <Edit className="h-4 w-4" />
                    Membro (pode editar)
                  </div>
                </SelectItem>
                <SelectItem value="admin">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Administrador (acesso total)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSendInvite} disabled={loading} className="w-full">
            {loading ? 'Enviando...' : 'Enviar Convite'}
          </Button>
        </CardContent>
      </Card>

      {/* Convites Enviados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Convites Enviados
          </CardTitle>
          <CardDescription>
            Pessoas que você convidou para acessar suas finanças
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sentInvites.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum convite enviado ainda
            </p>
          ) : (
            <div className="space-y-4">
              {sentInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={invite.grantee?.image || undefined} />
                      <AvatarFallback>
                        {invite.grantee?.name?.charAt(0) || invite.inviteEmail?.charAt(0).toUpperCase() || invite.email?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {invite.grantee?.name || invite.inviteEmail || invite.email}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={invite.status === 'accepted' ? 'default' : 'secondary'}>
                          {invite.status === 'accepted' ? 'Aceito' : invite.status === 'pending' ? 'Pendente' : invite.status}
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          {getRoleIcon(invite.role)}
                          {getRoleLabel(invite.role)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {invite.status === 'pending' && (invite.inviteToken || invite.token) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyInviteLink(invite.inviteToken || invite.token!)}
                      >
                        {copiedToken === (invite.inviteToken || invite.token) ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setRevokeId(invite.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Convites Recebidos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Acessos Compartilhados Comigo
          </CardTitle>
          <CardDescription>
            Finanças que outras pessoas compartilharam com você
          </CardDescription>
        </CardHeader>
        <CardContent>
          {receivedInvites.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum acesso compartilhado
            </p>
          ) : (
            <div className="space-y-4">
              {receivedInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={invite.owner?.image || invite.inviter?.image || undefined} />
                      <AvatarFallback>
                        {invite.owner?.name?.charAt(0) || invite.inviter?.name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{invite.owner?.name || invite.inviter?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {invite.owner?.email || invite.inviter?.email}
                      </p>
                      {invite.family && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Família: {invite.family.name}
                        </p>
                      )}
                      <Badge variant="outline" className="flex items-center gap-1 mt-1 w-fit">
                        {getRoleIcon(invite.role)}
                        {getRoleLabel(invite.role)}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Confirmação */}
      <AlertDialog open={!!revokeId} onOpenChange={() => setRevokeId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revogar Acesso</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja revogar este acesso? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => revokeId && handleRevoke(revokeId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Revogar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
