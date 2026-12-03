import { GAME_VERSION } from '../../src/config/changelog.ts';
import { SaveSystem } from '../../src/systems/saveSystem.ts';
import { cenas, prepararSave } from './cenas.js';

const painel = document.querySelector('main');
const seletor = document.querySelector('#cena');
const captura = document.querySelector('#captura');
const rodar = document.querySelector('#rodar');
const estado = document.querySelector('#estado');
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
const duracaoDaTransicaoMs = 2000;
const esperaAposCena = cena => cena === cenas.at(-1) ? 0 : duracaoDaTransicaoMs;
let quadro;
let fluxo;

for (const cena of cenas) seletor.add(new Option(cena.nome + ' · ' + (cena.segundos + esperaAposCena(cena) / 1000) + ' s', cena.id));

function verificarOrigem() {
  if (!['http://127.0.0.1:4177', 'http://localhost:4177'].includes(location.origin)) {
    throw new Error('Abra o endereço de gravação com npm run trailer.');
  }
  if (!sessionStorage.getItem('trailer-preparado')) {
    if (!localStorage.getItem('trailer-demonstracao') &&
        (localStorage.getItem('cult_of_the_sphere_save_v1') || localStorage.getItem('cult_of_the_sphere_save_backup'))) {
      throw new Error('Já existe um progresso nesta origem. Abra o endereço em um perfil de navegador novo.');
    }
    localStorage.setItem('trailer-demonstracao', '1');
    sessionStorage.setItem('trailer-preparado', '1');
  }
}

async function preparar(cena) {
  verificarOrigem();
  quadro?.remove();
  if (!SaveSystem.save(prepararSave(cena))) throw new Error('Falha ao preparar o progresso de demonstração.');
  localStorage.setItem('cult_last_seen_version', GAME_VERSION);
  quadro = document.createElement('iframe');
  quadro.title = 'Cult of the Sphere';
  quadro.allow = 'autoplay';
  quadro.src = '/';
  document.body.prepend(quadro);
  const limite = performance.now() + 20000;
  while (!quadro.contentWindow.cultGame) {
    if (performance.now() > limite) throw new Error('O jogo demorou a abrir. Tente a tomada novamente.');
    await esperar(80);
  }
  const doc = quadro.contentDocument;
  const jogo = quadro.contentWindow.cultGame;
  const estilo = doc.createElement('style');
  estilo.textContent = '#test-menu-launcher { display: none !important; }';
  doc.head.append(estilo);
  if (!cena.telaInicial) doc.querySelector('#play-btn').click();
  await doc.fonts.ready;
  await esperar(600);
  if (cena.card) {
    jogo.board.setCardCollapsed(cena.card, false);
    jogo.board.centerOnCard(cena.card, true);
  }
  return jogo;
}

function gravar(stream, cena) {
  const tipo = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
    .find(t => MediaRecorder.isTypeSupported(t));
  const gravador = new MediaRecorder(stream, tipo ? { mimeType: tipo } : {});
  const partes = [];
  gravador.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
  const concluido = new Promise((resolve, reject) => {
    gravador.onerror = () => reject(new Error('O navegador interrompeu a gravação.'));
    gravador.onstop = () => {
      if (!partes.length) return reject(new Error('O navegador devolveu um clipe vazio.'));
      const arquivo = new Blob(partes, { type: gravador.mimeType });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(arquivo);
      link.download = cena.id + (arquivo.type.includes('mp4') ? '.mp4' : '.webm');
      link.textContent = 'Baixar ' + link.download;
      const item = document.createElement('li');
      item.append(link);
      document.querySelector('#arquivos').append(item);
      resolve();
    };
  });
  gravador.start();
  return async () => {
    if (gravador.state !== 'inactive') gravador.stop();
    await concluido;
  };
}

captura.onclick = async () => {
  try {
    verificarOrigem();
    if (fluxo) {
      fluxo.getTracks().forEach(trilha => trilha.stop());
      desligar();
      return;
    }
    fluxo = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true });
    fluxo.getVideoTracks()[0].addEventListener('ended', desligar, { once: true });
    captura.textContent = 'Encerrar compartilhamento';
    rodar.textContent = 'Gravar tomada';
    estado.textContent = fluxo.getAudioTracks().length ? 'Aba conectada com áudio.' : 'Captura conectada sem áudio.';
  } catch (erro) {
    estado.textContent = erro.message;
  }
};

function desligar() {
  fluxo?.getTracks().forEach(trilha => trilha.stop());
  fluxo = null;
  captura.textContent = 'Compartilhar esta aba para gravar';
  rodar.textContent = 'Ensaiar sem gravar';
}

if (!navigator.mediaDevices?.getDisplayMedia || !window.MediaRecorder) {
  captura.disabled = true;
  estado.textContent = 'Para gravar neste navegador, capture a janela com o OBS e use o ensaio.';
}

rodar.onclick = async () => {
  const cena = cenas[seletor.selectedIndex];
  const capturando = Boolean(fluxo);
  const temporizadores = [];
  let parar;
  rodar.disabled = true;
  seletor.disabled = true;
  const capturaIndisponivel = captura.disabled;
  captura.disabled = true;
  try {
    estado.textContent = 'Preparando ' + cena.nome + '…';
    const jogo = await preparar(cena);
    estado.textContent = 'A tomada começa em 2 segundos.';
    await esperar(2000);
    painel.hidden = true;
    quadro.focus();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    cena.iniciar?.(jogo);
    if (capturando) {
      if (!fluxo) throw new Error('O compartilhamento foi encerrado.');
      parar = gravar(fluxo, cena);
    }
    for (const [ms, acao] of cena.acoes ?? []) {
      temporizadores.push(setTimeout(() => acao(jogo), ms));
    }
    await esperar(cena.segundos * 1000 + esperaAposCena(cena));
    if (capturando && !fluxo) throw new Error('Captura interrompida. Repita a tomada.');
    estado.textContent = capturando ? 'Tomada concluída. Baixe o clipe abaixo.' : 'Ensaio concluído.';
  } catch (erro) {
    estado.textContent = erro.message;
  } finally {
    temporizadores.forEach(clearTimeout);
    try { await parar?.(); } catch (erro) { estado.textContent = erro.message; }
    quadro?.remove();
    painel.hidden = false;
    rodar.disabled = false;
    seletor.disabled = false;
    captura.disabled = capturaIndisponivel;
  }
};
