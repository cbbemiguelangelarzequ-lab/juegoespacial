export class Boot extends Phaser.Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        // Carga mínima para el Preloader: solo el fondo estrellado
        this.load.image('bg_stars', 'assets/images/bg_stars.png');
    }

    create() {
        this.scene.start('Preloader');
    }
}
