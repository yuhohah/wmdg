import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, 'gravacoes', 'trailer');
const OUT_MP4 = path.join(OUT_DIR, 'anuncio-cult-of-the-sphere.mp4');
const PREVIEW_DIR = path.join(OUT_DIR, '.preview-anuncio');

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;
const VITE_PORT = 4179;
const CDP_PORT = 9239;
const SAVE_PREVIEWS = process.argv.includes('--preview');
const PATCH_CTA = process.argv.includes('--patch-cta');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForHttp(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.text();
    } catch {}
    await sleep(150);
  }
  throw new Error(`Timeout aguardando ${url}`);
}

class CdpSession {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.seq = 1;
    this.pending = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = this.seq++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        `Erro JS no navegador: ${res.exceptionDetails.exception?.description || res.exceptionDetails.text}`
      );
    }
    return res.result?.value;
  }

  async trustedClick(x, y) {
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x,
      y,
      button: 'none',
    });
    await this.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      clickCount: 1,
    });
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      clickCount: 1,
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

/**
 * Sintetiza um arquivo WAV estéreo 48kHz de 16 bits reproduzindo fielmente todos os
 * eventos playTone capturados do motor do jogo + acordes herméticos sutis nas viradas.
 */
function gerarWavSfx(eventosJogo, duracaoTotalSec) {
  const sampleRate = 48000;
  const totalSamples = Math.ceil(duracaoTotalSec * sampleRate);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  function oscSample(type, phase) {
    const p = phase - Math.floor(phase);
    if (type === 'triangle') return 1 - 4 * Math.abs(Math.round(p - 0.25) - (p - 0.25));
    if (type === 'sawtooth') return 2 * (p - Math.floor(p + 0.5));
    if (type === 'square') return p < 0.5 ? 1 : -1;
    return Math.sin(2 * Math.PI * p);
  }

  function addTone({ t, freq, type = 'sine', duration = 0.12, gain = 0.2, attack = 0.004, pan = 0 }) {
    const startIdx = Math.max(0, Math.floor(t * sampleRate));
    const len = Math.max(1, Math.floor(duration * sampleRate));
    const attackSamples = Math.max(1, Math.floor(attack * sampleRate));
    const endIdx = Math.min(totalSamples, startIdx + len);
    const lGain = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const rGain = gain * Math.sin(((pan + 1) * Math.PI) / 4);

    for (let i = startIdx; i < endIdx; i++) {
      const k = i - startIdx;
      const localSec = k / sampleRate;
      const envIn = k < attackSamples ? k / attackSamples : 1;
      const envOut = Math.exp((-4.8 * localSec) / duration);
      const val = oscSample(type, freq * localSec) * envIn * envOut;
      left[i] += val * lGain;
      right[i] += val * rGain;
    }
  }

  // 1. Eventos reais emitidos pelos controladores do jogo
  for (const ev of eventosJogo) {
    addTone({
      t: ev.t,
      freq: ev.freq,
      type: ev.type,
      duration: ev.duration,
      gain: 0.22,
    });
  }

  // 2. Pulsos graves e acordes herméticos sutis nas viradas de cena / quadros
  const marcos = [
    // Match-cut 1 Fé -> 90,3Q Fé (02,2s)
    { t: 2.2, notes: [110, 220, 329.63, 440], dur: 0.65, gain: 0.16 },
    // Quadro 01 (04,5s)
    { t: 4.5, notes: [146.83, 220, 293.66], dur: 0.55, gain: 0.13 },
    // Quadro 02 · Gnose (19,0s)
    { t: 19.0, notes: [130.81, 196.0, 293.66, 392.0], dur: 0.7, gain: 0.15 },
    // Quadro 03 · Guardiões (27,5s)
    { t: 27.5, notes: [98.0, 146.83, 220.0], dur: 0.75, gain: 0.18 },
    // Quadro Final · CTA (36,0s)
    { t: 36.0, notes: [110, 220, 277.18, 329.63, 440], dur: 1.2, gain: 0.15 },
  ];

  for (const m of marcos) {
    m.notes.forEach((freq, idx) => {
      addTone({
        t: m.t + idx * 0.025,
        freq,
        type: idx === 0 ? 'triangle' : 'sine',
        duration: m.dur,
        gain: m.gain / Math.sqrt(m.notes.length),
        attack: 0.018,
        pan: (idx % 2 === 0 ? -1 : 1) * 0.18,
      });
    });
  }

  // Monta cabeçalho RIFF/WAV PCM 16-bit estéreo
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = totalSamples * numChannels * bytesPerSample;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * bytesPerSample, 28);
  buf.writeUInt16LE(numChannels * bytesPerSample, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const sL = Math.max(-0.96, Math.min(0.96, Math.tanh(left[i])));
    const sR = Math.max(-0.96, Math.min(0.96, Math.tanh(right[i])));
    buf.writeInt16LE(Math.round(sL * 32767), offset);
    buf.writeInt16LE(Math.round(sR * 32767), offset + 2);
    offset += 4;
  }
  return buf;
}

