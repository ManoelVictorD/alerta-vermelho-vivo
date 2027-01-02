# SLO e recuperação: Alerta Vermelho Vivo

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Queima multijanela, precisão e rearme, 2026-12-30

O alerta já declarado acima foi provado executável nesta passada:
`scripts/taxa-de-queima.mjs` calcula a queima sobre o orçamento de 1% e
sai com código de falha no limiar de incidente, exercitado em teste nos
três pares de janela. Precisão: exigir a janela curta junto da longa
evita chamado por rajada já encerrada. Cobertura: a janela de 30 dias
com 72 h pega queima lenta que as janelas curtas não veem. Detecção: a
verificação horária limita a detecção do par 24 h com 1 h a cerca de uma
hora. Rearme: o incidente só fecha com a janela curta abaixo do limiar
em verificação nova, nunca por ausência de verificação.

## Degradacao graciosa do painel, 2027-01-02

Gatilho: recorte de incidentes vencido, fonte sem atualizacao no mes
ou filtro que devolve conjunto vazio. Reducao: o painel mostra o
ultimo recorte valido com a data do dado em destaque, contagens
parciais sinalizadas e exportacao declarando o periodo coberto.
Limite aceito: numero nao publicado continua nulo, nunca zero, mesmo
no modo degradado. Sinalizacao: frescor visivel junto as contagens,
nao escondido em rodape. Exercicio: testes de frescor e de filtro
vazio cobrem o caminho; retorno ao completo quando a fonte nova entra
validada. Sem realimentacao: degradar nao dispara coleta automatica
nem soma grandeza incompativel para preencher buraco.
