
"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDataBackup } from "@/hooks/useDataBackup";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, LogIn, LogOut, Loader, Download, Upload, Save, Tags, Database, MessageCircle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { BackupData } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { GoogleOAuthDiagnostic } from '@/components/settings/google-oauth-diagnostic';
import { BackupHistoryDialog } from '@/components/settings/backup-history-dialog';
import { SelectiveBackupDialog } from '@/components/backup/selective-backup-dialog';
import { QuickBackupButtons } from '@/components/backup/quick-backup-buttons';
import { SyncButton } from '@/components/sync-button';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

export default function SettingsPage() {
  const {
    isLoggedIn,
    isInitializing,
    isSaving,
    isRestoring,
    isDataLoaded,
    login,
    logout,
    restoreFromBackup,
    saveToDrive,
    userProfile,
    lastBackupDate,
    error,
    getLatestBackupData,
  } = useDataBackup();
  
  const { toast } = useToast();
  const router = useRouter();
  
  const [importFile, setImportFile] = React.useState<File | null>(null);
  const [isImporting, setIsImporting] = React.useState(false);
  
  const [originUrl, setOriginUrl] = React.useState('Carregando...');
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "Não definido";
  const hasGoogleConfig = !!(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && process.env.NEXT_PUBLIC_GOOGLE_API_KEY);

  const handleExport = async () => {
    try {
      toast({ title: "Exportando...", description: "Buscando dados do banco de dados..." });
      
      // Buscar dados do banco via API
      const response = await fetch('/api/backup/export');
      
      if (!response.ok) {
        throw new Error('Erro ao buscar dados do banco');
      }
      
      // Baixar o arquivo diretamente da resposta
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const date = new Date().toISOString().split('T')[0];
      link.download = `financas-zen-backup-${date}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({ title: "✅ Exportação Concluída", description: "Backup do banco de dados baixado com sucesso!" });
    } catch (e) {
      console.error("Export failed:", e);
      toast({ variant: "destructive", title: "Erro na Exportação", description: "Não foi possível gerar o arquivo de backup." });
    }
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setImportFile(event.target.files[0]);
    } else {
      setImportFile(null);
    }
  };

  const handleImport = async () => {
    if (!importFile) {
      toast({ variant: "destructive", title: "Nenhum arquivo", description: "Por favor, selecione um arquivo para importar." });
      return;
    }

    setIsImporting(true);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text) as BackupData;
        
        if (!data || typeof data !== 'object') {
            throw new Error("Arquivo de backup inválido ou corrompido.");
        }

        console.log('Iniciando importação de backup local...');

        // Importar dados via API
        const response = await fetch('/api/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao importar dados');
        }
        
        console.log('Importação concluída:', result);
        
        // Mostrar estatísticas da importação se disponível
        const stats = result.results;
        let description = "Seus dados foram restaurados com sucesso!";
        
        if (stats) {
          const imported = [];
          if (stats.categories > 0) imported.push(`${stats.categories} categorias`);
          if (stats.bankAccounts > 0) imported.push(`${stats.bankAccounts} contas`);
          if (stats.creditCards > 0) imported.push(`${stats.creditCards} cartões`);
          if (stats.transactions > 0) imported.push(`${stats.transactions} transações`);
          if (stats.forecastItems > 0) imported.push(`${stats.forecastItems} previsões`);
          if (stats.financialGoals > 0) imported.push(`${stats.financialGoals} metas`);
          if (stats.investments > 0) imported.push(`${stats.investments} investimentos`);
          if (stats.vehicles > 0) imported.push(`${stats.vehicles} veículos`);
          if (stats.vehicleExpenses > 0) imported.push(`${stats.vehicleExpenses} despesas de veículos`);
          if (stats.renovations > 0) imported.push(`${stats.renovations} reformas`);
          if (stats.travels > 0) imported.push(`${stats.travels} viagens`);
          
          if (imported.length > 0) {
            description = `Importado: ${imported.join(', ')}`;
          }
        }
        
        // Mostrar erros se houver
        if (stats?.errors && stats.errors.length > 0) {
          console.error('Erros durante importação:', stats.errors);
          
          // Mostrar os primeiros 3 erros para o usuário entender o problema
          const firstErrors = stats.errors.slice(0, 3).join('\n');
          description += `\n\n⚠️ ${stats.errors.length} item(ns) com erro. Primeiros erros:\n${firstErrors}`;
          
          if (stats.errors.length > 3) {
            description += `\n... e mais ${stats.errors.length - 3} erros. Veja o console (F12) para detalhes.`;
          }
        }
        
        toast({ 
          title: "✅ Importação Concluída", 
          description: description,
          duration: 5000,
        });
        
        setImportFile(null);
        const fileInput = document.getElementById('local-backup-input') as HTMLInputElement;
        if (fileInput) fileInput.value = "";

        // Atualizar a página usando router do Next.js
        setTimeout(() => {
          router.refresh();
          setIsImporting(false);
          
          // Redirecionar para o dashboard para ver os dados importados
          setTimeout(() => {
            router.push('/dashboard');
          }, 500);
        }, 1500);

      } catch (err: any) {
        console.error("Import failed:", err);
        setIsImporting(false);
        toast({ 
          variant: "destructive", 
          title: "❌ Erro na Importação", 
          description: err.message || "Ocorreu um erro ao processar o arquivo." 
        });
      }
    };
    
    reader.onerror = () => {
      setIsImporting(false);
      toast({ 
        variant: "destructive", 
        title: "Erro ao Ler Arquivo", 
        description: "Não foi possível ler o arquivo selecionado." 
      });
    };
    
    reader.readAsText(importFile);
  };

  const handleManualBackup = () => {
    saveToDrive({ showSuccessToast: true, createNewVersion: true });
  };

  const handleLogin = () => {
    login();
  };

  const handleSwitchAccount = () => {
    login(true);
  };

  const handleLogout = async () => {
    await logout();
  };

  const handleRestore = () => {
    restoreFromBackup();
  };

  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      <ZenV2ModuleHeader
        title="Configurações & Backup"
        subtitle="Gerencie categorias, integrações com nuvem, importação de dados e segurança do sistema."
        icon={Database}
        iconColor="cyan"
        badge="Sistema & Dados"
      />

      <ZenV2KpiCards
        className="mb-6"
        cards={[
          {
            title: "Backup em Nuvem",
            value: isLoggedIn ? "Conectado" : "Disponível",
            delta: isLoggedIn ? "Google Drive ativo" : "Clique para conectar",
            isPositiveDelta: isLoggedIn,
            foot: lastBackupDate ? `Último backup: ${new Date(lastBackupDate).toLocaleDateString('pt-BR')}` : "Backup sob demanda",
            icon: Upload,
            variant: isLoggedIn ? "emerald" : "cyan",
          },
          {
            title: "Banco de Dados",
            value: "PostgreSQL",
            delta: "Tenancy isolado",
            foot: "Prisma ORM sincronizado",
            icon: Database,
            variant: "purple",
          },
          {
            title: "Diagnóstico OAuth",
            value: "Operacional",
            delta: "Google API conectada",
            foot: "Redirect URI validada",
            icon: Download,
            variant: "amber",
          },
          {
            title: "Exportação de Dados",
            value: "JSON / CSV",
            delta: "Backup local seguro",
            foot: "Compatível com Excel e Sheets",
            icon: Save,
            variant: "emerald",
          },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Configurações Gerais</CardTitle>
          <CardDescription>
            Gerencie categorias, usuários e importe dados para o aplicativo.
          </CardDescription>
        </CardHeader>
        <CardContent className="w-full grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <Link href="/settings/personalization" className="block group">
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors h-full flex flex-col">
              <div className="flex items-center gap-3 mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">Personalização</h3>
              </div>
              <p className="text-sm text-muted-foreground flex-grow">
                Adicione seu logo e personalize o nome do aplicativo.
              </p>
            </div>
          </Link>

          <Link href="/categories" className="block group">
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors h-full flex flex-col">
              <div className="flex items-center gap-3 mb-1">
                <Tags className="h-6 w-6 text-primary" />
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">Gerenciar Categorias</h3>
              </div>
              <p className="text-sm text-muted-foreground flex-grow">
                Adicione, edite ou remova suas categorias de despesa e receita.
              </p>
            </div>
          </Link>
          
          <Link href="/settings/shared-access" className="block group">
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors h-full flex flex-col">
              <div className="flex items-center gap-3 mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">Compartilhar Acesso</h3>
              </div>
              <p className="text-sm text-muted-foreground flex-grow">
                Compartilhe suas finanças com esposa, contador ou familiares.
              </p>
            </div>
          </Link>
          
          <Link href="/settings/notifications" className="block group">
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors h-full flex flex-col">
              <div className="flex items-center gap-3 mb-1">
                <MessageCircle className="h-6 w-6 text-primary" />
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">WhatsApp</h3>
              </div>
              <p className="text-sm text-muted-foreground flex-grow">
                Cadastre seu número e receba avisos de contas, cartões e revisões de veículos.
              </p>
            </div>
          </Link>
          
          <Link href="/import" className="block group">
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors h-full flex flex-col">
              <div className="flex items-center gap-3 mb-1">
                <Upload className="h-6 w-6 text-primary" />
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">Importar Dados</h3>
              </div>
              <p className="text-sm text-muted-foreground flex-grow">
                Importe transações em massa a partir de arquivos CSV.
              </p>
            </div>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Documentação</CardTitle>
          <CardDescription>
            Aprenda a usar todas as funcionalidades do sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="w-full grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/documentation" className="block group">
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors h-full flex flex-col">
              <div className="flex items-center gap-3 mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">Guia Completo</h3>
              </div>
              <p className="text-sm text-muted-foreground flex-grow">
                Acesse a documentação completa com todas as funcionalidades do sistema.
              </p>
            </div>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Sincronização de Dados</CardTitle>
          <CardDescription>
            Force a sincronização dos dados do banco de dados com o frontend.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SyncButton />
        </CardContent>
      </Card>

      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Database className="h-5 w-5" />
            Backup do Banco de Dados
          </CardTitle>
          <CardDescription>
            Sistema completo de backup com exportação JSON e PostgreSQL.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Novo Sistema de Backup</AlertTitle>
            <AlertDescription>
              Acesse a página dedicada de backup para exportar seus dados diretamente do banco de dados PostgreSQL.
              Inclui backup completo em JSON e backup técnico em formato .dump.
            </AlertDescription>
          </Alert>
          
          <Link href="/backup">
            <Button className="w-full" size="lg">
              <Database className="mr-2 h-4 w-4" />
              Acessar Página de Backup
            </Button>
          </Link>
          
          <div className="text-sm text-muted-foreground space-y-1">
            <p>✓ Backup completo do banco de dados</p>
            <p>✓ Backup PostgreSQL (.dump) para admins</p>
            <p>✓ Preserva IDs e relacionamentos</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Backup e Sincronização com Google Drive</CardTitle>
           <CardDescription>
            Seus dados são salvos de forma segura em uma pasta privada do seu Google Drive, acessível apenas por este aplicativo.
          </CardDescription>
        </CardHeader>
        <CardContent className="w-full p-8 space-y-6">
          {!hasGoogleConfig ? (
             <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Sincronização Indisponível</AlertTitle>
              <AlertDescription>
                 <p>O backup com Google Drive não foi configurado para este site pelo administrador.</p>
                 <p className="mt-2">Use a opção de <strong>Backup Local</strong> abaixo para salvar e restaurar seus dados de um arquivo.</p>
              </AlertDescription>
            </Alert>
          ) : isInitializing ? (
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Loader className="h-4 w-4 animate-spin" />
              <span>Inicializando serviço do Google...</span>
            </div>
          ) : isLoggedIn ? (
            <div className="space-y-4">
              {userProfile ? (
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={userProfile.imageUrl} alt={userProfile.name} />
                            <AvatarFallback>{userProfile.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{userProfile.name}</p>
                            <p className="text-sm text-muted-foreground">{userProfile.email}</p>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                        <Button variant="outline" onClick={handleSwitchAccount} className="w-full sm:w-auto">
                           <LogIn className="mr-2 h-4 w-4" /> Trocar de Conta
                        </Button>
                        <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
                            <LogOut className="mr-2 h-4 w-4" /> Sair
                        </Button>
                    </div>
                </div>
              ) : (
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-semibold">Conectado ao Google</p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                        <Button variant="outline" onClick={handleSwitchAccount} className="w-full sm:w-auto">
                           <LogIn className="mr-2 h-4 w-4" /> Trocar de Conta
                        </Button>
                        <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
                            <LogOut className="mr-2 h-4 w-4" /> Sair
                        </Button>
                    </div>
                </div>
              )}
               <div className="flex items-center text-sm text-muted-foreground">
                {isSaving ? (
                    <>
                        <Upload className="mr-2 h-4 w-4 animate-pulse text-primary" />
                        <span>Salvando alterações no Google Drive...</span>
                    </>
                ) : lastBackupDate ? (
                    `Último backup: ${lastBackupDate.toLocaleString()}`
                ) : (
                    "Nenhum backup realizado ainda. As alterações serão salvas automaticamente."
                )}
               </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4">
              <p className="text-muted-foreground">Você não está conectado. Suas informações estão salvas apenas neste navegador.</p>
              <Button onClick={handleLogin}>
                <LogIn className="mr-2 h-4 w-4" /> Entrar com Google
              </Button>
            </div>
          )}

          {error && !error.includes('não está configurado') && !error.includes('não configuradas') && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Ocorreu um Erro</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {!isLoggedIn && !isInitializing && hasGoogleConfig && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Backup Local Ativo</AlertTitle>
              <AlertDescription>
                <p>Seus dados estão sendo salvos localmente no navegador.</p>
                <p className="mt-2">Para sincronizar com o Google Drive, clique em "Entrar com Google" abaixo.</p>
              </AlertDescription>
            </Alert>
          )}

          {hasGoogleConfig && (
              <div className="pt-6 space-y-4">
                <div className="flex flex-wrap gap-4">
                  <Button onClick={handleManualBackup} disabled={!isLoggedIn || isSaving}>
                    {isSaving ? (
                        <>
                            <Loader className="mr-2 h-4 w-4 animate-spin" />
                            Salvando...
                        </>
                    ) : (
                         <>
                            <Save className="mr-2 h-4 w-4" />
                            Criar Backup Manual
                        </>
                    )}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="secondary" disabled={!isLoggedIn || isRestoring}>
                        <Download className="mr-2 h-4 w-4" /> 
                        {isRestoring ? 'Restaurando...' : 'Restaurar Último Backup'}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar Restauração</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja restaurar o backup automático mais recente? Todos os dados atuais salvos localmente (neste navegador) serão permanentemente substituídos.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleRestore}>Sim, restaurar backup</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <BackupHistoryDialog />
                </div>
                <p className="text-sm text-muted-foreground">
                  <strong>Backup Manual:</strong> Cria uma cópia versionada que fica salva no histórico. 
                  <strong className="ml-2">Restaurar Último:</strong> Restaura o backup automático mais recente.
                  <strong className="ml-2">Histórico:</strong> Escolha qual backup restaurar.
                </p>
              </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Backup Local</CardTitle>
          <CardDescription>
            Salve ou restaure seus dados de um arquivo local (.json) no seu computador.
          </CardDescription>
        </CardHeader>
        <CardContent className="w-full p-8 space-y-6">
            <div>
                <Label htmlFor="export-button">Exportar Dados</Label>
                <p className="text-sm text-muted-foreground mb-4">
                    Salve uma cópia dos seus dados em um arquivo JSON.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                    <Button id="export-button" onClick={handleExport} disabled={!isDataLoaded}>
                        {!isDataLoaded ? (
                            <>
                                <Loader className="mr-2 h-4 w-4 animate-spin" /> Carregando Dados...
                            </>
                        ) : (
                            <>
                                <Download className="mr-2 h-4 w-4" /> Backup Completo
                            </>
                        )}
                    </Button>
                    <SelectiveBackupDialog 
                        getLatestBackupData={getLatestBackupData}
                        isDataLoaded={isDataLoaded}
                    />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                    <strong>Backup Completo:</strong> Inclui todos os seus dados.
                    <br />
                    <strong>Backup Seletivo:</strong> Escolha quais tipos de dados incluir.
                </p>
                
                <div className="mt-4">
                    <Label className="text-sm font-medium">Backups Rápidos</Label>
                    <p className="text-xs text-muted-foreground mb-2">
                        Crie backups das categorias mais comuns com um clique.
                    </p>
                    <QuickBackupButtons 
                        getLatestBackupData={getLatestBackupData}
                        isDataLoaded={isDataLoaded}
                    />
                </div>
            </div>
            
            <Separator />
            
            <div>
                 <Label htmlFor="local-backup-input">Importar Dados</Label>
                 <p className="text-sm text-muted-foreground mb-2">
                    Selecione um arquivo de backup JSON para restaurar seus dados. Esta ação substituirá todos os dados existentes.
                </p>
                {isLoggedIn && (
                  <Alert className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>⚠️ Google Drive Conectado</AlertTitle>
                    <AlertDescription>
                      Você está conectado ao Google Drive. Recomendamos <strong>desconectar</strong> antes de importar para evitar que os dados sejam sobrescritos automaticamente. Após a importação, você pode reconectar se desejar sincronizar os novos dados.
                    </AlertDescription>
                  </Alert>
                )}
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Input id="local-backup-input" type="file" accept=".json" onChange={handleFileChange} />
                    </div>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="secondary" disabled={!importFile || isImporting}>
                                {isImporting ? (
                                  <>
                                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                                    Importando...
                                  </>
                                ) : (
                                  <>
                                    <Upload className="mr-2 h-4 w-4" /> Importar de Arquivo
                                  </>
                                )}
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar Importação</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Tem certeza que deseja importar os dados deste arquivo? Todos os seus dados atuais serão permanentemente substituídos pelos dados do backup.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel disabled={isImporting}>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={handleImport} disabled={isImporting}>
                                  {isImporting ? 'Importando...' : 'Sim, importar e substituir'}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </CardContent>
      </Card>

      <GoogleOAuthDiagnostic />

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Informações de Debug (OAuth)</CardTitle>
          <CardDescription>
            Use esta informação para configurar corretamente as credenciais no Google Cloud Console.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="origin-url">URL de Origem do Aplicativo</Label>
              <Input
                id="origin-url"
                readOnly
                value={originUrl}
              />
              <p className="text-sm text-muted-foreground">
                Se você encontrar o erro "redirect_uri_mismatch", copie esta URL e cole-a EXATAMENTE como está nos campos <strong>"Origens JavaScript autorizadas"</strong> E <strong>"URIs de redirecionamento autorizados"</strong> nas suas credenciais do Google Cloud.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-id">Client ID Sendo Usado</Label>
              <Input
                id="client-id"
                readOnly
                value={googleClientId}
              />
              <p className="text-sm text-muted-foreground">
                Se você encontrar o erro "invalid_client", confirme se este valor corresponde EXATAMENTE ao "ID do cliente" nas suas credenciais do Google Cloud. Se estiver "Não definido", verifique seu arquivo <strong>.env.local</strong> (desenvolvimento) ou as variáveis de ambiente da sua hospedagem (produção).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
