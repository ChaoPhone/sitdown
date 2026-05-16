// 关卡配置 - 每个关卡独立的参数设置
import { ChairType } from '../chairs/ChairTypes';
import { NPCBehaviorType } from './global';

// 关卡配置接口
export interface LevelConfig {
  // 关卡基本信息
  id: number;
  name: string;

  // 数量配置
  stoolCount: { min: number; max: number };
  npcCount: number;
  countdown: number;

  // 椅子类型配置
  chairTypes: ChairType[];
  specialChairRatio: number;  // 特殊椅子出现概率 (0-1)
  minSpecialChairs: number;   // 最少特殊椅子数量

  // NPC行为配置
  npcBehavior: NPCBehaviorType;
  npcMoveSpeed: number;       // NPC移动速度（如果NPC会移动）
}

// ==================== 关卡配置数据 ====================
export const LEVEL_CONFIGS: Record<number, LevelConfig> = {
  1: {
    id: 1,
    name: '第一关 - 基础关卡',

    // 数量配置
    stoolCount: { min: 2, max: 3 },
    npcCount: 2,
    countdown: 5,

    // 椅子类型配置
    chairTypes: ['normal'],
    specialChairRatio: 0,
    minSpecialChairs: 0,

    // NPC行为配置
    npcBehavior: 'static',
    npcMoveSpeed: 0,
  },

  2: {
    id: 2,
    name: '第二关 - 特殊椅子',

    // 数量配置
    stoolCount: { min: 3, max: 4 },
    npcCount: 3,
    countdown: 5,

    // 椅子类型配置
    // 根据飞书文档：弹射凳、爆炸凳、冰冻凳、假凳子、滑轮凳
    chairTypes: ['normal', 'spring', 'bomb', 'ice', 'fake', 'wheel'],
    specialChairRatio: 0.3,   // 30%概率出现特殊椅子
    minSpecialChairs: 1,      // 至少1个特殊椅子

    // NPC行为配置
    npcBehavior: 'random',    // 随机移动
    npcMoveSpeed: 50,
  },
};

// 获取关卡配置
export function getLevelConfig(levelId: number): LevelConfig {
  return LEVEL_CONFIGS[levelId] || LEVEL_CONFIGS[1];
}

// 获取所有关卡ID
export function getAllLevelIds(): number[] {
  return Object.keys(LEVEL_CONFIGS).map(Number);
}

// 总关卡数
export const TOTAL_LEVELS = Object.keys(LEVEL_CONFIGS).length;