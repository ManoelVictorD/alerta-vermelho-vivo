# Reuso PW.4 do painel de incidentes, 2027-01-02

HEAD base: a1553fd57a10addb543927af9f1e8d9f425e888b.

Reaproveitado: Stryker, axe-core, knip, pixelmatch, playwright-core,
pngjs e TypeScript, todos de desenvolvimento e travados em lockfile;
runner de teste nativo do Node. Runtime publicado: zero dependencia,
site estatico. Proprio e por que: filtros, contagens e regra de nunca
somar grandezas diferentes sao a tese do painel e vivem em codigo
pequeno testado, sem biblioteca de dados que esconda a regra.
Procedencia: SBOM, Dependabot, Socket e actions por SHA. Recusado:
biblioteca de grafico com telemetria embutida, contraria ao recorte
sem rastreador. Conferencia: 2027-01-02. Reavaliar se o painel passar
a coletar relato de pessoa atingida, mudanca substancial de uso.
