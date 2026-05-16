// 技效管理器 - 处理角色技能效果的应用与更新

import type { SkillType } from '../config/characters';
import type { StunState, ShieldState, CharacterSkillState } from './SkillTypes';
import { SKILL_DEFAULTS } from './SkillTypes';

// ==================== 物理体接口（简化版） ====================
export interface PhysicsBodyLike {
  characterId: string;
  vx: number;
  vy: number;
  x: number;
  y: number;
  sprite?: Phaser.GameObjects.Sprite;
}

// ==================== 碰撞上下文 ====================
export interface CollisionContext {
  body1: PhysicsBodyLike;
  body2: PhysicsBodyLike;
  velocityTransfer: number;  // 速度传递量
}

// ==================== SkillManager 类 ====================
export class SkillManager {
  private skillStates: Map<string, CharacterSkillState> = new Map();
  private stunStates: Map<string, StunState> = new Map();
  private shieldStates: Map<string, ShieldState> = new Map();
  private _countdown: number = 0;  // 当前倒计时（用于小鸡技能，内部使用）

  // 获取当前倒计时值
  getCountdown(): number {
    return this._countdown;
  }

  // ==================== 初始化方法 ====================

  // 注册角色技能
  registerCharacter(characterId: string, skillType: SkillType): void {
    const effects = { ...SKILL_DEFAULTS[skillType] };
    this.skillStates.set(characterId, {
      characterId,
      skillType,
      effects,
    });

    // 初始化护盾状态
    if (skillType === 'shield') {
      this.shieldStates.set(characterId, {
        hasShield: true,
        shieldCount: 1,
        shieldUsed: false,
      });
    }

    // 初始化眩晕状态
    this.stunStates.set(characterId, {
      isStunned: false,
      stunTimer: 0,
    });
  }

  // 设置当前倒计时（用于小鸡减速抗性）
  setCountdown(seconds: number): void {
    this._countdown = seconds;
    // 更新小鸡角色的减速抗性状态
    for (const state of this.skillStates.values()) {
      if (state.skillType === 'speed_resist') {
        state.effects.speedResistActive = seconds <= 3;
        state.effects.speedResistTimeLeft = seconds;
      }
    }
  }

  // ==================== 查询方法 ====================

  getSkillState(characterId: string): CharacterSkillState | undefined {
    return this.skillStates.get(characterId);
  }

  getStunState(characterId: string): StunState {
    return this.stunStates.get(characterId) || { isStunned: false, stunTimer: 0 };
  }

  getShieldState(characterId: string): ShieldState {
    return this.shieldStates.get(characterId) || { hasShield: false, shieldCount: 0, shieldUsed: false };
  }

  // 是否免疫弹簧效果
  isSpringImmune(characterId: string): boolean {
    const state = this.skillStates.get(characterId);
    return state?.skillType === 'spring_immune';
  }

  // 是否处于眩晕
  isStunned(characterId: string): boolean {
    return this.getStunState(characterId).isStunned;
  }

  // ==================== 碰撞处理 ====================

