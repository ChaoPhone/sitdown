// 椅子效果接口和具体实现
import Phaser from 'phaser';
import { ChairType, CHAIR_EFFECT_CONFIG } from './ChairTypes';
import { STOOL_RADIUS } from '../config/constants';

// 物理体接口（与场景中的 PhysicsBody 保持一致）
export interface PhysicsBodyLike {
  x: number;
  y: number;
  vx: number;
  vy: number;
  sprite: Phaser.GameObjects.Sprite;
  type: string;
}

// 凳子数据接口
export interface StoolDataLike {
  sprite: Phaser.GameObjects.Sprite;
  type: ChairType;
  active: boolean;
  velocity?: { vx: number; vy: number }; // 滑轮凳使用
  originX?: number;  // 滑轮凳原始位置
  originY?: number;
}

// 效果上下文（场景提供的信息）
export interface EffectContext {
  scene: Phaser.Scene;
  player: PhysicsBodyLike;
  npcs: PhysicsBodyLike[];
  allStools: StoolDataLike[];
  onPlayerEffect?: (effect: string, data?: unknown) => void;
  onGameEnd?: (result: 'win' | 'lose') => void;
}

// 椅子效果接口
export interface ChairEffect {
  type: ChairType;
  onContact?(player: PhysicsBodyLike, stool: StoolDataLike, context: EffectContext): void;
  onUpdate?(stool: StoolDataLike, delta: number, context: EffectContext): void;
  onFinalJudgment?(player: PhysicsBodyLike, stool: StoolDataLike): boolean;
  isOneTime: boolean;
}

// ============ 具体效果实现 ============

// 距离计算辅助函数
export function distanceToStool(body: PhysicsBodyLike, stool: StoolDataLike): number {
  return Math.hypot(body.x - stool.sprite.x, body.y - stool.sprite.y);
}

export function isOnStool(body: PhysicsBodyLike, stool: StoolDataLike): boolean {
  return distanceToStool(body, stool) <= STOOL_RADIUS;
}

// 普通凳子效果（无特殊效果）
export class NormalChairEffect implements ChairEffect {
  type: ChairType = 'normal';
  isOneTime = false;

  onFinalJudgment(player: PhysicsBodyLike, stool: StoolDataLike): boolean {
    return stool.active && isOnStool(player, stool);
  }
}

// 弹射凳效果
export class SpringChairEffect implements ChairEffect {
  type: ChairType = 'spring';
  isOneTime = true;

  onContact(player: PhysicsBodyLike, stool: StoolDataLike, context: EffectContext): void {
    const config = CHAIR_EFFECT_CONFIG.spring;
    // 速度反转并放大
    player.vx *= -config.bounceMultiplier;
    player.vy *= -config.bounceMultiplier;
    stool.active = false;

    // 添加弹射视觉效果
    context.scene.tweens.add({
      targets: stool.sprite,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 100,
      yoyo: true,
      onComplete: () => {
        stool.sprite.setScale(stool.sprite.scaleX * 0.8);
      },
    });
  }
}

// 爆炸凳效果
export class BombChairEffect implements ChairEffect {
  type: ChairType = 'bomb';
  isOneTime = true;

  onContact(_player: PhysicsBodyLike, stool: StoolDataLike, context: EffectContext): void {
    const config = CHAIR_EFFECT_CONFIG.bomb;

    // 延迟爆炸
    context.scene.time.delayedCall(config.explosionDelay, () => {
      this.explode(stool, context);
    });

    // 添加即将爆炸的视觉提示
    stool.sprite.setTint(0xff0000);
    context.scene.tweens.add({
      targets: stool.sprite,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 200,
      yoyo: true,
      repeat: 2,
    });
  }

  private explode(stool: StoolDataLike, context: EffectContext): void {
    const config = CHAIR_EFFECT_CONFIG.bomb;
    const explosionX = stool.sprite.x;
    const explosionY = stool.sprite.y;

    // 创建爆炸视觉效果
    const explosionGraphics = context.scene.add.graphics();
    explosionGraphics.fillStyle(0xff6600, 0.8);
    explosionGraphics.fillCircle(explosionX, explosionY, config.explosionRadius);
    context.scene.tweens.add({
      targets: explosionGraphics,
      alpha: 0,
      duration: 500,
      onComplete: () => explosionGraphics.destroy(),
    });

    // 推开范围内的所有角色
    const allBodies = [context.player, ...context.npcs];
    for (const body of allBodies) {
      const dist = Math.hypot(body.x - explosionX, body.y - explosionY);
      if (dist < config.explosionRadius && dist > 0) {
        const forceFactor = (1 - dist / config.explosionRadius) * config.pushForce;
        body.vx += ((body.x - explosionX) / dist) * forceFactor;
        body.vy += ((body.y - explosionY) / dist) * forceFactor;
      }
    }

    stool.active = false;
    stool.sprite.destroy();
  }
}

