import { Boot }      from './scenes/Boot.js';
import { Preloader } from './scenes/Preloader.js';
import { MainMenu }  from './scenes/MainMenu.js';
import { Game }      from './scenes/Game.js';
import { GameOver }  from './scenes/GameOver.js';

const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#000008',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        Game,
        GameOver
    ]
};

new Phaser.Game(config);
