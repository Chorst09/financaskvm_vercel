'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Download, Clock, FileJson, Loader2 } from 'lucide-react';
import Link from 'next/link';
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
} from '@/components/ui/alert-dialog';

interface BackupFile {
  id: string;
  name: string;
  date: Date;
  size: string;
  version: string;
}

export default function BackupHistoryPage() {
  const [backups, setBackups] = useState<BackupFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadBackupHistory();
  }, []);

  const loadBackupHistory = async () => {
    try {
      // Simular carregamento de backups do Google Drive
      // Em produção, isso viria de uma API que lista os arquivos do Drive
      const mockBackups: BackupFile[] = [
        {
          id: '1',
          name: 'backup-2024-01-15-10-30.json',
          date: new Date('2024-01-15T10:30:00'),
          size: '2.5 MB',
          version: '1.0',
        },
        {
          id: '2',
          name: 'backup-2024-01-14-15-45.json',
          date: new Date('2024-01-14T15:45:00'),
          size: '2.3 MB',
          version: '1.0',
        },
        {
          id: '3',
          name: 'backup-2024-01-13-09-15.json',
          date: new Date('2024-01-13T09:15:00'),
          size: '2.1 MB',
          version: '1.0',
        },
      ];

      setBackups(mockBackups);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível carregar o histórico de backups',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (backupId: string) => {
    setRestoring(backupId);
    try {
      // Aqui você implementaria a lógica de restauração
      // Por enquanto, apenas simula
      await new Promise(resolve => setTimeout(resolve, 2000));

      toast({
        title: 'Backup Restaurado',
        description: 'Seus dados foram restaurados com sucesso! Recarregue a página.',
      });

      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível restaurar o backup',
      });
    } finally {
      setRestoring(null);
    }
  };

  const handleDownload = (backup: BackupFile) => {
    toast({
      title: 'Download Iniciado',
      description: `Baixando ${backup.name}...`,
    });
    // Implementar download do backup
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full p-8 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Histórico de Backups</h1>
          <p className="text-muted-foreground">
            Visualize e restaure backups anteriores do Google Drive
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Backups Disponíveis</CardTitle>
          <CardDescription>
            {backups.length} backup(s) encontrado(s) no Google Drive
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {backups.length === 0 ? (
              <div className="text-center py-12">
                <FileJson className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Nenhum backup encontrado no Google Drive
                </p>
                <Link href="/settings">
                  <Button className="mt-4">Voltar para Configurações</Button>
                </Link>
              </div>
            ) : (
              backups.map((backup) => (
                <div
                  key={backup.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <FileJson className="h-10 w-10 text-blue-500 mt-1" />
                    <div>
                      <h3 className="font-semibold">{backup.name}</h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {backup.date.toLocaleString('pt-BR')}
                        </div>
                        <Badge variant="secondary">{backup.size}</Badge>
                        <Badge variant="outline">v{backup.version}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(backup)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Baixar
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          disabled={restoring === backup.id}
                        >
                          {restoring === backup.id ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                              Restaurando...
                            </>
                          ) : (
                            'Restaurar'
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmar Restauração</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja restaurar este backup? Todos os dados
                            atuais serão substituídos pelos dados de{' '}
                            <strong>{backup.date.toLocaleString('pt-BR')}</strong>.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleRestore(backup.id)}>
                            Sim, restaurar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Informações Importantes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Os backups são armazenados de forma segura no seu Google Drive</p>
          <p>• Apenas você tem acesso aos seus arquivos de backup</p>
          <p>• Recomendamos manter pelo menos 3 backups recentes</p>
          <p>• Backups antigos podem ser excluídos manualmente do Google Drive</p>
        </CardContent>
      </Card>
    </div>
  );
}
