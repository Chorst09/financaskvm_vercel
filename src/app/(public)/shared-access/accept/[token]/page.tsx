'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Eye, Edit, Shield, Loader2, CheckCircle, XCircle } from 'lucide-react';

interface InviteDetails {
  id: string;
  owner: {
    name: string | null;
    email: string | null;
    image: string | null;
  };
  role: 'viewer' | 'editor' | 'admin';
  status: string;
  expiresAt: string | null;
}

export default function AcceptInvitePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [invite, setInvite] = useState<InviteDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const token = params.token as string;

  useEffect(() => {
    if (token) {
      loadInviteDetails();
    }
  }, [token]);

  const loadInviteDetails = async () => {
    try {
      const response = await fetch(`/api/shared-access/invite-details?token=${token}`);
      const data = await response.json();

      if (response.ok) {
        setInvite(data);
      } else {
        setError(data.error || 'Convite não encontrado');
      }
    } catch (error) {
      setError('Erro ao carregar convite');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    // Aguardar o status da sessão estar pronto
    if (status === 'loading') {
      return;
    }

    if (!session) {
      // Redirecionar para login
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent(`/shared-access/accept/${token}`)}`);
      return;
    }

    setAccepting(true);
    setError(null);
    
    try {
      const response = await fetch('/api/shared-access/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      } else {
        setError(data.error || 'Erro ao aceitar convite');
      }
    } catch (error) {
      console.error('Erro ao aceitar convite:', error);
      setError('Erro ao aceitar convite');
    } finally {
      setAccepting(false);
    }
  };

  const handleLogin = () => {
    router.push(`/auth/signin?callbackUrl=${encodeURIComponent(`/shared-access/accept/${token}`)}`);
  };

  const handleCreateAccount = () => {
    router.push(`/auth/signup-invite?callbackUrl=${encodeURIComponent(`/shared-access/accept/${token}`)}&email=${encodeURIComponent(invite?.owner.email || '')}`);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'viewer':
        return <Eye className="h-5 w-5" />;
      case 'editor':
        return <Edit className="h-5 w-5" />;
      case 'admin':
        return <Shield className="h-5 w-5" />;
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

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'viewer':
        return 'Você poderá visualizar as finanças, mas não editar';
      case 'editor':
        return 'Você poderá visualizar e editar as finanças';
      case 'admin':
        return 'Você terá acesso total, incluindo gerenciar compartilhamentos';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Card className="w-full max-w-md">
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center justify-center mb-4">
              <XCircle className="h-12 w-12 text-destructive" />
            </div>
            <CardTitle className="text-center">Erro</CardTitle>
            <CardDescription className="text-center">{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/dashboard')} className="w-full">
              Ir para Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center justify-center mb-4">
              <CheckCircle className="h-12 w-12 text-green-500" />
            </div>
            <CardTitle className="text-center">Convite Aceito!</CardTitle>
            <CardDescription className="text-center">
              Redirecionando para o dashboard...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!invite) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">Convite de Compartilhamento</CardTitle>
          <CardDescription className="text-center">
            Você foi convidado para acessar finanças compartilhadas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Informações do Proprietário */}
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <Avatar className="h-12 w-12">
              <AvatarImage src={invite.owner.image || undefined} />
              <AvatarFallback>
                {invite.owner.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{invite.owner.name}</p>
              <p className="text-sm text-muted-foreground">{invite.owner.email}</p>
            </div>
          </div>

          {/* Nível de Permissão */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Nível de Permissão</Label>
            <div className="flex items-center gap-2 p-3 border rounded-lg">
              {getRoleIcon(invite.role)}
              <div className="flex-1">
                <p className="font-medium">{getRoleLabel(invite.role)}</p>
                <p className="text-sm text-muted-foreground">
                  {getRoleDescription(invite.role)}
                </p>
              </div>
            </div>
          </div>

          {/* Expiração */}
          {invite.expiresAt && (
            <p className="text-sm text-muted-foreground text-center">
              Este convite expira em{' '}
              {new Date(invite.expiresAt).toLocaleDateString('pt-BR')}
            </p>
          )}

          {/* Botões */}
          <div className="space-y-2">
            {!session ? (
              <>
                <Button 
                  onClick={handleLogin} 
                  className="w-full" 
                  size="lg"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Carregando...
                    </>
                  ) : (
                    'Fazer Login e Aceitar Convite'
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCreateAccount}
                  className="w-full"
                  size="lg"
                  disabled={status === 'loading'}
                >
                  Criar Conta e Aceitar Convite
                </Button>
                <p className="text-xs text-center text-muted-foreground mt-3 px-2">
                  Você precisa estar logado para aceitar o convite.
                  <br />
                  <strong>Já tem conta?</strong> Clique em "Fazer Login"
                  <br />
                  <strong>Não tem conta?</strong> Clique em "Criar Conta"
                </p>
              </>
            ) : (
              <Button
                onClick={handleAccept}
                disabled={accepting}
                className="w-full"
                size="lg"
              >
                {accepting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Aceitando Convite...
                  </>
                ) : (
                  'Aceitar Convite'
                )}
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => router.push('/')}
              className="w-full"
            >
              Recusar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={className}>{children}</label>;
}
