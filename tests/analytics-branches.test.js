import assert from "node:assert/strict";
import test from "node:test";
import {
  contagensDoRecorte, diasAcesso, diasAte, diasAteAviso, estadoFrescor,
  filtrarIncidentes, formatarNumero, formatarPct, formatarValor, fracaoBarra,
  fracaoLog, gerarCsvIncidentes, gerarResumoTexto, incidentesPorCodigo,
  metricaPorId, naturezaPorId, normalizarTexto, ordenarIncidentes,
  participacaoDoTotal, participacaoNatureza, rotuloContagem, seriePorNatureza,
  somarCompativeis, temAvisoDatado, temCamposPublicados, ultimoMarco,
  validarIncidentes, validarKpis, validarMarcos,
} from "../src/analytics.mjs";
import { INCIDENTES, KPIS, MARCOS } from "../src/data.mjs";

const base = INCIDENTES[0];

test("normalizar e buscas por id e codigo", () => {
  assert.equal(normalizarTexto(42), "");
  assert.equal(normalizarTexto("  São   Paulo "), "sao paulo");
  assert.ok(metricaPorId("municipios"));
  assert.throws(() => metricaPorId("x"), /métrica desconhecida/);
  assert.ok(naturezaPorId(base.natureza));
  assert.throws(() => naturezaPorId("x"), /natureza desconhecida/);
  assert.ok(incidentesPorCodigo(base.codigo.toLowerCase()).length >= 1);
  assert.throws(() => incidentesPorCodigo("ZZ"), /fora do recorte/);
});

test("dias de acesso e aviso com e sem datas", () => {
  assert.equal(diasAcesso({ acessoInicio: null, acessoFim: null }), null);
  assert.equal(diasAcesso({ acessoInicio: "2026-12-01", acessoFim: null }), null);
  assert.equal(diasAcesso({ acessoInicio: "2026-12-01", acessoFim: "2026-12-03" }), 3);
  assert.throws(() => diasAcesso({ acessoInicio: "2026-12-03", acessoFim: "2026-12-01" }), /invertido/);
  assert.equal(diasAteAviso({ avisoISO: null, acessoFim: "2026-12-01" }), null);
  assert.equal(diasAteAviso({ avisoISO: "2026-12-05", acessoFim: null }), null);
  assert.equal(diasAteAviso({ avisoISO: "2026-12-05", acessoFim: "2026-12-01" }), 4);
  assert.equal(temAvisoDatado({ avisoISO: "2026-12-05" }), true);
  assert.equal(temAvisoDatado({ avisoISO: null }), false);
  assert.equal(temCamposPublicados({ campos: ["a"] }), true);
  assert.equal(temCamposPublicados({ campos: [] }), false);
  assert.throws(() => diasAte("invalida", "2026-12-01"), /data inválida/);
});

test("filtros cruzados e ordenacao", () => {
  assert.equal(filtrarIncidentes(INCIDENTES).length, INCIDENTES.length);
  assert.ok(filtrarIncidentes(INCIDENTES, { metrica: "municipios" }).length >= 1);
  assert.ok(filtrarIncidentes(INCIDENTES, { natureza: base.natureza }).length >= 1);
  assert.ok(filtrarIncidentes(INCIDENTES, { situacao: "com-aviso" }).every(temAvisoDatado));
  assert.ok(filtrarIncidentes(INCIDENTES, { situacao: "sem-aviso" }).every((d) => !temAvisoDatado(d)));
  assert.ok(filtrarIncidentes(INCIDENTES, { busca: base.codigo }).length >= 1);
  assert.equal(filtrarIncidentes(INCIDENTES, { busca: "xyz-inexistente" }).length, 0);
  assert.throws(() => filtrarIncidentes("x"), /lista/);
  assert.throws(() => filtrarIncidentes([], { situacao: "x" }), /situação/);
  assert.throws(() => ordenarIncidentes("x"), /lista/);
  const ordenado = ordenarIncidentes([
    { metrica: "municipios", valor: null, codigo: "BA" },
    { metrica: "municipios", valor: 10, codigo: "SP" },
    { metrica: "municipios", valor: 10, codigo: "BA" },
  ]);
  assert.deepEqual(ordenado.map((d) => d.codigo), ["BA", "SP", "BA"]);
});

test("contagens, serie e soma compativel", () => {
  const c = contagensDoRecorte();
  assert.equal(c.total, INCIDENTES.length);
  assert.ok(seriePorNatureza().length >= 1);
  assert.equal(somarCompativeis([
    { metrica: "municipios", valor: 3, aproximado: false },
    { metrica: "municipios", valor: 4, aproximado: false },
  ]), 7);
  assert.throws(() => somarCompativeis([]), /nada para somar/);
  assert.throws(() => somarCompativeis([
    { metrica: "municipios", valor: 3, aproximado: false },
    { metrica: "estados", valor: 4, aproximado: false },
  ]), /incompatíveis/);
  assert.throws(() => somarCompativeis([
    { metrica: "municipios", valor: null, aproximado: false },
  ]), /nunca vira zero/);
  assert.throws(() => somarCompativeis([
    { metrica: "municipios", valor: 3, aproximado: true },
  ]), /aproximado/);
});

