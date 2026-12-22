// Um pedaço do Rumo para experimentar antes de baixar: marque o nível em
// cada tópico e veja quanto falta. As contas são as do app (contas.js).
// Nada é guardado nem enviado.

const NIVEIS = ['Sem nível', 'Iniciante', 'Intermediário', 'Avançado', 'Especialista'];
const demo = {
  meta: 2,
  topics: [
    { nome: 'Métodos de array: map, filter e reduce', level: 3 },
    { nome: 'Promises e async/await', level: 2 },
    { nome: 'Módulos: import e export', level: 1 },
    { nome: 'Desestruturação e spread', level: 1 },
    { nome: 'Tratar erros com try/catch', level: 0 },
  ],
};

const quadrados = (i) => [1, 2, 3, 4].map((n) => `<button type="button" data-topico="${i}" data-nivel="${n}" aria-label="${demo.topics[i].nome}: ${NIVEIS[n]}"></button>`).join('');

function montar(caixa) {
  caixa.innerHTML = `<div class="demo__topo"><h3>JavaScript moderno</h3>
      <div class="demo__meta" role="group" aria-label="Nível que a vaga pede">A vaga pede
        <button type="button" data-meta="2">Intermediário</button><button type="button" data-meta="3">Avançado</button></div></div>
    <ul class="demo__lista">${demo.topics.map((t, i) => `<li><span>${t.nome}</span><span class="demo__niveis" role="group">${quadrados(i)}</span><span class="demo__nivel" data-nome="${i}"></span></li>`).join('')}</ul>
    <div class="demo__conta"><p class="demo__numero"><strong data-conta></strong><span data-frase aria-live="polite"></span></p>
      <div class="demo__barra"><span></span></div></div>`;
  caixa.hidden = false;
}

function frase() {
  const nivel = window.RUMO_CONTAS.nivelAtual(demo);
  if (nivel >= demo.meta) return `Na meta: você está em ${NIVEIS[nivel]}.`;
  const faltam = demo.topics.filter((t) => t.level < demo.meta).length;
  return `${NIVEIS[nivel]} → ${NIVEIS[demo.meta]}. ${faltam === 1 ? 'Falta 1 tópico' : `Faltam ${faltam} de ${demo.topics.length} tópicos`}.`;
}

function atualizar(caixa) {
  caixa.querySelectorAll('[data-topico]').forEach((b) => {
    const { level } = demo.topics[b.dataset.topico];
    b.classList.toggle('cheio', Number(b.dataset.nivel) <= level);
    b.setAttribute('aria-pressed', String(Number(b.dataset.nivel) === level));
  });
  caixa.querySelectorAll('[data-nome]').forEach((el) => { el.textContent = NIVEIS[demo.topics[el.dataset.nome].level]; });
  caixa.querySelectorAll('[data-meta]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.meta) === demo.meta)));
  const valor = window.RUMO_CONTAS.progressoNaMeta(demo, demo.meta);
  caixa.querySelector('[data-conta]').textContent = `${Math.round(valor * 100)}%`;
  caixa.querySelector('[data-frase]').textContent = frase();
  caixa.querySelector('.demo__barra span').style.setProperty('--valor', valor);
}

function clicar(ev, caixa) {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.dataset.meta) demo.meta = Number(b.dataset.meta);
  else {
    const topico = demo.topics[b.dataset.topico];
    const nivel = Number(b.dataset.nivel);
    topico.level = topico.level === nivel ? nivel - 1 : nivel; // clicar de novo desmarca
  }
  atualizar(caixa);
}

const caixa = document.getElementById('demo');
if (caixa && window.RUMO_CONTAS) {
  montar(caixa);
  atualizar(caixa);
  caixa.addEventListener('click', (ev) => clicar(ev, caixa));
}
