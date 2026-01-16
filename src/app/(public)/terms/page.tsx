import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function TermsPage() {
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
          <h1 className="text-3xl font-bold">Termos de Serviço</h1>
          <p className="text-muted-foreground">
            Última atualização: {new Date().toLocaleDateString('pt-BR')}
          </p>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">1. Aceitação dos Termos</h2>
            <p>
              Bem-vindo ao Finanças Zen. Ao acessar e usar este aplicativo, você concorda em cumprir 
              e estar vinculado aos seguintes Termos de Serviço. Se você não concordar com qualquer 
              parte destes termos, não use o aplicativo.
            </p>
            <p>
              Estes termos se aplicam a todos os visitantes, usuários e outras pessoas que acessam 
              ou usam o serviço.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">2. Descrição do Serviço</h2>
            <p>
              O Finanças Zen é um aplicativo de gestão financeira pessoal que permite aos usuários:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Registrar e categorizar transações financeiras</li>
              <li>Gerenciar contas bancárias e cartões de crédito</li>
              <li>Criar e acompanhar orçamentos e previsões</li>
              <li>Definir e monitorar metas financeiras</li>
              <li>Gerar relatórios e análises financeiras</li>
              <li>Fazer backup de dados no Google Drive</li>
              <li>Sincronizar vencimentos com Google Calendar</li>
              <li>Compartilhar acesso com outras pessoas</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">3. Cadastro e Conta</h2>
            
            <h3 className="text-xl font-semibold">3.1 Criação de Conta</h3>
            <p>
              Para usar o Finanças Zen, você deve criar uma conta fornecendo informações precisas, 
              completas e atualizadas. Você pode criar uma conta usando:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>E-mail e senha</li>
              <li>Conta do Google (OAuth)</li>
            </ul>

            <h3 className="text-xl font-semibold">3.2 Responsabilidade da Conta</h3>
            <p>
              Você é responsável por:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Manter a confidencialidade da sua senha</li>
              <li>Todas as atividades que ocorrem em sua conta</li>
              <li>Notificar-nos imediatamente sobre qualquer uso não autorizado</li>
              <li>Garantir que suas informações de conta estejam sempre atualizadas</li>
            </ul>

            <h3 className="text-xl font-semibold">3.3 Idade Mínima</h3>
            <p>
              Você deve ter pelo menos 18 anos de idade para usar este serviço. Ao criar uma conta, 
              você declara que tem pelo menos 18 anos.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">4. Uso Aceitável</h2>
            
            <h3 className="text-xl font-semibold">4.1 Você Concorda em:</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Usar o serviço apenas para fins legais e pessoais</li>
              <li>Fornecer informações precisas e verdadeiras</li>
              <li>Manter a segurança da sua conta</li>
              <li>Respeitar os direitos de outros usuários</li>
              <li>Cumprir todas as leis aplicáveis</li>
            </ul>

            <h3 className="text-xl font-semibold">4.2 Você NÃO Pode:</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Usar o serviço para atividades ilegais ou fraudulentas</li>
              <li>Tentar acessar contas de outros usuários</li>
              <li>Interferir ou interromper o funcionamento do serviço</li>
              <li>Fazer engenharia reversa ou tentar extrair o código-fonte</li>
              <li>Usar bots, scripts ou automação não autorizada</li>
              <li>Revender ou redistribuir o serviço</li>
              <li>Violar direitos de propriedade intelectual</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">5. Dados e Privacidade</h2>
            <p>
              O uso de seus dados pessoais é regido por nossa{' '}
              <Link href="/privacy" className="text-primary hover:underline">
                Política de Privacidade
              </Link>
              . Ao usar o serviço, você concorda com a coleta e uso de informações conforme 
              descrito na Política de Privacidade.
            </p>
            <p>
              Você mantém todos os direitos sobre seus dados financeiros. Nós não vendemos, 
              alugamos ou compartilhamos seus dados com terceiros para fins de marketing.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">6. Propriedade Intelectual</h2>
            <p>
              O Finanças Zen e todo o seu conteúdo, recursos e funcionalidades (incluindo, mas não 
              se limitando a, informações, software, texto, displays, imagens, vídeo e áudio, e o 
              design, seleção e arranjo dos mesmos) são de propriedade exclusiva do desenvolvedor 
              e são protegidos por leis de direitos autorais, marcas registradas e outras leis de 
              propriedade intelectual.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">7. Backup e Perda de Dados</h2>
            
            <h3 className="text-xl font-semibold">7.1 Backups Automáticos</h3>
            <p>
              Realizamos backups regulares dos dados armazenados em nossos servidores. No entanto, 
              recomendamos fortemente que você:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Faça backups regulares usando a função de exportação</li>
              <li>Use a sincronização com Google Drive (opcional)</li>
              <li>Mantenha cópias locais dos seus dados importantes</li>
            </ul>

            <h3 className="text-xl font-semibold">7.2 Limitação de Responsabilidade</h3>
            <p>
              Embora façamos o possível para proteger seus dados, não podemos garantir que não 
              haverá perda de dados devido a:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Falhas técnicas ou de hardware</li>
              <li>Ataques cibernéticos</li>
              <li>Desastres naturais</li>
              <li>Erros humanos</li>
            </ul>
            <p>
              <strong>Você é responsável por manter backups adequados dos seus dados.</strong>
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">8. Disponibilidade do Serviço</h2>
            <p>
              Nos esforçamos para manter o serviço disponível 24/7, mas não garantimos que:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>O serviço estará sempre disponível ou ininterrupto</li>
              <li>O serviço será livre de erros ou bugs</li>
              <li>Os defeitos serão corrigidos imediatamente</li>
            </ul>
            <p>
              Podemos suspender, retirar ou restringir a disponibilidade do serviço para 
              manutenção, atualizações ou por outros motivos, com ou sem aviso prévio.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">9. Limitações e Isenções de Responsabilidade</h2>
            
            <h3 className="text-xl font-semibold">9.1 Serviço "Como Está"</h3>
            <p>
              O serviço é fornecido "como está" e "conforme disponível", sem garantias de qualquer 
              tipo, expressas ou implícitas, incluindo, mas não se limitando a:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Garantias de comercialização</li>
              <li>Adequação a um propósito específico</li>
              <li>Não violação de direitos</li>
              <li>Precisão ou confiabilidade</li>
            </ul>

            <h3 className="text-xl font-semibold">9.2 Não Somos Consultores Financeiros</h3>
            <p>
              <strong>O Finanças Zen é uma ferramenta de organização financeira pessoal.</strong> 
              Não fornecemos:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Consultoria financeira profissional</li>
              <li>Aconselhamento de investimentos</li>
              <li>Planejamento tributário</li>
              <li>Serviços contábeis</li>
            </ul>
            <p>
              Para decisões financeiras importantes, consulte um profissional qualificado.
            </p>

            <h3 className="text-xl font-semibold">9.3 Limitação de Responsabilidade</h3>
            <p>
              Em nenhuma circunstância seremos responsáveis por:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Perdas financeiras decorrentes do uso do serviço</li>
              <li>Decisões financeiras tomadas com base nos dados do aplicativo</li>
              <li>Erros ou imprecisões nos cálculos ou relatórios</li>
              <li>Perda de dados ou informações</li>
              <li>Danos indiretos, incidentais ou consequenciais</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">10. Compartilhamento de Acesso</h2>
            <p>
              O aplicativo permite que você compartilhe acesso aos seus dados com outras pessoas 
              (cônjuge, contador, etc.). Ao compartilhar acesso:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Você é responsável por quem você autoriza</li>
              <li>Você pode revogar o acesso a qualquer momento</li>
              <li>A pessoa autorizada terá acesso aos dados conforme o nível de permissão concedido</li>
              <li>Você é responsável pelas ações realizadas por pessoas autorizadas</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">11. Integrações com Terceiros</h2>
            <p>
              O aplicativo se integra com serviços de terceiros (Google Drive, Google Calendar). 
              Ao usar essas integrações:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Você concorda com os termos de serviço desses terceiros</li>
              <li>Não somos responsáveis por problemas causados por esses serviços</li>
              <li>Você pode desconectar essas integrações a qualquer momento</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">12. Modificações do Serviço</h2>
            <p>
              Reservamos o direito de:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Modificar ou descontinuar o serviço a qualquer momento</li>
              <li>Adicionar ou remover funcionalidades</li>
              <li>Alterar preços ou planos (com aviso prévio)</li>
              <li>Atualizar estes Termos de Serviço</li>
            </ul>
            <p>
              Notificaremos você sobre mudanças significativas através do e-mail cadastrado ou 
              através de um aviso no aplicativo.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">13. Encerramento</h2>
            
            <h3 className="text-xl font-semibold">13.1 Por Você</h3>
            <p>
              Você pode encerrar sua conta a qualquer momento através das configurações do aplicativo. 
              Ao encerrar:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Seus dados serão permanentemente deletados em até 30 dias</li>
              <li>Você perderá acesso a todos os dados e funcionalidades</li>
              <li>Backups no Google Drive não serão deletados automaticamente</li>
            </ul>

            <h3 className="text-xl font-semibold">13.2 Por Nós</h3>
            <p>
              Podemos suspender ou encerrar sua conta se:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Você violar estes Termos de Serviço</li>
              <li>Você usar o serviço de forma fraudulenta ou ilegal</li>
              <li>Sua conta ficar inativa por mais de 2 anos</li>
              <li>For necessário por razões legais ou regulatórias</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">14. Lei Aplicável</h2>
            <p>
              Estes Termos de Serviço são regidos pelas leis da República Federativa do Brasil. 
              Qualquer disputa relacionada a estes termos será resolvida nos tribunais brasileiros.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">15. Alterações nos Termos</h2>
            <p>
              Podemos revisar estes Termos de Serviço periodicamente. A versão mais atual estará 
              sempre disponível nesta página. Se fizermos alterações significativas, notificaremos 
              você por e-mail ou através de um aviso no aplicativo.
            </p>
            <p>
              Seu uso continuado do serviço após as alterações constitui sua aceitação dos novos termos.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">16. Contato</h2>
            <p>
              Se você tiver dúvidas sobre estes Termos de Serviço, entre em contato conosco:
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
            <h2 className="text-2xl font-semibold">17. Disposições Gerais</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Integralidade:</strong> Estes termos constituem o acordo completo entre 
                você e o Finanças Zen
              </li>
              <li>
                <strong>Renúncia:</strong> A falha em fazer cumprir qualquer direito não constitui 
                renúncia a esse direito
              </li>
              <li>
                <strong>Divisibilidade:</strong> Se qualquer disposição for considerada inválida, 
                as demais permanecerão em vigor
              </li>
              <li>
                <strong>Cessão:</strong> Você não pode transferir seus direitos sob estes termos 
                sem nosso consentimento
              </li>
            </ul>
          </section>

          <div className="pt-6 border-t">
            <p className="text-sm text-muted-foreground">
              Ao usar o Finanças Zen, você concorda com estes Termos de Serviço.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