function runProcess(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts });
    let stderr = '';
    proc.stderr?.on('data', (d) => {
      stderr += String(d);
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} saiu com código ${code}:\n${stderr.slice(-1800)}`));
    });
  });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  if (SAVE_PREVIEWS) {
    await mkdir(PREVIEW_DIR, { recursive: true });
  }
  const tmpDir = await mkdtemp('/tmp/ct-');
  const chromeProfile = path.join(tmpDir, 'p');
  const rawVideoPath = path.join(tmpDir, 'video-raw.mp4');
  const sfxWavPath = path.join(tmpDir, 'sfx.wav');

  let viteProc = null;
  let chromeProc = null;
  let cdp = null;

  try {
    console.log('1/4 · Iniciando servidor Vite de captura...');
    viteProc = spawn(
      path.join(ROOT, 'node_modules', '.bin', 'vite'),
      ['--host', '127.0.0.1', '--port', String(VITE_PORT), '--strictPort'],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
    );
    await waitForHttp(`http://127.0.0.1:${VITE_PORT}/scripts/trailer/anuncio.html`, 20000);

    console.log('2/4 · Iniciando Chromium headless em 1920×1080...');
    chromeProc = spawn(
      'chromium',
      [
        '--headless=new',
        '--no-sandbox',
        `--remote-debugging-port=${CDP_PORT}`,
        `--user-data-dir=${chromeProfile}`,
        `--window-size=${WIDTH},${HEIGHT}`,
        '--hide-scrollbars',
        '--mute-audio',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        'about:blank',
      ],
      {
        cwd: ROOT,
        env: { ...process.env, TMPDIR: '/tmp' },
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );

    const targetsJson = await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/list`, 15000);
    const pageTarget = JSON.parse(targetsJson).find((t) => t.type === 'page');
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error('Não foi possível localizar aba CDP do Chromium.');
    }

    cdp = new CdpSession(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send('Page.navigate', {
      url: `http://127.0.0.1:${VITE_PORT}/scripts/trailer/anuncio.html`,
    });

    const readyDeadline = Date.now() + 20000;
    while (!(await cdp.eval('Boolean(window.trailerDriver)'))) {
      if (Date.now() > readyDeadline) throw new Error('Timeout inicializando trailerDriver.');
      await sleep(100);
    }

    const todasCenas = await cdp.eval('window.trailerDriver.cenas');
    const cenas = PATCH_CTA ? todasCenas.filter((c) => c.id === '09-cta-final') : todasCenas;
    const totalFrames = todasCenas.reduce((acc, c) => acc + Math.round(c.segundos * FPS), 0);
    const duracaoTotalSec = totalFrames / FPS;
    const framesParaCapturar = cenas.reduce((acc, c) => acc + Math.round(c.segundos * FPS), 0);
    console.log(
      `3/4 · Capturando ${cenas.length} bloco(s) (${framesParaCapturar} frames @ ${FPS} FPS)...`
    );

    // Inicia pipe direto de frames JPEG de alta qualidade para o FFmpeg
    const ffmpegVideo = spawn(
      'ffmpeg',
      [
        '-y',
        '-f', 'image2pipe',
        '-vcodec', 'mjpeg',
        '-framerate', String(FPS),
        '-i', '-',
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '17',
        '-pix_fmt', 'yuv420p',
        rawVideoPath,
      ],
      { stdio: ['pipe', 'ignore', 'pipe'] }
    );

    let ffmpegVideoErr = '';
    ffmpegVideo.stderr.on('data', (d) => {
      ffmpegVideoErr += String(d);
    });
    const ffmpegVideoDone = new Promise((resolve, reject) => {
      ffmpegVideo.on('error', reject);
      ffmpegVideo.on('close', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`FFmpeg vídeo falhou (${code}):\n${ffmpegVideoErr.slice(-1500)}`));
      });
    });

    let offsetGlobalSec = PATCH_CTA
      ? todasCenas
          .filter((c) => c.id !== '09-cta-final')
          .reduce((acc, c) => acc + Math.round(c.segundos * FPS) / FPS, 0)
      : 0;
    let framesGravados = 0;

    for (const cena of cenas) {
      const framesCena = Math.round(cena.segundos * FPS);
      process.stdout.write(`   → [${cena.id}] ${cena.nome} (${cena.segundos}s · ${framesCena}f)... `);
      await cdp.eval(
        `window.trailerDriver.prepararCena(${JSON.stringify(cena.id)}, ${offsetGlobalSec})`
      );

      const framePreviewMid = Math.floor(framesCena * 0.58);

      for (let f = 0; f < framesCena; f++) {
        const estadoFrame = await cdp.eval(`window.trailerDriver.avancarFrame(${f}, ${FPS})`);

        if (estadoFrame?.cliques?.length) {
          for (const c of estadoFrame.cliques) {
            await cdp.trustedClick(c.x, c.y);
          }
          await cdp.eval(`window.trailerDriver.sincronizarPosCliqueTrusted()`);
        }

        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 96,
        });
        const buf = Buffer.from(shot.data, 'base64');

        if (!ffmpegVideo.stdin.write(buf)) {
          await new Promise((r) => ffmpegVideo.stdin.once('drain', r));
        }

        if (SAVE_PREVIEWS && f === framePreviewMid) {
          await writeFile(path.join(PREVIEW_DIR, `${cena.id}.jpg`), buf);
        }

        framesGravados++;
      }

      offsetGlobalSec += framesCena / FPS;
      console.log('ok');
    }

    ffmpegVideo.stdin.end();
    await ffmpegVideoDone;

    if (PATCH_CTA) {
      console.log('4/4 · Atualizando bloco final 09-cta-final (36.0s–40.0s) no MP4 master...');
      const patchedPath = path.join(tmpDir, 'patched-out.mp4');
      await runProcess('ffmpeg', [
        '-y',
        '-i', OUT_MP4,
        '-i', rawVideoPath,
        '-filter_complex',
        '[0:v]trim=0:36.0,setpts=PTS-STARTPTS[v0];[1:v]setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0[vout]',
        '-map', '[vout]',
        '-map', '0:a:0',
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '17',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'copy',
        '-t', duracaoTotalSec.toFixed(2),
        '-movflags', '+faststart',
        patchedPath,
      ]);
      await runProcess('cp', [patchedPath, OUT_MP4]);
      console.log(`\n✦ Bloco final atualizado com sucesso (${duracaoTotalSec.toFixed(1)}s):`);
      console.log(`  ${OUT_MP4}`);
    } else {
      const sfxEventos = await cdp.eval('window.trailerDriver.coletarSfx()');
      console.log(`4/4 · Sintetizando ${sfxEventos.length} efeitos sonoros e masterizando trilha no FFmpeg...`);
      const wavBuf = gerarWavSfx(sfxEventos, duracaoTotalSec);
      await writeFile(sfxWavPath, wavBuf);

      const bgMusicPath = path.join(ROOT, 'public', 'assets', 'background_music.mp3');
      const bossMusicPath = path.join(ROOT, 'public', 'assets', 'boss_battle.mp3');

      // Mixagem musical:
      // - 00,0s a 28,1s: background_music.mp3 com fade-in suave e fade-out na entrada do Ato dos Guardiões
      // - 27,4s a 40,0s: boss_battle.mp3 entrando no Quadro 03 (27,5s), sustentando os duelos e fechando com fade-out limpo
      // - 00,0s a 40,0s: camada sfx.wav sincronizada ao milissegundo
      const filterComplex = [
        `[1:a]atrim=0:28.2,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.6,afade=t=out:st=27.2:d=0.9,volume=0.52[bg]`,
        `[2:a]atrim=0:12.7,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.45,afade=t=out:st=11.3:d=1.35,adelay=27350|27350,volume=0.62[boss]`,
        `[3:a]volume=0.85[sfx]`,
        `[bg][boss][sfx]amix=inputs=3:duration=longest:dropout_transition=0,alimiter=limit=0.95[aout]`,
      ].join(';');

      await runProcess('ffmpeg', [
        '-y',
        '-i', rawVideoPath,
        '-stream_loop', '-1', '-i', bgMusicPath,
        '-stream_loop', '-1', '-i', bossMusicPath,
        '-i', sfxWavPath,
        '-filter_complex', filterComplex,
        '-map', '0:v:0',
        '-map', '[aout]',
        '-c:v', 'copy',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-ar', '48000',
        '-t', duracaoTotalSec.toFixed(2),
        '-movflags', '+faststart',
        OUT_MP4,
      ]);

      console.log(`\n✦ Trailer concluído com sucesso (${framesGravados} frames · ${duracaoTotalSec.toFixed(1)}s):`);
      console.log(`  ${OUT_MP4}`);
    }
  } finally {
    cdp?.close();
    chromeProc?.kill('SIGTERM');
    viteProc?.kill('SIGTERM');
    await rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => {
  console.error('\nErro ao gerar trailer:', err);
  process.exit(1);
});
