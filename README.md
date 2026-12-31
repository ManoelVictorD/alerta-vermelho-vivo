# Alerta Vermelho Vivo

Dashboard BI completo nivel hard do alerta vermelho de calor: KPIs, mapa por estado, filtros cruzados, serie de persistencia, ranking, distribuicao, drill-down e tabela exportavel com fontes.

**Demo:** https://manoelvictord.github.io/alerta-vermelho-vivo/

## A dor

Alerta vermelho do Inmet cobre 2.387 municipios em 15 estados e DF, mas gestor nao ve onde o calor persiste ate 07/01/2027.

Fonte e data: Inmet, alerta vermelho de 30/12/2026: 2.387 municipios, 15 estados e DF, grande perigo com temperaturas 5 graus acima da media por mais de cinco dias; Climatempo: persistencia ate pelo menos 07/01/2027 em areas de nove estados e DF; alerta anterior de 1.940 municipios em dez estados e DF.

## O que faz

Dashboard BI completo: visoes de panorama, persistencia, estados e metodologia; KPIs com variacao contra o alerta anterior, filtros de regiao, estado e persistencia cruzando mapa, graficos e tabela, serie temporal do episodio desde 23/12/2026, ranking de estados, distribuicao por regiao, drill-down por estado e tabela ordenavel exportavel. Contagem por estado nao publicada pela fonte entra como nao publicado, nunca zero inventado.

## Como usar

Abra a demo, filtre por regiao e persistencia, clique em um estado para detalhar e exporte a tabela para a reuniao de gestao.

## Limites honestos

Nao substitui o aviso oficial do Inmet nem a Defesa Civil. A fonte publica o total e os estados, nao a contagem por estado: esse campo e nao publicado na base.

Ferramenta educativa e gratuita, sem vinculo com orgao publico ou empresa citada. Nao coleta dados, nao pede senha e nao substitui orientacao profissional do caso concreto. Fatos conferidos em 31/12/2026; frescor dos dados ate 31/01/2027, com gate que falha ao vencer.

## Seguranca

Baseline de seguranca do programa aplicada integralmente: CSP restritiva, sem innerHTML com dado externo, testes unitarios, de integracao, fuzz, mutacao quando aplicavel, gate visual com console silencioso e axe, CodeQL, Semgrep, gitleaks, trufflehog, Scorecard, SBOM e protecao da branch main com checks obrigatorios. Modelo de ameacas em `THREAT-MODEL.md`.

Tripwire de deteccao (A49): https://canarytokens.com/articles/about/images/ztnd1mfw16tjq6ns16176z8g5/contact.php

## Licenca

MIT. Autor: Manoel Victor Duarte.

Matriz de testes: docs/MATRIZ-TESTES.md
