'use client';

import { useEffect, useState } from 'react';

export function SidebarDebug() {
  const [debug, setDebug] = useState<string>('');

  useEffect(() => {
    const logs: string[] = [];

    // Log 1: Verificar localStorage
    try {
      const branding = localStorage.getItem('branding-settings');
      logs.push(`📦 localStorage branding: ${branding ? 'EXISTE' : 'NÃO EXISTE'}`);
      if (branding) {
        const parsed = JSON.parse(branding);
        logs.push(`   - logoUrl: ${parsed.logoUrl ? 'SIM' : 'NÃO'}`);
        logs.push(`   - companyName: ${parsed.companyName || 'vazio'}`);
      }
    } catch (error) {
      logs.push(`❌ Erro ao ler localStorage: ${error}`);
    }

    // Log 2: Verificar se o componente está montado
    logs.push(`✅ SidebarDebug montado`);

    // Log 3: Escutar evento
    const handleEvent = () => {
      logs.push(`🔄 Evento 'branding-updated' recebido`);
      setDebug(logs.join('\n'));
    };

    window.addEventListener('branding-updated', handleEvent);

    setDebug(logs.join('\n'));

    return () => {
      window.removeEventListener('branding-updated', handleEvent);
    };
  }, []);

  return (
    <div style={{
      position: 'fixed',
      bottom: 10,
      right: 10,
      background: '#000',
      color: '#0f0',
      padding: '10px',
      fontSize: '10px',
      fontFamily: 'monospace',
      maxWidth: '300px',
      maxHeight: '200px',
      overflow: 'auto',
      zIndex: 9999,
      borderRadius: '4px',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-all'
    }}>
      {debug}
    </div>
  );
}
