"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Database, HardDrive, Cloud, AlertTriangle, Info, Upload } from "lucide-react";
import { DatabaseBackupButton } from "./database-backup-button";
import { PostgresBackupButton } from "./postgres-backup-button";
import { DatabaseRestoreButton } from "./database-restore-button";
import { Separator } from "@/components/ui/separator";

export function BackupSettingsPanel() {
  return (
    <div className="space-y-6">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Sistema de Backup Completo</AlertTitle>
        <AlertDescription>
          Seus dados são armazenados de forma segura no banco de dados PostgreSQL. 
          Use as opções abaixo para criar backups locais ou na nuvem.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="database" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="database">
            <Database className="mr-2 h-4 w-4" />
            Banco de Dados
          </TabsTrigger>
          <TabsTrigger value="local">
            <HardDrive className="mr-2 h-4 w-4" />
            Backup Local
          </TabsTrigger>
          <TabsTrigger value="cloud">
            <Cloud className="mr-2 h-4 w-4" />
            Google Drive
          </TabsTrigger>
        </TabsList>

        <TabsContent value="database" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Exportar Backup</CardTitle>
              <CardDescription>
                Baixe uma cópia de segurança dos seus dados do banco de dados PostgreSQL.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DatabaseBackupButton />
              
              <Separator className="my-6" />
              
              <PostgresBackupButton />
              
              <Separator className="my-6" />
              
              <div className="space-y-3 text-sm text-muted-foreground">
                <h4 className="font-medium text-foreground">O que está incluído:</h4>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Todas as transações e categorias</li>
                  <li>Contas bancárias e cartões de crédito</li>
                  <li>Veículos e despesas relacionadas</li>
                  <li>Previsões financeiras e metas</li>
                  <li>Investimentos e patrimônio</li>
                  <li>Reformas, viagens e fornecedores</li>
                  <li>Manutenções programadas</li>
                </ul>
                
                <Alert className="mt-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Importante</AlertTitle>
                  <AlertDescription>
                    Guarde o arquivo de backup em local seguro. Ele contém todos os seus dados financeiros.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Restaurar Backup
              </CardTitle>
              <CardDescription>
                Importe dados de um arquivo de backup JSON para o banco de dados.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DatabaseRestoreButton />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="local" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup Local (Legado)</CardTitle>
              <CardDescription>
                Sistema antigo de backup baseado em localStorage. 
                Recomendamos usar o backup do banco de dados.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Método Descontinuado</AlertTitle>
                <AlertDescription>
                  O backup local via localStorage não é mais recomendado pois pode estar desatualizado.
                  Use o "Backup do Banco de Dados" para garantir que todos os dados sejam exportados.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cloud" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup no Google Drive</CardTitle>
              <CardDescription>
                Salve seus dados diretamente no Google Drive para acesso de qualquer lugar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Google Drive</AlertTitle>
                <AlertDescription>
                  Configure o backup automático do Google Drive nas configurações principais.
                  Acesse: Configurações → Backup → Google Drive
                </AlertDescription>
              </Alert>
              
              <Separator className="my-6" />
              
              <div className="space-y-3 text-sm text-muted-foreground">
                <h4 className="font-medium text-foreground">Vantagens do Google Drive:</h4>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Backup automático na nuvem</li>
                  <li>Acesso de qualquer dispositivo</li>
                  <li>Sincronização em tempo real</li>
                  <li>Histórico de versões</li>
                  <li>Compartilhamento seguro</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Recomendações de Backup</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <Database className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h4 className="font-medium">Backup Semanal</h4>
              <p className="text-muted-foreground">
                Faça backup do banco de dados pelo menos uma vez por semana
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <Cloud className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h4 className="font-medium">Backup na Nuvem</h4>
              <p className="text-muted-foreground">
                Configure o Google Drive para backups automáticos diários
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <HardDrive className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h4 className="font-medium">Múltiplas Cópias</h4>
              <p className="text-muted-foreground">
                Mantenha backups em diferentes locais (computador, nuvem, HD externo)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
