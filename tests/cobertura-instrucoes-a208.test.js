// Cobertura de instrucoes (ESP-14, ISTQB CTFL v4.0, baseline A208).
// Inventario, modulo src/analytics.mjs: diasAcesso sem periodo, com
// periodo e invertido recusado; diasAteAviso sem aviso e com aviso;
// filtrarIncidentes recusando lista, metrica, natureza e situacao
// desconhecidas e filtrando por cada criterio. Nivel aceito: toda
// instrucao das tres decisoes ao menos uma vez.
import assert from "node:assert/strict";
import test from "node:test";
import { INCIDENTES } from "../src/data.mjs";
import { diasAcesso, diasAteAviso, filtrarIncidentes } from "../src/analytics.mjs";

test("diasAcesso e diasAteAviso executam cada instrucao", () => {
  assert.equal(diasAcesso({ acessoInicio: null, acessoFim: "2026-01-02" }), null);
  assert.equal(diasAcesso({ acessoInicio: "2026-01-01", acessoFim: null }), null);
  assert.equal(diasAcesso({ acessoInicio: "2026-01-01", acessoFim: "2026-01-03" }), 3);
  assert.throws(() => diasAcesso({ acessoInicio: "2026-01-03", acessoFim: "2026-01-01" }), RangeError);
  assert.equal(diasAteAviso({ avisoISO: null, acessoFim: "2026-01-01" }), null);
  assert.equal(diasAteAviso({ avisoISO: "2026-01-11", acessoFim: "2026-01-01" }), 10);
});

test("filtrarIncidentes executa recusas e filtros", () => {
  assert.throws(() => filtrarIncidentes("nao-lista"), RangeError);
  assert.throws(() => filtrarIncidentes(INCIDENTES, { metrica: "x" }), RangeError);
  assert.throws(() => filtrarIncidentes(INCIDENTES, { natureza: "x" }), RangeError);
  assert.throws(() => filtrarIncidentes(INCIDENTES, { situacao: "x" }), RangeError);
  const todos = filtrarIncidentes(INCIDENTES);
  assert.equal(todos.length, INCIDENTES.length);
  const comAviso = filtrarIncidentes(INCIDENTES, { situacao: "com-aviso" });
  assert.ok(comAviso.every((d) => d.avisoISO));
  const semAviso = filtrarIncidentes(INCIDENTES, { situacao: "sem-aviso" });
  assert.ok(semAviso.every((d) => !d.avisoISO));
  const porMetrica = filtrarIncidentes(INCIDENTES, { metrica: INCIDENTES[0].metrica });
  assert.ok(porMetrica.every((d) => d.metrica === INCIDENTES[0].metrica));
  const porNatureza = filtrarIncidentes(INCIDENTES, { natureza: INCIDENTES[0].natureza });
  assert.ok(porNatureza.every((d) => d.natureza === INCIDENTES[0].natureza));
  const porBusca = filtrarIncidentes(INCIDENTES, { busca: INCIDENTES[0].codigo });
  assert.ok(porBusca.length >= 1);
  assert.equal(filtrarIncidentes(INCIDENTES, { busca: "zzzz-inexistente" }).length, 0);
});
