import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/constants';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    this.createBackground();
    this.createTitle();
    this.createButtons();
    this.createVersionInfo();
  }

  private createBackground(): void {
    const bg = this.add.image(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 'background');
    const scale = Math.max(CANVAS_WIDTH / 1920, CANVAS_HEIGHT / 1080);
    bg.setScale(scale);

    this.add.rectangle(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT, 0x000000, 0.4);
  }

  private createTitle(): void {
    const title = this.add.sprite(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 120, 'title');
    title.setScale(0.65);
    title.setOrigin(0.5, 0.5);

    this.tweens.add({
      targets: title,
      scaleX: 0.7,
      scaleY: 0.7,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createButtons(): void {
    // 开始游戏按钮
    const startBtn = this.add.sprite(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60, 'btn-play');
    startBtn.setScale(0.45);
    startBtn.setOrigin(0.5, 0.5);
    startBtn.setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => startBtn.setScale(0.5));
    startBtn.on('pointerout', () => startBtn.setScale(0.45));

    startBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.time.delayedCall(300, () => {
        this.scene.start('GameScene');
      });
    });

    this.tweens.add({
      targets: startBtn,
      scaleX: 0.47,
      scaleY: 0.47,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 设置按钮
    const settingsBtn = this.add.sprite(CANVAS_WIDTH / 2 - 120, CANVAS_HEIGHT / 2 + 140, 'btn-settings');
    settingsBtn.setScale(0.25);
    settingsBtn.setOrigin(0.5, 0.5);
    settingsBtn.setInteractive({ useHandCursor: true });

    settingsBtn.on('pointerover', () => settingsBtn.setScale(0.28));
    settingsBtn.on('pointerout', () => settingsBtn.setScale(0.25));
    settingsBtn.on('pointerdown', () => {
      // TODO: 设置界面
    });

    // 角色按钮
    const characterBtn = this.add.sprite(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 140, 'btn-character');
    characterBtn.setScale(0.25);
    characterBtn.setOrigin(0.5, 0.5);
    characterBtn.setInteractive({ useHandCursor: true });

    characterBtn.on('pointerover', () => characterBtn.setScale(0.28));
    characterBtn.on('pointerout', () => characterBtn.setScale(0.25));
    characterBtn.on('pointerdown', () => {
      // TODO: 角色界面
    });

    // 地图按钮
    const mapBtn = this.add.sprite(CANVAS_WIDTH / 2 + 120, CANVAS_HEIGHT / 2 + 140, 'btn-map');
    mapBtn.setScale(0.25);
    mapBtn.setOrigin(0.5, 0.5);
    mapBtn.setInteractive({ useHandCursor: true });

    mapBtn.on('pointerover', () => mapBtn.setScale(0.28));
    mapBtn.on('pointerout', () => mapBtn.setScale(0.25));
    mapBtn.on('pointerdown', () => {
      // TODO: 地图界面
    });
  }

  private createVersionInfo(): void {
    const versionText = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT - 25, 'v1.0.0', {
      font: '12px "PingFang SC", "Microsoft YaHei", Arial',
      color: 'rgba(255,255,255,0.5)',
    });
    versionText.setOrigin(0.5, 0.5);

    const hintText = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 200, '点击开始游戏进入第一关', {
      font: '14px "PingFang SC", "Microsoft YaHei", Arial',
      color: 'rgba(255,255,255,0.6)',
    });
    hintText.setOrigin(0.5, 0.5);
  }
}