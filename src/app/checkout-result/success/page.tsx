'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Crown, ArrowRight, Mail, Key } from 'lucide-react';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const [paymentInfo, setPaymentInfo] = useState<any>(null);

  useEffect(() => {
    // Capturar informações do pagamento da URL
    const urlParams = new URLSearchParams(window.location.search);
    const paymentId = urlParams.get('payment_id');
    const status = urlParams.get('status');
    const externalReference = urlParams.get('external_reference');

    setPaymentInfo({
      paymentId,
      status,
      externalReference,
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Success Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Pagamento Aprovado!
          </h1>
          <p className="text-lg text-gray-600">
            Sua licença foi ativada com sucesso
          </p>
        </div>

        {/* Success Card */}
        <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-green-800">
                  Licença Ativada
                </CardTitle>
                <CardDescription className="text-green-600">
                  Seu acesso premium foi liberado
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Payment Info */}
            {paymentInfo?.paymentId && (
              <div className="bg-white/50 rounded-lg p-4">
                <h4 className="font-medium text-green-800 mb-2">Informações do Pagamento</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID do Pagamento:</span>
                    <span className="font-mono text-gray-900">{paymentInfo.paymentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-semibold text-green-600">Aprovado</span>
                  </div>
                </div>
              </div>
            )}

            {/* Next Steps */}
            <div className="space-y-4">
              <h4 className="font-medium text-green-800">Próximos Passos:</h4>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Verifique seu Email</h5>
                    <p className="text-gray-600 text-sm">Enviamos um email com sua chave de licença e instruções</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Key className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Faça Login</h5>
                    <p className="text-gray-600 text-sm">Use suas credenciais para acessar o sistema completo</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/auth/signin" className="flex-1">
                <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all">
                  <Key className="w-4 h-4 mr-2" />
                  Fazer Login
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full">
                  Voltar ao Início
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Precisa de Ajuda?
          </h3>
          <p className="text-gray-600 mb-4">
            Se tiver alguma dúvida ou problema, entre em contato conosco
          </p>
          <Button variant="outline" size="sm">
            Suporte
          </Button>
        </div>
      </div>
    </div>
  );
}