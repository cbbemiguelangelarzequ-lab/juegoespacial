export class GameOver extends Phaser.Scene {
    constructor() { super('GameOver'); }

    create() {
        const CX = 512, CY = 384, W = 1024, H = 768;
        const victory = this.registry.get('victory');
        const score   = this.registry.get('score') || 0;

        // Fondo
        this.add.image(CX, CY, 'bg_stars').setDisplaySize(W, H).setTint(0x553333); // Tinte rojizo tipo atardecer apocalíptico
        this._createStarField(W, H);

        if (victory) {
            // ── VICTORIA ─────────────────────────────────
            this.add.text(CX, 150, 'VICTORY', {
                fontFamily: 'Orbitron, Arial Black', fontSize: 80,
                color: '#fffaaa', stroke: '#8b6914', strokeThickness: 10, shadow: { blur: 15, color: '#f5c518', fill: true }
            }).setOrigin(0.5);

            this.add.text(CX, 260, '¡La Galaxia está a salvo!', {
                fontFamily: 'Orbitron, Arial', fontSize: 24, color: '#88ccff', stroke: '#000', strokeThickness: 3
            }).setOrigin(0.5);
        } else {
            // ── DERROTA (Estilo screenshot) ──────────────────
            this.add.text(CX, 150, 'GAME OVER', {
                fontFamily: 'Arial Black, Impact, sans-serif', fontSize: 90,
                color: '#fffaaa', stroke: '#000000', strokeThickness: 12, shadow: { blur: 20, color: '#aa0000', fill: true }
            }).setOrigin(0.5);
        }

        // Score final
        this.add.text(CX, 350, 'FINAL SCORE: ' + score, {
            fontFamily: 'Orbitron, monospace', fontSize: 24, color: '#cccccc', stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5);

        // Botones estilo texto grande (sin caja)
        this._mkTextBtn(CX, 500, 'PLAY AGAIN', () => {
            this.registry.set('lives', 3);
            this.cameras.main.fadeOut(400, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Game'));
        });

        this._mkTextBtn(CX, 580, 'MAIN MENU', () => {
            this.cameras.main.fadeOut(400, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MainMenu'));
        });

        this.cameras.main.fadeIn(600, 0, 0, 0);
    }

    _mkTextBtn(x, y, label, cb) {
        const txt = this.add.text(x, y, label, {
            fontFamily: 'Arial Black, Impact, sans-serif', fontSize: 48,
            color: '#ffffff', stroke: '#000', strokeThickness: 8
        }).setOrigin(0.5).setInteractive({ cursor: 'pointer' });

        txt.on('pointerover', () => { 
            txt.setColor('#ffaaaa'); 
            this.tweens.add({ targets: txt, scaleX: 1.1, scaleY: 1.1, duration: 100 });
        });
        txt.on('pointerout',  () => { 
            txt.setColor('#ffffff'); 
            this.tweens.add({ targets: txt, scaleX: 1, scaleY: 1, duration: 100 });
        });
        txt.on('pointerup', cb);
    }

    _createStarField(W, H) {
        const gfx = this.add.graphics();
        const stars = Array.from({ length: 150 }, () => ({
            x: Phaser.Math.Between(0, W), y: Phaser.Math.Between(0, H),
            size: Math.random() * 1.2 + 0.3,
            speed: Math.random() * 0.4 + 0.1, alpha: Math.random() * 0.7 + 0.3
        }));
        this.time.addEvent({
            delay: 50, loop: true,
            callback: () => {
                gfx.clear();
                stars.forEach(s => {
                    s.alpha += (Math.random() - 0.5) * 0.04;
                    s.alpha = Phaser.Math.Clamp(s.alpha, 0.1, 1);
                    gfx.fillStyle(0xffffff, s.alpha);
                    gfx.fillCircle(s.x, s.y, s.size);
                });
            }
        });
    }
}
