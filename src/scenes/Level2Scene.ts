import Phaser from 'phaser';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  WALL_RESTITUTION,
  STILL_THRESHOLD,
  MAX_PULL,
  POWER_SCALE,
  GRAB_DISTANCE,
  PLAYER_DISPLAY_HEIGHT,
  STOOL_RADIUS,
  STOOL_DISPLAY_HEIGHT,
  NPC_DISPLAY_HEIGHT,
  BOUNDARY_PADDING,
  CHARACTER_PHYSICS,
  ASSET_STANDARD_SIZE,
  CHAIR_GENERATION_X_MAX_RATIO,
  CHAIR_GENERATION_Y_MIN_RATIO,
  getLevelConfig,
  ChairType,
} from '../config/constants';
import { ChairEffectManager } from '../chairs/ChairEffectManager';
import { PhysicsBodyLike } from '../chairs/ChairEffects';

interface PhysicsBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  sprite: Phaser.GameObjects.Sprite;
  type: 'RABBIT' | 'PANDA';
}

interface PlayerEffects {
  speedMultiplier: number;
  frozen: boolean;
  frozenTimer: number;
}

type GameState = 'waiting' | 'playing' | 'paused' | 'ended';

export class Level2Scene extends Phaser.Scene {
  // 关卡配置
  private levelConfig = getLevelConfig(2);

  private gameState: GameState = 'waiting';
  private countdown: number = this.levelConfig.countdown;
  private timeSinceLastSecond: number = 0;
  private result: 'win' | 'lose' | null = null;
  private isPaused: boolean = false;

  private playerBody!: PhysicsBody;
  private playerEffects!: PlayerEffects;

  private isDragging: boolean = false;
  private dragX: number = 0;
  private dragY: number = 0;
  private grabbedX: number = 0;
  private grabbedY: number = 0;

  private npcBodies: PhysicsBody[] = [];
  private chairManager!: ChairEffectManager;

  private aimGraphics!: Phaser.GameObjects.Graphics;
  private countdownSprite!: Phaser.GameObjects.Sprite;
  private timerContainer!: Phaser.GameObjects.Container;
  private endContainer: Phaser.GameObjects.Container | null = null;
  private pauseContainer: Phaser.GameObjects.Container | null = null;
  private waitingContainer: Phaser.GameObjects.Container | null = null;
  private pauseBtn!: Phaser.GameObjects.Sprite;

  constructor() {
    super({ key: 'Level2Scene' });
  }

  create(): void {
    this.chairManager = new ChairEffectManager(this);
    this.createBackground();
    this.createStools();
    this.createNPCs();
    this.createPlayer();
    this.initPlayerEffects();
    this.aimGraphics = this.add.graphics();
    this.createTimerUI();
    this.createPauseButton();
    this.createLevelIndicator();
    this.setupKeyboardControls();
    this.setupInteraction();

    this.cameras.main.fadeIn(300);
    this.showWaitingScreen();
  }

