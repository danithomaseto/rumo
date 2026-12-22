// Liga os botões ao instalador descrito em versao.js, avisa quem não está no
// Windows e cuida do passo a passo das conexões (copiar e marcar passos).
// Sem instalador publicado, a página continua dizendo "Download em breve".

const { url, versao, tamanhoMB, sha256 } = window.RUMO ?? {};

function ligarDownload() {
  document.querySelectorAll('[data-baixar]').forEach((b) => { b.href = url; b.hidden = false; });
  const botao = document.getElementById('baixar');
  if (!botao) return;
  botao.href = url;
  botao.textContent = 'Baixar para Windows';
  botao.removeAttribute('aria-disabled');
  document.getElementById('dados-versao').textContent = `Grátis, versão ${versao}, ${tamanhoMB} MB, para Windows 10 ou 11 de 64 bits`;
  document.getElementById('sha').textContent = sha256;
  document.getElementById('conferir').hidden = false;
}

function avisarSistema() {
  const aviso = document.getElementById('aviso-sistema');
  if (!aviso || /Windows/i.test(navigator.userAgent)) return;
  aviso.textContent = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
    ? 'O Rumo não roda no celular. Abra esta página num computador com Windows para instalar.'
    : 'Este computador não usa Windows, e o Rumo só roda no Windows.';
  aviso.hidden = false;
}

async function copiar(botao) {
  try {
    await navigator.clipboard.writeText(botao.dataset.copiar);
    botao.textContent = 'Copiado';
  } catch {
    botao.textContent = 'Selecione e copie com Ctrl + C';
  }
  setTimeout(() => { botao.textContent = 'Copiar'; }, 2500);
}

// O navegador pode bloquear o armazenamento local: aí a marcação só não fica guardada.
const GUARDADO = 'rumo.passos';
function lerPassos() { try { return JSON.parse(localStorage.getItem(GUARDADO)) ?? []; } catch { return []; } }
function guardarPassos(ids) { try { localStorage.setItem(GUARDADO, JSON.stringify(ids)); } catch { /* segue sem guardar */ } }

function contarPassos(guia) {
  const caixas = [...guia.querySelectorAll('input[type="checkbox"]')];
  guia.querySelector('.guia__feitos').textContent = `${caixas.filter((c) => c.checked).length} de ${caixas.length} passos feitos`;
}

function iniciarGuias() {
  const guias = document.querySelectorAll('.guia');
  const feitos = new Set(lerPassos());
  guias.forEach((guia) => {
    guia.querySelector('.guia__passos').insertAdjacentHTML('beforebegin', '<p class="guia__feitos" aria-live="polite"></p>');
    guia.querySelectorAll('input[type="checkbox"]').forEach((c) => { c.checked = feitos.has(c.id); });
    contarPassos(guia);
    guia.addEventListener('change', () => {
      contarPassos(guia);
      guardarPassos([...document.querySelectorAll('.guia input:checked')].map((c) => c.id));
    });
  });
}

if (url) ligarDownload();
avisarSistema();
iniciarGuias();
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-copiar]'); if (b) copiar(b); });
