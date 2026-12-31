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
import { AVISO, INCIDENTES, KPIS, MARCOS } from "../src/data.mjs";

const porId = (id) => INCIDENTES.find((d) => d.id === id);

test("recorte: 16 UFs, ids unicos, validacao limpa", () => {
  assert.equal(INCIDENTES.length, 16);
  assert.equal(new Set(INCIDENTES.map((d) => d.id)).size, 16);
  assert.deepEqual(validarIncidentes(INCIDENTES), []);
  assert.deepEqual(validarMarcos(MARCOS), []);
  assert.deepEqual(validarKpis(KPIS), []);
});

test("numeros da dor real: 2.387 municipios, +447, contagem por estado nao publicada", () => {
  assert.ok(KPIS.some((k) => k.valor === "2.387"));
  assert.ok(KPIS.some((k) => k.valor.includes("+447")));
  assert.equal(porId("ba-alerta").valor, null);
  assert.equal(porId("df-alerta").orgao, "Distrito Federal");
  assert.equal(porId("sp-alerta").natureza, "sudeste");
  assert.ok(INCIDENTES.every((d) => d.valor === null));
  assert.ok(AVISO.includes("2.387"));
});

test("contagens por metrica e regiao", () => {
  const c = contagensDoRecorte();
  assert.equal(c.total, 16);
  assert.equal(c.porMetrica.municipios.total, 16);
  assert.equal(c.porMetrica.estados.total, 0);
  assert.equal(c.marcos, 4);
  assert.equal(c.orgaos, 16);
  assert.equal(c.naturezas, 5);
});

test("codigo de UF resolve e fora do recorte recusa", () => {
  assert.equal(incidentesPorCodigo("ba").length, 1);
  assert.equal(incidentesPorCodigo("DF").length, 1);
  assert.throws(() => incidentesPorCodigo("XX"), RangeError);
});

test("dias do episodio e ate o aviso", () => {
  assert.equal(diasAteAviso(porId("ba-alerta")), 0);
  assert.equal(diasAcesso(porId("ba-alerta")), 8);
  assert.equal(diasAcesso({ acessoInicio: null, acessoFim: null }), null);
  assert.equal(diasAteAviso({ avisoISO: null, acessoFim: "2026-12-30" }), null);
  assert.throws(() => diasAcesso({ acessoInicio: "2026-02-01", acessoFim: "2026-01-01" }), RangeError);
});

test("soma recusa nao publicado, aproximado e grandeza mista", () => {
  assert.throws(() => somarCompativeis([porId("ba-alerta")]), /nunca vira zero/);
  const sintetico = [
    { ...porId("ba-alerta"), valor: 100 },
    { ...porId("ce-alerta"), valor: 50 },
  ];
  assert.equal(somarCompativeis(sintetico), 150);
  assert.throws(() => somarCompativeis([{ ...sintetico[0], aproximado: true }]), /aproximado/);
  assert.throws(() => somarCompativeis([sintetico[0], { ...sintetico[1], metrica: "estados" }]), /incompat/);
  assert.throws(() => somarCompativeis([]), RangeError);
  assert.throws(() => somarCompativeis("x"), RangeError);
});

test("filtros: metrica, regiao, situacao e busca sem acento", () => {
  assert.equal(filtrarIncidentes(INCIDENTES, { metrica: "municipios" }).length, 16);
  assert.equal(filtrarIncidentes(INCIDENTES, { situacao: "com-aviso" }).length, 16);
  assert.equal(filtrarIncidentes(INCIDENTES, { situacao: "sem-aviso" }).length, 0);
  assert.equal(filtrarIncidentes(INCIDENTES, { natureza: "nordeste" }).length, 6);
  assert.equal(filtrarIncidentes(INCIDENTES, { natureza: "sudeste" }).length, 4);
  assert.equal(filtrarIncidentes(INCIDENTES, { busca: "paraiba" }).length, 1);
  assert.equal(filtrarIncidentes(INCIDENTES, { busca: "bahia" }).length, 1);
  assert.equal(filtrarIncidentes(INCIDENTES).length, 16);
  assert.throws(() => filtrarIncidentes(INCIDENTES, { metrica: "voos" }), RangeError);
  assert.throws(() => filtrarIncidentes(INCIDENTES, { natureza: "leste" }), RangeError);
  assert.throws(() => filtrarIncidentes(INCIDENTES, { situacao: "talvez" }), RangeError);
  assert.throws(() => filtrarIncidentes("x"), RangeError);
});

