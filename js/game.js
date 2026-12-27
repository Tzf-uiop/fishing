(async function () {
  'use strict';

  if (window.THTH_AUTH_BOOT) { try { await window.THTH_AUTH_BOOT; } catch (error) {} }

  const D = window.FISHING_DATA;
  if (!D || !window.LakeScene) return;

  const U = D.helpers;
  const SPECIES = D.SPECIES;
  const SPECIES_BY_ID = D.SPECIES_BY_ID;
  const RODS = D.RODS;
  const LINES = D.LINES;
  const BAITS = D.BAITS;
  const RARITY = D.RARITY;
  const RARITY_ORDER = ['common', 'uncommon', 'rare', 'legendary', 'mystery'];
  const SCENES = D.SCENES;
  const SCENE_BY_ID = D.SCENE_BY_ID;
  const CHARACTER_SKINS = D.CHARACTER_SKINS;
  const CHARACTER_SKIN_BY_ID = D.CHARACTER_SKIN_BY_ID;
  const BOAT_SKINS = D.BOAT_SKINS;
  const BOAT_SKIN_BY_ID = D.BOAT_SKIN_BY_ID;
  const LOTTERY_PRIZES = D.LOTTERY_PRIZES;
  const ACHIEVEMENT_CATEGORIES = D.ACHIEVEMENT_CATEGORIES;
  const ACHIEVEMENTS = D.ACHIEVEMENTS;
  const STORY_CHAPTERS = D.STORY_CHAPTERS;
  const STORY_NPC = D.STORY_NPC;
  const LIMITED_ROD = D.LIMITED_ROD;
  const STORY_ROD_UNLOCK_INDEX = STORY_CHAPTERS.findIndex(function (chapter) {
    return chapter.reward === 'limitedRod';
  });
  const STORY_ROD_UNLOCK_COUNT = STORY_ROD_UNLOCK_INDEX >= 0 ? STORY_ROD_UNLOCK_INDEX + 1 : 0;
  const ACHIEVEMENT_BY_ID = {};
  ACHIEVEMENTS.forEach(function (achievement) {
    ACHIEVEMENT_BY_ID[achievement.id] = achievement;
  });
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
    lotteryBtn: $('lotteryBtn'),
    almanacBtn: $('almanacBtn'),
    sceneBtn: $('sceneBtn'),
    skinBtn: $('skinBtn'),
    achievementBtn: $('achievementBtn'),
    achievementDot: $('achievementDot'),
    storyBtn: $('storyBtn'),
    storyDot: $('storyDot'),
    helpBtn: $('helpBtn'),
    soundBtn: $('soundBtn'),
    soundOnIcon: $('soundOnIcon'),
    soundOffIcon: $('soundOffIcon'),
    stageShell: $('stageShell'),
    lake: $('lake'),
    bitePrompt: $('bitePrompt'),
    biteBar: $('biteBar'),
    pondCountChip: $('pondCountChip'),
    fishCountRange: $('fishCountRange'),
    fishCountValue: $('fishCountValue'),
    sceneNameChip: $('sceneNameChip'),
    sceneIcon: $('sceneIcon'),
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
    radarHint: $('radarHint'),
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
    modalLottery: $('modalLottery'),
    modalAlmanac: $('modalAlmanac'),
    modalScene: $('modalScene'),
    modalSkin: $('modalSkin'),
    modalAchievements: $('modalAchievements'),
    modalStory: $('modalStory'),
    modalHelp: $('modalHelp'),
    modalFight: $('modalFight'),
    checkinBody: $('checkinBody'),
    warehouseBody: $('warehouseBody'),
    shopBody: $('shopBody'),
    lotteryBody: $('lotteryBody'),
    almanacBody: $('almanacBody'),
    sceneBody: $('sceneBody'),
    skinBody: $('skinBody'),
    achievementsBody: $('achievementsBody'),
    storyBody: $('storyBody'),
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
  els.stageCard = document.querySelector('.stage-card');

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
      version: 10,
      coins: 0,
      baitCount: 30,
      baitLvl: 1,
      rodLvl: 1,
      lineLvl: 1,
      fishCount: CFG.FISH_COUNT,
      warehouse: [],
      lastCheckinDate: null,
      streak: 0,
      totalCasts: 0,
      totalCaught: 0,
      totalSoldCoins: 0,
      biggest: null,
      soundOn: true,
      sceneId: 'lake',
      unlockedScenes: ['lake'],
      characterSkin: 'straw',
      boatSkin: 'wood',
      ownedCharacterSkins: ['straw'],
      ownedBoatSkins: ['wood'],
      hiddenSkinsUnlocked: false,
      minecraftSkinsUnlocked: false,
      lotteryClaimed: [],
      lotteryLast: null,
      achievementsUnlocked: [],
      achievementsSeen: [],
      storyProgress: 0,
      limitedRodUnlocked: false,
      caughtCounts: {},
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
    fresh.baitLvl = safeInt(data.baitLvl, 1, 1, CFG.LEVEL_COUNT);
    fresh.rodLvl = safeInt(data.rodLvl, 1, 1, CFG.LEVEL_COUNT);
    fresh.lineLvl = safeInt(data.lineLvl, 1, 1, CFG.LEVEL_COUNT);
    fresh.fishCount = safeInt(data.fishCount, CFG.FISH_COUNT, CFG.FISH_COUNT_MIN, CFG.FISH_COUNT_MAX);
    fresh.lastCheckinDate = dateDayNumber(data.lastCheckinDate) !== null ? data.lastCheckinDate : null;
    fresh.streak = safeInt(data.streak, 0, 0, 100000);
    fresh.totalCasts = safeInt(data.totalCasts, 0, 0, 100000000);
    fresh.totalCaught = safeInt(data.totalCaught, 0, 0, 100000000);
    fresh.totalSoldCoins = safeInt(data.totalSoldCoins, 0, 0, 1000000000);
    fresh.soundOn = data.soundOn !== false;
    const unlockedScenes = ['lake'];
    if (Array.isArray(data.unlockedScenes)) {
      data.unlockedScenes.forEach(function (sceneId) {
        if (SCENE_BY_ID[sceneId] && unlockedScenes.indexOf(sceneId) === -1) unlockedScenes.push(sceneId);
      });
    }
    fresh.unlockedScenes = unlockedScenes;
    fresh.sceneId = SCENE_BY_ID[data.sceneId] && unlockedScenes.indexOf(data.sceneId) !== -1 ? data.sceneId : 'lake';
    fresh.hiddenSkinsUnlocked = data.hiddenSkinsUnlocked === true;
    fresh.minecraftSkinsUnlocked = data.minecraftSkinsUnlocked === true;

    const ownedCharacterSkins = ['straw'];
    if (Array.isArray(data.ownedCharacterSkins)) {
      data.ownedCharacterSkins.forEach(function (skinId) {
        const ownedSkin = CHARACTER_SKIN_BY_ID[skinId];
        if (ownedSkin && !ownedSkin.hidden && ownedCharacterSkins.indexOf(ownedSkin.id) === -1) {
          ownedCharacterSkins.push(ownedSkin.id);
        }
      });
    } else {
      // 旧版本没有皮肤购买记录：把当前正在使用的普通皮肤保留为已拥有，避免升级后丢失装扮。
      const legacyCharacter = CHARACTER_SKIN_BY_ID[data.characterSkin];
      if (legacyCharacter && !legacyCharacter.hidden && ownedCharacterSkins.indexOf(legacyCharacter.id) === -1) {
        ownedCharacterSkins.push(legacyCharacter.id);
      }
    }
    const ownedBoatSkins = ['wood'];
    if (Array.isArray(data.ownedBoatSkins)) {
      data.ownedBoatSkins.forEach(function (skinId) {
        const ownedSkin = BOAT_SKIN_BY_ID[skinId];
        if (ownedSkin && !ownedSkin.hidden && ownedBoatSkins.indexOf(ownedSkin.id) === -1) {
          ownedBoatSkins.push(ownedSkin.id);
        }
      });
    } else {
      const legacyBoat = BOAT_SKIN_BY_ID[data.boatSkin];
      if (legacyBoat && !legacyBoat.hidden && ownedBoatSkins.indexOf(legacyBoat.id) === -1) {
        ownedBoatSkins.push(legacyBoat.id);
      }
    }
    fresh.ownedCharacterSkins = ownedCharacterSkins;
    fresh.ownedBoatSkins = ownedBoatSkins;

    const lotteryClaimed = [];
    if (Array.isArray(data.lotteryClaimed)) {
      data.lotteryClaimed.forEach(function (prizeId) {
        const known = LOTTERY_PRIZES.some(function (prize) {
          return prize.id === prizeId;
        });
        if (known && lotteryClaimed.indexOf(prizeId) === -1) lotteryClaimed.push(prizeId);
      });
    }
    LOTTERY_PRIZES.forEach(function (prize) {
      if (prize.type !== 'skin') return;
      const ownedList = prize.skinKind === 'character' ? ownedCharacterSkins : ownedBoatSkins;
      const claimed = lotteryClaimed.indexOf(prize.id) !== -1;
      if (ownedList.indexOf(prize.skinId) !== -1 && !claimed) lotteryClaimed.push(prize.id);
      if (claimed && ownedList.indexOf(prize.skinId) === -1) ownedList.push(prize.skinId);
    });
    fresh.lotteryClaimed = lotteryClaimed;
    fresh.lotteryLast = lotteryClaimed.indexOf(data.lotteryLast) !== -1
      ? data.lotteryLast
      : (lotteryClaimed.length ? lotteryClaimed[lotteryClaimed.length - 1] : null);

    const achievementsUnlocked = [];
    if (Array.isArray(data.achievementsUnlocked)) {
      data.achievementsUnlocked.forEach(function (achievementId) {
        if (ACHIEVEMENT_BY_ID[achievementId] && achievementsUnlocked.indexOf(achievementId) === -1) {
          achievementsUnlocked.push(achievementId);
        }
      });
    }
    const achievementsSeen = [];
    if (Array.isArray(data.achievementsSeen)) {
      data.achievementsSeen.forEach(function (achievementId) {
        if (ACHIEVEMENT_BY_ID[achievementId] && achievementsSeen.indexOf(achievementId) === -1) {
          achievementsSeen.push(achievementId);
        }
      });
    }
    fresh.achievementsUnlocked = achievementsUnlocked;
    fresh.achievementsSeen = achievementsSeen;

    const storedStoryProgress = safeInt(data.storyProgress, 0, 0, STORY_CHAPTERS.length);
    fresh.limitedRodUnlocked = data.limitedRodUnlocked === true
      || (STORY_ROD_UNLOCK_COUNT > 0 && storedStoryProgress >= STORY_ROD_UNLOCK_COUNT);
    fresh.storyProgress = storedStoryProgress;
    if (fresh.limitedRodUnlocked && fresh.storyProgress < STORY_ROD_UNLOCK_COUNT) {
      fresh.storyProgress = STORY_ROD_UNLOCK_COUNT;
    }

    const storedCharacter = CHARACTER_SKIN_BY_ID[data.characterSkin];
    const characterAllowed = storedCharacter && (storedCharacter.hidden
      ? (storedCharacter.secret === 'minecraft' ? fresh.minecraftSkinsUnlocked : fresh.hiddenSkinsUnlocked)
      : ownedCharacterSkins.indexOf(storedCharacter.id) !== -1);
    fresh.characterSkin = characterAllowed
      ? storedCharacter.id
      : CHARACTER_SKINS[0].id;
    const storedBoat = BOAT_SKIN_BY_ID[data.boatSkin];
    const boatAllowed = storedBoat && (storedBoat.hidden
      ? (storedBoat.secret === 'minecraft' ? fresh.minecraftSkinsUnlocked : fresh.hiddenSkinsUnlocked)
      : ownedBoatSkins.indexOf(storedBoat.id) !== -1);
    fresh.boatSkin = boatAllowed
      ? storedBoat.id
      : BOAT_SKINS[0].id;
    fresh.warehouse = Array.isArray(data.warehouse)
      ? data.warehouse.slice(0, 600).map(normalizeStoredFish).filter(Boolean)
      : [];
    const caughtCounts = {};
    if (data.caughtCounts && typeof data.caughtCounts === 'object' && !Array.isArray(data.caughtCounts)) {
      SPECIES.forEach(function (species) {
        const count = safeInt(data.caughtCounts[species.id], 0, 0, 100000000);
        if (count > 0) caughtCounts[species.id] = count;
      });
    } else {
      // 旧存档没有分鱼种记录时，先把当前鱼护里的鱼作为已确认的图鉴记录。
      fresh.warehouse.forEach(function (fish) {
        caughtCounts[fish.speciesId] = (caughtCounts[fish.speciesId] || 0) + 1;
      });
    }
    fresh.caughtCounts = caughtCounts;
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
  let soundEgg = { step: 0, cycles: 0, lastAt: 0 };
  let fishCountEgg = { seeded: false, last: null, low: 0, high: 0, lastAt: 0 };
  const FISH_COUNT_EGG_TARGET = 3;
  const FISH_COUNT_EGG_WINDOW = 20000;
  let achievementsReady = false;
  let storySelectedChapter = -1;

  function saveState() {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      storageAvailable = false;
    }
    try { if (window.THTH_AUTH && window.THTH_AUTH.notifySave) window.THTH_AUTH.notifySave(); } catch (error) {}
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

  function playEasterEgg() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach(function (frequency, index) {
      tone(frequency, index * 0.075, 0.3, 'triangle', 0.042);
    });
    tone(2093, 0.52, 0.55, 'sine', 0.018);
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
    const rounded = Math.round(value * 100) / 100;
    return (Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')) + '%';
  }

  /* ---------- 成就 ---------- */

  function achievementValue(achievement) {
    if (!achievement) return 0;
    if (achievement.metric === 'totalCaught') return state.totalCaught;
    if (achievement.metric === 'coins') return state.coins;
    if (achievement.metric === 'gearMaxed') {
      const level = achievement.level || CFG.LEVEL_COUNT;
      return [state.rodLvl, state.lineLvl, state.baitLvl].filter(function (value) {
        return value >= level;
      }).length;
    }
    if (achievement.metric === 'rarity') {
      return SPECIES.reduce(function (sum, species) {
        if (species.rarity !== achievement.rarity) return sum;
        return sum + (state.caughtCounts[species.id] || 0);
      }, 0);
    }
    return 0;
  }

  function achievementProgressLabel(achievement) {
    const value = achievementValue(achievement);
    const target = achievement.target;
    if (achievement.metric === 'coins') {
      return '金币 ' + U.formatCoins(Math.min(value, target)) + ' / ' + U.formatCoins(target);
    }
    if (achievement.metric === 'gearMaxed') {
      return '已满级 ' + Math.min(value, target) + ' / ' + target + ' 件';
    }
    if (achievement.metric === 'rarity') {
      return '已钓到 ' + Math.min(value, target) + ' / ' + target + ' 条';
    }
    return U.formatCoins(Math.min(value, target)) + ' / ' + target + ' 条';
  }

  function achievementProgressPercent(achievement) {
    const target = Math.max(1, Number(achievement.target) || 1);
    return Math.max(0, Math.min(100, Math.round((achievementValue(achievement) / target) * 100)));
  }

  function updateAchievementDot() {
    if (!els.achievementDot || !els.achievementBtn) return;
    const unseen = state.achievementsUnlocked.some(function (achievementId) {
      return state.achievementsSeen.indexOf(achievementId) === -1;
    });
    els.achievementDot.hidden = !unseen;
    els.achievementBtn.classList.toggle('has-reward', unseen);
  }

  function syncAchievements(announce) {
    const newly = [];
    ACHIEVEMENTS.forEach(function (achievement) {
      if (state.achievementsUnlocked.indexOf(achievement.id) !== -1) return;
      if (achievementValue(achievement) >= achievement.target) {
        state.achievementsUnlocked.push(achievement.id);
        newly.push(achievement);
      }
    });
    if (newly.length) saveState();
    updateAchievementDot();
    if (announce && newly.length) {
      const titles = newly.map(function (achievement) {
        return achievement.title;
      });
      const shown = titles.slice(0, 3);
      const more = titles.length > shown.length ? ' 等 ' + titles.length + ' 项' : '';
      showToast('成就达成：' + shown.join(' · ') + more, 'reward');
    }
  }

  function markAchievementsSeen() {
    let changed = false;
    state.achievementsUnlocked.forEach(function (achievementId) {
      if (state.achievementsSeen.indexOf(achievementId) === -1) {
        state.achievementsSeen.push(achievementId);
        changed = true;
      }
    });
    if (changed) saveState();
    updateAchievementDot();
  }

  function currentRodBonus() {
    return state.limitedRodUnlocked ? (Number(LIMITED_ROD.greenBonus) || 0) : 0;
  }

  function storyObjectiveCount(objective) {
    if (!objective) return 0;
    if (objective.kind === 'totalCaught') return state.totalCaught;
    if (objective.kind === 'sceneUnlocked') {
      return state.unlockedScenes.indexOf(objective.sceneId) !== -1 ? 1 : 0;
    }
    if (objective.kind === 'rarityAtLeast') {
      const minRank = RARITY_ORDER.indexOf(objective.rarity || 'rare');
      return SPECIES.reduce(function (sum, species) {
        const rank = RARITY_ORDER.indexOf(species.rarity);
        if (rank < minRank) return sum;
        return sum + (state.caughtCounts[species.id] || 0);
      }, 0);
    }
    return 0;
  }

  function storyObjectiveMet(chapter) {
    if (!chapter || !chapter.objective) return true;
    return storyObjectiveCount(chapter.objective) >= chapter.objective.target;
  }

  function currentStoryChapter() {
    return STORY_CHAPTERS[state.storyProgress] || null;
  }

  function storyIsReady() {
    return state.storyProgress < STORY_CHAPTERS.length && storyObjectiveMet(STORY_CHAPTERS[state.storyProgress]);
  }

  function updateStoryDot() {
    const ready = storyIsReady();
    if (els.storyDot) els.storyDot.hidden = !ready;
    if (els.storyBtn) {
      els.storyBtn.classList.toggle('is-ready', ready);
      const chapter = currentStoryChapter();
      const label = chapter ? chapter.label + '「' + chapter.title + '」' : '全部章节已完成';
      els.storyBtn.title = '剧情模式：' + label;
      els.storyBtn.setAttribute('aria-label', '剧情模式，' + label);
    }
  }

  function radarWheelShares(rodLevel, lineLevel, rodBonus) {
    if (activeFish && activeFish.species) {
      return U.wheelShares(rodLevel, lineLevel, activeFish.species.rarity, rodBonus);
    }
    return U.pondWheelShares(scene ? scene.pond : [], rodLevel, lineLevel, rodBonus);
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
        text = '浮漂静静晃着，' + bait.name + '的咬钩概率是 ' + percentPoints(bait.bite * 100) + '。';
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
      sub = '咬钩概率 ' + percentPoints(bait.bite * 100);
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
    scene.setLimitedRod(state.limitedRodUnlocked === true);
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

    const currentScene = SCENE_BY_ID[state.sceneId] || SCENES[0];
    const currentSceneStats = U.sceneRarityStats(currentScene.id);
    els.sceneNameChip.textContent = currentScene.name;
    els.sceneNameChip.title = currentScene.weather +
      ' · 稀有 ' + formatShare(currentSceneStats.rareShare) +
      ' / 传说 ' + formatShare(currentSceneStats.legendaryShare) +
      ' / 神秘 ' + formatShare(currentSceneStats.mysteryShare) +
      ' / 其他 ' + formatShare(currentSceneStats.otherShare) +
      (Number(currentScene.weightBoost) > 1 ? ' · 鱼群体重 ×' + currentScene.weightBoost : '');
    els.sceneIcon.className = currentScene.theme === 'day' ? 'meta-sun' : 'meta-moon';
    els.sceneBtn.title = '场景：' + currentScene.name;
    els.sceneBtn.setAttribute('aria-label', '切换垂钓场景，当前' + currentScene.name);

    const baseRod = RODS[state.rodLvl - 1];
    const limitedRod = state.limitedRodUnlocked === true;
    const rodName = limitedRod ? LIMITED_ROD.name : baseRod.name;
    const rodDesc = limitedRod ? LIMITED_ROD.desc : baseRod.desc;
    const rodGreen = baseRod.green + currentRodBonus();
    const line = LINES[state.lineLvl - 1];
    const bait = BAITS[state.baitLvl - 1];
    const shares = radarWheelShares(state.rodLvl, state.lineLvl, currentRodBonus());
    const catchableSpecies = SPECIES.filter(function (species) {
      return species.spawn > 0;
    });
    const minWeight = (catchableSpecies.length ? catchableSpecies : SPECIES).reduce(function (min, species) {
      return Math.min(min, species.min);
    }, Infinity);

    els.rodPillName.textContent = rodName;
    els.rodPillLv.textContent = limitedRod ? '限定' : 'Lv.' + state.rodLvl;
    els.linePillName.textContent = line.name;
    els.linePillLv.textContent = 'Lv.' + state.lineLvl;
    els.baitPillName.textContent = bait.name;
    els.baitPillLv.textContent = 'Lv.' + state.baitLvl;
    const linePill = els.linePillName.closest('.gear-pill');
    if (linePill) linePill.title = '鱼钩：' + line.hookName;
    const rodPill = els.rodPillName.closest('.gear-pill');
    const minecraftCombo = state.characterSkin === 'steve' && state.boatSkin === 'oakboat';
    if (rodPill) {
      rodPill.title = rodDesc + (minecraftCombo ? '（当前外观：《我的世界》鱼竿）' : '');
      rodPill.classList.toggle('is-limited', limitedRod);
      rodPill.classList.toggle('is-minecraft', minecraftCombo);
    }
    const baitPill = els.baitPillName.closest('.gear-pill');
    if (baitPill) baitPill.title = bait.desc;

    els.sideRodName.textContent = rodName;
    els.sideRodLv.textContent = limitedRod ? '限定' : 'Lv.' + state.rodLvl;
    els.sideRodPips.innerHTML = pipsHTML(state.rodLvl);
    els.sideRodPips.classList.toggle('is-limited', limitedRod);
    els.sideRodEffect.innerHTML = '绿区 +' + rodGreen + '%' + (limitedRod ? '<small>限定 +' + currentRodBonus() + '%</small>' : '');
    els.sideLineName.textContent = line.name;
    els.sideLineLv.textContent = 'Lv.' + state.lineLvl;
    els.sideLinePips.innerHTML = pipsHTML(state.lineLvl);
    els.sideLineEffect.innerHTML = '绿区 +' + line.green + '%<small>' + (line.snapReduction > 0 ? '断线 -' + percentPoints(line.snapReduction * 100) : '基础强度') + '</small>';
    els.sideBaitName.textContent = bait.name;
    els.sideBaitLv.textContent = 'Lv.' + state.baitLvl;
    els.sideBaitPips.innerHTML = pipsHTML(state.baitLvl);
    els.sideBaitEffect.textContent = '咬钩 ' + percentPoints(bait.bite * 100);

    const fishCount = state.fishCount;
    els.fishCountRange.value = String(fishCount);
    els.fishCountRange.setAttribute('aria-valuetext', fishCount + ' 尾');
    els.fishCountValue.textContent = fishCount + ' 尾';

    els.probGreen.style.width = shares.green + '%';
    els.probYellow.style.width = shares.yellow + '%';
    els.probRed.style.width = shares.red + '%';
    els.probGreen.querySelector('b').textContent = shares.green + '%';
    els.probYellow.querySelector('b').textContent = shares.yellow + '%';
    els.probRed.querySelector('b').textContent = shares.red + '%';
    els.probBar.setAttribute('aria-label', '转盘概率（' + (activeFish ? '当前目标鱼' : '当前鱼群平均') + '）：绿区 ' + shares.green + '%，黄区 ' + shares.yellow + '%，红区 ' + shares.red + '%');

    els.statBite.textContent = percentPoints(bait.bite * 100);
    els.statGreen.textContent = shares.green + '%';
    els.statYellow.textContent = U.percent(U.yellowChance(D.MAX_FISH_WEIGHT)) + '–' + U.percent(U.yellowChance(minWeight));
    els.statSnap.textContent = U.percent(U.lineSnapChance(minWeight, state.lineLvl)) + '–' + U.percent(U.lineSnapChance(D.MAX_FISH_WEIGHT, state.lineLvl));
    if (activeFish && activeFish.species) {
      const targetRarity = RARITY[activeFish.species.rarity] || RARITY.common;
      els.radarHint.textContent = '当前目标鱼（' + targetRarity.label + '）的稀有度已计入转盘；鱼重 ' + U.formatWeight(activeFish.weight) + ' 影响黄区与断线率。';
    } else {
      els.radarHint.textContent = '概率按当前 ' + (scene ? scene.pond.length : fishCount) + ' 尾鱼群平均；稀有度调整绿 / 黄 / 红，鱼重影响黄区与断线率。';
    }

    els.logList.innerHTML = renderLogItems();
    els.pondCountChip.textContent = '湖中鱼群 ' + scene.pond.length + ' 尾';

    updateStatusUI();
    updateCastButton();
    updateBitePromptVisibility();
    syncAchievements(achievementsReady);
    updateStoryDot();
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

  function setFishCount(value) {
    const next = U.clamp(Math.round(Number(value) || CFG.FISH_COUNT), CFG.FISH_COUNT_MIN, CFG.FISH_COUNT_MAX);
    if (next === state.fishCount && scene && scene.fishCount === next) return;
    state.fishCount = next;
    scene.setFishCount(next);
    saveState();
    refreshUI();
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
    lottery: { el: els.modalLottery, render: renderLottery },
    achievements: { el: els.modalAchievements, render: renderAchievements },
    story: { el: els.modalStory, render: renderStory },
    almanac: { el: els.modalAlmanac, render: renderAlmanac },
    scene: { el: els.modalScene, render: renderScene },
    skin: { el: els.modalSkin, render: renderSkin },
    help: { el: els.modalHelp, render: renderHelp }
  };

  const MODAL_LABELS = {
    checkin: '签到',
    warehouse: '仓库',
    shop: '商店',
    lottery: '抽奖',
    achievements: '成就',
    story: '剧情',
    almanac: '图鉴',
    scene: '场景',
    skin: '皮肤',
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
    if (name === 'story') {
      storySelectedChapter = Math.min(state.storyProgress, STORY_CHAPTERS.length - 1);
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
      const rodBonus = currentRodBonus();
      const before = radarWheelShares(state.rodLvl, state.lineLvl, rodBonus).green;
      const after = radarWheelShares(state.rodLvl + 1, state.lineLvl, rodBonus).green;
      effect = '<span>绿区 <strong>' + before + '% → ' + after + '%</strong></span>';
    } else if (type === 'line') {
      const rodBonus = currentRodBonus();
      const before = radarWheelShares(state.rodLvl, state.lineLvl, rodBonus).green;
      const after = radarWheelShares(state.rodLvl, state.lineLvl + 1, rodBonus).green;
      effect = '<span>绿区 <strong>' + before + '% → ' + after + '%</strong>，</span>' +
        '<span>断线风险 <strong>-' + percentPoints(current.snapReduction * 100) + ' → -' + percentPoints(next.snapReduction * 100) + '</strong></span>';
    } else {
      effect = '<span>咬钩概率 <strong>' + percentPoints(current.bite * 100) + ' → ' + percentPoints(next.bite * 100) + '</strong></span>';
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
      (state.limitedRodUnlocked
        ? '<div class="shop-limited-note"><svg class="icon" aria-hidden="true"><use href="#icon-rod"></use></svg><span>剧情限定鱼竿「' + esc(LIMITED_ROD.name) + '」已生效：绿区额外 +' + LIMITED_ROD.greenBonus + '%；升级鱼竿仍会提升基础效果。</span></div>'
        : '') +
      '<div class="shop-section-title"><h3>升级装备</h3><span>鱼竿、鱼线 / 鱼钩、鱼饵各 10 级；1–5 级效果为旧版的一半，升级后立即生效</span></div>' +
      shopUpgradeCard('rod') + shopUpgradeCard('line') + shopUpgradeCard('bait') +
      '<div class="shop-section-title"><h3>鱼饵补给</h3><span>鱼饵是消耗品，抛竿一次用掉 1 个</span></div>' +
      shopBaitPackCard() +
      '<p class="shop-note">鱼饵等级会永久提升咬钩概率；升级后现有鱼饵也会按新等级发挥效果。绿区预估值已计入当前鱼群的稀有度修正。断线维修费为 ' + CFG.LINE_REPAIR_BASE + ' + 鱼线等级 × ' + CFG.LINE_REPAIR_PER_LEVEL + ' 金币，金币不足时渔具店会免单。</p>';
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

  /* ---------- 幸运抽奖 ---------- */

  function lotteryClaimedList() {
    return state.lotteryClaimed || [];
  }

  function lotteryNextCost() {
    const draws = lotteryClaimedList().length;
    if (draws >= LOTTERY_PRIZES.length) return null;
    return Math.round(CFG.LOTTERY.START_COST * Math.pow(CFG.LOTTERY.COST_MULTIPLIER, draws));
  }

  function lotteryPrizeWeight(prize) {
    const weight = prize && prize.grand ? CFG.LOTTERY.GRAND_WEIGHT : CFG.LOTTERY.OTHER_WEIGHT;
    return Math.max(0, Number(weight) || 0);
  }

  function pickLotteryPrize(remaining) {
    const totalWeight = remaining.reduce(function (sum, prize) {
      return sum + lotteryPrizeWeight(prize);
    }, 0);
    if (totalWeight <= 0) {
      return remaining[Math.floor(Math.random() * remaining.length)];
    }
    let roll = Math.random() * totalWeight;
    for (let i = 0; i < remaining.length; i += 1) {
      const weight = lotteryPrizeWeight(remaining[i]);
      if (roll < weight) return remaining[i];
      roll -= weight;
    }
    return remaining[remaining.length - 1];
  }

  function lotteryPrizeSkin(prize) {
    if (!prize || prize.type !== 'skin') return null;
    return prize.skinKind === 'character'
      ? CHARACTER_SKIN_BY_ID[prize.skinId] || null
      : BOAT_SKIN_BY_ID[prize.skinId] || null;
  }

  function grantLotteryPrize(prize) {
    if (!prize) return;
    if (prize.type === 'coins') {
      state.coins += prize.amount;
      return;
    }
    if (prize.type === 'bait') {
      state.baitCount += prize.amount;
      return;
    }
    if (prize.type === 'skin') {
      const skin = lotteryPrizeSkin(prize);
      if (!skin) return;
      const ownedList = prize.skinKind === 'character' ? state.ownedCharacterSkins : state.ownedBoatSkins;
      if (ownedList.indexOf(skin.id) === -1) ownedList.push(skin.id);
      if (prize.skinKind === 'character') state.characterSkin = skin.id;
      else state.boatSkin = skin.id;
      if (scene) scene.setSkins(state.characterSkin, state.boatSkin);
    }
  }

  function runLottery() {
    if (isActionLocked('lottery', 420)) return;
    const claimed = lotteryClaimedList();
    if (claimed.length >= LOTTERY_PRIZES.length) {
      showToast('本轮抽奖的 ' + LOTTERY_PRIZES.length + ' 件奖品已经全部抽完了。', 'info');
      return;
    }
    const cost = lotteryNextCost();
    if (state.coins < cost) {
      showToast('金币不足，抽奖需要 ' + U.formatCoins(cost) + ' 金币，还差 ' + U.formatCoins(cost - state.coins) + ' 金币。', 'warn');
      return;
    }
    const remaining = LOTTERY_PRIZES.filter(function (prize) {
      return claimed.indexOf(prize.id) === -1;
    });
    if (!remaining.length) return;
    const prize = pickLotteryPrize(remaining);
    state.coins -= cost;
    claimed.push(prize.id);
    state.lotteryLast = prize.id;
    grantLotteryPrize(prize);
    if (prize.type === 'skin') {
      logEvent('抽奖第 ' + claimed.length + ' 次：抽中「' + prize.name + '」，已自动换上', 'upgrade');
    } else if (prize.type === 'coins') {
      logEvent('抽奖第 ' + claimed.length + ' 次：获得「' + prize.name + '」', 'sale');
    } else {
      logEvent('抽奖第 ' + claimed.length + ' 次：获得「' + prize.name + '」', 'info');
    }
    refreshUI();
    if (prize.grand) playUpgrade();
    else playCoin();
    showToast(prize.grand ? '大奖降临！抽中「' + prize.name + '」' : '抽中「' + prize.name + '」', prize.grand ? 'reward' : 'sale');
    if (activeModal && activeModal.name === 'lottery') {
      renderLottery();
      window.requestAnimationFrame(function () {
        const nextButton = els.lotteryBody.querySelector('[data-lottery-draw]');
        if (nextButton) nextButton.focus({ preventScroll: true });
      });
    }
  }

  function renderLottery() {
    const claimed = lotteryClaimedList();
    const claimedMap = {};
    claimed.forEach(function (prizeId) {
      claimedMap[prizeId] = true;
    });
    const total = LOTTERY_PRIZES.length;
    const draws = claimed.length;
    const allDone = draws >= total;
    const cost = lotteryNextCost();
    const lastPrize = LOTTERY_PRIZES.filter(function (prize) {
      return prize.id === state.lotteryLast;
    })[0] || null;

    const grandPrizes = LOTTERY_PRIZES.filter(function (prize) {
      return prize.grand;
    });
    const otherPrizes = LOTTERY_PRIZES.filter(function (prize) {
      return !prize.grand;
    });

    const grandCards = grandPrizes.map(function (prize) {
      const skin = lotteryPrizeSkin(prize);
      const preview = skin
        ? (prize.skinKind === 'character' ? characterPixelPreviewSVG(skin) : boatSkinPreviewSVG(skin))
        : '';
      const claimedCls = claimedMap[prize.id] ? ' is-claimed' : '';
      return '<article class="lottery-prize is-grand' + claimedCls + '" data-lottery-prize="' + esc(prize.id) + '">' +
        '<div class="lottery-prize-art ' + (prize.skinKind === 'character' ? 'is-character' : 'is-boat') + '">' +
        preview +
        '<span class="lottery-prize-tag">' + esc(prize.tag) + '</span>' +
        (claimedMap[prize.id] ? '<span class="lottery-claimed-mark">已抽中</span>' : '') +
        '</div>' +
        '<div class="lottery-prize-copy">' +
        '<div class="lottery-prize-title"><h3>' + esc(prize.name) + '</h3><span class="lottery-grand-badge">大奖</span></div>' +
        '<p class="lottery-prize-desc">' + esc(prize.desc) + '</p>' +
        '</div>' +
        '</article>';
    }).join('');

    const smallCards = otherPrizes.map(function (prize) {
      const claimedCls = claimedMap[prize.id] ? ' is-claimed' : '';
      const icon = prize.type === 'coins'
        ? '<svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>'
        : '<svg class="icon" aria-hidden="true"><use href="#icon-bait"></use></svg>';
      return '<article class="lottery-prize is-small' + claimedCls + '" data-lottery-prize="' + esc(prize.id) + '">' +
        '<div class="lottery-prize-icon is-' + esc(prize.type) + '">' + icon + '</div>' +
        '<div class="lottery-prize-copy">' +
        '<strong class="lottery-small-title">' + esc(prize.name) + '</strong>' +
        '<span class="lottery-small-tag">' + esc(prize.tag) + '</span>' +
        '</div>' +
        (claimedMap[prize.id] ? '<span class="lottery-claimed-mark" aria-label="已抽中">✓</span>' : '') +
        '</article>';
    }).join('');

    const progressPct = total ? Math.round((draws / total) * 100) : 0;
    const progressText = allDone
      ? '<span>' + total + ' 件秘宝已全部抽完</span>'
      : '<span>下一抽 <strong>' + U.formatCoins(cost) + ' 金币</strong></span>';

    let resultHtml;
    if (lastPrize) {
      resultHtml = '<div class="lottery-result' + (lastPrize.grand ? ' is-grand' : '') + '">' +
        '<span class="lottery-result-kicker">' + (lastPrize.grand ? '大奖降临' : '上一抽') + '</span>' +
        '<strong>' + esc(lastPrize.name) + '</strong>' +
        '<p>' + esc(lastPrize.desc) + '</p>' +
        '</div>';
    } else {
      resultHtml = '<div class="lottery-result is-empty">' +
        '<span class="lottery-result-kicker">星海秘藏</span>' +
        '<strong>' + total + ' 件秘宝，等你来抽</strong>' +
        '<p>第 1 抽只需要 ' + U.formatCoins(CFG.LOTTERY.START_COST) + ' 金币，之后每次翻倍。</p>' +
        '</div>';
    }

    let drawButton;
    if (allDone) {
      drawButton = '<button class="btn btn-primary lottery-draw-btn" type="button" disabled>本轮已抽完</button>';
    } else {
      const affordable = state.coins >= cost;
      const gap = Math.max(0, cost - state.coins);
      drawButton = '<button class="btn btn-primary lottery-draw-btn' + (affordable ? '' : ' is-short') + '" type="button" data-lottery-draw data-focus-key="lottery-draw" title="' +
        (affordable ? '花费 ' + U.formatCoins(cost) + ' 金币抽一次' : '金币不足，还差 ' + U.formatCoins(gap) + ' 金币') +
        '" aria-label="' + (affordable ? '抽一次，花费 ' + U.formatCoins(cost) + ' 金币' : '金币不足，还差 ' + U.formatCoins(gap) + ' 金币，抽一次需要 ' + U.formatCoins(cost) + ' 金币') + '">' +
        '<span>抽一次</span>' +
        '<span class="price"><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(cost) + '</span>' +
        '</button>';
    }

    els.lotteryBody.innerHTML =
      '<div class="lottery-top">' +
      '<div class="shop-purse"><span>我的金币</span><strong><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(state.coins) + '</strong></div>' +
      '<div class="lottery-progress">' +
      '<div class="lottery-progress-head"><span>已抽 <strong>' + draws + ' / ' + total + '</strong></span>' + progressText + '</div>' +
      '<div class="lottery-progress-track"><i style="width:' + progressPct + '%"></i></div>' +
      '</div>' +
      '</div>' +
      '<section class="lottery-section">' +
      '<div class="lottery-section-head"><h3>大奖</h3><span>高级皮肤 · 抽奖限定</span></div>' +
      '<div class="lottery-grand-grid">' + grandCards + '</div>' +
      '</section>' +
      '<section class="lottery-section">' +
      '<div class="lottery-section-head"><h3>其他奖励</h3><span>共 ' + otherPrizes.length + ' 件</span></div>' +
      '<div class="lottery-small-grid">' + smallCards + '</div>' +
      '</section>' +
      resultHtml +
      '<div class="lottery-actions">' + drawButton + '</div>' +
      '<p class="shop-note">共 ' + total + ' 件奖品，不放回抽取；第 1 抽 ' + U.formatCoins(CFG.LOTTERY.START_COST) + ' 金币，之后每次翻倍；抽完 ' + total + ' 件后本轮结束。大奖的命中权重远低于其他奖励；抽中高级皮肤会自动换上，也可以在「皮肤」中自由切换。</p>';
  }

  /* ---------- 成就 ---------- */

  function achievementCardHTML(achievement) {
    const done = state.achievementsUnlocked.indexOf(achievement.id) !== -1;
    const percent = done ? 100 : achievementProgressPercent(achievement);
    const rarityClass = achievement.rarity ? ' rarity-' + achievement.rarity : '';
    return '<article class="achievement-card' + (done ? ' is-done' : '') + rarityClass + '" data-achievement="' + esc(achievement.id) + '">' +
      '<span class="achievement-icon" aria-hidden="true"><svg class="icon"><use href="#icon-' + esc(achievement.icon) + '"></use></svg></span>' +
      '<div class="achievement-copy">' +
      '<div class="achievement-title-row"><h4>' + esc(achievement.title) + '</h4><span class="achievement-status">' + (done ? '已达成' : '进行中') + '</span></div>' +
      '<p>' + esc(achievement.desc) + '</p>' +
      '<div class="achievement-progress"><span>' + esc(achievementProgressLabel(achievement)) + '</span><b>' + percent + '%</b></div>' +
      '<div class="achievement-bar"><i style="width:' + percent + '%"></i></div>' +
      '</div>' +
      '</article>';
  }

  function renderAchievements() {
    const completed = state.achievementsUnlocked.length;
    const total = ACHIEVEMENTS.length;
    const summaryPercent = total ? Math.round((completed / total) * 100) : 0;
    const categoryIcons = {
      growth: 'rod',
      rarity: 'almanac',
      challenge: 'trophy'
    };
    const sections = ACHIEVEMENT_CATEGORIES.map(function (category) {
      const list = ACHIEVEMENTS.filter(function (achievement) {
        return achievement.category === category.id;
      });
      const doneCount = list.filter(function (achievement) {
        return state.achievementsUnlocked.indexOf(achievement.id) !== -1;
      }).length;
      const cards = list.map(achievementCardHTML).join('');
      return '<section class="achievement-section" data-achievement-category="' + esc(category.id) + '">' +
        '<div class="achievement-section-head">' +
        '<div class="achievement-section-title">' +
        '<span class="achievement-section-icon" aria-hidden="true"><svg class="icon"><use href="#icon-' + esc(categoryIcons[category.id] || 'trophy') + '"></use></svg></span>' +
        '<div><h3>' + esc(category.title) + '</h3><span>' + esc(category.hint) + '</span></div>' +
        '</div>' +
        '<strong class="achievement-section-count">' + doneCount + ' / ' + list.length + '</strong>' +
        '</div>' +
        '<div class="achievement-grid">' + cards + '</div>' +
        '</section>';
    }).join('');

    els.achievementsBody.innerHTML =
      '<div class="achievement-summary">' +
      '<span class="achievement-summary-icon" aria-hidden="true"><svg class="icon"><use href="#icon-trophy"></use></svg></span>' +
      '<div class="achievement-summary-copy">' +
      '<span>已达成成就</span>' +
      '<strong>' + completed + ' / ' + total + '</strong>' +
      '<div class="achievement-summary-track"><i style="width:' + summaryPercent + '%"></i></div>' +
      '</div>' +
      '<span class="achievement-summary-note">达成后自动记录<br>永久保留</span>' +
      '</div>' +
      sections +
      '<p class="shop-note achievement-note">成就会根据当前存档自动结算并永久保留；已经达成后不会再因为花费金币或更换装备而失效。</p>';

    markAchievementsSeen();
  }

  /* ---------- 剧情模式 ---------- */

  function limitedRodSVG() {
    return '<svg class="story-rod-svg" viewBox="0 0 150 54" aria-hidden="true">' +
      '<ellipse cx="76" cy="46" rx="67" ry="5" fill="rgba(7,30,40,.28)"/>' +
      '<path d="M20 42C56 34 103 20 138 8" fill="none" stroke="rgba(5,24,34,.4)" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M20 42C56 34 103 20 138 8" fill="none" stroke="' + LIMITED_ROD.color + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M20 42C56 34 103 20 138 8" fill="none" stroke="' + LIMITED_ROD.accent + '" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>' +
      '<circle cx="36" cy="37" r="8" fill="' + LIMITED_ROD.reel + '" stroke="#092431" stroke-width="2"/>' +
      '<circle cx="36" cy="37" r="3.4" fill="' + LIMITED_ROD.accent + '"/>' +
      '<path d="M19 39c-6-2-9-6-8-11 3 2 5 5 6 8" fill="none" stroke="' + LIMITED_ROD.accent + '" stroke-width="2" stroke-linecap="round"/>' +
      '<g fill="' + LIMITED_ROD.glow + '"><path d="M108 8l1.6 4.3 4.3 1.6-4.3 1.6-1.6 4.3-1.6-4.3-4.3-1.6 4.3-1.6Z"/><path d="M129 25l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2Z"/></g>' +
      '</svg>';
  }

  function renderStory() {
    const total = STORY_CHAPTERS.length;
    const current = state.storyProgress;
    const allDone = current >= total;
    if (storySelectedChapter < 0 || storySelectedChapter >= total || storySelectedChapter > current) {
      storySelectedChapter = Math.min(current, total - 1);
    }
    const selected = storySelectedChapter;
    const chapter = STORY_CHAPTERS[selected];
    const selectedDone = selected < current;
    const selectedCurrent = selected === current && !allDone;
    const selectedIsRodChapter = selected === STORY_ROD_UNLOCK_INDEX;
    const rewardOwned = state.limitedRodUnlocked === true;

    const chapterButtons = STORY_CHAPTERS.map(function (item, index) {
      const done = index < current;
      const active = index === current;
      const locked = index > current;
      const selectedNow = index === selected;
      const mark = done
        ? '<svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg>'
        : locked
          ? '<svg class="icon" aria-hidden="true"><use href="#icon-lock"></use></svg>'
          : String(index + 1);
      return '<button class="story-chapter-btn' + (done ? ' is-done' : '') + (active ? ' is-current' : '') + (locked ? ' is-locked' : '') + (selectedNow ? ' is-selected' : '') + '" type="button" data-story-chapter="' + index + '"' + (locked ? ' disabled' : '') + '>' +
        '<span class="story-chapter-mark">' + mark + '</span>' +
        '<span class="story-chapter-copy"><small>' + esc(item.label) + '</small><strong>' + esc(item.title) + '</strong></span>' +
        '</button>';
    }).join('');

    const dialogue = chapter.dialogue.map(function (line) {
      return '<div class="story-line' + (line.speaker === '你' ? ' is-player' : '') + '">' +
        '<span class="story-speaker">' + esc(line.speaker) + '</span>' +
        '<p>' + esc(line.text) + '</p>' +
        '</div>';
    }).join('');

    let objectiveHtml = '';
    if (chapter.objective) {
      const value = storyObjectiveCount(chapter.objective);
      const done = value >= chapter.objective.target;
      const percent = Math.min(100, Math.round((value / chapter.objective.target) * 100));
      objectiveHtml = '<div class="story-objective' + (done ? ' is-done' : '') + '">' +
        '<div class="story-objective-head"><span>章节任务</span><b>' + (done ? '已完成' : '进行中') + '</b></div>' +
        '<strong>' + esc(chapter.objective.label) + ' <em>' + Math.min(value, chapter.objective.target) + ' / ' + chapter.objective.target + '</em> ' + esc(chapter.objective.unit || '条') + '</strong>' +
        '<div class="story-bar"><i style="width:' + percent + '%"></i></div>' +
        '</div>';
    } else {
      const isRodChapter = chapter.reward === 'limitedRod';
      const isFinalChapter = selected === total - 1;
      objectiveHtml = '<div class="story-objective is-done">' +
        '<div class="story-objective-head"><span>' + (isRodChapter ? '主线节点' : (isFinalChapter ? '终章' : '剧情')) + '</span><b>阅读完成</b></div>' +
        '<strong>' + (isRodChapter ? '收下老渔夫留下的限定鱼竿' : '拆开湖心寄来的下一封信') + '</strong>' +
        '</div>';
    }

    const rewardHtml = selectedIsRodChapter
      ? '<div class="story-reward' + (rewardOwned ? ' is-owned' : '') + '">' +
        '<div class="story-reward-art">' + limitedRodSVG() + '</div>' +
        '<div class="story-reward-copy">' +
        '<span>剧情限定鱼竿</span><h4>' + esc(LIMITED_ROD.name) + '</h4>' +
        '<p>' + esc(LIMITED_ROD.desc) + '</p>' +
        '<b class="story-reward-status">' + (rewardOwned ? '已获得 · 已自动装备' : '剧情奖励 · 完成本段剧情后获得') + '</b>' +
        '</div></div>'
      : '';

    let actionHtml = '';
    if (allDone) {
      actionHtml = '<div class="story-complete"><svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg><span>全部章节已完成</span></div>';
    } else if (selected === current) {
      if (storyObjectiveMet(chapter)) {
        const nextLabel = selectedIsRodChapter && !rewardOwned
          ? '收下「' + esc(LIMITED_ROD.name) + '」'
          : (selected === total - 1 ? '读完终章' : '继续剧情');
        actionHtml = '<button class="btn btn-primary btn-block story-next-btn" type="button" data-story-next>' +
          nextLabel +
          '</button>';
      } else {
        actionHtml = '<button class="btn btn-primary btn-block story-next-btn" type="button" disabled>尚未满足条件</button>';
      }
    } else if (selected < current) {
      actionHtml = '<button class="link-btn story-back-btn" type="button" data-story-chapter="' + current + '">回到当前章节</button>';
    }

    const statusLabel = selectedDone ? '已读' : selectedCurrent ? '当前章节' : '未解锁';
    els.storyBody.innerHTML =
      '<div class="story-layout">' +
      '<aside class="story-rail">' +
      '<div class="story-rail-head"><span>湖心旧事</span><strong>' + Math.min(current, total) + ' / ' + total + '</strong></div>' +
      '<div class="story-chapter-list">' + chapterButtons + '</div>' +
      '</aside>' +
      '<section class="story-main">' +
      '<div class="story-hero">' +
      '<div class="story-hero-copy"><span class="story-kicker">' + esc(chapter.label) + ' · ' + statusLabel + '</span><h3>' + esc(chapter.title) + '</h3><p>' + esc(chapter.summary) + '</p></div>' +
      '<div class="story-portrait">' + characterPixelPreviewSVG(STORY_NPC) + '</div>' +
      '</div>' +
      '<div class="story-dialogue">' + dialogue + '</div>' +
      objectiveHtml +
      rewardHtml +
      '<div class="story-actions">' + actionHtml + '</div>' +
      '</section>' +
      '</div>';
  }

  function advanceStory() {
    if (state.storyProgress >= STORY_CHAPTERS.length) return;
    const chapter = STORY_CHAPTERS[state.storyProgress];
    if (!storyObjectiveMet(chapter)) {
      showToast('剧情任务还没有完成，再钓一会儿吧。', 'info');
      return;
    }
    const finishingAll = state.storyProgress === STORY_CHAPTERS.length - 1;
    const finishingRod = chapter.reward === 'limitedRod';
    state.storyProgress += 1;
    const unlockedRodNow = finishingRod && !state.limitedRodUnlocked;
    if (unlockedRodNow) {
      state.limitedRodUnlocked = true;
      if (scene) scene.setLimitedRod(true);
      logEvent('完成剧情「湖心旧事」第五章「归潮」，获得限定鱼竿「' + LIMITED_ROD.name + '」', 'reward');
      playUpgrade();
      showToast('获得限定鱼竿「' + LIMITED_ROD.name + '」！绿区额外 +' + LIMITED_ROD.greenBonus + '%', 'reward');
    } else if (finishingAll) {
      logEvent('读完剧情「湖心旧事」的全部章节', 'reward');
      showToast('「湖心旧事」全部章节已完成。', 'reward');
    } else {
      showToast('剧情推进：' + STORY_CHAPTERS[state.storyProgress].title, 'info');
    }
    storySelectedChapter = Math.min(state.storyProgress, STORY_CHAPTERS.length - 1);
    saveState();
    refreshUI();
    renderStory();
  }

  /* ---------- 鱼类图鉴 ---------- */

  function renderAlmanac() {
    const rarityRank = { common: 0, uncommon: 1, rare: 2, legendary: 3, mystery: 4 };
    const fishList = SPECIES.map(function (species, index) {
      return { species: species, index: index };
    }).sort(function (a, b) {
      const rankA = rarityRank[a.species.rarity] === undefined ? 9 : rarityRank[a.species.rarity];
      const rankB = rarityRank[b.species.rarity] === undefined ? 9 : rarityRank[b.species.rarity];
      return rankA - rankB || a.index - b.index;
    }).map(function (item) {
      return item.species;
    });
    const total = SPECIES.length;
    const discovered = SPECIES.filter(function (species) {
      return (state.caughtCounts[species.id] || 0) > 0;
    }).length;

    const cards = fishList.map(function (species) {
      const rarity = RARITY[species.rarity] || RARITY.common;
      const caught = state.caughtCounts[species.id] || 0;
      const chances = SCENES.map(function (sceneCfg) {
        return { name: sceneCfg.name, chance: U.sceneSpeciesChance(species, sceneCfg.id) };
      });
      const locations = chances.filter(function (entry) {
        return entry.chance > 0;
      }).map(function (entry) {
        return entry.name;
      });
      const locationText = locations.length ? esc(locations.join('、')) : '尚未开放';
      const probabilityText = chances.map(function (entry) {
        return esc(entry.name) + ' ' + percentPoints(entry.chance * 100);
      }).join(' · ');
      const unreleased = species.spawn <= 0;
      return '<article class="almanac-card rarity-' + esc(species.rarity) + (unreleased ? ' is-unreleased' : '') + '" data-species-id="' + esc(species.id) + '">' +
        '<div class="almanac-head">' +
        '<div class="fish-thumb">' + fishIconSVG({ species: species }) + '</div>' +
        '<div class="almanac-title">' +
        '<div class="fish-title-row"><h3>' + esc(species.name) + '</h3><span class="rarity-tag">' + esc(rarity.label) + '</span></div>' +
        '<p class="almanac-sub">' + esc(U.formatWeight(species.min)) + '–' + esc(U.formatWeight(species.max)) +
        ' · 参考售价 ' + U.formatCoins(U.fishValue(species, species.min)) + '–' + U.formatCoins(U.fishValue(species, species.max)) + ' 金币</p>' +
        '</div>' +
        '</div>' +
        '<dl class="almanac-facts">' +
        '<div class="almanac-fact"><dt>已钓到</dt><dd>' + U.formatCoins(caught) + ' 条</dd></div>' +
        '<div class="almanac-fact"><dt>在哪里生成</dt><dd>' + locationText + '</dd></div>' +
        '<div class="almanac-fact"><dt>出现概率</dt><dd>' + probabilityText + '</dd></div>' +
        '</dl>' +
        '</article>';
    }).join('');

    els.almanacBody.innerHTML =
      '<div class="almanac-summary">' +
      '<div class="summary-stat"><span>图鉴鱼种</span><strong>' + total + ' 种</strong></div>' +
      '<div class="summary-stat"><span>已发现</span><strong>' + discovered + ' / ' + total + ' 种</strong></div>' +
      '<div class="summary-stat"><span>累计上鱼</span><strong>' + U.formatCoins(state.totalCaught) + ' 尾</strong></div>' +
      '</div>' +
      '<p class="almanac-note">全部鱼种均已列出；每条鱼的生成场景和出现概率按当前场景的鱼群规则实时计算。</p>' +
      '<div class="almanac-grid">' + cards + '</div>' +
      '<p class="shop-note">出现概率按当前场景的鱼群生成规则计算；' + SCENES.map(function (sceneCfg) { return esc(sceneCfg.name); }).join('、') + '分别显示各自概率。</p>';
  }

  /* ---------- 场景 ---------- */

  function formatShare(value) {
    return (Number(value) * 100).toFixed(1) + '%';
  }

  function scenePreviewSVG(sceneId) {
    if (sceneId === 'abyss') {
      return `
        <svg class="scene-preview-svg" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sceneAbyssSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#050817"/>
              <stop offset=".58" stop-color="#111d48"/>
              <stop offset="1" stop-color="#5d3479"/>
            </linearGradient>
            <linearGradient id="sceneAbyssWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#173c72"/>
              <stop offset="1" stop-color="#040a22"/>
            </linearGradient>
            <radialGradient id="sceneAbyssHalo" cx=".5" cy=".5" r=".5">
              <stop offset="0" stop-color="#e7d9ff" stop-opacity=".72"/>
              <stop offset="1" stop-color="#8d6cff" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="320" height="94" fill="url(#sceneAbyssSky)"/>
          <circle cx="248" cy="38" r="52" fill="url(#sceneAbyssHalo)"/>
          <g fill="#e0d9ff">
            <circle cx="30" cy="23" r="1.5"/><circle cx="66" cy="48" r="1"/>
            <circle cx="96" cy="17" r="1.3"/><circle cx="128" cy="54" r="1"/>
            <circle cx="160" cy="26" r="1.4"/><circle cx="194" cy="14" r="1.1"/>
            <circle cx="212" cy="60" r="1"/><circle cx="292" cy="64" r="1.2"/>
            <circle cx="304" cy="20" r="1.1"/><circle cx="264" cy="72" r="1"/>
            <circle cx="46" cy="66" r=".9"/><circle cx="176" cy="64" r=".9"/>
          </g>
          <ellipse cx="248" cy="38" rx="70" ry="20" fill="none" stroke="rgba(178, 148, 255, .28)" stroke-width="2" transform="rotate(-18 248 38)"/>
          <circle cx="248" cy="38" r="20" fill="#f4eaff"/>
          <circle cx="240" cy="34" r="4.5" fill="#c9b6ef" opacity=".45"/>
          <circle cx="255" cy="44" r="5.5" fill="#c9b6ef" opacity=".38"/>
          <path d="M0 96 48 61 86 86 137 52 180 84 226 64 278 90 320 70V106H0Z" fill="#161d49"/>
          <path d="M0 102 62 82 112 98 168 76 224 98 278 82 320 96V110H0Z" fill="#0b1130"/>
          <rect y="94" width="320" height="56" fill="url(#sceneAbyssWater)"/>
          <g fill="#b8d8ff">
            <ellipse cx="248" cy="101" rx="27" ry="2.4" opacity=".35"/>
            <ellipse cx="246" cy="109" rx="18" ry="2" opacity=".25"/>
            <ellipse cx="250" cy="117" rx="25" ry="2.2" opacity=".16"/>
            <ellipse cx="246" cy="127" rx="13" ry="1.7" opacity=".12"/>
          </g>
          <g transform="translate(50 84)">
            <ellipse cx="43" cy="25" rx="55" ry="7" fill="#020817" opacity=".38"/>
            <path d="M0 10Q7 21 23 21H58Q72 21 80 9Z" fill="#26305f" stroke="#0c1230" stroke-width="2"/>
            <path d="M-2 6H82V11H-2Z" fill="#c7c6ff" opacity=".9"/>
            <rect x="55" y="-2" width="10" height="9" rx="2" fill="#7f8ec5"/>
            <path d="M78 -2V-17" stroke="#3f4f96" stroke-width="2"/>
            <circle cx="78" cy="-20" r="5" fill="#fff1b8"/>
            <circle cx="78" cy="-20" r="10" fill="#ffe59a" opacity=".2"/>
            <circle cx="27" cy="-6" r="5" fill="#f2c49b"/>
            <path d="M21 -1Q27 -6 33 -1L35 10H19Z" fill="#c16bd6"/>
            <path d="M24 -8Q27 -15 34 -13" stroke="#b9a3ff" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M34 -19 55 -31" stroke="#a79aee" stroke-width="2"/>
            <circle cx="102" cy="-4" r="2.6" fill="#f7f3a8" opacity=".8"/>
            <circle cx="119" cy="22" r="2.2" fill="#b8f4ff" opacity=".7"/>
            <circle cx="34" cy="41" r="2" fill="#b8f4ff" opacity=".65"/>
            <circle cx="12" cy="27" r="2.4" fill="#f7f3a8" opacity=".7"/>
          </g>
          <path d="M0 96Q44 100 88 96T176 96T264 96T320 96" fill="none" stroke="#bcd9ff" stroke-width="1.5" opacity=".28"/>
        </svg>`;
    }
    if (sceneId === 'starlit') {
      return `
        <svg class="scene-preview-svg" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sceneNightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#061326"/>
              <stop offset=".58" stop-color="#18305d"/>
              <stop offset="1" stop-color="#6d4c77"/>
            </linearGradient>
            <linearGradient id="sceneNightWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#1a4a73"/>
              <stop offset="1" stop-color="#07142e"/>
            </linearGradient>
            <radialGradient id="sceneMoonHalo" cx=".5" cy=".5" r=".5">
              <stop offset="0" stop-color="#eaf1ff" stop-opacity=".7"/>
              <stop offset="1" stop-color="#8fb4ff" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="320" height="94" fill="url(#sceneNightSky)"/>
          <circle cx="254" cy="37" r="48" fill="url(#sceneMoonHalo)"/>
          <g fill="#dbe7ff">
            <circle cx="32" cy="22" r="1.5"/><circle cx="65" cy="43" r="1"/>
            <circle cx="94" cy="18" r="1.3"/><circle cx="123" cy="51" r="1"/>
            <circle cx="151" cy="27" r="1.4"/><circle cx="190" cy="16" r="1.1"/>
            <circle cx="210" cy="58" r="1"/><circle cx="288" cy="61" r="1.2"/>
            <circle cx="303" cy="21" r="1.1"/><circle cx="262" cy="70" r="1"/>
            <circle cx="48" cy="64" r=".9"/><circle cx="173" cy="63" r=".9"/>
          </g>
          <circle cx="254" cy="37" r="20" fill="#f8f1d8"/>
          <circle cx="246" cy="33" r="4.5" fill="#cfc5aa" opacity=".45"/>
          <circle cx="261" cy="43" r="5.5" fill="#cfc5aa" opacity=".38"/>
          <path d="M0 96 48 61 86 86 137 52 180 84 226 64 278 90 320 70V106H0Z" fill="#1c2d54"/>
          <path d="M0 102 62 82 112 98 168 76 224 98 278 82 320 96V110H0Z" fill="#101c34"/>
          <rect y="94" width="320" height="56" fill="url(#sceneNightWater)"/>
          <g fill="#b8d8ff">
            <ellipse cx="252" cy="100" rx="27" ry="2.4" opacity=".4"/>
            <ellipse cx="250" cy="108" rx="18" ry="2" opacity=".28"/>
            <ellipse cx="254" cy="116" rx="25" ry="2.2" opacity=".18"/>
            <ellipse cx="250" cy="126" rx="13" ry="1.7" opacity=".14"/>
          </g>
          <g transform="translate(50 84)">
            <ellipse cx="43" cy="25" rx="55" ry="7" fill="#020e1c" opacity=".35"/>
            <path d="M0 10Q7 21 23 21H58Q72 21 80 9Z" fill="#263c63" stroke="#0c1830" stroke-width="2"/>
            <path d="M-2 6H82V11H-2Z" fill="#bfe8ff" opacity=".9"/>
            <rect x="55" y="-2" width="10" height="9" rx="2" fill="#7f9ec5"/>
            <path d="M78 -2V-17" stroke="#3f6696" stroke-width="2"/>
            <circle cx="78" cy="-20" r="5" fill="#fff1b8"/>
            <circle cx="78" cy="-20" r="10" fill="#ffe59a" opacity=".2"/>
            <circle cx="27" cy="-6" r="5" fill="#f2c49b"/>
            <path d="M21 -1Q27 -6 33 -1L35 10H19Z" fill="#e27b3f"/>
            <path d="M24 -8Q27 -15 34 -13" stroke="#edc46c" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M34 -19 55 -31" stroke="#bfa36e" stroke-width="2"/>
            <circle cx="102" cy="-4" r="2.6" fill="#f7f3a8" opacity=".8"/>
            <circle cx="119" cy="22" r="2.2" fill="#b8f4ff" opacity=".7"/>
            <circle cx="34" cy="41" r="2" fill="#b8f4ff" opacity=".65"/>
            <circle cx="12" cy="27" r="2.4" fill="#f7f3a8" opacity=".7"/>
          </g>
          <path d="M0 96Q44 100 88 96T176 96T264 96T320 96" fill="none" stroke="#bcd9ff" stroke-width="1.5" opacity=".28"/>
        </svg>`;
    }
    return `
      <svg class="scene-preview-svg" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sceneDaySky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#4d9fcb"/>
            <stop offset=".62" stop-color="#a8dbe6"/>
            <stop offset="1" stop-color="#ffdca2"/>
          </linearGradient>
          <linearGradient id="sceneDayWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#329fb2"/>
            <stop offset="1" stop-color="#0b4b64"/>
          </linearGradient>
        </defs>
        <rect width="320" height="94" fill="url(#sceneDaySky)"/>
        <circle cx="252" cy="38" r="44" fill="#ffe6a6" opacity=".28"/>
        <circle cx="252" cy="38" r="20" fill="#fff3c7"/>
        <path d="M18 31q10-10 21-2 9-11 22-3 12-2 15 8-28 4-58-3Z" fill="#ffffff" opacity=".72"/>
        <path d="M0 96 48 61 86 86 137 52 180 84 226 64 278 90 320 70V106H0Z" fill="#6f9fa8"/>
        <path d="M0 102 62 82 112 98 168 76 224 98 278 82 320 96V110H0Z" fill="#4f8384"/>
        <path d="M137 52 131 63 137 60 142 63Z" fill="#fff8e0"/>
        <path d="M278 90 273 98 278 96 282 98Z" fill="#fff8e0" opacity=".7"/>
        <rect y="94" width="320" height="56" fill="url(#sceneDayWater)"/>
        <g fill="#ffe5a8">
          <ellipse cx="252" cy="100" rx="27" ry="2.4" opacity=".34"/>
          <ellipse cx="250" cy="108" rx="18" ry="2" opacity=".24"/>
          <ellipse cx="254" cy="116" rx="25" ry="2.2" opacity=".16"/>
        </g>
        <g transform="translate(50 84)">
          <ellipse cx="43" cy="25" rx="55" ry="7" fill="#062332" opacity=".28"/>
          <path d="M0 10Q7 21 23 21H58Q72 21 80 9Z" fill="#8a5832" stroke="#4e2f1c" stroke-width="2"/>
          <path d="M-2 6H82V11H-2Z" fill="#d4a066"/>
          <rect x="55" y="-2" width="10" height="9" rx="2" fill="#d7b37e"/>
          <path d="M78 -2V-17" stroke="#4f3422" stroke-width="2"/>
          <circle cx="78" cy="-20" r="5" fill="#ffd77e"/>
          <circle cx="27" cy="-6" r="5" fill="#f2c49b"/>
          <path d="M21 -1Q27 -6 33 -1L35 10H19Z" fill="#e27b3f"/>
          <path d="M24 -8Q27 -15 34 -13" stroke="#edc46c" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M34 -19 55 -31" stroke="#7a5a33" stroke-width="2"/>
        </g>
        <path d="M0 96Q44 100 88 96T176 96T264 96T320 96" fill="none" stroke="#e2faf4" stroke-width="1.5" opacity=".35"/>
      </svg>`;
  }

  function renderScene() {
    const cards = SCENES.map(function (sceneCfg) {
      const stats = U.sceneRarityStats(sceneCfg.id);
      const isCurrent = state.sceneId === sceneCfg.id;
      const unlocked = state.unlockedScenes.indexOf(sceneCfg.id) !== -1;
      const affordable = state.coins >= sceneCfg.fee;
      let status;
      if (isCurrent) status = '<span class="scene-status is-current">当前场景</span>';
      else if (unlocked) status = '<span class="scene-status is-unlocked">已解锁</span>';
      else status = '<span class="scene-status is-locked">未解锁</span>';
      let button;
      if (isCurrent) {
        button = '<button class="btn btn-ghost scene-enter" type="button" disabled>当前场景</button>';
      } else if (unlocked) {
        button = '<button class="btn btn-primary scene-enter" type="button" data-scene-id="' + sceneCfg.id + '">前往</button>';
      } else if (affordable) {
        button = '<button class="btn btn-primary scene-enter" type="button" data-scene-id="' + sceneCfg.id + '">解锁并进入 · ' + U.formatCoins(sceneCfg.fee) + ' 金币</button>';
      } else {
        button = '<button class="btn scene-enter is-short" type="button" data-scene-id="' + sceneCfg.id + '">金币不足 · 需要 ' + U.formatCoins(sceneCfg.fee) + '</button>';
      }
      const feeText = sceneCfg.fee > 0
        ? (unlocked ? '已永久解锁' : '入场费 ' + U.formatCoins(sceneCfg.fee) + ' 金币（一次）')
        : '免费';
      const boostText = (Number(sceneCfg.weightBoost) || 1) > 1
        ? '鱼群体重 ×' + sceneCfg.weightBoost
        : '基准鱼群体重';
      return '<article class="scene-card' + (isCurrent ? ' is-current' : '') + (unlocked ? '' : ' is-locked') + '">' +
        '<div class="scene-preview">' + scenePreviewSVG(sceneCfg.id) +
        '<span class="scene-preview-tag">' + esc(sceneCfg.weather) + '</span></div>' +
        '<div class="scene-copy">' +
        '<div class="scene-title-row"><h3>' + esc(sceneCfg.name) + '</h3>' + status + '</div>' +
        '<p class="scene-subtitle">' + esc(sceneCfg.subtitle) + '</p>' +
        '<p class="scene-desc">' + esc(sceneCfg.desc) + '</p>' +
        '<div class="scene-stats">' +
        '<span>稀有 <strong>' + formatShare(stats.rareShare) + '</strong></span>' +
        '<span>传说 <strong>' + formatShare(stats.legendaryShare) + '</strong></span>' +
        '<span>神秘 <strong>' + formatShare(stats.mysteryShare) + '</strong></span>' +
        '<span>其他 <strong>' + formatShare(stats.otherShare) + '</strong></span>' +
        '</div>' +
        '<p class="scene-boost">' + boostText + '</p>' +
        '<div class="scene-foot"><span class="scene-fee">' + feeText + '</span>' + button + '</div>' +
        '</div>' +
        '</article>';
    }).join('');
    els.sceneBody.innerHTML =
      '<div class="shop-purse"><span>我的金币</span><strong><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(state.coins) + '</strong></div>' +
      '<div class="scene-grid">' + cards + '</div>' +
      '<p class="shop-note">入场费只在解锁时扣除一次；解锁后可以在已解锁场景之间免费往返。各场景按自己的稀有度占比生成鱼群；星月秘境的鱼体重额外提高到 ×' + (SCENE_BY_ID.starlit.weightBoost || 1) + '。</p>';
  }

  function chooseScene(sceneId) {
    const sceneCfg = SCENE_BY_ID[sceneId];
    if (!sceneCfg || mode !== 'idle' || sceneId === state.sceneId) return;
    const wasUnlocked = state.unlockedScenes.indexOf(sceneId) !== -1;
    if (!wasUnlocked) {
      if (state.coins < sceneCfg.fee) {
        showToast('金币不足，解锁「' + sceneCfg.name + '」需要 ' + U.formatCoins(sceneCfg.fee) + ' 金币。', 'warn');
        return;
      }
      state.coins -= sceneCfg.fee;
      state.unlockedScenes.push(sceneCfg.id);
    }
    state.sceneId = sceneCfg.id;
    scene.setScene(sceneCfg.id, true);
    logEvent(
      (wasUnlocked ? '进入场景「' : '解锁并进入场景「') + sceneCfg.name + '」' +
        (wasUnlocked ? '' : '，花费 ' + U.formatCoins(sceneCfg.fee) + ' 金币'),
      wasUnlocked ? 'info' : 'upgrade'
    );
    saveState();
    refreshUI();
    if (activeModal && activeModal.name === 'scene') closeActiveModal();
    if (wasUnlocked) {
      playCoin();
      showToast('已进入「' + sceneCfg.name + '」', 'info');
    } else {
      playUpgrade();
      showToast('已永久解锁并进入「' + sceneCfg.name + '」', 'reward');
    }
  }

  /* ---------- 皮肤 ---------- */

  function characterSkinPreviewSVG(skin) {
    const C = skin.colors;
    const style = skin.style;
    let back = '';
    let front = '';
    let backExtra = '';
    let bodyDetail = '';
    let frontExtra = '';
    if (style === 'dragon') {
      backExtra = '<circle cx="50" cy="38" r="29" fill="none" stroke="' + C.gem + '" stroke-width="1" opacity=".32"/>' +
        '<path d="M31 70C18 76 9 87 7 99h20l4-16 7-9Z" fill="' + C.ribbon + '" opacity=".5"/>' +
        '<path d="M69 70c13 6 22 17 24 29H73l-4-16-7-9Z" fill="' + C.ribbon + '" opacity=".5"/>' +
        '<path d="M31 76C22 82 16 90 14 99" fill="none" stroke="' + C.crown + '" stroke-width="1" opacity=".8"/>' +
        '<path d="M69 76c9 6 15 14 17 23" fill="none" stroke="' + C.crown + '" stroke-width="1" opacity=".8"/>';
      back = '<path d="M35 34C25 47 20 61 22 76c5-9 11-14 18-17Z" fill="' + C.hair + '"/>' +
        '<path d="M65 34c10 13 15 27 13 42-5-9-11-14-18-17Z" fill="' + C.hair + '"/>' +
        '<path d="M38 38C30 49 26 61 27 73" fill="none" stroke="' + C.gem + '" stroke-width="1" opacity=".55"/>' +
        '<path d="M62 38c8 11 12 23 11 35" fill="none" stroke="' + C.gem + '" stroke-width="1" opacity=".55"/>' +
        '<ellipse cx="46" cy="39" rx="15" ry="11" fill="' + C.hair + '"/>';
      front = '<path d="M39 31C33 20 35 10 47 4c-2 7-1 15 4 23Z" fill="' + C.crown + '" stroke="' + C.crownStroke + '" stroke-width="1.2"/>' +
        '<path d="M61 31c6-11 4-21-8-27 2 7 1 15-4 23Z" fill="' + C.crown + '" stroke="' + C.crownStroke + '" stroke-width="1.2"/>' +
        '<path d="M33 35 31 25l8 5 11-9 11 9 8-5-2 10Q50 29 33 35Z" fill="' + C.crown + '" stroke="' + C.crownStroke + '" stroke-width="1.2"/>' +
        '<circle cx="50" cy="31" r="2.6" fill="' + C.gem + '"/>' +
        '<circle cx="34" cy="47" r="1.5" fill="' + C.gem + '"/><circle cx="66" cy="47" r="1.5" fill="' + C.gem + '"/>';
      bodyDetail = '<path d="M28 84Q50 93 72 84" fill="none" stroke="' + C.crown + '" stroke-width="1.2" opacity=".9"/>' +
        '<path d="M30 80Q50 88 70 80" fill="none" stroke="' + C.crown + '" stroke-width=".7" opacity=".7"/>' +
        '<g stroke="' + C.crownStroke + '" stroke-width=".8">' +
        '<path d="M29 78c4-5 10-6 15-2l-2 6c-4-2-8-2-11 0Z" fill="' + C.scale + '"/>' +
        '<path d="M71 78c-4-5-10-6-15-2l2 6c4-2 8-2 11 0Z" fill="' + C.scale + '"/>' +
        '</g>' +
        '<path d="M50 78l3.5 4-3.5 4-3.5-4Z" fill="' + C.gem + '" stroke="' + C.crownStroke + '" stroke-width=".8"/>' +
        '<circle cx="40" cy="88" r="1" fill="' + C.gem + '"/><circle cx="50" cy="90" r="1.2" fill="' + C.crown + '"/><circle cx="60" cy="88" r="1" fill="' + C.gem + '"/>' +
        '<g fill="none" stroke="' + C.gem + '" stroke-width=".75" opacity=".85">' +
        '<path d="M39 87q3 3 6 0M44 90q3 3 6 0M49 87q3 3 6 0M54 90q3 3 6 0"/>' +
        '</g>';
      frontExtra = '<path d="M22 36l1.6 4.2 4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6 4.2-1.6Z" fill="' + C.gem + '"/>' +
        '<path d="M79 27l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2Z" fill="' + C.crown + '"/>' +
        '<path d="M76 63l1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1Z" fill="' + C.ribbon + '"/>' +
        '<circle cx="86" cy="44" r="4.5" fill="' + C.gem + '" opacity=".9"/>' +
        '<circle cx="86" cy="44" r="7.5" fill="none" stroke="' + C.crown + '" stroke-width="1" opacity=".7"/>';
    } else if (style === 'hood') {
      back = '<ellipse cx="49" cy="43" rx="23" ry="24" fill="' + C.hat + '" stroke="' + C.hatStroke + '" stroke-width="2"/>';
      front = '<path d="M28 48C28 34 37 25 50 25c12 0 21 9 21 22" fill="none" stroke="' + C.hatBand + '" stroke-width="6" stroke-linecap="round"/>';
    } else {
      back = '<ellipse cx="46" cy="39" rx="15" ry="11" fill="' + C.hair + '"/>';
      if (style === 'straw') {
        front = '<ellipse cx="50" cy="32" rx="29" ry="8" fill="' + C.hat + '" stroke="' + C.hatStroke + '" stroke-width="2"/>' +
          '<path d="M33 32Q37 13 50 13t17 19Z" fill="' + C.hat + '" stroke="' + C.hatStroke + '" stroke-width="2"/>' +
          '<path d="M36 27Q50 20 64 27" fill="none" stroke="' + C.hatBand + '" stroke-width="4" stroke-linecap="round"/>';
      } else if (style === 'bandana') {
        front = '<path d="M33 38Q50 27 67 38" fill="none" stroke="' + C.hat + '" stroke-width="8" stroke-linecap="round"/>' +
          '<circle cx="32" cy="40" r="4.6" fill="' + C.hat + '" stroke="' + C.hatStroke + '" stroke-width="1.3"/>' +
          '<path d="M29 42q-10 4-9 16l6-3q-1-7 6-10Z" fill="' + C.hat + '"/>';
      } else if (style === 'cap') {
        front = '<path d="M33 35Q37 16 51 15q15 1 17 19Z" fill="' + C.hat + '" stroke="' + C.hatStroke + '" stroke-width="2"/>' +
          '<path d="M61 34q18 1 22 10-11-4-23-3Z" fill="' + C.hat + '" stroke="' + C.hatStroke + '" stroke-width="2"/>' +
          '<path d="M36 28Q51 21 64 28" fill="none" stroke="' + C.hatBand + '" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M34 36H66" stroke="' + C.hatStroke + '" stroke-width="2"/>' +
          '<circle cx="45" cy="36" r="5" fill="' + C.frame + '"/><circle cx="57" cy="36" r="5" fill="' + C.frame + '"/>' +
          '<circle cx="45" cy="36" r="3.2" fill="' + C.lens + '"/><circle cx="57" cy="36" r="3.2" fill="' + C.lens + '"/>';
      } else if (style === 'crescent') {
        front = '<path d="M56 45A15 15 0 1 1 50 18" fill="none" stroke="' + C.hat + '" stroke-width="4" stroke-linecap="round" opacity=".95"/>' +
          '<path d="M34 36Q50 29 65 36" fill="none" stroke="' + C.hatBand + '" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M30 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="' + C.star + '"/>' +
          '<path d="M75 30l1.5 3.8 3.8 1.5-3.8 1.5-1.5 3.8-1.5-3.8-3.8-1.5 3.8-1.5Z" fill="' + C.star + '"/>' +
          '<path d="M48 7l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="' + C.star + '"/>';
      }
    }
    const halo = skin.glow ? '<circle cx="50" cy="46" r="41" fill="' + skin.glow + '" opacity=".16"/>' : '';
    return '<svg class="skin-preview-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      halo +
      backExtra +
      '<ellipse cx="50" cy="94" rx="31" ry="5.5" fill="rgba(23,67,76,.12)"/>' +
      '<g stroke="' + C.outline + '" stroke-width="1.4" stroke-linejoin="round">' +
      '<path d="M28 98V82c0-8 6-14 14-15h16c8 1 14 7 14 15v16Z" fill="' + C.shirt + '"/>' +
      '<path d="M30 96V83c0-7 5-12 12-14h16c7 2 12 7 12 14v13Z" fill="' + C.vest + '"/>' +
      '<path d="M50 69l-8 14h16Z" fill="' + C.shirt + '"/>' +
      '<rect x="39" y="64" width="22" height="8" rx="4" fill="' + C.scarf + '"/>' +
      '<path d="M41 70q-8 8-4 18l6-4q-2-7 7-11Z" fill="' + C.scarf + '"/>' +
      '</g>' +
      bodyDetail +
      back +
      '<ellipse cx="50" cy="44" rx="16" ry="17" fill="' + C.skin + '"/>' +
      '<ellipse cx="34" cy="46" rx="3.2" ry="4" fill="' + C.skin + '"/>' +
      '<circle cx="45" cy="44" r="1.7" fill="#26312f"/><circle cx="57" cy="44" r="1.7" fill="#26312f"/>' +
      '<path d="M46 51q5 5 10 0" fill="none" stroke="#9e5b3f" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle cx="62" cy="50" r="2.6" fill="rgba(232,115,87,.28)"/>' +
      front +
      frontExtra +
      '</svg>';
  }

  function characterPixelPreviewSVG(skin) {
    const sprite = D.helpers.characterPixelSprite(skin);
    const C = skin.colors;
    const scale = 2.5;
    const offsetX = (100 - sprite.width * scale) / 2;
    const offsetY = (100 - sprite.height * scale) / 2;
    const rects = sprite.body.concat(sprite.arm).map(function (rect) {
      return '<rect x="' + rect.x + '" y="' + rect.y + '" width="' + rect.w + '" height="' + rect.h + '" fill="' + rect.color + '"' +
        (rect.opacity !== 1 ? ' opacity="' + rect.opacity + '"' : '') + '/>';
    }).join('');
    const halo = skin.glow ? '<circle cx="50" cy="44" r="40" fill="' + skin.glow + '" opacity=".16"/>' : '';
    let extras = '';
    if (skin.style === 'dragon') {
      extras = '<circle cx="83" cy="33" r="4" fill="' + C.gem + '" opacity=".9"/>' +
        '<circle cx="83" cy="33" r="7" fill="none" stroke="' + C.crown + '" stroke-width="1" opacity=".75"/>';
    } else if (skin.style === 'crescent') {
      extras = '<g fill="' + C.star + '" opacity=".9">' +
        '<path d="M83 24l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>' +
        '<path d="M17 14l1.4 3.5 3.5 1.4-3.5 1.4L17 24l-1.4-3.7-3.5-1.4 3.5-1.4Z"/>' +
        '</g>';
    }
    if (skin.codeEffect) {
      extras += '<g fill="' + (skin.glow || '#39ff8c') + '" font-family="Consolas, monospace" font-size="8" opacity=".82">' +
        '<text x="7" y="26">01</text><text x="81" y="38">10</text>' +
        '<text x="3" y="62">1</text><text x="86" y="67">0</text>' +
        '</g>';
    }
    return '<svg class="skin-preview-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      halo +
      '<ellipse cx="47" cy="92" rx="25" ry="4" fill="rgba(23,67,76,.12)"/>' +
      '<g transform="translate(' + offsetX + ' ' + offsetY + ') scale(' + scale + ')" shape-rendering="crispEdges">' + rects + '</g>' +
      extras +
      '</svg>';
  }

  function boatSkinPreviewSVG(skin) {
    const C = skin.colors;
    const style = skin.style;
    const glow = skin.glow ? '<circle cx="66" cy="46" r="50" fill="' + skin.glow + '" opacity=".14"/>' : '';
    let content = '';
    if (style === 'oakboat') {
      return '<svg class="skin-preview-svg" viewBox="0 0 132 88" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<g shape-rendering="crispEdges">' +
        '<rect x="18" y="73" width="96" height="5" fill="rgba(23,67,76,.10)"/>' +
        '<rect x="10" y="38" width="112" height="27" fill="' + C.hullStroke + '"/>' +
        '<rect x="14" y="44" width="104" height="19" fill="' + C.hullTop + '"/>' +
        '<rect x="18" y="51" width="96" height="7" fill="' + C.hullMid + '"/>' +
        '<rect x="28" y="59" width="80" height="8" fill="' + C.hullBottom + '"/>' +
        '<rect x="7" y="34" width="118" height="7" fill="' + C.rim + '"/>' +
        '<rect x="26" y="39" width="80" height="5" fill="' + C.inner + '"/>' +
        '<rect x="7" y="27" width="14" height="7" fill="' + C.hullStroke + '"/>' +
        '<rect x="111" y="27" width="14" height="7" fill="' + C.hullStroke + '"/>' +
        '<rect x="9" y="29" width="10" height="5" fill="' + C.hullTop + '"/>' +
        '<rect x="113" y="29" width="10" height="5" fill="' + C.hullTop + '"/>' +
        '<g fill="' + C.plank + '">' +
        '<rect x="30" y="44" width="2" height="20"/>' +
        '<rect x="58" y="44" width="2" height="20"/>' +
        '<rect x="86" y="44" width="2" height="20"/>' +
        '<rect x="14" y="51" width="104" height="2"/>' +
        '<rect x="22" y="59" width="88" height="2"/>' +
        '</g>' +
        '<rect x="14" y="41" width="34" height="2" fill="' + C.highlight + '"/>' +
        '<rect x="14" y="47" width="18" height="2" fill="' + C.highlight + '" opacity=".7"/>' +
        '</g>' +
        '<path d="M6 79q18 5 36 0t36 0 36 0 12 0" fill="none" stroke="#a9d7dd" stroke-width="2" opacity=".65"/>' +
        '</svg>';
    }
    if (style === 'bamboo') {
      content = '<g stroke-linejoin="round">' +
        '<rect x="12" y="42" width="108" height="12" rx="6" fill="' + C.hullTop + '" stroke="' + C.hullStroke + '" stroke-width="1.5"/>' +
        '<rect x="16" y="52" width="100" height="11" rx="5.5" fill="' + C.hullMid + '" stroke="' + C.hullStroke + '" stroke-width="1.5"/>' +
        '<rect x="20" y="62" width="92" height="10" rx="5" fill="' + C.hullBottom + '" stroke="' + C.hullStroke + '" stroke-width="1.5"/>' +
        '<path d="M38 42V72M76 42V72" stroke="' + C.rim + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M38 42V72M76 42V72" stroke="' + C.rimStroke + '" stroke-width="1.2" opacity=".7"/>' +
        '<rect x="90" y="31" width="16" height="13" rx="3" fill="' + C.bucket + '" stroke="' + C.bucketStroke + '" stroke-width="1.4"/>' +
        '</g>';
    } else {
      content = '<g stroke-linejoin="round">' +
        '<path d="M14 44H118V50H14Z" fill="' + C.rim + '" stroke="' + C.rimStroke + '" stroke-width="1.4"/>' +
        '<path d="M16 50 118 48Q111 67 84 71H48Q24 67 16 50Z" fill="' + C.hullMid + '" stroke="' + C.hullStroke + '" stroke-width="2"/>' +
        '<path d="M18 51 115 50Q110 56 84 57H48Q29 56 18 51Z" fill="' + C.hullTop + '" opacity=".8"/>' +
        '<path d="M21 60Q50 68 82 66T112 53" fill="none" stroke="' + C.hullBottom + '" stroke-width="2" opacity=".5"/>' +
        '</g>';
      if (style === 'wood' || style === 'frost' || style === 'steam') {
        content += '<rect x="88" y="31" width="16" height="14" rx="3" fill="' + C.bucket + '" stroke="' + C.bucketStroke + '" stroke-width="1.4"/>' +
          '<path d="M89 36H103M89 41H103" stroke="' + C.bucketStroke + '" stroke-width="1" opacity=".7"/>';
      }
      if (style === 'crimson') {
        content += '<path d="M20 58Q50 68 82 66T112 53" fill="none" stroke="' + C.accent + '" stroke-width="3" opacity=".88"/>';
      }
      if (style === 'frost') {
        content += '<path d="M94 47Q106 35 120 45l1 6H93Z" fill="#ffffff" opacity=".95"/>';
      }
      if (style === 'steam') {
        content += '<rect x="32" y="21" width="11" height="24" rx="3" fill="' + C.hullMid + '" stroke="' + C.hullStroke + '" stroke-width="1.5"/>' +
          '<rect x="29" y="18" width="17" height="5" rx="2" fill="' + C.accent + '"/>' +
          '<path d="M43 49V70M70 49V72" stroke="' + C.accent + '" stroke-width="2" opacity=".7"/>' +
          '<circle cx="38" cy="10" r="5" fill="#dfe7ec" opacity=".55"/>' +
          '<circle cx="46" cy="5" r="4" fill="#dfe7ec" opacity=".4"/>';
      }
      if (style === 'moon') {
        content += '<g fill="' + C.detail + '">' +
          '<circle cx="34" cy="58" r="1.7"/><circle cx="51" cy="62" r="1.3"/>' +
          '<circle cx="70" cy="60" r="1.7"/><circle cx="87" cy="56" r="1.3"/>' +
          '</g>' +
          '<path d="M40 54l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="' + C.accent + '"/>' +
          '<path d="M96 52l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="' + C.accent + '"/>' +
          '<path d="M116 32A9 9 0 1 0 110 16" fill="none" stroke="' + C.accent + '" stroke-width="3" stroke-linecap="round"/>';
      }
      if (style === 'dragon') {
        content += '<g fill="none" stroke="' + C.scale + '" stroke-width="1" opacity=".82">' +
          '<path d="M28 59q5 4 10 0M43 60q5 4 10 0M58 61q5 4 10 0M73 60q5 4 10 0M88 58q5 4 10 0"/>' +
          '</g>' +
          '<path d="M20 56Q50 65 82 63T112 53" fill="none" stroke="' + C.accent + '" stroke-width="2" opacity=".88"/>' +
          '<path d="M14 50C6 44 2 47 0 53c5 1 8 4 10 8-4 0-7 2-9 5 6 1 10 0 14-4Z" fill="' + C.scale + '" stroke="' + C.hullStroke + '" stroke-width="1.2"/>' +
          '<path d="M96 51C102 44 104 38 104 31l7 1c2 8-2 15-8 21Z" fill="' + C.hullMid + '" stroke="' + C.hullStroke + '" stroke-width="1.5"/>' +
          '<path d="M104 29c3-8 11-13 19-12 4 1 6 4 6 8 0 4-3 7-7 9-4 2-9 2-13 0l-5 5Z" fill="' + C.rim + '" stroke="' + C.rimStroke + '" stroke-width="1.4"/>' +
          '<path d="M108 20c-7-6-14-8-20-6 4 3 7 6 8 11" fill="none" stroke="' + C.accent + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M116 17c-3-8-9-12-15-13 2 5 3 9 2 14" fill="none" stroke="' + C.accent + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<circle cx="121" cy="23" r="2.1" fill="' + C.gem + '"/>' +
          '<circle cx="121.7" cy="23" r=".8" fill="#062737"/>' +
          '<path d="M128 27c6-2 9-5 11-9M127 30c5 2 8 5 9 9" fill="none" stroke="' + C.accent + '" stroke-width="1" stroke-linecap="round"/>' +
          '<circle cx="112" cy="8" r="6" fill="' + C.lantern + '" stroke="' + C.lanternStroke + '" stroke-width="1.2"/>' +
          '<path d="M37 49l1.4 3.7 3.7 1.4-3.7 1.4-1.4 3.7-1.4-3.7-3.7-1.4 3.7-1.4Z" fill="' + C.accent + '"/>' +
          '<path d="M80 47l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1Z" fill="' + C.detail + '"/>';
      }
      if (style === 'crimson' || style === 'moon') {
        content += '<path d="M104 44V29Q104 18 116 18" fill="none" stroke="' + C.rimStroke + '" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M116 18V25" stroke="' + C.rimStroke + '" stroke-width="1.4"/>' +
          '<ellipse cx="116" cy="32" rx="6" ry="8" fill="' + C.lantern + '" stroke="' + C.lanternStroke + '" stroke-width="1.4"/>' +
          '<path d="M116 40V47" stroke="' + C.accent + '" stroke-width="2" stroke-linecap="round"/>';
      } else if (style !== 'dragon') {
        content += '<path d="M110 44V28" stroke="' + C.hullStroke + '" stroke-width="2" stroke-linecap="round"/>' +
          '<ellipse cx="110" cy="24" rx="5" ry="7" fill="' + C.lantern + '" stroke="' + C.lanternStroke + '" stroke-width="1.3"/>';
      }
    }
    if (skin.codeEffect) {
      content += '<g fill="' + (skin.glow || '#39ff8c') + '" font-family="Consolas, monospace" font-size="9" opacity=".82">' +
        '<text x="5" y="24">01</text><text x="113" y="34">10</text>' +
        '<text x="4" y="62">1</text><text x="114" y="64">0</text>' +
        '</g>';
    }
    return '<svg class="skin-preview-svg" viewBox="0 0 132 88" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      glow +
      '<ellipse cx="66" cy="76" rx="53" ry="7" fill="rgba(23,67,76,.12)"/>' +
      content +
      '<path d="M6 78q18 5 36 0t36 0 36 0" fill="none" stroke="#a9d7dd" stroke-width="2" opacity=".65"/>' +
      '</svg>';
  }

  function secretSkinUnlocked(skin) {
    if (!skin || skin.hidden !== true) return false;
    if (skin.secret === 'minecraft') return state.minecraftSkinsUnlocked === true;
    return state.hiddenSkinsUnlocked === true;
  }

  function renderSkin(focusKey) {
    const skinCard = els.modalSkin.querySelector('.modal-card');
    const savedScroll = focusKey && skinCard ? skinCard.scrollTop : 0;
    const characterHiddenCount = CHARACTER_SKINS.filter(function (skin) {
      return skin.hidden === true;
    }).length;
    const boatHiddenCount = BOAT_SKINS.filter(function (skin) {
      return skin.hidden === true;
    }).length;
    const characterLotteryCount = CHARACTER_SKINS.filter(function (skin) {
      return skin.lottery === true;
    }).length;
    const boatLotteryCount = BOAT_SKINS.filter(function (skin) {
      return skin.lottery === true;
    }).length;
    const characterHackCount = CHARACTER_SKINS.filter(function (skin) {
      return skin.rewardOnly === true && state.ownedCharacterSkins.indexOf(skin.id) !== -1;
    }).length;
    const boatHackCount = BOAT_SKINS.filter(function (skin) {
      return skin.rewardOnly === true && state.ownedBoatSkins.indexOf(skin.id) !== -1;
    }).length;

    function skinSection(title, hint, kind, list, selectedId) {
      const cards = list.map(function (skin) {
        const isHidden = skin.hidden === true;
        const isLottery = skin.lottery === true;
        const isRewardOnly = skin.rewardOnly === true;
        const ownedList = kind === 'character' ? state.ownedCharacterSkins : state.ownedBoatSkins;
        if (isRewardOnly && ownedList.indexOf(skin.id) === -1) return '';
        const hiddenUnlocked = isHidden ? secretSkinUnlocked(skin) : false;
        const owned = isHidden ? hiddenUnlocked : ownedList.indexOf(skin.id) !== -1;
        const locked = (isHidden && !hiddenUnlocked) || (isLottery && !owned);
        const selected = skin.id === selectedId;
        const price = Math.max(0, Number(skin.price) || 0);
        const buying = !isHidden && !isLottery && !owned;
        const affordable = state.coins >= price;
        const preview = locked && isHidden
          ? '<div class="skin-lock-art"><svg class="icon" aria-hidden="true"><use href="#icon-lock"></use></svg><span>彩蛋解锁</span></div>'
          : (kind === 'character' ? characterPixelPreviewSVG(skin) : boatSkinPreviewSVG(skin));
        let label;
        if (locked) label = isLottery ? '抽奖限定' : '未解锁';
        else if (selected) label = '使用中';
        else if (owned) label = '换上';
        else if (price > 0) label = '购买 · ' + U.formatCoins(price) + ' 金币';
        else label = '领取';
        const attr = locked || selected ? '' : (kind === 'character' ? ' data-character-skin="' + skin.id + '"' : ' data-boat-skin="' + skin.id + '"');
        const buttonClass = 'skin-select-btn' + (buying ? ' is-buy' : '') + (buying && !affordable ? ' is-short' : '');
        const displayName = locked && isHidden ? '？？？' : esc(skin.name);
        const displayDesc = locked && isHidden
          ? esc(skin.hint || '触发对应彩蛋后解锁。')
          : (locked && isLottery ? '抽奖限定高级皮肤，需要在「幸运抽奖」中抽中。' : esc(skin.desc));
        const badge = isRewardOnly
          ? '<span class="skin-hack-badge">入侵</span>'
          : (isHidden
            ? '<span class="skin-hidden-badge">' + (skin.secret === 'minecraft' ? '方块' : '隐藏') + '</span>'
            : (isLottery ? '<span class="skin-lottery-badge">抽奖限定</span>' : ''));
        return '<article class="skin-card' + (selected ? ' is-selected' : '') + (locked ? ' is-locked' : '') +
          (isHidden ? ' is-hidden' : '') + (isLottery ? ' is-lottery' : '') + (buying ? ' is-unowned' : '') + '" data-skin-key="' + kind + '-' + skin.id + '" tabindex="-1">' +
          '<div class="skin-thumb' + (locked ? ' is-locked' : '') + '">' + preview + '</div>' +
          '<div class="skin-title-row"><h4>' + displayName + '</h4>' +
          badge + '</div>' +
          '<p class="skin-desc">' + displayDesc + '</p>' +
          '<button class="' + buttonClass + '" type="button"' + attr +
          ' aria-label="' + label + ' ' + displayName + '"' + (locked || selected ? ' disabled' : '') + '>' + label + '</button>' +
          '</article>';
      }).join('');
      return '<section class="skin-section">' +
        '<div class="skin-section-head"><h3>' + title + '</h3><span>' + hint + '</span></div>' +
        '<div class="skin-grid">' + cards + '</div>' +
        '</section>';
    }

    els.skinBody.innerHTML =
      '<div class="shop-purse"><span>我的金币</span><strong><svg class="icon" aria-hidden="true"><use href="#icon-coin"></use></svg>' + U.formatCoins(state.coins) + '</strong></div>' +
      '<p class="skin-intro">皮肤只改变外观，不影响钓鱼属性。初始皮肤免费拥有；其余普通皮肤用金币购买一次即可永久拥有，之后可以随时免费切换。隐藏皮肤需要先触发对应的彩蛋，抽奖限定皮肤则需要在「幸运抽奖」中抽中。</p>' +
      skinSection('人物皮肤', '5 套常驻 + ' + characterHiddenCount + ' 套隐藏 + ' + characterLotteryCount + ' 套抽奖限定' + (characterHackCount ? ' + ' + characterHackCount + ' 套入侵限定' : ''), 'character', CHARACTER_SKINS, state.characterSkin) +
      skinSection('小船皮肤', '5 套常驻 + ' + boatHiddenCount + ' 套隐藏 + ' + boatLotteryCount + ' 套抽奖限定' + (boatHackCount ? ' + ' + boatHackCount + ' 套入侵限定' : ''), 'boat', BOAT_SKINS, state.boatSkin) +
      '<p class="shop-note">普通皮肤购买一次后永久拥有；隐藏皮肤分成两组，每组由人物与小船各一套组成，触发对应彩蛋后会同时解锁并自动换上；同时装备「史蒂夫」和「橡木船」时，湖面鱼竿会变成《我的世界》鱼竿。抽奖限定皮肤不能直接用金币购买。</p>';
    if (skinCard) skinCard.scrollTop = savedScroll;

    if (focusKey) {
      window.requestAnimationFrame(function () {
        const target = els.skinBody.querySelector('[data-skin-key="' + focusKey + '"]');
        if (target) target.focus({ preventScroll: true });
        else if (skinCard) skinCard.focus({ preventScroll: true });
      });
    }
  }

  function applySkin(kind, skinId) {
    const list = kind === 'character' ? CHARACTER_SKINS : BOAT_SKINS;
    const skin = list.find(function (item) {
      return item.id === skinId;
    });
    if (!skin) return;
    if (skin.hidden && !secretSkinUnlocked(skin)) return;
    const ownedList = kind === 'character' ? state.ownedCharacterSkins : state.ownedBoatSkins;
    if (skin.rewardOnly && ownedList.indexOf(skin.id) === -1) {
      showToast('这套是介绍页入侵限定皮肤。', 'info');
      return;
    }
    if (skin.lottery && ownedList.indexOf(skin.id) === -1) {
      showToast('「' + skin.name + '」是抽奖限定皮肤，需要先在「幸运抽奖」中抽中。', 'info');
      return;
    }
    let purchased = false;
    if (!skin.hidden && !skin.lottery) {
      if (ownedList.indexOf(skin.id) === -1) {
        const price = Math.max(0, Number(skin.price) || 0);
        if (state.coins < price) {
          showToast('金币不足，购买「' + skin.name + '」还差 ' + U.formatCoins(price - state.coins) + ' 金币。', 'warn');
          return;
        }
        state.coins -= price;
        ownedList.push(skin.id);
        purchased = true;
      }
    }
    if (kind === 'character') state.characterSkin = skin.id;
    else state.boatSkin = skin.id;
    saveState();
    if (purchased) {
      logEvent('购买皮肤「' + skin.name + '」，花费 ' + U.formatCoins(skin.price) + ' 金币', 'sale');
    }
    if (scene) scene.setSkins(state.characterSkin, state.boatSkin);
    refreshUI();
    if (purchased) {
      playCoin();
      showToast('已购买并换上「' + skin.name + '」', 'sale');
    } else {
      showToast('已换上「' + skin.name + '」', 'info');
    }
    if (activeModal && activeModal.name === 'skin') renderSkin(kind + '-' + skin.id);
  }

  /* ---------- 玩法说明 ---------- */

  function renderHelp() {
    const biggest = state.biggest
      ? esc(state.biggest.name) + ' ' + esc(U.formatWeight(state.biggest.weight))
      : '暂无';
    const steps = [
      {
        title: '抛竿与鱼饵',
        html: '每次抛竿消耗 <strong>1 个鱼饵</strong>。鱼饵等级越高，咬钩概率越高（65% → 98%，其中 1–5 级效果为旧版的一半），鱼儿咬钩也更快。鱼饵用完后可以在商店购买补给包。'
      },
      {
        title: '提竿时机',
        html: '浮漂下沉、出现「咬钩了」提示后，在 <strong>2.8 秒</strong> 倒计时内点击「提竿」、湖面或按空格键。慢一步鱼儿就会吐钩溜走，鱼饵不会返还。'
      },
      {
        title: '鱼情雷达',
        html: '右侧「鱼情雷达」可以在 <strong>10–20 尾</strong>之间调整湖中鱼群数量，设置会自动保存。绿、黄、红扇区在鱼竿、鱼线的基础上，还会按鱼的稀有度修正：稀有度越高，绿区越小，黄区与红区越大。未出竿时按当前鱼群平均显示，出竿后按目标鱼显示；鱼的重量会参与黄区成功率与红线断线率。'
      },
      {
        title: '搏鱼转盘',
        html: '点击「转动转盘」让转盘转起来，再点击「停止！」定格。转盘上的红、绿、黄扇区按当前概率比例分配，指针最终落入哪个扇区，就由哪个扇区决定结果。<strong>绿区</strong>：必定上鱼；<strong>黄区</strong>：可能上鱼，成功率由鱼的大小决定，鱼越重越难；<strong>红区</strong>：鱼儿挣脱，并且可能绷断鱼线。断线需要支付维修费（10 + 鱼线等级 × 8 金币），金币不足时渔具店会免单。',
        formula: ['绿区 = 30% + 鱼竿加成 + 鱼线加成 + 稀有度修正', '黄区 = 20% + 稀有度修正', '黄区成功率 = 95% − 6% × 鱼重(kg)（12%–93%）', '红线断线率 = 14% + 3.5% × 鱼重(kg) − 鱼线断线减免（Lv.1 0% → Lv.10 15.75%）（5%–62%）']
      },
      {
        title: '仓库与商店',
        html: '钓到的鱼会先进入仓库，可以单条出售或全部出售换取金币。商店里可以升级鱼竿、鱼线 / 鱼钩和鱼饵，各 <strong>10 级</strong>；1–5 级效果是旧版的一半，6–10 级继续提升。鱼竿和鱼线提高转盘绿区比例，鱼线还会降低断线风险。湖里还栖息着金鳟、金背鳜、白玉鲟和传说中的湖皇鲟等高价值鱼，它们出现机率低、体型大，能卖出更多金币。'
      },
      {
        title: '场景与皮肤',
        html: '顶部的「场景」可以切换垂钓地点。「星月秘境」的入场费为 <strong>2000 金币</strong>，稀有鱼 40%、传说鱼 10%，鱼群体重 ×1.35；「星渊神域」的入场费为 <strong>10000 金币</strong>，稀有鱼 50%、传说鱼 20%、神秘鱼 5%，鱼群体重 ×2。两者都只需支付一次，解锁后可随时免费往返。「皮肤」里初始皮肤免费拥有，人物与小船各有 5 套常驻、2 套彩蛋隐藏皮肤，另有 3 套抽奖限定高级皮肤；其余普通皮肤需要用金币购买一次。皮肤只改变外观，不影响属性。湖畔还藏着两个小彩蛋：一个与音量键有关，另一个与鱼群数量滑块有关；同时装备方块组的人物与小船时，鱼竿会换成《我的世界》鱼竿外观。'
      },
      {
        title: '幸运抽奖',
        html: '顶部的「抽奖」里共有 <strong>8 件奖品</strong>：高级人物皮肤「沧溟龙女」「赤霄龙女」、高级小船皮肤「琉璃龙舟」，以及 3 份金币红包和 2 份鱼饵补给。抽奖不放回，第 1 抽只需要 <strong>50 金币</strong>，之后每次翻倍（100 / 200 / 400 / 800 / 1600 / 3200 / 6400），八件抽完本轮结束。抽中高级皮肤会自动换上，也可以在「皮肤」里自由切换。'
      },
      {
        title: '剧情模式',
        html: '舞台右上方的「剧情」会开启「湖心旧事」。跟随老渔夫阿澜完成八章故事：前五章修复古竿，完成第五章即可获得限定鱼竿「星汐古竿」；后续章节继续追寻星潮，完成传说鱼与星渊神域任务，读完终章「湖心的下一封信」。限定鱼竿会自动装备，绿区额外 <strong>+4%</strong>，并且会随常规鱼竿的等级继续成长。'
      },
      {
        title: '鱼类图鉴',
        html: '顶部的「图鉴」会显示全部 19 种鱼，包括只在「星渊神域」出现的 <strong>神秘级鱼</strong>。每条鱼下方都会显示已钓到几条、在哪里生成，以及在每个场景中的出现概率。'
      },
      {
        title: '成就',
        html: '顶部的「成就」会记录四类目标：累计上鱼 <strong>1 / 5 / 10 / 30 / 50 / 100 条</strong>；钓上普通、少见、稀有、传说、神秘各稀有度的鱼；拥有高于 <strong>50,000 金币</strong>；以及把鱼竿、鱼线 / 鱼钩和鱼饵全部升到 <strong>10 级</strong>。达成的成就会自动记录并永久保留，已经解锁的成就不会因为之后花费金币而失效。'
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
    if (!window.confirm('确定要清空全部存档吗？金币、装备、鱼饵、仓库、图鉴、抽奖记录、成就、剧情进度和手记都会回到初始状态。')) return;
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
    const shares = U.wheelShares(state.rodLvl, state.lineLvl, fish.species.rarity, currentRodBonus());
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
    const greenMod = rarity.wheelGreen || 0;
    const yellowMod = rarity.wheelYellow || 0;
    const rarityChip = (greenMod || yellowMod)
      ? '<span class="info-chip">稀有度修正 <strong>绿 ' + (greenMod > 0 ? '+' : '') + greenMod + '% / 黄 ' + (yellowMod > 0 ? '+' : '') + yellowMod + '%</strong></span>'
      : '';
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
      '<span class="info-chip">绿区概率 <strong>' + round.shares.green + '%</strong></span>' +
      rarityChip;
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
    const oldHackCaught = state.totalCaught;
    state.totalCaught += 1;
    reportHackFish(oldHackCaught, state.totalCaught);
    if (!state.caughtCounts) state.caughtCounts = {};
    state.caughtCounts[species.id] = (state.caughtCounts[species.id] || 0) + 1;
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

  function resetFishCountEgg() {
    fishCountEgg.seeded = false;
    fishCountEgg.last = null;
    fishCountEgg.low = 0;
    fishCountEgg.high = 0;
  }

  function fishCountEndpoint(value) {
    if (value === CFG.FISH_COUNT_MIN) return 'low';
    if (value === CFG.FISH_COUNT_MAX) return 'high';
    return null;
  }

  function addFishCountEggEndpoint(endpoint) {
    if (!endpoint || fishCountEgg.last === endpoint) return;
    fishCountEgg.last = endpoint;
    if (endpoint === 'low') fishCountEgg.low += 1;
    else fishCountEgg.high += 1;
  }

  function trackFishCountEgg(previousCount, nextCount) {
    if (state.minecraftSkinsUnlocked) return false;
    const now = performance.now();
    if (fishCountEgg.lastAt && now - fishCountEgg.lastAt > FISH_COUNT_EGG_WINDOW) {
      resetFishCountEgg();
    }
    fishCountEgg.lastAt = now;
    if (!fishCountEgg.seeded) {
      fishCountEgg.seeded = true;
      addFishCountEggEndpoint(fishCountEndpoint(previousCount));
    }
    addFishCountEggEndpoint(fishCountEndpoint(nextCount));
    if (fishCountEgg.low >= FISH_COUNT_EGG_TARGET && fishCountEgg.high >= FISH_COUNT_EGG_TARGET) {
      resetFishCountEgg();
      return true;
    }
    return false;
  }

  function trackSoundEgg(wasOn, isOn) {
    const now = performance.now();
    if (now - soundEgg.lastAt > 6000) {
      soundEgg.step = 0;
      soundEgg.cycles = 0;
    }
    soundEgg.lastAt = now;
    if (wasOn && !isOn) {
      soundEgg.step = 1;
      return false;
    }
    if (!wasOn && isOn) {
      if (soundEgg.step === 1) {
        soundEgg.step = 0;
        soundEgg.cycles += 1;
        if (soundEgg.cycles >= 3) {
          soundEgg.cycles = 0;
          return true;
        }
      } else {
        soundEgg.step = 0;
      }
    }
    return false;
  }

  function burstStage() {
    if (!els.stageCard) return;
    els.stageCard.classList.remove('egg-burst');
    void els.stageCard.offsetWidth;
    els.stageCard.classList.add('egg-burst');
    window.setTimeout(function () {
      els.stageCard.classList.remove('egg-burst');
    }, 1500);
  }

  function unlockHiddenSkins() {
    if (state.hiddenSkinsUnlocked) return;
    const hiddenCharacter = CHARACTER_SKINS.find(function (skin) {
      return skin.hidden && skin.secret === 'audio';
    }) || CHARACTER_SKINS[0];
    const hiddenBoat = BOAT_SKINS.find(function (skin) {
      return skin.hidden && skin.secret === 'audio';
    }) || BOAT_SKINS[0];
    state.hiddenSkinsUnlocked = true;
    state.characterSkin = hiddenCharacter.id;
    state.boatSkin = hiddenBoat.id;
    saveState();
    if (scene) {
      scene.setSkins(state.characterSkin, state.boatSkin);
      scene.addSparkles(0.17, 0.31, '#ffe9a8');
      scene.addSparkles(0.2, 0.33, '#bfeaff');
    }
    logEvent('触发湖畔彩蛋，获得隐藏皮肤「' + hiddenCharacter.name + '」和「' + hiddenBoat.name + '」', 'upgrade');
    refreshUI();
    if (activeModal && activeModal.name === 'skin') renderSkin();
    playEasterEgg();
    Array.from(els.toastStack.children).forEach(function (toast) {
      if (toast.textContent.indexOf('音效已') !== -1) toast.remove();
    });
    showToast('彩蛋触发！解锁隐藏皮肤「' + hiddenCharacter.name + '」和「' + hiddenBoat.name + '」', 'reward');
    burstStage();
  }

  function unlockMinecraftSkins() {
    if (state.minecraftSkinsUnlocked) return;
    const minecraftCharacter = CHARACTER_SKINS.find(function (skin) {
      return skin.hidden && skin.secret === 'minecraft';
    }) || CHARACTER_SKINS[0];
    const minecraftBoat = BOAT_SKINS.find(function (skin) {
      return skin.hidden && skin.secret === 'minecraft';
    }) || BOAT_SKINS[0];
    state.minecraftSkinsUnlocked = true;
    state.characterSkin = minecraftCharacter.id;
    state.boatSkin = minecraftBoat.id;
    saveState();
    if (scene) {
      scene.setSkins(state.characterSkin, state.boatSkin);
      scene.addSparkles(0.17, 0.31, '#c99b62');
      scene.addSparkles(0.2, 0.33, '#7fe4ff');
    }
    logEvent('触发方块彩蛋，获得人物皮肤「' + minecraftCharacter.name + '」和小船皮肤「' + minecraftBoat.name + '」', 'upgrade');
    refreshUI();
    if (activeModal && activeModal.name === 'skin') renderSkin();
    playEasterEgg();
    showToast('方块彩蛋触发！获得「' + minecraftCharacter.name + '」与「' + minecraftBoat.name + '」；同时装备时会换上《我的世界》鱼竿。', 'reward');
    burstStage();
  }

  function toggleSound() {
    const wasOn = state.soundOn;
    state.soundOn = !state.soundOn;
    saveState();
    refreshUI();
    const eggTriggered = !state.hiddenSkinsUnlocked && trackSoundEgg(wasOn, state.soundOn);
    if (eggTriggered) {
      unlockHiddenSkins();
      return;
    }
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

    if (target.closest('[data-lottery-draw]') && activeModal && activeModal.name === 'lottery') {
      event.preventDefault();
      runLottery();
      return;
    }

    const storyChapterButton = target.closest('[data-story-chapter]');
    if (storyChapterButton && activeModal && activeModal.name === 'story') {
      event.preventDefault();
      const index = Number(storyChapterButton.getAttribute('data-story-chapter'));
      if (Number.isInteger(index) && index >= 0 && index < STORY_CHAPTERS.length && index <= state.storyProgress) {
        storySelectedChapter = index;
        renderStory();
      }
      return;
    }

    if (target.closest('[data-story-next]') && activeModal && activeModal.name === 'story') {
      event.preventDefault();
      advanceStory();
      return;
    }

    const sceneButton = target.closest('[data-scene-id]');
    if (sceneButton && activeModal && activeModal.name === 'scene') {
      event.preventDefault();
      chooseScene(sceneButton.getAttribute('data-scene-id'));
      return;
    }

    const characterSkinButton = target.closest('[data-character-skin]');
    if (characterSkinButton && activeModal && activeModal.name === 'skin') {
      event.preventDefault();
      applySkin('character', characterSkinButton.getAttribute('data-character-skin'));
      return;
    }

    const boatSkinButton = target.closest('[data-boat-skin]');
    if (boatSkinButton && activeModal && activeModal.name === 'skin') {
      event.preventDefault();
      applySkin('boat', boatSkinButton.getAttribute('data-boat-skin'));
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
    els.lotteryBtn.addEventListener('click', function () { openModal('lottery'); });
    els.storyBtn.addEventListener('click', function () { openModal('story'); });
    els.almanacBtn.addEventListener('click', function () { openModal('almanac'); });
    els.sceneBtn.addEventListener('click', function () { openModal('scene'); });
    els.skinBtn.addEventListener('click', function () { openModal('skin'); });
    els.achievementBtn.addEventListener('click', function () { openModal('achievements'); });
    els.helpBtn.addEventListener('click', function () { openModal('help'); });
    els.footerHelpBtn.addEventListener('click', function () { openModal('help'); });
    els.gearShopBtn.addEventListener('click', function () { openModal('shop'); });
    els.fishCountRange.addEventListener('input', function () {
      const previousCount = state.fishCount;
      setFishCount(els.fishCountRange.value);
      if (state.fishCount === previousCount) return;
      if (!state.minecraftSkinsUnlocked && trackFishCountEgg(previousCount, state.fishCount)) {
        unlockMinecraftSkins();
      }
    });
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
    els.fishCountRange.min = String(CFG.FISH_COUNT_MIN);
    els.fishCountRange.max = String(CFG.FISH_COUNT_MAX);
    scene = new window.LakeScene(els.lake);
    scene.setFishCount(state.fishCount);
    scene.setGear(state.rodLvl, state.lineLvl, state.baitLvl);
    scene.setScene(state.sceneId, true);
    scene.setSkins(state.characterSkin, state.boatSkin);
    bindEvents();
    syncHackFish();
    refreshUI();
    achievementsReady = true;
    if (applyHaichaoReward()) isNewSave = false;
    window.setTimeout(function () {
      if (isNewSave) {
        showToast('欢迎来到湖心垂钓！先点「签到」领金币，再抛第一竿吧。', 'info');
      }
      if (!storageAvailable) {
        showToast('浏览器限制了本地存储，本次进度可能无法保存。', 'warn');
      }
    }, 500);
  }


  /* ============================================================
     隐藏开发者命令窗口的游戏侧命令
  ============================================================ */
  window.THTH_DEV_GAME = {
    ready: function(){ return !!scene; },
    canOpen: function(){ return !!scene && mode === 'idle' && !activeModal; },
    help: function(){
      return [
        ['skins', '解锁全部人物 / 小船皮肤（含隐藏、抽奖限定）'],
        ['gear', '鱼竿、鱼线 / 鱼钩、鱼饵全部升到 10 级'],
        ['scenes', '解锁星月秘境、星渊神域'],
        ['story', '解锁全部剧情与限定鱼竿'],
        ['ach', '解锁全部成就'],
        ['coins <n>', '设置金币，例如 coins 999999'],
        ['promo', '一键全解锁，并换上「沧溟龙女」「琉璃龙舟」与星渊神域'],
        ['unlock <项>', '同 skins / scenes / story / all']
      ];
    },
    exec: function(line, api){
      var parts = String(line || '').trim().split(/\s+/);
      var cmd = (parts.shift() || '').toLowerCase();
      var arg = parts.join(' ');
      if (cmd === 'unlock'){
        var subParts = arg.split(/\s+/).filter(Boolean);
        cmd = (subParts.shift() || '').toLowerCase();
        arg = subParts.join(' ');
      }
      if (!scene){ api.err('游戏还没有初始化完成'); return; }

      function unlockAllSkins(){
        state.ownedCharacterSkins = CHARACTER_SKINS.map(function(skin){ return skin.id; });
        state.ownedBoatSkins = BOAT_SKINS.map(function(skin){ return skin.id; });
        state.hiddenSkinsUnlocked = true;
        state.minecraftSkinsUnlocked = true;
      }
      function maxGear(){
        state.rodLvl = CFG.LEVEL_COUNT;
        state.lineLvl = CFG.LEVEL_COUNT;
        state.baitLvl = CFG.LEVEL_COUNT;
        state.baitCount = Math.max(999, Number(state.baitCount) || 0);
      }
      function unlockAllScenes(){
        state.unlockedScenes = SCENES.map(function(item){ return item.id; });
      }
      function completeStory(){
        state.storyProgress = STORY_CHAPTERS.length;
        state.limitedRodUnlocked = true;
      }
      function unlockAllAchievements(){
        var ids = ACHIEVEMENTS.map(function(item){ return item.id; });
        state.achievementsUnlocked = ids.slice();
        state.achievementsSeen = ids.slice();
      }
      function showcase(){
        if (CHARACTER_SKIN_BY_ID.dragoness) state.characterSkin = 'dragoness';
        if (BOAT_SKIN_BY_ID.dragonboat) state.boatSkin = 'dragonboat';
        if (SCENE_BY_ID.abyss) state.sceneId = 'abyss';
      }
      function apply(){
        scene.setFishCount(state.fishCount);
        scene.setGear(state.rodLvl, state.lineLvl, state.baitLvl);
        scene.setLimitedRod(state.limitedRodUnlocked === true);
        scene.setScene(state.sceneId, true);
        scene.setSkins(state.characterSkin, state.boatSkin);
        saveState();
        refreshUI();
      }

      if (cmd === 'skins' || cmd === 'skin'){
        unlockAllSkins();
        apply();
        api.ok('已解锁全部人物和小船皮肤');
        return;
      }
      if (cmd === 'gear'){
        maxGear();
        apply();
        api.ok('鱼竿、鱼线 / 鱼钩、鱼饵已全部升到 10 级');
        return;
      }
      if (cmd === 'scenes' || cmd === 'scene'){
        unlockAllScenes();
        apply();
        api.ok('已解锁全部垂钓场景');
        return;
      }
      if (cmd === 'story'){
        completeStory();
        apply();
        api.ok('已解锁全部剧情，并获得限定鱼竿「星汐古竿」');
        return;
      }
      if (cmd === 'ach' || cmd === 'achievements'){
        unlockAllAchievements();
        apply();
        api.ok('已解锁全部成就');
        return;
      }
      if (cmd === 'coins' || cmd === 'coin'){
        var n = parseInt(arg, 10);
        if (!isFinite(n) || n < 0){ api.err('用法：coins 999999'); return; }
        state.coins = Math.min(999999999, Math.floor(n));
        apply();
        api.ok('金币已设为 ' + state.coins);
        return;
      }
      if (cmd === 'promo' || cmd === 'all'){
        unlockAllSkins();
        maxGear();
        unlockAllScenes();
        completeStory();
        unlockAllAchievements();
        showcase();
        state.coins = Math.max(Number(state.coins) || 0, 999999);
        state.baitCount = Math.max(Number(state.baitCount) || 0, 999);
        state.fishCount = CFG.FISH_COUNT_MAX;
        state.caughtCounts = {};
        SPECIES.forEach(function(item){ state.caughtCounts[item.id] = 1; });
        state.totalCaught = SPECIES.length;
        state.totalCasts = Math.max(Number(state.totalCasts) || 0, SPECIES.length);
        apply();
        api.ok('已解锁全部宣传内容，并换上「沧溟龙女」「琉璃龙舟」，场景切到星渊神域');
        return;
      }
      api.err('未知命令。输入 help 查看可用命令');
    }
  };

  /* ============================================================
     隐藏页面接管 → 游戏内奖励
  ============================================================ */
  function applyHaichaoReward() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.get('haichao') !== 'HX-261227') return false;
      var claimKey = 'thtide.haichao.reward.v2';
      var claimed = false;
      try { claimed = window.localStorage.getItem(claimKey) === '1'; } catch (error) {}
      try {
        params.delete('haichao');
        var qs = params.toString();
        window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
      } catch (error) {}
      if (claimed) return false;
      if (!Array.isArray(state.ownedCharacterSkins)) state.ownedCharacterSkins = ['straw'];
      if (!Array.isArray(state.ownedBoatSkins)) state.ownedBoatSkins = ['wood'];
      if (CHARACTER_SKIN_BY_ID.hacker) {
        if (state.ownedCharacterSkins.indexOf('hacker') === -1) state.ownedCharacterSkins.push('hacker');
        state.characterSkin = 'hacker';
      }
      if (BOAT_SKIN_BY_ID.hackerboat) {
        if (state.ownedBoatSkins.indexOf('hackerboat') === -1) state.ownedBoatSkins.push('hackerboat');
        state.boatSkin = 'hackerboat';
      }
      state.coins = Math.max(Number(state.coins) || 0, 8888);
      saveState();
      try { window.localStorage.setItem(claimKey, '1'); } catch (error) {}
      if (scene) scene.setSkins(state.characterSkin, state.boatSkin);
      refreshUI();
      showToast('骇潮礼包已到账：骇客渔夫 / 骇客终端 + 8888 金币', 'reward');
      return true;
    } catch (error) {
      return false;
    }
  }

  function reportHackFish(oldTotal, newTotal) {
    try {
      if (window.THTH_HACK_BRIDGE && window.THTH_HACK_BRIDGE.writeFishCaught) {
        window.THTH_HACK_BRIDGE.writeFishCaught(newTotal);
      }
    } catch (error) {}
    const oldBlocks = Math.floor(oldTotal / 25);
    const newBlocks = Math.floor(newTotal / 25);
    const parts = [];
    if (newBlocks > oldBlocks) parts.push('破译点 +' + ((newBlocks - oldBlocks) * 2));
    if (oldTotal < 25 && newTotal >= 25) parts.push('鱼汛样本 F1');
    if (oldTotal < 50 && newTotal >= 50) parts.push('湖心密钥 F2');
    if (parts.length) window.setTimeout(function () { showToast('骇潮协议：' + parts.join(' · '), 'reward'); }, 420);
  }

  function syncHackFish() {
    try {
      if (window.THTH_HACK_BRIDGE && window.THTH_HACK_BRIDGE.writeFishCaught) {
        window.THTH_HACK_BRIDGE.writeFishCaught(Math.max(0, Number(state.totalCaught) || 0));
      }
    } catch (error) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})().catch(function (error) { console.error(error); });
