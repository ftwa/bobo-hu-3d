/**
 * BOBO HU × @shiye977 — Pop-Out Ocean Wave Banner Engine (TikTok LIVE Studio & OBS)
 * 100% True-Color sRGB, 100% Transparent Alpha, Ultra-Lightweight 60 FPS Canvas + CSS 3D.
 * Works flexibly on both Portrait 9:16 & Landscape 16:9, Top or Bottom placement.
 */
(function (global) {
  'use strict';

  const FISHIT_PACKS = {
    'secret-sharks': {
      id: 'secret-sharks',
      name: 'Secret Sharks Sultan',
      tier: 'SECRET',
      emoji: '🦈',
      glow: '#00f2ea',
      fishes: ['Frostborn Shark', 'Ghost Shark', 'Gladiator Shark', 'Monster Shark'],
    },
    'secret-boss': {
      id: 'secret-boss',
      name: 'Secret Legends & Boss',
      tier: 'SECRET',
      emoji: '👑',
      glow: '#ffd24c',
      fishes: ['Orca', 'ElRetro Gran Maja', '1x1x1x1 Shark', 'Bonemaw Tyrant'],
    },
    'forgotten-dewa': {
      id: 'forgotten-dewa',
      name: 'Forgotten Hydra & Rex',
      tier: 'FORGOTTEN',
      emoji: '🌌',
      glow: '#c04dff',
      fishes: ['OVERLORD HYDRA', 'Thunderzilla', 'Ragnarex', 'Frostbite Leviathan'],
    },
    'forgotten-celestial': {
      id: 'forgotten-celestial',
      name: 'Forgotten Celestial',
      tier: 'FORGOTTEN',
      emoji: '⚡',
      glow: '#ff4d94',
      fishes: ['Megalofriend', 'Dark Megalofriend', 'Seraphyrion', 'Cerulean Dragon'],
    },
  };

  const BANNER_THEMES = {
    ocean: {
      name: 'Ocean Gold Sultan',
      emoji: '🌊',
      barStart: 'rgba(6, 46, 78, 0.92)',
      barMid: 'rgba(11, 82, 118, 0.94)',
      barEnd: 'rgba(7, 42, 74, 0.92)',
      borderA: '#00f2ea',
      borderB: '#ffd24c',
      waveA: 'rgba(0, 229, 255, 0.28)',
      waveB: 'rgba(255, 210, 76, 0.20)',
      tagBg: 'rgba(0, 229, 255, 0.18)',
      tagBorder: 'rgba(0, 242, 234, 0.55)',
      tagColor: '#9cfaff',
      glowA: 'rgba(0, 229, 255, 0.42)',
      glowB: 'rgba(255, 208, 72, 0.35)',
    },
    tiktok: {
      name: 'TikTok Neon Wave',
      emoji: '🎵',
      barStart: 'rgba(14, 18, 42, 0.93)',
      barMid: 'rgba(32, 20, 62, 0.94)',
      barEnd: 'rgba(14, 24, 48, 0.93)',
      borderA: '#00f2ea',
      borderB: '#ff2e7a',
      waveA: 'rgba(0, 242, 234, 0.28)',
      waveB: 'rgba(255, 46, 122, 0.24)',
      tagBg: 'rgba(255, 46, 122, 0.20)',
      tagBorder: 'rgba(255, 86, 145, 0.6)',
      tagColor: '#ffd1e3',
      glowA: 'rgba(0, 242, 234, 0.45)',
      glowB: 'rgba(255, 46, 122, 0.40)',
    },
    sultan: {
      name: 'Royal Sultan Gold',
      emoji: '👑',
      barStart: 'rgba(36, 22, 8, 0.93)',
      barMid: 'rgba(64, 42, 12, 0.94)',
      barEnd: 'rgba(32, 18, 8, 0.93)',
      borderA: '#ffe58f',
      borderB: '#ff991a',
      waveA: 'rgba(255, 214, 82, 0.28)',
      waveB: 'rgba(255, 148, 36, 0.22)',
      tagBg: 'rgba(255, 210, 76, 0.20)',
      tagBorder: 'rgba(255, 220, 110, 0.65)',
      tagColor: '#fff2bd',
      glowA: 'rgba(255, 210, 76, 0.45)',
      glowB: 'rgba(255, 138, 28, 0.38)',
    },
    forgotten: {
      name: 'Forgotten Abyss',
      emoji: '🌌',
      barStart: 'rgba(22, 10, 48, 0.93)',
      barMid: 'rgba(46, 18, 82, 0.94)',
      barEnd: 'rgba(14, 22, 56, 0.93)',
      borderA: '#c066ff',
      borderB: '#38e8ff',
      waveA: 'rgba(192, 102, 255, 0.30)',
      waveB: 'rgba(56, 232, 255, 0.24)',
      tagBg: 'rgba(192, 102, 255, 0.22)',
      tagBorder: 'rgba(208, 130, 255, 0.65)',
      tagColor: '#eed4ff',
      glowA: 'rgba(192, 102, 255, 0.45)',
      glowB: 'rgba(56, 232, 255, 0.38)',
    },
  };

  const DEFAULT_CONFIG = {
    fishPack: 'secret-sharks',
    theme: 'ocean',
    textMode: 'marquee',      // 'marquee' | 'slides'
    format: 'wide',           // 'wide' (16:9 / fleksibel) | 'compact' (9:16 Portrait)
    align: 'center',          // 'bottom' | 'center' | 'top'
    title: 'BOBO HU',
    tag: '@shiye977 • FISH IT!',
    subtitle: 'LIVE FISH IT! • TAP TAP LAYAR • FOLLOW & SHARE ♥ • TARGET SECRET & FORGOTTEN 🎣',
    slides: [
      'LIVE FISH IT! • TAP TAP LAYAR ♥',
      'GALATAMA SECRET & FORGOTTEN HUNT 🎣',
      'FOLLOW @BOBO HU BIAR GAK KETINGGALAN!',
      'TERIMA KASIH BUAT YANG SUDAH GIFT! 🔥',
    ],
    showAvatar: true,
    showFish: true,
    showBubbles: true,
    showLiveBadge: true,
    speed: 1.0,
    scale: 1.0,
    obsMode: false,
  };

  const STORAGE_KEY = 'bobo_hu_banner_cfg_v1';

  class BoboHuBanner {
    constructor(container, userConfig) {
      this.container = container;
      this.config = Object.assign({}, DEFAULT_CONFIG, userConfig || {});
      this.disposed = false;
      this.startTime = performance.now();
      this.lastFrame = this.startTime;
      this.elapsed = 0;
      this.burstEnergy = 0;
      this.recording = false;
      this.mediaRecorder = null;
      this.recordedChunks = [];
      this.recBgMode = 'transparent';

      // High-res internal canvas (crisp Retina 1440 x 380 for wide, 1080 x 380 for compact)
      this.canvas = document.createElement('canvas');
      this.canvas.style.display = 'block';
      this.canvas.style.width = '100%';
      this.canvas.style.height = 'auto';
      this.canvas.style.maxHeight = '100%';
      this.canvas.style.objectFit = 'contain';
      this.ctx = this.canvas.getContext('2d');
      this.container.appendChild(this.canvas);

      this.avatarImg = null;
      this.fishImgs = {};
      this.bubbles = [];
      this.sparks = [];
      this.burstParticles = [];

      this._loadAssets();
      this._initParticles();
      this._updateCanvasDimensions();

      this._tick = this._loop.bind(this);
      this._rafId = requestAnimationFrame(this._tick);
    }

    _loadAssets() {
      const cgiData = global.BOBO_CGI_DATA || {};
      const avSrc = cgiData['bobo-hu-roblox'] || './assets/bobo-hu-roblox.png';
      const av = new Image();
      av.onload = () => { this.avatarImg = av; };
      av.src = avSrc;

      const fishData = global.BOBO_FISHIT_DATA || {};
      for (const name of Object.keys(fishData)) {
        const img = new Image();
        img.onload = () => { this.fishImgs[name] = img; };
        img.src = fishData[name];
      }
    }

    _initParticles() {
      this.bubbles = [];
      for (let i = 0; i < 28; i++) {
        this.bubbles.push({
          x: Math.random(),
          y: Math.random(),
          r: 4 + Math.random() * 10,
          vy: 0.14 + Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.35 + Math.random() * 0.45,
        });
      }
      this.sparks = [];
      for (let i = 0; i < 22; i++) {
        this.sparks.push({
          x: 0.05 + Math.random() * 0.9,
          y: 0.12 + Math.random() * 0.78,
          sz: 6 + Math.random() * 11,
          phase: Math.random() * Math.PI * 2,
          spd: 2.2 + Math.random() * 2.6,
          gold: i % 2 === 0,
        });
      }
    }

    _updateCanvasDimensions() {
      if (this.config.format === 'compact') {
        this.W = 1080;
        this.H = 380;
      } else {
        this.W = 1480;
        this.H = 380;
      }
      this.canvas.width = this.W;
      this.canvas.height = this.H;
      this._applyAlignment();
    }

    _applyAlignment() {
      const align = this.config.align || 'bottom';
      const parent = this.container;
      parent.style.display = 'flex';
      parent.style.justifyContent = 'center';
      parent.style.padding = this.config.obsMode ? '8px 14px' : '16px 20px';
      if (align === 'top') parent.style.alignItems = 'flex-start';
      else if (align === 'center') parent.style.alignItems = 'center';
      else parent.style.alignItems = 'flex-end';

      const sc = Math.max(0.55, Math.min(1.25, Number(this.config.scale) || 1.0));
      this.canvas.style.transform = `scale(${sc})`;
      this.canvas.style.transformOrigin =
        align === 'top' ? 'top center' : align === 'bottom' ? 'bottom center' : 'center center';
    }

    applyConfig(partial) {
      const prevFormat = this.config.format;
      Object.assign(this.config, partial || {});
      if (partial && partial.format && partial.format !== prevFormat) {
        this._updateCanvasDimensions();
      } else {
        this._applyAlignment();
      }
    }

    triggerBurst() {
      this.burstEnergy = 1.0;
      const pk = FISHIT_PACKS[this.config.fishPack] || FISHIT_PACKS['secret-sharks'];
      this.burstParticles = [];
      for (let i = 0; i < 32; i++) {
        const fromLeft = i < 16;
        const ox = fromLeft ? this.W * 0.15 : this.W * 0.85;
        const oy = this.H * 0.52;
        const ang = Math.random() * Math.PI * 2;
        const spd = 160 + Math.random() * 320;
        this.burstParticles.push({
          x: ox,
          y: oy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 120,
          life: 0.75 + Math.random() * 0.55,
          maxLife: 1.0,
          sz: 8 + Math.random() * 14,
          col: i % 3 === 0 ? '#ffd24c' : i % 3 === 1 ? pk.glow : '#ffffff',
        });
      }
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    _drawStar(ctx, cx, cy, sz, col, alpha) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(cx, cy - sz);
      ctx.quadraticCurveTo(cx + sz * 0.16, cy - sz * 0.16, cx + sz, cy);
      ctx.quadraticCurveTo(cx + sz * 0.16, cy + sz * 0.16, cx, cy + sz);
      ctx.quadraticCurveTo(cx - sz * 0.16, cy + sz * 0.16, cx - sz, cy);
      ctx.quadraticCurveTo(cx - sz * 0.16, cy - sz * 0.16, cx, cy - sz);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawBubble(ctx, cx, cy, r, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, 'rgba(255,255,255,0.45)');
      g.addColorStop(0.65, 'rgba(130,245,255,0.15)');
      g.addColorStop(0.95, 'rgba(180,252,255,0.72)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(cx - r * 0.32, cy - r * 0.32, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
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

      if (this.burstEnergy > 0.001) {
        this.burstEnergy = Math.max(0, this.burstEnergy - dt * 1.45);
      }

      this._renderFrame(t, dt);
    }

    _renderFrame(t, dt) {
      const speed = Math.max(0.25, Number(this.config.speed) || 1.0);
      const ctx = this.ctx;
      const W = this.W;
      const H = this.H;
      const theme = BANNER_THEMES[this.config.theme] || BANNER_THEMES.ocean;
      const pack = FISHIT_PACKS[this.config.fishPack] || FISHIT_PACKS['secret-sharks'];
      const isCompact = this.config.format === 'compact';

      // 0. Clear or paint recording background
      ctx.clearRect(0, 0, W, H);
      if (this.recording && this.recBgMode === 'green') {
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(0, 0, W, H);
      } else if (this.recording && this.recBgMode === 'dark-solid') {
        ctx.fillStyle = '#071224';
        ctx.fillRect(0, 0, W, H);
      }

      // Banner body geometry (leaves generous top pop-out headspace for @shiye977 & jumping Fish It! fishes!)
      const barX = isCompact ? 34 : 44;
      const barW = W - barX * 2;
      const barH = 198;
      const barY = H - barH - 22;
      const barR = 54;

      // 1. Soft Backlight Aura Glow behind Avatar & Fish zones
      ctx.save();
      const glowLeft = ctx.createRadialGradient(barX + 140, barY + 60, 10, barX + 140, barY + 60, 210);
      glowLeft.addColorStop(0, theme.glowA);
      glowLeft.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowLeft;
      ctx.fillRect(0, 0, W * 0.42, H);

      const glowRight = ctx.createRadialGradient(barX + barW - 140, barY + 65, 10, barX + barW - 140, barY + 65, 220);
      glowRight.addColorStop(0, theme.glowB);
      glowRight.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowRight;
      ctx.fillRect(W * 0.58, 0, W * 0.42, H);
      ctx.restore();

      // 2. Main Curved Liquid Ocean Glass Banner Body
      ctx.save();
      this._roundRect(ctx, barX, barY, barW, barH, barR);
      ctx.shadowColor = 'rgba(0, 10, 26, 0.72)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
      const barGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY + barH);
      barGrad.addColorStop(0, theme.barStart);
      barGrad.addColorStop(0.5, theme.barMid);
      barGrad.addColorStop(1, theme.barEnd);
      ctx.fillStyle = barGrad;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Clip interior for animated flowing ocean waves + diagonal gloss sweep!
      ctx.save();
      ctx.clip();

      // Animated Ocean Wave Layer 1 (back)
      ctx.beginPath();
      ctx.moveTo(barX, barY + barH);
      for (let x = 0; x <= barW; x += 24) {
        const wx = barX + x;
        const wy = barY + barH * 0.56 + Math.sin(x * 0.0085 - t * 2.2) * 18 + Math.cos(x * 0.015 + t * 1.4) * 8;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(barX + barW, barY + barH);
      ctx.closePath();
      ctx.fillStyle = theme.waveA;
      ctx.fill();

      // Animated Ocean Wave Layer 2 (front golden-aqua shimmer)
      ctx.beginPath();
      ctx.moveTo(barX, barY + barH);
      for (let x = 0; x <= barW; x += 24) {
        const wx = barX + x;
        const wy = barY + barH * 0.70 + Math.sin(x * 0.011 + t * 2.8 + 1.5) * 14;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(barX + barW, barY + barH);
      ctx.closePath();
      ctx.fillStyle = theme.waveB;
      ctx.fill();

      // Top liquid glass specular highlight strip
      this._roundRect(ctx, barX + 24, barY + 10, barW - 48, 48, 26);
      const topGloss = ctx.createLinearGradient(0, barY + 10, 0, barY + 58);
      topGloss.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      topGloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = topGloss;
      ctx.fill();

      // Periodic diagonal golden-white glossy light sweep across banner
      const sweepPos = ((t * 360) % (barW + 680)) - 340 + barX;
      const sweepGrad = ctx.createLinearGradient(sweepPos - 130, barY, sweepPos + 130, barY + barH);
      sweepGrad.addColorStop(0, 'rgba(255,255,255,0)');
      sweepGrad.addColorStop(0.5, 'rgba(255, 248, 215, 0.22)');
      sweepGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(barX, barY, barW, barH);

      // Subtle rising interior micro-bubbles
      if (this.config.showBubbles) {
        for (const b of this.bubbles) {
          b.y -= dt * speed * b.vy;
          if (b.y < -0.1) {
            b.y = 1.1;
            b.x = Math.random();
          }
          const bx = barX + b.x * barW + Math.sin(t * 2.2 + b.phase) * 10;
          const by = barY + b.y * barH;
          this._drawBubble(ctx, bx, by, b.r * 0.72, b.alpha * 0.55);
        }
      }
      ctx.restore(); // end interior clip

      // Luxury Gradient Gold-Aqua Outer Bevel Border
      this._roundRect(ctx, barX, barY, barW, barH, barR);
      const rimGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY + barH);
      rimGrad.addColorStop(0, theme.borderA);
      rimGrad.addColorStop(0.35, '#ffffff');
      rimGrad.addColorStop(0.68, theme.borderB);
      rimGrad.addColorStop(1, theme.borderA);
      ctx.lineWidth = 6.5;
      ctx.strokeStyle = rimGrad;
      ctx.stroke();

      // Inner delicate hairline rim
      this._roundRect(ctx, barX + 7, barY + 7, barW - 14, barH - 14, barR - 6);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.stroke();
      ctx.restore();

      // 3. LEFT POP-OUT: PIXAR @shiye977 AVATAR EMERGING FROM THE CRYSTAL OCEAN WAVE!
      const avatarReserve = this.config.showAvatar ? (isCompact ? 245 : 300) : 34;
      if (this.config.showAvatar && this.avatarImg) {
        const avSize = isCompact ? 310 : 340;
        const avCx = barX + (isCompact ? 132 : 158);
        const burstPop = Math.sin(this.burstEnergy * Math.PI) * 18;
        const avBob = Math.sin(t * 2.3) * 7 - burstPop;
        const avTilt = Math.sin(t * 1.65) * 0.042;

        ctx.save();
        // Clip cleanly at the bottom curve of the banner so his Batik pants sit naturally INSIDE the ocean wave
        // while his LA cap, bandana, smiling face, & golden fishing rod POP OUT proudly above the top of the banner!
        ctx.beginPath();
        ctx.rect(0, 0, W, barY + barH - 8);
        ctx.clip();

        ctx.translate(avCx, barY + 52 + avBob);
        ctx.rotate(avTilt);

        // Draw ONLY the upper avatar + golden fishing rod + crystal splash (crop off bottom BOBO HU text at y > 578 of 896px source!)
        const srcW = this.avatarImg.width;
        const srcH = Math.floor(this.avatarImg.height * 0.655); // cleanly cuts right above BOBO HU so no duplicate title!
        const drawW = avSize;
        const drawH = drawW * (srcH / srcW);

        ctx.shadowColor = 'rgba(0, 18, 38, 0.62)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(this.avatarImg, 0, 0, srcW, srcH, -drawW * 0.52, -drawH * 0.66, drawW, drawH);
        ctx.restore();

        // Decorative glowing crystal water crest lip right in front of the avatar base so he looks seamlessly seated in water!
        ctx.save();
        const crestGrad = ctx.createLinearGradient(avCx - 105, barY + barH - 42, avCx + 105, barY + barH - 42);
        crestGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
        crestGrad.addColorStop(0.5, 'rgba(130, 250, 255, 0.55)');
        crestGrad.addColorStop(1, 'rgba(255, 210, 76, 0)');
        ctx.strokeStyle = crestGrad;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(avCx - 98, barY + barH - 22 + Math.sin(t * 3) * 3);
        ctx.quadraticCurveTo(avCx, barY + barH - 40 + Math.cos(t * 2.5) * 4, avCx + 98, barY + barH - 22 - Math.sin(t * 3) * 3);
        ctx.stroke();
        ctx.restore();
      }

      // 4. RIGHT POP-OUT: REAL SECRET & FORGOTTEN FISH IT! FISHES SWIMMING & LEAPING!
      const fishReserve = this.config.showFish ? (isCompact ? 235 : 315) : 34;
      if (this.config.showFish) {
        const rightZoneX = barX + barW - (isCompact ? 122 : 164);
        const fSlots = isCompact
          ? [
              { idx: 0, ox: -40, oy: -48, sz: 122, ph: 0.3, flip: -1, jump: 14 },
              { idx: 1, ox: 46, oy: 12, sz: 112, ph: 2.4, flip: 1, jump: 12 },
            ]
          : [
              { idx: 0, ox: -72, oy: -52, sz: 132, ph: 0.2, flip: -1, jump: 15 },
              { idx: 1, ox: 56, oy: -28, sz: 124, ph: 2.1, flip: 1, jump: 16 },
              { idx: 2, ox: -8, oy: 42, sz: 112, ph: 4.0, flip: -1, jump: 11 },
            ];

        for (const sl of fSlots) {
          const fname = pack.fishes[sl.idx % pack.fishes.length];
          const fImg = this.fishImgs[fname];
          if (!fImg) continue;

          const phase = t * 2.6 + sl.ph;
          const leapY = Math.sin(phase) * sl.jump - Math.sin(this.burstEnergy * Math.PI) * 26;
          const driftX = Math.cos(phase * 0.85) * 9;
          const fx = rightZoneX + sl.ox + driftX;
          const fy = barY + barH * 0.44 + sl.oy + leapY;
          const pitch = Math.cos(phase) * 0.16 * (-sl.flip);
          // Subtle squash/stretch swimming wiggle
          const swimSquash = 1.0 + Math.sin(t * 7.5 + sl.ph) * 0.045;

          // Soft rarity glow halo behind each Fish It! fish
          ctx.save();
          const fg = ctx.createRadialGradient(fx, fy, 8, fx, fy, sl.sz * 0.68);
          fg.addColorStop(0, pack.glow + '66');
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, sl.sz * 0.68, 0, Math.PI * 2);
          ctx.fill();

          ctx.translate(fx, fy);
          ctx.rotate(pitch);
          ctx.scale(sl.flip * swimSquash, 2.0 - swimSquash);
          ctx.shadowColor = 'rgba(0, 12, 28, 0.55)';
          ctx.shadowBlur = 14;
          ctx.drawImage(fImg, -sl.sz / 2, -sl.sz / 2, sl.sz, sl.sz);
          ctx.restore();
        }
      }

      // 5. CENTER HERO: PULSING LIVE PILL + 3D GOLD/AQUA "BOBO HU" + TAG + KINETIC TICKER!
      const contentX = barX + avatarReserve;
      const contentW = Math.max(260, barW - avatarReserve - fishReserve);
      const topRowY = barY + 66;
      const botRowY = barY + 144;

      // Top Row: LIVE Badge + Giant Glossy 3D BOBO HU + Golden Tag
      let curX = contentX;
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);

      if (this.config.showLiveBadge) {
        const bw = 112;
        const bh = 44;
        ctx.save();
        this._roundRect(ctx, curX, topRowY - bh / 2, bw, bh, bh / 2);
        const lg = ctx.createLinearGradient(curX, topRowY - bh / 2, curX + bw, topRowY + bh / 2);
        lg.addColorStop(0, '#ff2a5f');
        lg.addColorStop(1, '#ff6b3d');
        ctx.fillStyle = lg;
        ctx.shadowColor = 'rgba(255, 42, 95, 0.72)';
        ctx.shadowBlur = 12 + pulse * 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(curX + 24, topRowY, 6.5 + pulse * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        ctx.font = '900 24px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('LIVE', curX + 40, topRowY + 1);
        ctx.restore();
        curX += bw + 18;
      }

      // Giant Glossy 3D Gold-and-Aqua "BOBO HU" Title!
      const titleText = (this.config.title || 'BOBO HU').toUpperCase();
      const titleFontSize = isCompact ? 56 : 68;
      ctx.save();
      ctx.font = `900 ${titleFontSize}px "Segoe UI", "Montserrat", "Arial Black", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      // Extruded golden 3D shadow
      for (let d = 7; d >= 1; d--) {
        ctx.lineWidth = 11;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = d > 4 ? '#854e04' : '#e09e19';
        ctx.strokeText(titleText, curX, topRowY + d);
      }
      // Crisp aqua inner glow rim
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#3ef2eb';
      ctx.strokeText(titleText, curX, topRowY);

      // Pearl-white -> aqua gradient front
      const tg = ctx.createLinearGradient(0, topRowY - 34, 0, topRowY + 34);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.62, '#e8feff');
      tg.addColorStop(1, '#7cf2f0');
      ctx.fillStyle = tg;
      ctx.fillText(titleText, curX, topRowY);
      const titleW = ctx.measureText(titleText).width;
      ctx.restore();

      // Golden/Aqua Channel Tag pill next to BOBO HU (crisp & readable on mobile screens!)
      const tagStr = (this.config.tag || '@shiye977 • FISH IT!').trim().toUpperCase();
      const tagX = curX + titleW + 16;
      const remainW = contentX + contentW - tagX;
      if (tagStr && remainW > 110) {
        ctx.save();
        ctx.font = `900 ${isCompact ? 26 : 28}px "Segoe UI", system-ui, sans-serif`;
        const padX = 18;
        const maxTextW = Math.max(60, remainW - padX * 2);
        const tw = Math.min(maxTextW, ctx.measureText(tagStr).width);
        const pw = tw + padX * 2;
        const ph = isCompact ? 44 : 46;
        this._roundRect(ctx, tagX, topRowY - ph / 2, pw, ph, ph / 2);
        ctx.fillStyle = theme.tagBg;
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = theme.tagBorder;
        ctx.stroke();

        ctx.fillStyle = theme.tagColor;
        ctx.shadowColor = 'rgba(0, 12, 28, 0.55)';
        ctx.shadowBlur = 6;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagStr, tagX + padX, topRowY + 1, maxTextW);
        ctx.restore();
      }

      // Bottom Row: Kinetic Ticker Bar (Smooth Marquee OR Auto-Slide Fade!)
      const tickH = 52;
      const tickY = botRowY - tickH / 2;
      ctx.save();
      this._roundRect(ctx, contentX, tickY, contentW, tickH, 26);
      ctx.fillStyle = 'rgba(3, 16, 32, 0.56)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.stroke();

      ctx.save();
      this._roundRect(ctx, contentX + 12, tickY + 2, contentW - 24, tickH - 4, 22);
      ctx.clip();

      ctx.font = `800 ${isCompact ? 26 : 30}px "Segoe UI", system-ui, sans-serif`;
      ctx.textBaseline = 'middle';

      if (this._exportingPng) {
        // Static HD PNG: tampilkan teks rapi di tengah agar tidak terpotong di tepi marquee!
        const msg = (this.config.subtitle || 'LIVE FISH IT! • TAP TAP LAYAR').toUpperCase();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 229, 255, 0.45)';
        ctx.shadowBlur = 8;
        ctx.fillText(msg, contentX + contentW / 2, botRowY + 1, contentW - 36);
      } else if (this.config.textMode === 'slides') {
        const slides = Array.isArray(this.config.slides) && this.config.slides.length
          ? this.config.slides
          : [this.config.subtitle];
        const per = 4.2;
        const idx = Math.floor(t / per) % slides.length;
        const lp = (t % per) / per;
        let alpha = 1;
        let slideOffY = 0;
        if (lp < 0.12) {
          const u = lp / 0.12;
          alpha = u;
          slideOffY = (1 - u) * 18;
        } else if (lp > 0.88) {
          const u = (1 - lp) / 0.12;
          alpha = u;
          slideOffY = -(1 - u) * 18;
        }
        const msg = slides[idx].toUpperCase();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 229, 255, 0.45)';
        ctx.shadowBlur = 8;
        ctx.fillText(msg, contentX + contentW / 2, botRowY + 1 + slideOffY, contentW - 36);
      } else {
        // Silky Continuous Running Marquee!
        const msg = ((this.config.subtitle || 'LIVE FISH IT! • TAP TAP LAYAR').toUpperCase()) + '     ✦     ';
        const segW = Math.max(120, ctx.measureText(msg).width);
        const offset = (t * 115) % segW;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.shadowColor = 'rgba(0, 229, 255, 0.40)';
        ctx.shadowBlur = 8;
        for (let x = contentX + 14 - offset; x < contentX + contentW + segW; x += segW) {
          ctx.fillText(msg, x, botRowY + 1);
        }
      }
      ctx.restore();
      ctx.restore();

      // 6. Floating Foreground Sparkles & Strike Burst Particles!
      if (this.config.showBubbles) {
        for (const s of this.sparks) {
          const tw = Math.pow(0.5 + 0.5 * Math.sin(t * s.spd + s.phase), 2);
          this._drawStar(
            ctx,
            s.x * W,
            s.y * H,
            s.sz * (0.45 + 0.65 * tw),
            s.gold ? '#ffe484' : '#7cf7ff',
            0.2 + 0.8 * tw
          );
        }
      }

      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const p = this.burstParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.burstParticles.splice(i, 1);
          continue;
        }
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        this._drawStar(ctx, p.x, p.y, p.sz * Math.min(1, p.life * 1.4), p.col, Math.min(1, p.life * 1.3));
      }
    }

    // Export 1 Frame Gambar PNG HD Transparan (0% beban GPU di TikTok LIVE Studio / OBS!)
    exportPng(options) {
      const opts = Object.assign({ filename: '' }, options || {});
      const prevRec = this.recording;
      const prevRecBg = this.recBgMode;
      this.recording = false;
      this.recBgMode = 'transparent';
      this._exportingPng = true;
      try {
        this._renderFrame(this.elapsed || 0.4, 0);
        const dataUrl = this.canvas.toDataURL('image/png');
        const a = document.createElement('a');
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        a.href = dataUrl;
        a.download = opts.filename || `bobo-hu-banner-${this.config.theme}-${this.config.fishPack}-${this.config.format}-${stamp}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        return dataUrl;
      } finally {
        this._exportingPng = false;
        this.recording = prevRec;
        this.recBgMode = prevRecBg;
      }
    }

    // Built-in 60 FPS WebM Recorder for Banner!
    startRecording(options) {
      if (this.recording) return Promise.reject(new Error('Sedang merekam...'));
      const opts = Object.assign({ durationMs: 8000, bgMode: 'transparent', fps: 60, bitrate: 9000000, onProgress: null }, options || {});
      if (typeof MediaRecorder === 'undefined' || !this.canvas.captureStream) {
        return Promise.reject(new Error('Browser tidak mendukung MediaRecorder.'));
      }
      this.recBgMode = opts.bgMode;
      this.recording = true;
      const stream = this.canvas.captureStream(opts.fps);
      const mimes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const chosen = mimes.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      this.recordedChunks = [];
      const recOpts = { videoBitsPerSecond: opts.bitrate };
      if (chosen) recOpts.mimeType = chosen;
      const recorder = new MediaRecorder(stream, recOpts);
      this.mediaRecorder = recorder;

      return new Promise((resolve, reject) => {
        const start = performance.now();
        let timer = null;
        recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data); };
        recorder.onerror = (err) => { this.recording = false; clearInterval(timer); reject(err); };
        recorder.onstop = () => {
          this.recording = false;
          clearInterval(timer);
          const blob = new Blob(this.recordedChunks, { type: chosen || 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          a.href = url;
          a.download = `bobo-hu-banner-${this.config.fishPack}-${opts.bgMode}-${stamp}.webm`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          resolve(blob);
        };
        recorder.start(100);
        if (opts.durationMs > 0) {
          timer = setInterval(() => {
            const el = performance.now() - start;
            if (opts.onProgress) opts.onProgress(Math.min(100, (el / opts.durationMs) * 100), el);
            if (el >= opts.durationMs && this.recording) this.stopRecording();
          }, 80);
        }
      });
    }

    stopRecording() {
      if (this.mediaRecorder && this.recording && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      }
    }

    dispose() {
      this.disposed = true;
      cancelAnimationFrame(this._rafId);
    }
  }

  function loadSavedConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {};
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  function parseQueryConfig() {
    const p = new URLSearchParams(window.location.search);
    const out = {};
    if (p.get('obs') === '1' || p.get('clean') === '1') out.obsMode = true;
    if (p.get('fishPack') && FISHIT_PACKS[p.get('fishPack')]) out.fishPack = p.get('fishPack');
    if (p.get('theme') && BANNER_THEMES[p.get('theme')]) out.theme = p.get('theme');
    if (p.get('textMode') === 'marquee' || p.get('textMode') === 'slides') out.textMode = p.get('textMode');
    if (p.get('format') === 'wide' || p.get('format') === 'compact') out.format = p.get('format');
    if (p.get('align') === 'top' || p.get('align') === 'bottom' || p.get('align') === 'center') out.align = p.get('align');
    if (p.get('title')) out.title = p.get('title');
    if (p.get('tag')) out.tag = p.get('tag');
    if (p.get('sub')) out.subtitle = p.get('sub');
    if (p.get('avatar') === '0') out.showAvatar = false;
    if (p.get('fish') === '0') out.showFish = false;
    if (p.get('bubbles') === '0') out.showBubbles = false;
    if (p.get('live') === '0') out.showLiveBadge = false;
    if (p.get('speed')) out.speed = parseFloat(p.get('speed'));
    if (p.get('scale')) out.scale = parseFloat(p.get('scale'));
    return out;
  }

  function buildBannerUrl(cfg) {
    const p = new URLSearchParams();
    p.set('fishPack', cfg.fishPack);
    p.set('theme', cfg.theme);
    p.set('textMode', cfg.textMode);
    p.set('format', cfg.format);
    p.set('align', cfg.align);
    if (cfg.title && cfg.title !== 'BOBO HU') p.set('title', cfg.title);
    if (cfg.tag && cfg.tag !== '@shiye977 • FISH IT!') p.set('tag', cfg.tag);
    if (cfg.subtitle && cfg.subtitle !== DEFAULT_CONFIG.subtitle) p.set('sub', cfg.subtitle);
    if (!cfg.showAvatar) p.set('avatar', '0');
    if (!cfg.showFish) p.set('fish', '0');
    if (!cfg.showBubbles) p.set('bubbles', '0');
    if (!cfg.showLiveBadge) p.set('live', '0');
    if (Math.abs(Number(cfg.speed) - 1) > 0.02) p.set('speed', Number(cfg.speed).toFixed(2));
    if (Math.abs(Number(cfg.scale) - 1) > 0.02) p.set('scale', Number(cfg.scale).toFixed(2));
    return '?' + p.toString();
  }

  global.BoboHuBannerAPI = {
    BoboHuBanner,
    FISHIT_PACKS,
    BANNER_THEMES,
    DEFAULT_CONFIG,
    loadSavedConfig,
    saveConfig,
    parseQueryConfig,
    buildBannerUrl,
  };
})(window);
