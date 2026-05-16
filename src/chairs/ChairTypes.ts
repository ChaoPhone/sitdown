// 椅子类型定义和配置参数

// 椅子类型枚举
export type ChairType = 'normal' | 'spring' | 'bomb' | 'ice' | 'fake' | 'wheel';

// 椅子效果配置参数
export const CHAIR_EFFECT_CONFIG = {
  // 弹射凳配置
  spring: {
    bounceMultiplier: 1.5,      // 弹射速度放大倍数
  },

  // 爆炸凳配置
  bomb: {
    explosionRadius: 120,       // 爆炸影响范围 (px)
    pushForce: 8,               // 爆炸推力
    explosionDelay: 500,        // 爆炸延迟 (ms)
  },

  // 冰冻凳配置
  ice: {
    freezeDuration: 4,          // 冻结时间 (秒)
    speedMultiplier: 0.5,       // 冻结期间速度系数
  },

  // 假凳子配置
  fake: {
    triggerOnJudgment: true,    // 是否在结算时触发（而非接触时）
  },

  // 滑轮凳配置
  wheel: {
    moveSpeed: 50,     // 移动速度 (px/s)
    moveRange: 100,    // 移动范围 (px)
  },
};

// 椅子类型显示名称
export const CHAIR_TYPE_NAMES: Record<ChairType, string> = {
  normal: '普通凳子',
  spring: '弹射凳',
  bomb: '爆炸凳',
  ice: '冰冻凳',
  fake: '假凳子',
  wheel: '滑轮凳',
};

// 椅子类型描述
export const CHAIR_TYPE_DESCRIPTIONS: Record<ChairType, string> = {
  normal: '普通的凳子，没有特殊效果',
  spring: '中途碰到椅子会被弹飞',
  bomb: '爆炸时一定范围内会被炸飞',
  ice: '碰到会被冷却4秒无法行动',
  fake: '最后结算时如果在假凳子旁边仍算失败',
  wheel: '过程中会一直移动',
};