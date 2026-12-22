// Tema claro ou escuro. Segue o Windows de quem visita até a pessoa clicar
// no sol ou na lua; aí a escolha fica guardada neste navegador.
// Roda antes do CSS pintar, para a página não piscar.

const CHAVE_DO_TEMA = 'rumo.tema';
const sistemaClaro = window.matchMedia('(prefers-color-scheme: light)');
// O navegador pode bloquear o armazenamento local: aí a escolha vale só nesta visita.
let escolhido = null;
try { escolhido = localStorage.getItem(CHAVE_DO_TEMA); } catch { /* segue o sistema */ }

const temaAtual = () => escolhido ?? (sistemaClaro.matches ? 'light' : 'dark');

/** Cores da página, e as fotos do app no mesmo tema. */
function aplicarTema() {
  document.documentElement.dataset.theme = temaAtual();
  document.querySelectorAll('picture source').forEach((s) => { s.media = temaAtual() === 'light' ? 'all' : 'not all'; });
}

/** A mesma troca do aplicativo: a tela se dissolve enquanto o ícone gira. */
function trocarTema() {
  escolhido = temaAtual() === 'light' ? 'dark' : 'light';
  try { localStorage.setItem(CHAVE_DO_TEMA, escolhido); } catch { /* vale só agora */ }
  const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || parado) { aplicarTema(); return; }
  document.startViewTransition(aplicarTema).ready.catch(() => {}); // um clique no meio da troca pula a anterior
}

sistemaClaro.addEventListener('change', aplicarTema);
document.addEventListener('DOMContentLoaded', aplicarTema); // as fotos só existem agora
document.addEventListener('click', (ev) => { if (ev.target.closest('[data-tema]')) trocarTema(); });
aplicarTema();
// A folha de estilo só esconde o que vai surgir se houver script para mostrar.
if ('IntersectionObserver' in window) document.documentElement.classList.add('com-script');
