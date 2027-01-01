// app.mjs: dashboard BI do alerta vermelho (KPIs, mapa, filtros,
// serie de persistencia, ranking, tabela exportavel e drill-down).
import { AVISO, INCIDENTES, KPIS, MARCOS, NATUREZAS } from "./data.mjs";
import { filtrarIncidentes, gerarCsvIncidentes } from "./analytics.mjs";

const $ = (id) => document.getElementById(id);
const ROTULO_REGIAO = Object.fromEntries(NATUREZAS.map((n) => [n.id, n.rotulo]));

function el(tag, classe, texto) {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (texto !== undefined) node.textContent = texto;
  return node;
}

function iniciar() {
  const estado = $("estado");
  const detalhe = $("detalhe");
  const mostrarDetalhe = (texto) => { detalhe.hidden = false; detalhe.textContent = texto; };

  document.querySelectorAll(".aba").forEach((aba) => {
    aba.addEventListener("click", () => {
      document.querySelectorAll(".aba").forEach((x) => x.classList.toggle("ativa", x === aba));
      ["panorama", "persistencia", "estados", "metodologia"].forEach((nome) => {
        $("visao-" + nome).hidden = nome !== /** @type {HTMLElement} */ (aba).dataset.aba;
      });
    });
  });

  const kpis = $("kpis");
  kpis.replaceChildren();
  KPIS.forEach((kpi) => {
    const cartao = el("article", "kpi");
    cartao.append(el("div", "kpi-valor", kpi.valor), el("div", "kpi-rotulo", kpi.rotulo),
      el("p", "kpi-detalhe", kpi.detalhe),
      el("p", "kpi-fonte", "Fonte: " + kpi.fonte + ", " + kpi.dataFonte));
    kpis.appendChild(cartao);
  });

  const marcos = $("marcos");
  MARCOS.forEach((marco) => {
    const botao = el("button", "marco");
    botao.type = "button";
    botao.append(el("strong", "", marco.rotulo + ": " + marco.titulo), el("span", "", marco.detalhe), el("span", "sr-only", ". Filtrar estados desta regiao."));
    botao.addEventListener("click", () => mostrarDetalhe(
      marco.titulo + " (" + marco.rotulo + "): " + marco.detalhe +
      " Fonte: " + marco.fonte + ", " + marco.dataFonte + "."));
    marcos.appendChild(botao);
  });

  function renderizar() {
    const regiao = /** @type {HTMLSelectElement} */ ($("filtro-regiao")).value;
    const busca = /** @type {HTMLInputElement} */ ($("busca")).value;
    let linhas;
    try {
      linhas = filtrarIncidentes(INCIDENTES, { natureza: regiao, busca });
    } catch {
      estado.textContent = "Erro: filtro invalido. Recarregue a pagina para tentar de novo.";
      estado.className = "erro";
      return [];
    }
    const mapa = $("mapa");
    mapa.textContent = "";
    linhas.forEach((item) => {
      const celula = el("button", "uf", item.codigo);
      celula.type = "button";
      celula.setAttribute("aria-label", item.codigo + " - " + item.orgao + ", " + ROTULO_REGIAO[item.natureza] + ", em alerta vermelho");
      celula.addEventListener("click", () => mostrarDetalhe(
        item.orgao + " (" + item.codigo + "), regiao " + ROTULO_REGIAO[item.natureza] +
        ": " + item.nota + " Fonte: " + item.fonte + ", " + item.dataFonte + "."));
      mapa.appendChild(celula);
    });
    if (!linhas.length) mapa.appendChild(el("p", "", "Nenhum estado no mapa para esse filtro."));

    const distribuicao = $("distribuicao");
    distribuicao.textContent = "";
    NATUREZAS.forEach((natureza) => {
      const total = linhas.filter((i) => i.natureza === natureza.id).length;
      const linha = el("div", "dist-linha");
      const barra = el("span", "barra");
      barra.style.width = (INCIDENTES.length ? total / INCIDENTES.length * 100 : 0) + "%";
      linha.append(el("span", "", natureza.rotulo + ": " + total + " UF(s)"), barra);
      distribuicao.appendChild(linha);
    });

    const corpo = $("corpo-tabela");
    corpo.textContent = "";
    [...linhas].sort((a, b) => a.orgao.localeCompare(b.orgao, "pt-BR")).forEach((item) => {
      const tr = document.createElement("tr");
      tr.tabIndex = 0;
      [item.codigo, item.orgao, ROTULO_REGIAO[item.natureza],
        item.valor === null ? "nao publicado" : String(item.valor),
        item.periodoRotulo, item.fonte + ", " + item.dataFonte].forEach((texto) => {
        tr.appendChild(el("td", "", texto));
      });
      const abrir = () => mostrarDetalhe(item.orgao + ": " + item.nota);
      tr.addEventListener("click", abrir);
      tr.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter" || evento.key === " ") { evento.preventDefault(); abrir(); }
      });
      corpo.appendChild(tr);
    });
    $("vazio").hidden = linhas.length > 0;
    estado.className = "";
    estado.removeAttribute("aria-busy");
    estado.textContent = linhas.length
      ? "Painel atualizado: " + linhas.length + " UF(s) em alerta vermelho. " + AVISO
      : "Nenhum resultado para esse filtro.";
    return linhas;
  }

  $("exportar-csv").addEventListener("click", () => {
    const linhas = renderizar();
    const url = URL.createObjectURL(new Blob([gerarCsvIncidentes(linhas)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url; link.download = "alerta-vermelho-estados.csv"; link.click();
    URL.revokeObjectURL(url);
  });
  ["filtro-regiao", "busca"].forEach((id) => $(id).addEventListener("input", renderizar));
  renderizar();
}

document.addEventListener("DOMContentLoaded", iniciar);
