# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## 项目概述

"凳子大作战"是一款基于 Phaser.js 的 H5 手机小游戏，核心玩法为蓄力弹射抢凳子。玩家反向拖拽角色（类似愤怒的小鸟），松手后角色像冰球一样滑行，在倒计时结束时坐到凳子上获胜。

## 常用命令

```bash
npm run dev          # 启动开发服务器 (默认 http://localhost:5173)
npm run build        # TypeScript 编译 + Vite 构建
npm run preview      # 预览构建产物
npm run typecheck    # TypeScript 类型检查（修改 TS/JS 文件后务必运行）
```

## 架构

**场景流程**：BootScene（资源加载）→ MenuScene（主菜单）→ GameScene（第一关）→ Level2Scene（第二关）

**核心文件**：
- `src/main.ts` - Phaser.Game 配置，注册所有场景
- `src/config/constants.ts` - 画布尺寸、物理参数、素材路径、关卡配置
- `src/scenes/BootScene.ts` - 资源预加载与进度条
- `src/scenes/GameScene.ts` - 第一关：基础弹射抢凳子
- `src/scenes/Level2Scene.ts` - 第二关：含特殊凳子（假/弹簧/冰冻）

**GameState 状态机**：`'waiting' | 'playing' | 'paused' | 'ended'`

## 物理系统

自定义摩擦减速物理（非 Arcade Physics 自动模拟）：

```typescript
// 摩擦减速（每帧）
vx *= Math.pow(FRICTION, dt * 60);
vy *= Math.pow(FRICTION, dt * 60);

// 静止检测阈值
STILL_THRESHOLD = 0.08

// 边界反弹
WALL_RESTITUTION = 0.92
```

**动量碰撞公式**（角色间）：
```
v1' = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2) * elasticity
```

角色物理数据定义在 `CHARACTER_PHYSICS`（质量、弹性、摩擦系数）。

## 素材规范

**路径**：
- 角色：`/images/characters/{id}_{name}/`（如 `1_rabbit/rabbit-front.png`）
- 凳子：`/images/Chairs/`（如 `chair-1.png`, `fake.png`, `spring.png`）
- 按钮：`/images/buttons/`（如 `play.png`, `pause.png`）
- 倒计时：`/images/countdown_nums/`（`1.png` ~ `10.png`）

**角色视图切换**：
- 向右/下：`rabbit-front`
- 向上：`rabbit-back`
- 向左：`rabbit-side` + `flipX = false`
- 向右：`rabbit-side` + `flipX = true`（水平翻转）

## 关键机制

**暂停**：Space/ESC 键（桌面）+ 右上角 btn-pause 按钮（手机）

**等待开始**：每场比赛前显示"点击屏幕开始战斗"，用户点击后进入 playing 状态

**胜利判定**：倒计时结束时，角色中心点落在凳子碰撞半径内即获胜

**特殊凳子效果**（Level2Scene）：
- `fake`：坐下立即失败
- `spring`：反弹玩家（速度反转 × 1.5）
- `ice`：冻结 3 秒，速度减半