  // 处理碰撞效果，返回修改后的速度
  processCollision(context: CollisionContext): { vx1: number; vy1: number; vx2: number; vy2: number } {
    const { body1, body2, velocityTransfer } = context;

    let vx1 = body1.vx;
    let vy1 = body1.vy;
    let vx2 = body2.vx;
    let vy2 = body2.vy;

    // 检查眩晕状态
    if (this.isStunned(body1.characterId)) {
      // 眩晕中的角色不传递速度
      return { vx1, vy1, vx2, vy2 };
    }
    if (this.isStunned(body2.characterId)) {
      return { vx1, vy1, vx2, vy2 };
    }

    // 处理护盾效果
    const shield1 = this.getShieldState(body1.characterId);
    if (shield1.hasShield && !shield1.shieldUsed) {
      // 护盾生效，免疫这次碰撞
      shield1.shieldUsed = true;
      shield1.hasShield = false;
      this.shieldStates.set(body1.characterId, shield1);
      return { vx1: 0, vy1: 0, vx2, vy2 };
    }

    const shield2 = this.getShieldState(body2.characterId);
    if (shield2.hasShield && !shield2.shieldUsed) {
      shield2.shieldUsed = true;
      shield2.hasShield = false;
      this.shieldStates.set(body2.characterId, shield2);
      return { vx1, vy1: 0, vx2: 0, vy2: 0 };
    }

    // 处理击退增强（熊）
    const state1 = this.skillStates.get(body1.characterId);
    if (state1?.skillType === 'knockback_boost') {
      const multiplier = state1.effects.knockbackBoostMultiplier || 1.5;
      vx2 *= multiplier;
      vy2 *= multiplier;
    }

    const state2 = this.skillStates.get(body2.characterId);
    if (state2?.skillType === 'knockback_boost') {
      const multiplier = state2.effects.knockbackBoostMultiplier || 1.5;
      vx1 *= multiplier;
      vy1 *= multiplier;
    }

    // 处理击退抗性（羊）
    if (state1?.skillType === 'knockback_resist') {
      const multiplier = state1.effects.knockbackResistMultiplier || 0.5;
      vx1 *= multiplier;
      vy1 *= multiplier;
    }
    if (state2?.skillType === 'knockback_resist') {
      const multiplier = state2.effects.knockbackResistMultiplier || 0.5;
      vx2 *= multiplier;
      vy2 *= multiplier;
    }

    // 处理减速抗性（小鸡）
    if (state1?.skillType === 'speed_resist' && state1.effects.speedResistActive) {
      const multiplier = state1.effects.speedResistMultiplier || 0.8;
      vx1 *= multiplier;
      vy1 *= multiplier;
    }
    if (state2?.skillType === 'speed_resist' && state2.effects.speedResistActive) {
      const multiplier = state2.effects.speedResistMultiplier || 0.8;
      vx2 *= multiplier;
      vy2 *= multiplier;
    }

    // 处理眩晕效果（刺猬）
    if (state1?.skillType === 'stun' && velocityTransfer > 50) {
      // 碰撞对方被眩晕
      this.applyStun(body2.characterId, state1.effects.stunDuration || 2, body1.characterId);
    }
    if (state2?.skillType === 'stun' && velocityTransfer > 50) {
      this.applyStun(body1.characterId, state2.effects.stunDuration || 2, body2.characterId);
    }

    return { vx1, vy1, vx2, vy2 };
  }

  // ==================== 状态更新 ====================

  // 应用眩晕
  private applyStun(characterId: string, duration: number, source: string): void {
    const stunState = this.stunStates.get(characterId) || { isStunned: false, stunTimer: 0 };
    stunState.isStunned = true;
    stunState.stunTimer = duration;
    stunState.stunSource = source;
    this.stunStates.set(characterId, stunState);
  }

  // 更新眩晕状态（每帧调用）
  updateStunStates(dt: number): void {
    for (const state of this.stunStates.values()) {
      if (state.isStunned) {
        state.stunTimer -= dt;
        if (state.stunTimer <= 0) {
          state.isStunned = false;
          state.stunTimer = 0;
          state.stunSource = undefined;
        }
      }
    }
  }

  // 重置所有技能状态（新游戏开始时）
  reset(): void {
    for (const [characterId, state] of this.skillStates.entries()) {
      state.effects = { ...SKILL_DEFAULTS[state.skillType] };
      // 重置护盾
      if (state.skillType === 'shield') {
        this.shieldStates.set(characterId, {
          hasShield: true,
          shieldCount: 1,
          shieldUsed: false,
        });
      }
      // 重置眩晕
      this.stunStates.set(characterId, {
        isStunned: false,
        stunTimer: 0,
      });
    }
  }

  // 清空所有状态
  clear(): void {
    this.skillStates.clear();
    this.stunStates.clear();
    this.shieldStates.clear();
  }
}

// ==================== 导出单例 ====================
export const skillManager = new SkillManager();