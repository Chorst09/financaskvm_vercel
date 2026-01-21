/**
 * Script de debug para verificar o logo na sidebar
 * Execute no console do navegador (F12) enquanto está em http://localhost:3003
 */

console.log('=== DEBUG LOGO SIDEBAR ===\n');

// 1. Verificar localStorage
console.log('1️⃣ Verificando localStorage...');
const branding = localStorage.getItem('branding-settings');
if (branding) {
  const parsed = JSON.parse(branding);
  console.log('✅ Branding encontrado:');
  console.log('   - logoUrl:', parsed.logoUrl ? `${parsed.logoUrl.substring(0, 50)}...` : 'não definido');
  console.log('   - companyName:', parsed.companyName || 'não definido');
} else {
  console.log('❌ Nenhum branding no localStorage');
}

// 2. Verificar elemento img
console.log('\n2️⃣ Verificando elemento img...');
const logoImg = document.querySelector('img[alt="Logo"]');
if (logoImg) {
  console.log('✅ Elemento img encontrado:');
  console.log('   - src:', logoImg.src ? `${logoImg.src.substring(0, 50)}...` : 'vazio');
  console.log('   - classe:', logoImg.className);
  console.log('   - visível:', logoImg.offsetParent !== null);
} else {
  console.log('❌ Elemento img não encontrado');
}

// 3. Verificar "Finanças Zen"
console.log('\n3️⃣ Verificando "Finanças Zen"...');
const financasZen = Array.from(document.querySelectorAll('h1')).find(el => 
  el.textContent.includes('Finanças Zen')
);
if (financasZen) {
  console.log('⚠️ "Finanças Zen" ainda está visível');
  console.log('   - Elemento:', financasZen.tagName);
  console.log('   - Classe:', financasZen.className);
  console.log('   - Visível:', financasZen.offsetParent !== null);
} else {
  console.log('✅ "Finanças Zen" foi removido');
}

// 4. Verificar evento
console.log('\n4️⃣ Testando evento branding-updated...');
let eventReceived = false;
const listener = () => {
  eventReceived = true;
  console.log('✅ Evento recebido!');
};
window.addEventListener('branding-updated', listener);
window.dispatchEvent(new Event('branding-updated'));
setTimeout(() => {
  if (!eventReceived) {
    console.log('❌ Evento não foi recebido');
  }
  window.removeEventListener('branding-updated', listener);
}, 100);

// 5. Verificar estado do React
console.log('\n5️⃣ Dicas para debug:');
console.log('   - Abra DevTools (F12)');
console.log('   - Vá para a aba "Console"');
console.log('   - Procure por logs com ✅, ❌, 🔄, 💾, 📢');
console.log('   - Verifique localStorage: localStorage.getItem("branding-settings")');
console.log('   - Tente recarregar: F5');
console.log('   - Limpe cache: Ctrl+Shift+Delete');

console.log('\n=== FIM DO DEBUG ===');
