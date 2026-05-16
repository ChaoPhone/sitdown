// 全局配置 - 适用于所有关卡的基础参数

// ==================== 画布尺寸 ====================
export const CANVAS_WIDTH = 760;
export const CANVAS_HEIGHT = 560;

// ==================== 物理参数 ====================
export const WALL_RESTITUTION = 0.92;      // 墙壁反弹系数
export const STILL_THRESHOLD = 0.08;       // 静止判定阈值

// ==================== 弹射参数 ====================
export const MAX_PULL = 220;               // 最大拉拽距离
export const POWER_SCALE = 0.095;          // 力量转换系数
export const GRAB_DISTANCE = 32;           // 抓取判定距离

// ==================== 边界参数 ====================
export const BOUNDARY_PADDING = 10;        // 边界内边距

// ==================== 素材标准尺寸 ====================
export const ASSET_STANDARD_SIZE = {
  CHARACTER: 200,   // 角色：200×200
  CHAIR: 150,       // 凳子：150×150
};

// ==================== 显示尺寸 ====================
export const PLAYER_DISPLAY_HEIGHT = 100;  // 玩家显示高度
export const NPC_DISPLAY_HEIGHT = 80;      // NPC显示高度
export const STOOL_DISPLAY_HEIGHT = 80;    // 凳子显示高度
export const STOOL_RADIUS = 35;            // 凳子碰撞判定半径

// ==================== 角色物理数据 ====================
export const CHARACTER_PHYSICS = {
  RABBIT: {
    id: 1,
    name: '兔子',
    mass: 1.0,           // 质量 (kg)
    radius: 30,          // 碰撞半径 (px)
    elasticity: 0.8,     // 弹性系数
    friction: 0.992,     // 摩擦系数
  },
  PANDA: {
    id: 2,
    name: '熊猫',
    mass: 2.5,           // 质量 (kg)
    radius: 35,          // 碰撞半径 (px)
    elasticity: 0.5,     // 弹性系数
    friction: 0.985,     // 摩擦系数
  },
  DOG: {
    id: 3,
    name: '小狗',
    mass: 1.5,           // 质量 (kg)
    radius: 32,          // 碰撞半径 (px)
    elasticity: 0.7,     // 弹性系数
    friction: 0.990,     // 摩擦系数
  },
  CAT: {
    id: 4,
    name: '猫',
    mass: 1.2,           // 质量 (kg)
    radius: 28,          // 碰撞半径 (px)
    elasticity: 0.85,    // 弹性系数
    friction: 0.993,     // 摩擦系数
  },
  BEAR: {
    id: 5,
    name: '小熊',
    mass: 3.0,           // 质量 (kg)
    radius: 40,          // 碰撞半径 (px)
    elasticity: 0.4,     // 弹性系数
    friction: 0.980,     // 摩擦系数
  },
  CHICKEN: {
    id: 6,
    name: '小鸡',
    mass: 0.8,           // 质量 (kg)
    radius: 25,          // 碰撞半径 (px)
    elasticity: 0.9,     // 弹性系数
    friction: 0.995,     // 摩擦系数
  },
};

// ==================== 素材路径 ====================
export const ASSETS = {
  BACKGROUND: '/images/backgrounds/forest.png',
  // 兔子（玩家角色）- Character 1
  RABBIT_FRONT: '/images/characters/1_rabbit/rabbit-front.png',
  RABBIT_BACK: '/images/characters/1_rabbit/rabbit-back.png',
  RABBIT_SIDE: '/images/characters/1_rabbit/rabbit-side.png',
  // 熊猫（NPC角色）- Character 2
  PANDA_FRONT: '/images/characters/2_panda/panda-front.png',
  PANDA_SIDE: '/images/characters/2_panda/panda-side.png',
  PANDA_BACK: '/images/characters/2_panda/panda-back.png',
  // 狗 - Character 3
  DOG_FRONT: '/images/characters/3_dog/dog-front.png',
  DOG_SIDE: '/images/characters/3_dog/dog-side.png',
  DOG_BACK: '/images/characters/3_dog/dog-back.png',
  // 猫 - Character 4
  CAT_FRONT: '/images/characters/4_cat/cat-front.png',
  CAT_SIDE: '/images/characters/4_cat/cat-side.png',
  CAT_BACK: '/images/characters/4_cat/cat-back.png',
  // 小熊 - Character 5
  BEAR_FRONT: '/images/characters/5_bear/bear-front.png',
  BEAR_SIDE: '/images/characters/5_bear/bear-side.png',
  BEAR_BACK: '/images/characters/5_bear/bear-back.png',
  // 小鸡 - Character 6
  CHICKEN_FRONT: '/images/characters/6_chicken/chicken-front.png',
  CHICKEN_SIDE: '/images/characters/6_chicken/chicken-side.png',
  CHICKEN_BACK: '/images/characters/6_chicken/chicken-back.png',
};

