(function () {
  'use strict';

  const D = window.FISHING_DATA;
  const U = D.helpers;
  const CFG = D.CONFIG;
  const T = CFG.TIMING;
  const TAU = Math.PI * 2;
  const clamp = U.clamp;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function hexToRgba(hex, alpha) {
    const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    if (!match) return hex;
    return 'rgba(' + parseInt(match[1], 16) + ',' + parseInt(match[2], 16) + ',' + parseInt(match[3], 16) + ',' + alpha + ')';
  }

  function seeded(index, seed) {
    const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawSparkle(ctx, x, y, radius, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.quadraticCurveTo(x + radius * 0.18, y - radius * 0.18, x + radius, y);
    ctx.quadraticCurveTo(x + radius * 0.18, y + radius * 0.18, x, y + radius);
    ctx.quadraticCurveTo(x - radius * 0.18, y + radius * 0.18, x - radius, y);
    ctx.quadraticCurveTo(x - radius * 0.18, y - radius * 0.18, x, y - radius);
    ctx.fill();
    ctx.restore();
  }

  function makePixelSpriteCanvas(rects, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    rects.forEach(function (rect) {
      ctx.globalAlpha = rect.opacity == null ? 1 : rect.opacity;
      ctx.fillStyle = rect.color;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    });
    ctx.globalAlpha = 1;
    return canvas;
  }

  function quadPoint(p0, cp, p1, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * cp.x + t * t * p1.x,
      y: inv * inv * p0.y + 2 * inv * t * cp.y + t * t * p1.y
    };
  }

  const SCENE_PALETTES = {
    day: {
      sky: ['#4d9fcb', '#8fd1e2', '#f8e7bb', '#ffd79f'],
      sunColor: '#fff3c7',
      sunGlow: ['rgba(255, 238, 174, 0.92)', 'rgba(255, 221, 140, 0.34)', 'rgba(255, 221, 140, 0)'],
      cloudColor: '#ffffff',
      cloudOpacity: 1,
      showBirds: true,
      birdColor: 'rgba(37, 83, 95, 0.38)',
      mountainFar: ['rgba(111, 163, 174, 0.92)', 'rgba(158, 197, 191, 0.66)'],
      snow: 'rgba(255, 248, 224, 0.78)',
      mountainNear: ['#4f8384', '#3b6962'],
      shoreTreeA: 'rgba(37, 82, 70, 0.94)',
      shoreTreeB: 'rgba(31, 70, 61, 0.95)',
      shoreGround: '#315d50',
      houseWall: '#ead6b4',
      houseRoof: '#b35e3a',
      houseDoor: '#6e4a32',
      houseWindow: '#ffd675',
      houseWindowStroke: 'rgba(255, 229, 166, 0.9)',
      houseWindowGlow: null,
      water: ['#329fb2', '#17788f', '#0c4d66', '#082f46'],
      rayStart: 'rgba(176, 234, 222, 0.105)',
      rayEnd: 'rgba(176, 234, 222, 0)',
      bed: ['rgba(18, 64, 72, 0.1)', 'rgba(18, 63, 67, 0.78)', 'rgba(6, 31, 43, 1)'],
      stoneA: 'rgba(21, 64, 71, 0.92)',
      stoneB: 'rgba(32, 80, 82, 0.8)',
      stoneHighlight: 'rgba(112, 157, 149, 0.2)',
      plantStroke: 'rgba(26, 94, 81, 0.85)',
      plantLeafA: 'rgba(38, 120, 97, 0.82)',
      plantLeafB: 'rgba(29, 101, 88, 0.78)',
      plantGlow: null,
      bubbleFill: 'rgba(210, 247, 240, 0.44)',
      bubbleStroke: 'rgba(226, 251, 247, 0.65)',
      reflectionRGB: '255, 222, 150',
      waveRGB: '226, 250, 244',
      waveAlphaA: 0.22,
      waveAlphaB: 0.1,
      padFill: 'rgba(52, 124, 81, 0.9)',
      lotus: '#ffcfcb',
      rippleRGB: '224, 250, 243',
      boatReflection: 'rgba(2, 25, 35, 0.25)'
    },
    night: {
      sky: ['#061326', '#122a56', '#33406f', '#6f4e78'],
      sunColor: '#f8f1d8',
      sunGlow: ['rgba(211, 229, 255, 0.85)', 'rgba(139, 177, 255, 0.24)', 'rgba(139, 177, 255, 0)'],
      cloudColor: '#91a8df',
      cloudOpacity: 0.45,
      showBirds: false,
      birdColor: 'rgba(190, 210, 255, 0.25)',
      mountainFar: ['rgba(27, 43, 82, 0.95)', 'rgba(58, 72, 120, 0.75)'],
      snow: 'rgba(190, 216, 255, 0.72)',
      mountainNear: ['#1a2a4c', '#121d37'],
      shoreTreeA: 'rgba(9, 28, 37, 0.96)',
      shoreTreeB: 'rgba(7, 22, 30, 0.97)',
      shoreGround: '#0e2333',
      houseWall: '#6f7b96',
      houseRoof: '#5c344b',
      houseDoor: '#261d2e',
      houseWindow: '#ffe39b',
      houseWindowStroke: 'rgba(255, 227, 155, 0.85)',
      houseWindowGlow: 'rgba(255, 213, 120, 0.9)',
      water: ['#1a4a73', '#10325a', '#0a1f43', '#050f28'],
      rayStart: 'rgba(160, 210, 255, 0.11)',
      rayEnd: 'rgba(160, 210, 255, 0)',
      bed: ['rgba(10, 36, 66, 0.1)', 'rgba(8, 23, 49, 0.82)', 'rgba(2, 8, 22, 1)'],
      stoneA: 'rgba(12, 34, 58, 0.92)',
      stoneB: 'rgba(20, 48, 78, 0.8)',
      stoneHighlight: 'rgba(120, 170, 214, 0.24)',
      plantStroke: 'rgba(26, 112, 118, 0.88)',
      plantLeafA: 'rgba(46, 158, 148, 0.82)',
      plantLeafB: 'rgba(36, 120, 132, 0.78)',
      plantGlow: 'rgba(95, 255, 225, 0.55)',
      bubbleFill: 'rgba(180, 225, 255, 0.42)',
      bubbleStroke: 'rgba(205, 236, 255, 0.7)',
      reflectionRGB: '184, 220, 255',
      waveRGB: '206, 229, 255',
      waveAlphaA: 0.18,
      waveAlphaB: 0.08,
      padFill: 'rgba(30, 92, 82, 0.92)',
      lotus: '#e8d9ff',
      rippleRGB: '200, 230, 255',
      boatReflection: 'rgba(1, 14, 28, 0.32)'
    },
    abyss: {
      sky: ['#050817', '#0b1f3a', '#24215f', '#593577'],
      sunColor: '#f1e8ff',
      sunGlow: ['rgba(190, 160, 255, 0.85)', 'rgba(110, 180, 255, 0.24)', 'rgba(110, 180, 255, 0)'],
      cloudColor: '#7d79b9',
      cloudOpacity: 0.32,
      showBirds: false,
      birdColor: 'rgba(190, 210, 255, 0.25)',
      mountainFar: ['rgba(19, 27, 64, 0.95)', 'rgba(48, 47, 104, 0.75)'],
      snow: 'rgba(205, 213, 255, 0.72)',
      mountainNear: ['#151c40', '#0c102b'],
      shoreTreeA: 'rgba(6, 22, 34, 0.96)',
      shoreTreeB: 'rgba(5, 18, 28, 0.97)',
      shoreGround: '#0a1d2d',
      houseWall: '#67708e',
      houseRoof: '#4b2d54',
      houseDoor: '#1f1a2d',
      houseWindow: '#ffe6a8',
      houseWindowStroke: 'rgba(255, 230, 168, 0.85)',
      houseWindowGlow: 'rgba(255, 214, 130, 0.95)',
      water: ['#164371', '#0d2a5a', '#07183d', '#020b22'],
      rayStart: 'rgba(180, 160, 255, 0.13)',
      rayEnd: 'rgba(180, 160, 255, 0)',
      bed: ['rgba(8, 25, 65, 0.1)', 'rgba(6, 15, 45, 0.85)', 'rgba(1, 4, 18, 1)'],
      stoneA: 'rgba(9, 25, 58, 0.92)',
      stoneB: 'rgba(15, 36, 76, 0.8)',
      stoneHighlight: 'rgba(160, 140, 255, 0.26)',
      plantStroke: 'rgba(54, 96, 160, 0.88)',
      plantLeafA: 'rgba(60, 146, 170, 0.82)',
      plantLeafB: 'rgba(48, 110, 165, 0.78)',
      plantGlow: 'rgba(170, 130, 255, 0.58)',
      bubbleFill: 'rgba(180, 210, 255, 0.42)',
      bubbleStroke: 'rgba(205, 225, 255, 0.7)',
      reflectionRGB: '170, 200, 255',
      waveRGB: '200, 210, 255',
      waveAlphaA: 0.18,
      waveAlphaB: 0.08,
      padFill: 'rgba(28, 82, 100, 0.92)',
      lotus: '#e2d4ff',
      rippleRGB: '200, 220, 255',
      boatReflection: 'rgba(1, 10, 28, 0.35)'
    }
  };

  class LakeScene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.w = 0;
      this.h = 0;
      this.dpr = 1;
      this.clock = 0;
      this.lastTs = 0;
      this.mode = 'idle';
      this.targetFish = null;
      this.nextFishId = 1;
      this.pond = [];
      this.fishCount = clamp(Number(CFG.FISH_COUNT) || CFG.FISH_COUNT_MIN, CFG.FISH_COUNT_MIN, CFG.FISH_COUNT_MAX);
      this.rodLevel = 1;
      this.lineLevel = 1;
      this.baitLevel = 1;
      this.cast = { targetRatio: 0.63, startWall: 0, duration: T.castMs };
      this.ripples = [];
      this.sparkles = [];
      this.sceneId = 'lake';
      this.sceneConfig = D.SCENE_BY_ID.lake;
      this.sceneTheme = 'day';
      this.palette = SCENE_PALETTES.day;
      this.characterSkin = D.CHARACTER_SKINS[0];
      this.boatSkin = D.BOAT_SKINS[0];
      this.limitedRod = false;
      this.pixelSprites = {};

      this.stars = [];
      for (let i = 0; i < 68; i += 1) {
        this.stars.push({
          x: seeded(i, 11.3),
          y: 0.06 + seeded(i, 27.1) * 0.8,
          r: 0.6 + seeded(i, 37.9) * 1.5,
          phase: seeded(i, 53.7) * TAU,
          speed: 0.5 + seeded(i, 71.3) * 1.4,
          big: i % 13 === 0
        });
      }

      this.cloudDefs = [
        { x: 0.08, y: 0.2, scale: 1.05, speed: 0.0032, alpha: 0.82 },
        { x: 0.37, y: 0.12, scale: 0.72, speed: 0.0044, alpha: 0.6 },
        { x: 0.62, y: 0.25, scale: 0.9, speed: 0.0026, alpha: 0.52 },
        { x: 0.9, y: 0.1, scale: 0.62, speed: 0.0048, alpha: 0.48 }
      ];

      this.ambientBubbles = [];
      for (let i = 0; i < 16; i += 1) {
        this.ambientBubbles.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.4 + Math.random() * 2.2,
          speed: 0.018 + Math.random() * 0.035,
          wobble: Math.random() * TAU
        });
      }

      for (let i = 0; i < this.fishCount; i += 1) {
        this.spawnFish(false);
      }

      this.handleResize = this.handleResize.bind(this);
      this.loop = this.loop.bind(this);
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(this.handleResize);
        this.resizeObserver.observe(canvas);
      }
      window.addEventListener('resize', this.handleResize);
      this.handleResize();
      requestAnimationFrame(this.loop);
    }

    handleResize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(rect.width * dpr);
      const pixelHeight = Math.round(rect.height * dpr);
      if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
        this.canvas.width = pixelWidth;
        this.canvas.height = pixelHeight;
      }
      this.w = rect.width;
      this.h = rect.height;
      this.dpr = dpr;
    }

    setGear(rodLevel, lineLevel, baitLevel) {
      this.rodLevel = clamp(Number(rodLevel) || 1, 1, D.CONFIG.LEVEL_COUNT);
      this.lineLevel = clamp(Number(lineLevel) || 1, 1, D.CONFIG.LEVEL_COUNT);
      this.baitLevel = clamp(Number(baitLevel) || 1, 1, D.CONFIG.LEVEL_COUNT);
    }

    setLimitedRod(active) {
      this.limitedRod = active === true;
    }

    setFishCount(count) {
      const next = clamp(Math.round(Number(count) || CFG.FISH_COUNT), CFG.FISH_COUNT_MIN, CFG.FISH_COUNT_MAX);
      this.fishCount = next;
      if (this.pond.length > next) {
        for (let i = this.pond.length - 1; i >= 0 && this.pond.length > next; i -= 1) {
          if (this.pond[i] !== this.targetFish) this.pond.splice(i, 1);
        }
      }
      while (this.pond.length < next) {
        this.spawnFish(Math.random() < 0.5 ? -1 : 1);
      }
      return next;
    }

    setScene(sceneId, rebuildPond) {
      const config = D.SCENE_BY_ID[sceneId] || D.SCENE_BY_ID.lake;
      this.sceneId = config.id;
      this.sceneConfig = config;
      this.sceneTheme = config.theme === 'day' ? 'day' : 'night';
      this.palette = SCENE_PALETTES[config.theme] || SCENE_PALETTES[this.sceneTheme] || SCENE_PALETTES.day;
      if (rebuildPond) {
        this.targetFish = null;
        this.pond = [];
        this.ripples = [];
        this.sparkles = [];
        for (let i = 0; i < this.fishCount; i += 1) {
          this.spawnFish(false);
        }
      }
    }

    setSkins(characterSkinId, boatSkinId) {
      this.characterSkin = D.CHARACTER_SKIN_BY_ID[characterSkinId] || D.CHARACTER_SKINS[0];
      this.boatSkin = D.BOAT_SKIN_BY_ID[boatSkinId] || D.BOAT_SKINS[0];
    }

    isMinecraftCombo() {
      return !!(this.characterSkin && this.boatSkin
        && this.characterSkin.id === 'steve' && this.boatSkin.id === 'oakboat');
    }

    setMode(mode) {
      const previous = this.mode;
      this.mode = mode;
      if (mode === 'waiting' && previous === 'casting') {
        this.addRipple(this.cast.targetRatio, 0.9);
      }
      if (mode === 'bite') {
        this.addRipple(this.cast.targetRatio, 1.35);
      }
    }

    addRipple(xRatio, power) {
      this.ripples.push({
        x: xRatio,
        start: this.clock,
        duration: 1.45,
        power: power || 1
      });
      if (this.ripples.length > 8) this.ripples.shift();
    }

    addSparkles(xRatio, yRatio, color) {
      for (let i = 0; i < 14; i += 1) {
        const angle = Math.random() * TAU;
        const speed = 0.04 + Math.random() * 0.09;
        this.sparkles.push({
          x: xRatio + (Math.random() - 0.5) * 0.02,
          y: yRatio + (Math.random() - 0.5) * 0.03,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.04,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.55,
          size: 1.8 + Math.random() * 2.4,
          color: color || '#fff0a8'
        });
      }
      if (this.sparkles.length > 80) this.sparkles.splice(0, this.sparkles.length - 80);
    }

    pickSpecies() {
      const total = D.SPECIES.reduce((sum, species) => sum + U.sceneSpeciesWeight(species, this.sceneId), 0);
      let roll = Math.random() * total;
      for (let i = 0; i < D.SPECIES.length; i += 1) {
        roll -= U.sceneSpeciesWeight(D.SPECIES[i], this.sceneId);
        if (roll <= 0) return D.SPECIES[i];
      }
      return D.SPECIES[0];
    }

    spawnFish(fromEdge) {
      const species = this.pickSpecies();
      const baseWeight = U.rollWeight(species);
      const weight = U.sceneFishWeight(species, baseWeight, this.sceneId);
      const heavyFactor = clamp(Math.cbrt(weight) * 0.1, 0, 0.42);
      const speed = (0.027 + Math.random() * 0.034) * (1.12 - heavyFactor);
      const startEdge = fromEdge || (Math.random() < 0.5 ? -1 : 1);
      const fish = {
        id: this.nextFishId,
        species: species,
        weight: weight,
        value: U.fishValue(species, weight),
        x: fromEdge ? (startEdge > 0 ? 0.92 : 0.08) : 0.08 + Math.random() * 0.84,
        y: 0.14 + Math.random() * 0.73,
        dir: fromEdge ? (startEdge > 0 ? -1 : 1) : (Math.random() < 0.5 ? -1 : 1),
        speed: speed,
        phase: Math.random() * TAU,
        sizeJitter: 0.93 + Math.random() * 0.14,
        markSeed: Math.random() * 100,
        target: false,
        fleeUntil: 0
      };
      this.nextFishId += 1;
      this.pond.push(fish);
      return fish;
    }

    getLayout() {
      const W = this.w || 1;
      const H = this.h || 1;
      const compact = W < 700;
      const s = clamp(Math.min(W / 940, H / (compact ? 500 : 520)), compact ? 0.6 : 0.7, 1.06);
      const surfaceY = Math.round(H * (compact ? 0.3 : 0.335));
      const waterH = Math.max(1, H - surfaceY);
      const boatX = W * 0.17;
      const bob = Math.sin(this.clock * 1.6) * 1.4 * s;
      const deckY = surfaceY - 12 * s + bob;
      const charX = boatX + 8 * s;
      const hand = { x: charX + 24 * s, y: deckY - 39 * s };
      const rodLen = 122 * s;
      const castX = clamp(W * this.cast.targetRatio, hand.x + 70 * s, W - 26);
      const hookY = surfaceY + waterH * 0.55;
      const fishScale = clamp(W / 900, 0.68, 1.08);
      return {
        W: W,
        H: H,
        compact: compact,
        s: s,
        surfaceY: surfaceY,
        waterH: waterH,
        boatX: boatX,
        bob: bob,
        deckY: deckY,
        charX: charX,
        hand: hand,
        rodLen: rodLen,
        castX: castX,
        hookY: hookY,
        fishScale: fishScale
      };
    }

    getCastProgress() {
      return clamp((performance.now() - this.cast.startWall) / this.cast.duration, 0, 1);
    }

    getRodAngle() {
      const idle = -0.7;
      if (this.mode === 'casting') {
        const p = this.getCastProgress();
        if (p < 0.24) return lerp(idle, -1.55, easeOutCubic(p / 0.24));
        if (p < 0.62) return lerp(-1.55, -0.22, easeInOutCubic((p - 0.24) / 0.38));
        return lerp(-0.22, idle, easeInOutCubic((p - 0.62) / 0.38));
      }
      if (this.mode === 'waiting') return idle + Math.sin(this.clock * 1.6) * 0.012;
      if (this.mode === 'bite') return -0.58 + Math.sin(this.clock * 24) * 0.022;
      if (this.mode === 'reeling') return -0.34 + Math.sin(this.clock * 16) * 0.035;
      if (this.mode === 'cooldown') return idle + Math.sin(this.clock * 2) * 0.02;
      return idle + Math.sin(this.clock * 1.6) * 0.01;
    }

    getRodBend() {
      if (this.mode === 'casting') {
        const p = this.getCastProgress();
        if (p < 0.24) return 0.03;
        if (p < 0.66) return 0.16;
        return 0.04;
      }
      if (this.mode === 'waiting') return 0.045 + Math.sin(this.clock * 2) * 0.008;
      if (this.mode === 'bite') return 0.18;
      if (this.mode === 'reeling') return 0.35;
      if (this.mode === 'cooldown') return 0.04;
      return 0.025;
    }

    getRodGeometry(L, angle, bend) {
      const dirX = Math.cos(angle);
      const dirY = Math.sin(angle);
      const hand = L.hand;
      const base = { x: hand.x - dirX * 16 * L.s, y: hand.y - dirY * 16 * L.s };
      const tip = { x: hand.x + dirX * L.rodLen, y: hand.y + dirY * L.rodLen };
      const normalX = -dirY;
      const normalY = dirX;
      const total = L.rodLen + 16 * L.s;
      const control = {
        x: (base.x + tip.x) / 2 + normalX * bend * total,
        y: (base.y + tip.y) / 2 + normalY * bend * total
      };
      return { base: base, tip: tip, control: control, hand: hand, angle: angle };
    }

    hookTargetPoint() {
      const L = this.getLayout();
      return {
        x: L.castX / L.W,
        y: clamp((L.hookY - L.surfaceY) / L.waterH, 0.05, 0.9)
      };
    }

    startCast() {
      if (!this.pond.length) this.spawnFish(false);
      if (this.targetFish) this.releaseTarget();
      const fish = this.pond[Math.floor(Math.random() * this.pond.length)];
      fish.target = true;
      fish.fleeUntil = 0;
      this.targetFish = fish;
      this.cast.targetRatio = 0.56 + Math.random() * 0.18;
      this.cast.startWall = performance.now();
      this.cast.duration = T.castMs;
      this.mode = 'casting';
      return fish;
    }

    releaseTarget() {
      const fish = this.targetFish;
      if (!fish) return;
      const hook = this.hookTargetPoint();
      fish.target = false;
      fish.fleeUntil = this.clock + 1.25;
      fish.dir = fish.x < hook.x ? -1 : 1;
      this.targetFish = null;
    }

    catchTarget() {
      const fish = this.targetFish;
      if (!fish) return null;
      fish.target = false;
      this.targetFish = null;
      this.pond = this.pond.filter(function (item) {
        return item !== fish;
      });
      const L = this.getLayout();
      this.addSparkles(L.castX / L.W, L.hookY / L.H, fish.species.glow || '#ffe9a1');
      while (this.pond.length < this.fishCount) {
        this.spawnFish(Math.random() < 0.5 ? -1 : 1);
      }
      return fish;
    }

    loop(ts) {
      if (!this.lastTs) this.lastTs = ts;
      let dt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      if (!Number.isFinite(dt) || dt < 0) dt = 0;
      dt = Math.min(dt, 0.06);
      this.clock += dt;
      this.update(dt);
      this.draw();
      requestAnimationFrame(this.loop);
    }

    update(dt) {
      const hook = this.hookTargetPoint();

      const now = this.clock;
      this.ripples = this.ripples.filter(function (ripple) {
        return now - ripple.start < ripple.duration;
      });

      this.sparkles = this.sparkles.filter(function (spark) {
        spark.life += dt;
        if (spark.life >= spark.maxLife) return false;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.vx *= 0.985;
        spark.vy += 0.085 * dt;
        return true;
      });

      for (let i = 0; i < this.ambientBubbles.length; i += 1) {
        const bubble = this.ambientBubbles[i];
        bubble.y -= bubble.speed * dt;
        if (bubble.y < 0.015) {
          bubble.y = 1.02;
          bubble.x = Math.random();
          bubble.r = 1.4 + Math.random() * 2.2;
          bubble.speed = 0.018 + Math.random() * 0.035;
        }
      }

      const fighting = this.mode === 'bite' || this.mode === 'reeling';
      for (let i = 0; i < this.pond.length; i += 1) {
        const fish = this.pond[i];
        if (fish === this.targetFish && fighting) {
          const follow = 1 - Math.exp(-dt * 5.1);
          const thrash = Math.sin(this.clock * 12.5 + fish.phase) * (this.mode === 'reeling' ? 0.012 : 0.0035);
          fish.x += (hook.x + thrash - fish.x) * follow;
          fish.y += (hook.y - fish.y) * follow;
          fish.dir = fish.x < hook.x ? 1 : -1;
        } else {
          let speed = fish.speed;
          if (this.clock < fish.fleeUntil) speed *= 2.6;
          fish.x += fish.dir * speed * dt;
          fish.y += Math.sin(this.clock * 0.7 + fish.phase) * 0.006 * dt;
          if (fish.x > 0.92) {
            fish.x = 0.92;
            fish.dir = -1;
          } else if (fish.x < 0.08) {
            fish.x = 0.08;
            fish.dir = 1;
          }
          if (fish.y < 0.1) fish.y = 0.1;
          if (fish.y > 0.9) fish.y = 0.9;
        }
      }
    }

    draw() {
      const ctx = this.ctx;
      if (!ctx || this.w < 8 || this.h < 8) return;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      const L = this.getLayout();
      const angle = this.getRodAngle();
      const bend = this.getRodBend();
      const rod = this.getRodGeometry(L, angle, bend);

      this.drawSky(ctx, L);
      this.drawMountains(ctx, L);
      this.drawShore(ctx, L);
      this.drawWater(ctx, L);
      this.drawBubbles(ctx, L);
      this.drawMotes(ctx, L);
      this.drawFishSchool(ctx, L);
      this.drawSparkles(ctx, L);
      this.drawSurface(ctx, L);
      this.drawFireflies(ctx, L);
      this.drawRipples(ctx, L);
      this.drawBoat(ctx, L);
      this.drawCharacterPixelBase(ctx, L);
      this.drawRod(ctx, L, rod);
      this.drawCharacterPixelArm(ctx, L);
      this.drawFishing(ctx, L, rod);
    }

    drawSky(ctx, L) {
      const W = L.W;
      const H = L.H;
      const surfaceY = L.surfaceY;
      const s = L.s;
      const P = this.palette;
      const sky = ctx.createLinearGradient(0, 0, 0, surfaceY + 6);
      sky.addColorStop(0, P.sky[0]);
      sky.addColorStop(0.4, P.sky[1]);
      sky.addColorStop(0.74, P.sky[2]);
      sky.addColorStop(1, P.sky[3]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, surfaceY + 2);

      if (this.sceneTheme === 'night') {
        this.drawNightSky(ctx, L);
      } else {
        const sunX = W * 0.81;
        const sunY = surfaceY * 0.34;
        const sunR = Math.max(24, surfaceY * 0.19);
        const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3.4);
        sunGlow.addColorStop(0, P.sunGlow[0]);
        sunGlow.addColorStop(0.35, P.sunGlow[1]);
        sunGlow.addColorStop(1, P.sunGlow[2]);
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 3.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = P.sunColor;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, TAU);
        ctx.fill();
      }

      for (let i = 0; i < this.cloudDefs.length; i += 1) {
        const cloud = this.cloudDefs[i];
        const drift = this.clock * cloud.speed * W;
        const x = ((cloud.x * W + drift + 140 * s) % (W + 280 * s)) - 140 * s;
        const y = cloud.y * surfaceY;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s * cloud.scale, s * cloud.scale);
        ctx.globalAlpha = cloud.alpha * P.cloudOpacity;
        ctx.fillStyle = P.cloudColor;
        ctx.beginPath();
        ctx.ellipse(-20, 2, 22, 12, 0, 0, TAU);
        ctx.ellipse(0, -7, 22, 17, 0, 0, TAU);
        ctx.ellipse(25, -1, 22, 14, 0, 0, TAU);
        ctx.ellipse(47, 5, 15, 9, 0, 0, TAU);
        ctx.ellipse(10, 9, 42, 11, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      if (P.showBirds) {
        ctx.save();
        ctx.strokeStyle = P.birdColor;
        ctx.lineWidth = Math.max(1, 1.3 * s);
        ctx.lineCap = 'round';
        const birdBase = W * 0.23 + ((this.clock * 5.5 * s) % (W * 0.34));
        for (let i = 0; i < 3; i += 1) {
          const bx = birdBase + i * 34 * s;
          const by = surfaceY * (0.22 + i * 0.045) + Math.sin(this.clock * 1.2 + i) * 2 * s;
          const wing = 5.5 * s;
          ctx.beginPath();
          ctx.moveTo(bx - wing, by);
          ctx.quadraticCurveTo(bx - wing * 0.4, by - wing * 0.8, bx, by);
          ctx.quadraticCurveTo(bx + wing * 0.4, by - wing * 0.8, bx + wing, by);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    drawNightSky(ctx, L) {
      const W = L.W;
      const surfaceY = L.surfaceY;
      const s = L.s;
      const P = this.palette;

      // 淡淡的星河带
      ctx.save();
      const band = ctx.createLinearGradient(0, 0, W, surfaceY);
      band.addColorStop(0, 'rgba(86, 115, 210, 0)');
      band.addColorStop(0.34, 'rgba(106, 132, 225, 0.10)');
      band.addColorStop(0.62, 'rgba(174, 151, 230, 0.11)');
      band.addColorStop(1, 'rgba(86, 115, 210, 0)');
      ctx.fillStyle = band;
      ctx.beginPath();
      ctx.moveTo(W * 0.02, 0);
      ctx.quadraticCurveTo(W * 0.36, surfaceY * 0.28, W * 0.64, surfaceY * 0.55);
      ctx.quadraticCurveTo(W * 0.84, surfaceY * 0.72, W, surfaceY * 0.16);
      ctx.lineTo(W, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 星星
      ctx.save();
      for (let i = 0; i < this.stars.length; i += 1) {
        const star = this.stars[i];
        const x = star.x * W;
        const y = star.y * surfaceY;
        const twinkle = 0.48 + 0.4 * Math.sin(this.clock * star.speed + star.phase);
        ctx.globalAlpha = Math.max(0.08, Math.min(1, twinkle));
        ctx.fillStyle = star.big ? '#fff8da' : '#dbe7ff';
        ctx.beginPath();
        ctx.arc(x, y, star.r * (0.9 + 0.1 * Math.sin(this.clock * star.speed * 1.7 + star.phase)), 0, TAU);
        ctx.fill();
        if (star.big) {
          ctx.globalAlpha *= 0.65;
          ctx.strokeStyle = '#fff8da';
          ctx.lineWidth = Math.max(0.7, s);
          const glow = star.r * 2.4;
          ctx.beginPath();
          ctx.moveTo(x - glow, y);
          ctx.lineTo(x + glow, y);
          ctx.moveTo(x, y - glow);
          ctx.lineTo(x, y + glow);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 偶尔划过的流星
      const cycle = this.clock % 14;
      if (cycle < 1.15) {
        const t = cycle / 1.15;
        const sx = W * (0.15 + 0.36 * t);
        const sy = surfaceY * (0.12 + 0.2 * t);
        const tailX = sx - 48 * s;
        const tailY = sy - 22 * s;
        const trail = ctx.createLinearGradient(tailX, tailY, sx, sy);
        trail.addColorStop(0, 'rgba(206, 226, 255, 0)');
        trail.addColorStop(1, 'rgba(234, 243, 255, ' + (0.85 * Math.sin(t * Math.PI)).toFixed(3) + ')');
        ctx.save();
        ctx.strokeStyle = trail;
        ctx.lineWidth = Math.max(1.2, 2 * s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.restore();
      }

      // 月亮
      const moonX = W * 0.8;
      const moonY = surfaceY * 0.33;
      const moonR = Math.max(24, surfaceY * 0.18);
      const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 3.5);
      moonGlow.addColorStop(0, P.sunGlow[0]);
      moonGlow.addColorStop(0.35, P.sunGlow[1]);
      moonGlow.addColorStop(1, P.sunGlow[2]);
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 3.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = P.sunColor;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, TAU);
      ctx.fill();
      // 月面阴影与小环形山
      const shade = ctx.createRadialGradient(moonX - moonR * 0.38, moonY - moonR * 0.36, moonR * 0.08, moonX, moonY, moonR);
      shade.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
      shade.addColorStop(0.56, 'rgba(255, 255, 255, 0)');
      shade.addColorStop(1, 'rgba(100, 122, 170, 0.22)');
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#a79d84';
      ctx.beginPath();
      ctx.arc(moonX - moonR * 0.36, moonY - moonR * 0.16, moonR * 0.16, 0, TAU);
      ctx.arc(moonX + moonR * 0.26, moonY + moonR * 0.28, moonR * 0.2, 0, TAU);
      ctx.arc(moonX + moonR * 0.12, moonY - moonR * 0.42, moonR * 0.1, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    drawMountains(ctx, L) {
      const W = L.W;
      const surfaceY = L.surfaceY;
      const P = this.palette;
      const farPoints = [
        [0, 0.53], [0.06, 0.4], [0.13, 0.5], [0.22, 0.28], [0.3, 0.46],
        [0.39, 0.34], [0.47, 0.52], [0.56, 0.37], [0.64, 0.49], [0.74, 0.25],
        [0.82, 0.45], [0.9, 0.34], [0.97, 0.48], [1, 0.42]
      ];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, surfaceY + 8);
      farPoints.forEach(function (point) {
        ctx.lineTo(point[0] * W, point[1] * surfaceY);
      });
      ctx.lineTo(W, surfaceY + 8);
      ctx.closePath();
      const farGradient = ctx.createLinearGradient(0, surfaceY * 0.24, 0, surfaceY);
      farGradient.addColorStop(0, P.mountainFar[0]);
      farGradient.addColorStop(1, P.mountainFar[1]);
      ctx.fillStyle = farGradient;
      ctx.fill();

      // 最高峰的积雪，用几笔小三角点到为止。
      const snowPeaks = [[0.22, 0.28], [0.74, 0.25], [0.9, 0.34]];
      snowPeaks.forEach(function (peak) {
        const px = peak[0] * W;
        const py = peak[1] * surfaceY;
        ctx.beginPath();
        ctx.moveTo(px - 8 * L.s, py + 14 * L.s);
        ctx.lineTo(px, py);
        ctx.lineTo(px + 10 * L.s, py + 16 * L.s);
        ctx.quadraticCurveTo(px + 2 * L.s, py + 12 * L.s, px - 8 * L.s, py + 14 * L.s);
        ctx.closePath();
        ctx.fillStyle = P.snow;
        ctx.fill();
      });

      const nearPoints = [
        [0, 0.74], [0.08, 0.62], [0.16, 0.74], [0.25, 0.55], [0.34, 0.72],
        [0.45, 0.6], [0.54, 0.75], [0.64, 0.58], [0.73, 0.72], [0.83, 0.6],
        [0.92, 0.73], [1, 0.64]
      ];
      ctx.beginPath();
      ctx.moveTo(0, surfaceY + 8);
      nearPoints.forEach(function (point) {
        ctx.lineTo(point[0] * W, point[1] * surfaceY);
      });
      ctx.lineTo(W, surfaceY + 8);
      ctx.closePath();
      const nearGradient = ctx.createLinearGradient(0, surfaceY * 0.55, 0, surfaceY);
      nearGradient.addColorStop(0, P.mountainNear[0]);
      nearGradient.addColorStop(1, P.mountainNear[1]);
      ctx.fillStyle = nearGradient;
      ctx.fill();
      ctx.restore();
    }

    drawShore(ctx, L) {
      const W = L.W;
      const surfaceY = L.surfaceY;
      const s = L.s;
      const P = this.palette;
      ctx.save();
      // 远岸的树冠
      for (let i = 0; i < 30; i += 1) {
        const x = (i / 29) * W;
        const noise = seeded(i, 4.2);
        const treeHeight = (8 + noise * 15) * s;
        ctx.fillStyle = P.shoreTreeA;
        ctx.beginPath();
        ctx.arc(x, surfaceY - treeHeight * 0.55, (5 + noise * 7) * s, 0, TAU);
        ctx.fill();
        ctx.fillStyle = P.shoreTreeB;
        ctx.beginPath();
        ctx.arc(x + 6 * s, surfaceY - treeHeight * 0.28, (4 + noise * 5) * s, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = P.shoreGround;
      ctx.beginPath();
      ctx.moveTo(0, surfaceY - 8 * s);
      for (let i = 0; i <= 20; i += 1) {
        const x = (i / 20) * W;
        const y = surfaceY - (8 + seeded(i, 9.2) * 5) * s;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, surfaceY + 8);
      ctx.lineTo(0, surfaceY + 8);
      ctx.closePath();
      ctx.fill();

      // 湖边小屋
      const houseX = W * 0.875;
      const houseBase = surfaceY - 9 * s;
      ctx.fillStyle = P.houseWall;
      ctx.fillRect(houseX, houseBase - 21 * s, 30 * s, 21 * s);
      ctx.fillStyle = P.houseRoof;
      ctx.beginPath();
      ctx.moveTo(houseX - 6 * s, houseBase - 21 * s);
      ctx.lineTo(houseX + 15 * s, houseBase - 37 * s);
      ctx.lineTo(houseX + 36 * s, houseBase - 21 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.houseDoor;
      ctx.fillRect(houseX + 20 * s, houseBase - 16 * s, 6 * s, 16 * s);
      ctx.save();
      if (P.houseWindowGlow) {
        ctx.shadowColor = P.houseWindowGlow;
        ctx.shadowBlur = 16 * s;
      }
      ctx.fillStyle = P.houseWindow;
      ctx.fillRect(houseX + 6 * s, houseBase - 16 * s, 8 * s, 8 * s);
      ctx.strokeStyle = P.houseWindowStroke;
      ctx.lineWidth = 1.2 * s;
      ctx.strokeRect(houseX + 6 * s, houseBase - 16 * s, 8 * s, 8 * s);
      ctx.restore();
      ctx.restore();
    }

    drawWater(ctx, L) {
      const W = L.W;
      const H = L.H;
      const surfaceY = L.surfaceY;
      const waterH = L.waterH;
      const s = L.s;
      const P = this.palette;

      const water = ctx.createLinearGradient(0, surfaceY, 0, H);
      water.addColorStop(0, P.water[0]);
      water.addColorStop(0.36, P.water[1]);
      water.addColorStop(0.78, P.water[2]);
      water.addColorStop(1, P.water[3]);
      ctx.fillStyle = water;
      ctx.fillRect(0, surfaceY, W, waterH + 1);

      if (this.sceneTheme === 'night') {
        const moonX = W * 0.8;
        const moonBeam = ctx.createLinearGradient(0, surfaceY, 0, surfaceY + waterH * 0.72);
        moonBeam.addColorStop(0, 'rgba(158, 204, 255, 0.16)');
        moonBeam.addColorStop(1, 'rgba(158, 204, 255, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = moonBeam;
        ctx.beginPath();
        ctx.moveTo(moonX - 22 * s, surfaceY);
        ctx.lineTo(moonX + 22 * s, surfaceY);
        ctx.lineTo(moonX + 130 * s, surfaceY + waterH * 0.72);
        ctx.lineTo(moonX - 130 * s, surfaceY + waterH * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 水面下透进来的光柱
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i += 1) {
        const topX = W * (0.34 + i * 0.14) + Math.sin(this.clock * 0.22 + i * 1.9) * W * 0.018;
        const topW = (16 + i * 4) * s;
        const drift = (i % 2 === 0 ? 1 : -1) * W * 0.11;
        const bottomX = topX + drift;
        const bottomW = topW * 3.8;
        const ray = ctx.createLinearGradient(0, surfaceY, 0, H);
        ray.addColorStop(0, P.rayStart);
        ray.addColorStop(1, P.rayEnd);
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(topX - topW / 2, surfaceY);
        ctx.lineTo(topX + topW / 2, surfaceY);
        ctx.lineTo(bottomX + bottomW / 2, H);
        ctx.lineTo(bottomX - bottomW / 2, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 湖底
      const bedGradient = ctx.createLinearGradient(0, H - 70 * s, 0, H);
      bedGradient.addColorStop(0, P.bed[0]);
      bedGradient.addColorStop(0.45, P.bed[1]);
      bedGradient.addColorStop(1, P.bed[2]);
      ctx.fillStyle = bedGradient;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H - 33 * s);
      ctx.quadraticCurveTo(W * 0.16, H - 50 * s, W * 0.34, H - 31 * s);
      ctx.quadraticCurveTo(W * 0.55, H - 18 * s, W * 0.72, H - 38 * s);
      ctx.quadraticCurveTo(W * 0.86, H - 22 * s, W, H - 34 * s);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 顽石
      const stoneData = [
        [0.08, 0.07, 0.18, 0.16], [0.16, 0.035, 0.11, 0.11], [0.82, 0.05, 0.16, 0.14],
        [0.92, 0.025, 0.09, 0.1], [0.67, 0.03, 0.12, 0.12]
      ];
      stoneData.forEach(function (stone, index) {
        const rx = stone[2] * W * 0.36;
        const ry = stone[3] * s * 2.1;
        ctx.fillStyle = index % 2 === 0 ? P.stoneA : P.stoneB;
        ctx.beginPath();
        ctx.ellipse(stone[0] * W, H - stone[1] * s * 2.4, rx, ry, 0, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = P.stoneHighlight;
        ctx.beginPath();
        ctx.ellipse(stone[0] * W - rx * 0.18, H - stone[1] * s * 2.4 - ry * 0.45, rx * 0.46, ry * 0.24, -0.2, 0, TAU);
        ctx.fill();
      });

      // 水草
      const plantData = [
        [0.035, 1.15, 0.14, 0.2], [0.075, 0.82, 0.11, 1.4], [0.115, 1.0, 0.12, 2.7],
        [0.895, 0.88, 0.1, 0.8], [0.935, 1.2, 0.13, 2.1], [0.975, 0.8, 0.1, 1.1],
        [0.72, 0.7, 0.075, 2.9]
      ];
      ctx.save();
      if (P.plantGlow) {
        ctx.shadowColor = P.plantGlow;
        ctx.shadowBlur = 9 * s;
      }
      plantData.forEach((plant) => {
        const baseX = plant[0] * W;
        const height = plant[1] * Math.min(135 * s, waterH * 0.48);
        const sway = Math.sin(this.clock * 1.1 + plant[3]) * 10 * s;
        const baseY = H - 9 * s;
        ctx.strokeStyle = P.plantStroke;
        ctx.lineWidth = Math.max(2, 3.2 * s * plant[2]);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(baseX + sway * 0.4, baseY - height * 0.55, baseX + sway, baseY - height);
        ctx.stroke();
        for (let j = 0; j < 4; j += 1) {
          const leafT = 0.25 + j * 0.19;
          const leafX = baseX + sway * leafT * leafT + (j % 2 === 0 ? 1 : -1) * (10 + j * 2) * s;
          const leafY = baseY - height * leafT;
          ctx.fillStyle = j % 2 === 0 ? P.plantLeafA : P.plantLeafB;
          ctx.beginPath();
          ctx.ellipse(leafX, leafY, 12 * s * plant[2], 4.2 * s * plant[2], j % 2 === 0 ? -0.55 : 0.5, 0, TAU);
          ctx.fill();
        }
      });
      ctx.restore();
    }

    drawBubbles(ctx, L) {
      const L2 = L;
      const P = this.palette;
      ctx.save();
      for (let i = 0; i < this.ambientBubbles.length; i += 1) {
        const bubble = this.ambientBubbles[i];
        const x = bubble.x * L2.W + Math.sin(this.clock * 1.3 + bubble.wobble) * 6 * L2.s;
        const y = L2.surfaceY + 28 * L2.s + bubble.y * (L2.waterH - 55 * L2.s);
        ctx.globalAlpha = 0.22 + (1 - bubble.y) * 0.2;
        ctx.fillStyle = P.bubbleFill;
        ctx.beginPath();
        ctx.arc(x, y, bubble.r * L2.s * 1.2, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = P.bubbleStroke;
        ctx.lineWidth = Math.max(0.7, L2.s);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawMotes(ctx, L) {
      if (this.sceneTheme !== 'night') return;
      const W = L.W;
      const surfaceY = L.surfaceY;
      const waterH = L.waterH;
      const s = L.s;
      const range = Math.max(60, waterH - 80 * s);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i += 1) {
        const speed = 5 + seeded(i, 31.7) * 9;
        const base = seeded(i, 48.2) * range;
        const y = surfaceY + 34 * s + (((base - this.clock * speed) % range) + range) % range;
        const x = seeded(i, 8.3) * W + Math.sin(this.clock * 0.45 + i * 1.7) * 11 * s;
        const pulse = 0.5 + 0.5 * Math.sin(this.clock * 1.7 + i * 1.3);
        const alpha = 0.12 + pulse * 0.32;
        const radius = (0.8 + seeded(i, 19.4) * 1.5) * s;
        ctx.shadowColor = 'rgba(105, 228, 255, 0.9)';
        ctx.shadowBlur = 8 * s;
        ctx.fillStyle = 'rgba(166, 240, 255, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    drawFireflies(ctx, L) {
      if (this.sceneTheme !== 'night') return;
      const W = L.W;
      const surfaceY = L.surfaceY;
      const s = L.s;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 10; i += 1) {
        const baseX = W * (0.04 + seeded(i, 5.4) * 0.92);
        const x = baseX + Math.sin(this.clock * (0.35 + seeded(i, 8.1) * 0.3) + i * 2.2) * W * 0.018;
        const y = surfaceY - (8 + seeded(i, 14.8) * 34) * s + Math.sin(this.clock * 0.8 + i * 1.7) * 5 * s;
        const pulse = 0.45 + 0.45 * Math.sin(this.clock * 2 + i * 1.4);
        const alpha = 0.2 + pulse * 0.65;
        const radius = (1 + seeded(i, 23.6) * 1.2) * s;
        ctx.shadowColor = 'rgba(245, 255, 150, 0.95)';
        ctx.shadowBlur = 10 * s;
        ctx.fillStyle = 'rgba(250, 247, 160, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    drawFishSchool(ctx, L) {
      const ordered = this.pond.slice();
      if (this.targetFish) {
        const index = ordered.indexOf(this.targetFish);
        if (index !== -1) {
          ordered.splice(index, 1);
          ordered.push(this.targetFish);
        }
      }
      for (let i = 0; i < ordered.length; i += 1) {
        this.drawFish(ctx, L, ordered[i]);
      }
    }

    drawFish(ctx, L, fish) {
      const species = fish.species;
      const colors = species.colors;
      const W = L.W;
      const s = L.fishScale;
      const x = fish.x * W;
      const depthPosition = 28 * L.s + fish.y * (L.waterH - 64 * L.s);
      const y = L.surfaceY + depthPosition;
      const bodyWidth = (23 + 15 * Math.cbrt(fish.weight)) * species.length * s * fish.sizeJitter;
      const bodyHeight = bodyWidth * species.heightRatio;
      const bobY = Math.sin(this.clock * 1.7 + fish.phase) * Math.min(3.2 * L.s, bodyHeight * 0.1);
      const fighting = fish === this.targetFish && (this.mode === 'bite' || this.mode === 'reeling');
      const tailSwing = Math.sin(this.clock * (fighting ? 9 : 4.5) + fish.phase) * (fighting ? 0.58 : 0.32);
      const dir = fish.dir < 0 ? -1 : 1;

      ctx.save();
      ctx.translate(x, y + bobY);
      if (fighting) {
        ctx.rotate(Math.sin(this.clock * 9 + fish.phase) * 0.075);
      }
      ctx.scale(dir, 1);
      if (species.glow) {
        ctx.shadowColor = species.glow;
        ctx.shadowBlur = 16 * L.s;
      }

      // 尾鳍
      ctx.fillStyle = colors.fin;
      ctx.beginPath();
      ctx.moveTo(-bodyWidth * 0.34, 0);
      ctx.quadraticCurveTo(-bodyWidth * 0.56, -bodyHeight * 0.48 + tailSwing * bodyHeight, -bodyWidth * 0.72, -bodyHeight * 0.44 + tailSwing * bodyHeight * 1.35);
      ctx.quadraticCurveTo(-bodyWidth * 0.55, 0, -bodyWidth * 0.72, bodyHeight * 0.44 + tailSwing * bodyHeight * 1.35);
      ctx.quadraticCurveTo(-bodyWidth * 0.56, bodyHeight * 0.48 + tailSwing * bodyHeight, -bodyWidth * 0.34, 0);
      ctx.fill();

      // 背鳍与腹鳍
      ctx.fillStyle = hexToRgba(colors.fin, 0.95);
      ctx.beginPath();
      ctx.moveTo(-bodyWidth * 0.2, -bodyHeight * 0.42);
      ctx.quadraticCurveTo(-bodyWidth * 0.06, -bodyHeight * 0.88, bodyWidth * 0.16, -bodyHeight * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-bodyWidth * 0.14, bodyHeight * 0.42);
      ctx.quadraticCurveTo(-bodyWidth * 0.02, bodyHeight * 0.66, bodyWidth * 0.18, bodyHeight * 0.36);
      ctx.closePath();
      ctx.fill();

      // 身体
      const bodyGradient = ctx.createLinearGradient(0, -bodyHeight * 0.5, 0, bodyHeight * 0.5);
      bodyGradient.addColorStop(0, colors.body);
      bodyGradient.addColorStop(0.58, colors.body);
      bodyGradient.addColorStop(1, colors.belly);
      ctx.fillStyle = bodyGradient;
      ctx.beginPath();
      ctx.ellipse(0, 0, bodyWidth * 0.42, bodyHeight * 0.5, 0, 0, TAU);
      ctx.fill();

      // 花纹
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, bodyWidth * 0.415, bodyHeight * 0.485, 0, 0, TAU);
      ctx.clip();
      if (species.pattern === 'stripes') {
        ctx.fillStyle = hexToRgba(colors.accent, 0.48);
        for (let i = -3; i <= 3; i += 1) {
          ctx.beginPath();
          ctx.ellipse(i * bodyWidth * 0.125, -bodyHeight * 0.02, bodyWidth * 0.036, bodyHeight * 0.58, 0.16, 0, TAU);
          ctx.fill();
        }
      } else if (species.pattern === 'spots') {
        ctx.fillStyle = hexToRgba(colors.accent, 0.55);
        for (let i = 0; i < 7; i += 1) {
          const px = (seeded(i, fish.markSeed) - 0.5) * bodyWidth * 0.58;
          const py = (seeded(i + 17, fish.markSeed) - 0.5) * bodyHeight * 0.62;
          ctx.beginPath();
          ctx.ellipse(px, py, bodyWidth * 0.032, bodyWidth * 0.052, 0.4, 0, TAU);
          ctx.fill();
        }
      } else if (species.pattern === 'koi') {
        ctx.fillStyle = hexToRgba(colors.accent, 0.9);
        ctx.beginPath();
        ctx.ellipse(-bodyWidth * 0.18, -bodyHeight * 0.13, bodyWidth * 0.13, bodyHeight * 0.27, 0.4, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bodyWidth * 0.14, bodyHeight * 0.13, bodyWidth * 0.12, bodyHeight * 0.21, -0.35, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(241, 160, 80, 0.88)';
        ctx.beginPath();
        ctx.ellipse(bodyWidth * 0.3, -bodyHeight * 0.12, bodyWidth * 0.055, bodyHeight * 0.15, 0.2, 0, TAU);
        ctx.fill();
      } else if (species.pattern === 'scales') {
        ctx.strokeStyle = hexToRgba(colors.accent, 0.44);
        ctx.lineWidth = Math.max(0.8, 1.15 * L.fishScale);
        for (let row = 0; row < 4; row += 1) {
          for (let col = -3; col < 4; col += 1) {
            const cx = (col + (row % 2 === 0 ? 0 : 0.5)) * bodyWidth * 0.13 - bodyWidth * 0.02;
            const cy = (row - 1.5) * bodyHeight * 0.216;
            ctx.beginPath();
            ctx.arc(cx, cy, bodyWidth * 0.083, 0.12 * Math.PI, 0.88 * Math.PI);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // 背部亮光
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = Math.max(1, 1.5 * L.fishScale);
      ctx.beginPath();
      ctx.ellipse(0, 0, bodyWidth * 0.35, bodyHeight * 0.35, 0, Math.PI * 1.08, Math.PI * 1.78);
      ctx.stroke();

      // 鳃盖
      ctx.strokeStyle = hexToRgba(colors.accent, 0.55);
      ctx.lineWidth = Math.max(1, 1.25 * L.fishScale);
      ctx.beginPath();
      ctx.moveTo(bodyWidth * 0.18, -bodyHeight * 0.34);
      ctx.quadraticCurveTo(bodyWidth * 0.1, 0, bodyWidth * 0.18, bodyHeight * 0.34);
      ctx.stroke();

      // 胸鳍
      ctx.fillStyle = hexToRgba(colors.fin, 0.76);
      ctx.beginPath();
      ctx.ellipse(bodyWidth * 0.04, bodyHeight * 0.23, bodyWidth * 0.16, bodyHeight * 0.1, 0.54, 0, TAU);
      ctx.fill();

      // 眼睛
      const eyeX = bodyWidth * 0.265;
      const eyeY = -bodyHeight * 0.13;
      const eyeR = Math.max(1.6, bodyWidth * 0.038);
      ctx.fillStyle = '#fffdf4';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeR, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#1d2a2c';
      ctx.beginPath();
      ctx.arc(eyeX + eyeR * 0.24, eyeY + eyeR * 0.05, eyeR * 0.58, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(eyeX + eyeR * 0.42, eyeY - eyeR * 0.25, eyeR * 0.16, 0, TAU);
      ctx.fill();

      // 嘴巴
      ctx.strokeStyle = hexToRgba(colors.fin, 0.9);
      ctx.lineWidth = Math.max(1, 1.2 * L.fishScale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bodyWidth * 0.39, bodyHeight * 0.08);
      ctx.quadraticCurveTo(bodyWidth * 0.43, bodyHeight * 0.11, bodyWidth * 0.455, bodyHeight * 0.055);
      ctx.stroke();

      // 胡须
      if (species.whiskers) {
        ctx.strokeStyle = hexToRgba(colors.accent, 0.86);
        ctx.lineWidth = Math.max(1, 1.35 * L.fishScale);
        ctx.beginPath();
        ctx.moveTo(bodyWidth * 0.43, bodyHeight * 0.1);
        ctx.quadraticCurveTo(bodyWidth * 0.54, bodyHeight * 0.25, bodyWidth * 0.64, bodyHeight * 0.12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bodyWidth * 0.43, bodyHeight * 0.12);
        ctx.quadraticCurveTo(bodyWidth * 0.5, bodyHeight * 0.38, bodyWidth * 0.58, bodyHeight * 0.3);
        ctx.stroke();
      }

      // 传说鱼的点点金粉
      if (species.glow) {
        for (let i = 0; i < 5; i += 1) {
          const angle = this.clock * 1.6 + i * 1.25 + fish.phase;
          const radius = bodyWidth * (0.58 + 0.08 * Math.sin(this.clock * 2 + i));
          ctx.fillStyle = 'rgba(255, 244, 184, 0.92)';
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.62, 1.7 * L.fishScale, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawSparkles(ctx, L) {
      if (!this.sparkles.length) return;
      ctx.save();
      this.sparkles.forEach(function (spark) {
        const t = spark.life / spark.maxLife;
        const alpha = 1 - t;
        const x = spark.x * L.W;
        const y = spark.y * L.H;
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(x, y, spark.size * L.s * (1 - t * 0.5), 0, TAU);
        ctx.fill();
      });
      ctx.restore();
    }

    drawSurface(ctx, L) {
      const W = L.W;
      const surfaceY = L.surfaceY;
      const s = L.s;
      const P = this.palette;
      ctx.save();

      // 太阳 / 月亮倒影
      const sunX = W * 0.81;
      for (let i = 0; i < 6; i += 1) {
        const width = (28 - i * 3) * s * (0.82 + Math.sin(this.clock * 1.2 + i) * 0.16);
        ctx.fillStyle = 'rgba(' + P.reflectionRGB + ', ' + (0.24 - i * 0.025) + ')';
        ctx.beginPath();
        ctx.ellipse(sunX + Math.sin(this.clock * 0.8 + i * 1.4) * 5 * s, surfaceY + 8 * s + i * 7 * s, width, 2.6 * s, 0, 0, TAU);
        ctx.fill();
      }

      // 水面波纹
      for (let layer = 0; layer < 2; layer += 1) {
        ctx.beginPath();
        const offset = layer * 7 * s;
        for (let x = -10; x <= W + 10; x += 14) {
          const y = surfaceY + offset + Math.sin(x * 0.027 + this.clock * (1.2 + layer * 0.35) + layer * 1.3) * (1.8 + layer * 0.6) * s;
          if (x === -10) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer === 0
          ? 'rgba(' + P.waveRGB + ', ' + P.waveAlphaA + ')'
          : 'rgba(' + P.waveRGB + ', ' + P.waveAlphaB + ')';
        ctx.lineWidth = Math.max(1, (1.8 - layer * 0.7) * s);
        ctx.stroke();
      }

      // 几片睡莲叶
      const padData = [[0.91, 0.64], [0.84, 0.78], [0.965, 0.9]];
      padData.forEach((pad, index) => {
        const px = pad[0] * W;
        const py = surfaceY + pad[1] * 20 * s + Math.sin(this.clock * 1.5 + index) * 1.4 * s;
        const pr = (10 + index * 2) * s;
        ctx.fillStyle = P.padFill;
        ctx.beginPath();
        ctx.ellipse(px, py, pr, pr * 0.34, 0, 0.12, TAU - 0.1);
        ctx.lineTo(px, py);
        ctx.closePath();
        ctx.fill();
        if (index === 0) {
          ctx.fillStyle = P.lotus;
          ctx.beginPath();
          ctx.ellipse(px + pr * 0.2, py - pr * 0.2, pr * 0.3, pr * 0.18, -0.3, 0, TAU);
          ctx.fill();
        }
      });
      ctx.restore();
    }

    drawRipples(ctx, L) {
      if (!this.ripples.length) return;
      const waterTop = L.surfaceY + 4 * L.s;
      const P = this.palette;
      ctx.save();
      for (let i = 0; i < this.ripples.length; i += 1) {
        const ripple = this.ripples[i];
        const age = clamp((this.clock - ripple.start) / ripple.duration, 0, 1);
        const x = ripple.x * L.W;
        const maxRadius = (62 + 26 * ripple.power) * L.s;
        for (let ring = 0; ring < 2; ring += 1) {
          const ringAge = age - ring * 0.18;
          if (ringAge <= 0) continue;
          const progress = clamp(ringAge / (1 - ring * 0.18), 0, 1);
          const radius = maxRadius * progress;
          const alpha = (1 - progress) * (0.5 - ring * 0.2);
          ctx.strokeStyle = 'rgba(' + P.rippleRGB + ', ' + alpha + ')';
          ctx.lineWidth = Math.max(0.8, 1.6 * L.s);
          ctx.beginPath();
          ctx.ellipse(x, waterTop, radius, radius * 0.3, 0, 0, TAU);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawBoat(ctx, L) {
      const s = L.s;
      const bx = L.boatX;
      const by = L.surfaceY + L.bob;
      const skin = this.boatSkin || D.BOAT_SKINS[0];
      const C = skin.colors;
      const style = skin.style;
      const P = this.palette;
      ctx.save();

      if (style === 'oakboat') {
        this.drawMinecraftBoat(ctx, L, s, C);
        ctx.restore();
        return;
      }

      // 倒影
      ctx.fillStyle = P.boatReflection;
      ctx.beginPath();
      ctx.ellipse(bx + 8 * s, by + 27 * s, 108 * s, 13 * s, 0, 0, TAU);
      ctx.fill();

      ctx.translate(bx, by);
      if (skin.codeEffect) {
        this.drawCodeRain(ctx, 6 * s, -10 * s, s, skin.glow || C.accent);
      }
      if (skin.glow) {
        ctx.shadowColor = skin.glow;
        ctx.shadowBlur = 14 * s;
      }

      if (style === 'bamboo') {
        this.drawBambooRaft(ctx, s, C);
        this.drawBoatLamp(ctx, s, C, style);
        ctx.restore();
        return;
      }

      // 船身
      ctx.beginPath();
      ctx.moveTo(-88 * s, -8 * s);
      ctx.lineTo(104 * s, -10 * s);
      ctx.quadraticCurveTo(93 * s, 15 * s, 48 * s, 23 * s);
      ctx.lineTo(-40 * s, 23 * s);
      ctx.quadraticCurveTo(-81 * s, 17 * s, -88 * s, -8 * s);
      ctx.closePath();
      const hull = ctx.createLinearGradient(0, -10 * s, 0, 24 * s);
      hull.addColorStop(0, C.hullTop);
      hull.addColorStop(0.55, C.hullMid);
      hull.addColorStop(1, C.hullBottom);
      ctx.fillStyle = hull;
      ctx.fill();
      ctx.strokeStyle = C.hullStroke;
      ctx.lineWidth = Math.max(1.4, 2 * s);
      ctx.stroke();

      if (style === 'dragon') {
        ctx.save();
        ctx.shadowColor = hexToRgba(C.gem, 0.9);
        ctx.shadowBlur = 8 * s;
        ctx.strokeStyle = hexToRgba(C.accent, 0.92);
        ctx.lineWidth = Math.max(1.2, 2.1 * s);
        ctx.beginPath();
        ctx.moveTo(-80 * s, 1 * s);
        ctx.quadraticCurveTo(10 * s, 12 * s, 95 * s, -4 * s);
        ctx.stroke();
        ctx.restore();
      } else if (style === 'crimson') {
        ctx.strokeStyle = hexToRgba(C.accent, 0.9);
        ctx.lineWidth = Math.max(1.2, 2 * s);
        ctx.beginPath();
        ctx.moveTo(-80 * s, 1 * s);
        ctx.quadraticCurveTo(10 * s, 12 * s, 95 * s, -4 * s);
        ctx.stroke();
      } else if (style === 'moon') {
        ctx.save();
        ctx.shadowColor = hexToRgba(C.accent, 0.9);
        ctx.shadowBlur = 6 * s;
        ctx.strokeStyle = hexToRgba(C.accent, 0.85);
        ctx.lineWidth = Math.max(1.2, 1.8 * s);
        ctx.beginPath();
        ctx.moveTo(-80 * s, 1 * s);
        ctx.quadraticCurveTo(10 * s, 12 * s, 95 * s, -4 * s);
        ctx.stroke();
        ctx.restore();
      } else if (style === 'steam') {
        ctx.strokeStyle = hexToRgba(C.accent, 0.68);
        ctx.lineWidth = Math.max(1, 1.8 * s);
        for (let i = 0; i < 4; i += 1) {
          const x = (-62 + i * 36) * s;
          ctx.beginPath();
          ctx.moveTo(x, -7 * s);
          ctx.quadraticCurveTo(x + 6 * s, 8 * s, x + 1 * s, 22 * s);
          ctx.stroke();
        }
        ctx.fillStyle = C.detail;
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc((-54 + i * 36) * s, 9 * s, 1.2 * s, 0, TAU);
          ctx.fill();
        }
      }

      // 船舷
      ctx.fillStyle = C.rim;
      roundRectPath(ctx, -86 * s, -13 * s, 189 * s, 7 * s, 3.5 * s);
      ctx.fill();
      ctx.strokeStyle = C.rimStroke;
      ctx.lineWidth = Math.max(1, 1.3 * s);
      ctx.stroke();

      // 船板
      ctx.fillStyle = C.plank;
      roundRectPath(ctx, -66 * s, -10 * s, 150 * s, 4 * s, 2 * s);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(C.hullStroke, 0.28);
      ctx.lineWidth = Math.max(1, 1.2 * s);
      ctx.beginPath();
      ctx.moveTo(-70 * s, 1 * s);
      ctx.quadraticCurveTo(0, 5 * s, 88 * s, 0);
      ctx.moveTo(-61 * s, 10 * s);
      ctx.quadraticCurveTo(4, 13 * s, 70 * s, 9 * s);
      ctx.stroke();

      // 船头的小木桶
      if (style !== 'crimson' && style !== 'moon' && style !== 'dragon') {
        ctx.fillStyle = C.bucket;
        roundRectPath(ctx, 68 * s, -28 * s, 20 * s, 17 * s, 3.5 * s);
        ctx.fill();
        ctx.strokeStyle = C.bucketStroke;
        ctx.lineWidth = Math.max(1, 1.2 * s);
        ctx.stroke();
        ctx.strokeStyle = C.bucketStroke;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(68 * s, -21 * s);
        ctx.lineTo(88 * s, -21 * s);
        ctx.moveTo(68 * s, -15 * s);
        ctx.lineTo(88 * s, -15 * s);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (style === 'frost') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.beginPath();
        ctx.ellipse(86 * s, -14 * s, 17 * s, 5.5 * s, -0.04, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(205, 231, 245, 0.9)';
        ctx.beginPath();
        ctx.ellipse(88 * s, -14 * s, 9 * s, 2.6 * s, -0.04, Math.PI, TAU);
        ctx.fill();
      } else if (style === 'steam') {
        ctx.fillStyle = C.hullMid;
        roundRectPath(ctx, -63 * s, -39 * s, 12 * s, 22 * s, 3 * s);
        ctx.fill();
        ctx.strokeStyle = C.hullStroke;
        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.stroke();
        ctx.fillStyle = C.accent;
        roundRectPath(ctx, -66 * s, -43 * s, 18 * s, 5 * s, 2 * s);
        ctx.fill();
        ctx.save();
        for (let i = 0; i < 4; i += 1) {
          const phase = (this.clock * 0.28 + i * 0.25) % 1;
          const smokeX = -56 * s - phase * 10 * s + Math.sin(this.clock * 1.3 + i) * 3 * s;
          const smokeY = -48 * s - phase * 30 * s;
          ctx.globalAlpha = (1 - phase) * 0.4;
          ctx.fillStyle = '#dfe7ec';
          ctx.beginPath();
          ctx.arc(smokeX, smokeY, (4 + phase * 7) * s, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      } else if (style === 'moon') {
        drawSparkle(ctx, -64 * s, 3 * s, 5 * s, C.detail);
        drawSparkle(ctx, -30 * s, 8 * s, 3.5 * s, C.accent);
        drawSparkle(ctx, 6 * s, 5 * s, 4.5 * s, C.detail);
        drawSparkle(ctx, 40 * s, 9 * s, 3 * s, C.accent);
        drawSparkle(ctx, 72 * s, 4 * s, 3.8 * s, C.detail);
        ctx.save();
        ctx.shadowColor = hexToRgba(C.accent, 0.95);
        ctx.shadowBlur = 10 * s;
        ctx.strokeStyle = C.accent;
        ctx.lineWidth = Math.max(1.8, 3 * s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(86 * s, -24 * s, 6.5 * s, Math.PI * 0.22, Math.PI * 1.58);
        ctx.stroke();
        ctx.restore();
      }

      if (style === 'dragon') {
        ctx.save();
        // 船身鳞片与金纹
        ctx.strokeStyle = hexToRgba(C.scale, 0.64);
        ctx.lineWidth = Math.max(0.8, 1.05 * s);
        for (let row = 0; row < 3; row += 1) {
          for (let i = 0; i < 10; i += 1) {
            const scaleX = (-72 + i * 16 + (row % 2 ? 8 : 0)) * s;
            const scaleY = (3 + row * 6) * s;
            ctx.beginPath();
            ctx.arc(scaleX, scaleY, 5.2 * s, Math.PI * 0.05, Math.PI * 0.95);
            ctx.stroke();
          }
        }
        ctx.strokeStyle = hexToRgba(C.accent, 0.68);
        ctx.lineWidth = Math.max(0.8, 1.2 * s);
        ctx.beginPath();
        ctx.moveTo(-58 * s, 6 * s);
        ctx.bezierCurveTo(-48 * s, 16 * s, -36 * s, 16 * s, -28 * s, 7 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-14 * s, 4 * s);
        ctx.bezierCurveTo(-4 * s, 14 * s, 8 * s, 14 * s, 16 * s, 5 * s);
        ctx.stroke();

        // 龙尾
        ctx.fillStyle = C.scale;
        ctx.strokeStyle = C.hullStroke;
        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.beginPath();
        ctx.moveTo(-86 * s, -2 * s);
        ctx.bezierCurveTo(-98 * s, -16 * s, -108 * s, -12 * s, -112 * s, -24 * s);
        ctx.bezierCurveTo(-99 * s, -18 * s, -91 * s, -17 * s, -83 * s, 5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 龙首光晕与颈部
        ctx.save();
        const headGlow = ctx.createRadialGradient(110 * s, -40 * s, 2 * s, 110 * s, -40 * s, 42 * s);
        headGlow.addColorStop(0, hexToRgba(C.gem, 0.25));
        headGlow.addColorStop(1, hexToRgba(C.gem, 0));
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(110 * s, -40 * s, 42 * s, 0, TAU);
        ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.moveTo(82 * s, -8 * s);
        ctx.bezierCurveTo(95 * s, -20 * s, 99 * s, -32 * s, 108 * s, -41 * s);
        ctx.lineTo(119 * s, -41 * s);
        ctx.bezierCurveTo(112 * s, -27 * s, 108 * s, -15 * s, 101 * s, -4 * s);
        ctx.closePath();
        ctx.fillStyle = C.hullMid;
        ctx.fill();
        ctx.strokeStyle = C.hullStroke;
        ctx.lineWidth = Math.max(1.2, 1.8 * s);
        ctx.stroke();

        // 龙首
        ctx.beginPath();
        ctx.moveTo(105 * s, -39 * s);
        ctx.quadraticCurveTo(111 * s, -51 * s, 123 * s, -50 * s);
        ctx.quadraticCurveTo(136 * s, -48 * s, 139 * s, -39 * s);
        ctx.quadraticCurveTo(134 * s, -29 * s, 123 * s, -27 * s);
        ctx.quadraticCurveTo(112 * s, -27 * s, 105 * s, -34 * s);
        ctx.closePath();
        ctx.fillStyle = C.rim;
        ctx.fill();
        ctx.strokeStyle = C.rimStroke;
        ctx.lineWidth = Math.max(1.1, 1.7 * s);
        ctx.stroke();

        // 龙角、龙眼与龙须
        ctx.strokeStyle = C.accent;
        ctx.lineWidth = Math.max(1.5, 2.4 * s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(116 * s, -50 * s);
        ctx.quadraticCurveTo(107 * s, -64 * s, 98 * s, -62 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(124 * s, -50 * s);
        ctx.quadraticCurveTo(119 * s, -66 * s, 109 * s, -69 * s);
        ctx.stroke();
        ctx.fillStyle = C.gem;
        ctx.beginPath();
        ctx.arc(126 * s, -40 * s, 2.3 * s, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#062737';
        ctx.beginPath();
        ctx.arc(126.7 * s, -40 * s, 1 * s, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = C.accent;
        ctx.lineWidth = Math.max(1, 1.3 * s);
        ctx.beginPath();
        ctx.moveTo(138 * s, -38 * s);
        ctx.quadraticCurveTo(148 * s, -34 * s, 151 * s, -28 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(137 * s, -35 * s);
        ctx.quadraticCurveTo(145 * s, -30 * s, 148 * s, -22 * s);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = Math.max(0.8, 1.1 * s);
        ctx.beginPath();
        ctx.moveTo(132 * s, -35 * s);
        ctx.lineTo(133 * s, -31 * s);
        ctx.stroke();

        // 龙珠
        ctx.save();
        ctx.shadowColor = C.lantern;
        ctx.shadowBlur = 14 * s;
        ctx.fillStyle = C.lantern;
        ctx.beginPath();
        ctx.arc(112 * s, -58 * s, 5.5 * s, 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = C.lanternStroke;
        ctx.lineWidth = Math.max(0.9, 1.3 * s);
        ctx.beginPath();
        ctx.arc(112 * s, -58 * s, 5.5 * s, 0, TAU);
        ctx.stroke();
        drawSparkle(ctx, 70 * s, -4 * s, 4 * s, C.detail);
        drawSparkle(ctx, 18 * s, 8 * s, 3 * s, C.accent);
        drawSparkle(ctx, -24 * s, 2 * s, 3.6 * s, C.detail);
        ctx.restore();
      }

      // 船头的小灯 / 灯笼
      if (style !== 'dragon') this.drawBoatLamp(ctx, s, C, style);
      ctx.restore();
    }

    drawMinecraftBoat(ctx, L, s, C) {
      const P = this.palette;
      const bx = L.boatX;
      const by = L.surfaceY + L.bob;
      ctx.save();
      ctx.translate(bx, by);
      ctx.imageSmoothingEnabled = false;

      // 方块倒影：和船身一样使用直角台阶。
      ctx.fillStyle = P.boatReflection;
      ctx.fillRect(-76 * s, 25 * s, 156 * s, 5 * s);
      ctx.fillRect(-54 * s, 31 * s, 116 * s, 4 * s);
      ctx.fillRect(-28 * s, 36 * s, 64 * s, 3 * s);

      // 深色轮廓：阶梯式方块船身。
      ctx.fillStyle = C.hullStroke;
      ctx.fillRect(-92 * s, -14 * s, 188 * s, 27 * s);
      ctx.fillRect(-82 * s, 12 * s, 170 * s, 9 * s);
      ctx.fillRect(-68 * s, 20 * s, 142 * s, 6 * s);

      // 橡木船板与船底。
      ctx.fillStyle = C.hullTop;
      ctx.fillRect(-88 * s, -8 * s, 182 * s, 15 * s);
      ctx.fillStyle = C.hullMid;
      ctx.fillRect(-86 * s, 6 * s, 178 * s, 8 * s);
      ctx.fillStyle = C.hullBottom;
      ctx.fillRect(-78 * s, 13 * s, 162 * s, 8 * s);

      // 船舷与船舱。
      ctx.fillStyle = C.rim;
      ctx.fillRect(-94 * s, -16 * s, 190 * s, 7 * s);
      ctx.fillStyle = C.inner;
      ctx.fillRect(-68 * s, -12 * s, 146 * s, 5 * s);

      // 横向木板接缝与错开的纵向木纹。
      ctx.fillStyle = C.plank;
      ctx.fillRect(-86 * s, 1 * s, 178 * s, 2 * s);
      ctx.fillRect(-82 * s, 9 * s, 170 * s, 2 * s);
      [-66, -34, 8, 46, 78].forEach(function (x, index) {
        ctx.fillRect(x * s, (index % 2 === 0 ? -7 : 3) * s, 2 * s, index % 2 === 0 ? 14 * s : 11 * s);
      });

      // 木板亮边。
      ctx.fillStyle = C.highlight;
      ctx.fillRect(-90 * s, -9 * s, 54 * s, 2 * s);
      ctx.fillRect(-84 * s, -3 * s, 160 * s, 2 * s);

      // 船头、船尾各一块抬高的方块船舷。
      ctx.fillStyle = C.hullStroke;
      ctx.fillRect(-94 * s, -23 * s, 22 * s, 7 * s);
      ctx.fillRect(76 * s, -23 * s, 22 * s, 7 * s);
      ctx.fillStyle = C.hullTop;
      ctx.fillRect(-91 * s, -21 * s, 16 * s, 5 * s);
      ctx.fillRect(79 * s, -21 * s, 16 * s, 5 * s);
      ctx.fillStyle = C.highlight;
      ctx.fillRect(-91 * s, -21 * s, 14 * s, 2 * s);
      ctx.fillRect(79 * s, -21 * s, 14 * s, 2 * s);

      ctx.restore();
    }

    drawBambooRaft(ctx, s, C) {
      const rows = [
        { y: -16, left: -88, right: 100, color: C.hullTop },
        { y: -9, left: -85, right: 98, color: C.hullMid },
        { y: -2, left: -82, right: 96, color: C.hullBottom }
      ];
      rows.forEach(function (row, rowIndex) {
        const width = (row.right - row.left) * s;
        ctx.fillStyle = row.color;
        roundRectPath(ctx, row.left * s, row.y * s, width, 8.4 * s, 4.2 * s);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(C.hullStroke, 0.6);
        ctx.lineWidth = Math.max(1, 1.2 * s);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(C.hullStroke, 0.32);
        ctx.lineWidth = Math.max(0.8, 1.1 * s);
        for (let k = 0; k < 6; k += 1) {
          const nodeX = (row.left + (row.right - row.left) * (0.1 + k * 0.16) + (rowIndex % 2 ? 5 : 0)) * s;
          if (nodeX > (row.right - 8) * s) continue;
          ctx.beginPath();
          ctx.moveTo(nodeX, (row.y + 1.4) * s);
          ctx.lineTo(nodeX + (rowIndex % 2 ? 1.2 : -1.2) * s, (row.y + 7.6) * s);
          ctx.stroke();
        }
      });

      [-42, 26, 78].forEach(function (ropeX) {
        ctx.fillStyle = C.rim;
        roundRectPath(ctx, (ropeX - 2) * s, -17 * s, 4.6 * s, 26 * s, 2.2 * s);
        ctx.fill();
        ctx.strokeStyle = C.rimStroke;
        ctx.lineWidth = Math.max(0.8, 1.1 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ropeX * s + 0.3 * s, -4 * s, 1.4 * s, 0, TAU);
        ctx.stroke();
      });

      ctx.strokeStyle = hexToRgba(C.detail, 0.35);
      ctx.lineWidth = Math.max(0.8, 1.1 * s);
      ctx.beginPath();
      ctx.moveTo(-78 * s, -15 * s);
      ctx.lineTo(92 * s, -15 * s);
      ctx.stroke();

      // 竹筏上的小竹篓
      ctx.fillStyle = C.bucket;
      roundRectPath(ctx, 67 * s, -26 * s, 19 * s, 13 * s, 3 * s);
      ctx.fill();
      ctx.strokeStyle = C.bucketStroke;
      ctx.lineWidth = Math.max(0.8, 1.1 * s);
      ctx.stroke();
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(67 * s, -20 * s);
      ctx.lineTo(86 * s, -20 * s);
      ctx.moveTo(67 * s, -15 * s);
      ctx.lineTo(86 * s, -15 * s);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    drawBoatLamp(ctx, s, C, style) {
      ctx.save();
      ctx.lineCap = 'round';
      if (style === 'crimson' || style === 'moon') {
        // 弯杆小灯笼
        ctx.strokeStyle = C.rimStroke;
        ctx.lineWidth = Math.max(1.2, 1.9 * s);
        ctx.beginPath();
        ctx.moveTo(94 * s, -10 * s);
        ctx.lineTo(96 * s, -36 * s);
        ctx.quadraticCurveTo(97 * s, -45 * s, 108 * s, -45 * s);
        ctx.stroke();
        ctx.lineWidth = Math.max(0.8, 1.1 * s);
        ctx.beginPath();
        ctx.moveTo(108 * s, -45 * s);
        ctx.lineTo(108 * s, -38 * s);
        ctx.stroke();
        if (style === 'moon') {
          ctx.shadowColor = C.lantern;
          ctx.shadowBlur = 10 * s;
        }
        ctx.fillStyle = C.lantern;
        ctx.strokeStyle = C.lanternStroke;
        ctx.lineWidth = Math.max(0.9, 1.2 * s);
        ctx.beginPath();
        ctx.ellipse(108 * s, -29 * s, 5.5 * s, 7.5 * s, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = C.accent;
        roundRectPath(ctx, 104 * s, -38 * s, 8 * s, 3.2 * s, 1.6 * s);
        ctx.fill();
        roundRectPath(ctx, 104 * s, -23.5 * s, 8 * s, 3.2 * s, 1.6 * s);
        ctx.fill();
        ctx.strokeStyle = C.accent;
        ctx.lineWidth = Math.max(0.8, 1.2 * s);
        ctx.beginPath();
        ctx.moveTo(108 * s, -20 * s);
        ctx.lineTo(108 * s, -13 * s);
        ctx.stroke();
      } else {
        // 简单的小灯
        ctx.strokeStyle = C.hullStroke;
        ctx.lineWidth = Math.max(1.3, 2 * s);
        ctx.beginPath();
        ctx.moveTo(96 * s, -12 * s);
        ctx.lineTo(96 * s, -34 * s);
        ctx.stroke();
        ctx.fillStyle = C.lantern;
        ctx.beginPath();
        ctx.ellipse(96 * s, -38 * s, 5 * s, 7 * s, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = C.lanternStroke;
        ctx.lineWidth = Math.max(1, 1.1 * s);
        ctx.stroke();
      }
      ctx.restore();
    }

    getPixelSprite(skin) {
      const key = skin.id || skin.style;
      if (!this.pixelSprites[key]) {
        const sprite = D.helpers.characterPixelSprite(skin);
        this.pixelSprites[key] = {
          width: sprite.width,
          height: sprite.height,
          body: makePixelSpriteCanvas(sprite.body, sprite.width, sprite.height),
          arm: makePixelSpriteCanvas(sprite.arm, sprite.width, sprite.height)
        };
      }
      return this.pixelSprites[key];
    }

    drawPixelSpark(ctx, originX, originY, cell, gx, gy, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(originX + gx * cell, originY + (gy - 1) * cell, cell, cell * 3);
      ctx.fillRect(originX + (gx - 1) * cell, originY + gy * cell, cell * 3, cell);
      ctx.restore();
    }

    drawCodeRain(ctx, cx, cy, s, color) {
      const glyphs = ['0', '1', '{', '}', '01', '10'];
      ctx.save();
      ctx.font = Math.max(7, 9 * s) + 'px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = color;
      ctx.shadowBlur = 8 * s;
      for (let i = 0; i < 6; i += 1) {
        const x = cx + (i - 2.5) * 12 * s;
        const phase = (this.clock * (0.22 + i * 0.03) + i * 0.19) % 1;
        const y = cy - 34 * s + phase * 68 * s;
        ctx.globalAlpha = 0.14 + 0.55 * (1 - phase);
        ctx.fillStyle = color;
        ctx.fillText(glyphs[i % glyphs.length], x, y);
      }
      ctx.restore();
    }

    drawCharacterPixelBase(ctx, L) {
      const s = L.s;
      const cell = 2.8 * s;
      const character = this.characterSkin || D.CHARACTER_SKINS[0];
      const C = character.colors;
      const sprite = this.getPixelSprite(character);
      const originX = L.charX - 8 * cell;
      const originY = L.deckY - sprite.height * cell;
      const glow = character.glow;
      ctx.save();
      if (glow) {
        const aura = ctx.createRadialGradient(L.charX, L.deckY - 57 * s, 4 * s, L.charX, L.deckY - 57 * s, 58 * s);
        aura.addColorStop(0, hexToRgba(glow, 0.25));
        aura.addColorStop(1, hexToRgba(glow, 0));
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(L.charX, L.deckY - 57 * s, 58 * s, 0, TAU);
        ctx.fill();
      }
      if (character.codeEffect) {
        this.drawCodeRain(ctx, L.charX, L.deckY - 28 * s, s, character.glow || '#39ff8c');
      }
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprite.body, 0, 0, sprite.width, sprite.height, originX, originY, sprite.width * cell, sprite.height * cell);
      if (character.style === 'dragon') {
        const t = this.clock;
        this.drawPixelSpark(ctx, originX, originY, cell, 17.2, 9 + Math.sin(t * 1.8) * 0.6, C.gem, 0.85);
        this.drawPixelSpark(ctx, originX, originY, cell, 1.2, 7 + Math.sin(t * 2.2 + 1) * 0.5, C.crown, 0.7);
      } else if (character.style === 'crescent') {
        const t = this.clock;
        this.drawPixelSpark(ctx, originX, originY, cell, 16.6, 4 + Math.sin(t * 2) * 0.5, C.star, 0.85);
        this.drawPixelSpark(ctx, originX, originY, cell, 1.6, 10 + Math.sin(t * 1.6 + 2) * 0.6, C.star, 0.7);
      }
      ctx.restore();
    }

    drawCharacterPixelArm(ctx, L) {
      const s = L.s;
      const cell = 2.8 * s;
      const character = this.characterSkin || D.CHARACTER_SKINS[0];
      const sprite = this.getPixelSprite(character);
      const originX = L.charX - 8 * cell;
      const originY = L.deckY - sprite.height * cell;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprite.arm, 0, 0, sprite.width, sprite.height, originX, originY, sprite.width * cell, sprite.height * cell);
      ctx.restore();
    }

    drawCharacterBase(ctx, L) {
      const s = L.s;
      const cx = L.charX;
      const cy = L.deckY;
      const character = this.characterSkin || D.CHARACTER_SKINS[0];
      const C = character.colors;
      const style = character.style;
      const skin = C.skin;
      const hair = C.hair;
      ctx.save();
      ctx.translate(cx, cy);

      if (character.glow) {
        const aura = ctx.createRadialGradient(0, -56 * s, 4 * s, 0, -56 * s, 58 * s);
        aura.addColorStop(0, hexToRgba(character.glow, 0.28));
        aura.addColorStop(1, hexToRgba(character.glow, 0));
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -56 * s, 58 * s, 0, TAU);
        ctx.fill();
      }

      if (style === 'dragon') {
        const wave = Math.sin(this.clock * 2.4);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = hexToRgba(C.ribbon, 0.9);
        ctx.lineWidth = Math.max(2.2, 3.8 * s);
        ctx.shadowColor = C.gem;
        ctx.shadowBlur = 8 * s;
        ctx.beginPath();
        ctx.moveTo(-10 * s, -52 * s);
        ctx.bezierCurveTo(-28 * s, -48 * s + wave * 2.4 * s, -34 * s, -28 * s, -25 * s, -10 * s + wave * 2 * s);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(C.gem, 0.78);
        ctx.beginPath();
        ctx.moveTo(10 * s, -52 * s);
        ctx.bezierCurveTo(28 * s, -48 * s - wave * 2.4 * s, 34 * s, -28 * s, 25 * s, -10 * s - wave * 2 * s);
        ctx.stroke();
        ctx.restore();
      }

      // 腿和鞋
      ctx.fillStyle = C.pants;
      roundRectPath(ctx, -10 * s, -27 * s, 8 * s, 27 * s, 3 * s);
      ctx.fill();
      roundRectPath(ctx, 2 * s, -27 * s, 8 * s, 27 * s, 3 * s);
      ctx.fill();
      ctx.fillStyle = C.shoes;
      ctx.beginPath();
      ctx.ellipse(-7 * s, -1 * s, 8 * s, 3.4 * s, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(7 * s, -1 * s, 8 * s, 3.4 * s, 0, 0, TAU);
      ctx.fill();

      // 上衣
      ctx.fillStyle = C.shirt;
      roundRectPath(ctx, -15 * s, -56 * s, 30 * s, 32 * s, 10 * s);
      ctx.fill();
      ctx.strokeStyle = C.outline;
      ctx.lineWidth = Math.max(1, 1.3 * s);
      ctx.stroke();

      // 救生背心
      ctx.fillStyle = C.vest;
      roundRectPath(ctx, -15 * s, -52 * s, 30 * s, 27 * s, 8 * s);
      ctx.fill();
      ctx.fillStyle = C.shirt;
      ctx.beginPath();
      ctx.moveTo(0, -53 * s);
      ctx.lineTo(-7 * s, -38 * s);
      ctx.lineTo(7 * s, -38 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = C.outline;
      ctx.lineWidth = Math.max(1, 1.2 * s);
      ctx.beginPath();
      ctx.moveTo(0, -37 * s);
      ctx.lineTo(0, -27 * s);
      ctx.stroke();

      // 腰带
      ctx.fillStyle = C.belt;
      roundRectPath(ctx, -15 * s, -29 * s, 30 * s, 4 * s, 2 * s);
      ctx.fill();
      ctx.fillStyle = C.buckle;
      roundRectPath(ctx, -2 * s, -30 * s, 5 * s, 6 * s, 1.5 * s);
      ctx.fill();

      // 围巾
      ctx.fillStyle = C.scarf;
      roundRectPath(ctx, -8 * s, -59 * s, 18 * s, 7 * s, 3.5 * s);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7 * s, -56 * s);
      ctx.quadraticCurveTo(-18 * s, -51 * s, -15 * s, -41 * s);
      ctx.lineTo(-10 * s, -43 * s);
      ctx.quadraticCurveTo(-11 * s, -50 * s, -2 * s, -54 * s);
      ctx.closePath();
      ctx.fill();

      if (style === 'dragon') {
        ctx.save();
        ctx.fillStyle = C.scale;
        ctx.strokeStyle = C.crownStroke;
        ctx.lineWidth = Math.max(0.8, 1.1 * s);
        ctx.beginPath();
        ctx.ellipse(-13 * s, -52 * s, 6.5 * s, 4.2 * s, -0.45, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(13 * s, -52 * s, 6.5 * s, 4.2 * s, 0.45, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(C.gem, 0.45);
        ctx.lineWidth = Math.max(0.7, 0.95 * s);
        for (let row = 0; row < 4; row += 1) {
          for (let col = -2; col <= 2; col += 1) {
            const px = col * 5.2 * s + (row % 2 ? 2.6 * s : 0);
            const py = (-40 + row * 4) * s;
            ctx.beginPath();
            ctx.arc(px, py, 2.8 * s, Math.PI * 0.08, Math.PI * 0.92);
            ctx.stroke();
          }
        }
        ctx.shadowColor = C.gem;
        ctx.shadowBlur = 8 * s;
        ctx.fillStyle = C.gem;
        ctx.beginPath();
        ctx.arc(0, -43 * s, 3.2 * s, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      // 脖子与头
      ctx.fillStyle = C.skinShade;
      ctx.fillRect(-3 * s, -60 * s, 8 * s, 6 * s);
      if (style === 'hood') {
        ctx.fillStyle = C.hat;
        ctx.strokeStyle = C.hatStroke;
        ctx.lineWidth = Math.max(1.1, 1.5 * s);
        ctx.beginPath();
        ctx.ellipse(-1 * s, -70.5 * s, 16 * s, 17.5 * s, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.ellipse(-3 * s, -71 * s, 10.5 * s, 8.5 * s, -0.15, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(2 * s, -67 * s, 10.5 * s, 11.5 * s, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-7.5 * s, -67 * s, 2.8 * s, 3.4 * s, 0, 0, TAU);
      ctx.fill();

      // 五官
      ctx.fillStyle = '#26312f';
      ctx.beginPath();
      ctx.arc(7 * s, -68 * s, 1.55 * s, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = hair;
      ctx.lineWidth = Math.max(1, 1.35 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(3.7 * s, -72.5 * s);
      ctx.quadraticCurveTo(6.5 * s, -74.1 * s, 9.2 * s, -71.9 * s);
      ctx.stroke();
      ctx.strokeStyle = '#9e5b3f';
      ctx.beginPath();
      ctx.arc(7 * s, -63.5 * s, 3 * s, 0.15, 1.4);
      ctx.stroke();
      ctx.fillStyle = 'rgba(232, 115, 87, 0.34)';
      ctx.beginPath();
      ctx.arc(10.3 * s, -64.4 * s, 2.1 * s, 0, TAU);
      ctx.fill();

      // 头部装饰
      if (style === 'straw') {
        ctx.fillStyle = C.hat;
        ctx.strokeStyle = C.hatStroke;
        ctx.lineWidth = Math.max(1, 1.5 * s);
        ctx.beginPath();
        ctx.ellipse(1.5 * s, -75 * s, 21 * s, 5.3 * s, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-11 * s, -77 * s);
        ctx.quadraticCurveTo(-7 * s, -92 * s, 7 * s, -90 * s);
        ctx.quadraticCurveTo(13 * s, -87 * s, 14.5 * s, -77 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = C.hatBand;
        ctx.lineWidth = Math.max(1.4, 2.5 * s);
        ctx.beginPath();
        ctx.moveTo(-9.5 * s, -79.6 * s);
        ctx.quadraticCurveTo(2 * s, -83.6 * s, 13.2 * s, -79.6 * s);
        ctx.stroke();
      } else if (style === 'bandana') {
        const flutter = Math.sin(this.clock * 2.2) * 2 * s;
        ctx.strokeStyle = C.hat;
        ctx.lineWidth = Math.max(2.2, 4.4 * s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-9 * s, -73.5 * s);
        ctx.quadraticCurveTo(2 * s, -80.2 * s, 12.5 * s, -73.3 * s);
        ctx.stroke();
        ctx.fillStyle = C.hat;
        ctx.beginPath();
        ctx.arc(-9 * s, -73.8 * s, 3.3 * s, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = C.hat;
        ctx.lineWidth = Math.max(1.6, 2.4 * s);
        ctx.beginPath();
        ctx.moveTo(-10 * s, -73 * s);
        ctx.quadraticCurveTo(-20 * s + flutter, -67 * s, -17 * s, -57 * s);
        ctx.stroke();
        ctx.strokeStyle = C.hatStroke;
        ctx.lineWidth = Math.max(1, 1.2 * s);
        ctx.beginPath();
        ctx.moveTo(-10.4 * s, -72.4 * s);
        ctx.quadraticCurveTo(-19 * s + flutter, -66 * s, -16.2 * s, -58 * s);
        ctx.stroke();
      } else if (style === 'hood') {
        ctx.strokeStyle = C.hatBand;
        ctx.lineWidth = Math.max(3, 5.2 * s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(2 * s, -66.5 * s, 14.2 * s, Math.PI * 0.82, Math.PI * 1.86);
        ctx.stroke();
        ctx.strokeStyle = C.hatStroke;
        ctx.lineWidth = Math.max(0.9, 1.2 * s);
        ctx.beginPath();
        ctx.arc(2 * s, -66.5 * s, 16.4 * s, Math.PI * 0.84, Math.PI * 1.84);
        ctx.stroke();
      } else if (style === 'cap') {
        ctx.fillStyle = C.hat;
        ctx.strokeStyle = C.hatStroke;
        ctx.lineWidth = Math.max(1.1, 1.5 * s);
        ctx.beginPath();
        ctx.ellipse(1.5 * s, -77 * s, 12.5 * s, 8.4 * s, 0, Math.PI, TAU);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(3 * s, -77.5 * s);
        ctx.quadraticCurveTo(18 * s, -77 * s, 22 * s, -70.5 * s);
        ctx.quadraticCurveTo(14 * s, -72.5 * s, 6 * s, -71.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = C.hatBand;
        ctx.lineWidth = Math.max(1.4, 2.2 * s);
        ctx.beginPath();
        ctx.moveTo(-9.4 * s, -78.5 * s);
        ctx.quadraticCurveTo(1.5 * s, -82.4 * s, 12.8 * s, -78.2 * s);
        ctx.stroke();
        ctx.strokeStyle = C.hatStroke;
        ctx.lineWidth = Math.max(1.2, 2 * s);
        ctx.beginPath();
        ctx.moveTo(-8.5 * s, -72.7 * s);
        ctx.lineTo(14.5 * s, -72.6 * s);
        ctx.stroke();
        ctx.fillStyle = C.frame;
        ctx.beginPath();
        ctx.arc(1.4 * s, -73 * s, 3.8 * s, 0, TAU);
        ctx.arc(10.2 * s, -72.6 * s, 3.8 * s, 0, TAU);
        ctx.fill();
        ctx.fillStyle = C.lens;
        ctx.beginPath();
        ctx.arc(1.4 * s, -73 * s, 2.6 * s, 0, TAU);
        ctx.arc(10.2 * s, -72.6 * s, 2.6 * s, 0, TAU);
        ctx.fill();
      } else if (style === 'crescent') {
        ctx.save();
        ctx.strokeStyle = C.hat;
        ctx.lineWidth = Math.max(2, 3.2 * s);
        ctx.lineCap = 'round';
        ctx.shadowColor = character.glow || C.hat;
        ctx.shadowBlur = 12 * s;
        ctx.beginPath();
        ctx.arc(1 * s, -84 * s, 9 * s, Math.PI * 0.28, Math.PI * 1.58);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = C.hatBand;
        ctx.lineWidth = Math.max(1.2, 1.8 * s);
        ctx.beginPath();
        ctx.moveTo(-8.8 * s, -74.8 * s);
        ctx.quadraticCurveTo(1 * s, -78.4 * s, 11 * s, -74.3 * s);
        ctx.stroke();
        drawSparkle(ctx, -12 * s, -79 * s, 3 * s, C.star);
        drawSparkle(ctx, 14 * s, -87 * s, 2.2 * s, C.star);
        drawSparkle(ctx, 7 * s, -97 * s, 2.6 * s, C.star);
      } else if (style === 'dragon') {
        const sway = Math.sin(this.clock * 2.1) * 1.6 * s;
        ctx.save();
        ctx.strokeStyle = C.crown;
        ctx.lineWidth = Math.max(2.2, 3.4 * s);
        ctx.lineCap = 'round';
        ctx.shadowColor = C.gem;
        ctx.shadowBlur = 8 * s;
        ctx.beginPath();
        ctx.moveTo(-4 * s, -81 * s);
        ctx.quadraticCurveTo(-13 * s, -93 * s + sway, -10 * s, -103 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(9 * s, -81 * s);
        ctx.quadraticCurveTo(18 * s, -93 * s - sway, 15 * s, -103 * s);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = C.crown;
        ctx.strokeStyle = C.crownStroke;
        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.beginPath();
        ctx.moveTo(-11 * s, -76 * s);
        ctx.lineTo(-13 * s, -87 * s);
        ctx.lineTo(-6 * s, -82 * s);
        ctx.lineTo(1 * s, -91 * s);
        ctx.lineTo(8 * s, -82 * s);
        ctx.lineTo(15 * s, -87 * s);
        ctx.lineTo(12 * s, -76 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = C.gem;
        ctx.beginPath();
        ctx.arc(1 * s, -80 * s, 2.4 * s, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-11 * s, -64 * s, 1.6 * s, 0, TAU);
        ctx.arc(15 * s, -64 * s, 1.6 * s, 0, TAU);
        ctx.fill();
        drawSparkle(ctx, -22 * s, -74 * s, 3.2 * s, C.gem);
        drawSparkle(ctx, 22 * s, -84 * s, 2.6 * s, C.hat);
        drawSparkle(ctx, 12 * s, -105 * s, 2.2 * s, C.ribbon);
        ctx.save();
        ctx.shadowColor = C.gem;
        ctx.shadowBlur = 12 * s;
        ctx.fillStyle = C.gem;
        ctx.beginPath();
        ctx.arc(24 * s, -58 * s, 3.5 * s, 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = C.crown;
        ctx.lineWidth = Math.max(0.9, 1.3 * s);
        ctx.beginPath();
        ctx.arc(24 * s, -58 * s, 6.5 * s, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawRod(ctx, L, rod) {
      if (this.isMinecraftCombo()) {
        this.drawMinecraftRod(ctx, L, rod);
        return;
      }
      const s = L.s;
      const rodDef = this.limitedRod ? D.LIMITED_ROD : (D.RODS[this.rodLevel - 1] || D.RODS[0]);
      const base = rod.base;
      const tip = rod.tip;
      const control = rod.control;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (this.limitedRod) {
        ctx.save();
        ctx.shadowColor = rodDef.glow || rodDef.accent;
        ctx.shadowBlur = 10 * s;
        ctx.strokeStyle = hexToRgba(rodDef.accent, 0.5);
        ctx.lineWidth = Math.max(4.5, 8 * s);
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(30, 22, 14, 0.2)';
      ctx.lineWidth = Math.max(3, 5.8 * s);
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
      ctx.stroke();
      ctx.strokeStyle = rodDef.color;
      ctx.lineWidth = Math.max(2.2, 4.1 * s);
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(rodDef.accent, 0.72);
      ctx.lineWidth = Math.max(0.8, 1.2 * s);
      const highlightA = { x: lerp(base.x, control.x, 0.3), y: lerp(base.y, control.y, 0.3) - 1.2 * s };
      const highlightB = { x: lerp(control.x, tip.x, 0.6), y: lerp(control.y, tip.y, 0.6) - 1.2 * s };
      ctx.beginPath();
      ctx.moveTo(highlightA.x, highlightA.y);
      ctx.quadraticCurveTo(control.x, control.y - 1.5 * s, highlightB.x, highlightB.y);
      ctx.stroke();

      if (this.limitedRod) {
        [0.46, 0.72].forEach(function (t) {
          const point = quadPoint(base, control, tip, t);
          ctx.save();
          ctx.translate(point.x, point.y);
          ctx.shadowColor = rodDef.glow || rodDef.accent;
          ctx.shadowBlur = 8 * s;
          ctx.fillStyle = rodDef.glow || rodDef.accent;
          ctx.fillRect(-0.8 * s, -2.4 * s, 1.6 * s, 4.8 * s);
          ctx.fillRect(-2.4 * s, -0.8 * s, 4.8 * s, 1.6 * s);
          ctx.restore();
        });
      }

      // 导环
      const ringTs = [0.38, 0.62, 0.84];
      ctx.strokeStyle = hexToRgba(rodDef.accent, 0.8);
      ctx.lineWidth = Math.max(0.8, 1.4 * s);
      ringTs.forEach(function (t) {
        const point = quadPoint(base, control, tip, t);
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2.5 * s, 0, TAU);
        ctx.stroke();
      });

      // 卷线轮
      const reelCenter = quadPoint(base, control, tip, 0.16);
      ctx.fillStyle = rodDef.reel || '#4c3b2e';
      ctx.beginPath();
      ctx.arc(reelCenter.x, reelCenter.y + 5 * s, 5.8 * s, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rodDef.accent;
      ctx.beginPath();
      ctx.arc(reelCenter.x, reelCenter.y + 5 * s, 2.2 * s, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    drawMinecraftRod(ctx, L, rod) {
      const s = L.s;
      const base = rod.base;
      const control = rod.control;
      const tip = rod.tip;
      const steps = 15;
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // 深色像素描边。
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const point = quadPoint(base, control, tip, t);
        const size = Math.max(2.4, (6.7 - t * 2.6) * s);
        ctx.fillStyle = '#3b2a1a';
        ctx.fillRect(point.x - size / 2 - 0.8 * s, point.y - size / 2 - 0.8 * s, size + 1.6 * s, size + 1.6 * s);
      }

      // 橡木钓竿的像素段。
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const point = quadPoint(base, control, tip, t);
        const size = Math.max(1.8, (4.9 - t * 1.9) * s);
        ctx.fillStyle = i % 3 === 0 ? '#875a32' : (i % 3 === 1 ? '#a17040' : '#79502d');
        ctx.fillRect(point.x - size / 2, point.y - size / 2, size, size);
      }

      // 灰黑色的方块卷线轮。
      const reel = quadPoint(base, control, tip, 0.14);
      ctx.fillStyle = '#2f2f2f';
      ctx.fillRect(reel.x + 1.5 * s, reel.y + 5.5 * s, 10 * s, 9 * s);
      ctx.fillStyle = '#666666';
      ctx.fillRect(reel.x + 2.4 * s, reel.y + 6.3 * s, 8.2 * s, 7.4 * s);
      ctx.fillStyle = '#c4c4c4';
      ctx.fillRect(reel.x + 3.3 * s, reel.y + 7.2 * s, 2.1 * s, 2.1 * s);
      ctx.fillRect(reel.x + 7.2 * s, reel.y + 10.1 * s, 2.1 * s, 2.1 * s);

      // 竿尖的浅色小方块。
      ctx.fillStyle = '#d6ac72';
      ctx.fillRect(tip.x - 2 * s, tip.y - 2 * s, 4 * s, 4 * s);
      ctx.restore();
    }

    drawCharacterArm(ctx, L, rod) {
      const s = L.s;
      const shoulder = { x: L.charX + 5 * s, y: L.deckY - 46 * s };
      const hand = rod.hand;
      const elbow = {
        x: lerp(shoulder.x, hand.x, 0.55),
        y: lerp(shoulder.y, hand.y, 0.55) + 4 * s
      };
      const character = this.characterSkin || D.CHARACTER_SKINS[0];
      const C = character.colors;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = C.outline;
      ctx.lineWidth = Math.max(4.6, 8.4 * s);
      ctx.beginPath();
      ctx.moveTo(shoulder.x, shoulder.y);
      ctx.quadraticCurveTo(elbow.x, elbow.y + 1.2 * s, hand.x, hand.y);
      ctx.stroke();
      ctx.strokeStyle = C.sleeve;
      ctx.lineWidth = Math.max(3.5, 7.2 * s);
      ctx.beginPath();
      ctx.moveTo(shoulder.x, shoulder.y);
      ctx.quadraticCurveTo(elbow.x, elbow.y, hand.x, hand.y);
      ctx.stroke();
      ctx.fillStyle = C.skin;
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 4.4 * s, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = C.outline;
      ctx.lineWidth = Math.max(0.9, 1.2 * s);
      ctx.stroke();
      ctx.restore();
    }

    drawFishing(ctx, L, rod) {
      if (this.mode === 'idle') return;
      const s = L.s;
      const tip = rod.tip;
      const targetX = L.castX;
      const restBobY = L.surfaceY + 1.5 * s;
      const progress = this.mode === 'casting' ? this.getCastProgress() : 1;
      const flight = easeInOutCubic(clamp(progress / 0.55, 0, 1));
      const sink = easeOutCubic(clamp((progress - 0.55) / 0.45, 0, 1));
      const floating = Math.sin(this.clock * 2.2) * 1.2 * s;
      const biteDip = this.mode === 'bite'
        ? 6.5 * s + Math.sin(this.clock * 24) * 2 * s
        : this.mode === 'reeling'
          ? 9 * s + Math.sin(this.clock * 18) * 2.8 * s
          : 0;
      let bobber;
      let hook;

      if (progress < 0.55 && this.mode === 'casting') {
        const start = { x: tip.x, y: tip.y };
        const end = { x: targetX, y: L.surfaceY };
        const control = {
          x: lerp(start.x, end.x, 0.58),
          y: Math.min(start.y, end.y) - 45 * s
        };
        const point = quadPoint(start, control, end, flight);
        bobber = { x: point.x, y: point.y, flying: true };
        hook = { x: point.x + 3 * s, y: point.y + 12 * s };
      } else {
        bobber = { x: targetX, y: restBobY + floating + biteDip, flying: false };
        const sinkDepth = this.mode === 'casting'
          ? (L.hookY - L.surfaceY) * sink
          : L.hookY - L.surfaceY;
        hook = {
          x: targetX + Math.sin(this.clock * 1.7) * 2.6 * s,
          y: L.surfaceY + sinkDepth
        };
      }

      const baitColor = (D.BAITS[this.baitLevel - 1] || D.BAITS[0]).color;

      ctx.save();
      // 斜向的主线
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.84)';
      ctx.lineWidth = Math.max(1, 1.35 * s);
      const lineControl = {
        x: lerp(tip.x, bobber.x, 0.54),
        y: Math.max(tip.y, bobber.y) - 14 * s + Math.sin(this.clock * 1.8) * 2.4 * s
      };
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo(lineControl.x, lineControl.y, bobber.x, bobber.y - 15 * s);
      ctx.stroke();
      if (this.mode === 'reeling' || this.mode === 'bite') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = Math.max(1, 1.8 * s);
        ctx.stroke();
      }

      // 水下的线
      if (!bobber.flying) {
        ctx.strokeStyle = 'rgba(228, 247, 242, 0.62)';
        ctx.lineWidth = Math.max(0.8, 1.1 * s);
        ctx.beginPath();
        ctx.moveTo(bobber.x, bobber.y + 6 * s);
        ctx.quadraticCurveTo(targetX + Math.sin(this.clock * 1.4) * 3 * s, lerp(bobber.y, hook.y, 0.5), hook.x, hook.y);
        ctx.stroke();
      }

      // 鱼钩
      ctx.strokeStyle = '#dce8e8';
      ctx.fillStyle = '#dce8e8';
      ctx.lineWidth = Math.max(1.2, 1.7 * s);
      ctx.beginPath();
      ctx.moveTo(hook.x, hook.y - 7 * s);
      ctx.lineTo(hook.x, hook.y + 1 * s);
      ctx.quadraticCurveTo(hook.x - 1 * s, hook.y + 8 * s, hook.x - 7 * s, hook.y + 5.5 * s);
      ctx.stroke();
      ctx.fillStyle = baitColor;
      ctx.beginPath();
      ctx.ellipse(hook.x - 7 * s, hook.y + 4.6 * s, 4.2 * s, 3.1 * s, -0.5, 0, TAU);
      ctx.fill();

      // 浮漂
      if (bobber.flying) {
        ctx.save();
        ctx.translate(bobber.x, bobber.y);
        ctx.rotate(Math.sin(this.clock * 8) * 0.25 + 0.15);
      } else {
        ctx.save();
        ctx.translate(bobber.x, bobber.y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = Math.max(1, 1.2 * s);
      ctx.beginPath();
      ctx.moveTo(0, -14 * s);
      ctx.lineTo(0, -5 * s);
      ctx.stroke();
      ctx.fillStyle = '#f7f1dd';
      ctx.strokeStyle = 'rgba(44, 61, 65, 0.7)';
      ctx.lineWidth = Math.max(0.9, 1.2 * s);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5 * s, 9 * s, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2 * s, 8.7 * s, 0, 0, TAU);
      ctx.clip();
      ctx.fillStyle = '#e95c47';
      ctx.fillRect(-8 * s, -10 * s, 16 * s, 9.5 * s);
      ctx.restore();
      ctx.fillStyle = '#ef6a52';
      ctx.beginPath();
      ctx.arc(0, -14 * s, 2.2 * s, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    }
  }

  window.LakeScene = LakeScene;
})();
