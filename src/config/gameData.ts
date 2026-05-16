// 金币与游戏数据持久化系统
// 使用 localStorage 存储用户数据

// ==================== 游戏数据接口 ====================
export interface GameData {
  coins: number;                   // 金币余额
  ownedCharacters: string[];       // 已拥有角色ID列表
  currentCharacter: string;        // 当前使用角色ID
  unlockedDifficulties: string[];  // 已解锁难度列表
  completedTutorials: number[];     // 已完成的教学关卡ID
  totalGamesPlayed: number;        // 总游戏次数
  totalWins: number;               // 总胜利次数
}

// ==================== 默认游戏数据 ====================
const DEFAULT_GAME_DATA: GameData = {
  coins: 0,
  ownedCharacters: ['cat', 'dog'],  // 初始拥有猫和狗
  currentCharacter: 'cat',          // 默认使用猫
  unlockedDifficulties: ['low'],    // 默认解锁低难度
  completedTutorials: [],
  totalGamesPlayed: 0,
  totalWins: 0,
};

// ==================== localStorage 键名 ====================
const STORAGE_KEY = 'sitdown-game-data';

// ==================== 金币奖励配置 ====================
export const COIN_REWARDS = {
  low: { min: 50, max: 80 },    // 低难度奖励范围
  high: { min: 120, max: 150 }, // 高难度奖励范围
};

// ==================== 难度解锁费用 ====================
export const DIFFICULTY_UNLOCK_COST = {
  high: 500,  // 高难度解锁费用
};

// ==================== GameDataManager 类 ====================
export class GameDataManager {
  private static instance: GameDataManager;
  private data: GameData;

  private constructor() {
    this.data = this.loadFromStorage();
  }

  // 单例模式
  static getInstance(): GameDataManager {
    if (!GameDataManager.instance) {
      GameDataManager.instance = new GameDataManager();
    }
    return GameDataManager.instance;
  }

  // 从 localStorage 加载
  private loadFromStorage(): GameData {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as GameData;
        // 合并默认数据（防止新增字段丢失）
        return { ...DEFAULT_GAME_DATA, ...parsed };
      }
    } catch (e) {
      console.warn('加载游戏数据失败，使用默认数据', e);
    }
    return DEFAULT_GAME_DATA;
  }

  // 保存到 localStorage
  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('保存游戏数据失败', e);
    }
  }

  // ==================== 读取方法 ====================

  getGameData(): GameData {
    return { ...this.data };
  }

  getCoins(): number {
    return this.data.coins;
  }

  getOwnedCharacters(): string[] {
    return [...this.data.ownedCharacters];
  }

  getCurrentCharacter(): string {
    return this.data.currentCharacter;
  }

  hasCharacter(characterId: string): boolean {
    return this.data.ownedCharacters.includes(characterId);
  }

  isDifficultyUnlocked(difficulty: string): boolean {
    return this.data.unlockedDifficulties.includes(difficulty);
  }

  getCompletedTutorials(): number[] {
    return [...this.data.completedTutorials];
  }

  isTutorialCompleted(tutorialId: number): boolean {
    return this.data.completedTutorials.includes(tutorialId);
  }

  // ==================== 修改方法 ====================

  // 增加金币
  addCoins(amount: number): void {
    this.data.coins += amount;
    this.saveToStorage();
  }

  // 减少金币（返回是否成功）
  spendCoins(amount: number): boolean {
    if (this.data.coins >= amount) {
      this.data.coins -= amount;
      this.saveToStorage();
      return true;
    }
    return false;
  }

  // 购买角色
  purchaseCharacter(characterId: string, price: number): { success: boolean; message: string } {
    if (this.hasCharacter(characterId)) {
      return { success: false, message: '已拥有该角色' };
    }
    if (!this.spendCoins(price)) {
      return { success: false, message: '金币不足' };
    }
    this.data.ownedCharacters.push(characterId);
    this.saveToStorage();
    return { success: true, message: '购买成功' };
  }

  // 切换当前角色
  setCurrentCharacter(characterId: string): boolean {
    if (!this.hasCharacter(characterId)) {
      return false;
    }
    this.data.currentCharacter = characterId;
    this.saveToStorage();
    return true;
  }

  // 解锁难度
  unlockDifficulty(difficulty: string): { success: boolean; message: string } {
    if (this.isDifficultyUnlocked(difficulty)) {
      return { success: false, message: '已解锁该难度' };
    }
    const cost = DIFFICULTY_UNLOCK_COST[difficulty as keyof typeof DIFFICULTY_UNLOCK_COST];
    if (cost && !this.spendCoins(cost)) {
      return { success: false, message: '金币不足' };
    }
    this.data.unlockedDifficulties.push(difficulty);
    this.saveToStorage();
    return { success: true, message: '解锁成功' };
  }

  // 标记教学关卡完成
  markTutorialCompleted(tutorialId: number): void {
    if (!this.isTutorialCompleted(tutorialId)) {
      this.data.completedTutorials.push(tutorialId);
      this.saveToStorage();
    }
  }

  // 记录游戏结果
  recordGameResult(won: boolean, difficulty: 'low' | 'high'): number {
    this.data.totalGamesPlayed++;
    if (won) {
      this.data.totalWins++;
      // 计算金币奖励
      const rewardConfig = COIN_REWARDS[difficulty];
      const reward = Math.floor(Math.random() * (rewardConfig.max - rewardConfig.min + 1)) + rewardConfig.min;
      this.addCoins(reward);
      this.saveToStorage();
      return reward;
    }
    this.saveToStorage();
    return 0;
  }

  // 重置数据（调试用）
  resetData(): void {
    this.data = DEFAULT_GAME_DATA;
    this.saveToStorage();
  }
}

// ==================== 导出单例实例 ====================
export const gameDataManager = GameDataManager.getInstance();