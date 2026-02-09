'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { 
  ArrowLeft, 
  Mail, 
  CheckCircle, 
  Shield, 
  Clock, 
  Sparkles,
  Lock,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  Key
} from 'lucide-react';

interface ForgotPasswordFormProps {
  onBack: () => void;
}

export function ForgotPasswordForm({ onBack }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
      } else {
        setError(data.error || 'Erro ao solicitar recuperação de senha');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 relative overflow-hidden">
        {/* Background decorativo */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute top-40 left-40 w-80 h-80 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>

        <div className="relative z-10 flex min-h-screen">
          {/* Lado esquerdo - Informações de segurança */}
          <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 py-16">
            <div className="max-w-lg">
              {/* Logo */}
              <div className="mb-8 flex items-center space-x-4">
                <img 
                  src="/logo.svg" 
                  alt="Finanças Zen" 
                  className="h-16 w-16"
                />
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Finanças Zen</h1>
                </div>
              </div>

              {/* Título */}
              <div className="mb-12">
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
                  Recuperação de senha
                  <span className="text-green-400 block">segura e rápida</span>
                </h1>
                <p className="text-xl text-slate-700 dark:text-gray-300 leading-relaxed">
                  Seu acesso será restaurado em poucos minutos com total segurança 
                  e proteção dos seus dados financeiros.
                </p>
              </div>

              {/* Processo de recuperação */}
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Email Enviado</h3>
                    <p className="text-slate-700 dark:text-gray-300">Instruções seguras enviadas para sua caixa de entrada</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Shield className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Link Seguro</h3>
                    <p className="text-slate-700 dark:text-gray-300">Token criptografado válido por apenas 1 hora</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                    <Key className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Nova Senha</h3>
                    <p className="text-slate-700 dark:text-gray-300">Defina uma nova senha forte e segura</p>
                  </div>
                </div>
              </div>

              {/* Garantias de segurança */}
              <div className="mt-12 bg-white/70 dark:bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center">
                  <Shield className="w-5 h-5 text-green-400 mr-2" />
                  Garantias de Segurança
                </h3>
                <div className="space-y-3 text-sm text-slate-700 dark:text-gray-300">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Criptografia de nível bancário</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Token único e temporário</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Seus dados permanecem protegidos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lado direito - Confirmação de envio */}
          <div className="w-full lg:w-1/2 flex items-start justify-center px-4 py-8 pt-16">
            <div className="w-full max-w-md">
              {/* Logo mobile */}
              <div className="lg:hidden text-center mb-8">
                <div className="flex items-center justify-center space-x-3">
                  <img 
                    src="/logo.svg" 
                    alt="Finanças Zen" 
                    className="h-16 w-16"
                  />
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Finanças Zen</h1>
                </div>
              </div>

              <Card className="backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl hover-lift fade-in">
                <CardHeader className="space-y-2 pb-6">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <Mail className="w-10 h-10 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">
                      Email Enviado com Sucesso!
                    </CardTitle>
                    <CardDescription className="text-slate-600 dark:text-gray-300 mt-2">
                      Verifique sua caixa de entrada para continuar
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Confirmação principal */}
                  <div className="bg-green-900/30 border border-green-700 rounded-xl p-4">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-300 mb-2">
                          📧 Instruções enviadas!
                        </p>
                        <p className="text-sm text-green-200">
                          Se o email <strong className="font-semibold">{email}</strong> estiver 
                          cadastrado, você receberá as instruções para redefinir sua senha.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Próximos passos */}
                  <div className="bg-blue-900/30 border border-blue-700 rounded-xl p-4">
                    <h4 className="font-medium text-blue-300 mb-3 flex items-center">
                      <Sparkles className="w-5 h-5 mr-2" />
                      Próximos Passos
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
                        <p className="text-sm text-blue-200">Verifique sua caixa de entrada (e spam)</p>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
                        <p className="text-sm text-blue-200">Clique no link seguro do email</p>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</div>
                        <p className="text-sm text-blue-200">Defina sua nova senha</p>
                      </div>
                    </div>
                  </div>

                  {/* Informações importantes */}
                  <div className="bg-amber-900/30 border border-amber-700 rounded-xl p-4">
                    <h4 className="font-medium text-amber-300 mb-3 flex items-center">
                      <Clock className="w-5 h-5 mr-2" />
                      Informações Importantes
                    </h4>
                    <ul className="space-y-2 text-sm text-amber-200">
                      <li className="flex items-start space-x-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>O link é válido por apenas <strong>1 hora</strong></span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <Mail className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>Verifique também a pasta de spam</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <RefreshCw className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>Pode levar alguns minutos para chegar</span>
                      </li>
                    </ul>
                  </div>

                  {/* Ações */}
                  <div className="space-y-3">
                    <Button 
                      onClick={onBack}
                      className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      <span>Voltar ao Login</span>
                    </Button>
                    
                    <Button 
                      onClick={() => {
                        setSuccess(false);
                        setEmail('');
                        setError('');
                      }}
                      variant="outline"
                      className="w-full h-12 rounded-xl border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-slate-600 transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <RefreshCw className="w-5 h-5" />
                      <span>Enviar para outro email</span>
                    </Button>
                  </div>

                  {/* Garantias de segurança */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-center space-x-6 text-xs text-slate-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Shield className="w-3 h-3" />
                        <span>SSL 256-bit</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Lock className="w-3 h-3" />
                        <span>Criptografado</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Seguro</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <style jsx>{`
          @keyframes blob {
            0% { transform: translate(0px, 0px) scale(1); }
            33% { transform: translate(30px, -50px) scale(1.1); }
            66% { transform: translate(-20px, 20px) scale(0.9); }
            100% { transform: translate(0px, 0px) scale(1); }
          }
          .animate-blob { animation: blob 7s infinite; }
          .animation-delay-2000 { animation-delay: 2s; }
          .animation-delay-4000 { animation-delay: 4s; }
          .fade-in { animation: fadeIn 0.6s ease-out; }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .hover-lift { transition: transform 0.2s ease, box-shadow 0.2s ease; }
          .hover-lift:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900 dark:to-indigo-900 relative overflow-hidden">
      {/* Background decorativo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-indigo-500/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Lado esquerdo - Informações sobre recuperação */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 py-16">
          <div className="max-w-lg">
            {/* Logo */}
            <div className="mb-8 flex items-center space-x-4">
              <img 
                src="/logo.svg" 
                alt="Finanças Zen" 
                className="h-16 w-16"
              />
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Finanças Zen</h1>
              </div>
            </div>

            {/* Título */}
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
                Recupere seu acesso de forma
                <span className="text-blue-400 block">segura e rápida</span>
              </h1>
              <p className="text-xl text-slate-700 dark:text-gray-300 leading-relaxed">
                Processo simples e seguro para restaurar o acesso à sua conta 
                e continuar gerenciando suas finanças.
              </p>
            </div>

            {/* Processo de recuperação */}
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Mail className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Email Seguro</h3>
                  <p className="text-slate-700 dark:text-gray-300">Enviamos um link criptografado para seu email</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Proteção Total</h3>
                  <p className="text-slate-700 dark:text-gray-300">Seus dados financeiros permanecem seguros</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Acesso Rápido</h3>
                  <p className="text-slate-700 dark:text-gray-300">Processo completo em menos de 5 minutos</p>
                </div>
              </div>
            </div>

            {/* Estatísticas de segurança */}
            <div className="mt-12 bg-white/70 dark:bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Segurança Garantida</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">256-bit</div>
                  <div className="text-sm text-slate-700 dark:text-gray-300">Criptografia SSL</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">1h</div>
                  <div className="text-sm text-slate-700 dark:text-gray-300">Validade do link</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lado direito - Formulário de recuperação */}
        <div className="w-full lg:w-1/2 flex items-start justify-center px-4 py-8 pt-16">
          <div className="w-full max-w-md">
            {/* Logo mobile */}
            <div className="lg:hidden text-center mb-8">
              <div className="flex items-center justify-center space-x-3">
                <img 
                  src="/logo.svg" 
                  alt="Finanças Zen" 
                  className="h-16 w-16"
                />
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Finanças Zen</h1>
              </div>
            </div>

            <Card className="backdrop-blur-sm bg-white/90 dark:bg-slate-800/90 shadow-2xl border border-slate-200 dark:border-slate-700 rounded-2xl hover-lift fade-in">
              <CardHeader className="space-y-2 pb-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Key className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">
                    Recuperar Senha
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-gray-300 mt-2">
                    Digite seu email para receber as instruções seguras
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {error && (
                    <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl flex items-start space-x-2">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{error}</span>
                    </div>
                  )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">
                      Email cadastrado
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-gray-400 w-5 h-5" />
                      <Input
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                        className="h-12 rounded-xl bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500 pl-12"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-2" 
                    disabled={loading || !email}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <span>Enviar Instruções</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </Button>
                </form>

                {/* Informação de segurança */}
                <div className="bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl p-4">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-2 flex items-center">
                    <Shield className="w-4 h-4 mr-2 text-slate-500 dark:text-gray-400" />
                    Política de Segurança
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-gray-300">
                    Por motivos de segurança, sempre mostraremos a mensagem de confirmação, 
                    mesmo se o email não estiver cadastrado em nossa base.
                  </p>
                </div>

                {/* Voltar ao login */}
                <div className="text-center pt-4 border-t border-slate-200 dark:border-slate-700">
                  <Button 
                    onClick={onBack}
                    variant="ghost" 
                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors flex items-center space-x-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Voltar ao login</span>
                  </Button>
                </div>

                {/* Garantias de segurança */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-center space-x-6 text-xs text-slate-500 dark:text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Shield className="w-3 h-3" />
                      <span>SSL 256-bit</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Lock className="w-3 h-3" />
                      <span>Criptografado</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>LGPD Compliant</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        .fade-in { animation: fadeIn 0.6s ease-out; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .hover-lift { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .hover-lift:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
      `}</style>
    </div>
  );
}
