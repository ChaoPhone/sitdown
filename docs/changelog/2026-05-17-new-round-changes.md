# 新一轮更改计划文档

## 需求来源
- 飞书文档：动物属性 (FtIowm9gziYFnfk6ra0c5AeinCc)
- 飞书文档：关卡设计 - 玩家旅程 (NTm8wpjuvi9oOYkzAr5cONByntg)

---

## 一、用户决策确认

### 核心决策（三轮提问结果）

| 问题 | 决策 |
|------|------|
| 初始角色选择时机 | 菜单后弹出选择界面 |
| 金币保存方式 | localStorage持久化保存 |
| NPC技能 | NPC具备角色技能效果 |
| 教学暂停机制 | 全屏遮罩+自动继续 |
| 角色切换入口 | 每关开始前可切换 |
| 难度选择时机 | 教学关卡后选择难度 |
| 关卡设计模式 | 教学关+随机模式 |
| 角色解锁机制 | 金币购买解锁 |
| 新手引导内容 | 现有图片素材 + 椅子规则图 |
| NPC数量 | 教学关固定，后续根据难度确定 |
| 金币消耗用途 | 购买角色、解锁难度 |

---

## 二、动物属性系统

### 8种角色配置

| ID | 动物 | 类型 | 技能 | 价格 |
|----|------|------|------|------|
| 1 | 兔子 | 速度 | 弹簧凳不会弹起 | 200 |
| 2 | 熊猫 | 防御 | 初始1次护盾 | 320 |
| 3 | 狗 | 普通 | 无技能 | 免费 |
| 4 | 猫 | 普通 | 无技能 | 免费 |
| 5 | 熊 | 力量 | 撞人击退增强 | 300 |
| 6 | 小鸡 | 爆发 | 最后3秒减速20% | 280 |
| 7 | 羊 | 稳定 | 被撞后击退减少 | 200 |
| 8 | 刺猬 | 控制 | 碰撞眩晕2秒 | 260 |

**注意**：素材顺序为 rabbit(1), panda(2), dog(3), cat(4), bear(5), chicken(6)，需新增羊(7)和刺猬(8)素材

### 技能实现方案

1. **弹簧免疫（兔子）**：在 ChairEffectManager 中检测玩家类型，跳过 spring 效果
2. **护盾（熊猫）**：新增 ShieldManager，碰撞时消耗护盾免疫一次击退
3. **击退增强（熊）**：碰撞计算时乘以击退系数 1.5
4. **减速抗性（小鸡）**：最后3秒时速度衰减减半
5. **击退抗性（羊）**：被撞后击退系数 0.5
6. **眩晕（刺猬）**：碰撞对方时使其进入眩晕状态2秒

---

## 三、新手引导系统

### 关卡流程

```
MenuScene → 点击开始 → CharacterSelectScene → GameScene(Tutorial1) → Level2Scene(Tutorial2) → Level3Scene(Tutorial3) → 难度选择 → RandomLevelScene
```

### 第一关（15s）
- 显示 level1.png 引导图
- 文字提示："选择小狗/小猫为初始角色"
- 拖拽蓄力教学 + 瞄准教学
- 时间暂停机制：提示出现时暂停，点击确认恢复

### 第二关（30s）
- 显示 level2.png + chair_rules 图片
- 展示功能椅子介绍（弹簧、炸弹、冰冻、假凳、滑轮）
- 让玩家自由体验

### 第三关（30s）
- 显示 level3.png
- NPC加入 + 碰撞演示
- NPC具备各自角色技能

### 教学暂停实现
- 全屏半透明遮罩（opacity: 0.7）
- 居中提示框显示图片/文字
- 点击确认按钮后自动恢复倒计时继续

---

## 四、金币系统

### 金币获取
| 难度 | 金币奖励 |
|------|----------|
| 低难度 | 50~80 随机 |
| 高难度 | 120~150 随机 |

### 金币消耗
- 购买角色：按飞书文档价格
- 解锁难度：高难度解锁消耗 500 金币

