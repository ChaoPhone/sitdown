import Phaser from 'phaser';
import { ASSETS, CHAIR_ASSETS, UI_ASSETS, COUNTDOWN_ASSETS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // 显示加载进度
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(CANVAS_WIDTH / 2 - 160, CANVAS_HEIGHT / 2 - 25, 320, 50);

    const loadingText = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50, 'Loading...', {
      font: '20px Arial',
      color: '#ffffff',
    });
    loadingText.setOrigin(0.5, 0.5);

    // 加载进度事件
    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x4da6e0, 1);
      progressBar.fillRect(CANVAS_WIDTH / 2 - 150, CANVAS_HEIGHT / 2 - 15, 300 * value, 30);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    // 加载背景图片
    this.load.image('background', ASSETS.BACKGROUND);

    // 加载兔子角色图片 (Character 1)
    this.load.image('rabbit-front', ASSETS.RABBIT_FRONT);
    this.load.image('rabbit-back', ASSETS.RABBIT_BACK);
    this.load.image('rabbit-side', ASSETS.RABBIT_SIDE);

    // 加载熊猫角色图片 (Character 2)
    this.load.image('panda-front', ASSETS.PANDA_FRONT);
    this.load.image('panda-side', ASSETS.PANDA_SIDE);
    this.load.image('panda-back', ASSETS.PANDA_BACK);

    // 加载狗角色图片 (Character 3)
    this.load.image('dog-front', ASSETS.DOG_FRONT);
    this.load.image('dog-side', ASSETS.DOG_SIDE);
    this.load.image('dog-back', ASSETS.DOG_BACK);

    // 加载猫角色图片 (Character 4)
    this.load.image('cat-front', ASSETS.CAT_FRONT);
    this.load.image('cat-side', ASSETS.CAT_SIDE);
    this.load.image('cat-back', ASSETS.CAT_BACK);

    // 加载小熊角色图片 (Character 5)
    this.load.image('bear-front', ASSETS.BEAR_FRONT);
    this.load.image('bear-side', ASSETS.BEAR_SIDE);
    this.load.image('bear-back', ASSETS.BEAR_BACK);

    // 加载小鸡角色图片 (Character 6)
    this.load.image('chicken-front', ASSETS.CHICKEN_FRONT);
    this.load.image('chicken-side', ASSETS.CHICKEN_SIDE);
    this.load.image('chicken-back', ASSETS.CHICKEN_BACK);

    // 加载普通凳子图片
    this.load.image('chair-normal-1', CHAIR_ASSETS.NORMAL_1);
    this.load.image('chair-normal-2', CHAIR_ASSETS.NORMAL_2);
    this.load.image('chair-normal-3', CHAIR_ASSETS.NORMAL_3);
    this.load.image('chair-normal-4', CHAIR_ASSETS.NORMAL_4);
    this.load.image('chair-normal-5', CHAIR_ASSETS.NORMAL_5);
    this.load.image('chair-normal-6', CHAIR_ASSETS.NORMAL_6);
    this.load.image('chair-normal-7', CHAIR_ASSETS.NORMAL_7);

    // 加载特殊凳子图片
    this.load.image('chair-fake', CHAIR_ASSETS.FAKE);
    this.load.image('chair-spring', CHAIR_ASSETS.SPRING);
    this.load.image('chair-bomb', CHAIR_ASSETS.BOMB);
    this.load.image('chair-ice', CHAIR_ASSETS.ICE);
    this.load.image('chair-wheel', CHAIR_ASSETS.WHEEL);

    // 加载 UI 按钮图片
    this.load.image('btn-play', UI_ASSETS.BTN_PLAY);
    this.load.image('btn-settings', UI_ASSETS.BTN_SETTINGS);
    this.load.image('btn-back', UI_ASSETS.BTN_BACK);
    this.load.image('btn-pause', UI_ASSETS.BTN_PAUSE);
    this.load.image('btn-continue', UI_ASSETS.BTN_CONTINUE);
    this.load.image('btn-next-level', UI_ASSETS.BTN_NEXT_LEVEL);
    this.load.image('btn-home', UI_ASSETS.BTN_HOME);
    this.load.image('btn-win', UI_ASSETS.BTN_WIN);
    this.load.image('btn-lose', UI_ASSETS.BTN_LOSE);
    this.load.image('title', UI_ASSETS.TITLE);
    this.load.image('btn-character', UI_ASSETS.BTN_CHARACTER);
    this.load.image('btn-map', UI_ASSETS.BTN_MAP);

    // 加载倒计时数字图片
    this.load.image('countdown-1', COUNTDOWN_ASSETS[1]);
    this.load.image('countdown-2', COUNTDOWN_ASSETS[2]);
    this.load.image('countdown-3', COUNTDOWN_ASSETS[3]);
    this.load.image('countdown-4', COUNTDOWN_ASSETS[4]);
    this.load.image('countdown-5', COUNTDOWN_ASSETS[5]);
    this.load.image('countdown-6', COUNTDOWN_ASSETS[6]);
    this.load.image('countdown-7', COUNTDOWN_ASSETS[7]);
    this.load.image('countdown-8', COUNTDOWN_ASSETS[8]);
    this.load.image('countdown-9', COUNTDOWN_ASSETS[9]);
    this.load.image('countdown-10', COUNTDOWN_ASSETS[10]);
  }

  create(): void {
    // 资源加载完成，进入开始菜单
    this.scene.start('MenuScene');
  }
}