// ==================== 凳子素材路径 ====================
export const CHAIR_ASSETS = {
  // 普通凳子
  NORMAL_1: '/images/Chairs/chair-1.png',
  NORMAL_2: '/images/Chairs/chair-2.png',
  NORMAL_3: '/images/Chairs/chair-3.png',
  NORMAL_4: '/images/Chairs/chair-4.png',
  NORMAL_5: '/images/Chairs/chair-5.png',
  NORMAL_6: '/images/Chairs/chair-6.png',
  NORMAL_7: '/images/Chairs/chair-7.png',
  // 特殊凳子
  SPRING: '/images/Chairs/spring.png',
  BOMB: '/images/Chairs/bomb.png',
  ICE: '/images/Chairs/ice.png',
  FAKE: '/images/Chairs/fake.png',
  WHEEL: '/images/Chairs/wheel.png',
};

// ==================== UI素材路径 ====================
export const UI_ASSETS = {
  BTN_PLAY: '/images/buttons/play.png',
  BTN_SETTINGS: '/images/buttons/settings.png',
  BTN_BACK: '/images/buttons/back.png',
  BTN_PAUSE: '/images/buttons/pause.png',
  BTN_CONTINUE: '/images/buttons/continue.png',
  BTN_NEXT_LEVEL: '/images/buttons/next-level.png',
  BTN_HOME: '/images/buttons/home.png',
  BTN_WIN: '/images/buttons/win.png',
  BTN_LOSE: '/images/buttons/lose.png',
  TITLE: '/images/buttons/title.png',
  BTN_RULES: '/images/buttons/rules.png',
  BTN_CHARACTER: '/images/buttons/character.png',
  BTN_MAP: '/images/buttons/map.png',
  BTN_SPECIAL_CHAIR: '/images/buttons/special-chair.png',
  BTN_MUSIC: '/images/buttons/music.png',
  BTN_SOUND: '/images/buttons/sound.png',
  BTN_CLOSE: '/images/buttons/close.png',
  BTN_CHECK: '/images/buttons/check.png',
};

// ==================== 倒计时素材路径 ====================
export const COUNTDOWN_ASSETS: Record<number, string> = {
  1: '/images/countdown_nums/1.png',
  2: '/images/countdown_nums/2.png',
  3: '/images/countdown_nums/3.png',
  4: '/images/countdown_nums/4.png',
  5: '/images/countdown_nums/5.png',
  6: '/images/countdown_nums/6.png',
  7: '/images/countdown_nums/7.png',
  8: '/images/countdown_nums/8.png',
  9: '/images/countdown_nums/9.png',
  10: '/images/countdown_nums/10.png',
};

// ==================== 椅子生成全局规则 ====================
// X轴：椅子生成在左侧区域（右侧留给玩家弹射区）
export const CHAIR_GENERATION_X_MAX_RATIO = 2 / 3;  // X轴最大位置比例（画布宽度的2/3）

// Y轴：椅子生成在下半部分（靠近底部边界）
export const CHAIR_GENERATION_Y_MIN_RATIO = 1 / 3;  // Y轴最小位置比例（画布高度的1/3）

// ==================== NPC行为类型 ====================
export type NPCBehaviorType = 'static' | 'random' | 'aggressive' | 'defensive';