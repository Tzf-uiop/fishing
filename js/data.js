(function () {
  'use strict';

  const RARITY = {
    common: { label: '普通', className: 'common' },
    uncommon: { label: '少见', className: 'uncommon' },
    rare: { label: '稀有', className: 'rare' },
    legendary: { label: '传说', className: 'legendary' }
  };

  /*
   * 鱼的体重范围、身价与出现权重。
   * colors 同时用于湖面里的 2D 鱼和仓库/结算卡片里的 SVG 图标。
   */
  const SPECIES = [
    {
      id: 'crucian',
      name: '鲫鱼',
      min: 0.15,
      max: 1.2,
      base: 8,
      perKg: 10,
      spawn: 24,
      rarity: 'common',
      length: 1.0,
      heightRatio: 0.52,
      pattern: 'scales',
      colors: { body: '#86b694', belly: '#f1e8c4', fin: '#5e886c', accent: '#d8d79b' }
    },
    {
      id: 'carp',
      name: '鲤鱼',
      min: 0.7,
      max: 5.5,
      base: 12,
      perKg: 13,
      spawn: 16,
      rarity: 'common',
      length: 1.05,
      heightRatio: 0.5,
      pattern: 'scales',
      whiskers: true,
      colors: { body: '#cf9258', belly: '#f8e2b7', fin: '#a55f2e', accent: '#ffd08a' }
    },
    {
      id: 'grass',
      name: '草鱼',
      min: 1.2,
      max: 8,
      base: 14,
      perKg: 14,
      spawn: 10,
      rarity: 'common',
      length: 1.22,
      heightRatio: 0.4,
      pattern: 'plain',
      colors: { body: '#819a5b', belly: '#ebe3bf', fin: '#667a45', accent: '#a7b873' }
    },
    {
      id: 'perch',
      name: '鲈鱼',
      min: 0.5,
      max: 3.5,
      base: 16,
      perKg: 20,
      spawn: 13,
      rarity: 'uncommon',
      length: 1.05,
      heightRatio: 0.5,
      pattern: 'stripes',
      colors: { body: '#71998e', belly: '#eff2de', fin: '#4a7268', accent: '#a9c0ae' }
    },
    {
      id: 'trout',
      name: '鳟鱼',
      min: 0.4,
      max: 2.4,
      base: 18,
      perKg: 24,
      spawn: 9,
      rarity: 'uncommon',
      length: 1.15,
      heightRatio: 0.4,
      pattern: 'spots',
      colors: { body: '#b77e68', belly: '#f7e3cf', fin: '#8d5b45', accent: '#e6a083' }
    },
    {
      id: 'catfish',
      name: '鲶鱼',
      min: 1,
      max: 9,
      base: 12,
      perKg: 11,
      spawn: 7,
      rarity: 'common',
      length: 1.2,
      heightRatio: 0.36,
      pattern: 'spots',
      whiskers: true,
      colors: { body: '#746a59', belly: '#d9ceb7', fin: '#534b3f', accent: '#a99b82' }
    },
    {
      id: 'snakehead',
      name: '黑鱼',
      min: 0.8,
      max: 6,
      base: 16,
      perKg: 18,
      spawn: 7,
      rarity: 'uncommon',
      length: 1.18,
      heightRatio: 0.4,
      pattern: 'spots',
      colors: { body: '#43514b', belly: '#b9c0a5', fin: '#26322e', accent: '#7f8a69' }
    },
    {
      id: 'silvercarp',
      name: '白鲢',
      min: 1.5,
      max: 8,
      base: 10,
      perKg: 10,
      spawn: 6,
      rarity: 'common',
      length: 1.08,
      heightRatio: 0.52,
      pattern: 'scales',
      colors: { body: '#b8c9ca', belly: '#f4f6ef', fin: '#8da3a6', accent: '#e3e9e0' }
    },
    {
      id: 'topmouth',
      name: '翘嘴',
      min: 0.5,
      max: 5,
      base: 18,
      perKg: 22,
      spawn: 5,
      rarity: 'uncommon',
      length: 1.25,
      heightRatio: 0.34,
      pattern: 'plain',
      colors: { body: '#8ba8b6', belly: '#f4f4e6', fin: '#63808f', accent: '#d2dce2' }
    },
    {
      id: 'mandarin',
      name: '鳜鱼',
      min: 0.4,
      max: 2.8,
      base: 24,
      perKg: 36,
      spawn: 3,
      rarity: 'rare',
      length: 1.05,
      heightRatio: 0.48,
      pattern: 'stripes',
      colors: { body: '#b69c57', belly: '#f3e8c2', fin: '#7d6737', accent: '#6b5830' }
    },
    {
      id: 'blackcarp',
      name: '青鱼',
      min: 3,
      max: 16,
      base: 20,
      perKg: 16,
      spawn: 2,
      rarity: 'rare',
      length: 1.22,
      heightRatio: 0.42,
      pattern: 'scales',
      colors: { body: '#5d7280', belly: '#d8d9c9', fin: '#3d505c', accent: '#91a3ad' }
    },
    {
      id: 'koi',
      name: '锦鲤',
      min: 0.8,
      max: 6,
      base: 90,
      perKg: 50,
      spawn: 1.2,
      rarity: 'rare',
      length: 1.08,
      heightRatio: 0.5,
      pattern: 'koi',
      glow: '#ffd27a',
      colors: { body: '#f5f0e3', belly: '#fffaf0', fin: '#ef9b4b', accent: '#ea6b2c' }
    },
    {
      id: 'king',
      name: '金鳞湖王',
      min: 4,
      max: 12,
      base: 260,
      perKg: 90,
      spawn: 0.25,
      rarity: 'legendary',
      length: 1.18,
      heightRatio: 0.5,
      pattern: 'scales',
      glow: '#ffe07d',
      colors: { body: '#e8b23c', belly: '#fff3b8', fin: '#b77c17', accent: '#fff0a0' }
    },
    // 高价值鱼：出现权重远低于普通鱼，体型也更大，更难在黄区成功或在红区保住鱼线。
    {
      id: 'goldtrout',
      name: '金鳟',
      min: 1,
      max: 5,
      base: 220,
      perKg: 80,
      spawn: 0.85,
      rarity: 'rare',
      length: 1.16,
      heightRatio: 0.4,
      pattern: 'spots',
      glow: '#ffe08a',
      colors: { body: '#e7b647', belly: '#fff0be', fin: '#b57a24', accent: '#a4661d' }
    },
    {
      id: 'goldmandarin',
      name: '金背鳜',
      min: 1.2,
      max: 4.8,
      base: 200,
      perKg: 90,
      spawn: 0.55,
      rarity: 'rare',
      length: 1.06,
      heightRatio: 0.48,
      pattern: 'stripes',
      glow: '#ffd87a',
      colors: { body: '#d2a546', belly: '#fff2c2', fin: '#9e7124', accent: '#6b4b18' }
    },
    {
      id: 'whitesturgeon',
      name: '白玉鲟',
      min: 5,
      max: 14,
      base: 300,
      perKg: 75,
      spawn: 0.38,
      rarity: 'rare',
      length: 1.32,
      heightRatio: 0.36,
      pattern: 'scales',
      whiskers: true,
      glow: '#dcf5ff',
      colors: { body: '#c9dfe2', belly: '#fffdf2', fin: '#97b4bd', accent: '#7fa4ae' }
    },
    {
      id: 'kingsturgeon',
      name: '湖皇鲟',
      min: 10,
      max: 22,
      base: 650,
      perKg: 130,
      spawn: 0.16,
      rarity: 'legendary',
      length: 1.36,
      heightRatio: 0.37,
      pattern: 'scales',
      whiskers: true,
      glow: '#ffe07d',
      colors: { body: '#6b5640', belly: '#ffe4a0', fin: '#3a2d22', accent: '#ffd36b' }
    }
  ];

  const SPECIES_BY_ID = {};
  SPECIES.forEach(function (species) {
    SPECIES_BY_ID[species.id] = species;
  });

  /*
   * 三个可升级品类，每个都是 5 级。
   * cost 表示“升到下一级”的价格；最高级为 null。
   */
  const RODS = [
    {
      name: '青竹竿',
      green: 0,
      cost: 120,
      color: '#8f643f',
      accent: '#c99b65',
      desc: '村里老师傅削的青竹竿，轻巧顺手。'
    },
    {
      name: '玻纤竿',
      green: 4,
      cost: 300,
      color: '#2f8f9d',
      accent: '#7bc7c9',
      desc: '玻璃纤维竿身，弹性更好。'
    },
    {
      name: '碳素竿',
      green: 8,
      cost: 650,
      color: '#3d4a5c',
      accent: '#a5b4c4',
      desc: '轻量碳素材料，腰力十足。'
    },
    {
      name: '钛金竿',
      green: 12,
      cost: 1300,
      color: '#8c98a8',
      accent: '#e3eaf2',
      desc: '钛合金导环，控鱼更稳。'
    },
    {
      name: '龙纹竿',
      green: 16,
      cost: null,
      color: '#c9961f',
      accent: '#ffe08a',
      desc: '传闻中刻着龙纹的湖主专属竿。'
    }
  ];

  const LINES = [
    {
      name: '尼龙线组',
      green: 0,
      snapReduction: 0,
      cost: 90,
      color: '#8bb9c2',
      desc: '新手线组，鱼钩与鱼线都已绑好。',
      hookName: '普通鱼钩'
    },
    {
      name: '碳氟线组',
      green: 4,
      snapReduction: 0.035,
      cost: 240,
      color: '#6fa9c0',
      desc: '更耐磨的碳氟线，隐蔽性更好。',
      hookName: '锋刃鱼钩'
    },
    {
      name: '大力马线组',
      green: 8,
      snapReduction: 0.07,
      cost: 540,
      color: '#e4b84a',
      desc: '编织线组，拉力强劲。',
      hookName: '倒刺鱼钩'
    },
    {
      name: '钛丝线组',
      green: 12,
      snapReduction: 0.105,
      cost: 1100,
      color: '#c9d4e0',
      desc: '钛丝前导，大鱼也难以挣断。',
      hookName: '钛合金钩'
    },
    {
      name: '龙筋线组',
      green: 16,
      snapReduction: 0.14,
      cost: null,
      color: '#f6d36d',
      desc: '柔韧与强度兼备的传说线组。',
      hookName: '龙纹钩'
    }
  ];

  const BAITS = [
    {
      name: '蚯蚓',
      bite: 0.65,
      waitFactor: 1,
      packCost: 12,
      cost: 70,
      color: '#d18a63',
      desc: '最普通的鱼饵，鱼儿都爱尝一口。'
    },
    {
      name: '玉米粒',
      bite: 0.73,
      waitFactor: 0.92,
      packCost: 18,
      cost: 190,
      color: '#f5c84b',
      desc: '香甜的玉米粒，咬钩率更高。'
    },
    {
      name: '红虫',
      bite: 0.81,
      waitFactor: 0.84,
      packCost: 26,
      cost: 450,
      color: '#d35b4a',
      desc: '活蹦乱跳的红虫，鱼儿难以拒绝。'
    },
    {
      name: '秘制虾饵',
      bite: 0.89,
      waitFactor: 0.76,
      packCost: 36,
      cost: 950,
      color: '#e88462',
      desc: '渔具店老板的独门配方。'
    },
    {
      name: '龙涎香饵',
      bite: 0.96,
      waitFactor: 0.68,
      packCost: 50,
      cost: null,
      color: '#d9b25f',
      desc: '香气能传遍半个湖面，几乎没有鱼能忍住。'
    }
  ];

  const CONFIG = {
    SAVE_KEY: 'lakeFishingSaveV1',
    FISH_COUNT: 10,
    WHEEL: {
      baseGreen: 30,
      yellow: 20,
      spinSpeed: 600,
      spinUpMs: 420,
      minSpinMs: 650,
      stopTurns: 1
    },
    TIMING: {
      castMs: 900,
      reactionMs: 2800,
      postFailMs: 1100,
      yellowRevealMs: 850
    },
    BAIT_PACK_SIZE: 10,
    CHECKIN_REWARDS: [60, 80, 100, 130, 170, 220, 300],
    LEVEL_COUNT: 5,
    LINE_REPAIR_BASE: 10,
    LINE_REPAIR_PER_LEVEL: 8
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function fishValue(species, weight) {
    return Math.max(1, Math.round(species.base + species.perKg * weight));
  }

  function rollWeight(species) {
    const r = Math.random();
    // 多数鱼偏小，约 18% 的个体才有机会进入体重区间的上半段。
    const factor = r < 0.82
      ? Math.pow(r / 0.82, 2) * 0.65
      : 0.65 + Math.pow((r - 0.82) / 0.18, 0.85) * 0.35;
    const weight = species.min + (species.max - species.min) * factor;
    return Math.max(0.05, Math.round(weight * 100) / 100);
  }

  function formatWeight(weight) {
    const value = Number(weight) || 0;
    return value < 1 ? value.toFixed(2) + ' kg' : value.toFixed(1) + ' kg';
  }

  function formatCoins(value) {
    const number = Number(value) || 0;
    return Math.round(number).toLocaleString('zh-CN');
  }

  function percent(value) {
    return Math.round(value * 100) + '%';
  }

  function yellowChance(weight) {
    return clamp(0.95 - 0.06 * weight, 0.12, 0.93);
  }

  function lineSnapChance(weight, lineLevel) {
    const level = clamp(Number(lineLevel) || 1, 1, 5);
    return clamp(0.14 + 0.035 * weight - (level - 1) * 0.035, 0.05, 0.62);
  }

  function wheelShares(rodLevel, lineLevel) {
    const rod = RODS[clamp(Number(rodLevel) || 1, 1, 5) - 1];
    const line = LINES[clamp(Number(lineLevel) || 1, 1, 5) - 1];
    const green = CONFIG.WHEEL.baseGreen + rod.green + line.green;
    const yellow = CONFIG.WHEEL.yellow;
    return {
      green: green,
      yellow: yellow,
      red: 100 - green - yellow
    };
  }

  // 找到最重的鱼时用于计算断线风险区间。
  const MAX_FISH_WEIGHT = SPECIES.reduce(function (max, species) {
    return Math.max(max, species.max);
  }, 0);

  window.FISHING_DATA = {
    RARITY: RARITY,
    SPECIES: SPECIES,
    SPECIES_BY_ID: SPECIES_BY_ID,
    RODS: RODS,
    LINES: LINES,
    BAITS: BAITS,
    CONFIG: CONFIG,
    MAX_FISH_WEIGHT: MAX_FISH_WEIGHT,
    helpers: {
      clamp: clamp,
      fishValue: fishValue,
      rollWeight: rollWeight,
      formatWeight: formatWeight,
      formatCoins: formatCoins,
      percent: percent,
      yellowChance: yellowChance,
      lineSnapChance: lineSnapChance,
      wheelShares: wheelShares
    }
  };
})();
