'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode, Copy, Clock, CheckCircle, RefreshCw, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function PixPaymentPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [qrCode, setQrCode] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'approved' | 'rejected' | 'unknown'>('pending');
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    // Capturar QR Code e ID do pagamento da URL
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const id = urlParams.get('id');

    if (code) {
      setQrCode(decodeURIComponent(code));
    }
    if (id) {
      setPaymentId(id);
    }
  }, []);

  useEffect(() => {
    if (!paymentId) {
      return;
    }

    checkPaymentStatus(false);
    const interval = setInterval(() => {
      checkPaymentStatus(false);
    }, 15000);

    return () => clearInterval(interval);
  }, [paymentId]);

  const checkPaymentStatus = async (showToast: boolean) => {
    if (!paymentId) {
      return;
    }

    setCheckingStatus(true);

    try {
      const response = await fetch(`/api/payments/status/${paymentId}`, {
        cache: 'no-store',
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível consultar o pagamento');
      }

      if (data.isApproved) {
        setPaymentStatus('approved');
        router.replace(`/checkout-result/success?payment_id=${encodeURIComponent(paymentId)}&status=approved`);
        return;
      }

      if (data.isRejected) {
        setPaymentStatus('rejected');
        router.replace(`/checkout-result/failure?payment_id=${encodeURIComponent(paymentId)}&status=${encodeURIComponent(data.status || 'rejected')}`);
        return;
      }

      setPaymentStatus(data.isPending ? 'pending' : 'unknown');

      if (showToast) {
        toast({
          title: data.isPending ? 'Pagamento ainda pendente' : 'Status atualizado',
          description: data.isPending
            ? 'Assim que for aprovado, sua licença será ativada automaticamente.'
            : `Status atual: ${data.status || 'desconhecido'}`,
        });
      }
    } catch (error) {
      if (showToast) {
        toast({
          title: "Erro",
          description: error instanceof Error ? error.message : "Não foi possível verificar o pagamento",
          variant: "destructive",
        });
      }
    } finally {
      setCheckingStatus(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(qrCode);
      setCopied(true);
      toast({
        title: "Copiado!",
        description: "Código PIX copiado para a área de transferência",
      });
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o código",
        variant: "destructive",
      });
    }
  };

  if (!qrCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
            <QrCode className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">QR Code não encontrado</h2>
          <p className="text-gray-600 mb-4">Não foi possível gerar o código PIX.</p>
          <Button onClick={() => router.back()}>
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <QrCode className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Pagamento via PIX
          </h1>
          <p className="text-lg text-gray-600">
            Escaneie o QR Code ou copie o código para pagar
          </p>
        </div>

        {/* PIX Card */}
        <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                <QrCode className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-green-800">
                  PIX Gerado
                </CardTitle>
                <CardDescription className="text-green-600">
                  Pagamento instantâneo 24/7
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* QR Code Display */}
            <div className="bg-white rounded-lg p-6 text-center">
              <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                {/* QR Code real usando uma biblioteca online ou placeholder melhorado */}
                <div className="w-full h-full flex items-center justify-center">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCode)}`}
                    alt="QR Code PIX"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      // Fallback para o placeholder se a imagem não carregar
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling as HTMLElement | null;
                      if (fallback) {
                        fallback.style.display = 'block';
                      }
                    }}
                  />
                  <div className="text-center hidden">
                    <QrCode className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">QR Code PIX</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Abra o app do seu banco e escaneie o código
              </p>
            </div>

            {/* PIX Code */}
            <div className="space-y-3">
              <h4 className="font-medium text-green-800">Código PIX (Copia e Cola):</h4>
              <div className="bg-white rounded-lg p-4 border-2 border-dashed border-green-300">
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm font-mono text-gray-700 break-all">
                    {qrCode}
                  </code>
                  <Button
                    onClick={copyToClipboard}
                    size="sm"
                    variant="outline"
                    className="flex-shrink-0"
                  >
                    {copied ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-4">
              <h4 className="font-medium text-green-800">Como pagar:</h4>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-green-600 font-bold text-sm">1</span>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Abra seu app bancário</h5>
                    <p className="text-gray-600 text-sm">Acesse a área PIX do seu banco ou carteira digital</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-green-600 font-bold text-sm">2</span>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Escaneie ou cole o código</h5>
                    <p className="text-gray-600 text-sm">Use a câmera para escanear ou cole o código copiado</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-green-600 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Confirme o pagamento</h5>
                    <p className="text-gray-600 text-sm">Verifique os dados e confirme a transação</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium text-blue-800 mb-1">Aguardando Pagamento</div>
                  <div className="text-blue-700">
                    Após o pagamento, sua licença será ativada automaticamente. 
                    Você receberá um email de confirmação.
                  </div>
                  <div className="mt-2 text-xs font-medium text-blue-900">
                    Status atual: {paymentStatus === 'pending' ? 'Pendente' : paymentStatus === 'approved' ? 'Aprovado' : paymentStatus === 'rejected' ? 'Rejeitado' : 'Em análise'}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                onClick={() => checkPaymentStatus(true)}
                disabled={checkingStatus}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${checkingStatus ? 'animate-spin' : ''}`} />
                Verificar Status
              </Button>
              
              <Link href="/checkout" className="flex-1">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar ao Checkout
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Problemas com o PIX?
          </h3>
          <p className="text-gray-600 mb-4">
            Se tiver dificuldades, tente usar outras formas de pagamento
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/checkout">
              <Button variant="outline" size="sm">
                Outras Formas de Pagamento
              </Button>
            </Link>
            <Button variant="outline" size="sm">
              Suporte
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
