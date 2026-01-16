import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <div className="bg-card rounded-lg shadow-lg p-8 space-y-6">
          <h1 className="text-3xl font-bold">Política de Privacidade</h1>
          <p className="text-muted-foreground">
            Última atualização: {new Date().toLocaleDateString('pt-BR')}
          </p>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">1. Introdução</h2>
            <p>
              Bem-vindo ao Finanças Zen. Esta Política de Privacidade explica como coletamos, usamos, 
              armazenamos e protegemos suas informações pessoais quando você usa nosso aplicativo de 
              gestão financeira pessoal.
            </p>
            <p>
              Ao usar o Finanças Zen, você concorda com a coleta e uso de informações de acordo com 
              esta política. Levamos sua privacidade a sério e nos comprometemos a proteger seus dados.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">2. Informações que Coletamos</h2>
            
            <h3 className="text-xl font-semibold">2.1 Informações de Conta</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Nome completo</li>
              <li>Endereço de e-mail</li>
              <li>Foto de perfil (quando você faz login com Google)</li>
              <li>Senha criptografada (quando você cria conta com e-mail)</li>
            </ul>

            <h3 className="text-xl font-semibold">2.2 Dados Financeiros</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Transações financeiras (receitas e despesas)</li>
              <li>Categorias de gastos</li>
              <li>Contas bancárias e cartões de crédito (apenas nomes e saldos)</li>
              <li>Previsões e orçamentos</li>
              <li>Metas financeiras</li>
              <li>Investimentos</li>
              <li>Dados de veículos e despesas relacionadas</li>
              <li>Dados de reformas e viagens</li>
            </ul>

            <h3 className="text-xl font-semibold">2.3 Dados de Uso</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Logs de acesso e atividades no aplicativo</li>
              <li>Preferências e configurações</li>
              <li>Informações do dispositivo e navegador</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">3. Como Usamos Suas Informações</h2>
            <p>Utilizamos suas informações para:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Fornecer e manter o serviço de gestão financeira</li>
              <li>Processar e armazenar suas transações financeiras</li>
              <li>Gerar relatórios e análises personalizadas</li>
              <li>Sincronizar seus dados com Google Drive (opcional)</li>
              <li>Criar eventos no Google Calendar (opcional)</li>
              <li>Enviar notificações sobre vencimentos e alertas</li>
              <li>Melhorar e personalizar sua experiência</li>
              <li>Fornecer suporte técnico</li>
              <li>Proteger contra fraudes e abusos</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">4. Armazenamento e Segurança</h2>
            
            <h3 className="text-xl font-semibold">4.1 Onde Armazenamos</h3>
            <p>
              Seus dados são armazenados de forma segura em servidores na nuvem (Neon PostgreSQL) 
              com criptografia em trânsito e em repouso. Quando você opta por usar o backup no 
              Google Drive, uma cópia dos seus dados é armazenada em uma pasta privada do seu 
              Google Drive, acessível apenas por você e pelo aplicativo.
            </p>

            <h3 className="text-xl font-semibold">4.2 Medidas de Segurança</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Criptografia SSL/TLS para todas as comunicações</li>
              <li>Senhas criptografadas com bcrypt</li>
              <li>Autenticação segura via NextAuth.js</li>
              <li>Tokens de acesso com expiração automática</li>
              <li>Isolamento de dados por usuário</li>
              <li>Backups automáticos regulares</li>
            </ul>

            <h3 className="text-xl font-semibold">4.3 Retenção de Dados</h3>
            <p>
              Mantemos seus dados enquanto sua conta estiver ativa. Quando você deletar sua conta, 
              todos os seus dados serão permanentemente removidos de nossos servidores dentro de 30 dias.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">5. Compartilhamento de Informações</h2>
            <p>
              <strong>Não vendemos, alugamos ou compartilhamos suas informações pessoais com terceiros 
              para fins de marketing.</strong>
            </p>
            <p>Podemos compartilhar informações apenas nas seguintes situações:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Com seu consentimento:</strong> Quando você compartilha acesso com outras 
                pessoas (cônjuge, contador, etc.)
              </li>
              <li>
                <strong>Serviços do Google:</strong> Quando você opta por usar Google Drive ou 
                Google Calendar, compartilhamos apenas os dados necessários para essas integrações
              </li>
              <li>
                <strong>Requisitos legais:</strong> Se formos obrigados por lei, ordem judicial ou 
                processo legal
              </li>
              <li>
                <strong>Proteção de direitos:</strong> Para proteger nossos direitos, propriedade 
                ou segurança, ou de nossos usuários
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">6. Integrações com Terceiros</h2>
            
            <h3 className="text-xl font-semibold">6.1 Google OAuth</h3>
            <p>
              Quando você faz login com Google, recebemos seu nome, e-mail e foto de perfil. 
              Não temos acesso à sua senha do Google.
            </p>

            <h3 className="text-xl font-semibold">6.2 Google Drive</h3>
            <p>
              Se você optar por usar o backup no Google Drive, criamos uma pasta privada 
              (appDataFolder) no seu Drive onde salvamos cópias dos seus dados. Apenas você 
              e o aplicativo têm acesso a essa pasta.
            </p>

            <h3 className="text-xl font-semibold">6.3 Google Calendar</h3>
            <p>
              Se você optar por sincronizar vencimentos com o Google Calendar, criamos eventos 
              no seu calendário com as informações das suas previsões financeiras.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">7. Seus Direitos</h2>
            <p>Você tem os seguintes direitos sobre seus dados:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Acesso:</strong> Você pode acessar todos os seus dados a qualquer momento 
                através do aplicativo
              </li>
              <li>
                <strong>Exportação:</strong> Você pode exportar todos os seus dados em formato JSON 
                através da página de Configurações
              </li>
              <li>
                <strong>Correção:</strong> Você pode editar ou corrigir suas informações a qualquer momento
              </li>
              <li>
                <strong>Exclusão:</strong> Você pode deletar sua conta e todos os dados associados
              </li>
              <li>
                <strong>Portabilidade:</strong> Você pode transferir seus dados para outro serviço 
                usando a função de exportação
              </li>
              <li>
                <strong>Revogação:</strong> Você pode revogar o acesso ao Google Drive e Calendar 
                a qualquer momento
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">8. Cookies e Tecnologias Similares</h2>
            <p>
              Utilizamos cookies e tecnologias similares para manter sua sessão ativa e melhorar 
              sua experiência. Os cookies que usamos incluem:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Cookies de sessão:</strong> Para manter você logado (next-auth.session-token)
              </li>
              <li>
                <strong>Cookies de preferências:</strong> Para lembrar suas configurações
              </li>
            </ul>
            <p>
              Você pode configurar seu navegador para recusar cookies, mas isso pode afetar o 
              funcionamento do aplicativo.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">9. Privacidade de Crianças</h2>
            <p>
              Nosso serviço não é direcionado a menores de 18 anos. Não coletamos intencionalmente 
              informações pessoais de crianças. Se você é pai/mãe ou responsável e sabe que seu 
              filho nos forneceu dados pessoais, entre em contato conosco.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">10. Alterações nesta Política</h2>
            <p>
              Podemos atualizar nossa Política de Privacidade periodicamente. Notificaremos você 
              sobre quaisquer alterações publicando a nova política nesta página e atualizando a 
              data de "última atualização".
            </p>
            <p>
              Recomendamos que você revise esta política periodicamente para quaisquer alterações. 
              As alterações entram em vigor quando publicadas nesta página.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">11. Contato</h2>
            <p>
              Se você tiver dúvidas sobre esta Política de Privacidade ou sobre como tratamos 
              seus dados, entre em contato conosco:
            </p>
            <ul className="list-none space-y-2">
              <li>
                <strong>E-mail:</strong>{' '}
                <a href="mailto:chorstconsult@gmail.com" className="text-primary hover:underline">
                  chorstconsult@gmail.com
                </a>
              </li>
              <li>
                <strong>Website:</strong>{' '}
                <a href="https://financaszen.com.br" className="text-primary hover:underline">
                  https://financaszen.com.br
                </a>
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">12. Lei Geral de Proteção de Dados (LGPD)</h2>
            <p>
              Este aplicativo está em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei 
              nº 13.709/2018). Você tem direito a:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Confirmação da existência de tratamento de dados</li>
              <li>Acesso aos dados</li>
              <li>Correção de dados incompletos, inexatos ou desatualizados</li>
              <li>Anonimização, bloqueio ou eliminação de dados desnecessários</li>
              <li>Portabilidade dos dados</li>
              <li>Eliminação dos dados tratados com seu consentimento</li>
              <li>Informação sobre compartilhamento de dados</li>
              <li>Revogação do consentimento</li>
            </ul>
          </section>

          <div className="pt-6 border-t">
            <p className="text-sm text-muted-foreground">
              Ao usar o Finanças Zen, você concorda com esta Política de Privacidade.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
