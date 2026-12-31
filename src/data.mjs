// data.mjs: alerta vermelho do Inmet de 30/12/2026.
// Recorte declarado: 2.387 municipios em 15 estados e no DF, grande
// perigo, pelo menos 5 graus acima da media por mais de cinco dias,
// valido ate 23h59 de 30/12/2026; onda desde 23/12/2026 e
// persistencia ate pelo menos 07/01/2027 segundo a Climatempo.
// A fonte publica total e estados, nao contagem por estado: valor
// por estado e null (nao publicado), nunca zero inventado.
export const FONTE_BCB = Object.freeze({
  nome: "Inmet, alerta vermelho de onda de calor",
  data: "30/12/2026",
  periodo: "onda desde 23/12/2026, alerta valido ate 23h59 de 30/12/2026",
  tipo: "primaria",
  url: "https://portal.inmet.gov.br/",
});
export const FONTE_TOTAL = Object.freeze({
  nome: "Inmet, 2.387 municipios em alerta vermelho em 30/12/2026; alerta anterior de 1.940 municipios",
  data: "30/12/2026",
});
export const FRESCOR = Object.freeze({ coletadoEm: "2026-12-31", validadeDias: 7, revisarAte: "2027-01-07" });
export const METRICAS = Object.freeze([
  Object.freeze({ id: "municipios", rotulo: "Municipios no alerta (total publicado)", detalhe: "Total do Inmet; contagem por estado nao publicada" }),
  Object.freeze({ id: "estados", rotulo: "Estados e DF no alerta", detalhe: "Unidades da federacao listadas pelo Inmet" }),
  Object.freeze({ id: "dias", rotulo: "Dias de onda de calor", detalhe: "Desde 23/12/2026, persistencia ate 07/01/2027" }),
]);
export const NATUREZAS = Object.freeze([
  Object.freeze({ id: "norte", rotulo: "Norte" }),
  Object.freeze({ id: "nordeste", rotulo: "Nordeste" }),
  Object.freeze({ id: "centro-oeste", rotulo: "Centro-Oeste" }),
  Object.freeze({ id: "sudeste", rotulo: "Sudeste" }),
  Object.freeze({ id: "sul", rotulo: "Sul" }),
]);
function incidente(id, codigo, orgao, sistema, natureza, metrica, valor, aproximado, acessoInicio, acessoFim, periodoRotulo, avisoISO, avisoRotulo, campos, nota, fonte, dataFonte) {
  return Object.freeze({ id, codigo, orgao, sistema, natureza, metrica, valor, aproximado, acessoInicio, acessoFim, periodoRotulo, avisoISO, avisoRotulo, campos: Object.freeze([...campos]), nota, fonte, dataFonte });
}
export const INCIDENTES = Object.freeze([
  incidente("ba-alerta", "BA", "Bahia", "alerta vermelho do Inmet", "nordeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Bahia esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("ce-alerta", "CE", "Ceara", "alerta vermelho do Inmet", "nordeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Ceara esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("es-alerta", "ES", "Espirito Santo", "alerta vermelho do Inmet", "sudeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Espirito Santo esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("go-alerta", "GO", "Goias", "alerta vermelho do Inmet", "centro-oeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Goias esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("ma-alerta", "MA", "Maranhao", "alerta vermelho do Inmet", "nordeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Maranhao esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("mt-alerta", "MT", "Mato Grosso", "alerta vermelho do Inmet", "centro-oeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Mato Grosso esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("ms-alerta", "MS", "Mato Grosso do Sul", "alerta vermelho do Inmet", "centro-oeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Mato Grosso do Sul esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("mg-alerta", "MG", "Minas Gerais", "alerta vermelho do Inmet", "sudeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Minas Gerais esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("pb-alerta", "PB", "Paraiba", "alerta vermelho do Inmet", "nordeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Paraiba esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("pr-alerta", "PR", "Parana", "alerta vermelho do Inmet", "sul", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Parana esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("pe-alerta", "PE", "Pernambuco", "alerta vermelho do Inmet", "nordeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Pernambuco esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("pi-alerta", "PI", "Piaui", "alerta vermelho do Inmet", "nordeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Piaui esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("rj-alerta", "RJ", "Rio de Janeiro", "alerta vermelho do Inmet", "sudeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Rio de Janeiro esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("sp-alerta", "SP", "Sao Paulo", "alerta vermelho do Inmet", "sudeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Sao Paulo esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("to-alerta", "TO", "Tocantins", "alerta vermelho do Inmet", "norte", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Tocantins esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
  incidente("df-alerta", "DF", "Distrito Federal", "alerta vermelho do Inmet", "centro-oeste", "municipios", null, false, "2026-12-23", "2026-12-30", "23 a 30/12/2026", "2026-12-30", "30/12/2026", ["temperatura pelo menos 5 graus acima da media"], "Distrito Federal esta entre as unidades do alerta vermelho de 30/12/2026. A contagem de municipios por estado nao foi publicada na fonte: aqui ela fica nao publicada, nunca zero.", "Inmet, alerta vermelho de 30/12/2026", "30/12/2026"),
]);
export const MARCOS = Object.freeze([
  Object.freeze({ dataISO: "2026-12-23", rotulo: "23/12/2026", titulo: "Comeca a onda de calor", detalhe: "Temperaturas sobem e se mantem pelo menos 5 graus acima da media.", fonte: "Inmet, dezembro de 2026", dataFonte: "30/12/2026" }),
  Object.freeze({ dataISO: "2026-12-29", rotulo: "29/12/2026", titulo: "Alerta anterior: 1.940 municipios", detalhe: "Dez estados e o DF no alerta anterior ao de 30/12.", fonte: "Inmet, dezembro de 2026", dataFonte: "30/12/2026" }),
  Object.freeze({ dataISO: "2026-12-30", rotulo: "30/12/2026", titulo: "Alerta vermelho: 2.387 municipios", detalhe: "Grande perigo em 15 estados e no DF, valido ate 23h59 de 30/12/2026.", fonte: "Inmet, 30/12/2026", dataFonte: "30/12/2026" }),
  Object.freeze({ dataISO: "2027-01-07", rotulo: "07/01/2027", titulo: "Persistencia prevista ate pelo menos aqui", detalhe: "Climatempo indica calor persistente em areas do interior de varios estados e no DF.", fonte: "Climatempo, dezembro de 2026", dataFonte: "30/12/2026" }),
]);
export const KPIS = Object.freeze([
  Object.freeze({ id: "total-2387", rotulo: "Municipios em alerta vermelho", valor: "2.387", detalhe: "Total publicado pelo Inmet em 30/12/2026, em 15 estados e no DF.", fonte: FONTE_TOTAL.nome, dataFonte: FONTE_TOTAL.data }),
  Object.freeze({ id: "variacao", rotulo: "Variacao contra o alerta anterior", valor: "+447 municipios (+23%)", detalhe: "De 1.940 para 2.387 municipios entre o alerta anterior e o de 30/12/2026.", fonte: "Inmet, dezembro de 2026", dataFonte: "30/12/2026" }),
  Object.freeze({ id: "desvio", rotulo: "Desvio de temperatura", valor: "pelo menos +5 graus", detalhe: "Acima da media por mais de cinco dias, criterio do alerta vermelho.", fonte: "Inmet, 30/12/2026", dataFonte: "30/12/2026" }),
  Object.freeze({ id: "persistencia", rotulo: "Persistencia prevista", valor: "ate 07/01/2027", detalhe: "Calor persistente em areas do interior de SP, MG, ES, GO, TO, MA, PI, PE, BA e DF.", fonte: "Climatempo, dezembro de 2026", dataFonte: "30/12/2026" }),
]);
export const AVISO =
  "Recorte declarado de 31/12/2026: alerta vermelho do Inmet de 30/12/2026 com 2.387 municipios em 15 estados " +
  "e no DF. A fonte publica total e estados, nao contagem por estado: aqui esse campo fica nao publicado, nunca " +
  "zero. Confira o alerta vigente no Inmet antes de decidir; este painel nao e previsao do tempo.";
export const LIMITES = Object.freeze({ maxBytesCsv: 1_000_000, maxLinhasCsv: 2000, maxNome: 80 });
