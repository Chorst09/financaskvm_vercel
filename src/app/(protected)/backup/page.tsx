"use client";

import { BackupSettingsPanel } from '@/components/backup/backup-settings-panel';

export default function BackupPage() {
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">💾 Backup e Restauração</h1>
          <p className="text-gray-600">
            Faça backup dos seus dados e restaure quando necessário
          </p>
        </div>

        <BackupSettingsPanel />
      </div>
    </div>
  );
}
