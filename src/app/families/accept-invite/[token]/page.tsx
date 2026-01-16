'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Users, Shield, Edit, Eye, Loader2, CheckCircle, XCircle } from 'lucide-react';

interface InvitationDetails {
  id: string;
  email: string;
  role: string;
  status: string;
  expiresAt: string;
  family: {
    id: string;
    name: string;
    description?: string;
    membersCount?: number;
  };
  inviter: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
}

export default function AcceptInvitePage({ params }: { params: { token: string } }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { toast } = useToast();
  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (status === 'unauthenticated') {
      // Redirecionar para signup com inviteToken (não login!)
      // Isso permite criar conta direto sem escolher plano
      const signupUrl = `/auth/signup?inviteToken=${params.token}&callbackUrl=/families/accept-invite/${params.token}`;
      console.log('🔄 Redirecionando para signup:', signupUrl);
      router.push(signupUrl);
      return;
    }

    // Usuário está autenticado, carregar convite
    console.log('✅ Usuário autenticado, carregando convite...');
    loadInvitation();
  }, [status, params.token, router]);

  // Auto-aceitar convite se usuário acabou de criar conta via convite
  useEffect(() => {
    if (!invitation || status !== 'authenticated' || accepting) return;
    
    // Verificar se é um novo usuário que acabou de criar conta
    const urlParams = new URLSearchParams(window.location.search);
    const autoAccept = urlParams.get('autoAccept');
    
    console.log('🔍 Verificando auto-aceitar:', { autoAccept, status: invitation.status });
    
    if (autoAccept === 'true' && invitation.status === 'pending') {
      // Aceitar automaticamente
      console.log('🔄 Auto-aceitando convite...');
      handleAccept();
    }
  }, [invitation, status, accepting, handleAccept]);

  const loadInvitation = async () => {
    try {
      console.log('🔍 Buscando convite com token:', params.token);
      const response = await fetch(`/api/families/invite-details?token=${params.token}`);
      const data = await response.json();

      console.log('📊 Resposta da API:', { status: response.status, data });

      if (response.ok) {
        setInvitation(data);
      } else {
        console.error('❌ Erro ao buscar convite:', data.error);
        setError(data.error || 'Convite não encontrado');
      }
    } catch (error) {
      console.error('❌ Erro na requisição:', error);
      setError('Erro ao carregar convite');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    setAccepting(true);
    try {
      const response = await fetch('/api/families/accept-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: params.token }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: 'Convite aceito!',
          description: `Você agora faz parte de ${invitation?.family.name}`,
        });
        
        // Redirecionar para dashboard após 2 segundos
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      } else {
        toast({
          title: 'Erro',
          description: data.error || 'Erro ao aceitar convite',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao aceitar convite',
        variant: 'destructive',
      });
    } finally {
      setAccepting(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
      case 'admin':
        return <Shield className="h-5 w-5" />;
      case 'member':
        return <Edit className="h-5 w-5" />;
      case 'viewer':
        return <Eye className="h-5 w-5" />;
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

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'owner':
        return 'Acesso total com permissão para gerenciar membros e configurações';
      case 'admin':
        return 'Acesso total com permissão para gerenciar membros';
      case 'member':
        return 'Pode visualizar e editar dados financeiros';
      case 'viewer':
        return 'Pode apenas visualizar dados financeiros';
      default:
        return '';
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <XCircle className="h-6 w-6" />
              <CardTitle>Convite Inválido</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => router.push('/dashboard')} className="w-full">
              Ir para Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invitation) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6" />
            <CardTitle>Convite para Família</CardTitle>
          </div>
          <CardDescription>
            Você foi convidado para fazer parte de uma família no Finanças Zen
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Informações do Convite */}
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <Avatar className="h-12 w-12">
                <AvatarImage src={invitation.inviter.image || undefined} />
                <AvatarFallback>
                  {invitation.inviter.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">{invitation.inviter.name}</p>
                <p className="text-sm text-muted-foreground">
                  {invitation.inviter.email}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  convidou você para
                </p>
              </div>
            </div>

            <div className="p-4 border rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5" />
                <h3 className="font-semibold">{invitation.family.name}</h3>
              </div>
              {invitation.family.description && (
                <p className="text-sm text-muted-foreground mb-2">
                  {invitation.family.description}
                </p>
              )}
              {invitation.family.membersCount && (
                <p className="text-xs text-muted-foreground">
                  {invitation.family.membersCount} {invitation.family.membersCount === 1 ? 'membro' : 'membros'}
                </p>
              )}
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                {getRoleIcon(invitation.role)}
                <h3 className="font-semibold">Seu Papel: {getRoleLabel(invitation.role)}</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                {getRoleDescription(invitation.role)}
              </p>
            </div>
          </div>

          {/* Ações */}
          <div className="space-y-3">
            <Button
              onClick={handleAccept}
              disabled={accepting}
              className="w-full"
              size="lg"
            >
              {accepting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Aceitando...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Aceitar Convite
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
              className="w-full"
            >
              Recusar
            </Button>
          </div>

          {/* Informações Adicionais */}
          <div className="text-xs text-muted-foreground text-center">
            <p>Ao aceitar, você terá acesso aos dados financeiros da família.</p>
            <p className="mt-1">
              Convite expira em: {new Date(invitation.expiresAt).toLocaleDateString('pt-BR')}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
