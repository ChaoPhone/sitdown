// 配置统一导出入口
// 保留此文件以兼容现有导入路径

// 从全局配置导出
export {
  // 画布尺寸
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  // 物理参数
  WALL_RESTITUTION,
  STILL_THRESHOLD,
  // 弹射参数
  MAX_PULL,
  POWER_SCALE,
  GRAB_DISTANCE,
  // 边界参数
  BOUNDARY_PADDING,
  // 素材标准尺寸
  ASSET_STANDARD_SIZE,
  // 显示尺寸
  PLAYER_DISPLAY_HEIGHT,
  NPC_DISPLAY_HEIGHT,
  STOOL_DISPLAY_HEIGHT,
  STOOL_RADIUS,
  // 角色物理数据
  CHARACTER_PHYSICS,
  // 素材路径
  ASSETS,
  CHAIR_ASSETS,
  UI_ASSETS,
  COUNTDOWN_ASSETS,
  // 椅子生成规则
  CHAIR_GENERATION_X_MAX_RATIO,
  CHAIR_GENERATION_Y_MIN_RATIO,
} from './global';

// 类型导出
export type { NPCBehaviorType } from './global';
export type { LevelConfig } from './levels';
export type { ChairType } from '../chairs/ChairTypes';

// 关卡配置导出
export {
  LEVEL_CONFIGS,
  getLevelConfig,
  getAllLevelIds,
  TOTAL_LEVELS,
} from './levels';

// 兼容旧代码的 LEVEL_CONFIG（映射到 LEVEL_CONFIGS）
export { LEVEL_CONFIGS as LEVEL_CONFIG } from './levels';