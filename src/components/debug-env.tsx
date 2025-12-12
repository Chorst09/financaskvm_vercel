"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function DebugEnv() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  
  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>Debug - Variáveis de Ambiente</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          <p><strong>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY:</strong></p>
          <p className="font-mono bg-gray-100 dark:bg-gray-800 p-2 rounded">
            {apiKey || 'undefined'}
          </p>
          <p><strong>Comprimento:</strong> {apiKey?.length || 0}</p>
          <p><strong>Primeiros 10 chars:</strong> {apiKey?.substring(0, 10) || 'N/A'}</p>
        </div>
      </CardContent>
    </Card>
  );
}