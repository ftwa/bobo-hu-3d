/**
 * BOBO HU — Pixar / Blender 3D CGI Live Overlay Engine
 * Features:
 *  - 4 Ultra-Detailed Transparent Pixar 3D CGI Emblems (Fishing / Galatama / Roblox Fish)
 *  - Custom GLSL 3D Curved Relief, Organic Water-Ripple Breathing & Diagonal Specular Gloss Sweep
 *  - Multi-layer 3D Depth Stack + Back Face for full 360° spin support
 *  - True 3D Foreground/Background Crystal Water Bubbles, Golden Stars, Rotating Light Rays & Splash Burst FX
 *  - 100% Offline / file:// Ready + OBS / TikTok LIVE Studio Transparent + 60 FPS WebM Recorder
 */
(function (global) {
  'use strict';

  const CGI_DESIGNS = {
    'bobo-hu-roblox': {
      id: 'bobo-hu-roblox',
      num: 1,
      name: 'BOBO HU × shiye977',
      emoji: '🎣',
      desc: 'Roblox Avatar + Joran Emas',
      primary: 0x00e5ff,
      secondary: 0xffc83d,
      primaryHex: '#00e5ff',
      secondaryHex: '#ffc83d',
      pillBg: ['rgba(6, 38, 64, 0.88)', 'rgba(14, 58, 86, 0.90)'],
      liveDot: '#ff3b6b',
    },
  };

  const AURA_MOODS = {
    auto: { name: 'Sultan Aqua-Gold', primary: null, secondary: null, sweep: 0xfff4cc },
    ocean: { name: 'Deep Ocean', primary: 0x00e5ff, secondary: 0x0088ff, sweep: 0xd9ffff },
    sultan: { name: 'Sultan Gold', primary: 0xffd147, secondary: 0xff8c1a, sweep: 0xfff3b0 },
    tiktok: { name: 'TikTok Neon', primary: 0x00f2ea, secondary: 0xff2e7a, sweep: 0xffffff },
    sunset: { name: 'Tropical Sunset', primary: 0xff6b6b, secondary: 0xffb84d, sweep: 0xffe6cc },
  };

  const FISHIT_PACKS = {
    'secret-sharks': {
      id: 'secret-sharks',
      name: 'Secret Sharks Sultan',
      tierLabel: 'SECRET',
      emoji: '🦈',
      glowHex: '#00f2ea',
      fishes: ['Frostborn Shark', 'Ghost Shark', 'Gladiator Shark', 'Monster Shark'],
    },
    'secret-boss': {
      id: 'secret-boss',
      name: 'Secret Legends & Boss',
      tierLabel: 'SECRET',
      emoji: '👑',
      glowHex: '#ffd24c',
      fishes: ['Orca', 'ElRetro Gran Maja', '1x1x1x1 Shark', 'Bonemaw Tyrant'],
    },
    'forgotten-dewa': {
      id: 'forgotten-dewa',
      name: 'Forgotten Hydra & Rex',
      tierLabel: 'FORGOTTEN',
      emoji: '🌌',
      glowHex: '#c04dff',
      fishes: ['OVERLORD HYDRA', 'Thunderzilla', 'Ragnarex', 'Frostbite Leviathan'],
    },
    'forgotten-celestial': {
      id: 'forgotten-celestial',
      name: 'Forgotten Celestial',
      tierLabel: 'FORGOTTEN',
      emoji: '⚡',
      glowHex: '#ff4d94',
      fishes: ['Megalofriend', 'Dark Megalofriend', 'Seraphyrion', 'Cerulean Dragon'],
    },
  };

  const DEFAULT_CONFIG = {
    design: 'bobo-hu-roblox',
    fishPack: 'secret-sharks', // 'secret-sharks' | 'mythic-fire' | 'secret-boss' | 'cute-legends'
    showFishIt: true,
    fishScale: 1.0,
    mood: 'auto',
    animation: 'strike-loop', // 'float' | 'strike-loop' | 'spin' | 'bouncy'
    speed: 1.0,
    scale: 1.0,
    tiltStrength: 1.0,
    glow: 1.0,
    glossSweep: true,
    enableBlink: true,
    showRays: true,
    showRings: true,
    showBubbles: true,
    showLivePill: true,
    pillStyle: 'ribbon',      // 'ribbon' | 'glow-text' | 'marquee' | 'bubble-pill'
    pillOffsetY: 0.0,         // -0.45 .. +0.35 fine vertical nudge
    subtitle: 'LIVE FISH IT! • TAP TAP LAYAR',
    rotateSubtitles: true,
    subtitlesList: [
      'LIVE FISH IT! • TAP TAP LAYAR',
      'GALATAMA BOBO HU 🎣',
      'FOLLOW & SHARE LIVE ♥',
      'TERIMA KASIH GIFT-NYA!',
    ],
    bgMode: 'transparent',
    obsMode: false,
  };

  // =========================================================================
  // 1. CUSTOM LIVE2D PUPPET GLSL SHADERS
  //    (Eye Blink + Head Nod/Tilt + Bandana Wind + Rod Flex + 4 Leaping Mini Fish + Gloss Sweep!)
  // =========================================================================

  const EMBLEM_VERTEX_SHADER = `
    uniform float uTime;
    uniform float uWaveAmp;
    uniform float uCurveDepth;
    uniform float uHeadTilt;
    uniform float uHeadNod;
    uniform float uRodFlex;
    uniform float uLive2DActive;
    varying vec2 vUv;
    varying float vElevation;

    vec2 rotate2D(vec2 p, vec2 pivot, float ang) {
      vec2 d = p - pivot;
      float c = cos(ang);
      float s = sin(ang);
      return pivot + vec2(d.x * c - d.y * s, d.x * s + d.y * c);
    }

    void main() {
      vUv = uv;
      vec3 pos = position;

      // 1. Radial 3D dome pop-out so the mascot & BOBO HU bulge naturally in 3D
      vec2 centered = (uv - 0.5) * 2.0;
      float r2 = clamp(dot(centered, centered), 0.0, 1.5);
      float dome = max(0.0, 1.0 - r2 * 0.62) * uCurveDepth;

      // 2. Live2D Skeletal Puppet Deformers (smooth Gaussian weights — ZERO seams!)
      if (uLive2DActive > 0.5) {
        // A. Head & LA Cap expressive nod + gentle tilt around neck pivot (0.55, 0.58)
        float headDist = length((uv - vec2(0.55, 0.74)) / vec2(0.18, 0.19));
        float headW = smoothstep(1.15, 0.30, headDist);
        vec2 headPivot = vec2(0.55, 0.58);
        vec2 rotUv = rotate2D(uv, headPivot, uHeadTilt * headW);
        pos.xy += (rotUv - uv) * 5.6;
        pos.y += uHeadNod * headW;

        // B. Bandana left & right drapes gentle wind flutter
        float bandL = exp(-dot((uv - vec2(0.42, 0.63)) / vec2(0.06, 0.14), (uv - vec2(0.42, 0.63)) / vec2(0.06, 0.14)));
        float bandR = exp(-dot((uv - vec2(0.68, 0.62)) / vec2(0.06, 0.14), (uv - vec2(0.68, 0.62)) / vec2(0.06, 0.14)));
        pos.x += sin(uTime * 3.4 + uv.y * 12.0) * 0.045 * (bandL + bandR);
        pos.z += cos(uTime * 3.4 + uv.y * 10.0) * 0.06 * (bandL + bandR);

        // C. Golden Fishing Rod & Luminous Line dynamic cast/pull flex!
        float rodTipW = exp(-dot((uv - vec2(0.28, 0.78)) / vec2(0.16, 0.16), (uv - vec2(0.28, 0.78)) / vec2(0.16, 0.16)));
        float rodMidW = exp(-dot((uv - vec2(0.32, 0.58)) / vec2(0.12, 0.14), (uv - vec2(0.32, 0.58)) / vec2(0.12, 0.14)));
        pos.x += uRodFlex * (0.20 * rodTipW + 0.08 * rodMidW);
        pos.y += (abs(uRodFlex) * 0.11 + sin(uTime * 5.5 + uv.x * 16.0) * 0.03) * rodTipW;
        pos.z += uRodFlex * 0.16 * rodTipW;

        // D. Subtle Torso Breathing & Crystal Water Splash Ripple
        float breathW = exp(-dot((uv - vec2(0.52, 0.48)) / vec2(0.22, 0.16), (uv - vec2(0.52, 0.48)) / vec2(0.22, 0.16)));
        pos.y += sin(uTime * 2.3) * 0.032 * breathW;
      }

      // 3. Organic water-ripple wave near outer splash edges
      float edgeMask = smoothstep(0.20, 0.86, length(centered));
      float ripple = sin(uv.x * 7.5 + uTime * 2.5) * cos(uv.y * 6.5 - uTime * 2.1) * uWaveAmp * edgeMask;

      pos.z += dome + ripple;
      vElevation = dome + ripple;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  // Living Swimming Tail-Wiggle Shader for Official Fish It! Sprites!
  const FISH_SWIM_VERTEX_SHADER = `
    uniform float uTime;
    uniform float uPhase;
    uniform float uSwimSpeed;
    uniform float uBurst;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vec3 pos = position;

      // Tail wiggles smoothly along X (head steady near x=0, body/tail undulates toward x=1)
      float tailFlex = smoothstep(0.15, 1.0, uv.x);
      float spd = uSwimSpeed * (1.0 + uBurst * 1.15);
      float swimWave = sin(uv.x * 7.2 - uTime * spd + uPhase);
      pos.z += swimWave * 0.16 * tailFlex;
      pos.y += cos(uv.x * 5.2 - uTime * spd + uPhase) * 0.055 * tailFlex;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const FISH_SWIM_FRAGMENT_SHADER = `
    uniform sampler2D uMap;
    uniform float uTime;
    uniform float uPhase;
    uniform float uBurst;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(uMap, vUv);
      if (tex.a < 0.03) discard;

      vec3 col = tex.rgb;
      // Wet glossy caustic glint sweeping across each Fish It! fish
      float glint = exp(-pow(((vUv.x + vUv.y * 0.5) - mod(uTime * 0.45 + uPhase * 0.25, 2.2) + 0.4) * 6.5, 2.0));
      col += vec3(0.85, 0.98, 1.0) * glint * 0.22;
      col += vec3(1.0, 0.95, 0.78) * uBurst * 0.25;

      gl_FragColor = vec4(col, tex.a);
      #include <encodings_fragment>
    }
  `;

  const EMBLEM_FRAGMENT_SHADER = `
    uniform sampler2D uMap;
    uniform float uTime;
    uniform float uGlossEnabled;
    uniform vec3 uSweepColor;
    uniform vec3 uRimColorA;
    uniform vec3 uRimColorB;
    uniform float uTiltX;
    uniform float uBurstFlash;
    uniform float uBlink;
    varying vec2 vUv;
    varying float vElevation;

    // Natural Live2D UV-Squash + Real Texture-Sampled Eyelid Blink (100% seamless skin match!)
    vec3 applyNaturalBlink(sampler2D mapTex, vec3 col, vec2 uv, vec2 center, vec2 radii, float cheekSampleV, float blink) {
      if (blink <= 0.005) return col;

      vec2 d = (uv - center) / radii;
      // Soft feather mask tightly hugging the real anime eye contour (never touches eyebrows!)
      float eyeMask = 1.0 - smoothstep(0.76, 1.05, length(vec2(d.x, d.y * 1.04)));
      if (eyeMask <= 0.001) return col;

      // Squash eye UV vertically toward the lower lash crease (center.y - radii.y * 0.32)
      float creaseV = center.y - radii.y * 0.30;
      float openFactor = max(0.06, 1.0 - blink * 0.96);
      float squashedV = creaseV + (uv.y - creaseV) / openFactor;

      // Sample real skin right below the eye at the EXACT same X coordinate for 100% seamless lighting!
      vec3 realSkin = texture2D(mapTex, vec2(uv.x, cheekSampleV)).rgb;
      // Subtle natural upper-lid shading (slightly warmer/softer near top of lid)
      vec3 lidSkin = realSkin * mix(0.92, 1.01, clamp(1.0 - (uv.y - (center.y - radii.y)) / (radii.y * 2.0), 0.0, 1.0));

      vec3 blinkedCol;
      if (squashedV >= center.y - radii.y * 0.92 && squashedV <= center.y + radii.y * 0.92) {
        blinkedCol = texture2D(mapTex, vec2(uv.x, squashedV)).rgb;
        // As blink nears full closure (>0.75), smoothly blend sclera into a crisp dark closed lash line
        float closeBlend = smoothstep(0.72, 0.96, blink);
        float lashLine = exp(-pow((uv.y - creaseV) / (radii.y * 0.16), 2.0));
        vec3 closedLook = mix(lidSkin, vec3(0.11, 0.07, 0.06), lashLine * 0.92);
        blinkedCol = mix(blinkedCol, closedLook, closeBlend);
      } else {
        blinkedCol = lidSkin;
      }

      // Soft curved lash accent right along the descending eyelid edge
      float lidEdgeV = mix(center.y + radii.y * 0.85, creaseV, blink);
      float movingLash = exp(-pow((uv.y - lidEdgeV) / (radii.y * 0.14), 2.0)) * smoothstep(0.15, 0.5, blink);
      blinkedCol = mix(blinkedCol, vec3(0.11, 0.07, 0.06), movingLash * 0.78);

      return mix(col, blinkedCol, eyeMask);
    }

    void main() {
      vec4 tex = texture2D(uMap, vUv);
      if (tex.a < 0.015) discard;

      vec3 col = tex.rgb;

      // 0. Natural Live2D UV-Squash Blink calibrated to exact current @shiye977 eye bounds
      col = applyNaturalBlink(uMap, col, vUv, vec2(0.5110, 0.6840), vec2(0.0305, 0.0135), 0.663, uBlink);
      col = applyNaturalBlink(uMap, col, vUv, vec2(0.5950, 0.6840), vec2(0.0255, 0.0130), 0.664, uBlink);

      // 1. Animated diagonal glossy light sweep every ~4.2 seconds
      if (uGlossEnabled > 0.5) {
        float cycle = mod(uTime * 0.55, 2.6);
        float sweepPos = cycle * 1.45 - 0.65;
        float diag = (vUv.x * 0.85 + vUv.y * 0.55);
        float band = exp(-pow((diag - sweepPos) * 9.5, 2.0));
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        float glossMask = smoothstep(0.22, 0.85, lum);
        col += uSweepColor * band * (0.28 + 0.42 * glossMask);
      }

      // 2. Dynamic tilt-responsive specular sheen
      float tiltSheen = clamp((vUv.x - 0.5) * uTiltX * 0.55, -0.18, 0.22);
      col += mix(uRimColorA, uRimColorB, smoothstep(0.2, 0.8, vUv.x)) * max(0.0, tiltSheen) * 0.55;

      // 3. Subtle edge glow boost during Strike / Gift Burst!
      if (uBurstFlash > 0.001) {
        col += uSweepColor * uBurstFlash * 0.42;
      }

      gl_FragColor = vec4(col, tex.a);
      #include <encodings_fragment>
    }
  `;

  // =========================================================================
  // 2. PROCEDURAL CANVAS TEXTURES (GLOW, GOD RAYS, SPARKLES, LIVE PILL)
  // =========================================================================

  function createSoftGlowTexture(hexColor, innerAlpha) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const col = new THREE.Color(hexColor);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);

    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0.0, `rgba(${r},${g},${b},${innerAlpha})`);
    grad.addColorStop(0.38, `rgba(${r},${g},${b},${innerAlpha * 0.50})`);
    grad.addColorStop(0.72, `rgba(${r},${g},${b},${innerAlpha * 0.12})`);
    grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createSunburstRaysTexture(hexA, hexB) {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const rays = 14;

    const cA = new THREE.Color(hexA);
    const cB = new THREE.Color(hexB);

    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = a0 + (Math.PI / rays) * 0.58;
      const col = i % 2 === 0 ? cA : cB;
      const r = Math.round(col.r * 255);
      const g = Math.round(col.g * 255);
      const b = Math.round(col.b * 255);

      const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, cx);
      grad.addColorStop(0.0, `rgba(${r},${g},${b},0.34)`);
      grad.addColorStop(0.55, `rgba(${r},${g},${b},0.12)`);
      grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, cx, a0, a1);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createStarSparkTexture() {
    const size = 96;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;

    // Crisp 4-point diamond star glint + soft core
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx * 0.55);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, 4);
    ctx.quadraticCurveTo(cx + 4, cx - 4, size - 4, cx);
    ctx.quadraticCurveTo(cx + 4, cx + 4, cx, size - 4);
    ctx.quadraticCurveTo(cx - 4, cx + 4, 4, cx);
    ctx.quadraticCurveTo(cx - 4, cx - 4, cx, 4);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createBubbleSpriteTexture() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const r = size * 0.44;

    // Translucent crystal soap/water bubble
    const body = ctx.createRadialGradient(cx - r * 0.25, cx - r * 0.25, r * 0.1, cx, cx, r);
    body.addColorStop(0.0, 'rgba(255,255,255,0.35)');
    body.addColorStop(0.65, 'rgba(130,245,255,0.16)');
    body.addColorStop(0.90, 'rgba(160,250,255,0.68)');
    body.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.beginPath();
    ctx.arc(cx, cx, r, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.fill();

    // Crisp rim outline
    ctx.beginPath();
    ctx.arc(cx, cx, r * 0.94, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220, 255, 255, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Specular window glint (top-left)
    ctx.save();
    ctx.translate(cx - r * 0.36, cx - r * 0.36);
    ctx.rotate(-0.65);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.24, r * 0.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
    ctx.restore();

    // Secondary bottom-right caustic bounce
    ctx.beginPath();
    ctx.arc(cx + r * 0.34, cx + r * 0.36, r * 0.10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,245,190,0.65)';
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createLivePillTexture() {
    const canvas = document.createElement('canvas');
    // Generous height (240px) so curved ribbons, wave-bouncing letters & glows NEVER clip!
    canvas.width = 1280;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;

    function roundRect(x, y, w, h, rad) {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }

    function drawWaveText(str, centerX, baseY, fontSize, t, bounceAmp, strokeCol, fillStyle) {
      ctx.font = `900 ${fontSize}px "Segoe UI", "Montserrat", system-ui, sans-serif`;
      const chars = Array.from(str);
      const widths = chars.map((ch) => ctx.measureText(ch).width);
      const totalW = widths.reduce((a, b) => a + b, 0);
      let curX = centerX - totalW / 2;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const waveY = Math.sin(t * 4.4 - i * 0.42) * bounceAmp;
        const rot = Math.cos(t * 4.4 - i * 0.42) * 0.045;
        const cx = curX + widths[i] / 2;

        ctx.save();
        ctx.translate(cx, baseY + waveY);
        ctx.rotate(rot);
        if (strokeCol) {
          ctx.lineJoin = 'round';
          ctx.lineWidth = 10;
          ctx.strokeStyle = strokeCol;
          ctx.strokeText(ch, -widths[i] / 2, 0);
        }
        ctx.fillStyle = fillStyle;
        ctx.fillText(ch, -widths[i] / 2, 0);
        ctx.restore();

        curX += widths[i];
      }
    }

    function drawLiveBadge(x, y, pulse, liveDot) {
      // Sleek glowing red LIVE pill badge
      const bw = 138;
      const bh = 56;
      ctx.save();
      roundRect(x, y - bh / 2, bw, bh, bh / 2);
      const g = ctx.createLinearGradient(x, y - bh / 2, x + bw, y + bh / 2);
      g.addColorStop(0, '#ff2a5f');
      g.addColorStop(1, '#ff6b3d');
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(255, 42, 95, 0.75)';
      ctx.shadowBlur = 14 + pulse * 8;
      ctx.fill();

      // Pulsing white inner dot
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(x + 28, y, 8 + pulse * 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('LIVE', x + 46, y + 1);
      ctx.restore();
      return bw;
    }

    function draw(text, design, primaryHex, secondaryHex, t, style, transitionAlpha, fullMarqueeText) {
      const W = canvas.width;
      const H = canvas.height;
      const midY = H / 2;
      ctx.clearRect(0, 0, W, H);

      const cleanText = (text || 'LIVE MANCING • TAP TAP LAYAR').toUpperCase().slice(0, 32);
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
      const st = style || 'ribbon';

      if (st === 'glow-text') {
        // STYLE 2: FLOATING NEON GLOW TEXT (ZERO BOX — super clean, playful wave bounce!)
        ctx.save();
        ctx.globalAlpha = transitionAlpha;

        // Soft glowing aura pill light behind text (no hard border!)
        const aura = ctx.createRadialGradient(W / 2, midY, 30, W / 2, midY, W * 0.42);
        aura.addColorStop(0, 'rgba(0, 229, 255, 0.24)');
        aura.addColorStop(0.55, 'rgba(6, 20, 40, 0.42)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, W, H);

        // Text gradient (Gold -> White -> Aqua)
        const tg = ctx.createLinearGradient(220, midY - 40, W - 220, midY + 40);
        tg.addColorStop(0, '#ffe073');
        tg.addColorStop(0.5, '#ffffff');
        tg.addColorStop(1, '#7cf7ff');

        ctx.shadowColor = 'rgba(0, 12, 30, 0.92)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        drawWaveText(cleanText, W / 2 + 48, midY, 56, t, 8.5, 'rgba(7, 24, 46, 0.95)', tg);

        // Compact LIVE pill floating cleanly on the left
        ctx.font = '900 56px "Segoe UI", "Montserrat", system-ui, sans-serif';
        const tw = ctx.measureText(cleanText).width;
        const badgeX = Math.max(24, W / 2 + 48 - tw / 2 - 158);
        drawLiveBadge(badgeX, midY, pulse, design.liveDot);
        ctx.restore();
      } else if (st === 'marquee') {
        // STYLE 3: PRO ESPORTS SMOOTH MARQUEE TICKER + GLOWING LIVE BADGE
        const padX = 54;
        const barH = 104;
        const barY = midY - barH / 2;
        const barW = W - padX * 2;

        ctx.save();
        roundRect(padX, barY, barW, barH, barH / 2);
        const bg = ctx.createLinearGradient(padX, barY, padX + barW, barY + barH);
        bg.addColorStop(0, 'rgba(6, 26, 48, 0.90)');
        bg.addColorStop(0.5, 'rgba(12, 46, 72, 0.92)');
        bg.addColorStop(1, 'rgba(6, 26, 48, 0.90)');
        ctx.fillStyle = bg;
        ctx.fill();

        const bGrad = ctx.createLinearGradient(padX, 0, padX + barW, 0);
        bGrad.addColorStop(0, primaryHex);
        bGrad.addColorStop(0.5, '#ffffff');
        bGrad.addColorStop(1, secondaryHex);
        ctx.lineWidth = 5;
        ctx.strokeStyle = bGrad;
        ctx.stroke();

        // Clip region for silky scrolling text to the right of LIVE badge
        const clipX = padX + 178;
        const clipW = barW - 210;
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipX, barY + 6, clipW, barH - 12);
        ctx.clip();

        const tickerStr = (fullMarqueeText || cleanText) + '   ✦   ';
        ctx.font = '800 46px "Segoe UI", system-ui, sans-serif';
        const segW = ctx.measureText(tickerStr).width;
        const offset = (t * 135) % segW;

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 229, 255, 0.45)';
        ctx.shadowBlur = 10;
        for (let x = clipX - offset; x < clipX + clipW + segW; x += segW) {
          ctx.fillText(tickerStr, x, midY + 2);
        }

        // Soft left & right edge fade masks
        const fadeL = ctx.createLinearGradient(clipX, 0, clipX + 46, 0);
        fadeL.addColorStop(0, 'rgba(8, 32, 56, 0.96)');
        fadeL.addColorStop(1, 'rgba(8, 32, 56, 0)');
        ctx.fillStyle = fadeL;
        ctx.fillRect(clipX, barY + 6, 46, barH - 12);

        const fadeR = ctx.createLinearGradient(clipX + clipW - 50, 0, clipX + clipW, 0);
        fadeR.addColorStop(0, 'rgba(8, 32, 56, 0)');
        fadeR.addColorStop(1, 'rgba(8, 32, 56, 0.96)');
        ctx.fillStyle = fadeR;
        ctx.fillRect(clipX + clipW - 50, barY + 6, 50, barH - 12);
        ctx.restore();

        drawLiveBadge(padX + 24, midY, pulse, design.liveDot);
        ctx.restore();
      } else if (st === 'bubble-pill') {
        // STYLE 4: LIQUID WATER-DROP GLASS CAPSULE WITH MOVING SHIMMER WAVE
        const padX = 88;
        const barH = 112;
        const barY = midY - barH / 2;
        const barW = W - padX * 2;

        ctx.save();
        roundRect(padX, barY, barW, barH, barH / 2);
        const bg = ctx.createLinearGradient(padX, barY, padX, barY + barH);
        bg.addColorStop(0, 'rgba(18, 108, 152, 0.78)');
        bg.addColorStop(0.55, 'rgba(8, 52, 86, 0.88)');
        bg.addColorStop(1, 'rgba(12, 84, 118, 0.82)');
        ctx.fillStyle = bg;
        ctx.fill();

        // Moving liquid gloss wave sweeping across capsule
        ctx.save();
        ctx.clip();
        const sweepX = ((t * 280) % (barW + 420)) - 210 + padX;
        const sh = ctx.createLinearGradient(sweepX - 110, barY, sweepX + 110, barY + barH);
        sh.addColorStop(0, 'rgba(255,255,255,0)');
        sh.addColorStop(0.5, 'rgba(255,255,255,0.34)');
        sh.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sh;
        ctx.fillRect(padX, barY, barW, barH);

        // Top watery highlight curve
        roundRect(padX + 26, barY + 10, barW - 52, 34, 18);
        const topG = ctx.createLinearGradient(0, barY + 10, 0, barY + 44);
        topG.addColorStop(0, 'rgba(255,255,255,0.36)');
        topG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = topG;
        ctx.fill();
        ctx.restore();

        // Golden-aqua glossy rim
        roundRect(padX, barY, barW, barH, barH / 2);
        const rim = ctx.createLinearGradient(padX, barY, padX + barW, barY);
        rim.addColorStop(0, primaryHex);
        rim.addColorStop(0.5, '#ffe58f');
        rim.addColorStop(1, secondaryHex);
        ctx.lineWidth = 6;
        ctx.strokeStyle = rim;
        ctx.stroke();

        ctx.globalAlpha = transitionAlpha;
        drawWaveText(cleanText, W / 2 + 42, midY + 2, 48, t, 4.5, 'rgba(4, 24, 42, 0.8)', '#ffffff');
        drawLiveBadge(padX + 26, midY, pulse, design.liveDot);
        ctx.restore();
      } else {
        // STYLE 1 (DEFAULT): CURVED 3D LIQUID RIBBON BANNER (swallowtail ends + flowing gloss + kinetic wave text!)
        const rx = 90;
        const rw = W - 180;
        const rh = 110;
        const ry = midY - rh / 2;

        ctx.save();

        // Swallowtail ribbon tails left & right (flutters subtly!)
        const flutter = Math.sin(t * 3.8) * 6;
        ctx.fillStyle = '#c98612';
        // Left tail
        ctx.beginPath();
        ctx.moveTo(rx + 28, ry + 18);
        ctx.lineTo(24, ry + 12 + flutter);
        ctx.lineTo(62, midY + flutter * 0.6);
        ctx.lineTo(24, ry + rh - 10 + flutter);
        ctx.lineTo(rx + 28, ry + rh - 14);
        ctx.closePath();
        ctx.fill();
        // Right tail
        ctx.beginPath();
        ctx.moveTo(rx + rw - 28, ry + 18);
        ctx.lineTo(W - 24, ry + 12 - flutter);
        ctx.lineTo(W - 62, midY - flutter * 0.6);
        ctx.lineTo(W - 24, ry + rh - 10 - flutter);
        ctx.lineTo(rx + rw - 28, ry + rh - 14);
        ctx.closePath();
        ctx.fill();

        // Main glossy ocean-gold ribbon body
        roundRect(rx, ry, rw, rh, 36);
        const rGrad = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
        rGrad.addColorStop(0, 'rgba(6, 56, 86, 0.94)');
        rGrad.addColorStop(0.5, 'rgba(12, 92, 128, 0.96)');
        rGrad.addColorStop(1, 'rgba(6, 56, 86, 0.94)');
        ctx.fillStyle = rGrad;
        ctx.shadowColor = 'rgba(0, 12, 28, 0.65)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Moving golden light sweep across ribbon
        ctx.save();
        ctx.clip();
        const sweepX = ((t * 300) % (rw + 480)) - 240 + rx;
        const sw = ctx.createLinearGradient(sweepX - 100, ry, sweepX + 100, ry + rh);
        sw.addColorStop(0, 'rgba(255,255,255,0)');
        sw.addColorStop(0.5, 'rgba(255, 244, 196, 0.28)');
        sw.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sw;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.restore();

        // Thick luxury gold + aqua metallic border matching BOBO HU lettering!
        roundRect(rx, ry, rw, rh, 36);
        const goldRim = ctx.createLinearGradient(rx, ry, rx, ry + rh);
        goldRim.addColorStop(0, '#fff2ad');
        goldRim.addColorStop(0.45, '#f5b82e');
        goldRim.addColorStop(1, '#b87408');
        ctx.lineWidth = 8;
        ctx.strokeStyle = goldRim;
        ctx.stroke();

        // Crisp kinetic wave-bouncing text + LIVE badge inside ribbon
        ctx.globalAlpha = transitionAlpha;
        const textGrad = ctx.createLinearGradient(0, midY - 32, 0, midY + 32);
        textGrad.addColorStop(0, '#ffffff');
        textGrad.addColorStop(0.75, '#e0fcff');
        textGrad.addColorStop(1, '#ffe699');
        drawWaveText(cleanText, W / 2 + 54, midY + 2, 48, t, 5.5, 'rgba(4, 24, 42, 0.88)', textGrad);
        drawLiveBadge(rx + 28, midY, pulse, design.liveDot);
        ctx.restore();
      }

      texture.needsUpdate = true;
    }

    return { texture, draw };
  }

  // =========================================================================
  // 3. MAIN PIXAR CGI 3D ANIMATION OVERLAY ENGINE
  // =========================================================================

  class BoboHuCGIOverlay {
    constructor(container, userConfig) {
      this.container = container;
      this.config = Object.assign({}, DEFAULT_CONFIG, userConfig || {});
      this.clock = new THREE.Clock();
      this.elapsed = 0;
      this.disposed = false;
      this.textures = {};
      this.recording = false;
      this.mediaRecorder = null;
      this.recordedChunks = [];
      this._lastPillRedraw = -1;
      this._burstEnergy = 0;
      this._burstSpin = 0;
      this._lastAutoBurstCycle = -1;

      this._initRenderer();
      this._initScene();
      this._loadAllCGITextures();
      this._loadFishItTextures();
      this._buildBackdropFX();
      this._buildHeroCGI();
      this._buildFishItSwimmers();
      this._buildBubblesAndSparks();
      this._buildBurstParticles();
      this._buildLivePill();
      this.applyConfig(this.config, true);

      this._onResize = this._handleResize.bind(this);
      window.addEventListener('resize', this._onResize);
      this._handleResize();

      this._animate = this._loop.bind(this);
      this._rafId = requestAnimationFrame(this._animate);
    }

    _getDesign() {
      return CGI_DESIGNS[this.config.design] || CGI_DESIGNS['bobo-hu-roblox'];
    }

    _getActiveColors() {
      const design = this._getDesign();
      const mood = AURA_MOODS[this.config.mood] || AURA_MOODS.auto;
      const primary = mood.primary !== null ? mood.primary : design.primary;
      const secondary = mood.secondary !== null ? mood.secondary : design.secondary;
      return {
        primary,
        secondary,
        primaryHex: '#' + new THREE.Color(primary).getHexString(),
        secondaryHex: '#' + new THREE.Color(secondary).getHexString(),
        sweep: mood.sweep || 0xfff4cc,
      };
    }

    _initRenderer() {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.domElement.style.display = 'block';
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.container.appendChild(this.renderer.domElement);
    }

    _initScene() {
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      this.camera.position.set(0, -0.05, 11.8);

      this.rootGroup = new THREE.Group();
      this.scene.add(this.rootGroup);

      this.heroGroup = new THREE.Group();
      this.rootGroup.add(this.heroGroup);

      // Lights for 3D crystal water rings & physical accents
      this.scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const key = new THREE.DirectionalLight(0xffffff, 1.2);
      key.position.set(3, 6, 8);
      this.scene.add(key);
    }

    _loadAllCGITextures() {
      const embedded = global.BOBO_CGI_DATA || {};
      const keys = Object.keys(CGI_DESIGNS);
      const loader = new THREE.TextureLoader();

      for (const k of keys) {
        const src = embedded[k] || `./assets/${k}.png`;
        const tex = loader.load(src, () => {
          tex.needsUpdate = true;
        });
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 8;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        this.textures[k] = tex;
      }
    }

    _loadFishItTextures() {
      this.fishTextures = {};
      const fishData = global.BOBO_FISHIT_DATA || {};
      const loader = new THREE.TextureLoader();
      for (const name of Object.keys(fishData)) {
        const tex = loader.load(fishData[name], () => {
          tex.needsUpdate = true;
        });
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 8;
        this.fishTextures[name] = tex;
      }
    }

    _buildFishItSwimmers() {
      this.fishGroup = new THREE.Group();
      this.heroGroup.add(this.fishGroup);

      const pack = FISHIT_PACKS[this.config.fishPack] || FISHIT_PACKS['secret-sharks'];
      this.fishGlowTex = createSoftGlowTexture(pack.glowHex, 0.55);

      // 4 Iconic Living Fish It! Swimming Slots framed around @shiye977 & the crystal water splash!
      const slots = [
        { x: -2.28, y: 0.42, z: 0.62, flipX: -1, size: 1.24, phase: 0.2, speed: 7.4, jumpAmp: 0.28, swayX: 0.14 },  // Upper-Left (beside golden rod)
        { x: -2.18, y: -0.78, z: 0.78, flipX: -1, size: 1.12, phase: 2.1, speed: 8.2, jumpAmp: 0.24, swayX: 0.12 }, // Lower-Left (skimming splash)
        { x: 2.22, y: 0.74, z: 0.56, flipX: 1, size: 1.22, phase: 3.7, speed: 7.0, jumpAmp: 0.30, swayX: 0.14 },    // Upper-Right (leaping over wave)
        { x: 2.28, y: -0.58, z: 0.76, flipX: 1, size: 1.16, phase: 5.1, speed: 7.8, jumpAmp: 0.25, swayX: 0.13 },   // Lower-Right (splash crest)
      ];

      this.fishSwimmers = [];
      const fishGeo = new THREE.PlaneGeometry(1.0, 1.0, 20, 8);

      for (let i = 0; i < slots.length; i++) {
        const sl = slots[i];
        const holder = new THREE.Group();
        holder.position.set(sl.x, sl.y, sl.z);

        // Soft rarity aura halo behind each Fish It! fish
        const glowSp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.fishGlowTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            opacity: 0.52,
          })
        );
        glowSp.scale.set(1.55, 1.55, 1);
        glowSp.position.z = -0.14;
        holder.add(glowSp);

        const fname = pack.fishes[i] || pack.fishes[0];
        const uniforms = {
          uMap: { value: this.fishTextures[fname] || null },
          uTime: { value: 0 },
          uPhase: { value: sl.phase },
          uSwimSpeed: { value: sl.speed },
          uBurst: { value: 0 },
        };

        const mat = new THREE.ShaderMaterial({
          uniforms,
          vertexShader: FISH_SWIM_VERTEX_SHADER,
          fragmentShader: FISH_SWIM_FRAGMENT_SHADER,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        });

        const mesh = new THREE.Mesh(fishGeo, mat);
        mesh.scale.set(sl.size * sl.flipX, sl.size, 1);
        holder.add(mesh);

        this.fishGroup.add(holder);
        this.fishSwimmers.push({
          holder,
          mesh,
          glowSp,
          uniforms,
          slot: sl,
        });
      }
    }

    _refreshFishItPack() {
      const pack = FISHIT_PACKS[this.config.fishPack] || FISHIT_PACKS['secret-sharks'];
      if (this.fishGlowTex) this.fishGlowTex.dispose();
      this.fishGlowTex = createSoftGlowTexture(pack.glowHex, 0.55);

      for (let i = 0; i < this.fishSwimmers.length; i++) {
        const sw = this.fishSwimmers[i];
        const fname = pack.fishes[i % pack.fishes.length];
        sw.uniforms.uMap.value = this.fishTextures[fname] || null;
        sw.glowSp.material.map = this.fishGlowTex;
        sw.glowSp.material.needsUpdate = true;
      }
    }

    _buildBackdropFX() {
      this.fxBackGroup = new THREE.Group();
      this.rootGroup.add(this.fxBackGroup);

      const cols = this._getActiveColors();

      // 1. Soft Volumetric Dual Aura Glow behind CGI emblem
      this.glowTexA = createSoftGlowTexture(cols.primaryHex, 0.50);
      this.glowTexB = createSoftGlowTexture(cols.secondaryHex, 0.44);

      this.glowSpriteA = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTexA,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.72,
        })
      );
      this.glowSpriteA.scale.set(6.8, 6.2, 1);
      this.glowSpriteA.position.set(-0.7, 0.25, -1.6);
      this.fxBackGroup.add(this.glowSpriteA);

      this.glowSpriteB = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTexB,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.68,
        })
      );
      this.glowSpriteB.scale.set(6.4, 5.8, 1);
      this.glowSpriteB.position.set(0.8, -0.15, -1.7);
      this.fxBackGroup.add(this.glowSpriteB);

      // 2. Subtle Rotating Cinematic God-Rays behind the emblem
      this.raysTex = createSunburstRaysTexture(cols.primaryHex, cols.secondaryHex);
      this.raysMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 7.2),
        new THREE.MeshBasicMaterial({
          map: this.raysTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.62,
        })
      );
      this.raysMesh.position.set(0, 0.15, -1.35);
      this.fxBackGroup.add(this.raysMesh);

      // 3. Two 3D Tilted Energy / Water Orbit Rings wrapping cleanly around the CGI mascot in true 3D depth!
      this.ringsGroup = new THREE.Group();
      this.rootGroup.add(this.ringsGroup);

      this.matRingA = new THREE.MeshBasicMaterial({
        color: cols.primary,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.matRingB = new THREE.MeshBasicMaterial({
        color: cols.secondary,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      this.ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.92, 0.026, 12, 100, Math.PI * 1.45), this.matRingA);
      this.ring1.rotation.set(1.24, 0.24, 0.2);
      this.ring1.position.y = -0.35;
      this.ringsGroup.add(this.ring1);

      this.ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.022, 12, 100, Math.PI * 1.35), this.matRingB);
      this.ring2.rotation.set(-1.26, -0.26, -0.2);
      this.ring2.position.y = -0.28;
      this.ringsGroup.add(this.ring2);
    }

    _buildHeroCGI() {
      const cols = this._getActiveColors();
      const tex = this.textures[this.config.design] || this.textures['bobo-hu-roblox'];

      // Subdivided 96x96 plane for ultra-silky Live2D puppet deformation & curved 3D relief
      const geo = new THREE.PlaneGeometry(5.6, 5.6, 96, 96);

      this.emblemUniforms = {
        uMap: { value: tex },
        uTime: { value: 0 },
        uWaveAmp: { value: 0.065 },
        uCurveDepth: { value: 0.36 },
        uHeadTilt: { value: 0 },
        uHeadNod: { value: 0 },
        uRodFlex: { value: 0 },
        uLive2DActive: { value: 1.0 },
        uBlink: { value: 0 },
        uGlossEnabled: { value: 1.0 },
        uSweepColor: { value: new THREE.Color(cols.sweep) },
        uRimColorA: { value: new THREE.Color(cols.primary) },
        uRimColorB: { value: new THREE.Color(cols.secondary) },
        uTiltX: { value: 0 },
        uBurstFlash: { value: 0 },
      };

      this.matEmblemFront = new THREE.ShaderMaterial({
        uniforms: this.emblemUniforms,
        vertexShader: EMBLEM_VERTEX_SHADER,
        fragmentShader: EMBLEM_FRAGMENT_SHADER,
        transparent: true,
        side: THREE.FrontSide,
        depthWrite: true,
      });

      // Front Pixar 3D CGI mesh
      this.frontMesh = new THREE.Mesh(geo, this.matEmblemFront);
      this.frontMesh.position.z = 0.08;
      this.heroGroup.add(this.frontMesh);

      // Subtle glowing 3D thickness extrusion slice behind front (gives real side thickness on 3D tilt!)
      this.matDepthSlice = new THREE.MeshBasicMaterial({
        map: tex,
        color: cols.secondary,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.depthSlice = new THREE.Mesh(new THREE.PlaneGeometry(5.62, 5.62), this.matDepthSlice);
      this.depthSlice.position.z = -0.04;
      this.heroGroup.add(this.depthSlice);

      // Back face (rotated 180° Y so 360° Showcase Spin ALWAYS reads "BOBO HU" properly!)
      this.backMesh = new THREE.Mesh(geo, this.matEmblemFront);
      this.backMesh.position.z = -0.08;
      this.backMesh.rotation.y = Math.PI;
      this.heroGroup.add(this.backMesh);
    }

    _buildBubblesAndSparks() {
      this.bubblesGroup = new THREE.Group();
      this.rootGroup.add(this.bubblesGroup);

      const bubbleTex = createBubbleSpriteTexture();
      const sparkTex = createStarSparkTexture();

      // 24 Translucent 3D Crystal Water Bubbles rising both BEHIND and IN FRONT of the mascot!
      this.bubbles = [];
      for (let i = 0; i < 24; i++) {
        const mat = new THREE.SpriteMaterial({
          map: bubbleTex,
          transparent: true,
          opacity: 0.65 + Math.random() * 0.3,
          depthWrite: false,
        });
        const sp = new THREE.Sprite(mat);
        const sz = 0.16 + Math.random() * 0.28;
        sp.scale.set(sz, sz, 1);
        const x = (Math.random() - 0.5) * 6.4;
        const y = (Math.random() - 0.5) * 6.0;
        const z = i % 2 === 0 ? 0.45 + Math.random() * 1.15 : -0.55 - Math.random() * 1.1;
        sp.position.set(x, y, z);
        this.bubblesGroup.add(sp);
        this.bubbles.push({
          sprite: sp,
          baseX: x,
          y,
          z,
          speed: 0.45 + Math.random() * 0.72,
          sway: 0.14 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          baseSize: sz,
        });
      }

      // 26 Twinkling Star Glints around the emblem
      this.sparks = [];
      for (let i = 0; i < 26; i++) {
        const mat = new THREE.SpriteMaterial({
          map: sparkTex,
          color: 0xffffff,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.85,
        });
        const sp = new THREE.Sprite(mat);
        const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
        const rad = 1.9 + Math.random() * 1.55;
        const x = Math.cos(angle) * rad;
        const y = Math.sin(angle) * rad * 0.88 + 0.1;
        const z = (Math.random() - 0.35) * 1.8;
        const sz = 0.18 + Math.random() * 0.26;
        sp.scale.set(sz, sz, 1);
        sp.position.set(x, y, z);
        this.bubblesGroup.add(sp);
        this.sparks.push({
          sprite: sp,
          baseX: x,
          baseY: y,
          z,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 2.2 + Math.random() * 2.8,
          baseSize: sz,
          kind: i % 3,
        });
      }
    }

    _buildBurstParticles() {
      // 36 Physics particles that explode outward on Strike / Gift Burst!
      this.burstGroup = new THREE.Group();
      this.rootGroup.add(this.burstGroup);
      const sparkTex = createStarSparkTexture();
      const bubbleTex = createBubbleSpriteTexture();

      this.burstItems = [];
      for (let i = 0; i < 36; i++) {
        const isStar = i % 2 === 0;
        const mat = new THREE.SpriteMaterial({
          map: isStar ? sparkTex : bubbleTex,
          color: 0xffffff,
          transparent: true,
          blending: isStar ? THREE.AdditiveBlending : THREE.NormalBlending,
          depthWrite: false,
          opacity: 0,
        });
        const sp = new THREE.Sprite(mat);
        sp.visible = false;
        this.burstGroup.add(sp);
        this.burstItems.push({
          sprite: sp,
          isStar,
          vx: 0,
          vy: 0,
          vz: 0,
          life: 0,
          maxLife: 1,
          size: 0.3,
        });
      }
    }

    triggerBurst() {
      this._burstEnergy = 1.0;
      const cols = this._getActiveColors();
      const cA = new THREE.Color(cols.primary);
      const cB = new THREE.Color(cols.secondary);
      const cW = new THREE.Color(0xffffff);

      for (let i = 0; i < this.burstItems.length; i++) {
        const p = this.burstItems[i];
        const angle = (i / this.burstItems.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const spd = 2.6 + Math.random() * 3.4;
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd + 1.4;
        p.vz = (Math.random() - 0.3) * 2.4;
        p.maxLife = 0.85 + Math.random() * 0.55;
        p.life = p.maxLife;
        p.size = p.isStar ? 0.32 + Math.random() * 0.32 : 0.22 + Math.random() * 0.24;
        p.sprite.position.set(
          (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 0.6,
          0.4
        );
        p.sprite.scale.set(p.size, p.size, 1);
        p.sprite.material.color.copy(i % 3 === 0 ? cB : i % 3 === 1 ? cA : cW);
        p.sprite.material.opacity = 1;
        p.sprite.visible = true;
      }
    }

    _buildLivePill() {
      this.pillCanvas = createLivePillTexture();
      // Subdivided curved 3D ribbon mesh so it hugs the exact smile-arc beneath BOBO HU & waves organically!
      const geo = new THREE.PlaneGeometry(3.95, 0.74, 36, 6);
      this.pillBasePositions = Float32Array.from(geo.attributes.position.array);
      this.pillGeo = geo;

      const mat = new THREE.MeshBasicMaterial({
        map: this.pillCanvas.texture,
        transparent: true,
        depthWrite: false,
      });

      this.livePillGroup = new THREE.Group();
      const front = new THREE.Mesh(geo, mat);
      front.position.z = 0.03;
      const back = new THREE.Mesh(geo, mat);
      back.position.z = -0.03;
      back.rotation.y = Math.PI;

      this.livePillGroup.add(front, back);
      // Tucked snugly right below the BOBO HU 3D letters (no awkward far gap!)
      this.livePillGroup.position.set(0, -2.18, 0.44);
      this.heroGroup.add(this.livePillGroup);
    }

    _refreshVisualPalette() {
      const cols = this._getActiveColors();
      const tex = this.textures[this.config.design] || this.textures['bobo-hu-roblox'];

      this.emblemUniforms.uMap.value = tex;
      this.emblemUniforms.uSweepColor.value.setHex(cols.sweep);
      this.emblemUniforms.uRimColorA.value.setHex(cols.primary);
      this.emblemUniforms.uRimColorB.value.setHex(cols.secondary);

      this.matDepthSlice.map = tex;
      this.matDepthSlice.color.setHex(cols.secondary);
      this.matDepthSlice.needsUpdate = true;

      this.matRingA.color.setHex(cols.primary);
      this.matRingB.color.setHex(cols.secondary);

      if (this.glowTexA) this.glowTexA.dispose();
      if (this.glowTexB) this.glowTexB.dispose();
      if (this.raysTex) this.raysTex.dispose();

      this.glowTexA = createSoftGlowTexture(cols.primaryHex, 0.50);
      this.glowTexB = createSoftGlowTexture(cols.secondaryHex, 0.44);
      this.raysTex = createSunburstRaysTexture(cols.primaryHex, cols.secondaryHex);

      this.glowSpriteA.material.map = this.glowTexA;
      this.glowSpriteB.material.map = this.glowTexB;
      this.raysMesh.material.map = this.raysTex;
      this.glowSpriteA.material.needsUpdate = true;
      this.glowSpriteB.material.needsUpdate = true;
      this.raysMesh.material.needsUpdate = true;

      const cA = new THREE.Color(cols.primary);
      const cB = new THREE.Color(cols.secondary);
      const cW = new THREE.Color(0xffffff);
      for (const s of this.sparks) {
        s.sprite.material.color.copy(s.kind === 0 ? cB : s.kind === 1 ? cA : cW);
      }
    }

    applyConfig(partial, forceRefresh) {
      const prevDesign = this.config.design;
      const prevMood = this.config.mood;
      const prevPack = this.config.fishPack;
      Object.assign(this.config, partial || {});

      if (
        forceRefresh ||
        (partial && (partial.design !== undefined && partial.design !== prevDesign)) ||
        (partial && (partial.mood !== undefined && partial.mood !== prevMood))
      ) {
        this._refreshVisualPalette();
      }
      if (forceRefresh || (partial && partial.fishPack !== undefined && partial.fishPack !== prevPack)) {
        this._refreshFishItPack();
      }

      const g = Math.max(0, Number(this.config.glow) || 0);
      this.glowSpriteA.material.opacity = Math.min(1, 0.72 * g);
      this.glowSpriteB.material.opacity = Math.min(1, 0.68 * g);
      this.raysMesh.material.opacity = Math.min(1, 0.60 * g);
      this.glowSpriteA.visible = g > 0.02;
      this.glowSpriteB.visible = g > 0.02;

      this.emblemUniforms.uGlossEnabled.value = this.config.glossSweep ? 1.0 : 0.0;
      this.raysMesh.visible = !!this.config.showRays && g > 0.02;
      this.ringsGroup.visible = !!this.config.showRings;
      this.bubblesGroup.visible = !!this.config.showBubbles;
      this.livePillGroup.visible = !!this.config.showLivePill;
      if (this.fishGroup) this.fishGroup.visible = !!this.config.showFishIt;

      this._lastPillRedraw = -1;
    }

    setCanvasBackground(mode) {
      this.config.bgMode = mode;
      if (mode === 'green') this.renderer.setClearColor(0x00ff00, 1);
      else if (mode === 'dark-solid') this.renderer.setClearColor(0x060b18, 1);
      else this.renderer.setClearColor(0x000000, 0);
    }

    resetPhase() {
      this.elapsed = 0;
      this._lastAutoBurstCycle = -1;
    }

    _handleResize() {
      if (this.disposed) return;
      const w = Math.max(1, this.container.clientWidth || window.innerWidth);
      const h = Math.max(1, this.container.clientHeight || window.innerHeight);
      const aspect = w / h;
      this.camera.aspect = aspect;

      const vFovRad = (this.camera.fov * Math.PI) / 180;
      const halfTanV = Math.tan(vFovRad / 2);
      const halfTanH = halfTanV * aspect;

      const reqHalfW = 3.65;
      const reqHalfH = 3.55;
      const distV = reqHalfH / halfTanV;
      const distH = reqHalfW / halfTanH;

      this.camera.position.z = Math.max(11.4, distV, distH);
      this.camera.position.y = this.config.showLivePill ? -0.18 : 0.02;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    }

    _smoothStep(x) {
      const t = Math.max(0, Math.min(1, x));
      return t * t * t * (t * (t * 6 - 15) + 10);
    }

    _loop() {
      if (this.disposed) return;
      this._rafId = requestAnimationFrame(this._animate);

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const speed = Math.max(0.2, Number(this.config.speed) || 1.0);
      this.elapsed += dt * speed;
      const t = this.elapsed;

      // Update shader time & Live2D puppet rig (eye blinking, head nod/tilt, golden rod flex!)
      this.emblemUniforms.uTime.value = t;

      // Snappy, natural anime/human eye blink (~0.17s fast blink every 4.6s, optional toggle!)
      let blinkAmt = 0;
      if (this.config.enableBlink) {
        const blinkCycle = t % 4.6;
        if (blinkCycle < 0.065) {
          // Fast snap shut (65ms)
          const u = blinkCycle / 0.065;
          blinkAmt = u * u;
        } else if (blinkCycle < 0.095) {
          // Brief natural hold closed (30ms)
          blinkAmt = 1.0;
        } else if (blinkCycle < 0.175) {
          // Smooth quick reopen (80ms)
          const u = (blinkCycle - 0.095) / 0.080;
          blinkAmt = 1.0 - u * (2.0 - u);
        }
      }
      this.emblemUniforms.uBlink.value = Math.max(0, Math.min(1, blinkAmt));

      // Expressive head nod/tilt + golden fishing rod casting/pulling motion!
      const rodTug = Math.sin(t * 2.4) * 0.45 + Math.sin(t * 6.8) * 0.16 + this._burstEnergy * 1.15;
      this.emblemUniforms.uHeadTilt.value = Math.sin(t * 1.85) * 0.075 + this._burstEnergy * 0.09;
      this.emblemUniforms.uHeadNod.value = Math.sin(t * 2.6 + 0.5) * 0.055 + this._burstEnergy * 0.08;
      this.emblemUniforms.uRodFlex.value = rodTug;

      // Decay burst flash energy
      if (this._burstEnergy > 0.001) {
        this._burstEnergy = Math.max(0, this._burstEnergy - dt * 1.65);
      }
      this.emblemUniforms.uBurstFlash.value = this._burstEnergy;

      // Hero 3D Motion Choreography
      const anim = this.config.animation;
      const tiltMul = Number(this.config.tiltStrength) || 1.0;
      let rotY = 0;
      let rotX = 0;
      let rotZ = 0;
      let posY = 0;
      let scaleX = 1.0;
      let scaleY = 1.0;

      if (anim === 'spin') {
        rotY = (t / 7.5) * Math.PI * 2;
        rotX = Math.sin(t * 1.2) * 0.12 * tiltMul;
        posY = Math.sin(t * 1.6) * 0.16;
      } else if (anim === 'bouncy') {
        const b = Math.abs(Math.sin(t * 2.5));
        const squash = Math.sin(t * 5.0) * 0.04;
        posY = b * 0.28 - 0.10;
        scaleX = 1.0 - squash;
        scaleY = 1.0 + squash;
        rotY = Math.sin(t * 1.35) * 0.28 * tiltMul;
        rotZ = Math.sin(t * 2.5) * 0.045;
      } else if (anim === 'strike-loop') {
        // 8-second dynamic fishing-live loop: smooth 3D float + joyful strike bounce & burst at 5.8s!
        const loopDur = 8.0;
        const cycleIdx = Math.floor(t / loopDur);
        const phase = t % loopDur;
        rotY = Math.sin((phase / loopDur) * Math.PI * 2) * 0.26 * tiltMul;
        rotX = Math.sin((phase / loopDur) * Math.PI * 2 + 0.7) * 0.11 * tiltMul;
        rotZ = Math.sin((phase / loopDur) * Math.PI * 2) * 0.03;
        posY = Math.sin((phase / loopDur) * Math.PI * 4) * 0.14;

        if (phase > 5.7 && this._lastAutoBurstCycle !== cycleIdx) {
          this._lastAutoBurstCycle = cycleIdx;
          this.triggerBurst();
        }
        if (phase > 5.7 && phase < 7.6) {
          const u = (phase - 5.7) / 1.9;
          const jump = Math.sin(u * Math.PI);
          posY += jump * 0.26;
          scaleX = 1.0 + Math.sin(u * Math.PI * 2) * 0.055;
          scaleY = 1.0 - Math.sin(u * Math.PI * 2) * 0.045;
          rotY += this._smoothStep(u) * Math.PI * 2;
        }
      } else {
        // 'float' — Smooth, calm 3D perspective sway (always crystal readable)
        rotY = Math.sin(t * 0.9) * 0.28 * tiltMul;
        rotX = Math.sin(t * 0.68 + 0.8) * 0.12 * tiltMul;
        rotZ = Math.sin(t * 0.52) * 0.028;
        posY = Math.sin(t * 1.45) * 0.16;
      }

      // Extra joyful bounce when manual Trigger Burst is pressed!
      if (this._burstEnergy > 0.01) {
        const pop = Math.sin(this._burstEnergy * Math.PI) * 0.11;
        scaleX += pop;
        scaleY += pop;
        posY += pop * 0.8;
      }

      const baseScale = Math.max(0.35, Number(this.config.scale) || 1.0);
      this.rootGroup.scale.set(baseScale * scaleX, baseScale * scaleY, baseScale);
      this.heroGroup.rotation.set(rotX, rotY, rotZ);
      this.heroGroup.position.y = posY;
      this.emblemUniforms.uTiltX.value = Math.sin(rotY);

      // Animate 4 Living Swimming & Leaping Official Fish It! Fishes!
      if (this.fishGroup && this.fishGroup.visible) {
        const fScale = Math.max(0.45, Number(this.config.fishScale) || 1.0);
        const burstJump = Math.sin(this._burstEnergy * Math.PI) * 0.42;
        for (const sw of this.fishSwimmers) {
          const sl = sw.slot;
          sw.uniforms.uTime.value = t;
          sw.uniforms.uBurst.value = this._burstEnergy;

          // Smooth curved leap arc + gentle horizontal swim sway
          const arcPhase = t * 2.25 + sl.phase;
          const leapY = Math.sin(arcPhase) * sl.jumpAmp + burstJump;
          const driftX = Math.cos(arcPhase * 0.85) * sl.swayX;
          const depthZ = Math.sin(arcPhase * 0.7) * 0.18;

          sw.holder.position.set(sl.x + driftX, sl.y + leapY, sl.z + depthZ);
          // Pitch nose upward when leaping up, dip slightly when diving down!
          const pitch = Math.cos(arcPhase) * 0.22 * (-sl.flipX);
          sw.holder.rotation.set(Math.sin(t * 1.9 + sl.phase) * 0.14, Math.cos(t * 1.6 + sl.phase) * 0.22, pitch);
          sw.mesh.scale.set(sl.size * fScale * sl.flipX, sl.size * fScale, 1);
          sw.glowSp.scale.set(1.55 * fScale, 1.55 * fScale, 1);
          sw.glowSp.material.opacity = Math.min(1, (0.48 + this._burstEnergy * 0.35) * (Number(this.config.glow) || 1));
        }
      }

      // Animate Rotating God-Rays & Glow Halos
      if (this.raysMesh.visible) {
        this.raysMesh.rotation.z = t * 0.16;
        const rPulse = 0.94 + 0.08 * Math.sin(t * 1.8) + this._burstEnergy * 0.22;
        this.raysMesh.scale.set(rPulse, rPulse, 1);
      }

      // Animate 3D Orbiting Crystal/Gold Rings
      if (this.ringsGroup.visible) {
        this.ring1.rotation.z = t * 0.55;
        this.ring1.rotation.x = 1.24 + Math.sin(t * 0.7) * 0.08;
        this.ring2.rotation.z = -t * 0.44;
        this.ring2.rotation.x = -1.26 + Math.cos(t * 0.65) * 0.08;
      }

      // Animate 3D Foreground & Background Crystal Bubbles + Twinkling Stars
      if (this.bubblesGroup.visible) {
        for (const b of this.bubbles) {
          b.y += dt * speed * b.speed;
          if (b.y > 3.2) b.y = -3.1;
          b.sprite.position.set(
            b.baseX + Math.sin(t * 1.8 + b.phase) * b.sway,
            b.y,
            b.z
          );
        }
        for (const s of this.sparks) {
          const tw = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase), 2);
          s.sprite.scale.set(s.baseSize * tw, s.baseSize * tw, 1);
          s.sprite.material.opacity = 0.3 + 0.7 * tw;
          s.sprite.position.y = s.baseY + Math.sin(t * 1.2 + s.phase) * 0.12;
        }
      }

      // Animate Strike / Gift Burst Physics Particles
      for (const p of this.burstItems) {
        if (p.life > 0) {
          p.life -= dt;
          if (p.life <= 0) {
            p.sprite.visible = false;
          } else {
            p.vy -= 4.2 * dt; // subtle gravity arc
            p.sprite.position.x += p.vx * dt;
            p.sprite.position.y += p.vy * dt;
            p.sprite.position.z += p.vz * dt;
            const norm = p.life / p.maxLife;
            p.sprite.material.opacity = norm;
            const sc = p.size * (0.4 + 0.8 * norm);
            p.sprite.scale.set(sc, sc, 1);
          }
        }
      }

      // Animate curved 3D ribbon wave & refresh dynamic lower text (~30fps for buttery smooth wave & marquee!)
      if (this.livePillGroup.visible) {
        const offsetY = Number(this.config.pillOffsetY) || 0;
        const baseY = -2.16 + offsetY;
        this.livePillGroup.position.y = baseY + Math.sin(t * 2.2 - 0.8) * 0.035;

        // Apply gentle smile-arc curvature matching BOBO HU + silky flowing water-ribbon wave!
        const posAttr = this.pillGeo.attributes.position;
        const base = this.pillBasePositions;
        const isRibbon = this.config.pillStyle === 'ribbon' || this.config.pillStyle === 'glow-text';
        const archAmt = isRibbon ? 0.042 : 0.022;
        const waveAmt = isRibbon ? 0.048 : 0.022;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = base[i * 3];
          const by = base[i * 3 + 1];
          // Smile curve (center dips gently matching BOBO HU letters) + flowing wave z-ripple
          const smileY = by + (bx * bx) * archAmt;
          const rippleZ = Math.sin(bx * 1.45 - t * 3.1) * waveAmt + (1.0 - (bx * bx) * 0.14) * 0.14;
          posAttr.setXYZ(i, bx, smileY, rippleZ);
        }
        posAttr.needsUpdate = true;

        if (this._lastPillRedraw < 0 || t - this._lastPillRedraw >= 0.032) {
          this._lastPillRedraw = t;
          const design = this._getDesign();
          const cols = this._getActiveColors();
          let activeText = this.config.subtitle;
          let transitionAlpha = 1.0;

          if (this.config.rotateSubtitles && Array.isArray(this.config.subtitlesList) && this.config.subtitlesList.length > 0) {
            const period = 4.2;
            const idx = Math.floor(t / period) % this.config.subtitlesList.length;
            const localP = (t % period) / period;
            activeText = this.config.subtitlesList[idx];
            // Silky fade-in & fade-out transition between rotating phrases
            if (localP < 0.10) transitionAlpha = localP / 0.10;
            else if (localP > 0.90) transitionAlpha = (1.0 - localP) / 0.10;
          }

          const fullMarquee =
            this.config.rotateSubtitles && Array.isArray(this.config.subtitlesList)
              ? this.config.subtitlesList.join('   ✦   ')
              : activeText;

          this.pillCanvas.draw(
            activeText,
            design,
            cols.primaryHex,
            cols.secondaryHex,
            t,
            this.config.pillStyle,
            Math.max(0, Math.min(1, transitionAlpha)),
            fullMarquee
          );
        }
      }

      this.renderer.render(this.scene, this.camera);
    }

    // =========================================================================
    // 4. BUILT-IN 60 FPS WEBM TRANSPARENT VIDEO RECORDER
    // =========================================================================
    startRecording(options) {
      if (this.recording) return Promise.reject(new Error('Sedang merekam...'));
      const opts = Object.assign(
        {
          durationMs: 8000,
          bgMode: 'transparent',
          fps: 60,
          bitrate: 9000000,
          onProgress: null,
          onStop: null,
        },
        options || {}
      );

      if (typeof MediaRecorder === 'undefined' || !this.renderer.domElement.captureStream) {
        return Promise.reject(new Error('Browser ini tidak mendukung MediaRecorder. Gunakan Chrome atau Edge terbaru.'));
      }

      const prevBg = this.config.bgMode;
      this.setCanvasBackground(opts.bgMode);
      if (opts.durationMs === 8000) this.resetPhase();

      const stream = this.renderer.domElement.captureStream(opts.fps);
      const mimes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      let chosenMime = '';
      for (const m of mimes) {
        if (MediaRecorder.isTypeSupported(m)) {
          chosenMime = m;
          break;
        }
      }

      this.recordedChunks = [];
      const recOpts = { videoBitsPerSecond: opts.bitrate };
      if (chosenMime) recOpts.mimeType = chosenMime;

      const recorder = new MediaRecorder(stream, recOpts);
      this.mediaRecorder = recorder;
      this.recording = true;

      return new Promise((resolve, reject) => {
        const startTime = performance.now();
        let progressTimer = null;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data);
        };
        recorder.onerror = (err) => {
          this.recording = false;
          if (progressTimer) clearInterval(progressTimer);
          this.setCanvasBackground(prevBg);
          reject(err);
        };
        recorder.onstop = () => {
          this.recording = false;
          if (progressTimer) clearInterval(progressTimer);
          this.setCanvasBackground(prevBg);

          const blob = new Blob(this.recordedChunks, { type: chosenMime || 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          a.href = url;
          a.download = `bobo-hu-cgi-${this.config.design}-${opts.bgMode}-${stamp}.webm`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);

          if (opts.onStop) opts.onStop(blob);
          resolve(blob);
        };

        recorder.start(100);

        if (opts.durationMs > 0) {
          progressTimer = setInterval(() => {
            const elapsedMs = performance.now() - startTime;
            const pct = Math.min(100, (elapsedMs / opts.durationMs) * 100);
            if (opts.onProgress) opts.onProgress(pct, elapsedMs);
            if (elapsedMs >= opts.durationMs && this.recording) this.stopRecording();
          }, 80);
        } else if (opts.onProgress) {
          progressTimer = setInterval(() => {
            opts.onProgress(null, performance.now() - startTime);
          }, 150);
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
      window.removeEventListener('resize', this._onResize);
      if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
      this.renderer.dispose();
    }
  }

  // =========================================================================
  // 5. STORAGE & URL QUERY HELPERS
  // =========================================================================

  const STORAGE_KEY = 'bobo_hu_fishit_secret_cfg_v5';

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
    if (p.get('fish') === '0') out.showFishIt = false;
    if (p.get('fishScale')) out.fishScale = parseFloat(p.get('fishScale'));
    if (p.get('design') && CGI_DESIGNS[p.get('design')]) out.design = p.get('design');
    if (p.get('mood') && AURA_MOODS[p.get('mood')]) out.mood = p.get('mood');
    if (p.get('anim')) out.animation = p.get('anim');
    if (p.get('speed')) out.speed = parseFloat(p.get('speed'));
    if (p.get('scale')) out.scale = parseFloat(p.get('scale'));
    if (p.get('glow')) out.glow = parseFloat(p.get('glow'));
    if (p.get('sub')) {
      out.subtitle = p.get('sub');
      out.rotateSubtitles = false;
    }
    if (p.get('rotate') === '0') out.rotateSubtitles = false;
    if (p.get('rotate') === '1') out.rotateSubtitles = true;
    if (p.get('pill') === '0') out.showLivePill = false;
    if (p.get('pillStyle')) out.pillStyle = p.get('pillStyle');
    if (p.get('pillY')) out.pillOffsetY = parseFloat(p.get('pillY'));
    if (p.get('rays') === '0') out.showRays = false;
    if (p.get('rings') === '0') out.showRings = false;
    if (p.get('bubbles') === '0') out.showBubbles = false;
    if (p.get('gloss') === '0') out.glossSweep = false;
    if (p.get('blink') === '0') out.enableBlink = false;
    return out;
  }

  function buildObsQueryString(cfg) {
    const p = new URLSearchParams();
    p.set('obs', '1');
    p.set('design', cfg.design);
    if (cfg.fishPack) p.set('fishPack', cfg.fishPack);
    if (!cfg.showFishIt) p.set('fish', '0');
    if (cfg.fishScale) p.set('fishScale', String(Number(cfg.fishScale).toFixed(2)));
    p.set('mood', cfg.mood);
    p.set('anim', cfg.animation);
    p.set('speed', String(Number(cfg.speed).toFixed(2)));
    p.set('scale', String(Number(cfg.scale).toFixed(2)));
    p.set('glow', String(Number(cfg.glow).toFixed(2)));
    if (!cfg.rotateSubtitles && cfg.subtitle) p.set('sub', cfg.subtitle);
    p.set('rotate', cfg.rotateSubtitles ? '1' : '0');
    if (!cfg.showLivePill) p.set('pill', '0');
    if (cfg.pillStyle) p.set('pillStyle', cfg.pillStyle);
    if (cfg.pillOffsetY) p.set('pillY', String(Number(cfg.pillOffsetY).toFixed(2)));
    if (!cfg.showRays) p.set('rays', '0');
    if (!cfg.showRings) p.set('rings', '0');
    if (!cfg.showBubbles) p.set('bubbles', '0');
    if (!cfg.glossSweep) p.set('gloss', '0');
    if (!cfg.enableBlink) p.set('blink', '0');
    return '?' + p.toString();
  }

  global.BoboHuCGI = {
    BoboHuCGIOverlay,
    CGI_DESIGNS,
    FISHIT_PACKS,
    AURA_MOODS,
    DEFAULT_CONFIG,
    loadSavedConfig,
    saveConfig,
    parseQueryConfig,
    buildObsQueryString,
  };
})(window);
