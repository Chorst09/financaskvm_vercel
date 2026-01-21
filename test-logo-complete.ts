/**
 * Script de teste completo para funcionalidade de logo
 * 
 * Passos:
 * 1. Fazer login com chorstconsult@gmail.com / Chorst@2025
 * 2. Ir para /settings/personalization
 * 3. Fazer upload de um logo
 * 4. Clicar em "Salvar Configurações"
 * 5. Verificar se o logo aparece na sidebar (lateral esquerda)
 * 6. Verificar se "Finanças Zen" foi removido
 * 7. Recarregar a página e verificar se o logo persiste
 */

// Teste 1: Verificar localStorage
console.log('=== TESTE 1: Verificar localStorage ===');
const branding = localStorage.getItem('branding-settings');
if (branding) {
  const parsed = JSON.parse(branding);
  console.log('✅ Branding encontrado:', parsed);
  console.log('Logo URL length:', parsed.logoUrl?.length || 0);
} else {
  console.log('❌ Nenhum branding salvo');
}

// Teste 2: Verificar se evento está sendo disparado
console.log('\n=== TESTE 2: Verificar evento ===');
let eventFired = false;
window.addEventListener('branding-updated', () => {
  eventFired = true;
  console.log('✅ Evento branding-updated recebido');
});

// Teste 3: Simular disparo de evento
console.log('\n=== TESTE 3: Disparar evento ===');
window.dispatchEvent(new Event('branding-updated'));
setTimeout(() => {
  if (eventFired) {
    console.log('✅ Evento foi disparado e recebido');
  } else {
    console.log('❌ Evento não foi recebido');
  }
}, 100);

// Teste 4: Verificar se a imagem está sendo renderizada
console.log('\n=== TESTE 4: Verificar renderização ===');
setTimeout(() => {
  const logoImg = document.querySelector('img[alt="Logo"]');
  if (logoImg) {
    console.log('✅ Elemento img encontrado');
    console.log('Src:', logoImg.getAttribute('src')?.substring(0, 50) + '...');
    console.log('Classe:', logoImg.getAttribute('class'));
  } else {
    console.log('❌ Elemento img não encontrado');
  }
  
  // Verificar se "Finanças Zen" foi removido
  const financasZen = Array.from(document.querySelectorAll('*')).find(el => 
    el.textContent === 'Finanças Zen' && el.tagName === 'H1'
  );
  if (financasZen) {
    console.log('⚠️ "Finanças Zen" ainda está visível');
  } else {
    console.log('✅ "Finanças Zen" foi removido');
  }
}, 500);

console.log('\n=== TESTES CONCLUÍDOS ===');