// 冰冻凳效果
export class IceChairEffect implements ChairEffect {
  type: ChairType = 'ice';
  isOneTime = true;
  private frozenBodies: Map<PhysicsBodyLike, number> = new Map(); // 只存储剩余时间

  onContact(player: PhysicsBodyLike, stool: StoolDataLike, context: EffectContext): void {
    const config = CHAIR_EFFECT_CONFIG.ice;
    player.sprite.setTint(0x88ccff);
    this.frozenBodies.set(player, config.freezeDuration);

    if (context.onPlayerEffect) {
      context.onPlayerEffect('freeze', { duration: config.freezeDuration });
    }

    stool.active = false;

    context.scene.tweens.add({
      targets: player.sprite,
      alpha: 0.7,
      duration: 300,
      yoyo: true,
      repeat: 2,
    });
  }

  updateFrozenState(delta: number): void {
    if (this.frozenBodies.size === 0) return; // 早期返回避免无效遍历

    for (const [body, timer] of this.frozenBodies) {
      const newTimer = timer - delta;
      if (newTimer <= 0) {
        this.unfreeze(body);
        this.frozenBodies.delete(body);
      } else {
        this.frozenBodies.set(body, newTimer);
      }
    }
  }

  private unfreeze(body: PhysicsBodyLike): void {
    body.sprite.clearTint();
    body.sprite.setAlpha(1);
  }

  isFrozen(body: PhysicsBodyLike): boolean {
    return this.frozenBodies.has(body);
  }

  getFrozenTimer(body: PhysicsBodyLike): number {
    return this.frozenBodies.get(body) || 0;
  }

  // 场景重置时清理
  clearFrozenBodies(): void {
    for (const body of this.frozenBodies.keys()) {
      this.unfreeze(body);
    }
    this.frozenBodies.clear();
  }
}

// 假凳子效果（结算时判定）
export class FakeChairEffect implements ChairEffect {
  type: ChairType = 'fake';
  isOneTime = false;

  onContact(_player: PhysicsBodyLike, stool: StoolDataLike, _context: EffectContext): void {
    stool.sprite.setTint(0xff9999);
  }

  onFinalJudgment(player: PhysicsBodyLike, stool: StoolDataLike): boolean {
    return stool.active && isOnStool(player, stool);
  }
}

// 滑轮凳效果（持续移动）
export class WheelChairEffect implements ChairEffect {
  type: ChairType = 'wheel';
  isOneTime = false;

  initMovement(stool: StoolDataLike): void {
    const config = CHAIR_EFFECT_CONFIG.wheel;
    stool.originX = stool.sprite.x;
    stool.originY = stool.sprite.y;
    stool.velocity = { vx: config.moveSpeed, vy: 0 };
  }

  onUpdate(stool: StoolDataLike, delta: number): void {
    if (!stool.active || !stool.velocity || !stool.originX) return;

    const config = CHAIR_EFFECT_CONFIG.wheel;
    const dt = delta / 1000;

    stool.sprite.x += stool.velocity.vx * dt;

    if (stool.sprite.x > stool.originX + config.moveRange) {
      stool.velocity.vx = -config.moveSpeed;
    } else if (stool.sprite.x < stool.originX - config.moveRange) {
      stool.velocity.vx = config.moveSpeed;
    }
  }

  onFinalJudgment(player: PhysicsBodyLike, stool: StoolDataLike): boolean {
    return stool.active && isOnStool(player, stool);
  }
}

// ============ 效果工厂 ============

// 根据类型创建对应效果实例
export function createChairEffect(type: ChairType): ChairEffect {
  switch (type) {
    case 'spring': return new SpringChairEffect();
    case 'bomb': return new BombChairEffect();
    case 'ice': return new IceChairEffect();
    case 'fake': return new FakeChairEffect();
    case 'wheel': return new WheelChairEffect();
    default: return new NormalChairEffect();
  }
}