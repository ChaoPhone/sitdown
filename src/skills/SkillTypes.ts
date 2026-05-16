// 技能系统 - 类型定义与效果配置

// ==================== 技能效果参数 ====================
export interface SkillEffectParams {
  // 弹簧免疫
  springImmune?: boolean;

  // 护盾
  shieldCount?: number;          // 护盾数量
  shieldActive?: boolean;        // 护盾是否激活

  // 击退增强
  knockbackBoostMultiplier?: number;  // 击退增强系数（默认1.5）

  // 减速抗性
  speedResistActive?: boolean;         // 是否激活
  speedResistTimeLeft?: number;        // 剩余时间（秒）
  speedResistMultiplier?: number;      // 减速系数（默认0.8，即减少20%）

  // 击退抗性
  knockbackResistMultiplier?: number;  // 击退抗力系数（默认0.5）

  // 眩晕
  stunDuration?: number;         // 眩晕持续时间（默认2秒）
  stunTarget?: string;           // 眩晕目标ID
}

// ==================== 角色技能状态 ====================
export interface CharacterSkillState {
  characterId: string;
  skillType: SkillType;
  effects: SkillEffectParams;
}

// ==================== 技能类型（从 characters.ts 导入） ====================
import type { SkillType } from '../config/characters';

// ==================== 技能效果默认值 ====================
export const SKILL_DEFAULTS: Record<SkillType, SkillEffectParams> = {
  spring_immune: { springImmune: true },
  shield: { shieldCount: 1, shieldActive: true },
  knockback_boost: { knockbackBoostMultiplier: 1.5 },
  speed_resist: { speedResistActive: false, speedResistTimeLeft: 3, speedResistMultiplier: 0.8 },
  knockback_resist: { knockbackResistMultiplier: 0.5 },
  stun: { stunDuration: 2 },
  none: {},
};

// ==================== 眩晕状态 ====================
export interface StunState {
  isStunned: boolean;
  stunTimer: number;  // 眩晕剩余时间（秒）
  stunSource?: string; // 眩晕来源角色
}

// ==================== 护盾状态 ====================
export interface ShieldState {
  hasShield: boolean;
  shieldCount: number;
  shieldUsed: boolean;  // 本局是否已使用
}