### 持久化方案
```typescript
interface GameData {
  coins: number;           // 金币余额
  ownedCharacters: string[]; // 已拥有角色ID
  currentDifficulty: 'low' | 'high';
  unlockedDifficulties: string[];
}

// localStorage key: 'sitdown-game-data'
```

---

## 五、NPC AI系统

### NPC类型
1. **追踪型**：瞄准玩家当前位置发射
2. **凳子型**：瞄准凳子发射

### NPC行为特点
- 不显示蓄力条
- 瞬间蓄力完成
- 随机初始速度
- 具备角色技能效果

### 实现方案
新增 `src/ai/NPCController.ts`：
- 计算发射角度（玩家位置/凳子位置）
- 定时发射（间隔随机）
- 技能效果处理

---

## 六、难度配置

### 低难度
- 4个功能凳 + 2个普通凳
- 5个NPC
- 金币奖励：50~80

### 高难度
- 5个功能凳 + 1个普通凳
- 6个NPC
- 金币奖励：120~150

---

## 七、新增场景

| 场景 | 功能 |
|------|------|
| CharacterSelectScene | 角色选择/购买界面 |
| Level3Scene | 第三关教学关 |
| DifficultySelectScene | 难度选择界面 |
| RandomLevelScene | 随机模式关卡 |

---

## 八、现有素材评估

### 已有素材
- 角色：rabbit, panda, dog, cat, bear, chicken（缺羊、刺猬）
- 椅子：7种普通 + 5种特殊（bomb, ice, fake, wheel, spring）
- 按钮：play, pause, settings, character, map 等
- 引导图：rules.png, level1-3.png, chair_rules/

### 需新增素材
- 羊：sheep-front, sheep-back, sheep-side
- 刺猬：hedgehog-front, hedgehog-back, hedgehog-side
- 金币图标：coin.png
- 护盾特效：shield-effect.png

---

## 九、实施步骤

### Phase 1：基础架构（预计修改 200+ 行）
1. 创建 `src/config/characters.ts` 角色配置
2. 创建 `src/config/gameData.ts` 金币持久化
3. 创建 `src/skills/` 技能系统目录

### Phase 2：角色系统（预计修改 300+ 行）
1. 创建 CharacterSelectScene
2. 实现角色购买逻辑
3. 实现技能效果

### Phase 3：新手引导（预计修改 200+ 行）
1. 实现教学暂停机制
2. 集成 level1-3.png 图片
3. 创建 Level3Scene

### Phase 4：NPC AI（预计修改 150+ 行）
1. 创建 NPCController
2. 实现追踪/凳子型AI
3. NPC技能集成

### Phase 5：金币与难度（预计修改 100+ 行）
1. 金币结算界面
2. 难度选择界面
3. 随机关卡生成

---

## 十、文件结构规划

```
src/
├── config/
│   ├── characters.ts      # 角色配置（新增）
│   ├── gameData.ts        # 金币持久化（新增）
│   └── levels.ts          # 关卡配置（修改）
├── skills/
│   ├── SkillBase.ts       # 技能基类（新增）
│   ├── ShieldSkill.ts     # 护盾技能（新增）
│   ├── StunSkill.ts       # 眩晕技能（新增）
│   └── ...                # 其他技能
├── ai/
│   ├── NPCController.ts   # NPC AI（新增）
│   └── NPCBehavior.ts     # NPC行为类型（新增）
├── scenes/
│   ├── CharacterSelectScene.ts  # 角色选择（新增）
│   ├── Level3Scene.ts           # 第三关（新增）
│   ├── DifficultySelectScene.ts # 难度选择（新增）
│   ├── RandomLevelScene.ts      # 随机关卡（新增）
│   └── TutorialOverlay.ts       # 教学遮罩组件（新增）
└── ui/
    ├── CoinDisplay.ts     # 金币显示（新增）
    └── CharacterShop.ts   # 角色商店（新增）
```

---

创建日期：2026-05-17
状态：待实施