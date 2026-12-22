// Gerado por scripts/preparar-site.mjs a partir de src/domain/calculos.js. Não edite à mão.
window.RUMO_CONTAS = (() => {
const NIVEL_MAXIMO = 4;
const LIMIAR = 0.8;
function cobertura(skill) {
  const n = skill.topics.length;
  const resultado = [];
  for (let nivel = 1; nivel <= NIVEL_MAXIMO; nivel++) {
    resultado.push(n ? skill.topics.filter((t) => t.level >= nivel).length / n : 0);
  }
  return resultado;
}
function nivelAtual(skill) {
  let nivel = 0;
  for (const fracao of cobertura(skill)) {
    if (fracao >= LIMIAR) nivel++;
    else break;
  }
  return nivel;
}
function progressoNaMeta(skill, meta) {
  const n = skill.topics.length;
  if (!n || !meta) return 0;
  const soma = skill.topics.reduce((total, t) => total + Math.min(t.level, meta), 0);
  return soma / (n * meta);
}
return { nivelAtual, progressoNaMeta };
})();
