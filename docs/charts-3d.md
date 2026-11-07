# Gráficos 3D

As visualizações usam SVG com faces e iluminação, sem dependências adicionais ou WebGL.

- `src/components/ui/chart-shapes-3d.tsx`: formas compartilhadas de colunas e pizzas/roscas. Preservam os valores e coordenadas calculados pelo Recharts.
- `src/components/ui/chart-panel-3d.tsx`: card responsivo com escolha entre colunas e pizza, tooltip e valores detalhados acessíveis. Valores negativos usam somente colunas. A pizza agrupa os itens além dos seis primeiros em “Demais itens”, preservando o total; o detalhamento mantém todos os dados. Colunas numerosas têm rolagem horizontal interna.
- `src/lib/chart-geometry.ts`: geometria, incluindo sinais, valores zero, roscas completas e os dois sentidos angulares.

Os gráficos existentes de barras e pizzas usam as mesmas formas em dashboard, análises, previsto versus realizado, previsões, metas, veículos e administração. Linhas e áreas recebem sombras sutis sem inclinar eixos.

No Recharts 2 instalado no projeto, `Pie` usa `activeShape` e `inactiveShape`. O `activeIndex={0}` garante que ambos os caminhos recebam a forma 3D mesmo antes da primeira interação. A aparência é igual nos dois estados, e tooltips continuam identificando cada fatia pelos eventos do Recharts.

Novas visualizações: resultado mensal e despesas por categoria no dashboard; receitas/despesas e compromissos pendentes nas análises; resultado e taxa de economia no histórico; receitas por categoria e equilíbrio nas previsões; composição da carteira e resultado por ativo; progresso de todas as metas; gastos do veículo e composição/situação dos custos fixos; visão operacional administrativa.

Validação: `npm test`, `npm run typecheck` e `npm run build`. A geometria tem testes para valores negativos, zeros, entradas inválidas, categoria única e os dois sentidos de rotação. A prévia visual de QA usa somente dados sintéticos e é removida antes da compilação final.
