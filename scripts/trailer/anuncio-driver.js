import { GAME_VERSION } from '../../src/config/changelog.ts';
import { SaveSystem } from '../../src/systems/saveSystem.ts';
import { cenasAnuncio, prepararSaveAnuncio } from './cenas-anuncio.js';
import { criarControladorQuadros } from './quadros-anuncio.js';

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// Script injetado antes de /src/main.ts dentro do iframe para permitir avanço
// determinístico frame a frame (30 FPS perfeitos sem engasgos de captura).
const RELOGIO_DETERMINISTICO_SCRIPT = `
<script>
(() => {
  const natPerfNow = performance.now.bind(performance);
  const natDateNow = Date.now.bind(Date);
  const natSetTimeout = window.setTimeout.bind(window);
  const natClearTimeout = window.clearTimeout.bind(window);
  const natSetInterval = window.setInterval.bind(window);
  const natClearInterval = window.clearInterval.bind(window);
  const natRAF = window.requestAnimationFrame.bind(window);
  const natCAF = window.cancelAnimationFrame.bind(window);

  let locked = false;
  let vPerf = natPerfNow();
  let vDate = natDateNow();
  let nextId = 10000;

  const timeouts = new Map();
  const intervals = new Map();
  const rafs = new Map();

  performance.now = () => (locked ? vPerf : natPerfNow());
  Date.now = () => (locked ? Math.round(vDate) : natDateNow());

  window.setTimeout = (fn, ms = 0, ...args) => {
    if (typeof fn !== 'function') return 0;
    const id = nextId++;
    const delay = Math.max(0, Number(ms) || 0);
    const entry = {
      id,
      due: (locked ? vPerf : natPerfNow()) + delay,
      cb: () => fn(...args),
      nativeId: null,
    };
    timeouts.set(id, entry);
    if (!locked) {
      entry.nativeId = natSetTimeout(() => {
        timeouts.delete(id);
        entry.cb();
      }, delay);
    }
    return id;
  };

  window.clearTimeout = (id) => {
    const e = timeouts.get(id);
    if (e) {
      if (e.nativeId !== null) natClearTimeout(e.nativeId);
      timeouts.delete(id);
    } else {
      natClearTimeout(id);
    }
  };

  window.setInterval = (fn, ms = 16, ...args) => {
    if (typeof fn !== 'function') return 0;
    const id = nextId++;
    const period = Math.max(4, Number(ms) || 16);
    const entry = {
      id,
      period,
      nextDue: (locked ? vPerf : natPerfNow()) + period,
      cb: () => fn(...args),
      nativeId: null,
    };
    intervals.set(id, entry);
    if (!locked) {
      entry.nativeId = natSetInterval(() => {
        entry.nextDue = natPerfNow() + period;
        entry.cb();
      }, period);
    }
    return id;
  };

  window.clearInterval = (id) => {
    const e = intervals.get(id);
    if (e) {
      if (e.nativeId !== null) natClearInterval(e.nativeId);
      intervals.delete(id);
    } else {
      natClearInterval(id);
    }
  };

  window.requestAnimationFrame = (cb) => {
    const id = nextId++;
    const entry = { id, cb, nativeId: null };
    rafs.set(id, entry);
    if (!locked) {
      entry.nativeId = natRAF((ts) => {
        rafs.delete(id);
        cb(ts);
      });
    }
    return id;
  };

  window.cancelAnimationFrame = (id) => {
    const e = rafs.get(id);
    if (e) {
      if (e.nativeId !== null) natCAF(e.nativeId);
      rafs.delete(id);
    } else {
      natCAF(id);
    }
  };

  window.__clock = {
    lock() {
      if (locked) return;
      vPerf = natPerfNow();
      vDate = natDateNow();
      locked = true;
      for (const e of timeouts.values()) {
        if (e.nativeId !== null) {
          natClearTimeout(e.nativeId);
          e.nativeId = null;
        }
      }
      for (const e of intervals.values()) {
        if (e.nativeId !== null) {
          natClearInterval(e.nativeId);
          e.nativeId = null;
        }
        e.nextDue = vPerf + e.period;
      }
      for (const e of rafs.values()) {
        if (e.nativeId !== null) {
          natCAF(e.nativeId);
          e.nativeId = null;
        }
      }
      try {
        for (const anim of document.getAnimations({ subtree: true })) {
          if (anim.playState === 'running') anim.pause();
        }
      } catch {}
    },
    step(dtMs) {
      if (!locked) this.lock();
      vPerf += dtMs;
      vDate += dtMs;

      // 1. Dispara timeouts vencidos
      const dueTimeouts = [];
      for (const e of timeouts.values()) {
        if (e.due <= vPerf + 0.01) dueTimeouts.push(e);
      }
      dueTimeouts.sort((a, b) => a.due - b.due);
      for (const e of dueTimeouts) {
        if (timeouts.has(e.id)) {
          timeouts.delete(e.id);
          try { e.cb(); } catch (err) { console.error(err); }
        }
      }

      // 2. Dispara intervals vencidos
      for (const e of Array.from(intervals.values())) {
        let guard = 0;
        while (intervals.has(e.id) && e.nextDue <= vPerf + 0.01 && guard++ < 8) {
          e.nextDue += e.period;
          try { e.cb(); } catch (err) { console.error(err); }
        }
      }

      // 3. Dispara callbacks de requestAnimationFrame da rodada atual
      const batchRaf = Array.from(rafs.values());
      rafs.clear();
      for (const e of batchRaf) {
        try { e.cb(vPerf); } catch (err) { console.error(err); }
      }

      // 4. Avança animações CSS / Web Animations (ex.: números flutuantes +1 FÉ)
      try {
        for (const anim of document.getAnimations({ subtree: true })) {
          if (anim.playState === 'running') {
            anim.pause();
            anim.__trailerManaged = true;
          }
          if (anim.__trailerManaged || anim.playState === 'paused') {
            const cur = Number(anim.currentTime) || 0;
            anim.currentTime = cur + dtMs;
          }
        }
      } catch {}
    },
  };
})();
</script>
`;

