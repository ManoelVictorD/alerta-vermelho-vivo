# Design: Alerta Vermelho Vivo

Identidade de sala de situacao: fundo grafite quente, vermelho de alerta, ambar de atencao, mapa esquematico por estado e grade densa estilo Power BI profissional. Diferente do modelo e sem paleta Armadaine.

Dor: Alerta vermelho do Inmet cobre 2.387 municipios em 15 estados e DF, mas gestor nao ve onde o calor persiste ate 07/01/2027.

Fonte e data: Inmet, alerta vermelho de 30/12/2026: 2.387 municipios, 15 estados e DF, grande perigo com temperaturas 5 graus acima da media por mais de cinco dias; Climatempo: persistencia ate pelo menos 07/01/2027 em areas de nove estados e DF; alerta anterior de 1.940 municipios em dez estados e DF.

Limites: Nao substitui o aviso oficial do Inmet nem a Defesa Civil. A fonte publica o total e os estados, nao a contagem por estado: esse campo e nao publicado na base.

## Jornada da tarefa principal
Blueprint de serviço, Percurso cognitivo, Divulgação progressiva e tree testing como praticas de UX da jornada. Estados vazio, erro, carregando e sucesso, foco visivel e movimento reduzido.


## Arsenal aplicado (referencia, decisao, evidencia)

- Referencia estudada: zcreativelabs/react-simple-maps (A103/A109). Decisao sustentada: mapa por estado com drill-down. Evidencia no produto: dataset por estado e regiao, contagem nao publicada como null.
- Referencia estudada: c3js/c3 (A104). Decisao sustentada: KPIs com variacao, serie e ranking. Evidencia no produto: KPIs com variacao de +447 municipios contra alerta anterior.
