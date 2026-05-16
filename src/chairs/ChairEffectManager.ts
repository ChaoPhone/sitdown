// 椅子效果管理器 - 统一管理所有椅子效果的触发、更新和结算
import Phaser from 'phaser';
import {
  ChairEffect,
  PhysicsBodyLike,
  StoolDataLike,
  EffectContext,
  createChairEffect,
  IceChairEffect,
  WheelChairEffect,
  isOnStool,
} from './ChairEffects';

// 凳子数据扩展（包含效果实例）
export interface ManagedStoolData extends StoolDataLike {
  effect: ChairEffect;
  triggered: boolean; // 效果是否已触发
}

export class ChairEffectManager {
  private stools: ManagedStoolData[] = [];
  private scene: Phaser.Scene;
  private iceEffect: IceChairEffect; // 冰冻效果需要特殊处理

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.iceEffect = new IceChairEffect();
  }

  // 注册凳子
  registerStool(stool: StoolDataLike): void {
    const effect = createChairEffect(stool.type);
    const managedStool: ManagedStoolData = {
      ...stool,
      effect,
      triggered: false,
    };

    // 初始化滑轮凳的移动状态
    if (stool.type === 'wheel') {
      const wheelEffect = effect as WheelChairEffect;
      wheelEffect.initMovement(managedStool);
    }

    this.stools.push(managedStool);
  }

  // 清空所有凳子并清理效果
  clearStools(): void {
    this.iceEffect.clearFrozenBodies();
    this.stools = [];
  }

  // 获取所有凳子
  getStools(): ManagedStoolData[] {
    return this.stools;
  }

  // 创建效果上下文
  createContext(
    player: PhysicsBodyLike,
    npcs: PhysicsBodyLike[],
    onPlayerEffect?: (effect: string, data?: unknown) => void,
    onGameEnd?: (result: 'win' | 'lose') => void
  ): EffectContext {
    return {
      scene: this.scene,
      player,
      npcs,
      allStools: this.stools,
      onPlayerEffect,
      onGameEnd,
    };
  }

  // 检测玩家与凳子的接触
  checkContacts(player: PhysicsBodyLike, context: EffectContext): void {
    for (const stool of this.stools) {
      if (!stool.active || stool.triggered) continue;

      if (isOnStool(player, stool)) {
        if (stool.effect.onContact) {
          stool.effect.onContact(player, stool, context);
        }
        if (stool.effect.isOneTime) {
          stool.triggered = true;
        }
      }
    }
  }

  // 每帧更新（用于滑轮凳移动、冰冻状态等）
  update(delta: number, context: EffectContext): void {
    // 更新冰冻状态
    this.iceEffect.updateFrozenState(delta / 1000);

    // 更新每个凳子的持续效果
    for (const stool of this.stools) {
      if (!stool.active) continue;

      if (stool.effect.onUpdate) {
        stool.effect.onUpdate(stool, delta, context);
      }
    }
  }

  // 结算判定
  finalJudgment(player: PhysicsBodyLike): { onValidStool: boolean; onFakeStool: boolean } {
    let onValidStool = false;
    let onFakeStool = false;

    for (const stool of this.stools) {
      if (!stool.active) continue;

      if (!isOnStool(player, stool)) continue;

      if (stool.type === 'fake') {
        onFakeStool = true;
        continue;
      }

      if (stool.effect.onFinalJudgment) {
        if (stool.effect.onFinalJudgment(player, stool)) {
          onValidStool = true;
        }
      } else {
        onValidStool = true;
      }
    }

    return { onValidStool, onFakeStool };
  }

  // 判断玩家是否被冻结
  isPlayerFrozen(player: PhysicsBodyLike): boolean {
    return this.iceEffect.isFrozen(player);
  }

  // 获取冻结剩余时间
  getFrozenTimer(player: PhysicsBodyLike): number {
    return this.iceEffect.getFrozenTimer(player);
  }

  // 检查是否有有效凳子可供获胜
  hasValidStools(): boolean {
    return this.stools.some(s => s.active && s.type !== 'fake');
  }
}