let indexHtmlCache = null;
let iframeAtual = null;
let quadrosTopo = null;
let estadoCena = null;
const sfxEventos = [];

async function obterIndexHtmlComRelogio() {
  if (!indexHtmlCache) {
    const resp = await fetch('/');
    const raw = await resp.text();
    indexHtmlCache = raw.replace(
      '<head>',
      `<head><base href="/" />${RELOGIO_DETERMINISTICO_SCRIPT}`
    );
  }
  return indexHtmlCache;
}

async function aguardarImagens(doc) {
  const imgs = Array.from(doc.images);
  await Promise.all(
    imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((res) => {
            img.addEventListener('load', res, { once: true });
            img.addEventListener('error', res, { once: true });
            setTimeout(res, 1500);
          })
    )
  );
}

async function prepararCena(cenaId, offsetGlobalSec = 0) {
  const cena = cenasAnuncio.find((c) => c.id === cenaId);
  if (!cena) throw new Error(`Cena desconhecida: ${cenaId}`);

  // Limpa palco anterior
  iframeAtual?.remove();
  iframeAtual = null;
  quadrosTopo?.limparCena();

  // Caso 1: Quadro Escrito de Tela Cheia (Intertítulo) — renderiza direto no documento principal
  if (cena.intertitulo) {
    if (!quadrosTopo) quadrosTopo = criarControladorQuadros(document);
    quadrosTopo.configurarIntertitulo(cena.intertitulo);
    estadoCena = {
      cena,
      offsetGlobalSec,
      tSec: 0,
      doc: document,
      win: null,
      jogo: null,
      quadros: quadrosTopo,
      acoesRestantes: [],
      cliquesTrustedPendentes: [],
    };
    quadrosTopo.atualizarFrame(0, cena.segundos, cena);
    return { modo: 'intertitulo', segundos: cena.segundos };
  }

  // Caso 2: Cena com motor real do jogo (Gameplay ou CTA Final na Tela Inicial)
  localStorage.setItem('cult_last_seen_version', GAME_VERSION);
  localStorage.setItem('cult_visual_fps', '60');
  // Desativa música HTMLAudio interna para evitar bloqueio de autoplay (a música é mixada no FFmpeg)
  localStorage.setItem(
    'cult_audio_preferences',
    JSON.stringify({
      volume: 0.8,
      sfxVolume: 1,
      musicVolume: 0,
      audioEnabled: true,
      musicEnabled: false,
      sfxEnabled: true,
    })
  );

  if (!SaveSystem.save(prepararSaveAnuncio(cena))) {
    throw new Error(`Falha ao gravar save da cena ${cena.id}`);
  }

  const html = await obterIndexHtmlComRelogio();
  const iframe = document.createElement('iframe');
  iframe.id = 'palco-jogo';
  iframe.srcdoc = html;
  document.body.prepend(iframe);
  iframeAtual = iframe;

  const tLimite = Date.now() + 20000;
  while (!iframe.contentWindow?.cultGame) {
    if (Date.now() > tLimite) throw new Error(`Timeout carregando cultGame em ${cena.id}`);
    await esperar(50);
  }

  const win = iframe.contentWindow;
  const doc = iframe.contentDocument;
  const jogo = win.cultGame;

  if (!cena.telaInicial) {
    doc.querySelector('#play-btn')?.click();
  }

  await doc.fonts.ready;
  await aguardarImagens(doc);
  await esperar(650);

  if (cena.card) {
    jogo.board.setCardCollapsed(cena.card, false);
    jogo.board.centerOnCard(cena.card, true);
  }

  await esperar(220);

  // Limpa eventuais toasts retroativos de conquistas pré-carregadas antes do frame 0
  if (cena.limparPopupsIniciais) {
    jogo.achievementsTab?.checkAchievements?.();
    const popups = doc.getElementById('achievements-popup-container');
    if (popups) popups.innerHTML = '';
  }

  const quadros = criarControladorQuadros(doc);
  if (cena.ctaFinal) {
    quadros.configurarCtaFinal();
  }

  estadoCena = {
    cena,
    offsetGlobalSec,
    tSec: 0,
    doc,
    win,
    jogo,
    quadros,
    acoesRestantes: (cena.acoes ?? []).map(([tempo, fn]) => ({ tempo, fn, executada: false })),
    cliquesTrustedPendentes: [],
  };

  // Intercepta todos os efeitos sonoros reais do jogo com timestamp preciso!
  jogo.audio.playTone = (freq, type = 'sine', duration = 0.1) => {
    sfxEventos.push({
      t: Number((estadoCena.offsetGlobalSec + estadoCena.tSec).toFixed(4)),
      freq: Number(freq) || 440,
      type: String(type || 'sine'),
      duration: Math.max(0.03, Number(duration) || 0.1),
    });
  };

  // Trava o relógio em modo determinístico e inicia a cena
  win.__clock.lock();
  cena.iniciar?.(jogo);
  win.__clock.step(16);
  quadros.atualizarFrame(0, cena.segundos, cena);

  return { modo: cena.telaInicial ? 'cta' : 'gameplay', segundos: cena.segundos };
}

