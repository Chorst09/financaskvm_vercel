'use client';

import { useEffect, useState } from 'react';

export function LogoDebug() {
  const [debug, setDebug] = useState<{
    localStorage: any;
    logoElement: boolean;
    financasZenElement: boolean;
    eventFired: boolean;
  }>({
    localStorage: null,
    logoElement: false,
    financasZenElement: false,
    eventFired: false,
  });

  useEffect(() => {
    // Verificar localStorage
    const branding = localStorage.getItem('branding-settings');
    const parsed = branding ? JSON.parse(branding) : null;

    // Verificar elemento img (procurar em qualquer lugar)
    const logoImg = document.querySelector('img[alt="Logo"]') || 
                    document.querySelector('aside img');

    // Verificar "Finanças Zen"
    const financasZen = Array.from(document.querySelectorAll('h1')).find(el =>
      el.textContent.includes('Finanças Zen')
    );

    // Testar evento
    let eventFired = false;
    const listener = () => {
      eventFired = true;
    };
    window.addEventListener('branding-updated', listener);
    window.dispatchEvent(new Event('branding-updated'));

    setTimeout(() => {
      setDebug({
        localStorage: parsed,
        logoElement: !!logoImg,
        financasZenElement: !!financasZen,
        eventFired,
      });
      window.removeEventListener('branding-updated', listener);
    }, 100);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs font-mono max-w-xs z-50 border border-gray-600">
      <div className="font-bold mb-2">🔍 DEBUG LOGO</div>
      <div className="space-y-1">
        <div>
          localStorage:{' '}
          <span className={debug.localStorage ? 'text-green-400' : 'text-red-400'}>
            {debug.localStorage ? '✅' : '❌'}
          </span>
        </div>
        <div>
          img element:{' '}
          <span className={debug.logoElement ? 'text-green-400' : 'text-red-400'}>
            {debug.logoElement ? '✅' : '❌'}
          </span>
        </div>
        <div>
          Finanças Zen:{' '}
          <span className={!debug.financasZenElement ? 'text-green-400' : 'text-red-400'}>
            {!debug.financasZenElement ? '✅ removido' : '❌ visível'}
          </span>
        </div>
        <div>
          evento:{' '}
          <span className={debug.eventFired ? 'text-green-400' : 'text-red-400'}>
            {debug.eventFired ? '✅' : '❌'}
          </span>
        </div>
      </div>
      {debug.localStorage && (
        <div className="mt-2 pt-2 border-t border-gray-600 text-xs">
          <div>logoUrl: {debug.localStorage.logoUrl ? '✅' : '❌'}</div>
          <div>companyName: {debug.localStorage.companyName || '❌'}</div>
        </div>
      )}
    </div>
  );
}
