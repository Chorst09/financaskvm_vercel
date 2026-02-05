/**
 * Script para verificar e atualizar o role do usuário "Chorst Admin" (chorst@gmail.com)
 * 
 * Uso:
 *   npm run check-chorst-admin
 *   ou
 *   npx ts-node scripts/check-chorst-admin.ts
 * 
 * Descrição:
 *   1. Conecta ao banco de dados PostgreSQL
 *   2. Procura pelo usuário com email: chorst@gmail.com
 *   3. Verifica o role atual
 *   4. Se não for 'admin', atualiza para 'admin'
 *   5. Exibe relatório detalhado
 */

import { prisma } from '../src/lib/prisma';

interface CheckResult {
  success: boolean;
  userFound: boolean;
  email?: string;
  name?: string;
  previousRole?: string;
  currentRole?: string;
  wasUpdated: boolean;
  message: string;
  timestamp: string;
}

async function checkAndFixAdmin(): Promise<CheckResult> {
  const timestamp = new Date().toISOString();
  
  try {
    console.log('\n' + '='.repeat(60));
    console.log('🔍 VERIFICAÇÃO DE ROLE - CHORST ADMIN');
    console.log('='.repeat(60));
    console.log(`⏰ Timestamp: ${timestamp}`);
    console.log('');
    
    // Procurar usuário
    console.log('📧 Procurando usuário: chorst@gmail.com');
    const user = await prisma.user.findUnique({
      where: { email: 'chorst@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado no banco de dados');
      console.log('');
      return {
        success: false,
        userFound: false,
        wasUpdated: false,
        message: 'Usuário chorst@gmail.com não encontrado no banco de dados',
        timestamp
      };
    }
    
    console.log('✅ Usuário encontrado!');
    console.log('');
    console.log('📋 Informações do Usuário:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Role Atual: ${user.role}`);
    console.log(`   Status: ${user.status || 'N/A'}`);
    console.log(`   Criado em: ${user.createdAt}`);
    console.log('');
    
    // Verificar se já é admin
    if (user.role === 'admin') {
      console.log('✅ Usuário já é administrador!');
      console.log('   Nenhuma alteração necessária.');
      console.log('');
      return {
        success: true,
        userFound: true,
        email: user.email,
        name: user.name,
        previousRole: user.role,
        currentRole: user.role,
        wasUpdated: false,
        message: 'Usuário já é administrador',
        timestamp
      };
    }
    
    // Atualizar para admin
    console.log('⚠️  Role não é admin, atualizando...');
    console.log('');
    
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { role: 'admin' }
    });
    
    console.log('✅ Usuário atualizado com sucesso!');
    console.log('');
    console.log('📋 Informações Atualizadas:');
    console.log(`   Email: ${updated.email}`);
    console.log(`   Nome: ${updated.name}`);
    console.log(`   Role Anterior: ${user.role}`);
    console.log(`   Role Novo: ${updated.role}`);
    console.log(`   Atualizado em: ${updated.updatedAt || 'N/A'}`);
    console.log('');
    console.log('🎉 "Chorst Admin" agora é um usuário administrador!');
    console.log('');
    
    return {
      success: true,
      userFound: true,
      email: updated.email,
      name: updated.name,
      previousRole: user.role,
      currentRole: updated.role,
      wasUpdated: true,
      message: `Usuário ${updated.email} atualizado para role='admin'`,
      timestamp
    };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Erro ao processar usuário:');
    console.error(`   ${errorMessage}`);
    console.error('');
    
    return {
      success: false,
      userFound: false,
      wasUpdated: false,
      message: `Erro: ${errorMessage}`,
      timestamp
    };
  } finally {
    // Fechar conexão com banco de dados
    await prisma.$disconnect();
    console.log('='.repeat(60));
    console.log('');
  }
}

// Executar script
checkAndFixAdmin()
  .then((result) => {
    // Exibir resultado em JSON para logging
    console.log('📊 RESULTADO:');
    console.log(JSON.stringify(result, null, 2));
    
    // Sair com código apropriado
    process.exit(result.success ? 0 : 1);
  })
  .catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