test("ordenacao estavel sem mutar, null por ultimo no empate", () => {
  const ordenados = ordenarIncidentes(INCIDENTES);
  assert.equal(ordenados.length, 16);
  assert.equal(INCIDENTES[0].id, "ba-alerta");
  const comNull = ordenarIncidentes([
    { ...porId("ba-alerta"), id: "a", valor: null },
    { ...porId("ba-alerta"), id: "b", valor: 5 },
  ]);
  assert.equal(comNull[0].id, "b");
  assert.throws(() => ordenarIncidentes("x"), RangeError);
});

test("aviso e campos publicados sao booleanos honestos", () => {
  assert.equal(temAvisoDatado(porId("ba-alerta")), true);
  assert.equal(temCamposPublicados(porId("ba-alerta")), true);
  assert.ok(porId("ba-alerta").campos.some((c) => c.includes("5 graus")));
});

test("contagem, ultimo marco e frescor", () => {
  assert.equal(diasAte("2026-12-30", "2026-12-31"), -1);
  assert.equal(rotuloContagem(null, "2026-12-31"), "sem data publicada no recorte");
  assert.equal(rotuloContagem("2026-12-31", "2026-12-31"), "é hoje");
  assert.equal(rotuloContagem("2027-01-01", "2026-12-31"), "falta 1 dia");
  assert.equal(rotuloContagem("2027-01-03", "2026-12-31"), "faltam 3 dias");
  assert.equal(rotuloContagem("2026-12-30", "2026-12-31"), "passou há 1 dia");
  assert.equal(rotuloContagem("2026-12-25", "2026-12-31"), "passou há 6 dias");
  assert.equal(ultimoMarco("2026-12-31").dataISO, "2026-12-30");
  assert.equal(ultimoMarco("2020-01-01"), null);
  assert.throws(() => diasAte("x", "2026-12-31"), RangeError);
  const f = estadoFrescor("2026-12-31");
  assert.equal(f.dentroDaValidadeDoRecorte, true);
  assert.equal(estadoFrescor("2027-03-01").dentroDaValidadeDoRecorte, false);
  assert.throws(() => estadoFrescor("x"), RangeError);
});

test("formatacao pt-BR, aproximado, null e percentuais", () => {
  assert.equal(formatarNumero(2387), "2.387");
  assert.equal(formatarValor(null), "não publicado no recorte");
  assert.equal(formatarValor(2387), "2,4 mil");
  assert.equal(formatarValor(1000000), "1 milhão");
  assert.equal(formatarValor(447), "447");
  assert.equal(formatarPct(23), "23,0%");
  assert.equal(metricaPorId("municipios").rotulo, "Municipios no alerta (total publicado)");
  assert.equal(naturezaPorId("nordeste").rotulo, "Nordeste");
  assert.throws(() => metricaPorId("x"), RangeError);
  assert.throws(() => naturezaPorId("x"), RangeError);
  assert.throws(() => formatarNumero(NaN), RangeError);
  assert.throws(() => formatarPct(NaN), RangeError);
  assert.equal(normalizarTexto("Paraíba  DF"), "paraiba df");
  assert.equal(normalizarTexto(42), "");
});

