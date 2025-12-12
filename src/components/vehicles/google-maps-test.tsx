"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export function GoogleMapsTest() {
  const [testResults, setTestResults] = React.useState<{
    apiKey: boolean;
    mapsApi: boolean;
    directionsApi: boolean;
    placesApi: boolean;
  } | null>(null);
  const [testing, setTesting] = React.useState(false);

  const runTests = async () => {
    setTesting(true);
    const results = {
      apiKey: false,
      mapsApi: false,
      directionsApi: false,
      placesApi: false,
    };

    // Teste 1: Verificar se a chave existe
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    results.apiKey = !!(apiKey && apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE');

    if (results.apiKey) {
      try {
        // Teste 2: Maps JavaScript API
        const mapsResponse = await fetch(
          `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
        );
        results.mapsApi = mapsResponse.ok;

        // Teste 3: Directions API
        const directionsResponse = await fetch(
          `https://maps.googleapis.com/maps/api/directions/json?origin=São Paulo,SP&destination=Rio de Janeiro,RJ&key=${apiKey}`
        );
        const directionsData = await directionsResponse.json();
        results.directionsApi = directionsData.status === 'OK';

        // Teste 4: Places API
        const placesResponse = await fetch(
          `https://maps.googleapis.com/maps/api/place/textsearch/json?query=São Paulo&key=${apiKey}`
        );
        const placesData = await placesResponse.json();
        results.placesApi = placesData.status === 'OK';
      } catch (error) {
        console.error('Erro nos testes:', error);
      }
    }

    setTestResults(results);
    setTesting(false);
  };

  const getStatusIcon = (status: boolean) => {
    return status ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    );
  };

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
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <span className="text-sm font-medium">Chave da API configurada</span>
              {getStatusIcon(testResults.apiKey)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <span className="text-sm font-medium">Maps JavaScript API</span>
              {getStatusIcon(testResults.mapsApi)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <span className="text-sm font-medium">Directions API</span>
              {getStatusIcon(testResults.directionsApi)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <span className="text-sm font-medium">Places API</span>
              {getStatusIcon(testResults.placesApi)}
            </div>

            {!testResults.apiKey && (
              <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-700 dark:text-red-300">
                  Chave da API não configurada ou inválida
                </p>
              </div>
            )}

            {testResults.apiKey && (!testResults.mapsApi || !testResults.directionsApi) && (
              <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  Algumas APIs não estão funcionando. Verifique se estão ativadas no Google Cloud Console.
                </p>
              </div>
            )}

            {testResults.apiKey && testResults.mapsApi && testResults.directionsApi && (
              <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-700 dark:text-green-300">
                  ✅ Todas as APIs estão funcionando corretamente!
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