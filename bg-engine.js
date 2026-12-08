/**
 * BOBO HU — Full 9:16 Deep Ocean Background & TikTok Live Safe-Zone Frame Engine
 * Pure 2D Canvas 60 FPS (1080x1920) — zero external dependencies, ultra-low CPU.
 * Sits on the BOTTOM-MOST layer of TikTok LIVE Studio (behind Roblox & Top Banner).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'bobo_hu_bg_v1';

  const BG_THEMES = {
    ocean: {
      name: 'Ocean Deep Gold',
      topBg: '#031126',
      midBg: '#061d3a',
      botBg: '#020b18',
      auraTop: 'rgba(0, 229, 255, 0.24)',
      auraBot: 'rgba(14, 118, 198, 0.22)',
      rayColor: 'rgba(62, 238, 255, 0.085)',
      waveA: 'rgba(0, 180, 235, 0.16)',
      waveB: 'rgba(0, 229, 255, 0.11)',
      borderA: '#00e5ff',
      borderB: '#ffd24c',
      accent: '#00e5ff',
      gold: '#ffd24c',
      dockBg: 'rgba(5, 22, 46, 0.72)',
      pillBg: 'rgba(0, 229, 255, 0.16)',
      pillBorder: 'rgba(0, 229, 255, 0.55)',
      pillText: '#bffaff',
      sparkA: '#ffd24c',
      sparkB: '#4df5ff',
    },
    tiktok: {
      name: 'TikTok Neon',
      topBg: '#09091c',
      midBg: '#120f2b',
      botBg: '#060712',
      auraTop: 'rgba(37, 244, 238, 0.20)',
      auraBot: 'rgba(254, 44, 85, 0.19)',
      rayColor: 'rgba(37, 244, 238, 0.075)',
      waveA: 'rgba(254, 44, 85, 0.16)',
      waveB: 'rgba(37, 244, 238, 0.12)',
      borderA: '#25f4ee',
      borderB: '#fe2c55',
      accent: '#25f4ee',
      gold: '#ff7fa0',
      dockBg: 'rgba(14, 12, 32, 0.74)',
      pillBg: 'rgba(254, 44, 85, 0.18)',
      pillBorder: 'rgba(254, 44, 85, 0.55)',
      pillText: '#ffd2dc',
      sparkA: '#25f4ee',
      sparkB: '#fe2c55',
    },
    sultan: {
      name: 'Gold Sultan',
      topBg: '#071419',
      midBg: '#0e2226',
      botBg: '#070c10',
      auraTop: 'rgba(255, 210, 76, 0.22)',
      auraBot: 'rgba(62, 242, 235, 0.16)',
      rayColor: 'rgba(255, 210, 76, 0.08)',
      waveA: 'rgba(255, 198, 48, 0.14)',
      waveB: 'rgba(62, 242, 235, 0.11)',
      borderA: '#ffd24c',
      borderB: '#3ef2eb',
      accent: '#ffd24c',
      gold: '#ffe699',
      dockBg: 'rgba(12, 24, 28, 0.74)',
      pillBg: 'rgba(255, 210, 76, 0.16)',
      pillBorder: 'rgba(255, 210, 76, 0.58)',
      pillText: '#fff0bf',
      sparkA: '#ffd24c',
      sparkB: '#fff3c4',
    },
    forgotten: {
      name: 'Forgotten Abyss',
      topBg: '#0b0620',
      midBg: '#190c38',
      botBg: '#060414',
      auraTop: 'rgba(199, 125, 255, 0.24)',
      auraBot: 'rgba(0, 229, 255, 0.18)',
      rayColor: 'rgba(199, 125, 255, 0.085)',
      waveA: 'rgba(155, 81, 255, 0.18)',
      waveB: 'rgba(0, 229, 255, 0.12)',
      borderA: '#c77dff',
      borderB: '#00e5ff',
      accent: '#c77dff',
      gold: '#ffd24c',
      dockBg: 'rgba(18, 10, 40, 0.74)',
      pillBg: 'rgba(199, 125, 255, 0.18)',
      pillBorder: 'rgba(199, 125, 255, 0.58)',
      pillText: '#eedbff',
      sparkA: '#c77dff',
      sparkB: '#00e5ff',
    },
  };

  const DEFAULT_CONFIG = {
    theme: 'ocean',
    showFrame: true,
    gameTop: 18,      // % from top (leaves safe top TikTok header + Pop-Out Banner!)
    gameHeight: 50,   // % of total 1920 height
    showChatZone: true,
    chatLabel: 'LIVE CHAT',
    showDock: true,
    dockTitle: '⚡ POIN OTOMATIS',
    dockTag: '#GAME_ROBLOX • FISH IT!',
    showBubbles: true,
    showRays: true,
    speed: 1.0,
    previewMock: false,
    obsMode: false,
  };

  function parseQueryConfig() {
    const p = new URLSearchParams(window.location.search);
    const out = {};
    if (p.has('theme') && BG_THEMES[p.get('theme')]) out.theme = p.get('theme');
    if (p.has('frame')) out.showFrame = p.get('frame') !== '0' && p.get('frame') !== 'false';
    if (p.has('gameTop')) out.gameTop = Math.max(10, Math.min(32, parseFloat(p.get('gameTop')) || 18));
    if (p.has('gameH')) out.gameHeight = Math.max(34, Math.min(64, parseFloat(p.get('gameH')) || 50));
    if (p.has('chat')) out.showChatZone = p.get('chat') !== '0' && p.get('chat') !== 'false';
    if (p.has('chatLabel')) out.chatLabel = p.get('chatLabel');
    if (p.has('dock')) out.showDock = p.get('dock') !== '0' && p.get('dock') !== 'false';
    if (p.has('dockTitle')) out.dockTitle = p.get('dockTitle');
    if (p.has('dockTag')) out.dockTag = p.get('dockTag');
    if (p.has('bubbles')) out.showBubbles = p.get('bubbles') !== '0' && p.get('bubbles') !== 'false';
    if (p.has('rays')) out.showRays = p.get('rays') !== '0' && p.get('rays') !== 'false';
    if (p.has('speed')) out.speed = Math.max(0.3, Math.min(2.2, parseFloat(p.get('speed')) || 1.0));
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
    q.set('theme', cfg.theme || 'ocean');
    q.set('frame', cfg.showFrame ? '1' : '0');
    q.set('gameTop', String(cfg.gameTop != null ? cfg.gameTop : 18));
    q.set('gameH', String(cfg.gameHeight != null ? cfg.gameHeight : 50));
    q.set('chat', cfg.showChatZone ? '1' : '0');
    if ((cfg.chatLabel || '').trim() !== 'LIVE CHAT') q.set('chatLabel', cfg.chatLabel || '');
    q.set('dock', cfg.showDock ? '1' : '0');
    if (cfg.dockTitle) q.set('dockTitle', cfg.dockTitle);
    if (cfg.dockTag) q.set('dockTag', cfg.dockTag);
    if (!cfg.showBubbles) q.set('bubbles', '0');
    if (!cfg.showRays) q.set('rays', '0');
    if (cfg.speed && Math.abs(cfg.speed - 1.0) > 0.02) q.set('speed', cfg.speed.toFixed(2));
    base.search = q.toString();
    return base.toString();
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

      this.bubbles = [];
      for (let i = 0; i < 42; i++) {
        this.bubbles.push({
          x: Math.random(),
          y: Math.random(),
          r: 4 + Math.random() * 14,
          vy: 0.018 + Math.random() * 0.042,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.16 + Math.random() * 0.36,
        });
      }

      this.sparks = [];
      for (let i = 0; i < 36; i++) {
        this.sparks.push({
          x: Math.random(),
          y: Math.random(),
          sz: 3 + Math.random() * 6,
          vy: 0.008 + Math.random() * 0.02,
          phase: Math.random() * Math.PI * 2,
          alt: i % 2 === 0,
        });
      }

      this.rays = [];
      for (let i = 0; i < 7; i++) {
        this.rays.push({
          x: 0.06 + i * 0.15,
          w: 75 + (i % 3) * 48,
          len: 820 + (i % 4) * 260,
          tilt: 0.16 + (i % 3) * 0.05,
          phase: i * 1.15,
        });
      }

      this.elapsed = 0;
      this.lastFrame = performance.now();
      this.disposed = false;

      this._tick = this._loop.bind(this);
      this._rafId = requestAnimationFrame(this._tick);
    }

    updateConfig(partial) {
      Object.assign(this.config, partial || {});
      if (this.config.obsMode) this.config.previewMock = false;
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
      g.addColorStop(0, 'rgba(255,255,255,0.38)');
      g.addColorStop(0.65, 'rgba(120,240,255,0.12)');
      g.addColorStop(0.95, 'rgba(170,250,255,0.65)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.82)';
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

    _drawCornerBracket(ctx, x, y, dx, dy, len, col) {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(x + dx * len, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * len);
      ctx.stroke();
      ctx.restore();
    }

    _loop(now) {
      if (this.disposed) return;
      this._rafId = requestAnimationFrame(this._tick);

      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      const speed = Math.max(0.25, Number(this.config.speed) || 1.0);
      this.elapsed += dt * speed;
      const t = this.elapsed;

      const ctx = this.ctx;
      const W = this.W;
      const H = this.H;
      const theme = BG_THEMES[this.config.theme] || BG_THEMES.ocean;

      // 1. Deep Abyssal Ocean Background Gradient (dark enough for crisp white TikTok chat!)
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, theme.topBg);
      bgGrad.addColorStop(0.32, theme.midBg);
      bgGrad.addColorStop(0.72, theme.topBg);
      bgGrad.addColorStop(1, theme.botBg);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Breathing ambient radial auras (top banner zone & bottom wave zone)
      const breath = 0.88 + 0.12 * Math.sin(t * 1.1);
      ctx.save();
      const topAura = ctx.createRadialGradient(W * 0.5, H * 0.11, 40, W * 0.5, H * 0.11, W * 0.72);
      topAura.addColorStop(0, theme.auraTop);
      topAura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = breath;
      ctx.fillStyle = topAura;
      ctx.fillRect(0, 0, W, H * 0.45);

      const botAura = ctx.createRadialGradient(W * 0.62, H * 0.88, 30, W * 0.62, H * 0.88, W * 0.78);
      botAura.addColorStop(0, theme.auraBot);
      botAura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = botAura;
      ctx.fillRect(0, H * 0.55, W, H * 0.45);
      ctx.restore();

      // 2. Underwater Volumetric Caustic Light Rays
      if (this.config.showRays) {
        ctx.save();
        for (const r of this.rays) {
          const sway = Math.sin(t * 0.65 + r.phase) * 58;
          const rx = r.x * W + sway;
          const rw = r.w * (0.9 + 0.15 * Math.sin(t * 0.9 + r.phase));
          const endX = rx + Math.sin(r.tilt) * r.len;
          const rayGrad = ctx.createLinearGradient(rx, -40, endX, r.len);
          rayGrad.addColorStop(0, theme.rayColor);
          rayGrad.addColorStop(0.55, theme.rayColor);
          rayGrad.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(rx - rw * 0.4, -40);
          ctx.lineTo(rx + rw * 0.4, -40);
          ctx.lineTo(endX + rw * 1.25, r.len);
          ctx.lineTo(endX - rw * 1.25, r.len);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Subtle Bottom Layered Deep-Sea Ocean Waves (ties into top Banner!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const wy = H - 185 + Math.sin(x * 0.0058 - t * 1.35) * 26 + Math.cos(x * 0.011 + t * 0.8) * 10;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = theme.waveA;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const wy = H - 115 + Math.sin(x * 0.0075 + t * 1.7 + 1.4) * 20;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = theme.waveB;
      ctx.fill();
      ctx.restore();

      // 4. Rising Bubbles & Bioluminescent Sparks
      if (this.config.showBubbles) {
        for (const b of this.bubbles) {
          b.y -= dt * speed * b.vy;
          if (b.y < -0.04) {
            b.y = 1.04;
            b.x = Math.random();
          }
          const bx = b.x * W + Math.sin(t * 1.5 + b.phase) * 18;
          const by = b.y * H;
          this._drawBubble(ctx, bx, by, b.r, b.alpha);
        }

        for (const s of this.sparks) {
          s.y -= dt * speed * s.vy;
          if (s.y < -0.03) {
            s.y = 1.03;
            s.x = Math.random();
          }
          const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.8 + s.phase), 2);
          this._drawStar(ctx, s.x * W, s.y * H, s.sz, s.alt ? theme.sparkA : theme.sparkB, tw * 0.75);
        }
      }

      // Compute shared layout geometry for Game Frame & Bottom Zones
      const gameTopPct = Math.max(10, Math.min(32, Number(this.config.gameTop) || 18));
      const gameHPct = Math.max(34, Math.min(64, Number(this.config.gameHeight) || 50));
      const frameX = 16;
      const frameW = W - frameX * 2;
      const frameY = Math.round(H * (gameTopPct / 100));
      const frameH = Math.round(H * (gameHPct / 100));

      // 5. Glowing Game Capture Frame (hugs Roblox window cleanly from behind)
      if (this.config.showFrame) {
        ctx.save();
        // Outer ambient halo
        this._roundRect(ctx, frameX, frameY, frameW, frameH, 24);
        ctx.shadowColor = theme.borderA;
        ctx.shadowBlur = 28;
        ctx.fillStyle = 'rgba(2, 9, 20, 0.76)';
        ctx.fill();
        ctx.shadowBlur = 0;

        // Animated gradient border rim
        const rimGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH);
        const shift = 0.5 + 0.3 * Math.sin(t * 1.2);
        rimGrad.addColorStop(0, theme.borderA);
        rimGrad.addColorStop(shift, '#ffffff');
        rimGrad.addColorStop(1, theme.borderB);
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = rimGrad;
        ctx.stroke();

        // Sleek corner accent brackets
        const cOff = 6;
        const cLen = 42;
        this._drawCornerBracket(ctx, frameX - cOff, frameY - cOff, 1, 1, cLen, theme.borderA);
        this._drawCornerBracket(ctx, frameX + frameW + cOff, frameY - cOff, -1, 1, cLen, theme.borderB);
        this._drawCornerBracket(ctx, frameX - cOff, frameY + frameH + cOff, 1, -1, cLen, theme.borderB);
        this._drawCornerBracket(ctx, frameX + frameW + cOff, frameY + frameH + cOff, -1, -1, cLen, theme.borderA);
        ctx.restore();
      }

      // 6. Bottom Area: Left Chat Safe Zone + Right Tidy Info/Goal Dock
      const botStartY = frameY + frameH + 26;
      const botSafeEnd = H - 125; // keeps bottom ~6.5% clear for TikTok comment/gift bar!
      const botAvailH = Math.max(210, botSafeEnd - botStartY);
      const panelH = Math.min(430, botAvailH);

      // 6A. Bottom-Left Chat Safe Zone (dark translucent frosted backdrop so white chat pops!)
      if (this.config.showChatZone) {
        const cx = 24;
        const cw = this.config.showDock ? 506 : W - 48;
        ctx.save();
        this._roundRect(ctx, cx, botStartY, cw, panelH, 26);
        const chatGrad = ctx.createLinearGradient(cx, botStartY, cx, botStartY + panelH);
        chatGrad.addColorStop(0, 'rgba(2, 10, 24, 0.58)');
        chatGrad.addColorStop(1, 'rgba(2, 8, 18, 0.74)');
        ctx.fillStyle = chatGrad;
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
        ctx.stroke();

        // Optional clean tiny header pill inside Chat Zone
        const lbl = (this.config.chatLabel || '').trim().toUpperCase();
        if (lbl) {
          ctx.font = '800 20px "Segoe UI", system-ui, sans-serif';
          const tw = ctx.measureText(lbl).width;
          const pw = tw + 46;
          const ph = 36;
          this._roundRect(ctx, cx + 18, botStartY + 16, pw, ph, 18);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.fill();

          // tiny pulsing aqua dot
          const pulse = 0.55 + 0.45 * Math.sin(t * 3.5);
          ctx.beginPath();
          ctx.arc(cx + 36, botStartY + 34, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = theme.accent;
          ctx.globalAlpha = pulse;
          ctx.fill();
          ctx.globalAlpha = 1;

          ctx.fillStyle = 'rgba(225, 242, 255, 0.78)';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, cx + 50, botStartY + 35);
        }
        ctx.restore();
      }

      // 6B. Bottom-Right Tidy Info & Goal Dock (replaces plain POIN OTOMATIS + #GAME_ROBLOX boxes!)
      if (this.config.showDock) {
        const dx = this.config.showChatZone ? 550 : 24;
        const dw = this.config.showChatZone ? 506 : W - 48;
        ctx.save();
        this._roundRect(ctx, dx, botStartY, dw, panelH, 26);
        ctx.fillStyle = theme.dockBg;
        ctx.shadowColor = 'rgba(0, 10, 28, 0.55)';
        ctx.shadowBlur = 22;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Gradient accent border
        const dRim = ctx.createLinearGradient(dx, botStartY, dx + dw, botStartY + panelH);
        dRim.addColorStop(0, theme.borderA);
        dRim.addColorStop(0.5, 'rgba(255,255,255,0.45)');
        dRim.addColorStop(1, theme.borderB);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = dRim;
        ctx.stroke();

        // Top gloss highlight inside dock
        ctx.save();
        this._roundRect(ctx, dx + 3, botStartY + 3, dw - 6, panelH - 6, 23);
        ctx.clip();
        const gloss = ctx.createLinearGradient(0, botStartY, 0, botStartY + 80);
        gloss.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
        gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gloss;
        ctx.fillRect(dx, botStartY, dw, 80);
        ctx.restore();

        // Header badge (e.g. ⚡ POIN OTOMATIS)
        const dTitle = (this.config.dockTitle || '⚡ POIN OTOMATIS').trim().toUpperCase();
        const headerY = botStartY + 42;
        if (dTitle) {
          ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const titleGrad = ctx.createLinearGradient(dx, headerY - 16, dx, headerY + 16);
          titleGrad.addColorStop(0, '#ffffff');
          titleGrad.addColorStop(1, theme.gold);
          ctx.fillStyle = titleGrad;
          ctx.shadowColor = theme.borderA;
          ctx.shadowBlur = 12;
          ctx.fillText(dTitle, dx + dw / 2, headerY, dw - 44);
          ctx.shadowBlur = 0;
        }

        // Thin glowing divider line
        const divY = botStartY + 76;
        const divG = ctx.createLinearGradient(dx + 28, divY, dx + dw - 28, divY);
        divG.addColorStop(0, 'rgba(255,255,255,0)');
        divG.addColorStop(0.5, theme.borderA);
        divG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = divG;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dx + 28, divY);
        ctx.lineTo(dx + dw - 28, divY);
        ctx.stroke();

        // Recessed clean widget/goal slot in middle of dock (user drops their Goal Bar right here!)
        const tagH = 54;
        const slotY = divY + 20;
        const slotH = Math.max(76, panelH - (slotY - botStartY) - tagH - 36);
        this._roundRect(ctx, dx + 22, slotY, dw - 44, slotH, 18);
        ctx.fillStyle = 'rgba(2, 10, 22, 0.56)';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.stroke();

        // Bottom sleek neon hashtag pill (replaces plain gray #GAME_ROBLOX)
        const dTag = (this.config.dockTag || '#GAME_ROBLOX • FISH IT!').trim().toUpperCase();
        if (dTag) {
          const pillW = dw - 44;
          const pillX = dx + 22;
          const pillY = botStartY + panelH - tagH - 18;
          this._roundRect(ctx, pillX, pillY, pillW, tagH, 16);
          ctx.fillStyle = theme.pillBg;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = theme.pillBorder;
          ctx.stroke();

          ctx.font = '800 24px "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = theme.pillText;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(dTag, pillX + pillW / 2, pillY + tagH / 2 + 1, pillW - 28);
        }
        ctx.restore();
      }

      // 7. STUDIO-ONLY MOCK TIKTOK LIVE UI OVERLAY (never shown on bg-ocean.html!)
      if (this.config.previewMock && !this.config.obsMode) {
        this._drawMockTikTokOverlay(ctx, W, H, frameX, frameY, frameW, frameH, botStartY, panelH);
      }
    }

    _drawMockTikTokOverlay(ctx, W, H, frameX, frameY, frameW, frameH, botStartY, panelH) {
      ctx.save();
      // Mock TikTok Top Native UI Safe Zone (0..135px)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      this._roundRect(ctx, 28, 34, 340, 74, 37);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(65, 71, 26, 0, Math.PI * 2);
      ctx.fillStyle = '#00e5ff';
      ctx.fill();
      ctx.font = '700 22px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('BOBO HU (UI TikTok)', 106, 60);
      ctx.font = '600 18px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillText('Safe Zone Atas', 106, 86);

      // Mock Pop-Out Banner placeholder right above game frame
      const banH = Math.min(180, Math.max(110, frameY - 132));
      const banY = frameY - banH - 12;
      ctx.setLineDash([12, 8]);
      this._roundRect(ctx, 24, banY, W - 48, banH, 28);
      ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '800 28px "Segoe UI", sans-serif';
      ctx.fillStyle = '#bffaff';
      ctx.textAlign = 'center';
      ctx.fillText('▲ POSISI BANNER OMBAK AIR BOBO HU ▲', W / 2, banY + banH / 2);

      // Mock Roblox Gameplay label inside frame
      ctx.font = '800 38px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.fillText('LAYAR GAME ROBLOX (FISH IT!)', W / 2, frameY + frameH / 2 - 18);
      ctx.font = '600 24px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillText('Taruh Game Capture di atas layer Background ini', W / 2, frameY + frameH / 2 + 28);

      // Mock TikTok Live Chat bubbles in bottom-left
      if (this.config.showChatZone) {
        const chats = [
          'user_mabar: Bang gas Secret Shark!! 🔥',
          'galatama_pro: Keren banget overlaynya!',
          'fish_hunter: Tap tap layar guys 🎣✨',
        ];
        ctx.textAlign = 'left';
        let cy = botStartY + panelH - 175;
        for (const msg of chats) {
          this._roundRect(ctx, 42, cy, 466, 44, 14);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          ctx.fill();
          ctx.font = '600 20px "Segoe UI", sans-serif';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.fillText(msg, 58, cy + 23, 434);
          cy += 54;
        }
      }

      // Mock Goal Bar inside bottom-right Dock slot
      if (this.config.showDock) {
        const dx = this.config.showChatZone ? 550 : 24;
        const dw = this.config.showChatZone ? 506 : W - 48;
        const slotMidY = botStartY + 96 + Math.max(76, panelH - 186) / 2;
        this._roundRect(ctx, dx + 44, slotMidY - 26, dw - 88, 52, 14);
        ctx.fillStyle = 'rgba(20, 140, 235, 0.72)';
        ctx.fill();
        ctx.font = '700 20px "Segoe UI", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('Taruh Bar Target / Goal di sini', dx + dw / 2, slotMidY + 1);
      }

      // Mock TikTok bottom comment/gift bar (1805..1905)
      this._roundRect(ctx, 28, H - 102, W - 56, 72, 36);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.fill();
      ctx.font = '600 22px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.textAlign = 'center';
      ctx.fillText('Safe Zone Bawah (Tombol Komentar & Gift TikTok)', W / 2, H - 65);
      ctx.restore();
    }

    dispose() {
      this.disposed = true;
      if (this._rafId) cancelAnimationFrame(this._rafId);
    }
  }

  global.BoboHuBgAPI = {
    BG_THEMES,
    DEFAULT_CONFIG,
    parseQueryConfig,
    loadSavedConfig,
    saveConfig,
    buildShareUrl,
    BoboHuOceanBg,
  };
})(window);
