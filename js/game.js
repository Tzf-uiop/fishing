(function () {
  'use strict';

  const D = window.FISHING_DATA;
  if (!D || !window.LakeScene) return;

  const U = D.helpers;
  const SPECIES = D.SPECIES;
  const SPECIES_BY_ID = D.SPECIES_BY_ID;
  const RODS = D.RODS;
  const LINES = D.LINES;
  const BAITS = D.BAITS;
  const RARITY = D.RARITY;
  const CFG = D.CONFIG;
  const T = CFG.TIMING;
  const TAU = Math.PI * 2;
  const SAVE_KEY = CFG.SAVE_KEY;
  const $ = function (id) {
    return document.getElementById(id);
  };

  const els = {
    coinCount: $('coinCount'),
    baitCount: $('baitCount'),
    warehouseBadge: $('warehouseBadge'),
    checkinBtn: $('checkinBtn'),
    checkinDot: $('checkinDot'),
    warehouseBtn: $('warehouseBtn'),
    shopBtn: $('shopBtn'),
    helpBtn: $('helpBtn'),
    soundBtn: $('soundBtn'),
    soundOnIcon: $('soundOnIcon'),
    soundOffIcon: $('soundOffIcon'),
    stageShell: $('stageShell'),
    lake: $('lake'),
    bitePrompt: $('bitePrompt'),
    biteBar: $('biteBar'),
    pondCountChip: $('pondCountChip'),
    statusBanner: $('statusBanner'),
    statusWrap: document.querySelector('.stage-status-wrap'),
    probBar: $('probBar'),
    probGreen: $('probGreen'),
    probYellow: $('probYellow'),
    probRed: $('probRed'),
    statBite: $('statBite'),
    statGreen: $('statGreen'),
    statYellow: $('statYellow'),
    statSnap: $('statSnap'),
    rodPillName: $('rodPillName'),
    rodPillLv: $('rodPillLv'),
    linePillName: $('linePillName'),
    linePillLv: $('linePillLv'),
    baitPillName: $('baitPillName'),
    baitPillLv: $('baitPillLv'),
    castBtn: $('castBtn'),
    castBtnText: $('castBtnText'),
    castBtnSub: $('castBtnSub'),
    sideRodName: $('sideRodName'),
    sideRodLv: $('sideRodLv'),
    sideRodPips: $('sideRodPips'),
    sideRodEffect: $('sideRodEffect'),
    sideLineName: $('sideLineName'),
    sideLineLv: $('sideLineLv'),
    sideLinePips: $('sideLinePips'),
    sideLineEffect: $('sideLineEffect'),
    sideBaitName: $('sideBaitName'),
    sideBaitLv: $('sideBaitLv'),
    sideBaitPips: $('sideBaitPips'),
    sideBaitEffect: $('sideBaitEffect'),
    gearShopBtn: $('gearShopBtn'),
    logList: $('logList'),
    footerHelpBtn: $('footerHelpBtn'),
    modalCheckin: $('modalCheckin'),
    modalWarehouse: $('modalWarehouse'),
    modalShop: $('modalShop'),
    modalHelp: $('modalHelp'),
    modalFight: $('modalFight'),
    checkinBody: $('checkinBody'),
    warehouseBody: $('warehouseBody'),
    shopBody: $('shopBody'),
    helpBody: $('helpBody'),
    fightFish: $('fightFish'),
    fightInfo: $('fightInfo'),
    fightActions: $('fightActions'),
    fightResult: $('fightResult'),
    spinBtn: $('spinBtn'),
    fightRoundChip: $('fightRoundChip'),
    wheelCanvas: $('wheelCanvas'),
    wheelHub: $('wheelHub'),
    wheelHubText: $('wheelHubText'),
    wheelRatio: $('wheelRatio'),
    ratioGreen: $('ratioGreen'),
    ratioYellow: $('ratioYellow'),
    ratioRed: $('ratioRed'),
    toastStack: $('toastStack')
  };
  els.topbar = document.querySelector('.topbar');

  if (!els.lake || !els.castBtn) return;

  /* ---------- 基础工具 ---------- */

  const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ESCAPE_MAP[char];
    });
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function dateKey(date) {
    const d = date || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function dateDayNumber(key) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || '');
    if (!match) return null;
    return Math.floor(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86400000);
  }

  function formatLogTime(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    if (dateKey(date) === dateKey(now)) return pad2(date.getHours()) + ':' + pad2(date.getMinutes());
    if (date.getFullYear() === now.getFullYear()) return pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function setNumberText(el, value) {
    const text = U.formatCoins(value);
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  /* ---------- 存档 ---------- */

  let storageAvailable = true;
  let isNewSave = false;
  let fishSeq = 0;
  let svgSeq = 0;

  function newFishId() {
    fishSeq += 1;
    return 'f' + Date.now().toString(36) + fishSeq.toString(36);
  }

  function makeDefaultState() {
    return {
      version: 1,
      coins: 0,
      baitCount: 30,
      baitLvl: 1,
      rodLvl: 1,
      lineLvl: 1,
      warehouse: [],
      lastCheckinDate: null,
      streak: 0,
      totalCasts: 0,
      totalCaught: 0,
      totalSoldCoins: 0,
      biggest: null,
      soundOn: true,
      history: []
    };
  }

  function safeInt(value, fallback, min, max) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  }

  function normalizeStoredFish(item) {
    if (!item || typeof item !== 'object') return null;
    const species = SPECIES_BY_ID[item.speciesId];
    if (!species) return null;
    const weight = Number(item.weight);
    if (!Number.isFinite(weight) || weight <= 0) return null;
    const cleanWeight = Math.round(U.clamp(weight, 0.05, 80) * 100) / 100;
    const value = Number(item.value);
    return {
      id: newFishId(),
      speciesId: species.id,
      name: species.name,
      rarity: species.rarity,
      weight: cleanWeight,
      value: Number.isFinite(value) ? Math.max(1, Math.round(value)) : U.fishValue(species, cleanWeight),
      caughtAt: Number.isFinite(Number(item.caughtAt)) ? Number(item.caughtAt) : Date.now()
    };
  }

  function normalizeHistory(items) {
    if (!Array.isArray(items)) return [];
    const allowedTones = { catch: true, sale: true, warn: true, upgrade: true, info: true };
    return items.slice(0, 24).map(function (item) {
      if (!item || typeof item !== 'object' || typeof item.text !== 'string') return null;
      return {
        t: Number.isFinite(Number(item.t)) ? Number(item.t) : Date.now(),
        text: item.text.slice(0, 200),
        tone: allowedTones[item.tone] ? item.tone : 'info'
      };
    }).filter(Boolean);
  }

  function loadState() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(SAVE_KEY);
    } catch (error) {
      storageAvailable = false;
    }
    if (!raw) {
      isNewSave = true;
      return makeDefaultState();
    }
    let data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      isNewSave = true;
      return makeDefaultState();
    }
    if (!data || typeof data !== 'object') {
      isNewSave = true;
      return makeDefaultState();
    }
    const fresh = makeDefaultState();
    fresh.coins = safeInt(data.coins, 0, 0, 1000000000);
    fresh.baitCount = safeInt(data.baitCount, 30, 0, 999999);
    fresh.baitLvl = safeInt(data.baitLvl, 1, 1, 5);
    fresh.rodLvl = safeInt(data.rodLvl, 1, 1, 5);
    fresh.lineLvl = safeInt(data.lineLvl, 1, 1, 5);
    fresh.lastCheckinDate = dateDayNumber(data.lastCheckinDate) !== null ? data.lastCheckinDate : null;
    fresh.streak = safeInt(data.streak, 0, 0, 100000);
    fresh.totalCasts = safeInt(data.totalCasts, 0, 0, 100000000);
    fresh.totalCaught = safeInt(data.totalCaught, 0, 0, 100000000);
    fresh.totalSoldCoins = safeInt(data.totalSoldCoins, 0, 0, 1000000000);
    fresh.soundOn = data.soundOn !== false;
    fresh.warehouse = Array.isArray(data.warehouse)
      ? data.warehouse.slice(0, 600).map(normalizeStoredFish).filter(Boolean)
      : [];
    fresh.history = normalizeHistory(data.history);
    if (data.biggest && typeof data.biggest === 'object') {
      const biggestSpecies = SPECIES_BY_ID[data.biggest.speciesId];
      const biggestWeight = Number(data.biggest.weight);
      if (biggestSpecies && Number.isFinite(biggestWeight) && biggestWeight > 0) {
        fresh.biggest = {
          speciesId: biggestSpecies.id,
          name: biggestSpecies.name,
          weight: Math.round(U.clamp(biggestWeight, 0.05, 80) * 100) / 100,
          value: Number.isFinite(Number(data.biggest.value)) ? Math.max(1, Math.round(Number(data.biggest.value))) : U.fishValue(biggestSpecies, biggestWeight)
        };
      }
    }
    return fresh;
  }

  let state = loadState();
  let lastKnownDate = dateKey();

  function saveState() {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      storageAvailable = false;
    }
  }

  /* ---------- 签到日期 ---------- */

  function daysSinceLastCheckin() {
    const lastDay = dateDayNumber(state.lastCheckinDate);
    const today = dateDayNumber(dateKey());
    if (lastDay === null || today === null) return Infinity;
    return today - lastDay;
  }

  function isCheckedToday() {
    return state.lastCheckinDate === dateKey();
  }

  function getCheckinPreview() {
    const checked = isCheckedToday();
    let streak;
    if (checked) {
      streak = Math.max(1, state.streak);
    } else {
      streak = daysSinceLastCheckin() === 1 ? Math.max(1, state.streak) + 1 : 1;
    }
    const cycleDay = ((streak - 1) % CFG.CHECKIN_REWARDS.length) + 1;
    return {
      checked: checked,
      streak: streak,
      cycleDay: cycleDay,
      reward: CFG.CHECKIN_REWARDS[cycleDay - 1]
    };
  }

  /* ---------- 音效 ---------- */

  let audioContext = null;

  function ensureAudio() {
    if (!state.soundOn) return null;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!audioContext) audioContext = new AudioCtor();
      if (audioContext.state === 'suspended') {
        audioContext.resume().catch(function () {});
      }
      return audioContext;
    } catch (error) {
      return null;
    }
  }

  function tone(frequency, delay, duration, type, volume, endFrequency) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + Math.max(0, delay || 0);
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type || 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      if (endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.035, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.035);
    } catch (error) {
      /* 音效失败不应影响游戏进行 */
    }
  }

  function playCast() {
    tone(310, 0, 0.18, 'triangle', 0.035, 760);
    tone(760, 0.13, 0.18, 'sine', 0.025, 1100);
  }

  function playBite() {
    tone(880, 0, 0.11, 'triangle', 0.045);
    tone(1175, 0.14, 0.14, 'triangle', 0.045);
  }

  function playHook() {
    tone(520, 0, 0.14, 'sawtooth', 0.026, 210);
  }

  function playSpinStart() {
    tone(240, 0, 0.28, 'triangle', 0.03, 620);
  }

  function playWheelBrake() {
    tone(300, 0, 0.26, 'triangle', 0.028, 105);
    tone(150, 0.06, 0.22, 'sine', 0.022, 82);
  }

  function playSuccess() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (frequency, index) {
      tone(frequency, index * 0.085, 0.26, 'triangle', 0.042);
    });
  }

  function playFail() {
    [329.63, 261.63, 196].forEach(function (frequency, index) {
      tone(frequency, index * 0.11, 0.22, 'sine', 0.032);
    });
  }

  function playSnap() {
    tone(900, 0, 0.035, 'square', 0.025, 260);
    tone(190, 0.03, 0.22, 'sawtooth', 0.03, 72);
  }

  function playCoin() {
    tone(987.77, 0, 0.14, 'triangle', 0.035);
    tone(1318.51, 0.08, 0.18, 'triangle', 0.03);
  }

  function playUpgrade() {
    [392, 523.25, 659.25, 783.99].forEach(function (frequency, index) {
      tone(frequency, index * 0.07, 0.24, 'triangle', 0.038);
    });
  }

  /* ---------- 游戏状态 ---------- */

  let scene = null;
  let mode = 'idle';
  let activeFish = null;
  let round = null;
  let activeModal = null;
  let focusBeforeModal = null;
  let biteDeadline = 0;
  let biteRemaining = T.reactionMs;
  let bitePaused = false;
  let biteRaf = 0;
  const timers = { cast: null, wait: null, bite: null, cooldown: null, spin: null, yellow: null };
  const actionLocks = Object.create(null);
  const GEAR_UPGRADES = {
    rod: {
      label: '鱼竿',
      list: RODS,
      icon: 'icon-rod',
      getLevel: function () { return state.rodLvl; },
      setLevel: function (value) { state.rodLvl = value; }
    },
    line: {
      label: '鱼线',
      list: LINES,
      icon: 'icon-line',
      getLevel: function () { return state.lineLvl; },
      setLevel: function (value) { state.lineLvl = value; }
    },
    bait: {
      label: '鱼饵',
      list: BAITS,
      icon: 'icon-bait',
      getLevel: function () { return state.baitLvl; },
      setLevel: function (value) { state.baitLvl = value; }
    }
  };

  function clearTimer(key) {
    if (timers[key]) {
      window.clearTimeout(timers[key]);
      timers[key] = null;
    }
  }

  function setTimer(key, callback, delay) {
    clearTimer(key);
    timers[key] = window.setTimeout(function () {
      timers[key] = null;
      callback();
    }, delay);
  }

  function clearRunTimers() {
    ['cast', 'wait', 'bite', 'cooldown'].forEach(clearTimer);
  }

  function clearAllTimers() {
    Object.keys(timers).forEach(clearTimer);
  }

  function isActionLocked(key, milliseconds) {
    const now = performance.now();
    if (actionLocks[key] && now < actionLocks[key]) return true;
    actionLocks[key] = now + (milliseconds || 320);
    return false;
  }

  /* ---------- 提示、日志与图标 ---------- */

  function positionToastStack() {
    if (!els.topbar) return;
    const rect = els.topbar.getBoundingClientRect();
    els.toastStack.style.top = Math.max(12, Math.round(rect.bottom + 10)) + 'px';
  }

  function showToast(message, toneName) {
    positionToastStack();
    const toast = document.createElement('div');
    toast.className = 'toast' + (toneName ? ' tone-' + toneName : '');
    toast.textContent = message;
    els.toastStack.appendChild(toast);
    while (els.toastStack.children.length > 3) {
      els.toastStack.firstElementChild.remove();
    }
    window.setTimeout(function () {
      toast.classList.add('is-leaving');
      window.setTimeout(function () {
        toast.remove();
      }, 240);
    }, 2600);
  }

  function logEvent(text, toneName) {
    state.history.unshift({
      t: Date.now(),
      text: String(text).slice(0, 200),
      tone: toneName || 'info'
    });
    if (state.history.length > 24) state.history.length = 24;
    saveState();
  }

  function renderLogItems() {
    if (!state.history.length) {
      return '<li class="log-empty">还没有垂钓记录。抛一竿，让手记热闹起来吧。</li>';
    }
    return state.history.slice(0, 7).map(function (item) {
      return '<li class="log-item tone-' + esc(item.tone) + '">' +
        '<span class="log-dot" aria-hidden="true"></span>' +
        '<span class="log-text">' + esc(item.text) + '</span>' +
        '<time class="log-time">' + esc(formatLogTime(item.t)) + '</time>' +
        '</li>';
    }).join('');
  }

  function pipsHTML(level) {
    let html = '';
    for (let i = 1; i <= CFG.LEVEL_COUNT; i += 1) {
      html += '<span class="' + (i <= level ? 'on' : '') + '"></span>';
    }
    return html;
  }

  function percentPoints(value) {
    const rounded = Math.round(value * 10) / 10;
    return (Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)) + '%';
  }

  function fishIconSVG(fish) {
    const species = fish.species || SPECIES_BY_ID[fish.speciesId] || SPECIES[0];
    const colors = species.colors;
    const uid = 'fish' + (++svgSeq);
    const bodyId = 'body-' + uid;
    const clipId = 'clip-' + uid;
    let pattern = '';

    if (species.pattern === 'stripes') {
      pattern = '<g fill="none" stroke="' + colors.accent + '" stroke-opacity=".55" stroke-width="4" stroke-linecap="round">' +
        '<path d="M41 12c-3 10-3 23 0 34"/><path d="M52 12c-2 11-2 22 0 34"/><path d="M63 14c-1 10-1 21 0 31"/></g>';
    } else if (species.pattern === 'spots') {
      pattern = '<g fill="' + colors.accent + '" fill-opacity=".6">' +
        '<circle cx="40" cy="23" r="3.4"/><circle cx="49" cy="34" r="2.8"/><circle cx="56" cy="21" r="2.6"/>' +
        '<circle cx="64" cy="38" r="2.4"/><circle cx="70" cy="30" r="2"/><circle cx="45" cy="41" r="2.1"/></g>';
    } else if (species.pattern === 'koi') {
      pattern = '<g fill="' + colors.accent + '" fill-opacity=".9">' +
        '<ellipse cx="45" cy="21" rx="9" ry="7" transform="rotate(-18 45 21)"/>' +
        '<ellipse cx="61" cy="36" rx="8" ry="4.4" transform="rotate(14 61 36)"/>' +
        '<ellipse cx="72" cy="21" rx="4" ry="3"/></g>' +
        '<ellipse cx="54" cy="16" rx="5" ry="3" fill="#f0a04b" opacity=".8"/>';
    } else if (species.pattern === 'scales') {
      pattern = '<g fill="none" stroke="' + colors.accent + '" stroke-opacity=".56" stroke-width="1.6" stroke-linecap="round">' +
        '<path d="M35 21q6 6 0 12M45 18q6 6 0 12M55 20q6 6 0 12M65 22q5 5 0 10"/>' +
        '<path d="M35 33q6 6 0 11M45 30q6 6 0 12M55 32q6 6 0 11M65 34q5 5 0 9"/></g>';
    }

    return '<svg viewBox="0 0 96 58" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<linearGradient id="' + bodyId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + colors.body + '"/>' +
      '<stop offset=".58" stop-color="' + colors.body + '"/>' +
      '<stop offset="1" stop-color="' + colors.belly + '"/>' +
      '</linearGradient>' +
      '<clipPath id="' + clipId + '"><ellipse cx="52" cy="29" rx="28" ry="16.5"/></clipPath>' +
      '</defs>' +
      (species.glow ? '<ellipse cx="52" cy="29" rx="35" ry="23" fill="' + species.glow + '" opacity=".2"/>' : '') +
      '<path d="M29 29 11 12c7 11 7 23 0 34Z" fill="' + colors.fin + '"/>' +
      '<path d="M42 16c4-12 17-12 23-5-7 1-12 5-15 12Z" fill="' + colors.fin + '" opacity=".92"/>' +
      '<path d="M38 42c4 8 13 10 21 5-7 0-12-2-16-7Z" fill="' + colors.fin + '" opacity=".8"/>' +
      '<ellipse cx="52" cy="29" rx="28" ry="16.5" fill="url(#' + bodyId + ')" stroke="' + colors.fin + '" stroke-opacity=".38" stroke-width="1.5"/>' +
      '<g clip-path="url(#' + clipId + ')">' +
      '<ellipse cx="55" cy="38" rx="25" ry="8" fill="' + colors.belly + '" opacity=".7"/>' +
      pattern +
      '<path d="M35 14C46 9 63 10 75 18" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>' +
      '</g>' +
      '<path d="M57 16c2 9 2 18 0 26" fill="none" stroke="' + colors.accent + '" stroke-opacity=".45" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M44 34c5 4 11 6 18 6" fill="none" stroke="' + colors.fin + '" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="68" cy="25" r="3.5" fill="#fffdf5"/>' +
      '<circle cx="69" cy="25.3" r="1.9" fill="#1d2a2c"/>' +
      '<circle cx="68.4" cy="24.5" r=".6" fill="#fff"/>' +
      '<path d="M78.6 31.4c2.2 1.5 4.2 1.7 5.8.8" fill="none" stroke="' + colors.fin + '" stroke-width="1.8" stroke-linecap="round"/>' +
      (species.whiskers ? '<path d="M79 32c5 1 8 4 10 8M79 31c4-2 8-3 12-3" fill="none" stroke="' + colors.accent + '" stroke-opacity=".9" stroke-width="1.5" stroke-linecap="round"/>' : '') +
      '</svg>';
  }

  function emptyIllustrationSVG() {
    return '<svg class="empty-illustration" viewBox="0 0 160 100" aria-hidden="true" focusable="false">' +
      '<circle cx="81" cy="49" r="41" fill="rgba(17, 113, 123, .07)"/>' +
      '<path d="M43 51c14-17 37-20 56-11-3 5-7 9-12 11 9 2 16 1 22-3-4 14-16 23-32 23-13 0-25-7-34-20Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M117 32c2-8 6-13 13-16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M124 16c-8 10-10 22-8 34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>' +
      '<circle cx="89" cy="47" r="2.4" fill="currentColor"/>' +
      '<path d="M43 51 29 39c5 7 5 17 0 24Z" fill="currentColor" opacity=".2"/>' +
      '<circle cx="131" cy="61" r="4" fill="none" stroke="currentColor" stroke-width="2" opacity=".42"/>' +
      '<circle cx="144" cy="45" r="2.5" fill="none" stroke="currentColor" stroke-width="2" opacity=".38"/>' +
      '<path d="M29 81c8-4 15-4 23 0s15 4 23 0 15-4 23 0 15 4 23 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>' +
      '</svg>';
  }

  /* ---------- 状态栏 ---------- */

  function updateStatusUI() {
    const bait = BAITS[state.baitLvl - 1];
    let text;
    switch (mode) {
      case 'casting':
        text = '鱼竿一扬，鱼钩划出一道弧线……';
        break;
      case 'waiting':
        text = '浮漂静静晃着，' + bait.name + '的咬钩概率是 ' + U.percent(bait.bite) + '。';
        break;
      case 'bite':
        text = '咬钩了！在倒计时结束前点击「提竿」或湖面！';
        break;
      case 'reeling':
        text = '鱼儿正在挣扎，转盘会决定这次渔获。';
        break;
      case 'cooldown':
        text = '收竿整理中，再试一竿吧。';
        break;
      default:
        text = state.baitCount > 0
          ? '点击「抛竿」，把鱼钩甩进湖里。'
          : '鱼饵用完了，去商店补给一些吧。';
    }
    els.statusBanner.textContent = text;
    els.statusWrap.classList.toggle('is-urgent', mode === 'bite');
    els.statusWrap.classList.toggle('is-waiting', mode === 'waiting');
  }

  function updateCastButton() {
    const bait = BAITS[state.baitLvl - 1];
    let text = '抛竿';
    let sub = '消耗 1 个鱼饵';
    let disabled = false;
    let extraClass = '';

    if (mode === 'casting') {
      text = '甩竿中…';
      sub = '鱼钩划出一道弧线';
      disabled = true;
      extraClass = 'is-busy';
    } else if (mode === 'waiting') {
      text = '静候鱼讯…';
      sub = '咬钩概率 ' + U.percent(bait.bite);
      disabled = true;
      extraClass = 'is-busy';
    } else if (mode === 'bite') {
      text = '提竿！';
      sub = '倒计时内点击';
      disabled = false;
      extraClass = 'is-bite';
    } else if (mode === 'reeling') {
      text = '搏鱼中…';
      sub = '转盘决定这次渔获';
      disabled = true;
      extraClass = 'is-busy';
    } else if (mode === 'cooldown') {
      text = '收竿中…';
      sub = '整理一下鱼线';
      disabled = true;
      extraClass = 'is-busy';
    } else if (state.baitCount <= 0) {
      text = '补给鱼饵';
      sub = '鱼饵用完了，去商店补充';
      extraClass = 'is-need-bait';
    }

    els.castBtn.disabled = disabled;
    els.castBtn.className = 'cast-btn' + (extraClass ? ' ' + extraClass : '');
    els.castBtnText.textContent = text;
    els.castBtnSub.textContent = sub;
  }

  function updateBitePromptVisibility() {
    const show = mode === 'bite';
    els.bitePrompt.hidden = !show;
    els.stageShell.classList.toggle('is-bite', show);
  }

  function refreshUI() {
    if (!scene) return;
    scene.setGear(state.rodLvl, state.lineLvl, state.baitLvl);
    setNumberText(els.coinCount, state.coins);
    setNumberText(els.baitCount, state.baitCount);

    const stockCount = state.warehouse.length;
    els.warehouseBadge.textContent = String(stockCount);
    els.warehouseBadge.classList.toggle('is-empty', stockCount === 0);

    const checked = isCheckedToday();
    els.checkinDot.hidden = checked;
    els.checkinBtn.classList.toggle('has-reward', !checked);

    els.soundOnIcon.hidden = !state.soundOn;
    els.soundOffIcon.hidden = state.soundOn;
    els.soundBtn.setAttribute('aria-label', state.soundOn ? '关闭音效' : '开启音效');
    els.soundBtn.title = state.soundOn ? '音效：开' : '音效：关';

    const rod = RODS[state.rodLvl - 1];
    const line = LINES[state.lineLvl - 1];
    const bait = BAITS[state.baitLvl - 1];
    const shares = U.wheelShares(state.rodLvl, state.lineLvl);
    const minWeight = SPECIES.reduce(function (min, species) {
      return Math.min(min, species.min);
    }, Infinity);

    els.rodPillName.textContent = rod.name;
    els.rodPillLv.textContent = 'Lv.' + state.rodLvl;
    els.linePillName.textContent = line.name;
    els.linePillLv.textContent = 'Lv.' + state.lineLvl;
    els.baitPillName.textContent = bait.name;
    els.baitPillLv.textContent = 'Lv.' + state.baitLvl;
    const linePill = els.linePillName.closest('.gear-pill');
    if (linePill) linePill.title = '鱼钩：' + line.hookName;
    const rodPill = els.rodPillName.closest('.gear-pill');
    if (rodPill) rodPill.title = rod.desc;
    const baitPill = els.baitPillName.closest('.gear-pill');
    if (baitPill) baitPill.title = bait.desc;

    els.sideRodName.textContent = rod.name;
    els.sideRodLv.textContent = 'Lv.' + state.rodLvl;
    els.sideRodPips.innerHTML = pipsHTML(state.rodLvl);
    els.sideRodEffect.textContent = '绿区 +' + rod.green + '%';
    els.sideLineName.textContent = line.name;
    els.sideLineLv.textContent = 'Lv.' + state.lineLvl;
    els.sideLinePips.innerHTML = pipsHTML(state.lineLvl);
    els.sideLineEffect.innerHTML = '绿区 +' + line.green + '%<small>' + (line.snapReduction > 0 ? '断线 -' + percentPoints(line.snapReduction * 100) : '基础强度') + '</small>';
    els.sideBaitName.textContent = bait.name;
    els.sideBaitLv.textContent = 'Lv.' + state.baitLvl;
    els.sideBaitPips.innerHTML = pipsHTML(state.baitLvl);
    els.sideBaitEffect.textContent = '咬钩 ' + U.percent(bait.bite);

    els.probGreen.style.width = shares.green + '%';
    els.probYellow.style.width = shares.yellow + '%';
    els.probRed.style.width = shares.red + '%';
    els.probGreen.querySelector('b').textContent = shares.green + '%';
    els.probYellow.querySelector('b').textContent = shares.yellow + '%';
    els.probRed.querySelector('b').textContent = shares.red + '%';
    els.probBar.setAttribute('aria-label', '转盘概率：绿区 ' + shares.green + '%，黄区 ' + shares.yellow + '%，红区 ' + shares.red + '%');

    els.statBite.textContent = U.percent(bait.bite);
    els.statGreen.textContent = shares.green + '%';
    els.statYellow.textContent = U.percent(U.yellowChance(D.MAX_FISH_WEIGHT)) + '–' + U.percent(U.yellowChance(minWeight));
    els.statSnap.textContent = U.percent(U.lineSnapChance(minWeight, state.lineLvl)) + '–' + U.percent(U.lineSnapChance(D.MAX_FISH_WEIGHT, state.lineLvl));

    els.logList.innerHTML = renderLogItems();
    els.pondCountChip.textContent = '湖中鱼群 ' + scene.pond.length + ' 尾';

    updateStatusUI();
    updateCastButton();
    updateBitePromptVisibility();
  }

  /* ---------- 咬钩倒计时 ---------- */

  function stopBiteTicker() {
    if (biteRaf) {
      window.cancelAnimationFrame(biteRaf);
      biteRaf = 0;
    }
  }

  function biteTick() {
    biteRaf = 0;
    if (mode !== 'bite') return;
    const remaining = bitePaused ? biteRemaining : Math.max(0, biteDeadline - performance.now());
    els.biteBar.style.width = Math.max(0, Math.min(100, (remaining / T.reactionMs) * 100)) + '%';
    if (remaining > 0 && !bitePaused) {
      biteRaf = window.requestAnimationFrame(biteTick);
    }
  }

  function startBiteCountdown(duration) {
    biteRemaining = duration;
    biteDeadline = performance.now() + duration;
    bitePaused = false;
    els.biteBar.style.width = Math.max(0, Math.min(100, (duration / T.reactionMs) * 100)) + '%';
    setTimer('bite', function () {
      if (mode === 'bite') failRun('tooSlow');
    }, duration);
    stopBiteTicker();
    biteRaf = window.requestAnimationFrame(biteTick);
  }

  function pauseBiteCountdown() {
    if (mode !== 'bite' || bitePaused) return;
    biteRemaining = Math.max(0, biteDeadline - performance.now());
    clearTimer('bite');
    bitePaused = true;
    stopBiteTicker();
    biteTick();
  }

  function resumeBiteCountdown() {
    if (mode !== 'bite' || !bitePaused) return;
    startBiteCountdown(biteRemaining);
  }

  /* ---------- 钓鱼流程 ---------- */

  function handleCastButton() {
    if (mode === 'idle') {
      if (state.baitCount <= 0) {
        showToast('鱼饵用完了，先补给一些吧。', 'warn');
        openModal('shop');
        return;
      }
      startCast();
    } else if (mode === 'bite') {
      hookFish();
    }
  }

  function startCast() {
    if (mode !== 'idle' || activeModal) return;
    if (state.baitCount <= 0) {
      showToast('鱼饵用完了，先补给一些吧。', 'warn');
      openModal('shop');
      return;
    }
    clearAllTimers();
    stopBiteTicker();
    state.baitCount -= 1;
    state.totalCasts += 1;
    saveState();
    mode = 'casting';
    round = null;
    activeFish = scene.startCast();
    refreshUI();
    playCast();

    setTimer('cast', function () {
      if (mode !== 'casting') return;
      mode = 'waiting';
      scene.setMode('waiting');
      refreshUI();
      const bait = BAITS[state.baitLvl - 1];
      const waitMs = Math.round((1400 + Math.random() * 900) * bait.waitFactor);
      setTimer('wait', function () {
        if (mode !== 'waiting') return;
        if (Math.random() < bait.bite) {
          beginBite();
        } else {
          failRun('noBite');
        }
      }, waitMs);
    }, T.castMs);
  }

  function beginBite() {
    if (mode !== 'waiting') return;
    mode = 'bite';
    scene.setMode('bite');
    playBite();
    refreshUI();
    if (document.hidden) {
      biteRemaining = T.reactionMs;
      bitePaused = true;
      biteDeadline = performance.now() + T.reactionMs;
      els.biteBar.style.width = '100%';
    } else {
      startBiteCountdown(T.reactionMs);
    }
  }

  function failRun(reason) {
    if (mode !== 'waiting' && mode !== 'bite') return;
    clearAllTimers();
    stopBiteTicker();
    bitePaused = false;
    mode = 'cooldown';
    scene.setMode('cooldown');
    scene.releaseTarget();
    activeFish = null;
    refreshUI();
    if (reason === 'tooSlow') {
      showToast('慢了一步，鱼儿吐钩溜走了。', 'warn');
      playFail();
    } else {
      showToast('鱼儿只尝了尝饵，没有咬实。', 'info');
    }
    setTimer('cooldown', function () {
      if (mode !== 'cooldown') return;
      mode = 'idle';
      scene.setMode('idle');
      refreshUI();
    }, T.postFailMs);
  }

  function hookFish() {
    if (mode !== 'bite') return;
    if (!bitePaused && performance.now() > biteDeadline + 120) {
      failRun('tooSlow');
      return;
    }
    clearAllTimers();
    stopBiteTicker();
    bitePaused = false;
    mode = 'reeling';
    scene.setMode('reeling');
    playHook();
    refreshUI();
    beginFight(activeFish);
  }

  /* ---------- 弹层管理 ---------- */

  const MODAL_DEFS = {
    checkin: { el: els.modalCheckin, render: renderCheckin },
    warehouse: { el: els.modalWarehouse, render: renderWarehouse },
    shop: { el: els.modalShop, render: renderShop },
    help: { el: els.modalHelp, render: renderHelp }
  };

  const MODAL_LABELS = {
    checkin: '签到',
    warehouse: '仓库',
    shop: '商店',
    help: '玩法说明'
  };

  function openModal(name) {
    const def = MODAL_DEFS[name];
    if (!def) return;
    if (activeModal) return;
    if (mode !== 'idle') {
      showToast('先完成这一竿，再打开' + (MODAL_LABELS[name] || '菜单') + '。', 'warn');
      return;
    }
    focusBeforeModal = document.activeElement;
    def.render();
    def.el.hidden = false;
    const modalCard = def.el.querySelector('.modal-card');
    if (modalCard) modalCard.scrollTop = 0;
    activeModal = { name: name, el: def.el };
    document.body.classList.add('modal-open');
    window.requestAnimationFrame(function () {
      if (modalCard) modalCard.scrollTop = 0;
      const target = def.el.querySelector('[data-autofocus]') || def.el.querySelector('.modal-card');
      if (target) target.focus({ preventScroll: true });
    });
  }

  function closeActiveModal() {
    if (!activeModal) return;
    if (activeModal.name === 'fight') return;
    activeModal.el.hidden = true;
    activeModal = null;
    document.body.classList.remove('modal-open');
    if (focusBeforeModal && document.contains(focusBeforeModal) && typeof focusBeforeModal.focus === 'function') {
      focusBeforeModal.focus({ preventScroll: true });
    }
    focusBeforeModal = null;
  }

  function showFightModal() {
    focusBeforeModal = document.activeElement;
    els.modalFight.hidden = false;
    activeModal = { name: 'fight', el: els.modalFight };
    document.body.classList.add('modal-open');
    window.requestAnimationFrame(function () {
      if (els.spinBtn && !els.spinBtn.disabled) els.spinBtn.focus({ preventScroll: true });
    });
  }

  function trapModalFocus(event) {
    if (!activeModal) return;
    const root = activeModal.el;
    const focusable = Array.prototype.slice.call(root.querySelectorAll(
      'button:not([disabled]):not([hidden]), a[href], [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    });
    if (!focusable.length) {
      event.preventDefault();
      const card = root.querySelector('.modal-card');
      if (card) card.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;
    const card = root.querySelector('.modal-card');
    if (current === card) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }
    if (event.shiftKey) {
      if (current === first || !root.contains(current)) {
        event.preventDefault();
        last.focus();
      }
    } else if (current === last || !root.contains(current)) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleModalKey(event) {
    if (!activeModal) return;
    if (event.key === 'Escape') {
      if (activeModal.name !== 'fight') {
        event.preventDefault();
        closeActiveModal();
      }
      return;
    }
    if (event.key === 'Tab') trapModalFocus(event);
  }

  /* ---------- 签到 ---------- */

  function renderCheckin() {
    const preview = getCheckinPreview();
    let cells = '';
    for (let day = 1; day <= CFG.CHECKIN_REWARDS.length; day += 1) {
      const claimed = day < preview.cycleDay || (preview.checked && day === preview.cycleDay);
      const isToday = !preview.checked && day === preview.cycleDay;
      const reward = CFG.CHECKIN_REWARDS[day - 1];
      const classes = ['day-cell', day === CFG.CHECKIN_REWARDS.length ? 'day-7' : '', claimed ? 'is-past' : '', isToday ? 'is-today' : '']
        .filter(Boolean)
        .join(' ');
      const statusText = claimed ? '已领取' : isToday ? '今日可领' : '待领取';
      const mark = claimed
        ? '<svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg>'
        : isToday ? '今日' : '待领';
      cells += '<div class="' + classes + '" role="group" aria-label="第 ' + day + ' 天，' + reward + ' 金币，' + statusText + '">' +
        '<span class="day-label">第' + day + '天</span>' +
        '<span class="day-coin"><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + reward + '</span>' +
        '<span class="day-mark">' + mark + '</span>' +
        '</div>';
    }

    const subLine = preview.checked
      ? '今天的奖励已经收入钱袋，明天再来吧。'
      : preview.cycleDay === CFG.CHECKIN_REWARDS.length
        ? '连续签到最后一天，大奖就在眼前！'
        : '今日可领取第 ' + preview.cycleDay + ' 天奖励。';
    const button = preview.checked
      ? '<button class="btn btn-primary btn-block" type="button" disabled>今日已签到</button>'
      : '<button class="btn btn-primary btn-block" id="claimCheckinBtn" type="button" data-autofocus>领取签到奖励 · +' + preview.reward + ' 金币</button>';

    els.checkinBody.innerHTML =
      '<div class="checkin-top">' +
      '<span class="checkin-kicker">连续签到 <strong>' + preview.streak + '</strong> 天 · 7 天一轮</span>' +
      '<div class="checkin-hero"><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg><b>+' + preview.reward + '</b><span>金币</span></div>' +
      '<p class="checkin-sub">' + subLine + '</p>' +
      '</div>' +
      '<div class="checkin-grid">' + cells + '</div>' +
      '<p class="checkin-rule">每天可签到一次，以本地日期为准。连续签到奖励逐日递增，中断后从第 1 天重新开始。</p>' +
      '<div class="checkin-actions">' + button + '</div>' +
      (preview.checked ? '<p class="checkin-done-note">明天记得再来，连续签到奖励会越来越多。</p>' : '');
  }

  function claimCheckin() {
    const preview = getCheckinPreview();
    if (preview.checked) {
      showToast('今天已经签到过啦，明天再来。', 'info');
      return;
    }
    state.streak = preview.streak;
    state.lastCheckinDate = dateKey();
    state.coins += preview.reward;
    logEvent('每日签到，领取 ' + preview.reward + ' 金币', 'sale');
    saveState();
    refreshUI();
    playCoin();
    showToast('签到成功！金币 +' + preview.reward, 'reward');
    if (activeModal && activeModal.name === 'checkin') {
      renderCheckin();
      window.requestAnimationFrame(function () {
        const card = els.modalCheckin.querySelector('.modal-card');
        if (card) card.focus({ preventScroll: true });
      });
    }
  }

  /* ---------- 仓库 ---------- */

  function renderWarehouse(preserveScroll) {
    const modalCard = els.modalWarehouse.querySelector('.modal-card');
    const savedScroll = preserveScroll && modalCard ? modalCard.scrollTop : 0;
    const items = state.warehouse.slice().sort(function (a, b) {
      return (b.caughtAt || 0) - (a.caughtAt || 0);
    });
    if (!items.length) {
      els.warehouseBody.innerHTML =
        '<div class="empty-state">' +
        emptyIllustrationSVG() +
        '<h3>鱼护还是空的</h3>' +
        '<p>抛一竿，把湖里的惊喜带回来。钓到的鱼会先存放在这里，卖掉就能换取金币。</p>' +
        '<div class="empty-actions"><button class="btn btn-primary" type="button" data-close-modal data-autofocus>去抛一竿</button></div>' +
        '</div>';
      if (modalCard) modalCard.scrollTop = 0;
      return;
    }

    const total = items.reduce(function (sum, fish) {
      return sum + fish.value;
    }, 0);
    const cards = items.map(function (fish) {
      const rarity = RARITY[fish.rarity] || RARITY.common;
      const yellow = U.yellowChance(fish.weight);
      return '<article class="fish-card rarity-' + esc(fish.rarity) + '">' +
        '<div class="fish-thumb">' + fishIconSVG(fish) + '</div>' +
        '<div class="fish-info">' +
        '<div class="fish-title-row"><h3>' + esc(fish.name) + '</h3><span class="rarity-tag">' + esc(rarity.label) + '</span></div>' +
        '<p class="fish-meta">' + esc(U.formatWeight(fish.weight)) + ' · 黄区成功率 ' + U.percent(yellow) + '</p>' +
        '<div class="fish-bottom">' +
        '<span class="fish-value"><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(fish.value) + '</span>' +
        '<button class="sell-btn" type="button" data-sell-id="' + esc(fish.id) + '" aria-label="出售' + esc(fish.name) + '">出售</button>' +
        '</div>' +
        '</div>' +
        '</article>';
    }).join('');

    els.warehouseBody.innerHTML =
      '<div class="warehouse-top">' +
      '<div class="warehouse-totals">' +
      '<div class="summary-stat"><span>鱼护库存</span><strong>' + items.length + ' 尾</strong></div>' +
      '<div class="summary-stat"><span>总价值</span><strong><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(total) + '</strong></div>' +
      '</div>' +
      '<button class="btn btn-gold" id="sellAllBtn" type="button">全部出售 · ' + U.formatCoins(total) + ' 金币</button>' +
      '</div>' +
      '<div class="fish-grid">' + cards + '</div>' +
      '<p class="shop-note">每条鱼的售价在钓到时就已确定；出售后金币会立刻到账。</p>';
    if (modalCard) modalCard.scrollTop = savedScroll;
  }

  function sellFishById(id) {
    if (isActionLocked('sell', 380)) return;
    const index = state.warehouse.findIndex(function (fish) {
      return fish.id === id;
    });
    if (index < 0) return;
    const fish = state.warehouse.splice(index, 1)[0];
    state.coins += fish.value;
    state.totalSoldCoins += fish.value;
    logEvent('出售 ' + fish.name + ' ' + U.formatWeight(fish.weight) + '，获得 ' + U.formatCoins(fish.value) + ' 金币', 'sale');
    saveState();
    refreshUI();
    playCoin();
    showToast('售出 ' + fish.name + ' · 金币 +' + U.formatCoins(fish.value), 'sale');
    if (activeModal && activeModal.name === 'warehouse') {
      renderWarehouse(true);
      window.requestAnimationFrame(function () {
        const sellButtons = els.warehouseBody.querySelectorAll('.fish-card .sell-btn');
        const target = sellButtons.length
          ? sellButtons[Math.min(index, sellButtons.length - 1)]
          : els.warehouseBody.querySelector('[data-autofocus], [data-close-modal]');
        if (target) target.focus({ preventScroll: true });
      });
    }
  }

  function sellAllFish() {
    if (!state.warehouse.length) return;
    const count = state.warehouse.length;
    const total = state.warehouse.reduce(function (sum, fish) {
      return sum + fish.value;
    }, 0);
    state.warehouse = [];
    state.coins += total;
    state.totalSoldCoins += total;
    logEvent('一键出售 ' + count + ' 尾鱼，获得 ' + U.formatCoins(total) + ' 金币', 'sale');
    saveState();
    refreshUI();
    playCoin();
    showToast('已售出 ' + count + ' 尾鱼 · 金币 +' + U.formatCoins(total), 'sale');
    if (activeModal && activeModal.name === 'warehouse') {
      renderWarehouse(true);
      window.requestAnimationFrame(function () {
        const target = els.warehouseBody.querySelector('[data-autofocus], [data-close-modal]');
        if (target) target.focus({ preventScroll: true });
      });
    }
  }

  /* ---------- 商店 ---------- */

  function shopNextText(type) {
    const meta = GEAR_UPGRADES[type];
    const level = meta.getLevel();
    const current = meta.list[level - 1];
    const next = meta.list[level];
    if (!next) return '<span class="upgrade-max">已达到最高等级，效果已全部生效。</span>';
    let effect;
    if (type === 'rod') {
      const before = U.wheelShares(state.rodLvl, state.lineLvl).green;
      const after = U.wheelShares(state.rodLvl + 1, state.lineLvl).green;
      effect = '<span>绿区 <strong>' + before + '% → ' + after + '%</strong></span>';
    } else if (type === 'line') {
      const before = U.wheelShares(state.rodLvl, state.lineLvl).green;
      const after = U.wheelShares(state.rodLvl, state.lineLvl + 1).green;
      effect = '<span>绿区 <strong>' + before + '% → ' + after + '%</strong>，</span>' +
        '<span>断线风险 <strong>-' + percentPoints(current.snapReduction * 100) + ' → -' + percentPoints(next.snapReduction * 100) + '</strong></span>';
    } else {
      effect = '<span>咬钩概率 <strong>' + U.percent(current.bite) + ' → ' + U.percent(next.bite) + '</strong></span>';
    }
    return '<span>下一级 <strong>' + esc(next.name) + '</strong>：</span>' + effect;
  }

  function shopUpgradeCard(type) {
    const meta = GEAR_UPGRADES[type];
    const level = meta.getLevel();
    const current = meta.list[level - 1];
    const next = meta.list[level];
    const desc = type === 'line'
      ? esc(current.desc) + ' 鱼钩：' + esc(current.hookName) + '。'
      : esc(current.desc);
    let button;
    if (next) {
      const affordable = state.coins >= current.cost;
      const gap = Math.max(0, current.cost - state.coins);
      button = '<button class="buy-btn' + (affordable ? '' : ' insufficient') + '" type="button" data-shop-action="upgrade" data-type="' + type + '" data-focus-key="upgrade-' + type + '" title="' + (affordable ? '升级' + meta.label : '还差 ' + U.formatCoins(gap) + ' 金币') + '" aria-label="' + (affordable ? '升级' + meta.label + '：' + esc(current.name) + '，花费 ' + U.formatCoins(current.cost) + ' 金币' : '金币不足，还差 ' + U.formatCoins(gap) + ' 金币，升级' + meta.label) + '">' +
        '<span>升级</span>' +
        '<span class="price"><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(current.cost) + '</span>' +
        '</button>';
    } else {
      button = '<button class="buy-btn" type="button" disabled aria-label="' + meta.label + '已满级"><span>已满级</span></button>';
    }
    return '<article class="upgrade-card ' + type + '">' +
      '<span class="upgrade-icon" aria-hidden="true"><svg class="icon"><use href="#' + meta.icon + '"></use></svg></span>' +
      '<div class="upgrade-main">' +
      '<div class="upgrade-title"><h4>' + esc(current.name) + '</h4><span class="lv-tag">Lv.' + level + '</span><span class="pips" aria-hidden="true">' + pipsHTML(level) + '</span></div>' +
      '<p class="upgrade-desc">' + desc + '</p>' +
      '<div class="upgrade-next">' + shopNextText(type) + '</div>' +
      '</div>' +
      button +
      '</article>';
  }

  function shopBaitPackCard() {
    const bait = BAITS[state.baitLvl - 1];
    const affordable = state.coins >= bait.packCost;
    const gap = Math.max(0, bait.packCost - state.coins);
    return '<article class="bait-pack">' +
      '<span class="upgrade-icon" aria-hidden="true"><svg class="icon"><use href="#icon-bait"></use></svg></span>' +
      '<div class="bait-pack-info">' +
      '<h4>' + esc(bait.name) + '补给包</h4>' +
      '<p>当前鱼饵 Lv.' + state.baitLvl + '，库存 <strong>' + U.formatCoins(state.baitCount) + '</strong> 个。每包 ' + CFG.BAIT_PACK_SIZE + ' 个，每次抛竿消耗 1 个。</p>' +
      '</div>' +
      '<button class="buy-btn' + (affordable ? '' : ' insufficient') + '" type="button" data-shop-action="bait" data-focus-key="bait-pack" title="' + (affordable ? '购买鱼饵' : '还差 ' + U.formatCoins(gap) + ' 金币') + '" aria-label="' + (affordable ? '购买 ' + esc(bait.name) + ' 鱼饵 ' + CFG.BAIT_PACK_SIZE + ' 个，花费 ' + U.formatCoins(bait.packCost) + ' 金币' : '金币不足，还差 ' + U.formatCoins(gap) + ' 金币，购买鱼饵') + '">' +
      '<span>购买 ×' + CFG.BAIT_PACK_SIZE + '</span>' +
      '<span class="price"><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(bait.packCost) + '</span>' +
      '</button>' +
      '</article>';
  }

  function renderShop(focusKey) {
    const shopCard = els.modalShop.querySelector('.modal-card');
    const savedScroll = focusKey && shopCard ? shopCard.scrollTop : 0;
    els.shopBody.innerHTML =
      '<div class="shop-purse"><span>我的金币</span><strong><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(state.coins) + '</strong></div>' +
      '<div class="shop-section-title"><h3>升级装备</h3><span>鱼竿、鱼线 / 鱼钩、鱼饵各 5 级，升级后立即生效</span></div>' +
      shopUpgradeCard('rod') + shopUpgradeCard('line') + shopUpgradeCard('bait') +
      '<div class="shop-section-title"><h3>鱼饵补给</h3><span>鱼饵是消耗品，抛竿一次用掉 1 个</span></div>' +
      shopBaitPackCard() +
      '<p class="shop-note">鱼饵等级会永久提升咬钩概率；升级后现有鱼饵也会按新等级发挥效果。断线维修费为 ' + CFG.LINE_REPAIR_BASE + ' + 鱼线等级 × ' + CFG.LINE_REPAIR_PER_LEVEL + ' 金币，金币不足时渔具店会免单。</p>';
    if (shopCard) shopCard.scrollTop = savedScroll;

    if (focusKey) {
      window.requestAnimationFrame(function () {
        const target = els.shopBody.querySelector('[data-focus-key="' + focusKey + '"]');
        if (target && !target.disabled) {
          target.focus({ preventScroll: true });
        } else {
          if (shopCard) shopCard.focus({ preventScroll: true });
        }
      });
    }
  }

  function buyUpgrade(type) {
    const meta = GEAR_UPGRADES[type];
    if (!meta) return;
    if (isActionLocked('upgrade-' + type, 320)) return;
    const level = meta.getLevel();
    const current = meta.list[level - 1];
    const next = meta.list[level];
    if (!next) {
      showToast(meta.label + '已经满级了。', 'info');
      return;
    }
    if (state.coins < current.cost) {
      showToast('金币不足，还差 ' + U.formatCoins(current.cost - state.coins) + ' 金币。', 'warn');
      return;
    }
    state.coins -= current.cost;
    meta.setLevel(level + 1);
    logEvent(meta.label + '升级：' + current.name + ' → ' + next.name, 'upgrade');
    saveState();
    refreshUI();
    playUpgrade();
    showToast(meta.label + '升级成功：' + next.name, 'upgrade');
    if (activeModal && activeModal.name === 'shop') renderShop('upgrade-' + type);
  }

  function buyBaitPack() {
    if (isActionLocked('bait-pack', 320)) return;
    const bait = BAITS[state.baitLvl - 1];
    if (state.coins < bait.packCost) {
      showToast('金币不足，还差 ' + U.formatCoins(bait.packCost - state.coins) + ' 金币。', 'warn');
      return;
    }
    state.coins -= bait.packCost;
    state.baitCount += CFG.BAIT_PACK_SIZE;
    logEvent('购买 ' + bait.name + ' ×' + CFG.BAIT_PACK_SIZE + '，花费 ' + U.formatCoins(bait.packCost) + ' 金币', 'sale');
    saveState();
    refreshUI();
    playCoin();
    showToast('鱼饵 +' + CFG.BAIT_PACK_SIZE + '，库存 ' + U.formatCoins(state.baitCount) + ' 个', 'sale');
    if (activeModal && activeModal.name === 'shop') renderShop('bait-pack');
  }

  /* ---------- 玩法说明 ---------- */

  function renderHelp() {
    const biggest = state.biggest
      ? esc(state.biggest.name) + ' ' + esc(U.formatWeight(state.biggest.weight))
      : '暂无';
    const steps = [
      {
        title: '抛竿与鱼饵',
        html: '每次抛竿消耗 <strong>1 个鱼饵</strong>。鱼饵等级越高，咬钩概率越高（65% → 96%），鱼儿咬钩也更快。鱼饵用完后可以在商店购买补给包。'
      },
      {
        title: '提竿时机',
        html: '浮漂下沉、出现「咬钩了」提示后，在 <strong>2.8 秒</strong> 倒计时内点击「提竿」、湖面或按空格键。慢一步鱼儿就会吐钩溜走，鱼饵不会返还。'
      },
      {
        title: '搏鱼转盘',
        html: '点击「转动转盘」让转盘转起来，再点击「停止！」定格。转盘上的红、绿、黄扇区按当前概率比例分配，指针最终落入哪个扇区，就由哪个扇区决定结果。<strong>绿区</strong>：必定上鱼；<strong>黄区</strong>：可能上鱼，成功率由鱼的大小决定，鱼越重越难；<strong>红区</strong>：鱼儿挣脱，并且可能绷断鱼线。断线需要支付维修费（10 + 鱼线等级 × 8 金币），金币不足时渔具店会免单。',
        formula: ['绿区 = 30% + 鱼竿加成 + 鱼线加成', '黄区成功率 = 95% − 6% × 鱼重(kg)（12%–93%）', '红线断线率 = 14% + 3.5% × 鱼重(kg) − 3.5% × (鱼线等级−1)（5%–62%）']
      },
      {
        title: '仓库与商店',
        html: '钓到的鱼会先进入仓库，可以单条出售或全部出售换取金币。商店里可以升级鱼竿、鱼线 / 鱼钩和鱼饵，各 <strong>5 级</strong>：鱼竿和鱼线提高转盘绿区比例，鱼线还会降低断线风险。湖里还栖息着金鳟、金背鳜、白玉鲟和传说中的湖皇鲟等高价值鱼，它们出现机率低、体型大，能卖出更多金币。'
      },
      {
        title: '每日签到',
        html: '每天可以签到一次，7 天一轮。连续签到奖励逐日递增，中断后会从第 1 天重新开始。'
      }
    ];

    let stepsHtml = '';
    steps.forEach(function (step, index) {
      stepsHtml += '<article class="help-step">' +
        '<span class="help-num" aria-hidden="true">' + (index + 1) + '</span>' +
        '<div>' +
        '<h3>' + step.title + '</h3>' +
        '<p>' + step.html + '</p>' +
        (step.formula ? '<div class="help-formula">' + step.formula.map(function (item) { return '<span>' + item + '</span>'; }).join('') + '</div>' : '') +
        '</div>' +
        '</article>';
    });

    els.helpBody.innerHTML =
      '<div class="help-steps">' + stepsHtml + '</div>' +
      '<div class="help-profile">' +
      '<div class="profile-stat"><span>累计抛竿</span><strong>' + U.formatCoins(state.totalCasts) + '</strong></div>' +
      '<div class="profile-stat"><span>累计上鱼</span><strong>' + U.formatCoins(state.totalCaught) + '</strong></div>' +
      '<div class="profile-stat"><span>售鱼收入</span><strong>' + U.formatCoins(state.totalSoldCoins) + '</strong></div>' +
      '<div class="profile-stat"><span>最大渔获</span><strong>' + biggest + '</strong></div>' +
      '</div>' +
      '<div class="help-footer">' +
      '<p>初始装备：鱼竿 Lv.1、鱼线鱼钩 Lv.1、鱼饵 ×30。进度会自动保存在本机浏览器中。</p>' +
      '<button class="reset-btn" id="resetSaveBtn" type="button">清空存档</button>' +
      '</div>';
  }

  function resetSave() {
    if (!window.confirm('确定要清空全部存档吗？金币、装备、鱼饵、仓库和手记都会回到初始状态。')) return;
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch (error) {
      /* 忽略存储异常，刷新后游戏仍会回到初始状态 */
    }
    window.location.reload();
  }

  /* ---------- 搏鱼转盘 ---------- */

  function drawWheel(shares) {
    const ctx = els.wheelCanvas.getContext('2d');
    const size = 720;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 340;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#0a3b47';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fill();

    const segments = [
      {
        start: 0,
        span: shares.green,
        label: '必中',
        text: '#073924',
        colors: ['#7fe0a0', '#3bbf76', '#1d8c54']
      },
      {
        start: shares.green,
        span: shares.yellow,
        label: '可能',
        text: '#4d3605',
        colors: ['#ffe784', '#f0c145', '#d8a32f']
      },
      {
        start: shares.green + shares.yellow,
        span: shares.red,
        label: '挣脱',
        text: '#fffaf3',
        colors: ['#ff8a76', '#e45f4d', '#c94838']
      }
    ];

    segments.forEach(function (segment) {
      if (segment.span <= 0) return;
      const startAngle = -Math.PI / 2 + (segment.start / 100) * TAU;
      const endAngle = -Math.PI / 2 + ((segment.start + segment.span) / 100) * TAU;
      const gradient = ctx.createRadialGradient(cx, cy, 34, cx, cy, radius);
      gradient.addColorStop(0, segment.colors[0]);
      gradient.addColorStop(0.55, segment.colors[1]);
      gradient.addColorStop(1, segment.colors[2]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    });

    // 细刻度
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,.24)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i += 1) {
      const tickAngle = -Math.PI / 2 + (i / 36) * TAU;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(tickAngle) * (radius - 13), cy + Math.sin(tickAngle) * (radius - 13));
      ctx.lineTo(cx + Math.cos(tickAngle) * (radius - 3), cy + Math.sin(tickAngle) * (radius - 3));
      ctx.stroke();
    }
    ctx.restore();

    // 分区线
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,.48)';
    ctx.lineWidth = 3;
    [0, shares.green, shares.green + shares.yellow].forEach(function (startPercent) {
      const angle = -Math.PI / 2 + (startPercent / 100) * TAU;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 66, cy + Math.sin(angle) * 66);
      ctx.lineTo(cx + Math.cos(angle) * (radius - 4), cy + Math.sin(angle) * (radius - 4));
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // 分区文字（沿切线方向摆放，扇区越窄字号越小）
    segments.forEach(function (segment) {
      if (segment.span <= 0) return;
      const midAngle = -Math.PI / 2 + ((segment.start + segment.span / 2) / 100) * TAU;
      const labelRadius = radius * 0.66;
      const chord = 2 * labelRadius * Math.sin((segment.span / 100) * Math.PI);
      const fontSize = Math.max(26, Math.min(46, Math.floor((chord * 0.88) / segment.label.length)));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);
      ctx.translate(labelRadius, 0);
      ctx.rotate(Math.PI / 2);
      ctx.font = '900 ' + fontSize + 'px "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = segment.text;
      ctx.fillText(segment.label, 0, 0);
      ctx.restore();
    });
  }

  function resetWheelVisual() {
    els.wheelCanvas.style.transition = 'none';
    els.wheelCanvas.style.transform = 'rotate(0deg)';
    void els.wheelCanvas.offsetWidth;
  }

  function spinAngleAt(elapsedMs) {
    const spinUpSeconds = CFG.WHEEL.spinUpMs / 1000;
    const speed = CFG.WHEEL.spinSpeed;
    const time = Math.max(0, elapsedMs / 1000);
    if (time <= spinUpSeconds) {
      return 0.5 * speed * time * time / spinUpSeconds;
    }
    return 0.5 * speed * spinUpSeconds + speed * (time - spinUpSeconds);
  }

  function setWheelRotation(angle) {
    els.wheelCanvas.style.transform = 'rotate(' + angle.toFixed(2) + 'deg)';
  }

  function wheelPointerOutcome(angle, shares) {
    const normalized = ((angle % 360) + 360) % 360;
    const greenEnd = shares.green * 3.6;
    const yellowEnd = (shares.green + shares.yellow) * 3.6;
    if (normalized < greenEnd) return 'green';
    if (normalized < yellowEnd) return 'yellow';
    return 'red';
  }

  function wheelTick(now) {
    if (!round) return;
    round.wheelRaf = 0;

    if (round.wheelPhase === 'spinning') {
      const angle = spinAngleAt(now - round.wheelStartWall);
      round.wheelAngle = angle;
      setWheelRotation(angle);
      round.wheelRaf = window.requestAnimationFrame(wheelTick);
      return;
    }

    if (round.wheelPhase === 'braking' && round.brake) {
      const brake = round.brake;
      const elapsed = Math.max(0, now - brake.startWall);
      if (elapsed >= brake.durationMs) {
        round.wheelAngle = brake.finalAngle;
        setWheelRotation(brake.finalAngle);
        round.wheelPhase = 'landed';
        onWheelStop();
        return;
      }
      const seconds = elapsed / 1000;
      const angle = brake.startAngle + brake.speed * seconds - 0.5 * brake.deceleration * seconds * seconds;
      round.wheelAngle = angle;
      setWheelRotation(angle);
      round.wheelRaf = window.requestAnimationFrame(wheelTick);
    }
  }

  function handleSpinButton() {
    if (!round || mode !== 'reeling') return;
    if (round.wheelPhase === 'idle') {
      startWheelSpin();
    } else if (round.wheelPhase === 'spinning' && round.stopReady) {
      stopWheelSpin();
    }
  }

  function startWheelSpin() {
    if (!round || mode !== 'reeling' || round.wheelPhase !== 'idle') return;
    clearTimer('spin');
    round.outcome = null;
    round.landed = false;
    round.targetAngle = 0;
    round.brake = null;
    round.wheelPhase = 'spinning';
    round.stopReady = false;
    round.wheelAngle = 0;
    round.wheelStartWall = performance.now();
    setWheelRotation(0);
    els.spinBtn.className = 'btn btn-primary btn-spin is-waiting';
    els.spinBtn.disabled = false;
    els.spinBtn.textContent = '转动中…';
    els.spinBtn.setAttribute('aria-label', '转盘正在加速');
    els.fightRoundChip.className = 'fight-round-chip is-spinning';
    els.fightRoundChip.textContent = '转盘转动中…';
    els.wheelHub.removeAttribute('data-tone');
    els.wheelHubText.textContent = '?';
    if (document.activeElement !== els.spinBtn) els.spinBtn.focus({ preventScroll: true });
    playSpinStart();

    if (round.wheelRaf) window.cancelAnimationFrame(round.wheelRaf);
    round.wheelRaf = window.requestAnimationFrame(wheelTick);

    setTimer('spin', function () {
      if (!round || round.wheelPhase !== 'spinning') return;
      round.stopReady = true;
      els.spinBtn.className = 'btn btn-primary btn-spin is-stop';
      els.spinBtn.textContent = '停止！';
      els.spinBtn.setAttribute('aria-label', '停止转盘');
      els.fightRoundChip.textContent = '点击「停止！」定格';
    }, CFG.WHEEL.minSpinMs);
  }

  function stopWheelSpin() {
    if (!round || round.wheelPhase !== 'spinning' || !round.stopReady) return;
    clearTimer('spin');
    const speed = CFG.WHEEL.spinSpeed;
    const targetAngle = Math.random() * 360;
    round.targetAngle = targetAngle;
    round.outcome = wheelPointerOutcome(targetAngle, round.shares);
    const currentMod = ((round.wheelAngle % 360) + 360) % 360;
    const desiredMod = ((360 - targetAngle) % 360 + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const distance = CFG.WHEEL.stopTurns * 360 + delta;
    const durationSeconds = (2 * distance) / speed;
    round.brake = {
      startWall: performance.now(),
      startAngle: round.wheelAngle,
      speed: speed,
      deceleration: (speed * speed) / (2 * distance),
      durationMs: durationSeconds * 1000,
      finalAngle: round.wheelAngle + distance
    };
    round.wheelPhase = 'braking';
    round.stopReady = false;
    els.spinBtn.className = 'btn btn-primary btn-spin';
    els.spinBtn.disabled = true;
    els.spinBtn.textContent = '减速中…';
    els.spinBtn.setAttribute('aria-label', '转盘正在减速');
    els.fightRoundChip.className = 'fight-round-chip is-spinning';
    els.fightRoundChip.textContent = '指针减速中…';
    playWheelBrake();
    if (!round.wheelRaf) round.wheelRaf = window.requestAnimationFrame(wheelTick);
  }

  function beginFight(fish) {
    if (!fish) {
      mode = 'idle';
      scene.setMode('idle');
      refreshUI();
      return;
    }
    const shares = U.wheelShares(state.rodLvl, state.lineLvl);
    round = {
      fish: fish,
      shares: shares,
      yellowChance: U.yellowChance(fish.weight),
      redSnapChance: U.lineSnapChance(fish.weight, state.lineLvl),
      outcome: null,
      landed: false,
      resolved: false,
      caught: false,
      yellowSuccess: null,
      lineSnapped: false,
      repairFee: 0,
      repairWaived: false,
      wheelPhase: 'idle',
      wheelAngle: 0,
      wheelStartWall: 0,
      stopReady: false,
      wheelRaf: 0,
      brake: null,
      targetAngle: 0
    };
    renderFightReady();
    resetWheelVisual();
    drawWheel(shares);
    showFightModal();
  }

  function renderFightReady() {
    const fish = round.fish;
    const species = fish.species;
    const rarity = RARITY[species.rarity] || RARITY.common;
    els.fightFish.className = 'fight-fish rarity-' + species.rarity;
    els.fightFish.innerHTML =
      '<div class="fish-thumb">' + fishIconSVG(fish) + '</div>' +
      '<div class="fight-fish-main">' +
      '<div class="fish-title-row"><h3>' + esc(species.name) + '</h3><span class="rarity-tag">' + esc(rarity.label) + '</span></div>' +
      '<p class="fight-fish-meta">' + esc(U.formatWeight(fish.weight)) + ' · 价值 <strong>' + U.formatCoins(fish.value) + ' 金币</strong></p>' +
      '</div>';
    els.fightInfo.innerHTML =
      '<span class="info-chip' + (round.yellowChance < 0.42 ? ' warn' : '') + '">黄区成功率 <strong>' + U.percent(round.yellowChance) + '</strong></span>' +
      '<span class="info-chip' + (round.redSnapChance > 0.34 ? ' warn' : '') + '">红区断线风险 <strong>' + U.percent(round.redSnapChance) + '</strong></span>' +
      '<span class="info-chip">绿区概率 <strong>' + round.shares.green + '%</strong></span>';
    els.fightActions.hidden = false;
    els.fightResult.hidden = true;
    els.fightResult.innerHTML = '';
    els.spinBtn.className = 'btn btn-primary btn-spin';
    els.spinBtn.disabled = false;
    els.spinBtn.textContent = '转动转盘';
    els.spinBtn.setAttribute('aria-label', '转动转盘');
    els.fightRoundChip.className = 'fight-round-chip';
    els.fightRoundChip.textContent = '准备转动';
    els.wheelHub.dataset.tone = '';
    els.wheelHubText.textContent = '?';
    els.ratioGreen.textContent = round.shares.green + '%';
    els.ratioYellow.textContent = round.shares.yellow + '%';
    els.ratioRed.textContent = round.shares.red + '%';
    const ratioText = '扇区占比：绿区 ' + round.shares.green + '%，黄区 ' + round.shares.yellow + '%，红区 ' + round.shares.red + '%';
    els.wheelRatio.setAttribute('aria-label', ratioText);
    els.wheelCanvas.setAttribute('aria-label', '搏鱼转盘：绿区 ' + round.shares.green + '%，黄区 ' + round.shares.yellow + '%，红区 ' + round.shares.red + '%');
  }

  function onWheelStop() {
    if (!round || round.landed) return;
    round.landed = true;
    const outcome = round.outcome;
    els.wheelHub.dataset.tone = outcome;
    els.wheelHubText.textContent = outcome === 'green' ? '绿' : outcome === 'yellow' ? '黄' : '红';
    if (outcome === 'yellow') {
      els.fightRoundChip.className = 'fight-round-chip is-spinning';
      els.fightRoundChip.textContent = '黄区判定中…';
      renderPendingYellow();
      setTimer('yellow', function () {
        if (!round) return;
        round.yellowSuccess = Math.random() < round.yellowChance;
        resolveRound(round.yellowSuccess);
      }, T.yellowRevealMs);
    } else {
      resolveRound(outcome === 'green');
    }
  }

  function renderPendingYellow() {
    els.fightResult.innerHTML =
      '<div class="result-panel tone-pending">' +
      '<div class="result-head">' +
      '<span class="result-badge">黄区</span>' +
      '<h3 class="result-title">正在和鱼儿角力<span class="pending-dots" aria-hidden="true"><i></i><i></i><i></i></span></h3>' +
      '</div>' +
      '<p class="result-desc">黄区能否上岸由鱼的大小决定：这条鱼重 ' + esc(U.formatWeight(round.fish.weight)) + '，成功率 ' + U.percent(round.yellowChance) + '。</p>' +
      '<div class="result-bar"><span></span></div>' +
      '</div>';
    els.fightResult.hidden = false;
    els.fightActions.hidden = true;
  }

  function addCaughtFish(fish) {
    const species = fish.species;
    const item = {
      id: newFishId(),
      speciesId: species.id,
      name: species.name,
      rarity: species.rarity,
      weight: fish.weight,
      value: fish.value,
      caughtAt: Date.now()
    };
    state.warehouse.unshift(item);
    state.totalCaught += 1;
    if (!state.biggest || item.weight > state.biggest.weight) {
      state.biggest = {
        speciesId: item.speciesId,
        name: item.name,
        weight: item.weight,
        value: item.value
      };
    }
    logEvent('钓到 ' + item.name + ' ' + U.formatWeight(item.weight) + '，价值 ' + U.formatCoins(item.value) + ' 金币', 'catch');
    return item;
  }

  function resolveRound(caught) {
    if (!round || round.resolved) return;
    round.resolved = true;
    round.caught = !!caught;
    const fish = round.fish;

    if (round.caught) {
      addCaughtFish(fish);
      playSuccess();
    } else if (round.outcome === 'red') {
      round.lineSnapped = Math.random() < round.redSnapChance;
      if (round.lineSnapped) {
        const fee = CFG.LINE_REPAIR_BASE + state.lineLvl * CFG.LINE_REPAIR_PER_LEVEL;
        if (state.coins >= fee) {
          state.coins -= fee;
          round.repairFee = fee;
          round.repairWaived = false;
          logEvent('红区断线，支付 ' + U.formatCoins(fee) + ' 金币维修鱼线', 'warn');
        } else {
          round.repairFee = 0;
          round.repairWaived = true;
          logEvent('红区断线，渔具店免单维修鱼线', 'warn');
        }
        playSnap();
      } else {
        playFail();
      }
    } else {
      playFail();
    }

    saveState();
    refreshUI();
    renderFightResult();
  }

  function renderFightResult() {
    const outcome = round.outcome;
    const caught = round.caught;
    let tone;
    let badge;
    let title;
    let desc;

    if (outcome === 'green') {
      tone = 'green';
      badge = '绿区 · 必中';
      title = '稳稳上岸！';
      desc = '指针停在绿色区域，鱼儿乖乖进了鱼护。';
    } else if (outcome === 'yellow' && caught) {
      tone = 'green';
      badge = '黄区 · 判定成功';
      title = '险中求胜！';
      desc = '这条鱼重 ' + U.formatWeight(round.fish.weight) + '，黄区成功率 ' + U.percent(round.yellowChance) + '，你稳稳接住了它！';
    } else if (outcome === 'yellow') {
      tone = 'yellow';
      badge = '黄区 · 判定失败';
      title = '差一点就上岸了…';
      desc = '这条鱼重 ' + U.formatWeight(round.fish.weight) + '，黄区成功率 ' + U.percent(round.yellowChance) + '。鱼儿吐钩逃走了，好在鱼线没事。';
    } else if (round.lineSnapped) {
      tone = 'red';
      badge = '红区 · 断线';
      title = '鱼线绷断了！';
      desc = round.repairFee > 0
        ? '鱼儿挣脱逃走，还绷断了鱼线。支付 ' + U.formatCoins(round.repairFee) + ' 金币维修，继续加油。'
        : '鱼儿挣脱逃走，还绷断了鱼线。好在金币不足，渔具店老板免费帮你接好了线。';
    } else {
      tone = 'red';
      badge = '红区 · 挣脱';
      title = '鱼儿挣脱了';
      desc = '鱼儿甩钩逃走，好在鱼线撑住了。调整一下，再抛一竿吧。';
    }

    let caughtInfo = '';
    if (caught) {
      caughtInfo =
        '<div class="result-fish">' +
        '<div class="fish-thumb">' + fishIconSVG(round.fish) + '</div>' +
        '<div class="result-fish-info"><strong>' + esc(round.fish.species.name) + '</strong><span>' + esc(U.formatWeight(round.fish.weight)) + ' · 已放入鱼护仓库</span></div>' +
        '<span class="result-fish-value">价值 ' + U.formatCoins(round.fish.value) + ' 金币</span>' +
        '</div>';
    }

    els.fightResult.innerHTML =
      '<div class="result-panel tone-' + tone + '">' +
      '<div class="result-head">' +
      '<span class="result-badge">' + badge + '</span>' +
      '<h3 class="result-title">' + title + '</h3>' +
      '</div>' +
      '<p class="result-desc">' + desc + '</p>' +
      caughtInfo +
      '<div class="result-actions"><button class="btn btn-primary btn-block" id="fightContinueBtn" type="button">' + (caught ? '收入仓库 · 继续垂钓' : '继续垂钓') + '</button></div>' +
      '</div>';
    els.fightResult.hidden = false;
    els.fightActions.hidden = true;
    els.fightRoundChip.className = 'fight-round-chip ' + (caught ? 'is-done' : 'is-fail');
    els.fightRoundChip.textContent = caught ? '成功上岸' : '本次逃脱';
    window.requestAnimationFrame(function () {
      const button = $('fightContinueBtn');
      if (button) button.focus({ preventScroll: true });
    });
  }

  function continueAfterFight() {
    if (!round || !round.resolved) return;
    const caught = round.caught;
    if (round.wheelRaf) {
      window.cancelAnimationFrame(round.wheelRaf);
      round.wheelRaf = 0;
    }
    clearAllTimers();
    stopBiteTicker();
    bitePaused = false;
    els.modalFight.hidden = true;
    activeModal = null;
    document.body.classList.remove('modal-open');
    if (caught) scene.catchTarget();
    else scene.releaseTarget();
    scene.setMode('idle');
    mode = 'idle';
    round = null;
    activeFish = null;
    refreshUI();
    if (focusBeforeModal && focusBeforeModal !== document.body && document.contains(focusBeforeModal) && typeof focusBeforeModal.focus === 'function') {
      focusBeforeModal.focus({ preventScroll: true });
    } else if (els.castBtn && !els.castBtn.disabled) {
      els.castBtn.focus({ preventScroll: true });
    }
    focusBeforeModal = null;
  }

  /* ---------- 事件 ---------- */

  function toggleSound() {
    state.soundOn = !state.soundOn;
    saveState();
    refreshUI();
    if (state.soundOn) {
      ensureAudio();
      playCoin();
      showToast('音效已开启。', 'info');
    } else {
      showToast('音效已关闭。', 'info');
    }
  }

  function checkDayRollover() {
    const today = dateKey();
    if (today === lastKnownDate) return;
    lastKnownDate = today;
    if (activeModal && activeModal.name === 'fight') {
      refreshUI();
      return;
    }
    refreshUI();
    if (activeModal && activeModal.name === 'checkin') renderCheckin();
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      pauseBiteCountdown();
    } else {
      resumeBiteCountdown();
      checkDayRollover();
    }
  }

  function handleKeyDown(event) {
    if (activeModal) {
      handleModalKey(event);
      if (activeModal && activeModal.name === 'fight' && (event.code === 'Space' || event.key === ' ')) {
        if (round && (round.wheelPhase === 'idle' || round.wheelPhase === 'spinning' || round.wheelPhase === 'braking')) {
          event.preventDefault();
          if (!event.repeat) {
            if (round.wheelPhase === 'idle') startWheelSpin();
            else if (round.wheelPhase === 'spinning' && round.stopReady) stopWheelSpin();
          }
        }
      }
      return;
    }
    if (event.defaultPrevented) return;
    if (event.code !== 'Space' && event.key !== ' ') return;

    const active = document.activeElement;
    const tag = active && active.tagName ? active.tagName.toUpperCase() : '';
    const interactive = tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'SUMMARY' || (active && active.isContentEditable);

    if (mode === 'bite') {
      event.preventDefault();
      if (!event.repeat) hookFish();
      return;
    }
    if (mode === 'idle' && !interactive) {
      event.preventDefault();
      if (!event.repeat) handleCastButton();
    }
  }

  function handleDocumentClick(event) {
    const target = event.target && event.target.closest ? event.target : null;
    if (!target) return;

    const closeTarget = target.closest('[data-close-modal]');
    if (closeTarget) {
      event.preventDefault();
      closeActiveModal();
      return;
    }

    const sellButton = target.closest('[data-sell-id]');
    if (sellButton) {
      event.preventDefault();
      sellFishById(sellButton.getAttribute('data-sell-id'));
      return;
    }

    if (target.closest('#sellAllBtn')) {
      event.preventDefault();
      sellAllFish();
      return;
    }

    if (target.closest('#claimCheckinBtn')) {
      event.preventDefault();
      claimCheckin();
      return;
    }

    const shopButton = target.closest('[data-shop-action]');
    if (shopButton && activeModal && activeModal.name === 'shop') {
      event.preventDefault();
      if (shopButton.getAttribute('data-shop-action') === 'upgrade') {
        buyUpgrade(shopButton.getAttribute('data-type'));
      } else {
        buyBaitPack();
      }
      return;
    }

    if (target.closest('#resetSaveBtn')) {
      event.preventDefault();
      resetSave();
      return;
    }

    if (target.closest('#fightContinueBtn')) {
      event.preventDefault();
      continueAfterFight();
    }
  }

  function bindEvents() {
    els.checkinBtn.addEventListener('click', function () { openModal('checkin'); });
    els.warehouseBtn.addEventListener('click', function () { openModal('warehouse'); });
    els.shopBtn.addEventListener('click', function () { openModal('shop'); });
    els.helpBtn.addEventListener('click', function () { openModal('help'); });
    els.footerHelpBtn.addEventListener('click', function () { openModal('help'); });
    els.gearShopBtn.addEventListener('click', function () { openModal('shop'); });
    els.soundBtn.addEventListener('click', toggleSound);
    els.castBtn.addEventListener('click', handleCastButton);
    els.bitePrompt.addEventListener('click', function (event) {
      event.preventDefault();
      hookFish();
    });
    els.lake.addEventListener('pointerdown', function (event) {
      if (mode === 'bite') {
        event.preventDefault();
        hookFish();
      }
    });
    els.spinBtn.addEventListener('click', handleSpinButton);
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', function () {
      if (!document.hidden) checkDayRollover();
    });
    window.addEventListener('resize', function () {
      if (els.toastStack.children.length) positionToastStack();
    });
    window.setInterval(checkDayRollover, 60000);
  }

  function init() {
    scene = new window.LakeScene(els.lake);
    scene.setGear(state.rodLvl, state.lineLvl, state.baitLvl);
    bindEvents();
    refreshUI();
    window.setTimeout(function () {
      if (isNewSave) {
        showToast('欢迎来到湖心垂钓！先点「签到」领金币，再抛第一竿吧。', 'info');
      }
      if (!storageAvailable) {
        showToast('浏览器限制了本地存储，本次进度可能无法保存。', 'warn');
      }
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