  private createBackground(): void {
    const bg = this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 'background');
    const scale = Math.max(CANVAS_WIDTH / 1920, CANVAS_HEIGHT / 1080);
    bg.setScale(scale);
  }

  private createLevelIndicator(): void {
    const levelText = this.add.text(CANVAS_WIDTH - 70, 20, '第二关', {
      font: 'bold 16px "PingFang SC", "Microsoft YaHei", Arial',
      color: '#ffffff',
    });
    levelText.setOrigin(0.5, 0.5);
    levelText.setBackgroundColor('#ff9800');
    levelText.setPadding(8, 4, 8, 4);
  }

  private createStools(): void {
    const stoolCount = Phaser.Math.Between(this.levelConfig.stoolCount.min, this.levelConfig.stoolCount.max);
    const positions = this.generateRandomPositions(stoolCount, STOOL_DISPLAY_HEIGHT / 2, true);

    const normalChairs = ['chair-normal-1', 'chair-normal-2', 'chair-normal-3', 'chair-normal-4', 'chair-normal-5'];
    // 根据飞书文档的特殊椅子类型
    const specialChairs: { key: string; type: ChairType }[] = [
      { key: 'chair-spring', type: 'spring' },
      { key: 'chair-bomb', type: 'bomb' },
      { key: 'chair-ice', type: 'ice' },
      { key: 'chair-fake', type: 'fake' },
      { key: 'chair-wheel', type: 'wheel' },
    ];

    const scale = STOOL_DISPLAY_HEIGHT / ASSET_STANDARD_SIZE.CHAIR;

    for (let i = 0; i < positions.length; i++) {
      const pos = positions[i];

      let chairData: { key: string; type: ChairType };

      // 确保至少有2个普通凳子和1个特殊凳子
      if (i < 2) {
        chairData = { key: normalChairs[i % normalChairs.length], type: 'normal' };
      } else if (i === 2) {
        // 第3个必定是特殊凳子
        chairData = specialChairs[Phaser.Math.Between(0, specialChairs.length - 1)];
      } else if (Phaser.Math.Between(0, 10) < 3) {
        // 30%概率出现特殊凳子
        chairData = specialChairs[Phaser.Math.Between(0, specialChairs.length - 1)];
      } else {
        chairData = { key: normalChairs[Phaser.Math.Between(0, normalChairs.length - 1)], type: 'normal' };
      }

      const sprite = this.add.sprite(pos.x, pos.y, chairData.key);
      sprite.setScale(scale);

      // 使用 ChairEffectManager 注册凳子
      this.chairManager.registerStool({
        sprite,
        type: chairData.type,
        active: true,
      });
    }
  }

  private createNPCs(): void {
    const positions = this.generateRandomPositions(this.levelConfig.npcCount, NPC_DISPLAY_HEIGHT / 2, false);
    const scale = NPC_DISPLAY_HEIGHT / ASSET_STANDARD_SIZE.CHARACTER;

    for (const pos of positions) {
      const sprite = this.add.sprite(pos.x, pos.y, 'panda-front');
      sprite.setScale(scale);

      this.npcBodies.push({
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        sprite,
        type: 'PANDA',
      });

      const label = this.add.text(pos.x, pos.y - NPC_DISPLAY_HEIGHT / 2 - 10, 'NPC', {
        font: '10px Arial',
        color: '#ffffff',
        backgroundColor: '#333333',
      });
      label.setOrigin(0.5, 0.5);
      label.setPadding(4, 2, 4, 2);
    }
  }

  private createPlayer(): void {
    const startX = 85;
    const startY = CANVAS_HEIGHT - 85;
    const scale = PLAYER_DISPLAY_HEIGHT / ASSET_STANDARD_SIZE.CHARACTER;

    const sprite = this.add.sprite(startX, startY, 'rabbit-front');
    sprite.setScale(scale);

    const arrow = this.add.text(startX, startY - PLAYER_DISPLAY_HEIGHT / 2 - 15, '▼', {
      font: '16px Arial',
      color: '#ffffff',
    });
    arrow.setOrigin(0.5, 0.5);

    const label = this.add.text(startX, startY + PLAYER_DISPLAY_HEIGHT / 2 + 5, '玩家', {
      font: '11px Arial',
      color: '#ffffff',
      backgroundColor: '#2196F3',
    });
    label.setOrigin(0.5, 0.5);
    label.setPadding(6, 2, 6, 2);

    this.playerBody = {
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      sprite,
      type: 'RABBIT',
    };
  }

  private initPlayerEffects(): void {
    this.playerEffects = { speedMultiplier: 1.0, frozen: false, frozenTimer: 0 };
  }

  private generateRandomPositions(count: number, radius: number, isStool: boolean): { x: number; y: number }[] {
    const positions: { x: number; y: number }[] = [];
    const attempts = 50;
    const playerRadius = CHARACTER_PHYSICS.RABBIT.radius;
    const playerZone = { x: 85, y: CANVAS_HEIGHT - 85, radius: playerRadius + 50 };

    // 使用全局配置的椅子生成规则
    const stoolMaxX = CANVAS_WIDTH * CHAIR_GENERATION_X_MAX_RATIO;
    const stoolMinY = CANVAS_HEIGHT * CHAIR_GENERATION_Y_MIN_RATIO;

    for (let i = 0; i < count; i++) {
      let placed = false;
      for (let a = 0; a < attempts && !placed; a++) {
        let x: number, y: number;

        if (isStool) {
          // 凳子：使用全局生成规则（下半部分）
          x = Phaser.Math.Between(BOUNDARY_PADDING + radius, stoolMaxX - radius);
          y = Phaser.Math.Between(stoolMinY + radius, CANVAS_HEIGHT - BOUNDARY_PADDING - radius);
        } else {
          x = Phaser.Math.Between(BOUNDARY_PADDING + radius, CANVAS_WIDTH - BOUNDARY_PADDING - radius);
          y = Phaser.Math.Between(CANVAS_HEIGHT / 3, CANVAS_HEIGHT * 2 / 3);
        }

        let overlap = false;
        if (this.dist(x, y, playerZone.x, playerZone.y) < playerZone.radius + radius + 30) overlap = true;

        for (const pos of positions) {
          if (this.dist(x, y, pos.x, pos.y) < radius * 2 + 30) { overlap = true; break; }
        }

        if (!isStool) {
          const stools = this.chairManager.getStools();
          for (const stool of stools) {
            if (this.dist(x, y, stool.sprite.x, stool.sprite.y) < STOOL_RADIUS + radius + 30) { overlap = true; break; }
          }
        }

        if (!overlap) { positions.push({ x, y }); placed = true; }
      }
    }
    return positions;
  }

  private createTimerUI(): void {
    this.timerContainer = this.add.container(CANVAS_WIDTH / 2, 35);
    this.countdownSprite = this.add.sprite(0, 0, `countdown-${this.levelConfig.countdown}`);
    this.countdownSprite.setScale(0.45);
    this.timerContainer.add([this.countdownSprite]);
    this.timerContainer.setVisible(false);
  }

  private createPauseButton(): void {
    this.pauseBtn = this.add.sprite(CANVAS_WIDTH - 30, 30, 'btn-pause');
    this.pauseBtn.setScale(0.25);
    this.pauseBtn.setOrigin(0.5, 0.5);
    this.pauseBtn.setInteractive({ useHandCursor: true });

    this.pauseBtn.on('pointerdown', () => this.togglePause());
    this.pauseBtn.on('pointerover', () => this.pauseBtn.setScale(0.28));
    this.pauseBtn.on('pointerout', () => this.pauseBtn.setScale(0.25));
  }

  private setupKeyboardControls(): void {
    this.input.keyboard!.on('keydown-SPACE', () => this.togglePause());
    this.input.keyboard!.on('keydown-ESC', () => this.togglePause());
  }

  private togglePause(): void {
    if (this.gameState === 'ended' || this.gameState === 'waiting') return;
    if (this.isPaused) this.resumeGame();
    else this.pauseGame();
  }

  private pauseGame(): void {
    if (this.gameState !== 'playing') return;
    this.isPaused = true;
    this.gameState = 'paused';

    this.pauseContainer = this.add.container(0, 0);
    const overlay = this.add.rectangle(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT, 0x000000, 0.5);

    const pauseTitle = this.add.sprite(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60, 'btn-pause');
    pauseTitle.setScale(0.5);

    const hintText = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20, '游戏暂停', {
      font: 'bold 24px "PingFang SC", "Microsoft YaHei", Arial',
      color: '#ffffff',
    });
    hintText.setOrigin(0.5, 0.5);

    const resumeBtn = this.createImageButton(CANVAS_WIDTH / 2 - 80, CANVAS_HEIGHT / 2 + 60, 'btn-continue', () => this.resumeGame());
    const homeBtn = this.createImageButton(CANVAS_WIDTH / 2 + 80, CANVAS_HEIGHT / 2 + 60, 'btn-home', () => this.scene.start('MenuScene'));

    this.pauseContainer.add([overlay, pauseTitle, hintText, resumeBtn, homeBtn]);
  }

  private resumeGame(): void {
    this.isPaused = false;
    this.gameState = 'playing';
    if (this.pauseContainer) {
      this.pauseContainer.destroy();
      this.pauseContainer = null;
    }
  }

  private showWaitingScreen(): void {
    this.gameState = 'waiting';
    this.waitingContainer = this.add.container(0, 0);

    const overlay = this.add.rectangle(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT, 0x000000, 0.4);
    const hintText = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, '点击屏幕开始战斗', {
      font: 'bold 20px "PingFang SC", "Microsoft YaHei", Arial',
      color: '#ffffff',
    });
    hintText.setOrigin(0.5, 0.5);

    overlay.setInteractive();
    overlay.on('pointerdown', () => {
      this.hideWaitingScreen();
      this.startGame();
    });

    this.waitingContainer.add([overlay, hintText]);
  }

  private hideWaitingScreen(): void {
    if (this.waitingContainer) {
      this.waitingContainer.destroy();
      this.waitingContainer = null;
    }
  }

  private showEndScreen(): void {
    this.gameState = 'ended';
    const isWin = this.result === 'win';
    this.isPaused = false;

    this.endContainer = this.add.container(0, 0);
    const overlay = this.add.rectangle(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT, 0x000000, 0.6);

    const resultImage = this.add.sprite(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80, isWin ? 'btn-win' : 'btn-lose');
    resultImage.setScale(0.5);
    resultImage.setOrigin(0.5, 0.5);

    const subtitle = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10, isWin ? '恭喜通关！' : '再试一次吧', {
      font: '18px "PingFang SC", "Microsoft YaHei", Arial',
      color: '#ffffff',
    });
    subtitle.setOrigin(0.5, 0.5);

    this.endContainer.add([overlay, resultImage, subtitle]);

    if (isWin) {
      const homeBtn = this.createImageButton(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70, 'btn-home', () => this.scene.start('MenuScene'));
      this.endContainer.add([homeBtn]);
    } else {
      const retryBtn = this.createImageButton(CANVAS_WIDTH / 2 - 80, CANVAS_HEIGHT / 2 + 70, 'btn-play', () => {
        this.hideEndScreen();
        this.showWaitingScreen();
      });
      const homeBtn = this.createImageButton(CANVAS_WIDTH / 2 + 80, CANVAS_HEIGHT / 2 + 70, 'btn-home', () => this.scene.start('MenuScene'));
      this.endContainer.add([retryBtn, homeBtn]);
    }
  }

  private hideEndScreen(): void {
    if (this.endContainer) {
      this.endContainer.destroy();
      this.endContainer = null;
    }
    this.resetGame();
  }

  private createImageButton(x: number, y: number, imageKey: string, callback: () => void): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const sprite = this.add.sprite(0, 0, imageKey);
    sprite.setScale(0.35);

    container.add([sprite]);
    container.setSize(sprite.width * 0.35, sprite.height * 0.35);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => sprite.setScale(0.4));
    container.on('pointerout', () => sprite.setScale(0.35));
    container.on('pointerdown', callback);

    return container;
  }

  private startGame(): void {
    this.gameState = 'playing';
    this.countdown = this.levelConfig.countdown;
    this.timeSinceLastSecond = 0;
    this.result = null;
    this.isPaused = false;
    this.isDragging = false;
    this.initPlayerEffects();
    this.timerContainer.setVisible(true);
    this.updateTimerDisplay();
  }

  private resetGame(): void {
    this.playerBody.x = 85;
    this.playerBody.y = CANVAS_HEIGHT - 85;
    this.playerBody.vx = 0;
    this.playerBody.vy = 0;
    this.playerBody.sprite.setPosition(this.playerBody.x, this.playerBody.y);
    this.playerBody.sprite.setTexture('rabbit-front');

    // 使用 ChairEffectManager 清空并重建凳子
    this.chairManager.clearStools();
    const stools = this.chairManager.getStools();
    for (const stool of stools) {
      stool.sprite.destroy();
    }
    this.createStools();

    this.npcBodies.forEach(n => n.sprite.destroy());
    this.npcBodies = [];
    this.createNPCs();

    this.initPlayerEffects();
    this.playerBody.sprite.clearTint();

    this.timerContainer.setVisible(false);
    this.aimGraphics.clear();
  }

  private setupInteraction(): void {
    const playerRadius = CHARACTER_PHYSICS.RABBIT.radius;

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.gameState !== 'playing' || this.isPaused) return;
      if (this.playerEffects.frozen) return; // 冻结时无法操作
      if (this.dist(pointer.x, pointer.y, this.playerBody.x, this.playerBody.y) <= GRAB_DISTANCE + playerRadius) {
        this.isDragging = true;
        this.dragX = pointer.x;
        this.dragY = pointer.y;
        this.grabbedX = this.playerBody.x;
        this.grabbedY = this.playerBody.y;
        this.playerBody.vx = 0;
        this.playerBody.vy = 0;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || this.gameState !== 'playing' || this.isPaused) return;
      this.dragX = pointer.x;
      this.dragY = pointer.y;

      const dx = pointer.x - this.grabbedX;
      const dy = pointer.y - this.grabbedY;
      const d = Math.hypot(dx, dy);
      if (d > 0) {
        const pull = Math.min(d, MAX_PULL);
        this.playerBody.x = this.grabbedX + (dx / d) * pull * 0.08;
        this.playerBody.y = this.grabbedY + (dy / d) * pull * 0.08;
      }
      this.clampBody(this.playerBody);
      this.playerBody.sprite.setPosition(this.playerBody.x, this.playerBody.y);
      this.updatePlayerDirection(dx, dy);
    });

    this.input.on('pointerup', () => this.releaseDrag());
    this.input.on('pointerout', () => this.releaseDrag());
  }

  private releaseDrag(): void {
    if (!this.isDragging || this.gameState !== 'playing' || this.isPaused) return;

    const dx = this.playerBody.x - this.dragX;
    const dy = this.playerBody.y - this.dragY;
    const d = Math.hypot(dx, dy);

    if (d > 5) {
      const pullDist = Math.min(d, MAX_PULL);
      const power = pullDist * POWER_SCALE * this.playerEffects.speedMultiplier;
      this.playerBody.vx = (dx / d) * power;
      this.playerBody.vy = (dy / d) * power;
    }

    this.playerBody.x = this.grabbedX;
    this.playerBody.y = this.grabbedY;
    this.playerBody.sprite.setPosition(this.playerBody.x, this.playerBody.y);

    this.isDragging = false;
    this.aimGraphics.clear();
  }

  private updatePlayerDirection(dx: number, dy: number): void {
    const angle = Math.atan2(dy, dx);
    const deg = angle * 180 / Math.PI;

    if (deg > -45 && deg < 45) this.playerBody.sprite.setTexture('rabbit-front');
    else if (deg >= 45 && deg < 135) this.playerBody.sprite.setTexture('rabbit-front');
    else if (deg >= -135 && deg < -45) this.playerBody.sprite.setTexture('rabbit-back');
    else this.playerBody.sprite.setTexture('rabbit-side');
  }

  private clampBody(body: PhysicsBody): void {
    const radius = CHARACTER_PHYSICS[body.type].radius;
    body.x = Phaser.Math.Clamp(body.x, radius, CANVAS_WIDTH - radius);
    body.y = Phaser.Math.Clamp(body.y, radius, CANVAS_HEIGHT - radius);
  }

  update(_time: number, delta: number): void {
    if (this.gameState !== 'playing' || this.isPaused) return;
    const dt = delta / 1000;

    // 更新冻结状态
    if (this.playerEffects.frozen) {
      this.playerEffects.frozenTimer -= dt;
      if (this.playerEffects.frozenTimer <= 0) {
        this.playerEffects.frozen = false;
        this.playerEffects.speedMultiplier = 1.0;
        this.playerBody.sprite.clearTint();
      }
    }

    if (!this.isDragging) {
      this.updateAllPhysics(dt);
      this.checkCollisions();

      // 使用 ChairEffectManager 处理椅子效果
      this.updateChairEffects(delta);

      this.updateTimer(dt);
    } else {
      this.drawAimPreview();
    }

    this.playerBody.sprite.setPosition(this.playerBody.x, this.playerBody.y);
    for (const npc of this.npcBodies) {
      npc.sprite.setPosition(npc.x, npc.y);
    }

    // 更新滑轮凳位置显示
    for (const stool of this.chairManager.getStools()) {
      stool.sprite.setPosition(stool.sprite.x, stool.sprite.y);
    }
  }

  private updateChairEffects(delta: number): void {
    const context = this.chairManager.createContext(
      this.playerBody as PhysicsBodyLike,
      this.npcBodies as PhysicsBodyLike[],
      (effect, data) => this.handlePlayerEffect(effect, data)
    );

    // 检测玩家与凳子的接触
    this.chairManager.checkContacts(this.playerBody as PhysicsBodyLike, context);

    // 更新持续效果（滑轮凳移动等）
    this.chairManager.update(delta, context);
  }

  private handlePlayerEffect(effect: string, data?: unknown): void {
    if (effect === 'freeze') {
      const freezeData = data as { duration: number };
      this.playerEffects.frozen = true;
      this.playerEffects.frozenTimer = freezeData.duration;
      this.playerEffects.speedMultiplier = 0.5;
      this.playerBody.sprite.setTint(0x88ccff);
    }
  }

  private updateAllPhysics(dt: number): void {
    this.updateBodyPhysics(this.playerBody, dt);
    for (const npc of this.npcBodies) {
      this.updateBodyPhysics(npc, dt);
    }
  }

  private updateBodyPhysics(body: PhysicsBody, dt: number): void {
    const physics = CHARACTER_PHYSICS[body.type];
    const radius = physics.radius;
    let friction = physics.friction;

    if (body.type === 'RABBIT' && this.playerEffects.frozen) {
      friction = 0.95;
    }

    body.vx *= Math.pow(friction, dt * 60);
    body.vy *= Math.pow(friction, dt * 60);

    if (Math.abs(body.vx) < STILL_THRESHOLD && Math.abs(body.vy) < STILL_THRESHOLD) {
      body.vx = 0;
      body.vy = 0;
    }

    body.x += body.vx * dt * 60;
    body.y += body.vy * dt * 60;

    if (body.x - radius < 0) { body.x = radius; body.vx = -body.vx * WALL_RESTITUTION; }
    if (body.x + radius > CANVAS_WIDTH) { body.x = CANVAS_WIDTH - radius; body.vx = -body.vx * WALL_RESTITUTION; }
    if (body.y - radius < 0) { body.y = radius; body.vy = -body.vy * WALL_RESTITUTION; }
    if (body.y + radius > CANVAS_HEIGHT) { body.y = CANVAS_HEIGHT - radius; body.vy = -body.vy * WALL_RESTITUTION; }

    this.clampBody(body);

    if (Math.abs(body.vx) > STILL_THRESHOLD || Math.abs(body.vy) > STILL_THRESHOLD) {
      this.updateBodyDirection(body, body.vx, body.vy);
    }
  }

  private updateBodyDirection(body: PhysicsBody, dx: number, dy: number): void {
    const angle = Math.atan2(dy, dx);
    const deg = angle * 180 / Math.PI;

    if (body.type === 'RABBIT') {
      if (deg > -45 && deg < 45) body.sprite.setTexture('rabbit-front');
      else if (deg >= 45 && deg < 135) body.sprite.setTexture('rabbit-front');
      else if (deg >= -135 && deg < -45) body.sprite.setTexture('rabbit-back');
      else {
        body.sprite.setTexture('rabbit-left');
        body.sprite.setFlipX(false);
      }
    } else {
      if (deg > -45 && deg < 45) body.sprite.setTexture('panda-front');
      else if (deg >= 45 && deg < 135) body.sprite.setTexture('panda-front');
      else if (deg >= -135 && deg < -45) body.sprite.setTexture('panda-back');
      else {
        body.sprite.setTexture('panda-side');
        body.sprite.setFlipX(deg > 135 || deg < -135);
      }
    }
  }

  private checkCollisions(): void {
    for (const npc of this.npcBodies) {
      const dist = this.dist(this.playerBody.x, this.playerBody.y, npc.x, npc.y);
      const playerR = CHARACTER_PHYSICS.RABBIT.radius;
      const npcR = CHARACTER_PHYSICS.PANDA.radius;
      const minDist = playerR + npcR;

      if (dist < minDist && dist > 0) {
        this.resolveCollision(this.playerBody, npc);
        const overlap = minDist - dist;
        const dx = this.playerBody.x - npc.x;
        const dy = this.playerBody.y - npc.y;
        const sepX = (dx / dist) * overlap * 0.5;
        const sepY = (dy / dist) * overlap * 0.5;
        this.playerBody.x += sepX;
        this.playerBody.y += sepY;
        npc.x -= sepX;
        npc.y -= sepY;
        this.clampBody(this.playerBody);
        this.clampBody(npc);
      }
    }

    for (let i = 0; i < this.npcBodies.length; i++) {
      for (let j = i + 1; j < this.npcBodies.length; j++) {
        const npc1 = this.npcBodies[i];
        const npc2 = this.npcBodies[j];
        const dist = this.dist(npc1.x, npc1.y, npc2.x, npc2.y);
        const minDist = CHARACTER_PHYSICS.PANDA.radius * 2;

        if (dist < minDist && dist > 0) {
          this.resolveCollision(npc1, npc2);
          const overlap = minDist - dist;
          const dx = npc1.x - npc2.x;
          const dy = npc1.y - npc2.y;
          const sepX = (dx / dist) * overlap * 0.5;
          const sepY = (dy / dist) * overlap * 0.5;
          npc1.x += sepX;
          npc1.y += sepY;
          npc2.x -= sepX;
          npc2.y -= sepY;
          this.clampBody(npc1);
          this.clampBody(npc2);
        }
      }
    }
  }

  private resolveCollision(body1: PhysicsBody, body2: PhysicsBody): void {
    const p1 = CHARACTER_PHYSICS[body1.type];
    const p2 = CHARACTER_PHYSICS[body2.type];
    const m1 = p1.mass;
    const m2 = p2.mass;
    const e1 = p1.elasticity;
    const e2 = p2.elasticity;

    const dx = body2.x - body1.x;
    const dy = body2.y - body1.y;
    const dist = Math.hypot(dx, dy);
    if (dist === 0) return;

    const nx = dx / dist;
    const ny = dy / dist;
    const dvx = body1.vx - body2.vx;
    const dvy = body1.vy - body2.vy;
    const dvn = dvx * nx + dvy * ny;

    if (dvn <= 0) return;

    const avgElasticity = (e1 + e2) / 2;
    const impulse = (2 * dvn * avgElasticity) / (m1 + m2);

    body1.vx -= impulse * m2 * nx;
    body1.vy -= impulse * m2 * ny;
    body2.vx += impulse * m1 * nx;
    body2.vy += impulse * m1 * ny;
  }

  private updateTimer(dt: number): void {
    this.timeSinceLastSecond += dt;

    while (this.timeSinceLastSecond >= 1) {
      this.timeSinceLastSecond -= 1;
      this.countdown--;
      this.updateTimerDisplay();

      if (this.countdown <= 0) {
        this.countdown = 0;
        this.finalJudgment();
        break;
      }
    }
  }

  private updateTimerDisplay(): void {
    const num = Math.ceil(this.countdown + (1 - this.timeSinceLastSecond));
    if (num >= 1 && num <= 10) {
      this.countdownSprite.setTexture(`countdown-${num}`);
    }
    if (this.countdown <= 3) {
      this.countdownSprite.setScale(0.5);
    } else {
      this.countdownSprite.setScale(0.45);
    }
  }

  private finalJudgment(): void {
    // 使用 ChairEffectManager 进行结算判定
    const judgment = this.chairManager.finalJudgment(this.playerBody as PhysicsBodyLike);

    // 如果在假凳子上，失败
    if (judgment.onFakeStool) {
      this.result = 'lose';
    } else if (judgment.onValidStool) {
      this.result = 'win';
    } else {
      this.result = 'lose';
    }

    this.showEndScreen();
  }

  private drawAimPreview(): void {
    this.aimGraphics.clear();
    const dx = this.playerBody.x - this.dragX;
    const dy = this.playerBody.y - this.dragY;
    const d = Math.hypot(dx, dy);
    if (d < 1) return;

    const pullDist = Math.min(d, MAX_PULL);
    const ratio = pullDist / MAX_PULL;

    const angle = Math.atan2(dy, dx);
    const arrowLen = 15 + ratio * 20;

    const lineColor = this.playerEffects.frozen ? 0x88ccff : 0xffffff;
    this.aimGraphics.lineStyle(2, lineColor, 0.5 + 0.3 * ratio);
    this.aimGraphics.lineBetween(this.playerBody.x, this.playerBody.y, this.playerBody.x + Math.cos(angle) * arrowLen, this.playerBody.y + Math.sin(angle) * arrowLen);

    const barX = CANVAS_WIDTH / 2 - 100;
    const barY = CANVAS_HEIGHT - 25;
    const barW = 200;
    const barH = 8;

    this.aimGraphics.fillStyle(0x333333, 0.5);
    this.aimGraphics.fillRoundedRect(barX, barY, barW, barH, 4);

    const hue = 120 - ratio * 120;
    this.aimGraphics.fillStyle(this.hslToRgb(hue, 80, 50), 1);
    this.aimGraphics.fillRoundedRect(barX + 2, barY + 2, (barW - 4) * ratio, barH - 4, 3);
  }

  private dist(x1: number, y1: number, x2: number, y2: number): number {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  private hslToRgb(h: number, s: number, l: number): number {
    const hNorm = h / 360;
    const sNorm = s / 100;
    const lNorm = l / 100;
    let r: number, g: number, b: number;

    if (sNorm === 0) {
      r = g = b = lNorm;
    } else {
      const hue2rgb = (p: number, q: number, t: number): number => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      const q = lNorm < 0.5 ? lNorm * (1 + sNorm) : lNorm + sNorm - lNorm * sNorm;
      const p = 2 * lNorm - q;
      r = hue2rgb(p, q, hNorm + 1 / 3);
      g = hue2rgb(p, q, hNorm);
      b = hue2rgb(p, q, hNorm - 1 / 3);
    }
    return (Math.round(r * 255) << 16) + (Math.round(g * 255) << 8) + Math.round(b * 255);
  }
}