"use client";

import * as React from 'react';
import { BookOpen, Wrench, FileText, RefreshCw, ExternalLink, Link2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Vehicle } from '@/hooks/useVehiclesBackend';
import { cn } from '@/lib/utils';

type ManualLink = {
  title: string;
  url: string;
  year?: number;
};

type ManualsResponse = {
  source: string;
  query: string;
  makeSlug?: string;
  modelPageUrl?: string;
  ownerManuals: ManualLink[];
  partsAndAccessories: ManualLink[];
  quickGuides: ManualLink[];
  generatedAt?: string;
};

interface VehicleManualsHubProps {
  vehicle: Vehicle;
}

function ManualSection({
  title,
  description,
  icon,
  links,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  links: ManualLink[];
}) {
  return (
    <Card className="border border-blue-200/30 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {links.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum link encontrado nesta categoria.</p>
        ) : (
          links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 transition-colors hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-blue-700"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-300">
                  {link.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">{link.url.replace(/^https?:\/\//, '')}</p>
              </div>
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            </a>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function VehicleManualsHub({ vehicle }: VehicleManualsHubProps) {
  const [data, setData] = React.useState<ManualsResponse | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchManuals = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        brand: vehicle.brand,
        model: vehicle.model,
        year: String(vehicle.year),
      });

      const response = await fetch(`/api/vehicle-manuals?${params.toString()}`, {
        method: 'GET',
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error('Não foi possível buscar os manuais no momento.');
      }

      const json = (await response.json()) as ManualsResponse;
      setData(json);
    } catch (err) {
      console.error('[VehicleManualsHub] erro ao carregar manuais', err);
      setError('Falha ao buscar manuais e guias na internet.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [vehicle.brand, vehicle.model, vehicle.year]);

  React.useEffect(() => {
    fetchManuals();
  }, [fetchManuals]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card className="border border-blue-200/30 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-sm dark:from-slate-900/60 dark:to-slate-800/60 dark:border-slate-700">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg">Manual do Veículo</CardTitle>
              <CardDescription>
                Links anexados automaticamente conforme o modelo cadastrado ({vehicle.brand} {vehicle.model} {vehicle.year}).
              </CardDescription>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={fetchManuals} disabled={loading}>
              <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
              <span className="ml-2 hidden sm:inline">Atualizar</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-1 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200">
              <Link2 className="h-3 w-3" />
              Fonte: {data?.source || 'internet'}
            </span>
            {data?.modelPageUrl && (
              <a
                href={data.modelPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-blue-700"
              >
                Página base do modelo
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <ManualSection
          title="Manual do Usuário"
          description="Manual principal de operação e uso do veículo."
          icon={<BookOpen className="h-4 w-4 text-blue-600" />}
          links={data?.ownerManuals || []}
        />
        <ManualSection
          title="Peças e Acessórios"
          description="Conteúdos sobre peças, acessórios e modificações."
          icon={<Wrench className="h-4 w-4 text-orange-600" />}
          links={data?.partsAndAccessories || []}
        />
        <ManualSection
          title="Guias Rápidos"
          description="Atalhos para guias práticos e referência rápida."
          icon={<FileText className="h-4 w-4 text-emerald-600" />}
          links={data?.quickGuides || []}
        />
      </div>
    </div>
  );
}
