// pipeline.mjs: ingestao defensiva da lista do usuario (CSV local
// estado;data) cruzada com o recorte do alerta: a data cai dentro
// do periodo da onda, no dia do alerta vermelho ou fora do recorte.
// Nada sai da máquina. Limites duros; linha inválida é rejeitada com
// motivo, nunca quebra a importação nem vira número inventado.
import { INCIDENTES, LIMITES } from "./data.mjs";
import { formatarValor, normalizarTexto } from "./analytics.mjs";

export const MAX_BYTES_CSV = LIMITES.maxBytesCsv;
export const MAX_LINHAS_CSV = LIMITES.maxLinhasCsv;

export function parseCodigo(texto) {
  if (typeof texto !== "string") return null;
  const alvo = normalizarTexto(texto).toUpperCase();
  if (!alvo || alvo.length > LIMITES.maxNome) return null;
  const achado = INCIDENTES.find((d) => d.codigo === alvo) ??
    INCIDENTES.find((d) => normalizarTexto(d.orgao).toUpperCase() === alvo);
  return achado ? achado.codigo : null;
}

export function parseData(texto) {
  if (typeof texto !== "string") return null;
  const limpo = texto.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(limpo);
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(limpo);
  const partes = iso ? [iso[1], iso[2], iso[3]] : br ? [br[3], br[2], br[1]] : null;
  if (!partes) return null;
  const dataISO = partes.join("-");
  const ms = Date.parse(`${dataISO}T12:00:00Z`);
  if (!Number.isFinite(ms)) return null;
  if (new Date(ms).toISOString().slice(0, 10) !== dataISO) return null;
  return dataISO;
}

export function parseCsvConsultas(conteudo) {
  if (typeof conteudo !== "string") {
    return { itens: [], rejeitadas: [], erro: "conteúdo inválido: envie um arquivo CSV em texto, com uma consulta por linha" };
  }
  if (new TextEncoder().encode(conteudo).length > MAX_BYTES_CSV) {
    return { itens: [], rejeitadas: [], erro: "arquivo acima do teto de 1 MB: divida o CSV em partes menores que 1 MB e importe uma de cada vez" };
  }
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (linhas.length > MAX_LINHAS_CSV) {
    return { itens: [], rejeitadas: [], erro: `acima do teto de ${MAX_LINHAS_CSV} linhas: divida o CSV em partes com no máximo ${MAX_LINHAS_CSV} linhas e importe uma de cada vez` };
  }
  const itens = [];
  const rejeitadas = [];
  const vistos = new Set();
  linhas.forEach((linha, indice) => {
    const numero = indice + 1;
    const partes = linha.split(";").map((p) => p.trim());
    if (indice === 0 && /^(orgao|estado)$/i.test(normalizarTexto(partes[0]))) return;
    if (partes.length !== 2) {
      rejeitadas.push({ numero, motivo: "esperado estado;data" });
      return;
    }
    const codigo = parseCodigo(partes[0]);
    if (codigo === null) {
      rejeitadas.push({ numero, motivo: "estado fora do recorte (use a UF, ex.: BA)" });
      return;
    }
    const dataISO = parseData(partes[1]);
    if (dataISO === null) {
      rejeitadas.push({ numero, motivo: "data inválida (use AAAA-MM-DD ou DD/MM/AAAA)" });
      return;
    }
    const chave = `${codigo}|${dataISO}`;
    if (vistos.has(chave)) {
      rejeitadas.push({ numero, motivo: "consulta repetida no mesmo estado e data" });
      return;
    }
    vistos.add(chave);
    itens.push({ codigo, dataISO });
  });
  itens.sort((a, b) => a.dataISO.localeCompare(b.dataISO) || a.codigo.localeCompare(b.codigo));
  return { itens, rejeitadas, erro: null };
}

export function cruzarComRecorte(itens) {
  return itens.map((item) => {
    const doOrgao = INCIDENTES.filter((d) => d.codigo === item.codigo);
    const nome = doOrgao[0].orgao;
    const noAcesso = doOrgao.filter(
      (d) => d.acessoInicio && item.dataISO >= d.acessoInicio && item.dataISO <= d.acessoFim);
    const diaDoAviso = doOrgao.find((d) => d.avisoISO === item.dataISO);
    let leitura;
    if (diaDoAviso) {
      leitura = `${item.codigo} em ${item.dataISO}: dia do alerta vermelho do Inmet ` +
        `(${formatarValor(diaDoAviso.valor, diaDoAviso.aproximado)} ${diaDoAviso.metrica}, acesso ${diaDoAviso.periodoRotulo}). ` +
        "Confira o alerta vigente no canal oficial do Inmet e da Defesa Civil.";
    } else if (noAcesso.length) {
      const resumo = noAcesso.map((d) =>
        `${formatarValor(d.valor, d.aproximado)} ${d.metrica} em ${d.periodoRotulo}`).join("; ");
      leitura = `${item.codigo} em ${item.dataISO}: dentro do periodo da onda de calor publicado (${resumo}). ` +
        "Estar na janela nao prova temperatura local exata: confira a estacao oficial mais proxima.";
    } else {
      leitura = `${item.codigo} em ${item.dataISO}: fora dos periodos publicados no recorte ` +
        `(${doOrgao.map((d) => d.periodoRotulo).join("; ")}). Periodo nao publicado nunca vira janela vazia nem zero.`;
    }
    return {
      ...item,
      orgao: nome,
      noPeriodo: noAcesso.length > 0,
      diaDoAviso: Boolean(diaDoAviso),
      leitura,
    };
  });
}

export function analisarCsvConsultas(texto) {
  const { itens, rejeitadas, erro } = parseCsvConsultas(texto);
  if (erro) return { linhas: [], rejeitadas, erro, comPeriodo: 0 };
  const linhas = cruzarComRecorte(itens);
  return {
    linhas,
    rejeitadas,
    erro: null,
    comPeriodo: linhas.filter((l) => l.noPeriodo || l.diaDoAviso).length,
  };
}
