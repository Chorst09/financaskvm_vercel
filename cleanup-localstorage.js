
// Execute este código no console do navegador (F12)
console.log('🧹 Limpando localStorage...');

// Limpar dados específicos
localStorage.removeItem('financasZenVehicles');
localStorage.removeItem('financasZenForecastItems'); 
localStorage.removeItem('financasZenVehicleExpenses');

// Limpar todos os dados do Finanças Zen (opcional)
Object.keys(localStorage).forEach(key => {
  if (key.startsWith('financasZen')) {
    localStorage.removeItem(key);
    console.log('Removido:', key);
  }
});

console.log('✅ localStorage limpo! Recarregue a página.');
location.reload();
