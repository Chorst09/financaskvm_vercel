"use client";

import { BackupSettingsPanel } from '@/components/backup/backup-settings-panel';

export default function TestBackupPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Teste do Painel de Backup</h1>
      <BackupSettingsPanel />
    </div>
  );
}
