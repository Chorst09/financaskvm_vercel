'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TestCheckoutPage() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testPixAPI = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/payments/create-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          planId: 'cmix2oshp0000kip69vlwpmgs',
          userEmail: 'test@example.com',
        }),
      });

      const data = await response.json();
      setResult(`PIX API Status: ${response.status}\nData: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      setResult(`PIX API Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testPaymentAPI = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/payments/create-public-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          planId: 'cmix2oshp0000kip69vlwpmgs',
          userEmail: 'test@example.com',
        }),
      });

      const data = await response.json();
      setResult(`Payment API Status: ${response.status}\nData: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      setResult(`Payment API Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Test Checkout APIs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={testPixAPI} disabled={loading}>
              Test PIX API
            </Button>
            <Button onClick={testPaymentAPI} disabled={loading}>
              Test Payment API
            </Button>
          </div>
          
          {result && (
            <div className="bg-gray-100 p-4 rounded-lg">
              <pre className="text-sm whitespace-pre-wrap">{result}</pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}