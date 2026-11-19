"use client";

import { BackupSettingsPanel } from '@/components/backup/backup-settings-panel';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { Cloud, ShieldCheck, Database, History } from 'lucide-react';

export default function BackupPage() {
  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      <ZenV2ModuleHeader
        title="Backup e Restauração"
        subtitle="Mantenha seus dados financeiros protegidos e sincronizados com a nuvem"
        icon={Cloud}
        iconColor="emerald"
        badge="Segurança"
      />

      <ZenV2KpiCards
        cards={[
          {
            title: 'Nuvem Conectada',
            value: 'Google Drive',
            color: 'emerald',
            badge: 'Sincronizado',
            badgePositive: true,
            icon: Cloud,
            footNote: 'Armazenamento seguro em nuvem',
          },
          {
            title: 'Criptografia',
            value: 'AES-256',
            color: 'cyan',
            badge: 'Protegido',
            badgePositive: true,
            icon: ShieldCheck,
            footNote: 'Proteção ponta a ponta dos dados',
          },
          {
            title: 'Frequência',
            value: 'Diária',
            color: 'purple',
            badge: 'Automático',
            badgePositive: true,
            icon: Database,
            footNote: 'Cópias de segurança programadas',
          },
          {
            title: 'Integridade',
            value: '100%',
            color: 'amber',
            badge: 'Validado',
            badgePositive: true,
            icon: History,
            footNote: 'Estrutura de dados íntegra',
          },
        ]}
      />

      <div className="max-w-5xl">
        <BackupSettingsPanel />
      </div>
    </div>
  );
}
