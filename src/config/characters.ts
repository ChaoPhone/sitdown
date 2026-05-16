// 角色配置 - 8种动物角色定义
// 数据来源：飞书文档"动物属性"

// ==================== 角色类型 ====================
export type CharacterType = 'speed' | 'defense' | 'normal' | 'power' | 'burst' | 'stable' | 'control';

// ==================== 技能类型 ====================
export type SkillType =
  | 'spring_immune'    // 弹簧免疫（兔子）
  | 'shield'           // 护盾（熊猫）
  | 'knockback_boost'  // 击退增强（熊）
  | 'speed_resist'     // 减速抗性（小鸡）
  | 'knockback_resist' // 击退抗性（羊）
  | 'stun'             // 眩晕（刺猬）
  | 'none';            // 无技能

// ==================== 角色接口 ====================
export interface CharacterConfig {
  id: string;                    // 角色唯一ID
  displayName: string;           // 显示名称
  type: CharacterType;           // 角色类型
  skill: SkillType;              // 技能类型
  skillDescription: string;      // 技能描述
  price: number;                 // 价格（金币）
  isFree: boolean;               // 是否免费
  assetKey: string;              // 素材键名前缀
  physicsKey: string;            // 物理数据键名
}

// ==================== 8种角色配置 ====================
export const CHARACTER_CONFIGS: Record<string, CharacterConfig> = {
  // 兔子 - 速度型
  rabbit: {
    id: 'rabbit',
    displayName: '兔子',
    type: 'speed',
    skill: 'spring_immune',
    skillDescription: '弹簧凳不会弹起兔子',
    price: 200,
    isFree: false,
    assetKey: 'rabbit',
    physicsKey: 'RABBIT',
  },

  // 熊猫 - 防御型
  panda: {
    id: 'panda',
    displayName: '熊猫',
    type: 'defense',
    skill: 'shield',
    skillDescription: '初始1次护盾',
    price: 320,
    isFree: false,
    assetKey: 'panda',
    physicsKey: 'PANDA',
  },

  // 狗 - 普通型（免费初始角色）
  dog: {
    id: 'dog',
    displayName: '小狗',
    type: 'normal',
    skill: 'none',
    skillDescription: '无技能',
    price: 0,
    isFree: true,
    assetKey: 'dog',
    physicsKey: 'DOG',
  },

  // 猫 - 普通型（免费初始角色）
  cat: {
    id: 'cat',
    displayName: '小猫',
    type: 'normal',
    skill: 'none',
    skillDescription: '无技能',
    price: 0,
    isFree: true,
    assetKey: 'cat',
    physicsKey: 'CAT',
  },

  // 熊 - 力量型
  bear: {
    id: 'bear',
    displayName: '小熊',
    type: 'power',
    skill: 'knockback_boost',
    skillDescription: '撞人击退增强',
    price: 300,
    isFree: false,
    assetKey: 'bear',
    physicsKey: 'BEAR',
  },

  // 小鸡 - 爆发型
  chicken: {
    id: 'chicken',
    displayName: '小鸡',
    type: 'burst',
    skill: 'speed_resist',
    skillDescription: '最后3秒减速20%',
    price: 280,
    isFree: false,
    assetKey: 'chicken',
    physicsKey: 'CHICKEN',
  },

  // 羊 - 稳定型
  sheep: {
    id: 'sheep',
    displayName: '小羊',
    type: 'stable',
    skill: 'knockback_resist',
    skillDescription: '被撞后击退减少',
    price: 200,
    isFree: false,
    assetKey: 'sheep',  // 需新增素材
    physicsKey: 'SHEEP',
  },

  // 刺猬 - 控制型
  hedgehog: {
    id: 'hedgehog',
    displayName: '刺猬',
    type: 'control',
    skill: 'stun',
    skillDescription: '碰撞眩晕2秒',
    price: 260,
    isFree: false,
    assetKey: 'hedgehog',  // 需新增素材
    physicsKey: 'HEDGEHOG',
  },
};

// ==================== 辅助函数 ====================

// 获取角色配置
export function getCharacterConfig(characterId: string): CharacterConfig | undefined {
  return CHARACTER_CONFIGS[characterId];
}

// 获取所有角色ID
export function getAllCharacterIds(): string[] {
  return Object.keys(CHARACTER_CONFIGS);
}

// 获取免费角色列表（初始可选）
export function getFreeCharacters(): CharacterConfig[] {
  return Object.values(CHARACTER_CONFIGS).filter(c => c.isFree);
}

// 获取可购买角色列表
export function getPurchasableCharacters(): CharacterConfig[] {
  return Object.values(CHARACTER_CONFIGS).filter(c => !c.isFree);
}

// 按类型获取角色
export function getCharactersByType(type: CharacterType): CharacterConfig[] {
  return Object.values(CHARACTER_CONFIGS).filter(c => c.type === type);
}