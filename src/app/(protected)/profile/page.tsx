'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProfilePhotoUpload } from '@/components/profile/profile-photo-upload';
import { ProfileEditForm } from '@/components/profile/profile-edit-form';
import {
  User,
  Mail,
  Calendar,
  Key,
  Clock,
  CheckCircle,
  AlertTriangle,
  CreditCard,
} from 'lucide-react';
import Link from 'next/link';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  imageUrl: string | null;
  role: string;
  status: string;
  licenseStatus: string;
  licenseExpiry: string | null;
  trialEndsAt: string | null;
  createdAt: string;
}

interface License {
  id: string;
  licenseKey: string;
  status: string;
  startDate: string;
  expiryDate: string;
  plan: {
    displayName: string;
    durationDays: number;
  };
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    fetchLicenses();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLicenses = async () => {
    try {
      const response = await fetch('/api/user/licenses');
      if (response.ok) {
        const data = await response.json();
        setLicenses(data);
      }
    } catch (error) {
      console.error('Erro ao carregar licenças:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      pending: { variant: 'secondary', text: 'Pendente', icon: Clock },
      active: { variant: 'default', text: 'Ativo', icon: CheckCircle },
      suspended: { variant: 'destructive', text: 'Suspenso', icon: AlertTriangle },
    };
    const config = variants[status] || { variant: 'secondary', text: status, icon: Clock };
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const getLicenseStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      trial: { variant: 'secondary', text: 'Trial', icon: Clock },
      active: { variant: 'default', text: 'Ativa', icon: CheckCircle },
      expired: { variant: 'destructive', text: 'Expirada', icon: AlertTriangle },
      suspended: { variant: 'destructive', text: 'Suspensa', icon: AlertTriangle },
    };
    const config = variants[status] || { variant: 'secondary', text: status, icon: Clock };
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const getDaysRemaining = (expiryDate: string) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diff = expiry.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const handleImageUpdate = (newImageUrl: string) => {
    setProfile(prev => prev ? { ...prev, imageUrl: newImageUrl } : null);
  };

  const handleNameUpdate = (newName: string) => {
    setProfile(prev => prev ? { ...prev, name: newName } : null);
  };

  if (loading) {
    return (
      <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
        <div className="text-center py-8">Carregando perfil...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-red-600">Erro ao carregar perfil</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeLicense = licenses.find((l) => l.status === 'active');
  const daysRemaining = profile.licenseExpiry
    ? getDaysRemaining(profile.licenseExpiry)
    : profile.trialEndsAt
    ? getDaysRemaining(profile.trialEndsAt)
    : 0;

  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <ZenV2ModuleHeader
        title="Meu Perfil"
        subtitle="Gerencie suas credenciais de acesso, dados cadastrais e acompanhe a vigência do seu plano."
        icon={User}
        iconColor="cyan"
        badge="Conta & Assinatura"
      />

      <ZenV2KpiCards
        className="mb-6"
        cards={[
          {
            title: "Status da Conta",
            value: profile.status === 'active' ? 'Ativo' : 'Pendente',
            delta: "Acesso liberado",
            isPositiveDelta: profile.status === 'active',
            foot: "Autenticação verificada",
            icon: CheckCircle,
            variant: "emerald",
          },
          {
            title: "Plano Atual",
            value: activeLicense?.plan.displayName || 'Finanças Zen Pro',
            delta: profile.licenseStatus === 'active' ? 'Licença Ativa' : 'Período de Teste',
            foot: "Recursos ilimitados",
            icon: CreditCard,
            variant: "cyan",
          },
          {
            title: "Dias Restantes",
            value: `${daysRemaining} dias`,
            delta: daysRemaining > 15 ? 'Vigência regular' : 'Renovação próxima',
            isPositiveDelta: daysRemaining > 15,
            foot: "Até a próxima renovação",
            icon: Clock,
            variant: daysRemaining > 15 ? "purple" : "amber",
          },
          {
            title: "Perfil de Acesso",
            value: profile.role === 'admin' ? 'Administrador' : 'Membro Familiar',
            delta: "Permissão total",
            foot: "Controle e gestão familiar",
            icon: Key,
            variant: "purple",
          },
        ]}
      />

      {/* Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Informações Pessoais
            <ProfileEditForm
              currentName={profile.name}
              onNameUpdate={handleNameUpdate}
            />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="flex-shrink-0">
              <ProfilePhotoUpload
                currentImage={profile.imageUrl}
                userName={profile.name}
                onImageUpdate={handleImageUpdate}
              />
            </div>
            <div className="flex-1 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Nome</p>
                    <p className="font-medium">{profile.name || 'Não informado'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{profile.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Membro desde</p>
                    <p className="font-medium">
                      {new Date(profile.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Key className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Status da Conta</p>
                    <div className="mt-1">{getStatusBadge(profile.status)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* License Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            Status da Licença
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Status Atual</p>
                <div className="mt-1">{getLicenseStatusBadge(profile.licenseStatus)}</div>
              </div>
              {profile.licenseStatus === 'trial' && profile.trialEndsAt && (
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Trial expira em</p>
                  <p className="text-2xl font-bold">
                    {daysRemaining} {daysRemaining === 1 ? 'dia' : 'dias'}
                  </p>
                </div>
              )}
              {profile.licenseStatus === 'active' && profile.licenseExpiry && (
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Licença expira em</p>
                  <p className="text-2xl font-bold">
                    {daysRemaining} {daysRemaining === 1 ? 'dia' : 'dias'}
                  </p>
                </div>
              )}
            </div>

            {profile.licenseStatus === 'trial' && (
              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Você está usando o período de trial. Adquira uma licença para continuar
                  usando o sistema após o término do trial.
                </p>
                <Link href="/license-expired">
                  <Button className="mt-3" size="sm">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Ver Planos
                  </Button>
                </Link>
              </div>
            )}

            {profile.licenseStatus === 'active' && daysRemaining <= 30 && (
              <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  Sua licença expira em breve. Renove agora para não perder o acesso ao
                  sistema.
                </p>
                <Link href="/plans">
                  <Button className="mt-3" size="sm" variant="outline">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Renovar Licença
                  </Button>
                </Link>
              </div>
            )}

            {profile.licenseStatus === 'expired' && (
              <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg">
                <p className="text-sm text-red-800 dark:text-red-200">
                  Sua licença expirou. Adquira uma nova licença para continuar usando o
                  sistema.
                </p>
                <Link href="/license-expired">
                  <Button className="mt-3" size="sm">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Adquirir Licença
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Active License Details */}
      {activeLicense && (
        <Card>
          <CardHeader>
            <CardTitle>Detalhes da Licença Ativa</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Plano</p>
                <p className="font-medium">{activeLicense.plan.displayName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Chave da Licença</p>
                <code className="text-sm bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                  {activeLicense.licenseKey}
                </code>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Data de Início</p>
                <p className="font-medium">
                  {new Date(activeLicense.startDate).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Data de Expiração</p>
                <p className="font-medium">
                  {new Date(activeLicense.expiryDate).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* License History */}
      {licenses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Histórico de Licenças</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {licenses.map((license) => (
                <div
                  key={license.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{license.plan.displayName}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(license.startDate).toLocaleDateString('pt-BR')} -{' '}
                      {new Date(license.expiryDate).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <Badge
                    variant={license.status === 'active' ? 'default' : 'secondary'}
                  >
                    {license.status === 'active' ? 'Ativa' : 'Expirada'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
