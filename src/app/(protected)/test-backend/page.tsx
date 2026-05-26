'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useVehiclesBackend } from '@/hooks/useVehiclesBackend';
import { useForecastsBackend } from '@/hooks/useForecastsBackend';
import { apiClient } from '@/lib/api-client-backend';

export default function TestBackendPage() {
  const { data: session } = useSession();
  const { vehicles, loading: vehiclesLoading, error: vehiclesError } = useVehiclesBackend();
  const { forecasts, loading: forecastsLoading, error: forecastsError } = useForecastsBackend();
  const [testResults, setTestResults] = useState<string[]>([]);

  const addTestResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`]);
  };

  const testBackendConnection = async () => {
    try {
      addTestResult('🔍 Testando conexão com backend...');
      
      // Test health endpoint
      const response = await fetch('http://localhost:3001/health');
      const health = await response.json();
      addTestResult(`✅ Backend health: ${health.status}`);
      
      // Test auth endpoint
      if (session?.user?.token) {
        const userResponse = await apiClient.getCurrentUser();
        addTestResult(`✅ Auth test: ${userResponse.data?.email || 'OK'}`);
      } else {
        addTestResult('⚠️ No auth token available');
      }
      
    } catch (error) {
      addTestResult(`❌ Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  const testVehicleAPI = async () => {
    try {
      addTestResult('🚗 Testando API de veículos...');
      
      const response = await apiClient.getVehicles();
      addTestResult(`✅ Veículos encontrados: ${response.data?.length || 0}`);
      
    } catch (error) {
      addTestResult(`❌ Erro veículos: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  const testForecastAPI = async () => {
    try {
      addTestResult('📊 Testando API de previsões...');
      
      const response = await apiClient.getForecasts();
      addTestResult(`✅ Previsões encontradas: ${response.data?.length || 0}`);
      
    } catch (error) {
      addTestResult(`❌ Erro previsões: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Teste de Integração Backend</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Session Info */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-3">Informações da Sessão</h2>
          <div className="space-y-2 text-sm">
            <p><strong>Email:</strong> {session?.user?.email || 'N/A'}</p>
            <p><strong>ID:</strong> {session?.user?.id || 'N/A'}</p>
            <p><strong>Token:</strong> {session?.user?.token ? 'Presente' : 'Ausente'}</p>
          </div>
        </div>

        {/* Test Controls */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-3">Testes</h2>
          <div className="space-y-2">
            <button
              onClick={testBackendConnection}
              className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Testar Conexão Backend
            </button>
            <button
              onClick={testVehicleAPI}
              className="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Testar API Veículos
            </button>
            <button
              onClick={testForecastAPI}
              className="w-full bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
            >
              Testar API Previsões
            </button>
          </div>
        </div>

        {/* Vehicles Data */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-3">Veículos (Hook)</h2>
          {vehiclesLoading ? (
            <p>Carregando...</p>
          ) : vehiclesError ? (
            <p className="text-red-500">Erro: {vehiclesError}</p>
          ) : (
            <div>
              <p className="mb-2">Total: {vehicles.length}</p>
              {vehicles.map(vehicle => (
                <div key={vehicle.id} className="text-sm border-b py-1">
                  {vehicle.name} - {vehicle.brand} {vehicle.model} ({vehicle.year})
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Forecasts Data */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-3">Previsões (Hook)</h2>
          {forecastsLoading ? (
            <p>Carregando...</p>
          ) : forecastsError ? (
            <p className="text-red-500">Erro: {forecastsError}</p>
          ) : (
            <div>
              <p className="mb-2">Total: {forecasts.length}</p>
              {forecasts.slice(0, 5).map(forecast => (
                <div key={forecast.id} className="text-sm border-b py-1">
                  {forecast.description} - R$ {forecast.amount} ({forecast.type})
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Test Results */}
      <div className="mt-6 bg-gray-100 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-3">Resultados dos Testes</h2>
        <div className="space-y-1 text-sm font-mono">
          {testResults.map((result, index) => (
            <div key={index}>{result}</div>
          ))}
        </div>
        {testResults.length > 0 && (
          <button
            onClick={() => setTestResults([])}
            className="mt-3 bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
          >
            Limpar Resultados
          </button>
        )}
      </div>
    </div>
  );
}
// @ts-nocheck
