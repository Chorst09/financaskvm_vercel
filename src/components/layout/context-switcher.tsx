'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useSharedContext } from '@/hooks/useSharedContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronDown, User, Users, Eye, Edit, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SharedAccess {
  id: string;
  owner: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
  role: 'viewer' | 'editor' | 'admin';
  status: string;
}

export function ContextSwitcher() {
  const { data: session } = useSession();
  const { activeUserId, sharedAccess, setActiveContext, clearContext, isViewingShared } = useSharedContext();
  const [sharedAccesses, setSharedAccesses] = useState<SharedAccess[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSharedAccesses();
  }, []);

  // Recarregar quando a sessão mudar (após login/aceitar convite)
  useEffect(() => {
    if (session?.user?.id) {
      loadSharedAccesses();
    }
  }, [session?.user?.id]);

  // Inicializar contexto com o próprio usuário se não estiver definido
  useEffect(() => {
    if (session?.user?.id && !activeUserId) {
      setActiveContext(session.user.id);
    }
  }, [session?.user?.id, activeUserId, setActiveContext]);

  const loadSharedAccesses = async () => {
    try {
      const response = await fetch('/api/shared-access/invites');
      
      if (response.ok) {
        const data = await response.json();
        const activeReceived = data.received.filter((access: SharedAccess) => access.status === 'active');
        setSharedAccesses(activeReceived);
      }
    } catch (error) {
      console.error('Erro ao carregar acessos compartilhados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchToOwn = () => {
    if (session?.user?.id) {
      setActiveContext(session.user.id);
    }
  };

  const handleSwitchToShared = (access: SharedAccess) => {
    setActiveContext(access.owner.id, {
      id: access.id,
      ownerId: access.owner.id,
      ownerName: access.owner.name || 'Usuário',
      ownerEmail: access.owner.email || '',
      role: access.role
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'viewer':
        return <Eye className="h-3 w-3" />;
      case 'editor':
        return <Edit className="h-3 w-3" />;
      case 'admin':
        return <Shield className="h-3 w-3" />;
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
        return 'Admin';
      default:
        return role;
    }
  };

  const getRoleBadgeVariant = (role: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (role) {
      case 'viewer':
        return 'secondary';
      case 'editor':
        return 'default';
      case 'admin':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  if (!session?.user) return null;

  const currentContext = isViewingShared() && sharedAccess
    ? {
        name: sharedAccess.ownerName,
        email: sharedAccess.ownerEmail,
        image: null,
        role: sharedAccess.role
      }
    : {
        name: session.user.name || 'Você',
        email: session.user.email || '',
        image: session.user.image,
        role: null
      };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar className="h-6 w-6 flex-shrink-0">
              <AvatarImage src={currentContext.image || undefined} />
              <AvatarFallback className="text-xs">
                {currentContext.name?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start min-w-0">
              <span className="text-sm font-medium truncate max-w-[150px]">
                {currentContext.name}
              </span>
              {currentContext.role && (
                <Badge variant={getRoleBadgeVariant(currentContext.role)} className="text-[10px] h-4 px-1">
                  <span className="flex items-center gap-1">
                    {getRoleIcon(currentContext.role)}
                    {getRoleLabel(currentContext.role)}
                  </span>
                </Badge>
              )}
            </div>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50 flex-shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[280px]">
        <DropdownMenuLabel>Contexto de Visualização</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Debug: Mostrar quantidade de acessos */}
        {sharedAccesses.length > 0 && (
          <div className="px-2 py-1 text-xs text-muted-foreground">
            {sharedAccesses.length} acesso(s) compartilhado(s)
          </div>
        )}
        
        {/* Próprias finanças */}
        <DropdownMenuItem
          onClick={handleSwitchToOwn}
          className={!isViewingShared() ? 'bg-accent' : ''}
        >
          <div className="flex items-center gap-2 w-full">
            <Avatar className="h-8 w-8">
              <AvatarImage src={session.user.image || undefined} />
              <AvatarFallback>
                {session.user.name?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start flex-1 min-w-0">
              <span className="text-sm font-medium truncate max-w-full">
                Minhas Finanças
              </span>
              <span className="text-xs text-muted-foreground truncate max-w-full">
                {session.user.email}
              </span>
            </div>
            {!isViewingShared() && (
              <User className="h-4 w-4 text-primary" />
            )}
          </div>
        </DropdownMenuItem>

        {/* Acessos compartilhados */}
        {sharedAccesses.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Acessos Compartilhados
            </DropdownMenuLabel>
            {sharedAccesses.map((access) => (
              <DropdownMenuItem
                key={access.id}
                onClick={() => handleSwitchToShared(access)}
                className={
                  isViewingShared() && sharedAccess?.id === access.id
                    ? 'bg-accent'
                    : ''
                }
              >
                <div className="flex items-center gap-2 w-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={access.owner.image || undefined} />
                    <AvatarFallback>
                      {access.owner.name?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start flex-1 min-w-0">
                    <span className="text-sm font-medium truncate max-w-full">
                      {access.owner.name || 'Usuário'}
                    </span>
                    <div className="flex items-center gap-1">
                      <Badge variant={getRoleBadgeVariant(access.role)} className="text-[10px] h-4 px-1">
                        <span className="flex items-center gap-1">
                          {getRoleIcon(access.role)}
                          {getRoleLabel(access.role)}
                        </span>
                      </Badge>
                    </div>
                  </div>
                  {isViewingShared() && sharedAccess?.id === access.id && (
                    <Users className="h-4 w-4 text-primary" />
                  )}
                </div>
              </DropdownMenuItem>
            ))}
          </>
        )}

        {loading && (
          <>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              Carregando acessos...
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
