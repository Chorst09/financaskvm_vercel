// Script para criar planos padrão via API
const defaultPlans = [
    {
        name: 'monthly',
        displayName: 'Plano Mensal',
        durationDays: 30,
        price: 29.90,
        features: [
            'Acesso completo ao sistema',
            'Gestão de contas bancárias',
            'Gestão de cartões de crédito',
            'Relatórios avançados',
            'Suporte prioritário'
        ],
        isActive: true
    },
    {
        name: 'quarterly',
        displayName: 'Plano Trimestral',
        durationDays: 90,
        price: 79.90,
        features: [
            'Acesso completo ao sistema',
            'Gestão de contas bancárias',
            'Gestão de cartões de crédito',
            'Relatórios avançados',
            'Suporte prioritário',
            '15% de desconto'
        ],
        isActive: true
    },
    {
        name: 'annual',
        displayName: 'Plano Anual',
        durationDays: 365,
        price: 299.90,
        features: [
            'Acesso completo ao sistema',
            'Gestão de contas bancárias',
            'Gestão de cartões de crédito',
            'Relatórios avançados',
            'Suporte prioritário',
            '30% de desconto',
            'Consultoria financeira gratuita'
        ],
        isActive: true
    }
];

async function createPlans() {
    console.log('🚀 Criando planos padrão...');
    
    for (const plan of defaultPlans) {
        try {
            const response = await fetch('http://localhost:3003/api/license-plans', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(plan)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                console.log(`✅ ${plan.displayName} criado com sucesso`);
            } else {
                console.log(`❌ Erro ao criar ${plan.displayName}:`, result.error);
            }
        } catch (error) {
            console.log(`❌ Erro de conexão ao criar ${plan.displayName}:`, error.message);
        }
    }
    
    // Verificar planos criados
    try {
        const response = await fetch('http://localhost:3003/api/license-plans');
        const plans = await response.json();
        console.log(`\n📋 Total de planos no banco: ${plans.length}`);
        plans.forEach(plan => {
            console.log(`   - ${plan.displayName}: R$ ${plan.price.toFixed(2)}`);
        });
    } catch (error) {
        console.log('❌ Erro ao verificar planos:', error.message);
    }
}

createPlans();