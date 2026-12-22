// Os movimentos da página, todos com o quadradinho das contribuições:
// o ano que se enche escrevendo RUMO, a trilha do topo e as partes que
// surgem ao rolar. Com "reduzir movimento" ligado no Windows, tudo já
// aparece pronto (a folha de estilo tira as transições).

const LETRAS = {
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
};
const PALAVRA = 'RUMO';
const LINHAS = 9; // as 7 da letra e uma de respiro em cima e embaixo
const LARGURA_DA_PALAVRA = PALAVRA.length * 6 - 1;

/** true se o quadrado (coluna contada a partir da palavra, linha) faz parte de uma letra. */
function naLetra(coluna, linha) {
  const letra = LETRAS[PALAVRA[Math.floor(coluna / 6)]];
  return coluna >= 0 && linha >= 1 && letra?.[linha - 1]?.[coluna % 6] === '#';
}

/** Sorteio que dá sempre o mesmo resultado, para o desenho não mudar a cada visita. */
const sorteio = (c, l) => { const s = Math.sin(c * 127.1 + l * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Nível do quadrado: a palavra no verde mais forte; em volta, mais verde perto do fim do ano. */
function nivelDe(coluna, linha, total, inicio) {
  if (naLetra(coluna - inicio, linha)) return 4;
  // Em volta das letras fica vazio, senão a palavra se mistura com os dias.
  if (coluna >= inicio - 2 && coluna <= inicio + LARGURA_DA_PALAVRA + 1) return 0;
  const chance = sorteio(coluna, linha) * (0.75 + (0.6 * coluna) / total);
  return chance > 0.95 ? 3 : chance > 0.72 ? 2 : chance > 0.42 ? 1 : 0;
}

function desenharAno(grade) {
  const estilo = getComputedStyle(grade);
  grade.innerHTML = '<div class="ano__semana"><i></i></div>';
  const passo = grade.querySelector('i').offsetWidth + parseFloat(estilo.columnGap);
  const total = Math.ceil(grade.clientWidth / passo) + 1;
  const inicio = Math.floor((total - LARGURA_DA_PALAVRA) / 2);
  const semanas = Array.from({ length: total }, (_, c) => {
    const semana = document.createElement('div');
    semana.className = 'ano__semana';
    semana.style.setProperty('--espera', `${c * 16}ms`);
    semana.innerHTML = Array.from({ length: LINHAS }, (_, l) => `<i data-n="${nivelDe(c, l, total, inicio)}"></i>`).join('');
    return semana;
  });
  grade.replaceChildren(...semanas);
}

/** Passar o mouse pinta o quadrado, como um dia que ganhou um avanço. */
function pintar(ev) {
  const dia = ev.target.closest?.('.ano__semana i');
  if (!dia || !dia.closest('.cheia')) return;
  dia.parentElement.style.setProperty('--espera', '0ms');
  dia.dataset.n = Math.min(4, Number(dia.dataset.n) + 1);
}

function iniciarAno() {
  const grade = document.getElementById('ano');
  if (!grade) return;
  desenharAno(grade);
  let largura = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== largura) { largura = window.innerWidth; desenharAno(grade); } });
  grade.addEventListener('pointerover', pintar);
  // Dois quadros: o navegador pinta o ano vazio antes de começar a enchê-lo.
  requestAnimationFrame(() => requestAnimationFrame(() => grade.classList.add('cheia')));
}

function iniciarTrilha() {
  const trilha = document.getElementById('trilha');
  const total = window.innerWidth < 700 ? 26 : 52; // semanas do ano; no celular, metade
  trilha.innerHTML = '<i></i>'.repeat(total);
  const quadrados = [...trilha.children];
  const atualizar = () => {
    const resto = document.documentElement.scrollHeight - window.innerHeight;
    const cheios = Math.round((resto > 0 ? window.scrollY / resto : 0) * total);
    quadrados.forEach((q, i) => q.classList.toggle('cheio', i < cheios));
  };
  window.addEventListener('scroll', atualizar, { passive: true });
  atualizar();
}

function iniciarSurgir() {
  if (!('IntersectionObserver' in window)) return;
  const observador = new IntersectionObserver((entradas) => {
    entradas.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--espera', `${i * 70}ms`); // vizinhos entram um depois do outro
      e.target.classList.add('visto');
      observador.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.surge').forEach((el) => observador.observe(el));
}

iniciarAno();
iniciarTrilha();
iniciarSurgir();
