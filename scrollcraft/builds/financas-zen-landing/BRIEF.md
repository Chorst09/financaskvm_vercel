# BRIEF: Finanças Zen, landing pública (`src/app/page.tsx`)

**Self-authored under explicit creative delegation.** Carlos aprovou as sugestões
("sim faça") sem responder às oito perguntas; as decisões abaixo são minhas,
baseadas no produto, no código e na landing que estava no ar. Nenhuma citação
do usuário foi inventada.

## As oito perguntas

1. **Vibe (decidido):** calmo, organizado, confiável, sem barulho. Referências:
   um extrato bancário bem diagramado; o silêncio de um caderno de contas em ordem;
   o próprio tema V2 do app (lótus jade sobre fundo escuro).
2. **Jornada (decidido):** o visitante vê o mês já organizado, depois vê as
   parcelas do cartão caindo nos meses certos, depois vê o mês andar dia a dia
   com o previsto contra o realizado, depois as metas, e por fim digita o próprio
   número e escolhe um plano.
3. **Curva de energia (decidido):** calmo na abertura, leve movimento nos
   lançamentos, pausa curta nas parcelas, intensidade no mês dia a dia, calma de
   novo nas metas, decisão no fim.
4. **Sentimento e o momento lembrado:** ver abaixo (curva de sentimento e pico).
5. **Algo que nenhum site faz (decidido):** a rolagem é o calendário. Cada
   rolagem avança um dia do mês e o saldo real persegue a linha do previsto.
6. **Distância do premium-minimal (decidido):** interface densa e funcional,
   no idioma do próprio app. Nada de vitrine.
7. **Mundo contínuo ou cenas (decidido):** cenas. É um produto de software, a
   superfície do app muda de estado de tela em tela.
8. **Assets (evidência):** logo lótus (SVG no código), paleta V2 (jade/esmeralda),
   fontes Poppins e PT Sans já carregadas no layout, planos reais via
   `/api/public/plans`. Sem fotos próprias; as fotos do Unsplash saem. Sem
   geração de imagem (sem `KIE_AI_API_KEY`, e a gramática não pede imagem).

## Gramática

**Live surface.** A página se comporta como o produto: barra lateral do app como
navegação, cada ato é uma tela do app mudando de estado com a rolagem, tudo
calculado a partir de um único conjunto de dados de exemplo declarado no código
e rotulado na tela como demonstração.

## Curva de sentimento

1. **Visão geral (pin):** alívio reconhecível. O mês já aparece em ordem; os
   lançamentos entram um a um e as categorias se recalculam sozinhas.
2. **Cartões (flow):** clareza, pausa. Uma compra parcelada se espalha pelos
   próximos meses, linha a linha. É o ato mais quieto, o silêncio antes do pico.
3. **Mês a mês (pin, PICO):** tensão e depois alívio. No dia 18 um conserto fora
   do previsto empurra o saldo real abaixo da linha prevista; no dia 20 o freela
   devolve a folga. O visitante vê o mês acontecer sob a mão.
4. **Metas (pan):** esperança. Cada meta mostra quanto falta e em quantos meses
   chega no ritmo atual (conta feita na página).
5. **Começar (flow + input):** autonomia. O visitante digita a própria renda e
   quanto quer guardar, vê o resultado em 12 meses e escolhe um plano.

## O pico

"É o site em que você rola a página e o mês passa: dá pra ver o dinheiro real
correndo atrás do previsto." Vive no ato 3, que tem o maior span da página (3.4).

**Frase para contar a alguém:** "É o site em que rolar a tela faz o mês
acontecer, dia por dia, e você vê onde saiu do previsto."

## Silêncio autorado

O fim do ato 1 (p de 0.86 a 1) não adiciona lançamentos: é o respiro antes do
corte. O ato 2 inteiro é curto e parado de propósito.

## Ação única

Rótulo único: **Escolher meu plano** (leva a `/plans`). Quem já tem conta usa
"Entrar" na barra do app.

## Score (dispositivo por ato)

| Ato | Dispositivo | Por quê |
|---|---|---|
| Visão geral | `pin` 2.2 + estado próprio lido de `--sc-p` | A superfície segura enquanto os lançamentos entram e as categorias recalculam |
| Cartões | `flow` + `data-sc-in` com stagger | Pausa curta; as parcelas descem mês a mês |
| Mês a mês (pico) | `pin` 3.4 + gráfico SVG recortado pelo dia | O movimento exclusivo: a rolagem é o calendário |
| Metas | `pan` 2.2 | Lateral lê como "várias metas", não como argumento |
| Começar | `flow` + entrada real | Termina num campo, não num botão magnético |

Por que não as outras sete gramáticas: filmic one-shot e continuous world pedem
vídeo e mundo fotográfico que a marca não tem; editorial e poster transformariam
um app em texto; gallery e split stage mostram objetos, não um fluxo; cutlist é
ruidoso demais para "Zen". O argumento honesto do produto é "veja o que ele faz".

## Verificação (shoot.mjs, 17/12/2026)

- Desktop 1440x900, celular 390x844 e movimento reduzido: sem rolagem morta,
  sem erros de console, sem requisições falhas.
- Trilho de metas: overflow medido de 909px (desktop) e 1224px (celular); a nota
  final chega inteira à tela.
- Não verificado: celular físico (iOS/Android) e o servidor de produção.
