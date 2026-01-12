"use client";

import { DataMigration } from '@/components/migration/data-migration';

export default function MigrationPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Migração de Dados</h1>
        <p className="text-muted-foreground mt-2">
          Migre seus dados do armazenamento local para o banco de dados para maior segurança.
        </p>
      </div>
      
      <DataMigration />
      
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold mb-2">Por que migrar?</h3>
        <ul className="text-sm space-y-1 text-muted-foreground">
          <li>✅ Dados seguros no banco de dados</li>
          <li>✅ Acesso de qualquer dispositivo</li>
          <li>✅ Backup automático</li>
          <li>✅ Melhor performance</li>
          <li>✅ Sincronização em tempo real</li>
        </ul>
      </div>
    </div>
  );
}