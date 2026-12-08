/**
 * BOBO HU — Animated 3D CGI 9:16 Underwater Wallpaper Engine (TikTok LIVE Studio)
 * Renders high-resolution Pixar/Blender 3D CGI underwater artwork with mathematically
 * seamless 8-second looping parallax drift, volumetric light shimmer, rising bubbles &
 * bioluminescent sparkles — plus built-in Video Loop Recorder (MP4/WebM) for ultra-low CPU!
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'bobo_hu_bg_v2';
  const LOOP_SEC = 8.0; // Exact seamless loop duration (seconds)

  const BG_ARTWORKS = {
    'ocean-reef': {
      id: 'ocean-reef',
      name: 'Ocean Coral Reef',
      desc: 'Terumbu karang & kristal emas (Match Banner Ocean)',
      fallback: './assets/bg-ocean-reef.jpg',
      topGlow: 'rgba(90, 240, 255, 0.16)',
      sparkA: '#ffd24c',
      sparkB: '#5ef6ff',
      borderA: '#00e5ff',
      borderB: '#ffd24c',
      accent: '#00e5ff',
      gold: '#ffd24c',
      dockBg: 'rgba(4, 18, 38, 0.64)',
      pillBg: 'rgba(0, 229, 255, 0.18)',
      pillBorder: 'rgba(0, 229, 255, 0.58)',
      pillText: '#cdfaff',
    },
    'forgotten-abyss': {
      id: 'forgotten-abyss',
      name: 'Forgotten Abyss',
      desc: 'Palung ungu kristal & ubur-ubur (Match Forgotten)',
      fallback: './assets/bg-forgotten-abyss.jpg',
      topGlow: 'rgba(186, 125, 255, 0.17)',
      sparkA: '#c77dff',
      sparkB: '#3ef2ff',
      borderA: '#c77dff',
      borderB: '#00e5ff',
      accent: '#c77dff',
      gold: '#ffd24c',
      dockBg: 'rgba(14, 8, 34, 0.66)',
      pillBg: 'rgba(199, 125, 255, 0.20)',
      pillBorder: 'rgba(199, 125, 255, 0.58)',
      pillText: '#f0deff',
    },
  };

  const DEFAULT_CONFIG = {
    art: 'ocean-reef',
    showMotion: true,
    showBubbles: true,
    showShimmer: true,
    dim: 0.0,
    speed: 1.0,
    // Optional overlays — OFF by default so the 3D CGI artwork shines cleanly!
    showFrame: false,
    gameTop: 18,
    gameHeight: 50,
    showChatZone: false,
    chatLabel: 'LIVE CHAT',
    showDock: false,
    dockTitle: '⚡ POIN OTOMATIS',
    dockTag: '#GAME_ROBLOX • FISH IT!',
    previewMock: false,
    obsMode: false,
  };

  function parseQueryConfig() {
    const p = new URLSearchParams(window.location.search);
    const out = {};
    if (p.has('art') && BG_ARTWORKS[p.get('art')]) out.art = p.get('art');
    if (p.has('theme')) {
      const th = p.get('theme');
      if (th === 'forgotten' || th === 'tiktok') out.art = 'forgotten-abyss';
      else if (th === 'ocean' || th === 'sultan') out.art = 'ocean-reef';
    }
    if (p.has('motion')) out.showMotion = p.get('motion') !== '0' && p.get('motion') !== 'false';
    if (p.has('bubbles')) out.showBubbles = p.get('bubbles') !== '0' && p.get('bubbles') !== 'false';
    if (p.has('shimmer')) out.showShimmer = p.get('shimmer') !== '0' && p.get('shimmer') !== 'false';
    if (p.has('dim')) out.dim = Math.max(0, Math.min(0.55, parseFloat(p.get('dim')) || 0));
    if (p.has('speed')) out.speed = Math.max(0.3, Math.min(2.0, parseFloat(p.get('speed')) || 1.0));
    if (p.has('frame')) out.showFrame = p.get('frame') === '1' || p.get('frame') === 'true';
    if (p.has('gameTop')) out.gameTop = Math.max(10, Math.min(32, parseFloat(p.get('gameTop')) || 18));
    if (p.has('gameH')) out.gameHeight = Math.max(34, Math.min(64, parseFloat(p.get('gameH')) || 50));
    if (p.has('chat')) out.showChatZone = p.get('chat') === '1' || p.get('chat') === 'true';
    if (p.has('chatLabel')) out.chatLabel = p.get('chatLabel');
    if (p.has('dock')) out.showDock = p.get('dock') === '1' || p.get('dock') === 'true';
    if (p.has('dockTitle')) out.dockTitle = p.get('dockTitle');
    if (p.has('dockTag')) out.dockTag = p.get('dockTag');
    return out;
  }

  function loadSavedConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveConfig(cfg) {
    try {
      const clean = Object.assign({}, cfg, { previewMock: false, obsMode: false });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (e) {}
  }

  function buildShareUrl(cfg, targetFile) {
    const file = targetFile || 'bg-ocean.html';
    const base = new URL(file, window.location.href);
    const q = new URLSearchParams();
    q.set('art', cfg.art || 'ocean-reef');
    if (!cfg.showMotion) q.set('motion', '0');
    if (!cfg.showBubbles) q.set('bubbles', '0');
    if (!cfg.showShimmer) q.set('shimmer', '0');
    if (cfg.dim && cfg.dim > 0.01) q.set('dim', Number(cfg.dim).toFixed(2));
    if (cfg.speed && Math.abs(cfg.speed - 1.0) > 0.02) q.set('speed', Number(cfg.speed).toFixed(2));
    if (cfg.showFrame) {
      q.set('frame', '1');
      q.set('gameTop', String(cfg.gameTop != null ? cfg.gameTop : 18));
      q.set('gameH', String(cfg.gameHeight != null ? cfg.gameHeight : 50));
    }
    if (cfg.showChatZone) {
      q.set('chat', '1');
      if (cfg.chatLabel != null && cfg.chatLabel !== 'LIVE CHAT') q.set('chatLabel', cfg.chatLabel);
    }
    if (cfg.showDock) {
      q.set('dock', '1');
      if (cfg.dockTitle) q.set('dockTitle', cfg.dockTitle);
      if (cfg.dockTag) q.set('dockTag', cfg.dockTag);
    }
    base.search = q.toString();
    return base.toString();
  }

  function pickRecorderMime() {
    if (typeof MediaRecorder === 'undefined') return null;
    const candidates = [
      { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' },
    ];
    for (const c of candidates) {
      try {
        if (MediaRecorder.isTypeSupported(c.mime)) return c;
      } catch (e) {}
    }
    return { mime: '', ext: 'webm' };
  }

  class BoboHuOceanBg {
    constructor(container, initialConfig) {
      this.container = container;
      this.config = Object.assign({}, DEFAULT_CONFIG, initialConfig || {});
      if (this.config.obsMode) this.config.previewMock = false;

      this.W = 1080;
      this.H = 1920;

      this.canvas = document.createElement('canvas');
      this.canvas.width = this.W;
      this.canvas.height = this.H;
      this.canvas.style.display = 'block';
      this.canvas.style.width = '100%';
      this.canvas.style.height = '100%';
      this.canvas.style.objectFit = this.config.obsMode ? 'cover' : 'contain';

      this.container.innerHTML = '';
      this.container.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');

      this.artImgs = {};
      this._preloadArtworks();

      // Deterministic seamless-loop particles (integer cycles per LOOP_SEC!)
      this.bubbles = [];
      for (let i = 0; i < 36; i++) {
        this.bubbles.push({
          x: (i * 0.6180339887 + 0.07) % 1,
          y0: Math.random(),
          r: 4 + (i % 7) * 1.9,
          cycles: i % 3 === 0 ? 2 : 1,
          swayCycles: i % 2 === 0 ? 2 : 1,
          phase: (i * 1.37) % (Math.PI * 2),
          alpha: 0.24 + (i % 5) * 0.10,
        });
      }

      this.sparks = [];
      for (let i = 0; i < 30; i++) {
        this.sparks.push({
          x: (i * 0.3819660113 + 0.13) % 1,
          y0: Math.random(),
          sz: 3.5 + (i % 5) * 1.4,
          cycles: 1,
          twinkleCycles: i % 2 === 0 ? 3 : 2,
          phase: (i * 1.91) % (Math.PI * 2),
          alt: i % 2 === 0,
        });
      }

      this.elapsed = 0;
      this.lastFrame = performance.now();
      this.disposed = false;
      this.recording = false;

      this._tick = this._loop.bind(this);
      this._rafId = requestAnimationFrame(this._tick);
    }

    _preloadArtworks() {
      const dataMap = global.BOBO_BG_DATA || {};
      Object.keys(BG_ARTWORKS).forEach((key) => {
        const img = new Image();
        img.onload = () => {
          this.artImgs[key] = img;
        };
        img.src = dataMap[key] || BG_ARTWORKS[key].fallback;
      });
    }

    updateConfig(partial) {
      Object.assign(this.config, partial || {});
      if (this.config.obsMode) this.config.previewMock = false;
    }

    downloadImage() {
      const artKey = this.config.art || 'ocean-reef';
      const img = this.artImgs[artKey];
      if (!img) return false;
      const off = document.createElement('canvas');
      off.width = this.W;
      off.height = this.H;
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, this.W, this.H);
      if (this.config.dim > 0.01) {
        octx.fillStyle = `rgba(2, 8, 20, ${this.config.dim})`;
        octx.fillRect(0, 0, this.W, this.H);
      }
      const a = document.createElement('a');
      a.download = `bobo-hu-bg-${artKey}-1080x1920.png`;
      a.href = off.toDataURL('image/png');
      a.click();
      return true;
    }

    /**
     * Records a crisp 720x1280 (exact 9:16 HD, 30 FPS) mathematically seamless 8-second loop video
     * (MP4 H.264 when supported, else WebM VP9/VP8) for ultra-low CPU playback in TikTok LIVE Studio!
     */
    startRecording(durationSec, onProgress, onDone) {
      if (this.recording) return false;
      const picked = pickRecorderMime();
      if (!picked || typeof HTMLCanvasElement.prototype.captureStream !== 'function') {
        if (onDone) onDone(false, 'Browser tidak mendukung perekaman video.');
        return false;
      }

      const artKey = this.config.art || 'ocean-reef';
      if (!this.artImgs[artKey]) {
        if (onDone) onDone(false, 'Tunggu gambar wallpaper selesai dimuat...');
        return false;
      }

      const dur = Math.max(4, Number(durationSec) || LOOP_SEC);
      const recW = 720;
      const recH = 1280;
      const recCanvas = document.createElement('canvas');
      recCanvas.width = recW;
      recCanvas.height = recH;
      const recCtx = recCanvas.getContext('2d');

      const stream = recCanvas.captureStream(30);
      const opts = { videoBitsPerSecond: 6_500_000 };
      if (picked.mime) opts.mimeType = picked.mime;

      let recorder;
      try {
        recorder = new MediaRecorder(stream, opts);
      } catch (e) {
        try {
          recorder = new MediaRecorder(stream);
        } catch (err) {
          if (onDone) onDone(false, 'Gagal mulai perekam video: ' + err.message);
          return false;
        }
      }

      this.recording = true;
      const chunks = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        this.recording = false;
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || (picked.ext === 'mp4' ? 'video/mp4' : 'video/webm') });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `bobo-hu-bg-${artKey}-loop-9x16.${picked.ext}`;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }, 1000);
          if (onDone) onDone(true, picked.ext.toUpperCase());
        } catch (e) {
          if (onDone) onDone(false, e.message);
        }
      };

      // Draw frame 0 immediately so stream starts clean, then pump exact loop time 0 -> dur
      const renderRecFrame = (tSec) => {
        recCtx.save();
        recCtx.scale(recW / this.W, recH / this.H);
        this._renderScene(recCtx, tSec, false); // never include mock UI in exported video!
        recCtx.restore();
      };

      renderRecFrame(0);
      recorder.start(250);
      const startTime = performance.now();

      const pump = () => {
        if (!this.recording || this.disposed) return;
        const elapsedSec = (performance.now() - startTime) / 1000;
        if (elapsedSec >= dur) {
          renderRecFrame(dur);
          if (onProgress) onProgress(dur, dur);
          try {
            recorder.stop();
          } catch (e) {}
          return;
        }
        renderRecFrame(elapsedSec);
        if (onProgress) onProgress(elapsedSec, dur);
        requestAnimationFrame(pump);
      };
      requestAnimationFrame(pump);
      return true;
    }

    _roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }

    _drawBubble(ctx, cx, cy, r, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, 'rgba(255,255,255,0.48)');
      g.addColorStop(0.65, 'rgba(130,245,255,0.16)');
      g.addColorStop(0.95, 'rgba(185,252,255,0.78)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(cx - r * 0.32, cy - r * 0.32, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawStar(ctx, cx, cy, sz, col, alpha) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(cx, cy - sz);
      ctx.quadraticCurveTo(cx + sz * 0.18, cy - sz * 0.18, cx + sz, cy);
      ctx.quadraticCurveTo(cx + sz * 0.18, cy + sz * 0.18, cx, cy + sz);
      ctx.quadraticCurveTo(cx - sz * 0.18, cy + sz * 0.18, cx - sz, cy);
      ctx.quadraticCurveTo(cx - sz * 0.18, cy - sz * 0.18, cx, cy - sz);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _renderScene(ctx, t, allowMock) {
      const W = this.W;
      const H = this.H;
      const artKey = this.config.art || 'ocean-reef';
      const meta = BG_ARTWORKS[artKey] || BG_ARTWORKS['ocean-reef'];
      const img = this.artImgs[artKey];

      // Exact seamless loop progress u in [0, 1) and angle theta in [0, 2*PI)
      const u = ((t / LOOP_SEC) % 1 + 1) % 1;
      const theta = u * Math.PI * 2;

      // 1. Full-Bleed 3D CGI Illustrated Underwater Wallpaper with seamless breathing parallax!
      ctx.fillStyle = '#031126';
      ctx.fillRect(0, 0, W, H);

      if (img) {
        ctx.save();
        if (this.config.showMotion) {
          const zoom = 1.028 + 0.008 * Math.sin(theta);
          const dx = Math.sin(theta) * 10;
          const dy = Math.cos(theta) * 12;
          const dw = W * zoom;
          const dh = H * zoom;
          ctx.drawImage(img, (W - dw) / 2 + dx, (H - dh) / 2 + dy, dw, dh);
        } else {
          ctx.drawImage(img, 0, 0, W, H);
        }
        ctx.restore();
      }

      // 2. Subtle Seamless Volumetric Top Sunlight Pulse
      if (this.config.showShimmer) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const pulse = 0.55 + 0.45 * Math.sin(theta * 2);
        const cx = W * 0.5 + Math.sin(theta) * 60;
        const g = ctx.createRadialGradient(cx, 80, 40, cx, 360, W * 0.78);
        g.addColorStop(0, meta.topGlow);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = pulse;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H * 0.58);
        ctx.restore();
      }

      // 3. Optional Brightness / Darkness Dimmer (for extra sharp TikTok live chat!)
      const dim = Math.max(0, Math.min(0.55, Number(this.config.dim) || 0));
      if (dim > 0.005) {
        ctx.fillStyle = `rgba(2, 8, 20, ${dim})`;
        ctx.fillRect(0, 0, W, H);
      }

      // 4. Seamless Rising Translucent Bubbles & Bioluminescent Sparks
      if (this.config.showBubbles) {
        for (const b of this.bubbles) {
          const yNorm = ((b.y0 - u * b.cycles) % 1 + 1) % 1;
          const by = (-0.04 + yNorm * 1.08) * H;
          const bx = b.x * W + Math.sin(theta * b.swayCycles + b.phase) * 16;
          this._drawBubble(ctx, bx, by, b.r, b.alpha);
        }

        for (const s of this.sparks) {
          const yNorm = ((s.y0 - u * s.cycles) % 1 + 1) % 1;
          const sy = (-0.03 + yNorm * 1.06) * H;
          const tw = 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(theta * s.twinkleCycles + s.phase), 2);
          this._drawStar(ctx, s.x * W, sy, s.sz, s.alt ? meta.sparkA : meta.sparkB, tw * 0.82);
        }
      }

      // Optional Overlays (only drawn if user explicitly enables them!)
      const gameTopPct = Math.max(10, Math.min(32, Number(this.config.gameTop) || 18));
      const gameHPct = Math.max(34, Math.min(64, Number(this.config.gameHeight) || 50));
      const frameX = 16;
      const frameW = W - frameX * 2;
      const frameY = Math.round(H * (gameTopPct / 100));
      const frameH = Math.round(H * (gameHPct / 100));

      if (this.config.showFrame) {
        ctx.save();
        this._roundRect(ctx, frameX, frameY, frameW, frameH, 24);
        ctx.shadowColor = meta.borderA;
        ctx.shadowBlur = 22;
        const rimGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH);
        rimGrad.addColorStop(0, meta.borderA);
        rimGrad.addColorStop(0.5, 'rgba(255,255,255,0.85)');
        rimGrad.addColorStop(1, meta.borderB);
        ctx.lineWidth = 4;
        ctx.strokeStyle = rimGrad;
        ctx.stroke();
        ctx.restore();
      }

      const botStartY = frameY + frameH + 24;
      const botSafeEnd = H - 125;
      const panelH = Math.min(410, Math.max(200, botSafeEnd - botStartY));

      if (this.config.showChatZone) {
        const cx = 24;
        const cw = this.config.showDock ? 506 : W - 48;
        ctx.save();
        this._roundRect(ctx, cx, botStartY, cw, panelH, 24);
        ctx.fillStyle = 'rgba(2, 10, 22, 0.48)';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.stroke();

        const lbl = (this.config.chatLabel || '').trim().toUpperCase();
        if (lbl) {
          ctx.font = '800 20px "Segoe UI", system-ui, sans-serif';
          const tw = ctx.measureText(lbl).width;
          this._roundRect(ctx, cx + 18, botStartY + 16, tw + 44, 34, 17);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx + 35, botStartY + 33, 5, 0, Math.PI * 2);
          ctx.fillStyle = meta.accent;
          ctx.fill();
          ctx.fillStyle = 'rgba(235, 246, 255, 0.85)';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, cx + 48, botStartY + 34);
        }
        ctx.restore();
      }

      if (this.config.showDock) {
        const dx = this.config.showChatZone ? 550 : 24;
        const dw = this.config.showChatZone ? 506 : W - 48;
        ctx.save();
        this._roundRect(ctx, dx, botStartY, dw, panelH, 24);
        ctx.fillStyle = meta.dockBg;
        ctx.fill();
        const dRim = ctx.createLinearGradient(dx, botStartY, dx + dw, botStartY + panelH);
        dRim.addColorStop(0, meta.borderA);
        dRim.addColorStop(1, meta.borderB);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = dRim;
        ctx.stroke();

        const dTitle = (this.config.dockTitle || '⚡ POIN OTOMATIS').trim().toUpperCase();
        if (dTitle) {
          ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = meta.borderA;
          ctx.shadowBlur = 10;
          ctx.fillText(dTitle, dx + dw / 2, botStartY + 42, dw - 40);
          ctx.shadowBlur = 0;
        }

        const tagH = 52;
        const dTag = (this.config.dockTag || '#GAME_ROBLOX • FISH IT!').trim().toUpperCase();
        if (dTag) {
          const pillX = dx + 22;
          const pillW = dw - 44;
          const pillY = botStartY + panelH - tagH - 18;
          this._roundRect(ctx, pillX, pillY, pillW, tagH, 16);
          ctx.fillStyle = meta.pillBg;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = meta.pillBorder;
          ctx.stroke();
          ctx.font = '800 23px "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = meta.pillText;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(dTag, pillX + pillW / 2, pillY + tagH / 2 + 1, pillW - 24);
        }
        ctx.restore();
      }

      if (allowMock && this.config.previewMock && !this.config.obsMode) {
        this._drawMockGuide(ctx, W, H, frameX, frameY, frameW, frameH);
      }
    }

    _loop(now) {
      if (this.disposed) return;
      this._rafId = requestAnimationFrame(this._tick);

      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      const speed = Math.max(0.25, Number(this.config.speed) || 1.0);
      this.elapsed += dt * speed;

      this._renderScene(this.ctx, this.elapsed, true);
    }

    _drawMockGuide(ctx, W, H, frameX, frameY, frameW, frameH) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      this._roundRect(ctx, 28, 34, 340, 72, 36);
      ctx.fill();
      ctx.font = '700 22px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('👤 BOBO HU (UI TikTok)', 56, 70);

      const banH = Math.min(170, Math.max(106, frameY - 128));
      const banY = frameY - banH - 12;
      ctx.setLineDash([10, 8]);
      this._roundRect(ctx, 24, banY, W - 48, banH, 24);
      ctx.fillStyle = 'rgba(0, 229, 255, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.72)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '800 26px "Segoe UI", sans-serif';
      ctx.fillStyle = '#d4fcff';
      ctx.textAlign = 'center';
      ctx.fillText('▲ POSISI BANNER OMBAK AIR ▲', W / 2, banY + banH / 2);

      this._roundRect(ctx, frameX, frameY, frameW, frameH, 20);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '800 36px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillText('LAYAR GAME ROBLOX', W / 2, frameY + frameH / 2);

      const chats = ['user_mabar: Bang gas Secret!! 🔥', 'galatama_pro: BG lautnya keren!!'];
      let cy = H - 270;
      ctx.textAlign = 'left';
      for (const msg of chats) {
        this._roundRect(ctx, 32, cy, 480, 46, 14);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
        ctx.fill();
        ctx.font = '600 21px "Segoe UI", sans-serif';
        ctx.fillStyle = '#fff';
        ctx.fillText(msg, 48, cy + 24);
        cy += 56;
      }

      this._roundRect(ctx, 28, H - 102, W - 56, 70, 35);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.fill();
      ctx.font = '600 22px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.textAlign = 'center';
      ctx.fillText('Area Tombol Komentar & Gift TikTok', W / 2, H - 66);
      ctx.restore();
    }

    dispose() {
      this.disposed = true;
      if (this._rafId) cancelAnimationFrame(this._rafId);
    }
  }

  global.BoboHuBgAPI = {
    BG_ARTWORKS,
    DEFAULT_CONFIG,
    LOOP_SEC,
    parseQueryConfig,
    loadSavedConfig,
    saveConfig,
    buildShareUrl,
    BoboHuOceanBg,
  };
})(window);