test("rotulos de contagem, marco e frescor", () => {
  assert.equal(rotuloContagem(null, "2026-12-31"), "sem data publicada no recorte");
  assert.equal(rotuloContagem("2026-12-31", "2026-12-31"), "é hoje");
  assert.equal(rotuloContagem("2027-01-01", "2026-12-31"), "falta 1 dia");
  assert.equal(rotuloContagem("2027-01-03", "2026-12-31"), "faltam 3 dias");
  assert.equal(rotuloContagem("2026-12-30", "2026-12-31"), "passou há 1 dia");
  assert.equal(rotuloContagem("2026-12-28", "2026-12-31"), "passou há 3 dias");
  assert.ok(ultimoMarco("2027-06-01"));
  assert.equal(ultimoMarco("2000-01-01"), null);
  assert.equal(estadoFrescor("2026-12-31").dentroDaValidadeDoRecorte, true);
  assert.equal(estadoFrescor("2030-01-01").dentroDaValidadeDoRecorte, false);
  assert.throws(() => estadoFrescor("invalida"), /data inválida/);
});

test("fracoes e formatacao", () => {
  assert.equal(fracaoBarra(5, 10), 0.5);
  assert.equal(fracaoBarra(20, 10), 1);
  assert.throws(() => fracaoBarra(-1, 10), /negativo/);
  assert.throws(() => fracaoBarra(1, 0), /teto/);
  assert.equal(fracaoLog(null, 100), null);
  assert.equal(fracaoLog(10, 100), 0.5);
  assert.equal(fracaoLog(1000, 100), 1);
  assert.throws(() => fracaoLog(0, 100), /positivo/);
  assert.throws(() => fracaoLog(10, 1), /teto/);
  assert.equal(formatarNumero(2387), "2.387");
  assert.throws(() => formatarNumero(Number.NaN), /não finito/);
  assert.equal(formatarValor(null), "não publicado no recorte");
  assert.equal(formatarValor(1000000), "1 milhão");
  assert.equal(formatarValor(2500000, true), "cerca de 2,5 milhões");
  assert.equal(formatarValor(2387), "2,4 mil");
  assert.equal(formatarValor(2000), "2 mil");
  assert.equal(formatarValor(42, true), "cerca de 42");
  assert.equal(formatarPct(25), "25,0%");
  assert.throws(() => formatarPct(Number.NaN), /não finito/);
  assert.ok(participacaoNatureza(base.natureza) > 0);
  assert.ok(participacaoDoTotal(2387) === 100);
  assert.throws(() => participacaoDoTotal(0), /positivo/);
});

test("validacoes apontam cada problema", () => {
  assert.deepEqual(validarIncidentes(INCIDENTES), []);
  const quebrado = INCIDENTES.map((d, i) => (i === 0 ? {
    ...d, id: "", metrica: "x", natureza: "x", codigo: "", fonte: "",
    nota: "", aproximado: "sim", valor: 0, acessoInicio: "01/12/2026",
    acessoFim: "2026-01-01", avisoISO: "2025-01-01", campos: "x",
  } : d));
  const problemas = validarIncidentes(quebrado.slice(1).concat(quebrado[0]));
  assert.ok(problemas.length >= 8);
  assert.ok(validarIncidentes([]).length >= 1);
  assert.deepEqual(validarMarcos(MARCOS), []);
  assert.ok(validarMarcos([
    { dataISO: "invalida", titulo: "", detalhe: "", fonte: "", dataFonte: "" },
    { dataISO: "2020-01-01", titulo: "a", detalhe: "b", fonte: "c", dataFonte: "d" },
  ]).length >= 3);
  assert.deepEqual(validarKpis(KPIS), []);
  assert.ok(validarKpis([
    { id: "", rotulo: "", valor: "", fonte: "", dataFonte: "" },
    { id: "", rotulo: "a", valor: "b", fonte: "c", dataFonte: "d" },
  ]).length >= 3);
});

test("csv e resumo com celulas perigosas e campos vazios", () => {
  const item = {
    ...base, codigo: "=BA", orgao: "Bahia; teste\nlinha", campos: [],
    valor: null, aproximado: true, acessoInicio: null, acessoFim: null,
    avisoISO: null,
  };
  const csv = gerarCsvIncidentes([item]);
  assert.ok(csv.includes("'=BA"));
  assert.ok(csv.includes("nao publicado no recorte"));
  assert.throws(() => gerarCsvIncidentes("x"), /lista/);
  const resumo = gerarResumoTexto([item], "Aviso final.");
  assert.ok(resumo.includes("não publicados no recorte"));
  assert.ok(resumo.includes("Aviso final."));
  const comAviso = { ...base, campos: ["municipios"], acessoFim: "2026-12-30", avisoISO: "2026-12-31" };
  assert.ok(gerarResumoTexto([comAviso], "Aviso.").includes("aviso público 1 dias"));
});
