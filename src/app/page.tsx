'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ZenLanding, type LandingPlan } from '@/components/landing/zen-landing';

// Valores usados apenas se /api/public/plans falhar.
const FALLBACK_PLANS: LandingPlan[] = [
  {
    id: '1',
    name: '30_days',
    displayName: '30 Dias',
    durationDays: 30,
    price: 29.9,
    features: ['Acesso completo por 30 dias', 'Backup automático no Google Drive', 'Suporte por email', 'Todas as funcionalidades'],
    isActive: true,
  },
  {
    id: '2',
    name: '90_days',
    displayName: '90 Dias',
    durationDays: 90,
    price: 82.5,
    features: ['Acesso completo por 90 dias', 'Backup automático no Google Drive', 'Suporte prioritário', 'Todas as funcionalidades'],
    isActive: true,
  },
  {
    id: '3',
    name: '180_days',
    displayName: '180 Dias',
    durationDays: 180,
    price: 152.4,
    features: ['Acesso completo por 180 dias', 'Backup automático no Google Drive', 'Suporte prioritário', 'Todas as funcionalidades'],
    isActive: true,
  },
  {
    id: '4',
    name: '365_days',
    displayName: '365 Dias',
    durationDays: 365,
    price: 286.8,
    features: ['Acesso completo por 365 dias', 'Backup automático no Google Drive', 'Suporte VIP', 'Todas as funcionalidades'],
    isActive: true,
  },
];

export default function HomePage() {
  const { status } = useSession();
  const router = useRouter();
  const [plans, setPlans] = useState<LandingPlan[]>([]);

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  useEffect(() => {
    let active = true;
    fetch('/api/public/plans', { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: LandingPlan[]) => {
        if (active) setPlans(Array.isArray(data) && data.length ? data : FALLBACK_PLANS);
      })
      .catch((error) => {
        console.error('Erro ao carregar planos:', error);
        if (active) setPlans(FALLBACK_PLANS);
      });
    return () => {
      active = false;
    };
  }, []);

  return <ZenLanding plans={plans} />;
}
