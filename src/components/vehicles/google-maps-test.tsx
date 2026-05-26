"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { loadGoogleMaps } from '@/lib/google-maps-loader';

type ApiTest = {
  ok: boolean;
  details?: string;
};

type TestResults = {
  apiKey: ApiTest;
  mapsApi: ApiTest;
  directionsApi: ApiTest;
  placesApi: ApiTest;
};

function directionsRoute(): Promise<google.maps.DirectionsResult> {
  return new Promise((resolve, reject) => {
    const directionsService = new google.maps.DirectionsService();

    directionsService.route(
      {
        origin: 'Sao Paulo, SP',
        destination: 'Rio de Janeiro, RJ',
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          resolve(result);
          return;
        }

        reject(new Error(`Directions status: ${status}`));
      }
    );
  });
}

function placesTextSearch(): Promise<google.maps.places.PlaceResult[]> {
  return new Promise((resolve, reject) => {
    const container = document.createElement('div');
    const service = new google.maps.places.PlacesService(container);

    service.textSearch(
      {
        query: 'posto de gasolina Sao Paulo',
      },
      (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          resolve(results);
          return;
        }

        reject(new Error(`Places status: ${status}`));
      }
    );
  });
}

export function GoogleMapsTest() {
  const [testResults, setTestResults] = React.useState<TestResults | null>(null);
  const [testing, setTesting] = React.useState(false);

  const runTests = async () => {
    setTesting(true);
    const results: TestResults = {
      apiKey: { ok: false },
      mapsApi: { ok: false },
      directionsApi: { ok: false },
      placesApi: { ok: false },
    };

    // Teste 1: Verificar se a chave existe
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    results.apiKey = {
      ok: !!(apiKey && apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE'),
      details: apiKey ? undefined : 'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY não está configurada',
    };

    if (results.apiKey.ok && apiKey) {
      try {
        await loadGoogleMaps(apiKey);
        results.mapsApi = {
          ok: !!window.google?.maps,
          details: window.google?.maps ? undefined : 'Biblioteca google.maps não foi inicializada',
        };
      } catch (error) {
        results.mapsApi = {
          ok: false,
          details: error instanceof Error ? error.message : 'Falha ao carregar Maps JavaScript API',
        };
      }

      if (results.mapsApi.ok) {
        try {
          await directionsRoute();
          results.directionsApi = { ok: true };
        } catch (error) {
          results.directionsApi = {
            ok: false,
            details: error instanceof Error ? error.message : 'Falha ao consultar DirectionsService',
          };
        }

        try {
          await placesTextSearch();
          results.placesApi = { ok: true };
        } catch (error) {
          results.placesApi = {
            ok: false,
            details: error instanceof Error ? error.message : 'Falha ao consultar PlacesService',
          };
        }
      }
    }

    setTestResults(results);
    setTesting(false);
  };

  const getStatusIcon = (result: ApiTest) => {
    return result.ok ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    );
  };

  const ResultRow = ({ label, result }: { label: string; result: ApiTest }) => (
    <div className="flex items-center justify-between gap-4 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
      <div className="min-w-0">
        <span className="text-sm font-medium">{label}</span>
        {result.details && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 break-words">
            {result.details}
          </p>
        )}
      </div>
      <div className="shrink-0">{getStatusIcon(result)}</div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          Teste da API do Google Maps
        </CardTitle>
        <CardDescription>
          Verificar se a configuração está funcionando
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={runTests} disabled={testing} className="w-full">
          {testing ? 'Testando...' : 'Executar Testes'}
        </Button>

        {testResults && (
          <div className="space-y-3">
            <ResultRow label="Chave da API configurada" result={testResults.apiKey} />
            <ResultRow label="Maps JavaScript API" result={testResults.mapsApi} />
            <ResultRow label="Directions API" result={testResults.directionsApi} />
            <ResultRow label="Places API" result={testResults.placesApi} />

            {!testResults.apiKey.ok && (
              <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-700 dark:text-red-300">
                  Chave da API não configurada ou inválida
                </p>
              </div>
            )}

            {testResults.apiKey.ok && (!testResults.mapsApi.ok || !testResults.directionsApi.ok || !testResults.placesApi.ok) && (
              <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  Algumas APIs não responderam pelo SDK JavaScript. Confira a mensagem técnica acima e as restrições da chave no Google Cloud Console.
                </p>
              </div>
            )}

            {testResults.apiKey.ok && testResults.mapsApi.ok && testResults.directionsApi.ok && testResults.placesApi.ok && (
              <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-700 dark:text-green-300">
                  Todas as APIs estão funcionando corretamente.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="text-xs text-gray-500 dark:text-gray-400">
          <p><strong>Chave atual:</strong> {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? 
            `${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.substring(0, 10)}...` : 
            'Não configurada'
          }</p>
        </div>
      </CardContent>
    </Card>
  );
}
