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

  function quadPoint(p0, cp, p1, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * cp.x + t * t * p1.x,
      y: inv * inv * p0.y + 2 * inv * t * cp.y + t * t * p1.y
    };
  }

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
      this.rodLevel = 1;
      this.lineLevel = 1;
      this.baitLevel = 1;
      this.cast = { targetRatio: 0.63, startWall: 0, duration: T.castMs };
      this.ripples = [];
      this.sparkles = [];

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

      for (let i = 0; i < CFG.FISH_COUNT; i += 1) {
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
      this.rodLevel = clamp(Number(rodLevel) || 1, 1, 5);
      this.lineLevel = clamp(Number(lineLevel) || 1, 1, 5);
      this.baitLevel = clamp(Number(baitLevel) || 1, 1, 5);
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
      const total = D.SPECIES.reduce(function (sum, species) {
        return sum + species.spawn;
      }, 0);
      let roll = Math.random() * total;
      for (let i = 0; i < D.SPECIES.length; i += 1) {
        roll -= D.SPECIES[i].spawn;
        if (roll <= 0) return D.SPECIES[i];
      }
      return D.SPECIES[0];
    }

    spawnFish(fromEdge) {
      const species = this.pickSpecies();
      const weight = U.rollWeight(species);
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
      this.spawnFish(Math.random() < 0.5 ? -1 : 1);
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
      this.drawFishSchool(ctx, L);
      this.drawSparkles(ctx, L);
      this.drawSurface(ctx, L);
      this.drawRipples(ctx, L);
      this.drawBoat(ctx, L);
      this.drawCharacterBase(ctx, L);
      this.drawRod(ctx, L, rod);
      this.drawCharacterArm(ctx, L, rod);
      this.drawFishing(ctx, L, rod);
    }

    drawSky(ctx, L) {
      const W = L.W;
      const H = L.H;
      const surfaceY = L.surfaceY;
      const s = L.s;
      const sky = ctx.createLinearGradient(0, 0, 0, surfaceY + 6);
      sky.addColorStop(0, '#4d9fcb');
      sky.addColorStop(0.4, '#8fd1e2');
      sky.addColorStop(0.74, '#f8e7bb');
      sky.addColorStop(1, '#ffd79f');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, surfaceY + 2);

      const sunX = W * 0.81;
      const sunY = surfaceY * 0.34;
      const sunR = Math.max(24, surfaceY * 0.19);
      const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3.4);
      sunGlow.addColorStop(0, 'rgba(255, 238, 174, 0.92)');
      sunGlow.addColorStop(0.35, 'rgba(255, 221, 140, 0.34)');
      sunGlow.addColorStop(1, 'rgba(255, 221, 140, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff3c7';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, TAU);
      ctx.fill();

      for (let i = 0; i < this.cloudDefs.length; i += 1) {
        const cloud = this.cloudDefs[i];
        const drift = this.clock * cloud.speed * W;
        const x = ((cloud.x * W + drift + 140 * s) % (W + 280 * s)) - 140 * s;
        const y = cloud.y * surfaceY;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s * cloud.scale, s * cloud.scale);
        ctx.globalAlpha = cloud.alpha;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-20, 2, 22, 12, 0, 0, TAU);
        ctx.ellipse(0, -7, 22, 17, 0, 0, TAU);
        ctx.ellipse(25, -1, 22, 14, 0, 0, TAU);
        ctx.ellipse(47, 5, 15, 9, 0, 0, TAU);
        ctx.ellipse(10, 9, 42, 11, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.strokeStyle = 'rgba(37, 83, 95, 0.38)';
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

    drawMountains(ctx, L) {
      const W = L.W;
      const surfaceY = L.surfaceY;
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
      farGradient.addColorStop(0, 'rgba(111, 163, 174, 0.92)');
      farGradient.addColorStop(1, 'rgba(158, 197, 191, 0.66)');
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
        ctx.fillStyle = 'rgba(255, 248, 224, 0.78)';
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
      nearGradient.addColorStop(0, '#4f8384');
      nearGradient.addColorStop(1, '#3b6962');
      ctx.fillStyle = nearGradient;
      ctx.fill();
      ctx.restore();
    }

    drawShore(ctx, L) {
      const W = L.W;
      const surfaceY = L.surfaceY;
      const s = L.s;
      ctx.save();
      // 远岸的树冠
      for (let i = 0; i < 30; i += 1) {
        const x = (i / 29) * W;
        const noise = seeded(i, 4.2);
        const treeHeight = (8 + noise * 15) * s;
        ctx.fillStyle = 'rgba(37, 82, 70, 0.94)';
        ctx.beginPath();
        ctx.arc(x, surfaceY - treeHeight * 0.55, (5 + noise * 7) * s, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(31, 70, 61, 0.95)';
        ctx.beginPath();
        ctx.arc(x + 6 * s, surfaceY - treeHeight * 0.28, (4 + noise * 5) * s, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#315d50';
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
      ctx.fillStyle = '#ead6b4';
      ctx.fillRect(houseX, houseBase - 21 * s, 30 * s, 21 * s);
      ctx.fillStyle = '#b35e3a';
      ctx.beginPath();
      ctx.moveTo(houseX - 6 * s, houseBase - 21 * s);
      ctx.lineTo(houseX + 15 * s, houseBase - 37 * s);
      ctx.lineTo(houseX + 36 * s, houseBase - 21 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6e4a32';
      ctx.fillRect(houseX + 20 * s, houseBase - 16 * s, 6 * s, 16 * s);
      ctx.fillStyle = '#ffd675';
      ctx.fillRect(houseX + 6 * s, houseBase - 16 * s, 8 * s, 8 * s);
      ctx.strokeStyle = 'rgba(255, 229, 166, 0.9)';
      ctx.lineWidth = 1.2 * s;
      ctx.strokeRect(houseX + 6 * s, houseBase - 16 * s, 8 * s, 8 * s);
      ctx.restore();
    }

    drawWater(ctx, L) {
      const W = L.W;
      const H = L.H;
      const surfaceY = L.surfaceY;
      const waterH = L.waterH;
      const s = L.s;

      const water = ctx.createLinearGradient(0, surfaceY, 0, H);
      water.addColorStop(0, '#329fb2');
      water.addColorStop(0.36, '#17788f');
      water.addColorStop(0.78, '#0c4d66');
      water.addColorStop(1, '#082f46');
      ctx.fillStyle = water;
      ctx.fillRect(0, surfaceY, W, waterH + 1);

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
        ray.addColorStop(0, 'rgba(176, 234, 222, 0.105)');
        ray.addColorStop(1, 'rgba(176, 234, 222, 0)');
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
      bedGradient.addColorStop(0, 'rgba(18, 64, 72, 0.1)');
      bedGradient.addColorStop(0.45, 'rgba(18, 63, 67, 0.78)');
      bedGradient.addColorStop(1, 'rgba(6, 31, 43, 1)');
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
        ctx.fillStyle = index % 2 === 0 ? 'rgba(21, 64, 71, 0.92)' : 'rgba(32, 80, 82, 0.8)';
        ctx.beginPath();
        ctx.ellipse(stone[0] * W, H - stone[1] * s * 2.4, rx, ry, 0, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(112, 157, 149, 0.2)';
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
      plantData.forEach((plant) => {
        const baseX = plant[0] * W;
        const height = plant[1] * Math.min(135 * s, waterH * 0.48);
        const sway = Math.sin(this.clock * 1.1 + plant[3]) * 10 * s;
        const baseY = H - 9 * s;
        ctx.strokeStyle = 'rgba(26, 94, 81, 0.85)';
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
          ctx.fillStyle = j % 2 === 0 ? 'rgba(38, 120, 97, 0.82)' : 'rgba(29, 101, 88, 0.78)';
          ctx.beginPath();
          ctx.ellipse(leafX, leafY, 12 * s * plant[2], 4.2 * s * plant[2], j % 2 === 0 ? -0.55 : 0.5, 0, TAU);
          ctx.fill();
        }
      });
    }

    drawBubbles(ctx, L) {
      const L2 = L;
      ctx.save();
      for (let i = 0; i < this.ambientBubbles.length; i += 1) {
        const bubble = this.ambientBubbles[i];
        const x = bubble.x * L2.W + Math.sin(this.clock * 1.3 + bubble.wobble) * 6 * L2.s;
        const y = L2.surfaceY + 28 * L2.s + bubble.y * (L2.waterH - 55 * L2.s);
        ctx.globalAlpha = 0.22 + (1 - bubble.y) * 0.2;
        ctx.fillStyle = 'rgba(210, 247, 240, 0.44)';
        ctx.beginPath();
        ctx.arc(x, y, bubble.r * L2.s * 1.2, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 251, 247, 0.65)';
        ctx.lineWidth = Math.max(0.7, L2.s);
        ctx.stroke();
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
      ctx.save();

      // 太阳倒影
      const sunX = W * 0.81;
      for (let i = 0; i < 6; i += 1) {
        const width = (28 - i * 3) * s * (0.82 + Math.sin(this.clock * 1.2 + i) * 0.16);
        ctx.fillStyle = 'rgba(255, 222, 150, ' + (0.24 - i * 0.025) + ')';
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
        ctx.strokeStyle = layer === 0 ? 'rgba(226, 250, 244, 0.22)' : 'rgba(226, 250, 244, 0.1)';
        ctx.lineWidth = Math.max(1, (1.8 - layer * 0.7) * s);
        ctx.stroke();
      }

      // 几片睡莲叶
      const padData = [[0.91, 0.64], [0.84, 0.78], [0.965, 0.9]];
      padData.forEach((pad, index) => {
        const px = pad[0] * W;
        const py = surfaceY + pad[1] * 20 * s + Math.sin(this.clock * 1.5 + index) * 1.4 * s;
        const pr = (10 + index * 2) * s;
        ctx.fillStyle = 'rgba(52, 124, 81, 0.9)';
        ctx.beginPath();
        ctx.ellipse(px, py, pr, pr * 0.34, 0, 0.12, TAU - 0.1);
        ctx.lineTo(px, py);
        ctx.closePath();
        ctx.fill();
        if (index === 0) {
          ctx.fillStyle = '#ffcfcb';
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
          ctx.strokeStyle = 'rgba(224, 250, 243, ' + alpha + ')';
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
      ctx.save();

      // 倒影
      ctx.fillStyle = 'rgba(2, 25, 35, 0.25)';
      ctx.beginPath();
      ctx.ellipse(bx + 8 * s, by + 27 * s, 108 * s, 13 * s, 0, 0, TAU);
      ctx.fill();

      ctx.translate(bx, by);
      // 船身
      ctx.beginPath();
      ctx.moveTo(-88 * s, -8 * s);
      ctx.lineTo(104 * s, -10 * s);
      ctx.quadraticCurveTo(93 * s, 15 * s, 48 * s, 23 * s);
      ctx.lineTo(-40 * s, 23 * s);
      ctx.quadraticCurveTo(-81 * s, 17 * s, -88 * s, -8 * s);
      ctx.closePath();
      const hull = ctx.createLinearGradient(0, -10 * s, 0, 24 * s);
      hull.addColorStop(0, '#a87143');
      hull.addColorStop(0.55, '#8a5832');
      hull.addColorStop(1, '#643a22');
      ctx.fillStyle = hull;
      ctx.fill();
      ctx.strokeStyle = '#4e2f1c';
      ctx.lineWidth = Math.max(1.4, 2 * s);
      ctx.stroke();

      // 船舷
      ctx.fillStyle = '#d4a066';
      roundRectPath(ctx, -86 * s, -13 * s, 189 * s, 7 * s, 3.5 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(80, 46, 24, 0.55)';
      ctx.lineWidth = Math.max(1, 1.3 * s);
      ctx.stroke();

      // 船板
      ctx.fillStyle = 'rgba(72, 42, 25, 0.35)';
      roundRectPath(ctx, -66 * s, -10 * s, 150 * s, 4 * s, 2 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60, 34, 20, 0.32)';
      ctx.lineWidth = Math.max(1, 1.2 * s);
      ctx.beginPath();
      ctx.moveTo(-70 * s, 1 * s);
      ctx.quadraticCurveTo(0, 5 * s, 88 * s, 0);
      ctx.moveTo(-61 * s, 10 * s);
      ctx.quadraticCurveTo(4, 13 * s, 70 * s, 9 * s);
      ctx.stroke();

      // 船头的小木桶
      ctx.fillStyle = '#d7b37e';
      roundRectPath(ctx, 68 * s, -28 * s, 20 * s, 17 * s, 3.5 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(83, 53, 31, 0.6)';
      ctx.lineWidth = Math.max(1, 1.2 * s);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(83, 53, 31, 0.45)';
      ctx.beginPath();
      ctx.moveTo(68 * s, -21 * s);
      ctx.lineTo(88 * s, -21 * s);
      ctx.moveTo(68 * s, -15 * s);
      ctx.lineTo(88 * s, -15 * s);
      ctx.stroke();

      // 船头的小灯
      ctx.strokeStyle = '#4f3422';
      ctx.lineWidth = Math.max(1.3, 2 * s);
      ctx.beginPath();
      ctx.moveTo(96 * s, -12 * s);
      ctx.lineTo(96 * s, -34 * s);
      ctx.stroke();
      ctx.fillStyle = '#ffd77e';
      ctx.beginPath();
      ctx.ellipse(96 * s, -38 * s, 5 * s, 7 * s, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(79, 52, 34, 0.7)';
      ctx.lineWidth = Math.max(1, 1.1 * s);
      ctx.stroke();
      ctx.restore();
    }

    drawCharacterBase(ctx, L) {
      const s = L.s;
      const cx = L.charX;
      const cy = L.deckY;
      const skin = '#f2c49b';
      const hair = '#3d2b21';
      ctx.save();
      ctx.translate(cx, cy);

      // 腿和鞋
      ctx.fillStyle = '#274658';
      roundRectPath(ctx, -10 * s, -27 * s, 8 * s, 27 * s, 3 * s);
      ctx.fill();
      roundRectPath(ctx, 2 * s, -27 * s, 8 * s, 27 * s, 3 * s);
      ctx.fill();
      ctx.fillStyle = '#4b3629';
      ctx.beginPath();
      ctx.ellipse(-7 * s, -1 * s, 8 * s, 3.4 * s, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(7 * s, -1 * s, 8 * s, 3.4 * s, 0, 0, TAU);
      ctx.fill();

      // 上衣
      ctx.fillStyle = '#f4e3c1';
      roundRectPath(ctx, -15 * s, -56 * s, 30 * s, 32 * s, 10 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70, 45, 30, 0.22)';
      ctx.lineWidth = Math.max(1, 1.3 * s);
      ctx.stroke();

      // 救生背心
      ctx.fillStyle = '#e27b3f';
      roundRectPath(ctx, -15 * s, -52 * s, 30 * s, 27 * s, 8 * s);
      ctx.fill();
      ctx.fillStyle = '#f4e3c1';
      ctx.beginPath();
      ctx.moveTo(0, -53 * s);
      ctx.lineTo(-7 * s, -38 * s);
      ctx.lineTo(7 * s, -38 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(90, 39, 21, 0.45)';
      ctx.lineWidth = Math.max(1, 1.2 * s);
      ctx.beginPath();
      ctx.moveTo(0, -37 * s);
      ctx.lineTo(0, -27 * s);
      ctx.stroke();

      // 腰带
      ctx.fillStyle = '#5a3e29';
      roundRectPath(ctx, -15 * s, -29 * s, 30 * s, 4 * s, 2 * s);
      ctx.fill();
      ctx.fillStyle = '#e9ba62';
      roundRectPath(ctx, -2 * s, -30 * s, 5 * s, 6 * s, 1.5 * s);
      ctx.fill();

      // 围巾
      ctx.fillStyle = '#2f8b8f';
      roundRectPath(ctx, -8 * s, -59 * s, 18 * s, 7 * s, 3.5 * s);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7 * s, -56 * s);
      ctx.quadraticCurveTo(-18 * s, -51 * s, -15 * s, -41 * s);
      ctx.lineTo(-10 * s, -43 * s);
      ctx.quadraticCurveTo(-11 * s, -50 * s, -2 * s, -54 * s);
      ctx.closePath();
      ctx.fill();

      // 脖子与头
      ctx.fillStyle = '#e3b184';
      ctx.fillRect(-3 * s, -60 * s, 8 * s, 6 * s);
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.ellipse(-3 * s, -71 * s, 10.5 * s, 8.5 * s, -0.15, 0, TAU);
      ctx.fill();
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

      // 草帽
      ctx.fillStyle = '#edc46c';
      ctx.strokeStyle = '#b7893d';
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
      ctx.strokeStyle = '#c7563d';
      ctx.lineWidth = Math.max(1.4, 2.5 * s);
      ctx.beginPath();
      ctx.moveTo(-9.5 * s, -79.6 * s);
      ctx.quadraticCurveTo(2 * s, -83.6 * s, 13.2 * s, -79.6 * s);
      ctx.stroke();
      ctx.restore();
    }

    drawRod(ctx, L, rod) {
      const s = L.s;
      const rodDef = D.RODS[this.rodLevel - 1] || D.RODS[0];
      const base = rod.base;
      const tip = rod.tip;
      const control = rod.control;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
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
      ctx.fillStyle = '#4c3b2e';
      ctx.beginPath();
      ctx.arc(reelCenter.x, reelCenter.y + 5 * s, 5.8 * s, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rodDef.accent;
      ctx.beginPath();
      ctx.arc(reelCenter.x, reelCenter.y + 5 * s, 2.2 * s, 0, TAU);
      ctx.fill();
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
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(70, 45, 30, 0.2)';
      ctx.lineWidth = Math.max(4.6, 8.4 * s);
      ctx.beginPath();
      ctx.moveTo(shoulder.x, shoulder.y);
      ctx.quadraticCurveTo(elbow.x, elbow.y + 1.2 * s, hand.x, hand.y);
      ctx.stroke();
      ctx.strokeStyle = '#f4e3c1';
      ctx.lineWidth = Math.max(3.5, 7.2 * s);
      ctx.beginPath();
      ctx.moveTo(shoulder.x, shoulder.y);
      ctx.quadraticCurveTo(elbow.x, elbow.y, hand.x, hand.y);
      ctx.stroke();
      ctx.fillStyle = '#f2c49b';
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 4.4 * s, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 72, 45, 0.38)';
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