test("barras: fracao, log e participacoes", () => {
  assert.equal(fracaoBarra(5, 10), 0.5);
  assert.equal(fracaoBarra(20, 10), 1);
  assert.throws(() => fracaoBarra(-1, 10), RangeError);
  assert.throws(() => fracaoBarra(1, 0), RangeError);
  assert.equal(fracaoLog(null, 100), null);
  assert.equal(fracaoLog(2387, 2387), 1);
  assert.throws(() => fracaoLog(0, 100), RangeError);
  assert.throws(() => fracaoLog(10, 1), RangeError);
  assert.equal(participacaoNatureza("nordeste"), 37.5);
  assert.ok(Math.abs(participacaoDoTotal(2387) - 100) < 0.01);
  assert.throws(() => participacaoDoTotal(0), RangeError);
  const serie = seriePorNatureza();
  assert.equal(serie.length, 5);
  assert.equal(serie.reduce((s, r) => s + r.total, 0), 16);
});

test("validacao reprova registro quebrado em cada eixo", () => {
  const base = INCIDENTES.map((d) => ({ ...d, campos: [...d.campos] }));
  const casos = [
    [{ metrica: "voos" }, "métrica inválida"],
    [{ natureza: "leste" }, "natureza inválida"],
    [{ orgao: "" }, "sem código"],
    [{ fonte: "" }, "sem fonte"],
    [{ nota: "" }, "sem nota"],
    [{ aproximado: "sim" }, "booleano"],
    [{ valor: 0 }, "valor inválido"],
    [{ valor: -5 }, "valor inválido"],
    [{ acessoInicio: "ontem" }, "acessoInicio inválido"],
    [{ acessoInicio: "2026-02-01", acessoFim: "2026-01-01" }, "invertido"],
    [{ avisoISO: "2020-01-01" }, "aviso antes"],
    [{ campos: "nome" }, "campos deve ser lista"],
  ];
  for (const [mudanca, trecho] of casos) {
    const lista = base.map((d, i) => (i === 0 ? { ...d, ...mudanca } : d));
    assert.ok(validarIncidentes(lista).some((p) => p.includes(trecho)), trecho);
  }
  assert.ok(validarIncidentes(base.slice(1)).some((p) => p.includes("esperado 16")));
  const dup = base.map((d, i) => (i === 1 ? { ...d, id: base[0].id } : d));
  assert.ok(validarIncidentes(dup).some((p) => p.includes("duplicado")));
  assert.ok(validarMarcos([{ dataISO: "x", titulo: "", detalhe: "", fonte: "", dataFonte: "" }]).length >= 3);
  assert.ok(validarMarcos([
    { dataISO: "2026-02-01", titulo: "a", detalhe: "b", fonte: "c", dataFonte: "d" },
    { dataISO: "2026-01-01", titulo: "a", detalhe: "b", fonte: "c", dataFonte: "d" },
  ]).some((p) => p.includes("fora de ordem")));
  assert.ok(validarKpis([{ id: "a", rotulo: "", valor: "", fonte: "", dataFonte: "" },
    { id: "a", rotulo: "x", valor: "y", fonte: "z", dataFonte: "w" }]).length >= 3);
});

test("CSV exportado: cabecalho, neutralizacao de formula, null vazio", () => {
  const csv = gerarCsvIncidentes(INCIDENTES);
  const linhas = csv.trim().split("\n");
  assert.equal(linhas.length, 17);
  assert.match(linhas[0], /^codigo;orgao;/);
  assert.ok(csv.includes("BA;Bahia"));
  const malicioso = [{ ...porId("ba-alerta"), orgao: "=2+2", nota: "@x" }];
  const seguro = gerarCsvIncidentes(malicioso);
  assert.ok(seguro.includes("'=2+2"));
  assert.ok(seguro.includes("'@x"));
  assert.throws(() => gerarCsvIncidentes(INCIDENTES, "voos"), RangeError);
  assert.throws(() => gerarCsvIncidentes("x"), RangeError);
});

test("resumo em texto: alerta, nao publicado e fonte", () => {
  const resumo = gerarResumoTexto(INCIDENTES, AVISO, "municipios", "2026-12-31");
  assert.match(resumo, /ALERTA VERMELHO VIVO/);
  assert.match(resumo, /BA Bahia: não publicado no recorte municipios/);
  assert.match(resumo, /nunca vira zero/);
});