function criarContextoAcao() {
  return {
    cena: estadoCena.cena,
    tSec: estadoCena.tSec,
    doc: estadoCena.doc,
    jogo: estadoCena.jogo,
    quadros: estadoCena.quadros,
    clicarTrusted(seletor) {
      const el = estadoCena.doc.querySelector(seletor);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const x = Math.round(r.left + r.width / 2);
      const y = Math.round(r.top + r.height / 2);
      estadoCena.quadros.registrarCliqueVisual(x, y, estadoCena.tSec);
      estadoCena.cliquesTrustedPendentes.push({ x, y, seletor });
    },
  };
}

function avancarFrame(frameIdx, fps = 30) {
  if (!estadoCena) throw new Error('Nenhuma cena ativa');
  const dtMs = 1000 / fps;
  const novoTSec = frameIdx / fps;

  if (frameIdx > 0 && estadoCena.win?.__clock) {
    estadoCena.win.__clock.step(dtMs);
  }
  estadoCena.tSec = novoTSec;

  // Executa ações agendadas até o instante atual
  for (const item of estadoCena.acoesRestantes) {
    if (!item.executada && item.tempo <= novoTSec + 0.0005) {
      item.executada = true;
      item.fn(criarContextoAcao());
    }
  }

  estadoCena.quadros.atualizarFrame(novoTSec, estadoCena.cena.segundos, estadoCena.cena);

  const cliques = estadoCena.cliquesTrustedPendentes.splice(0);
  return { tSec: novoTSec, cliques };
}

function sincronizarPosCliqueTrusted() {
  if (!estadoCena?.win?.__clock) return;
  // Avança um micro-passo de 1ms para processar animações/DOM gerados pelo clique real
  estadoCena.win.__clock.step(1);
  estadoCena.quadros.atualizarFrame(estadoCena.tSec, estadoCena.cena.segundos, estadoCena.cena);
}

window.trailerDriver = {
  cenas: cenasAnuncio.map((c) => ({ id: c.id, nome: c.nome, segundos: c.segundos })),
  prepararCena,
  avancarFrame,
  sincronizarPosCliqueTrusted,
  coletarSfx: () => [...sfxEventos],
};
