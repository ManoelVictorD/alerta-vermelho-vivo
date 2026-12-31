import assert from "node:assert/strict";
import test from "node:test";
import {
  analisarCsvConsultas, cruzarComRecorte, parseCodigo,
  parseCsvConsultas, parseData,
} from "../src/pipeline.mjs";

test("parseCodigo: UF, nome do estado, fora do recorte", () => {
  assert.equal(parseCodigo("ba"), "BA");
  assert.equal(parseCodigo(" DF "), "DF");
  assert.equal(parseCodigo("Distrito Federal"), "DF");
  assert.equal(parseCodigo("XX"), null);
  assert.equal(parseCodigo(""), null);
  assert.equal(parseCodigo(42), null);
  assert.equal(parseCodigo("x".repeat(200)), null);
});

test("parseData: ISO, BR, inexistente e lixo", () => {
  assert.equal(parseData("2026-12-30"), "2026-12-30");
  assert.equal(parseData("30/12/2026"), "2026-12-30");
  assert.equal(parseData("31/02/2026"), null);
  assert.equal(parseData("ontem"), null);
  assert.equal(parseData(42), null);
});

test("CSV valido cruza onda, dia do alerta e fora do periodo", () => {
  const { linhas, rejeitadas, erro, comPeriodo } = analisarCsvConsultas(
    "estado;data\nBA;2026-12-25\nSP;30/12/2026\nDF;2026-12-30\nGO;2020-01-01\n");
  assert.equal(erro, null);
  assert.equal(rejeitadas.length, 0);
  assert.equal(linhas.length, 4);
  assert.equal(comPeriodo, 3);
  const ba = linhas.find((l) => l.codigo === "BA");
  assert.match(ba.leitura, /dentro do periodo da onda/);
  const sp = linhas.find((l) => l.codigo === "SP");
  assert.equal(sp.diaDoAviso, true);
  assert.match(sp.leitura, /dia do alerta vermelho/);
  const go = linhas.find((l) => l.codigo === "GO");
  assert.match(go.leitura, /fora dos periodos publicados/);
});

test("CSV com linhas ruins rejeita com motivo e mantem as boas", () => {
  const { linhas, rejeitadas } = analisarCsvConsultas(
    "estado;data\nBA;2026-12-25\nBA;2026-12-25\nXX;2026-12-25\nSP;31/02/2026\nsozinho\nSP;2026-12-30;extra\n");
  assert.equal(linhas.length, 1);
  assert.equal(rejeitadas.length, 5);
  assert.ok(rejeitadas.some((r) => r.motivo.includes("esperado estado;data")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("repetida")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("fora do recorte")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("data inválida")));
});

test("tetos duros: bytes, linhas e conteudo invalido", () => {
  assert.match(parseCsvConsultas("x".repeat(1_000_001)).erro, /1 MB/);
  const muitas = Array.from({ length: 2001 }, (_, i) =>
    `BA;2026-12-${String((i % 28) + 1).padStart(2, "0")}`).join("\n");
  assert.match(parseCsvConsultas(muitas).erro, /2000 linhas/);
  assert.equal(parseCsvConsultas(42).erro, "conteúdo inválido: envie um arquivo CSV em texto, com uma consulta por linha");
  const analise = analisarCsvConsultas(42);
  assert.equal(analise.erro, "conteúdo inválido: envie um arquivo CSV em texto, com uma consulta por linha");
  assert.equal(analise.comPeriodo, 0);
});

test("cruzarComRecorte nomeia o estado e marca o dia do alerta", () => {
  const linhas = cruzarComRecorte([
    { codigo: "BA", dataISO: "2026-12-30" },
    { codigo: "SP", dataISO: "2026-12-25" },
  ]);
  assert.equal(linhas[0].codigo, "BA");
  assert.match(linhas[0].orgao, /Bahia/);
  assert.equal(linhas[0].diaDoAviso, true);
  assert.equal(linhas[1].noPeriodo, true);
});
