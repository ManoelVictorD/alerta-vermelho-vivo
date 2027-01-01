# Runbook do painel do alerta vermelho de calor

Este painel lê o alerta vermelho de onda de calor do Inmet de
30/12/2026, com 2.387 municípios em 15 estados e no DF, e mostra onde
o calor persiste até pelo menos 07/01/2027 segundo a Climatempo. Não
há servidor nem banco: a página estática no GitHub Pages nasce de
`src/data.mjs`, passa por `src/pipeline.mjs` e `src/analytics.mjs` e é
montada por `src/app.mjs`. Operar aqui é proteger três coisas, nesta
ordem: o número publicado continua fiel à fonte, o campo que a fonte
não publicou continua marcado como não publicado e o recorte não
envelhece em silêncio depois da validade declarada.

## Subida e publicação de um recorte novo

1. Confirme o comunicado vigente no portal do Inmet e anote total de
   municípios, unidades da federação listadas, critério de desvio de
   temperatura e prazo de validade do alerta, com data de cada fato.
2. Atualize somente `src/data.mjs`: `FONTE_BCB`, `FONTE_TOTAL`,
   `FRESCOR`, `INCIDENTES`, `MARCOS` e `KPIS` precisam contar a mesma
   história. Contagem por estado ausente na fonte fica `null`.
3. Rode `npm run ingest` e depois `npm run export-data` para regenerar
   `data/incidentes.csv`, `data/incidentes-pessoas.csv` e
   `data/resumo-recorte.txt`. Confira o diff dos CSVs linha a linha:
   estado que entrou ou saiu do alerta tem de aparecer ali.
4. Rode `npm test` e `npm run test:coverage`. A suíte trava a
   invariante de que valor não publicado nunca vira zero e de que a
   variação contra o alerta anterior fecha com os dois totais.
5. A publicação sai pelo workflow `.github/workflows/pages.yml` após o
   merge na branch principal. Depois da subida, abra a página como
   leitor, filtre por uma região, clique em uma unidade da federação
   do mapa e exporte a tabela, conferindo se o total exibido é o do
   comunicado e não o do recorte anterior.

## Saúde, frescor e sinais que importam

- Disponibilidade: `.github/workflows/uptime.yml` verifica a página
  de hora em hora. O objetivo registrado em `docs/SLO.md` é 99% das
  verificações no mês, com orçamento de erro de 1% e alerta por taxa
  de queima calculado por `scripts/taxa-de-queima.mjs`.
- Frescor do dado: `FRESCOR.revisarAte` em `src/data.mjs` declara até
  quando o recorte vale. Passada essa data sem comunicado novo
  incorporado, o gate de frescor reprova no CI. Painel de calor com
  alerta vencido exibido como vigente é defeito, não detalhe.
- Console do navegador: `npm run console-check` precisa sair sem
  mensagens. Gráfico vazio com página no ar costuma ser erro de
  carregamento de `src/app.mjs`, não falta de dado.
- Acessibilidade: `npm run axe-check` e `npm run teclado-check`
  cobrem foco visível, ordem de tabulação das abas e dos botões de
  unidade da federação e o bloco de cores forçadas de `styles.css`,
  onde aba ativa, barra de distribuição e foco usam cores de sistema.

## Diagnóstico por sintoma

- Total de municípios mudou sem comunicado novo: alguém editou
  `src/data.mjs` sem fonte. Compare `KPIS` com `FONTE_TOTAL` e com o
  diff de `data/incidentes.csv`; corrija na fonte única e cite o
  comunicado na mensagem de commit.
- Unidade da federação aparece com zero município: conversão
  silenciosa de `null` em número em `src/pipeline.mjs` ou em
  `src/analytics.mjs`. É o defeito mais grave deste painel, porque
  inventa precisão que o Inmet não publicou. Reproduza em teste antes
  de corrigir e confira a tabela exportada depois.
- Marco da série de persistência fora de ordem ou com data trocada:
  revise `MARCOS` em `src/data.mjs`, do início da onda em 23/12/2026
  ao marco de persistência de 07/01/2027, e rode a suíte completa.
- Filtro de região não cruza com o mapa: o estado dos filtros vive em
  `src/app.mjs` e os agregados em `src/analytics.mjs`; teste o cruzamento
  região, estado e persistência antes de mexer no desenho.
- Gate de frescor reprovando com página correta: o recorte venceu.
  Não estenda `revisarAte` sem comunicado novo; incorpore a fonte ou
  declare o encerramento do episódio no painel e no CHANGELOG.

## Rollback sem apagar o histórico do que foi exibido

Página quebrada volta pela versão anterior publicada no Pages,
revertendo o commit que quebrou a montagem e aguardando o
`.github/workflows/pages.yml` concluir, com conferência visual do
mapa e da tabela em seguida. Número errado segue caminho diferente:
corrige-se para frente em `src/data.mjs`, com a fonte nova citada e
registro no CHANGELOG, preservando o que foi exibido e por quê.
Apagar um estado do recorte sem justificativa pública é proibido
neste projeto; remoção só com erro comprovado da fonte, documentado
na issue correspondente. O drill de rollback do CI mede o tempo de
republicação e precisa continuar verde após qualquer mudança de
workflow.

## Escalação e contatos

Mantenedor e responsável pelo recorte: Manoel Victor Duarte.
Divergência de número entra como issue citando o comunicado oficial
do Inmet ou da Climatempo, com data e trecho conferível. Suspeita de
dado pessoal no repositório, que não deveria existir porque o painel
só guarda agregados publicados, escala direto para o mantenedor pelo
canal privado descrito em `SECURITY.md`, no mesmo dia. Falha de
disponibilidade com queima de orçamento em nível de incidente aciona
o mantenedor antes de qualquer correção cosmética, e o episódio só
fecha com verificação nova de uptime e de frescor, nunca por
ausência de verificação.
