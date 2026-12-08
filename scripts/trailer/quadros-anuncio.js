import { hydrateIcons } from '../../src/ui/icons.ts';

const OVERLAY_ID = 'trailer-ad-overlay';
const STYLE_ID = 'trailer-ad-styles';

export function instalarEstilosQuadros(doc = document) {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #test-menu-launcher,
    #shortcuts-help-root,
    .shortcuts-help,
    .spotlight-overlay,
    .spotlight-balloon {
      display: none !important;
    }

    #${OVERLAY_ID} {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 9500;
      font-family: var(--font-game, system-ui, -apple-system, 'Segoe UI', sans-serif);
      color: var(--bone, #ece2c8);
      overflow: hidden;
    }

    /* =========================================================
       QUADRO TEMÁTICO DE TELA CHEIA (INTERTÍTULO ESCRITO)
       Mesma paleta, estrelas, carta celeste e moldura astral do jogo
       ========================================================= */
    .ad-intertitle-screen {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--void, #0c0a08);
      background-image:
        radial-gradient(circle at 50% 50%, rgba(201, 154, 78, 0.08) 0%, rgba(12, 10, 8, 0.94) 68%),
        url('/assets/board/void-stars-b.svg'),
        url('/assets/board/void-stars-a.svg');
      background-size: 100% 100%, 1730px 1730px, 1200px 1200px;
      background-position: center;
    }

    .ad-intertitle-screen[data-tone="astral"] {
      background-image:
        radial-gradient(circle at 50% 50%, rgba(169, 155, 224, 0.12) 0%, rgba(12, 10, 8, 0.95) 68%),
        url('/assets/board/void-stars-b.svg'),
        url('/assets/board/void-stars-a.svg');
    }

    .ad-intertitle-screen[data-tone="combat"] {
      background-image:
        radial-gradient(circle at 50% 50%, rgba(200, 96, 74, 0.13) 0%, rgba(12, 10, 8, 0.95) 68%),
        url('/assets/board/void-stars-b.svg'),
        url('/assets/board/void-stars-a.svg');
    }

    .ad-intertitle-chart {
      position: absolute;
      width: 1120px;
      height: 1120px;
      background: url('/assets/board/celestial-chart.svg') center / contain no-repeat;
      opacity: 0.22;
      pointer-events: none;
    }

    .ad-intertitle-card {
      position: relative;
      width: min(1160px, 86vw);
      padding: 52px 68px 48px;
      background: linear-gradient(180deg, rgba(26, 21, 17, 0.97) 0%, rgba(15, 12, 10, 0.98) 100%);
      border: 14px solid transparent;
      border-image: url('/assets/ui/astral-frame.svg') 8 / 14px / 0 stretch;
      box-shadow:
        0 28px 80px rgba(0, 0, 0, 0.85),
        inset 0 0 0 1px rgba(201, 154, 78, 0.22);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .ad-intertitle-screen[data-tone="astral"] .ad-intertitle-card {
      box-shadow:
        0 28px 80px rgba(0, 0, 0, 0.85),
        0 0 48px rgba(169, 155, 224, 0.12),
        inset 0 0 0 1px rgba(169, 155, 224, 0.35);
    }

    .ad-intertitle-screen[data-tone="combat"] .ad-intertitle-card {
      box-shadow:
        0 28px 80px rgba(0, 0, 0, 0.85),
        0 0 48px rgba(224, 138, 82, 0.14),
        inset 0 0 0 1px rgba(224, 138, 82, 0.38);
    }

    .ad-kicker {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 6px 18px;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--gold-light, #f6dc9a);
      background: rgba(201, 154, 78, 0.12);
      border: 1px solid rgba(201, 154, 78, 0.45);
    }

    .ad-intertitle-screen[data-tone="astral"] .ad-kicker {
      color: var(--astral-light, #c3baf0);
      background: rgba(169, 155, 224, 0.14);
      border-color: rgba(169, 155, 224, 0.5);
    }

    .ad-intertitle-screen[data-tone="combat"] .ad-kicker {
      color: #f7b992;
      background: rgba(200, 96, 74, 0.16);
      border-color: rgba(224, 138, 82, 0.55);
    }

    .ad-headline {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 54px;
      font-weight: 400;
      line-height: 1.14;
      color: var(--bone, #ece2c8);
      letter-spacing: -0.01em;
      max-width: 980px;
    }

    .ad-headline em {
      font-style: normal;
      color: var(--gold-light, #f6dc9a);
    }

    .ad-intertitle-screen[data-tone="astral"] .ad-headline em {
      color: var(--astral-light, #c3baf0);
    }

    .ad-intertitle-screen[data-tone="combat"] .ad-headline em {
      color: #f6b07e;
    }

    .ad-divider {
      width: 340px;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(201, 154, 78, 0.75), transparent);
      position: relative;
    }

    .ad-subtext {
      font-size: 24px;
      line-height: 1.42;
      color: var(--bone-dim, #b3a88f);
      max-width: 880px;
    }

    .ad-subtext strong {
      color: var(--bone, #ece2c8);
      font-weight: 600;
    }

    .ad-chips-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-top: 6px;
    }

    .ad-chip {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 9px 18px;
      background: rgba(12, 10, 8, 0.85);
      border: 1px solid rgba(201, 154, 78, 0.5);
      font-size: 18px;
      font-weight: 500;
      color: var(--bone, #ece2c8);
      letter-spacing: 0.02em;
    }

    .ad-intertitle-screen[data-tone="astral"] .ad-chip {
      border-color: rgba(169, 155, 224, 0.55);
      background: rgba(24, 20, 34, 0.72);
    }

    .ad-intertitle-screen[data-tone="combat"] .ad-chip {
      border-color: rgba(224, 138, 82, 0.55);
      background: rgba(30, 16, 13, 0.76);
    }

    .ad-chip-icon {
      display: inline-flex;
      width: 20px;
      height: 20px;
      color: var(--gold-light, #f6dc9a);
    }

    .ad-chip-icon svg {
      width: 100%;
      height: 100%;
    }

    /* =========================================================
       PLACA ESCRITA EM GAMEPLAY (QUADRO COMPACTO NO CANTO INFERIOR ESQUERDO)
       Não cobre o HUD de recursos, nem a barra inferior, nem o altar central
       ========================================================= */
    .ad-gameplay-plaque {
      position: absolute;
      left: 34px;
      bottom: 26px;
      width: 500px;
      padding: 18px 24px 18px 24px;
      background: linear-gradient(180deg, rgba(22, 18, 14, 0.95) 0%, rgba(12, 10, 8, 0.97) 100%);
      border: 10px solid transparent;
      border-image: url('/assets/ui/astral-frame.svg') 8 / 10px / 0 stretch;
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.82);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .ad-gameplay-plaque[data-tone="astral"] {
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.85), 0 0 26px rgba(169, 155, 224, 0.16);
    }

    .ad-gameplay-plaque[data-tone="combat"] {
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.85), 0 0 26px rgba(224, 138, 82, 0.18);
    }

    .ad-plaque-kicker {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--gold, #c99a4e);
    }

    .ad-gameplay-plaque[data-tone="astral"] .ad-plaque-kicker {
      color: var(--astral-light, #c3baf0);
    }

    .ad-gameplay-plaque[data-tone="combat"] .ad-plaque-kicker {
      color: var(--ember, #e08a52);
    }

    .ad-plaque-title {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 25px;
      line-height: 1.18;
      color: var(--bone, #ece2c8);
    }

    .ad-plaque-sub {
      font-size: 16px;
      line-height: 1.35;
      color: var(--bone-dim, #b3a88f);
    }

    .ad-plaque-sub strong {
      color: var(--gold-light, #f6dc9a);
      font-weight: 600;
    }

    /* =========================================================
       COMPLEMENTO DO QUADRO FINAL NA TELA INICIAL (CTA)
       ========================================================= */
    body.is-trailer-cta .top-hud-bar {
      display: none !important;
    }

    .ad-cta-banner {
      position: absolute;
      left: 50%;
      bottom: 64px;
      transform: translateX(-50%);
      padding: 14px 32px;
      background: rgba(15, 12, 10, 0.95);
      border: 9px solid transparent;
      border-image: url('/assets/ui/astral-frame.svg') 8 / 9px / 0 stretch;
      box-shadow: 0 14px 38px rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      gap: 20px;
      white-space: nowrap;
      font-size: 18px;
      color: var(--bone, #ece2c8);
    }

    .ad-cta-banner span.sep {
      color: var(--gold, #c99a4e);
    }

    .ad-cta-tagline {
      position: absolute;
      left: 50%;
      top: 148px;
      transform: translateX(-50%);
      padding: 10px 28px;
      background: rgba(15, 12, 10, 0.94);
      border: 1px solid rgba(201, 154, 78, 0.55);
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 23px;
      color: var(--gold-light, #f6dc9a);
      letter-spacing: 0.03em;
      white-space: nowrap;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65);
    }

    /* =========================================================
       ONDAS ASTRAIS DE CLIQUE (FEEDBACK VISUAL DE AÇÃO)
       ========================================================= */
    .ad-click-ripple {
      position: absolute;
      width: 68px;
      height: 68px;
      margin-left: -34px;
      margin-top: -34px;
      border-radius: 50%;
      border: 2px solid var(--gold-light, #f6dc9a);
      box-shadow: 0 0 18px rgba(246, 220, 154, 0.55), inset 0 0 10px rgba(246, 220, 154, 0.3);
      pointer-events: none;
    }

    /* Vinheta cinematográfica sutil para dar acabamento de trailer */
    .ad-vignette {
      position: absolute;
      inset: 0;
      box-shadow: inset 0 0 110px rgba(0, 0, 0, 0.55);
      pointer-events: none;
    }
  `;
  doc.head.appendChild(style);
}

export function criarControladorQuadros(doc = document) {
  instalarEstilosQuadros(doc);
  doc.getElementById(OVERLAY_ID)?.remove();

  const root = doc.createElement('div');
  root.id = OVERLAY_ID;
  root.innerHTML = `<div class="ad-vignette"></div>`;
  doc.body.appendChild(root);

  const ripples = [];
  let intertitleEl = null;
  let plaqueEl = null;
  let plaqueKey = '';
  let ctaEls = null;

  function limparCena() {
    intertitleEl?.remove();
    intertitleEl = null;
    plaqueEl?.remove();
    plaqueEl = null;
    plaqueKey = '';
    if (ctaEls) {
      doc.body.classList.remove('is-trailer-cta');
      ctaEls.tagline.remove();
      ctaEls.banner.remove();
      ctaEls = null;
    }
    while (ripples.length) {
      ripples.pop().el.remove();
    }
  }

  function configurarIntertitulo(cfg) {
    limparCena();
    const screen = doc.createElement('div');
    screen.className = 'ad-intertitle-screen';
    if (cfg.tone) screen.dataset.tone = cfg.tone;

    const chipsHtml = (cfg.chips ?? [])
      .map(
        (c) => `
          <span class="ad-chip">
            ${c.icon ? `<span class="ad-chip-icon" data-icon="${c.icon}"></span>` : ''}
            <span>${c.label}</span>
          </span>
        `
      )
      .join('');

    screen.innerHTML = `
      <div class="ad-intertitle-chart"></div>
      <div class="ad-intertitle-card">
        <div class="ad-kicker">${cfg.kicker}</div>
        <h2 class="ad-headline">${cfg.headlineHtml}</h2>
        <div class="ad-divider"></div>
        <p class="ad-subtext">${cfg.subHtml}</p>
        ${chipsHtml ? `<div class="ad-chips-row">${chipsHtml}</div>` : ''}
      </div>
    `;
    root.appendChild(screen);
    hydrateIcons(screen);
    intertitleEl = screen;
  }

  function definirPlaca(cfg) {
    if (!cfg) {
      plaqueEl?.remove();
      plaqueEl = null;
      plaqueKey = '';
      return;
    }
    const key = `${cfg.tone ?? 'gold'}|${cfg.kicker}|${cfg.title}|${cfg.subHtml}`;
    if (key === plaqueKey && plaqueEl) return;
    plaqueKey = key;
    plaqueEl?.remove();

    const el = doc.createElement('div');
    el.className = 'ad-gameplay-plaque';
    if (cfg.tone) el.dataset.tone = cfg.tone;
    el.innerHTML = `
      <div class="ad-plaque-kicker">${cfg.kicker}</div>
      <div class="ad-plaque-title">${cfg.title}</div>
      <div class="ad-plaque-sub">${cfg.subHtml}</div>
    `;
    root.appendChild(el);
    plaqueEl = el;
  }

  function configurarCtaFinal() {
    limparCena();
    doc.body.classList.add('is-trailer-cta');
    const tagline = doc.createElement('div');
    tagline.className = 'ad-cta-tagline';
    tagline.textContent = '✦ Tudo é Mente. Toda devoção alimenta a Esfera. ✦';

    const banner = doc.createElement('div');
    banner.className = 'ad-cta-banner';
    banner.innerHTML = `
      <span><strong style="color:#f6dc9a">Jogue Grátis no Navegador</strong></span>
      <span class="sep">✦</span>
      <span>6 Sistemas Conectados</span>
      <span class="sep">✦</span>
      <span>Árvore de Gnose &amp; Automações</span>
      <span class="sep">✦</span>
      <span>24h de Produção Offline</span>
    `;
    root.append(tagline, banner);
    ctaEls = { tagline, banner };
  }

  function registrarCliqueVisual(x, y, tSec) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const el = doc.createElement('div');
    el.className = 'ad-click-ripple';
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    root.appendChild(el);
    ripples.push({ el, startSec: tSec, durationSec: 0.48 });
  }

  function atualizarFrame(tSec, duracaoCenaSec, cena) {
    // 1. Intertítulo de tela cheia (rotação sutil do astrolábio + fade-in/out limpo)
    if (intertitleEl) {
      const fadeIn = Math.min(1, tSec / 0.18);
      const fadeOut = Math.min(1, (duracaoCenaSec - tSec) / 0.16);
      const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
      const card = intertitleEl.querySelector('.ad-intertitle-card');
      const chart = intertitleEl.querySelector('.ad-intertitle-chart');
      intertitleEl.style.opacity = alpha.toFixed(3);
      if (card) {
        const scale = 0.975 + 0.025 * Math.min(1, tSec / 0.28);
        card.style.transform = `scale(${scale.toFixed(4)})`;
      }
      if (chart) {
        chart.style.transform = `rotate(${(tSec * 4.5).toFixed(2)}deg)`;
      }
    }

    // 2. Placas dinâmicas por janela de tempo na cena de gameplay
    if (cena.placas?.length) {
      const ativa = cena.placas.find((p) => tSec >= p.inicio && tSec < p.fim) ?? null;
      definirPlaca(ativa);
      if (plaqueEl && ativa) {
        const localIn = Math.min(1, (tSec - ativa.inicio) / 0.2);
        const localOut = Math.min(1, (ativa.fim - tSec) / 0.18);
        const alpha = Math.max(0, Math.min(localIn, localOut));
        const slideY = (1 - Math.min(1, (tSec - ativa.inicio) / 0.22)) * 10;
        plaqueEl.style.opacity = alpha.toFixed(3);
        plaqueEl.style.transform = `translate3d(0, ${slideY.toFixed(1)}px, 0)`;
      }
    }

    // 3. CTA final na tela de início
    if (ctaEls) {
      const fadeIn = Math.min(1, tSec / 0.35);
      const fadeOut = tSec > duracaoCenaSec - 0.35 ? Math.max(0, (duracaoCenaSec - tSec) / 0.35) : 1;
      const alpha = Math.min(fadeIn, fadeOut);
      ctaEls.tagline.style.opacity = alpha.toFixed(3);
      ctaEls.banner.style.opacity = alpha.toFixed(3);

      const playBtn = doc.getElementById('play-btn');
      if (playBtn) {
        const pulse = 1 + 0.035 * Math.sin(Math.max(0, tSec - 0.4) * Math.PI * 2.2);
        playBtn.style.transform = `scale(${pulse.toFixed(4)})`;
      }
    }

    // 4. Ondas de clique
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      const age = tSec - r.startSec;
      if (age >= r.durationSec) {
        r.el.remove();
        ripples.splice(i, 1);
        continue;
      }
      const p = Math.max(0, age / r.durationSec);
      const scale = 0.35 + p * 1.35;
      const alpha = (1 - p) * (1 - p);
      r.el.style.transform = `scale(${scale.toFixed(3)})`;
      r.el.style.opacity = alpha.toFixed(3);
    }
  }

  return {
    limparCena,
    configurarIntertitulo,
    definirPlaca,
    configurarCtaFinal,
    registrarCliqueVisual,
    atualizarFrame,
  };
}
