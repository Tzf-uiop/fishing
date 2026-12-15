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

  const SCENES = [
    {
      id: 'lake',
      name: '湖心垂钓',
      subtitle: '晴日湖面 · 经典垂钓',
      desc: '微风轻拂的晴日湖面，鱼群种类均衡，适合悠然下竿。',
      fee: 0,
      weightBoost: 1,
      weather: '晴 · 微风',
      theme: 'day'
    },
    {
      id: 'starlit',
      name: '星月秘境',
      subtitle: '星夜湖面 · 珍稀鱼群聚集',
      desc: '月光洒满湖面，稀有鱼出现占比提升到 40%、传说鱼 10%，鱼群体重也更高；支付一次入场费即可永久解锁。',
      fee: 300,
      weightBoost: 1.35,
      rarityShares: { other: 0.5, rare: 0.4, legendary: 0.1 },
      weather: '星夜 · 微风',
      theme: 'night'
    }
  ];

  const SCENE_BY_ID = {};
  SCENES.forEach(function (scene) {
    SCENE_BY_ID[scene.id] = scene;
  });

  // 5 套普通人物皮肤 + 1 套彩蛋隐藏皮肤。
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
      style: 'crescent',
      glow: '#bfeaff',
      colors: {
        skin: '#f7dcc2', skinShade: '#e8c3a3', hair: '#e8efff',
        shirt: '#eaf7ff', vest: '#9fc7e8', sleeve: '#eaf7ff', pants: '#d7e8f4', shoes: '#c0d8e8',
        belt: '#b9d6eb', buckle: '#fff2b0', scarf: '#ffe9a8',
        hat: '#fff2b8', hatStroke: '#bda96a', hatBand: '#a7e8ff',
        star: '#fff6c8', outline: 'rgba(80, 120, 150, 0.2)'
      }
    }
  ];

  const CHARACTER_SKIN_BY_ID = {};
  CHARACTER_SKINS.forEach(function (skin) {
    CHARACTER_SKIN_BY_ID[skin.id] = skin;
  });

  // 5 套普通小船皮肤 + 1 套彩蛋隐藏皮肤。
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
      style: 'moon',
      glow: '#7fd8ff',
      colors: {
        hullTop: '#263c63', hullMid: '#15284a', hullBottom: '#0a1730',
        hullStroke: '#3f6696', rim: '#bfe8ff', rimStroke: 'rgba(158, 220, 255, 0.55)',
        plank: 'rgba(120, 180, 255, 0.18)', lantern: '#fff1b8', lanternStroke: 'rgba(180, 220, 255, 0.75)',
        bucket: '#7f9ec5', bucketStroke: 'rgba(140, 188, 235, 0.55)', accent: '#ffe59a', detail: '#d8f4ff'
      }
    }
  ];

  const BOAT_SKIN_BY_ID = {};
  BOAT_SKINS.forEach(function (skin) {
    BOAT_SKIN_BY_ID[skin.id] = skin;
  });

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

  function speciesRarityGroup(species) {
    if (species.rarity === 'rare') return 'rare';
    if (species.rarity === 'legendary') return 'legendary';
    return 'other';
  }

  const RARITY_GROUP_BASE = { other: 0, rare: 0, legendary: 0 };
  SPECIES.forEach(function (species) {
    RARITY_GROUP_BASE[speciesRarityGroup(species)] += species.spawn;
  });

  function sceneSpeciesWeight(species, sceneId) {
    const scene = SCENE_BY_ID[sceneId] || SCENE_BY_ID.lake;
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
    SPECIES.forEach(function (species) {
      const weight = sceneSpeciesWeight(species, sceneId);
      totalWeight += weight;
      if (species.rarity === 'rare') rareWeight += weight;
      else if (species.rarity === 'legendary') legendaryWeight += weight;
      else otherWeight += weight;
    });
    return {
      totalWeight: totalWeight,
      rareWeight: rareWeight,
      legendaryWeight: legendaryWeight,
      otherWeight: otherWeight,
      rareShare: rareWeight / totalWeight,
      legendaryShare: legendaryWeight / totalWeight,
      otherShare: otherWeight / totalWeight,
      boostedShare: (rareWeight + legendaryWeight) / totalWeight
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
    SCENES: SCENES,
    SCENE_BY_ID: SCENE_BY_ID,
    CHARACTER_SKINS: CHARACTER_SKINS,
    CHARACTER_SKIN_BY_ID: CHARACTER_SKIN_BY_ID,
    BOAT_SKINS: BOAT_SKINS,
    BOAT_SKIN_BY_ID: BOAT_SKIN_BY_ID,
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
      sceneSpeciesWeight: sceneSpeciesWeight,
      sceneRarityStats: sceneRarityStats,
      sceneFishWeight: sceneFishWeight
    }
  };
})();
