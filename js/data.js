(function () {
  'use strict';

  const RARITY = {
    common: { label: '普通', className: 'common', wheelGreen: 0, wheelYellow: 0 },
    uncommon: { label: '少见', className: 'uncommon', wheelGreen: -2, wheelYellow: 1 },
    rare: { label: '稀有', className: 'rare', wheelGreen: -4, wheelYellow: 2 },
    legendary: { label: '传说', className: 'legendary', wheelGreen: -8, wheelYellow: 4 },
    mystery: { label: '神秘', className: 'mystery', wheelGreen: -12, wheelYellow: 6 }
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
      base: 220,
      perKg: 70,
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
      base: 520,
      perKg: 100,
      spawn: 0.16,
      rarity: 'legendary',
      length: 1.36,
      heightRatio: 0.37,
      pattern: 'scales',
      whiskers: true,
      glow: '#ffe07d',
      colors: { body: '#6b5640', belly: '#ffe4a0', fin: '#3a2d22', accent: '#ffd36b' }
    },
    // 神秘级：只会在星渊神域出现；在神秘鱼组内按 spawn 权重分配。
    {
      id: 'stardragon',
      name: '星渊龙鱼',
      min: 12,
      max: 30,
      base: 900,
      perKg: 160,
      spawn: 0.2,
      rarity: 'mystery',
      length: 1.38,
      heightRatio: 0.42,
      pattern: 'scales',
      whiskers: true,
      glow: '#b6a4ff',
      colors: { body: '#3f3a78', belly: '#ffe9b8', fin: '#26214f', accent: '#c9b8ff' }
    },
    {
      id: 'voidkun',
      name: '太虚古鲲',
      min: 25,
      max: 60,
      base: 1600,
      perKg: 220,
      spawn: 0.2,
      rarity: 'mystery',
      length: 1.42,
      heightRatio: 0.44,
      pattern: 'koi',
      glow: '#aef7ff',
      colors: { body: '#2f5a73', belly: '#e7fbff', fin: '#1b3a4d', accent: '#9fe8ff' }
    }
  ];

  const SPECIES_BY_ID = {};
  SPECIES.forEach(function (species) {
    SPECIES_BY_ID[species.id] = species;
  });

  /*
   * 三个可升级品类，每个都是 10 级。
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
      green: 2,
      cost: 300,
      color: '#2f8f9d',
      accent: '#7bc7c9',
      desc: '玻璃纤维竿身，弹性更好。'
    },
    {
      name: '碳素竿',
      green: 4,
      cost: 650,
      color: '#3d4a5c',
      accent: '#a5b4c4',
      desc: '轻量碳素材料，腰力十足。'
    },
    {
      name: '钛金竿',
      green: 6,
      cost: 1300,
      color: '#8c98a8',
      accent: '#e3eaf2',
      desc: '钛合金导环，控鱼更稳。'
    },
    {
      name: '龙纹竿',
      green: 8,
      cost: 2200,
      color: '#c9961f',
      accent: '#ffe08a',
      desc: '传闻中刻着龙纹的湖主专属竿。'
    },
    {
      name: '星陨竿',
      green: 10,
      cost: 3600,
      color: '#5b6476',
      accent: '#ffd98a',
      desc: '陨星铁锻成，竿身沉稳，控线有力。'
    },
    {
      name: '月华竿',
      green: 12,
      cost: 5600,
      color: '#6f8fb5',
      accent: '#d5ecff',
      desc: '月华沁入竿身，提竿更显从容。'
    },
    {
      name: '天穹竿',
      green: 14,
      cost: 8200,
      color: '#4a5896',
      accent: '#bccaff',
      desc: '以天穹为名，能承受深湖巨物的冲刺。'
    },
    {
      name: '太虚竿',
      green: 16,
      cost: 11800,
      color: '#5a3a8c',
      accent: '#e5d0ff',
      desc: '竿身仿佛半透明，能牵动湖水本身。'
    },
    {
      name: '湖神竿',
      green: 18,
      cost: null,
      color: '#c9961f',
      accent: '#fff0a0',
      desc: '湖神留下的神竿，绿区掌控已臻化境。'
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
      green: 2,
      snapReduction: 0.0175,
      cost: 240,
      color: '#6fa9c0',
      desc: '更耐磨的碳氟线，隐蔽性更好。',
      hookName: '锋刃鱼钩'
    },
    {
      name: '大力马线组',
      green: 4,
      snapReduction: 0.035,
      cost: 540,
      color: '#e4b84a',
      desc: '编织线组，拉力强劲。',
      hookName: '倒刺鱼钩'
    },
    {
      name: '钛丝线组',
      green: 6,
      snapReduction: 0.0525,
      cost: 1100,
      color: '#c9d4e0',
      desc: '钛丝前导，大鱼也难以挣断。',
      hookName: '钛合金钩'
    },
    {
      name: '龙筋线组',
      green: 8,
      snapReduction: 0.07,
      cost: 1900,
      color: '#f6d36d',
      desc: '柔韧与强度兼备的传说线组。',
      hookName: '龙纹钩'
    },
    {
      name: '星陨线组',
      green: 10,
      snapReduction: 0.0875,
      cost: 3200,
      color: '#7c8ea8',
      desc: '混入陨星粉末的线组，耐磨而强韧。',
      hookName: '陨星钩'
    },
    {
      name: '月华线组',
      green: 12,
      snapReduction: 0.105,
      cost: 5000,
      color: '#8ab4d6',
      desc: '月光凝成的丝线，能卸去大鱼的冲劲。',
      hookName: '月华钩'
    },
    {
      name: '天穹线组',
      green: 14,
      snapReduction: 0.1225,
      cost: 7400,
      color: '#5d78b8',
      desc: '拉力更强的天穹线组，专为深湖巨物准备。',
      hookName: '天穹钩'
    },
    {
      name: '太虚线组',
      green: 16,
      snapReduction: 0.14,
      cost: 10800,
      color: '#9f86d8',
      desc: '柔若无物的太虚丝线，断线风险极低。',
      hookName: '太虚钩'
    },
    {
      name: '湖神线组',
      green: 18,
      snapReduction: 0.1575,
      cost: null,
      color: '#f6d36d',
      desc: '湖神遗落的线组，几乎能护住每一次搏鱼。',
      hookName: '湖神钩'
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
      bite: 0.69,
      waitFactor: 0.96,
      packCost: 18,
      cost: 190,
      color: '#f5c84b',
      desc: '香甜的玉米粒，咬钩率更高。'
    },
    {
      name: '红虫',
      bite: 0.73,
      waitFactor: 0.92,
      packCost: 26,
      cost: 450,
      color: '#d35b4a',
      desc: '活蹦乱跳的红虫，鱼儿难以拒绝。'
    },
    {
      name: '秘制虾饵',
      bite: 0.77,
      waitFactor: 0.88,
      packCost: 36,
      cost: 950,
      color: '#e88462',
      desc: '渔具店老板的独门配方。'
    },
    {
      name: '龙涎香饵',
      bite: 0.805,
      waitFactor: 0.84,
      packCost: 50,
      cost: 1650,
      color: '#d9b25f',
      desc: '香气能传遍半个湖面，几乎没有鱼能忍住。'
    },
    {
      name: '夜光虾饵',
      bite: 0.84,
      waitFactor: 0.8,
      packCost: 68,
      cost: 2800,
      color: '#9ad7d0',
      desc: '夜里会发出微光的虾饵，鱼群难以抗拒。'
    },
    {
      name: '星屑香饵',
      bite: 0.875,
      waitFactor: 0.76,
      packCost: 90,
      cost: 4300,
      color: '#e8c76a',
      desc: '掺入星屑的香饵，香气能顺着水脉散开。'
    },
    {
      name: '月华秘饵',
      bite: 0.91,
      waitFactor: 0.72,
      packCost: 116,
      cost: 6500,
      color: '#c7a9f1',
      desc: '吸收月华的秘饵，咬钩又快又稳。'
    },
    {
      name: '天穹诱饵',
      bite: 0.945,
      waitFactor: 0.68,
      packCost: 146,
      cost: 9500,
      color: '#7fb8e8',
      desc: '香气直透深水的诱饵，几乎不愁没有鱼口。'
    },
    {
      name: '太虚神饵',
      bite: 0.98,
      waitFactor: 0.64,
      packCost: 180,
      cost: null,
      color: '#f6d36d',
      desc: '传说中的太虚神饵，几乎没有鱼能拒绝。'
    }
  ];

  const CONFIG = {
    SAVE_KEY: 'lakeFishingSaveV1',
    FISH_COUNT: 10,
    FISH_COUNT_MIN: 10,
    FISH_COUNT_MAX: 20,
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
    LOTTERY: {
      START_COST: 50,
      COST_MULTIPLIER: 2,
      GRAND_WEIGHT: 1,
      OTHER_WEIGHT: 100
    },
    LEVEL_COUNT: 10,
    LINE_REPAIR_BASE: 10,
    LINE_REPAIR_PER_LEVEL: 8
  };

  const SCENES = [
    {
      id: 'lake',
      name: '湖心垂钓',
      subtitle: '晴日湖面 · 经典垂钓',
      desc: '微风轻拂的晴日湖面，鱼群种类均衡，适合悠然下竿。',
      fee: 0,
      weightBoost: 1,
      excludeRarities: ['mystery'],
      weather: '晴 · 微风',
      theme: 'day'
    },
    {
      id: 'starlit',
      name: '星月秘境',
      subtitle: '星夜湖面 · 珍稀鱼群聚集',
      desc: '月光洒满湖面，稀有鱼出现占比提升到 40%、传说鱼 10%，鱼群体重也更高；支付一次入场费即可永久解锁。',
      fee: 2000,
      weightBoost: 1.35,
      rarityShares: { other: 0.5, rare: 0.4, legendary: 0.1, mystery: 0 },
      weather: '星夜 · 微风',
      theme: 'night'
    },
    {
      id: 'abyss',
      name: '星渊神域',
      subtitle: '星渊深处 · 神秘鱼群浮现',
      desc: '星渊深处的幽蓝秘境，稀有鱼占比 50%、传说鱼 20%、神秘鱼 5%，鱼群体重 ×2；支付一次 10000 金币即可永久进入。',
      fee: 10000,
      weightBoost: 2,
      rarityShares: { other: 0.25, rare: 0.5, legendary: 0.2, mystery: 0.05 },
      weather: '星渊 · 静水',
      theme: 'abyss'
    }
  ];

  const SCENE_BY_ID = {};
  SCENES.forEach(function (scene) {
    SCENE_BY_ID[scene.id] = scene;
  });

  // 5 套普通人物皮肤 + 2 套彩蛋隐藏皮肤 + 2 套抽奖限定高级皮肤。
  const CHARACTER_SKINS = [
    {
      id: 'straw',
      name: '青箬渔夫',
      desc: '斗笠、橘色背心与青色围巾，湖畔最经典的打扮。',
      hidden: false,
      price: 0,
      style: 'straw',
      glow: null,
      colors: {
        skin: '#f2c49b', skinShade: '#e3b184', hair: '#3d2b21',
        shirt: '#f4e3c1', vest: '#e27b3f', sleeve: '#f4e3c1', pants: '#274658', shoes: '#4b3629',
        belt: '#5a3e29', buckle: '#e9ba62', scarf: '#2f8b8f',
        hat: '#edc46c', hatStroke: '#b7893d', hatBand: '#c7563d',
        outline: 'rgba(70, 45, 30, 0.22)'
      }
    },
    {
      id: 'crimson',
      name: '赤霞侠客',
      desc: '红巾束发，赤色短褂，像一位浪迹湖上的侠客。',
      hidden: false,
      price: 180,
      style: 'bandana',
      glow: null,
      colors: {
        skin: '#efbf95', skinShade: '#dba87f', hair: '#2c211d',
        shirt: '#f4e6cd', vest: '#b63f38', sleeve: '#f4e6cd', pants: '#2d3544', shoes: '#3a2a22',
        belt: '#3b2a21', buckle: '#f2c96b', scarf: '#f0c96b',
        hat: '#c94537', hatStroke: '#8c2c25', hatBand: '#f2c96b',
        outline: 'rgba(70, 40, 30, 0.24)'
      }
    },
    {
      id: 'snow',
      name: '雪原旅人',
      desc: '蓝色兜帽外套配雪白毛领，来自北方的雪原旅人。',
      hidden: false,
      price: 280,
      style: 'hood',
      glow: null,
      colors: {
        skin: '#f5d0aa', skinShade: '#e2b58a', hair: '#6b4630',
        shirt: '#eef4f9', vest: '#3f6f9e', sleeve: '#3f6f9e', pants: '#33475b', shoes: '#4a3a2e',
        belt: '#5a4433', buckle: '#d9c08a', scarf: '#f7f2e8',
        hat: '#4e86b5', hatStroke: '#2f5f87', hatBand: '#f7f3ea',
        outline: 'rgba(42, 62, 82, 0.22)'
      }
    },
    {
      id: 'bamboo',
      name: '竹影童子',
      desc: '青竹斗笠与竹叶绿短褂，湖畔最机灵的小钓童。',
      hidden: false,
      price: 220,
      style: 'straw',
      glow: null,
      colors: {
        skin: '#f4c9a0', skinShade: '#e0b188', hair: '#3a2b20',
        shirt: '#f6e8c8', vest: '#4f8f60', sleeve: '#f6e8c8', pants: '#39564a', shoes: '#49382b',
        belt: '#5b3e29', buckle: '#e9ba62', scarf: '#f1cd70',
        hat: '#86b86b', hatStroke: '#4d774b', hatBand: '#e8c26a',
        outline: 'rgba(40, 65, 45, 0.22)'
      }
    },
    {
      id: 'tinker',
      name: '机巧钓师',
      desc: '皮帽、黄铜护目镜与工具马甲，把机械感带上小船。',
      hidden: false,
      price: 380,
      style: 'cap',
      glow: null,
      colors: {
        skin: '#edbe93', skinShade: '#d9a87e', hair: '#2a211b',
        shirt: '#2f7f86', vest: '#8a5a36', sleeve: '#2f7f86', pants: '#3a3230', shoes: '#2c2521',
        belt: '#4a3527', buckle: '#d9a441', scarf: '#e3b23c',
        hat: '#6b4a2e', hatStroke: '#3f2a1a', hatBand: '#d9a441',
        lens: '#9fe6e6', frame: '#d9a441', outline: 'rgba(55, 38, 25, 0.24)'
      }
    },
    {
      id: 'celestial',
      name: '星辉钓仙',
      desc: '以月光为衣、星屑为饰的钓仙，只在彩蛋中出现。',
      hidden: true,
      secret: 'audio',
      hint: '音量键完成 3 轮「关闭 → 开启」后解锁。',
      style: 'crescent',
      glow: '#bfeaff',
      colors: {
        skin: '#f7dcc2', skinShade: '#e8c3a3', hair: '#e8efff',
        shirt: '#eaf7ff', vest: '#9fc7e8', sleeve: '#eaf7ff', pants: '#d7e8f4', shoes: '#c0d8e8',
        belt: '#b9d6eb', buckle: '#fff2b0', scarf: '#ffe9a8',
        hat: '#fff2b8', hatStroke: '#bda96a', hatBand: '#a7e8ff',
        star: '#fff6c8', outline: 'rgba(80, 120, 150, 0.2)'
      }
    },
    {
      id: 'steve',
      name: '史蒂夫',
      desc: '来自《我的世界》的史蒂夫，蓝绿色短袖、深蓝长裤和一张方方的脸。与「橡木船」同时装备时，鱼竿会变成《我的世界》鱼竿。',
      hidden: true,
      secret: 'minecraft',
      hint: '鱼群数量连续拉到最低、最高 3 次后解锁。',
      style: 'steve',
      glow: null,
      colors: {
        skin: '#b98a6c', skinShade: '#a47659', hair: '#3c2a1b',
        shirt: '#59b6c7', vest: '#59b6c7', sleeve: '#59b6c7', pants: '#3f4f9e', shoes: '#595959',
        belt: '#4c9ca9', buckle: '#59b6c7', scarf: '#59b6c7',
        hat: '#3c2a1b', hatStroke: '#2b1d12', hatBand: '#59b6c7',
        eyeWhite: '#e9eef0', pupil: '#4e6f9c', mouth: '#7a513c',
        outline: 'rgba(24, 34, 42, 0.5)'
      }
    },
    {
      id: 'dragoness',
      name: '沧溟龙女',
      desc: '抽奖限定大奖：龙角星冠、流光鳞衣与潮汐披帛，细节比普通皮肤更加华丽。',
      hidden: false,
      lottery: true,
      price: 0,
      style: 'dragon',
      glow: '#7fe8ff',
      colors: {
        skin: '#f8dec8', skinShade: '#e6bca3', hair: '#d7ecff',
        shirt: '#f0fbff', vest: '#1e6b87', sleeve: '#f0fbff', pants: '#16374f', shoes: '#0a2538',
        belt: '#e6b85d', buckle: '#69f0ff', scarf: '#8deeff',
        hat: '#ffe9a8', hatStroke: '#b8873f', hatBand: '#65efff',
        crown: '#ffe6a4', crownStroke: '#b7842e', gem: '#6ef3ff', scale: '#64dbe8',
        ribbon: '#6de8ff', outline: 'rgba(18, 70, 92, 0.25)'
      }
    },
    {
      id: 'crimsondragoness',
      name: '赤霄龙女',
      desc: '抽奖限定大奖：赤金龙冠、暗红鳞衣与烬火披帛，以暗红与鎏金为主，细节比普通皮肤更加华丽。',
      hidden: false,
      lottery: true,
      price: 0,
      style: 'dragon',
      glow: '#ff927d',
      colors: {
        skin: '#f6d4c0', skinShade: '#e3b49e', hair: '#f4ddd7',
        shirt: '#7b1722', vest: '#2c0b12', sleeve: '#7b1722', pants: '#240a10', shoes: '#16080c',
        belt: '#d9a441', buckle: '#ffb34d', scarf: '#c22a32',
        hat: '#ffd77e', hatStroke: '#9a5a1c', hatBand: '#ffb24a',
        crown: '#ffd88a', crownStroke: '#9b5f1c', gem: '#ffb24a', scale: '#df5a4b',
        ribbon: '#8f1723', outline: 'rgba(70, 16, 26, 0.28)'
      }
    },
    {
      id: 'hacker',
      name: '骇客',
      desc: '介绍页入侵限定：黑色连帽衫、荧光终端带和一圈代码雨。',
      hidden: false,
      rewardOnly: true,
      price: 0,
      style: 'hood',
      glow: '#39ff8c',
      codeEffect: true,
      colors: {
        skin: '#efd7c3', skinShade: '#d3b7a3', hair: '#17211d',
        shirt: '#0a1712', vest: '#123a2a', sleeve: '#0a1712', pants: '#08110e', shoes: '#050c09',
        belt: '#1e4c3c', buckle: '#39ff8c', scarf: '#39ff8c',
        hat: '#0b1914', hatStroke: '#2f6c52', hatBand: '#39ff8c',
        outline: 'rgba(5, 22, 15, 0.35)'
      }
    }
  ];

  const CHARACTER_SKIN_BY_ID = {};
  CHARACTER_SKINS.forEach(function (skin) {
    CHARACTER_SKIN_BY_ID[skin.id] = skin;
  });

  // 5 套普通小船皮肤 + 2 套彩蛋隐藏皮肤 + 1 套抽奖限定高级皮肤。
  const BOAT_SKINS = [
    {
      id: 'wood',
      name: '原木小舟',
      desc: '一块原木挖成的小舟，船头挂着暖黄的小灯。',
      hidden: false,
      price: 0,
      style: 'wood',
      glow: null,
      colors: {
        hullTop: '#a87143', hullMid: '#8a5832', hullBottom: '#643a22',
        hullStroke: '#4e2f1c', rim: '#d4a066', rimStroke: 'rgba(80, 46, 24, 0.55)',
        plank: 'rgba(72, 42, 25, 0.35)', lantern: '#ffd77e', lanternStroke: 'rgba(79, 52, 34, 0.7)',
        bucket: '#d7b37e', bucketStroke: 'rgba(83, 53, 31, 0.6)', accent: '#d4a066', detail: '#f0dca6'
      }
    },
    {
      id: 'crimson',
      name: '朱漆画舫',
      desc: '朱红漆面配描金船舷，船头悬着一盏小红灯笼。',
      hidden: false,
      price: 240,
      style: 'crimson',
      glow: null,
      colors: {
        hullTop: '#c94c40', hullMid: '#a43831', hullBottom: '#782723',
        hullStroke: '#5a1a19', rim: '#ecc06a', rimStroke: 'rgba(90, 45, 20, 0.6)',
        plank: 'rgba(90, 30, 22, 0.35)', lantern: '#ff6b5a', lanternStroke: 'rgba(90, 27, 23, 0.75)',
        bucket: '#d6a75f', bucketStroke: 'rgba(80, 45, 25, 0.55)', accent: '#f3c969', detail: '#ffe9a3'
      }
    },
    {
      id: 'bamboo',
      name: '青竹筏',
      desc: '青竹用麻绳扎成的筏子，轻巧又接地气。',
      hidden: false,
      price: 180,
      style: 'bamboo',
      glow: null,
      colors: {
        hullTop: '#8fbd62', hullMid: '#6f9e4b', hullBottom: '#4b7734',
        hullStroke: '#365628', rim: '#e2c88f', rimStroke: 'rgba(90, 70, 35, 0.65)',
        plank: 'rgba(62, 95, 42, 0.4)', lantern: '#ffe28c', lanternStroke: 'rgba(70, 55, 25, 0.65)',
        bucket: '#c9a86a', bucketStroke: 'rgba(80, 58, 30, 0.55)', accent: '#d7b06a', detail: '#f0dca6'
      }
    },
    {
      id: 'frost',
      name: '霜雪独木舟',
      desc: '霜白的船身和浅蓝船舷，船头堆着一小捧不化的雪。',
      hidden: false,
      price: 320,
      style: 'frost',
      glow: null,
      colors: {
        hullTop: '#e8f2f6', hullMid: '#bcd5e3', hullBottom: '#8bafc6',
        hullStroke: '#4e728d', rim: '#7ea6c2', rimStroke: 'rgba(42, 77, 102, 0.6)',
        plank: 'rgba(86, 119, 143, 0.28)', lantern: '#ffe9a8', lanternStroke: 'rgba(74, 96, 117, 0.7)',
        bucket: '#dfeaf0', bucketStroke: 'rgba(83, 111, 131, 0.55)', accent: '#ffffff', detail: '#f7fbff'
      }
    },
    {
      id: 'steam',
      name: '蒸汽小艇',
      desc: '黄铜包边的铁壳小艇，小烟囱咕嘟咕嘟冒着蒸汽。',
      hidden: false,
      price: 460,
      style: 'steam',
      glow: null,
      colors: {
        hullTop: '#6c7682', hullMid: '#4a5561', hullBottom: '#303944',
        hullStroke: '#1e262f', rim: '#d6a74e', rimStroke: 'rgba(30, 35, 40, 0.7)',
        plank: 'rgba(28, 35, 43, 0.4)', lantern: '#ffdf85', lanternStroke: 'rgba(30, 30, 35, 0.75)',
        bucket: '#b88e4f', bucketStroke: 'rgba(40, 32, 20, 0.6)', accent: '#e3b35b', detail: '#f4d58a'
      }
    },
    {
      id: 'moon',
      name: '月华星舟',
      desc: '以星辉为灯、月牙为饰的神舟，船身像盛着一小片夜空。',
      hidden: true,
      secret: 'audio',
      hint: '音量键完成 3 轮「关闭 → 开启」后解锁。',
      style: 'moon',
      glow: '#7fd8ff',
      colors: {
        hullTop: '#263c63', hullMid: '#15284a', hullBottom: '#0a1730',
        hullStroke: '#3f6696', rim: '#bfe8ff', rimStroke: 'rgba(158, 220, 255, 0.55)',
        plank: 'rgba(120, 180, 255, 0.18)', lantern: '#fff1b8', lanternStroke: 'rgba(180, 220, 255, 0.75)',
        bucket: '#7f9ec5', bucketStroke: 'rgba(140, 188, 235, 0.55)', accent: '#ffe59a', detail: '#d8f4ff'
      }
    },
    {
      id: 'oakboat',
      name: '橡木船',
      desc: '《我的世界》里的橡木船，用一块块橡木木板拼成。与「史蒂夫」同时装备时，鱼竿会变成《我的世界》鱼竿。',
      hidden: true,
      secret: 'minecraft',
      hint: '鱼群数量连续拉到最低、最高 3 次后解锁。',
      style: 'oakboat',
      glow: null,
      colors: {
        hullTop: '#b98853', hullMid: '#98703f', hullBottom: '#765230', hullStroke: '#5c3c22',
        rim: '#c99b62', rimStroke: 'rgba(80, 46, 24, 0.6)', inner: '#6e4a2b',
        plank: 'rgba(75, 45, 22, 0.42)', highlight: '#d8ad73', accent: '#c99b62', detail: '#e6c08a',
        lantern: '#ffd77e', lanternStroke: 'rgba(79, 52, 34, 0.7)', bucket: '#d7b37e', bucketStroke: 'rgba(83, 53, 31, 0.6)'
      }
    },
    {
      id: 'dragonboat',
      name: '琉璃龙舟',
      desc: '抽奖限定大奖：龙首船头、琉璃鳞甲与星辉龙珠，船身比普通小船更加精细。',
      hidden: false,
      lottery: true,
      price: 0,
      style: 'dragon',
      glow: '#6de8ff',
      colors: {
        hullTop: '#2e80a8', hullMid: '#1a527c', hullBottom: '#0c2f55',
        hullStroke: '#061f3b', rim: '#f5d67c', rimStroke: 'rgba(245, 214, 124, 0.72)',
        plank: 'rgba(120, 190, 255, 0.18)', lantern: '#c8fbff', lanternStroke: 'rgba(140, 225, 255, 0.85)',
        bucket: '#356f92', bucketStroke: 'rgba(20, 60, 90, 0.6)', accent: '#ffe28a', detail: '#d9fbff',
        scale: '#6ce4ff', gem: '#ffd36e', sail: '#cdefff'
      }
    },
    {
      id: 'hackerboat',
      name: '骇客终端',
      desc: '介绍页入侵限定：深绿终端艇身、荧光边框和小天线，船边会落下代码雨。',
      hidden: false,
      rewardOnly: true,
      price: 0,
      style: 'steam',
      glow: '#39ff8c',
      codeEffect: true,
      colors: {
        hullTop: '#1c4233', hullMid: '#0c241b', hullBottom: '#05110c',
        hullStroke: '#030b08', rim: '#39ff8c', rimStroke: 'rgba(57, 255, 140, 0.72)',
        plank: 'rgba(57, 255, 140, 0.12)', lantern: '#baffd5', lanternStroke: 'rgba(57, 255, 140, 0.78)',
        bucket: '#2f6b54', bucketStroke: 'rgba(15, 60, 42, 0.7)', accent: '#39ff8c', detail: '#d4ffe6'
      }
    }
  ];

  const BOAT_SKIN_BY_ID = {};
  BOAT_SKINS.forEach(function (skin) {
    BOAT_SKIN_BY_ID[skin.id] = skin;
  });

  // 幸运抽奖：共 8 件奖品，不放回抽取。
  const LOTTERY_PRIZES = [
    {
      id: 'lottery-dragoness',
      type: 'skin',
      skinKind: 'character',
      skinId: 'dragoness',
      name: '沧溟龙女',
      tag: '大奖 · 高级人物皮肤',
      desc: '龙角星冠、流光鳞衣与潮汐披帛，抽中后自动换上并永久拥有。',
      grand: true
    },
    {
      id: 'lottery-dragonboat',
      type: 'skin',
      skinKind: 'boat',
      skinId: 'dragonboat',
      name: '琉璃龙舟',
      tag: '大奖 · 高级小船皮肤',
      desc: '龙首船头、琉璃鳞甲与星辉龙珠，抽中后自动换上并永久拥有。',
      grand: true
    },
    {
      id: 'lottery-crimsondragoness',
      type: 'skin',
      skinKind: 'character',
      skinId: 'crimsondragoness',
      name: '赤霄龙女',
      tag: '大奖 · 高级人物皮肤',
      desc: '赤金龙冠、暗红鳞衣与烬火披帛，抽中后自动换上并永久拥有。',
      grand: true
    },
    {
      id: 'lottery-coins-300',
      type: 'coins',
      amount: 300,
      name: '金币 × 300',
      tag: '金币红包',
      desc: '300 金币立刻到账。',
      grand: false
    },
    {
      id: 'lottery-coins-600',
      type: 'coins',
      amount: 600,
      name: '金币 × 600',
      tag: '金币红包',
      desc: '600 金币立刻到账。',
      grand: false
    },
    {
      id: 'lottery-coins-1200',
      type: 'coins',
      amount: 1200,
      name: '金币 × 1,200',
      tag: '金币红包',
      desc: '1,200 金币立刻到账。',
      grand: false
    },
    {
      id: 'lottery-bait-30',
      type: 'bait',
      amount: 30,
      name: '鱼饵 × 30',
      tag: '鱼饵补给',
      desc: '30 个鱼饵立刻加入背包。',
      grand: false
    },
    {
      id: 'lottery-bait-60',
      type: 'bait',
      amount: 60,
      name: '鱼饵 × 60',
      tag: '鱼饵补给',
      desc: '60 个鱼饵立刻加入背包。',
      grand: false
    }
  ];

  // 成就：按类别分组，达成条件由 game.js 根据存档计算。
  const ACHIEVEMENT_CATEGORIES = [
    {
      id: 'growth',
      title: '垂钓成长',
      hint: '累计上鱼数量，见证每一次收获'
    },
    {
      id: 'rarity',
      title: '稀有收集',
      hint: '至少钓上一条对应稀有度的鱼'
    },
    {
      id: 'challenge',
      title: '目标挑战',
      hint: '财富与装备的长期目标'
    }
  ];

  const ACHIEVEMENTS = [
    { id: 'catch-1', category: 'growth', title: '初尝鱼获', desc: '累计钓上 1 条鱼', metric: 'totalCaught', target: 1, icon: 'rod' },
    { id: 'catch-5', category: 'growth', title: '渐入佳境', desc: '累计钓上 5 条鱼', metric: 'totalCaught', target: 5, icon: 'rod' },
    { id: 'catch-10', category: 'growth', title: '小有名气', desc: '累计钓上 10 条鱼', metric: 'totalCaught', target: 10, icon: 'rod' },
    { id: 'catch-30', category: 'growth', title: '垂钓好手', desc: '累计钓上 30 条鱼', metric: 'totalCaught', target: 30, icon: 'rod' },
    { id: 'catch-50', category: 'growth', title: '湖中名家', desc: '累计钓上 50 条鱼', metric: 'totalCaught', target: 50, icon: 'rod' },
    { id: 'catch-100', category: 'growth', title: '百鱼斩', desc: '累计钓上 100 条鱼', metric: 'totalCaught', target: 100, icon: 'rod' },
    { id: 'rarity-common', category: 'rarity', title: '初识普通', desc: '钓上 1 条普通鱼', metric: 'rarity', rarity: 'common', target: 1, icon: 'almanac' },
    { id: 'rarity-uncommon', category: 'rarity', title: '少见之喜', desc: '钓上 1 条少见鱼', metric: 'rarity', rarity: 'uncommon', target: 1, icon: 'almanac' },
    { id: 'rarity-rare', category: 'rarity', title: '稀有猎手', desc: '钓上 1 条稀有鱼', metric: 'rarity', rarity: 'rare', target: 1, icon: 'almanac' },
    { id: 'rarity-legendary', category: 'rarity', title: '传说之证', desc: '钓上 1 条传说鱼', metric: 'rarity', rarity: 'legendary', target: 1, icon: 'almanac' },
    { id: 'rarity-mystery', category: 'rarity', title: '神秘邂逅', desc: '钓上 1 条神秘鱼', metric: 'rarity', rarity: 'mystery', target: 1, icon: 'almanac' },
    { id: 'coins-50000', category: 'challenge', title: '金币大亨', desc: '拥有高于 50,000 金币', metric: 'coins', target: 50001, icon: 'coin' },
    { id: 'gear-max', category: 'challenge', title: '装备齐全', desc: '鱼竿、鱼线 / 鱼钩和鱼饵全部升至 10 级', metric: 'gearMaxed', target: 3, level: CONFIG.LEVEL_COUNT, icon: 'shop' }
  ];

  // 人物像素图：所有皮肤共用一套像素骨架，再用颜色和头部装饰区分。
  function characterPixelSprite(skin) {
    const C = skin.colors;
    const style = skin.style;
    const width = 20;
    const height = 34;
    const body = [];
    const arm = [];
    const add = function (x, y, w, h, color, opacity) {
      body.push({ x: x, y: y, w: w, h: h, color: color, opacity: opacity == null ? 1 : opacity });
    };
    const addArm = function (x, y, w, h, color, opacity) {
      arm.push({ x: x, y: y, w: w, h: h, color: color, opacity: opacity == null ? 1 : opacity });
    };
    const addArmLine = function (x0, y0, x1, y1, color, thickness, opacity) {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      const offset = Math.floor(thickness / 2);
      for (let i = 0; i <= steps; i += 1) {
        const x = Math.round(x0 + ((x1 - x0) * i) / steps);
        const y = Math.round(y0 + ((y1 - y0) * i) / steps);
        addArm(x - offset, y - offset, thickness, thickness, color, opacity);
      }
    };

    // 披帛、长发等位于身体后方的像素。
    if (style === 'dragon') {
      add(0, 15, 2, 17, C.ribbon, 0.84);
      add(14, 15, 2, 17, C.ribbon, 0.84);
      add(0, 31, 3, 1, C.crown, 0.9);
      add(14, 31, 3, 1, C.crown, 0.9);
      add(1, 13, 12, 1, C.gem, 0.34);
    } else if (style === 'crescent') {
      add(2, 7, 2, 8, C.hair, 0.9);
      add(12, 7, 2, 8, C.hair, 0.9);
    }

    // 非持竿手臂。
    add(0, 16, 2, 9, C.outline, 0.55);
    add(1, 17, 1, 6, C.sleeve);
    add(1, 23, 1, 2, C.skin);

    // 腿和鞋。
    add(3, 26, 4, 8, C.outline, 0.55);
    add(8, 26, 4, 8, C.outline, 0.55);
    add(4, 27, 2, 6, C.pants);
    add(9, 27, 2, 6, C.pants);
    add(3, 32, 4, 2, C.outline, 0.55);
    add(8, 32, 4, 2, C.outline, 0.55);
    add(4, 32, 3, 2, C.shoes);
    add(9, 32, 3, 2, C.shoes);

    // 身体、背心和腰带。
    add(2, 13, 12, 14, C.outline, 0.55);
    add(3, 14, 10, 11, C.shirt);
    if (style === 'steve') {
      // 史蒂夫没有背心、腰带和围巾，只保留纯色短袖。
      add(3, 23, 10, 1, C.outline, 0.1);
      add(4, 18, 1, 4, C.outline, 0.12);
      add(11, 18, 1, 4, C.outline, 0.12);
    } else {
      add(3, 15, 10, 8, C.vest);
      add(3, 23, 10, 1, C.belt);
      add(7, 22, 2, 2, C.buckle);
      add(4, 18, 1, 4, C.outline, 0.14);
      add(11, 18, 1, 4, C.outline, 0.14);

      // 围巾。
      add(3, 13, 10, 2, C.scarf);
      add(2, 14, 1, 4, C.scarf);
    }

    // 头部。
    add(3, 4, 10, 11, C.outline, 0.55);
    add(4, 6, 8, 8, C.skin);
    add(3, 9, 1, 2, C.skinShade);
    add(12, 10, 1, 2, C.skinShade);
    add(4, 5, 8, 3, C.hair);
    add(4, 8, 1, 2, C.hair);
    add(11, 8, 1, 2, C.hair);
    add(7, 13, 2, 2, C.skinShade);

    // 头部装饰。
    if (style === 'straw') {
      add(0, 4, 16, 3, C.hatStroke, 0.72);
      add(1, 5, 14, 1, C.hat);
      add(4, 1, 8, 4, C.hatStroke, 0.72);
      add(5, 2, 6, 2, C.hat);
      add(5, 4, 6, 1, C.hatBand);
      add(7, 3, 2, 1, C.hatStroke, 0.28);
      if (skin.id === 'bamboo') {
        add(10, 2, 2, 1, C.vest, 0.95);
        add(11, 1, 2, 1, C.vest, 0.95);
      }
    } else if (style === 'bandana') {
      add(3, 5, 10, 2, C.hat);
      add(2, 6, 2, 2, C.hat);
      add(1, 8, 1, 3, C.hat);
      add(2, 10, 1, 2, C.hatStroke, 0.7);
      add(4, 5, 8, 1, C.hatStroke, 0.35);
    } else if (style === 'hood') {
      add(2, 3, 12, 12, C.hatStroke, 0.72);
      add(3, 4, 10, 10, C.hat);
      add(5, 7, 6, 6, C.skin);
      add(5, 5, 6, 2, C.hair);
      add(3, 5, 1, 7, C.hatBand, 0.85);
      add(12, 5, 1, 7, C.hatBand, 0.85);
      add(4, 4, 8, 1, C.hatBand, 0.85);
    } else if (style === 'cap') {
      add(3, 1, 10, 7, C.hatStroke, 0.72);
      add(4, 2, 8, 5, C.hat);
      add(8, 5, 7, 3, C.hatStroke, 0.72);
      add(8, 6, 6, 1, C.hat);
      add(4, 5, 8, 1, C.hatBand);
      add(5, 5, 2, 2, C.frame);
      add(9, 5, 2, 2, C.frame);
      add(6, 6, 1, 1, C.lens);
      add(10, 6, 1, 1, C.lens);
    } else if (style === 'crescent') {
      add(4, 6, 8, 1, C.hatBand);
      add(1, 3, 2, 6, C.hat);
      add(2, 2, 2, 1, C.hat);
      add(2, 9, 2, 1, C.hat);
      add(0, 5, 1, 2, C.hat);
      add(12, 4, 1, 1, C.star);
      add(3, 0, 1, 1, C.star);
      add(13, 11, 1, 1, C.star);
      add(0, 12, 1, 1, C.star);
    } else if (style === 'dragon') {
      add(1, 0, 2, 6, C.crown);
      add(13, 0, 2, 6, C.crown);
      add(0, 0, 1, 2, C.crown);
      add(15, 0, 1, 2, C.crown);
      add(3, 2, 10, 4, C.crownStroke, 0.8);
      add(4, 3, 8, 2, C.crown);
      add(4, 1, 2, 2, C.crown);
      add(7, 0, 2, 3, C.crown);
      add(10, 1, 2, 2, C.crown);
      add(7, 4, 2, 1, C.gem);
      add(2, 9, 1, 1, C.gem);
      add(13, 9, 1, 1, C.gem);
      add(3, 15, 2, 2, C.scale);
      add(11, 15, 2, 2, C.scale);
      add(7, 19, 2, 2, C.gem);
    }

    if (skin.beard) {
      add(5, 12, 4, 2, C.hair, 0.95);
      add(6, 14, 2, 1, C.hair, 0.95);
    }

    // 五官。
    if (style === 'steve') {
      add(5, 9, 2, 2, C.eyeWhite);
      add(6, 10, 1, 1, C.pupil);
      add(9, 9, 2, 2, C.eyeWhite);
      add(10, 10, 1, 1, C.pupil);
      add(8, 12, 2, 1, C.mouth);
    } else {
      add(8, 9, 1, 2, '#26312f');
      add(10, 9, 1, 2, '#26312f');
      add(9, 12, 2, 1, '#9e5b3f');
      add(11, 11, 1, 1, 'rgba(232, 115, 87, 0.34)');
    }

    // 持竿手臂：肩 → 手，最终会在鱼竿之后绘制。
    addArmLine(10, 17, 16, 20, C.outline, 4, 0.55);
    addArmLine(10, 17, 16, 20, C.sleeve, 2, 1);
    addArm(15, 19, 3, 3, C.outline, 0.55);
    addArm(16, 20, 2, 2, C.skin);

    return { width: width, height: height, body: body, arm: arm };
  }

  // 剧情模式：老渔夫与湖心旧事。
  const STORY_NPC = {
    id: 'story-fisher',
    name: '老渔夫 · 阿澜',
    style: 'straw',
    glow: null,
    beard: true,
    colors: {
      skin: '#d9ad82', skinShade: '#c8976d', hair: '#e8e0cf',
      shirt: '#e6d4aa', vest: '#5a7c68', sleeve: '#e6d4aa', pants: '#3c4b49', shoes: '#3c2e23',
      belt: '#5a4030', buckle: '#c9a558', scarf: '#7f9e83',
      hat: '#caa96c', hatStroke: '#8d6a37', hatBand: '#7b5136',
      outline: 'rgba(48, 33, 22, 0.34)'
    }
  };

  const LIMITED_ROD = {
    id: 'star-tide-rod',
    name: '星汐古竿',
    tag: '剧情限定',
    desc: '老渔夫阿澜用星汐碎片修好的古竿。装备后绿区额外 +4%，并会随鱼竿等级一起成长。',
    greenBonus: 4,
    color: '#e7cf94',
    accent: '#92f5ff',
    glow: '#8ff5ff',
    reel: '#40576a'
  };

  const STORY_CHAPTERS = [
    {
      label: '第一章',
      title: '湖边的旧钓者',
      summary: '湖心起雾的傍晚，你在老码头遇见一位守着旧鱼竿的老人。',
      dialogue: [
        { speaker: '老渔夫', text: '你又来了。湖面看着平静，底下可热闹得很。' },
        { speaker: '你', text: '我在等一条值得记住的鱼。' },
        { speaker: '老渔夫', text: '那就先下竿吧。每一尾鱼，都是湖写给你的回信。' }
      ],
      objective: { kind: 'totalCaught', target: 1, label: '累计上鱼', unit: '条' }
    },
    {
      label: '第二章',
      title: '浮漂的回声',
      summary: '浮漂轻颤，老人讲起一根丢失多年的鱼竿。',
      dialogue: [
        { speaker: '老渔夫', text: '看见浮漂底下那圈涟漪了吗？湖在数你的耐心。' },
        { speaker: '你', text: '你以前也在这里钓过？' },
        { speaker: '老渔夫', text: '钓过。还弄丢过一根很重的竿。' }
      ],
      objective: { kind: 'totalCaught', target: 5, label: '累计上鱼', unit: '条' }
    },
    {
      label: '第三章',
      title: '月光的鳞片',
      summary: '月色落在湖面，稀有鱼的鳞片像星屑一样闪光。',
      dialogue: [
        { speaker: '老渔夫', text: '月光落在水面上时，稀有的鱼会带着星鳞浮上来。' },
        { speaker: '你', text: '星鳞？' },
        { speaker: '老渔夫', text: '那是星汐古竿的碎片。它不属于湖神，也不属于我。' }
      ],
      objective: { kind: 'rarityAtLeast', rarity: 'rare', target: 1, label: '稀有及以上鱼获', unit: '条' }
    },
    {
      label: '第四章',
      title: '沉睡的星汐',
      summary: '旧竿还缺最后一节。老人让你继续感受湖水的呼吸。',
      dialogue: [
        { speaker: '老渔夫', text: '碎片在等你。再钓一阵，让湖记住你的手感。' },
        { speaker: '你', text: '然后呢？' },
        { speaker: '老渔夫', text: '然后，把该还的东西还给它。' }
      ],
      objective: { kind: 'totalCaught', target: 20, label: '累计上鱼', unit: '条' }
    },
    {
      label: '第五章',
      title: '归潮',
      summary: '潮声漫过木码头，修好的古竿在晨光里轻轻发亮。',
      dialogue: [
        { speaker: '老渔夫', text: '星汐古竿已经修好了。拿着它，这是湖心旧事里只属于你的限定鱼竿。' },
        { speaker: '你', text: '它为什么一直等着我？' },
        { speaker: '老渔夫', text: '因为湖心旧事，总要有个人接着讲下去。' }
      ],
      objective: null,
      reward: 'limitedRod'
    },
    {
      label: '第六章',
      title: '潮声再起',
      summary: '归潮之后，星汐古竿在夜里发出清越的共鸣。湖心似乎还有未说完的故事。',
      dialogue: [
        { speaker: '老渔夫', text: '听见了吗？星汐古竿在夜里轻轻作响。' },
        { speaker: '你', text: '它在指路？' },
        { speaker: '老渔夫', text: '它在找一条记得星潮的鱼。去钓一条传说鱼吧，湖会给你回应。' }
      ],
      objective: { kind: 'rarityAtLeast', rarity: 'legendary', target: 1, label: '传说及以上鱼获', unit: '条' }
    },
    {
      label: '第七章',
      title: '星渊的门',
      summary: '传说鱼的鳞光在竿尖凝成一线，指向星渊深处。',
      dialogue: [
        { speaker: '老渔夫', text: '这光……是星渊的回声。门还开着。' },
        { speaker: '你', text: '星渊神域？' },
        { speaker: '老渔夫', text: '攒够金币，去把那扇门打开。看过更深的水，湖心才会把下一封信交给你。' }
      ],
      objective: { kind: 'sceneUnlocked', sceneId: 'abyss', target: 1, label: '解锁「星渊神域」', unit: '处' }
    },
    {
      label: '终章',
      title: '湖心的下一封信',
      summary: '星渊的回声渐渐平息，湖面浮起一封没有署名的信。',
      dialogue: [
        { speaker: '老渔夫', text: '你听，湖心在回信了。' },
        { speaker: '你', text: '这一次，它会写下什么？' },
        { speaker: '老渔夫', text: '不管写什么，总有人愿意读下去。湖心的下一封信，就交给你了。' }
      ],
      objective: null
    }
  ];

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
    const level = clamp(Number(lineLevel) || 1, 1, CONFIG.LEVEL_COUNT);
    const line = LINES[level - 1] || LINES[0];
    return clamp(0.14 + 0.035 * weight - line.snapReduction, 0.05, 0.62);
  }

  function wheelShares(rodLevel, lineLevel, rarityKey, rodBonus) {
    const rod = RODS[clamp(Number(rodLevel) || 1, 1, CONFIG.LEVEL_COUNT) - 1];
    const line = LINES[clamp(Number(lineLevel) || 1, 1, CONFIG.LEVEL_COUNT) - 1];
    const rarity = RARITY[rarityKey] || RARITY.common;
    const green = clamp(CONFIG.WHEEL.baseGreen + rod.green + (Number(rodBonus) || 0) + line.green + (rarity.wheelGreen || 0), 5, 85);
    const yellow = clamp(CONFIG.WHEEL.yellow + (rarity.wheelYellow || 0), 5, 45);
    return {
      green: green,
      yellow: yellow,
      red: 100 - green - yellow
    };
  }

  function pondWheelShares(pond, rodLevel, lineLevel, rodBonus) {
    if (!Array.isArray(pond) || !pond.length) return wheelShares(rodLevel, lineLevel, 'common', rodBonus);
    let green = 0;
    let yellow = 0;
    pond.forEach(function (fish) {
      const rarityKey = fish && fish.species ? fish.species.rarity : 'common';
      const share = wheelShares(rodLevel, lineLevel, rarityKey, rodBonus);
      green += share.green;
      yellow += share.yellow;
    });
    const averageGreen = Math.round(green / pond.length);
    const averageYellow = Math.round(yellow / pond.length);
    return {
      green: averageGreen,
      yellow: averageYellow,
      red: 100 - averageGreen - averageYellow
    };
  }

  function speciesRarityGroup(species) {
    if (species.rarity === 'rare') return 'rare';
    if (species.rarity === 'legendary') return 'legendary';
    if (species.rarity === 'mystery') return 'mystery';
    return 'other';
  }

  const RARITY_GROUP_BASE = { other: 0, rare: 0, legendary: 0, mystery: 0 };
  SPECIES.forEach(function (species) {
    RARITY_GROUP_BASE[speciesRarityGroup(species)] += species.spawn;
  });

  function sceneSpeciesWeight(species, sceneId) {
    const scene = SCENE_BY_ID[sceneId] || SCENE_BY_ID.lake;
    if (!species.spawn || species.spawn <= 0) return 0;
    if (Array.isArray(scene.excludeRarities) && scene.excludeRarities.indexOf(species.rarity) !== -1) return 0;
    if (!scene.rarityShares) return species.spawn;
    const group = speciesRarityGroup(species);
    const targetShare = Number(scene.rarityShares[group]);
    const baseTotal = RARITY_GROUP_BASE[group];
    if (!Number.isFinite(targetShare) || targetShare <= 0 || !baseTotal) return 0;
    // 先决定“其他 / 稀有 / 传说”的总占比，再在组内按原出现权重细分。
    return targetShare * (species.spawn / baseTotal);
  }

  function sceneFishWeight(species, weight, sceneId) {
    const scene = SCENE_BY_ID[sceneId] || SCENE_BY_ID.lake;
    const boost = Number(scene.weightBoost) || 1;
    const base = Number(weight) || 0;
    return Math.max(0.05, Math.round(Math.min(species.max, base * boost) * 100) / 100);
  }

  function sceneRarityStats(sceneId) {
    let totalWeight = 0;
    let rareWeight = 0;
    let legendaryWeight = 0;
    let otherWeight = 0;
    let mysteryWeight = 0;
    SPECIES.forEach(function (species) {
      const weight = sceneSpeciesWeight(species, sceneId);
      totalWeight += weight;
      if (species.rarity === 'rare') rareWeight += weight;
      else if (species.rarity === 'legendary') legendaryWeight += weight;
      else if (species.rarity === 'mystery') mysteryWeight += weight;
      else otherWeight += weight;
    });
    return {
      totalWeight: totalWeight,
      rareWeight: rareWeight,
      legendaryWeight: legendaryWeight,
      otherWeight: otherWeight,
      mysteryWeight: mysteryWeight,
      rareShare: rareWeight / totalWeight,
      legendaryShare: legendaryWeight / totalWeight,
      otherShare: otherWeight / totalWeight,
      mysteryShare: mysteryWeight / totalWeight,
      boostedShare: (rareWeight + legendaryWeight) / totalWeight
    };
  }

  function sceneSpeciesChance(species, sceneId) {
    const item = typeof species === 'string' ? SPECIES_BY_ID[species] : species;
    if (!item || !item.spawn || item.spawn <= 0) return 0;
    const total = SPECIES.reduce(function (sum, other) {
      return sum + sceneSpeciesWeight(other, sceneId);
    }, 0);
    if (!total) return 0;
    return sceneSpeciesWeight(item, sceneId) / total;
  }

  // 找到最重的可垂钓鱼时用于计算断线风险区间。
  const MAX_FISH_WEIGHT = SPECIES.reduce(function (max, species) {
    return species.spawn > 0 ? Math.max(max, species.max) : max;
  }, 0);

  window.FISHING_DATA = {
    RARITY: RARITY,
    SPECIES: SPECIES,
    SPECIES_BY_ID: SPECIES_BY_ID,
    RODS: RODS,
    LINES: LINES,
    BAITS: BAITS,
    SCENES: SCENES,
    SCENE_BY_ID: SCENE_BY_ID,
    CHARACTER_SKINS: CHARACTER_SKINS,
    CHARACTER_SKIN_BY_ID: CHARACTER_SKIN_BY_ID,
    BOAT_SKINS: BOAT_SKINS,
    BOAT_SKIN_BY_ID: BOAT_SKIN_BY_ID,
    LOTTERY_PRIZES: LOTTERY_PRIZES,
    ACHIEVEMENT_CATEGORIES: ACHIEVEMENT_CATEGORIES,
    ACHIEVEMENTS: ACHIEVEMENTS,
    STORY_CHAPTERS: STORY_CHAPTERS,
    STORY_NPC: STORY_NPC,
    LIMITED_ROD: LIMITED_ROD,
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
      wheelShares: wheelShares,
      pondWheelShares: pondWheelShares,
      sceneSpeciesWeight: sceneSpeciesWeight,
      sceneSpeciesChance: sceneSpeciesChance,
      sceneRarityStats: sceneRarityStats,
      sceneFishWeight: sceneFishWeight,
      characterPixelSprite: characterPixelSprite
    }
  };
})();
