// Regressões de nascimento (22/12/2026): os números da dor real e as
// travas que o painel promete. Se um destes quebrar, o painel mente.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contagensDoRecorte, diasAteAviso, somarCompativeis } from "../src/analytics.mjs";
import { AVISO, INCIDENTES, MARCOS } from "../src/data.mjs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const porId = (id) => INCIDENTES.find((d) => d.id === id);

test("16 UFs em alerta, marco final de persistencia 07/01/2027", () => {
  const c = contagensDoRecorte();
  assert.equal(c.total, 16);
  assert.equal(c.porMetrica.municipios.total, 16);
  assert.equal(MARCOS.at(-1).dataISO, "2027-01-07");
});

test("caso BA: contagem nao publicada, onda desde 23/12, alerta 30/12", () => {
  const ba = porId("ba-alerta");
  assert.equal(ba.valor, null);
  assert.equal(ba.acessoInicio, "2026-12-23");
  assert.equal(ba.acessoFim, "2026-12-30");
  assert.equal(diasAteAviso(ba), 0);
  assert.ok(ba.campos.length >= 1);
});

test("nunca soma contagem por estado nao publicada", () => {
  assert.throws(() => somarCompativeis([porId("ba-alerta"), porId("sp-alerta")]),
    /não publicado/);
});

test("não publicado nunca vira zero", () => {
  for (const d of INCIDENTES) assert.notEqual(d.valor, 0, d.id);
  assert.match(AVISO, /nunca\s+zero|nunca vira zero/);
  const html = ler("index.html");
  assert.match(html, /nao publicado, nunca zero/);
});

test("cor nunca é o único sinal: métrica e situação escritos", () => {
  const app = ler("src/app.mjs");
  assert.match(app, /nao publicado/);
  const html = ler("index.html");
  assert.match(html, /Municipios</);
});

test("recorte vencido é dito em texto, com caminho oficial", () => {
  const app = ler("src/app.mjs");
  assert.match(ler("index.html"), /revisar ate 07\/01\/2027/);
  assert.match(AVISO, /Confira o alerta vigente no Inmet/);
});

test("zero rede: CSP fechada e CSS sem recurso externo", () => {
  const html = ler("index.html");
  assert.match(html, /connect-src 'none'/);
  const css = ler("styles.css");
  assert.match(css, /\.marcos/);
  assert.ok(!/url\(https?:/.test(css), "CSS sem recurso externo");
});

test("regiões roláveis focáveis por teclado nos 3 viewports", () => {
  const html = ler("index.html");
  const regioes = html.match(/<div class="tabela-rolavel"[^>]*>/g) ?? [];
  assert.equal(regioes.length, 1);
  for (const regiao of regioes) {
    assert.match(regiao, /tabindex="0"/);
    assert.match(regiao, /role="region"/);
    assert.match(regiao, /aria-label="Tabela rolavel:/);
  }
  const axe = ler("scripts/axe-check.mjs");
  assert.match(axe, /width: 390/);
  assert.match(axe, /width: 768/);
  assert.match(axe, /width: 1440/);
});

test("celular: contagem em largura total, sem palavra por linha", () => {
  const css = ler("styles.css");
  const mobile = css.slice(css.indexOf("@media (max-width: 860px)"));
  const regra = mobile.match(/\.contagem \{[^}]*\}/)?.[0] ?? "";
  assert.match(regra, /grid-template-columns: 1fr/);
  const valor = mobile.match(/\.contagem-valor \{[^}]*\}/)?.[0] ?? "";
  assert.match(valor, /text-align: left/);
});

test("identidade propria: calor em papel quente, sem Armadaine nem modelo", () => {
  const css = ler("styles.css");
  for (const token of ["#fff7ec", "#241611", "#b3261e", "#e8a00c"]) {
    assert.ok(css.includes(token), `token ausente: ${token}`);
  }
  assert.ok(!css.toLowerCase().includes("armadaine"));
  assert.ok(!css.includes("#0a1628") && !css.includes("#00d4b8"));
  assert.ok(!css.includes("#141820") && !css.includes("#ffb703"), "sem paleta do modelo");
});

test("sem form GET: spider não gera atributo controlável (ZAP 10031)", () => {
  const html = ler("index.html");
  assert.ok(!/<form[\s>]/.test(html), "filtros são div, não form submetível");
});
