// ═══════════════════════════════════════════════════════════
//  PASO 1: Menú Principal — Star Wars con efectos multimedia
// ═══════════════════════════════════════════════════════════
import { AudioGen } from '../utils/AudioGen.js';

export class MainMenu extends Phaser.Scene {
    constructor() { super('MainMenu'); }

    create() {
        const CX = 512, CY = 384;
        const W = 1024, H = 768;

        // Iniciar audio y música del menú
        // (el usuario debe haber interactuado al llegar aquí desde Boot)
        AudioGen.init();
        AudioGen.stopGameMusic();
        AudioGen.playMenuMusic();

        // Overlay interactivo inicial para desbloquear el AudioContext
        this._buildClickToStart(CX, CY, W, H);
    }

    _buildClickToStart(CX, CY, W, H) {
        const overlay = this.add.rectangle(CX, CY, W, H, 0x000000).setInteractive().setDepth(200);
        const txt = this.add.text(CX, CY, 'HAZ CLIC PARA EMPEZAR', {
            fontFamily: 'Orbitron, Arial Black', fontSize: 28, color: '#f5c518',
            stroke: '#8b6914', strokeThickness: 4
        }).setOrigin(0.5).setDepth(201);
        
        this.tweens.add({ targets: txt, alpha: 0.2, duration: 800, yoyo: true, repeat: -1 });

        overlay.on('pointerup', () => {
            overlay.destroy(); txt.destroy();
            // Iniciar audio
            AudioGen.init();
            AudioGen.stopGameMusic();
            AudioGen.playMenuMusic();
            
            // ── FONDO ESTRELLADO ─────────────────────────────────
            this.add.image(CX, CY, 'bg_stars').setDisplaySize(W, H).setDepth(-10);
            this._createStarField(W, H);
            this._showCrawlIntro(CX, CY, W, H);
        });
    }

    // ─────────────────────────────────────────────────────────
    //  Estrellas animadas procedurales
    // ─────────────────────────────────────────────────────────
    _createStarField(W, H) {
        const graphics = this.add.graphics({ depth: -5 });
        const stars = [];
        for (let i = 0; i < 200; i++) {
            stars.push({
                x: Phaser.Math.Between(0, W), y: Phaser.Math.Between(0, H),
                size: Math.random() * 1.5 + 0.3, speed: Math.random() * 0.3 + 0.05,
                alpha: Math.random() * 0.8 + 0.2
            });
        }
        this.time.addEvent({
            delay: 50, loop: true,
            callback: () => {
                graphics.clear();
                stars.forEach(s => {
                    s.alpha += (Math.random() - 0.5) * 0.04;
                    s.alpha = Phaser.Math.Clamp(s.alpha, 0.1, 1);
                    graphics.fillStyle(0xffffff, s.alpha);
                    graphics.fillCircle(s.x, s.y, s.size);
                    s.x += s.speed; if (s.x > W) s.x = 0;
                });
            }
        });
    }

    // ─────────────────────────────────────────────────────────
    //  Intro: "A long time ago..."  → fade → menú principal
    // ─────────────────────────────────────────────────────────
    _showCrawlIntro(CX, CY, W, H) {
        const overlay = this.add.rectangle(CX, CY, W, H, 0x000000).setDepth(10);
        const introText = this.add.text(CX, CY - 30, 'Hace mucho tiempo, en una galaxia\nmuy, muy lejana...', {
            fontFamily: 'Orbitron, Georgia, serif', fontSize: 26, color: '#4488ff',
            align: 'center', lineSpacing: 12
        }).setOrigin(0.5).setDepth(11).setAlpha(0);

        this.tweens.add({
            targets: introText, alpha: 1, duration: 1500, ease: 'Sine.Out',
            onComplete: () => {
                this.time.delayedCall(2500, () => {
                    this.tweens.add({
                        targets: [introText, overlay], alpha: 0, duration: 1200, ease: 'Sine.In',
                        onComplete: () => {
                            overlay.destroy(); introText.destroy();
                            this._buildMainMenu(CX, CY, W, H);
                        }
                    });
                });
            }
        });
    }

    // ─────────────────────────────────────────────────────────
    //  Menú principal completo
    // ─────────────────────────────────────────────────────────
    _buildMainMenu(CX, CY, W, H) {
        // Título estilizado y botones
        const titleSW = this.add.text(CX, 150, 'STAR WARS', {
            fontFamily: 'Orbitron, Arial Black', fontSize: 85, color: '#f5c518',
            stroke: '#8b6914', strokeThickness: 10, shadow: { offsetX: 0, offsetY: 0, color: '#f5c518', blur: 25, fill: true }
        }).setOrigin(0.5).setAlpha(0);

        const subtitle = this.add.text(CX, 230, 'ASALTO A LA ESTRELLA DE LA MUERTE', {
            fontFamily: 'Orbitron, Arial', fontSize: 22, color: '#ff4444',
            stroke: '#000000', strokeThickness: 4, shadow: { blur: 10, color: '#ff0000', fill: true }
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({ targets: [titleSW, subtitle], alpha: 1, duration: 1000, ease: 'Sine.Out' });
        this.tweens.add({ targets: titleSW, scaleX: 1.03, scaleY: 1.03, duration: 1800, ease: 'Sine.InOut', yoyo: true, repeat: -1 });

        // Naves decorativas
        const xwingDeco = this.add.image(180, 400, 'xwing').setScale(1).setAlpha(0).setAngle(-8);
        const tieDeco = this.add.image(844, 400, 'tie_fighter').setScale(0.9).setAlpha(0);
        this.tweens.add({ targets: [xwingDeco, tieDeco], alpha: 0.8, duration: 1200, delay: 600, ease: 'Sine.Out' });
        this.tweens.add({ targets: xwingDeco, y: 370, duration: 2000, ease: 'Sine.InOut', yoyo: true, repeat: -1 });
        this.tweens.add({ targets: tieDeco, y: 430, duration: 2400, ease: 'Sine.InOut', yoyo: true, repeat: -1, delay: 500 });

        // DS de fondo
        const dsDecor = this.add.image(850, 150, 'death_star').setScale(0.6).setAlpha(0.5).setDepth(-1);
        this.tweens.add({ targets: dsDecor, angle: 360, duration: 30000, repeat: -1, ease: 'Linear' });

        // ── BOTONES PRINCIPALES ──────────────────────────────────────
        const btnY = 380;
        const btnJugar = this._createButton(CX, btnY, 280, 65, 'JUGAR', 0x8b0000, 0xff2222, '#ffffff');
        const btnOpciones = this._createButton(CX, btnY + 90, 280, 65, 'OPCIONES', 0x003355, 0x0088ff, '#00ccff');
        const btnInstr = this._createButton(CX, btnY + 180, 280, 65, 'INSTRUCCIONES', 0x003355, 0x0088ff, '#00ccff');

        btnJugar.box.on('pointerup', () => {
            AudioGen.stopMenuMusic();
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.registry.set('score', 0);
                this.registry.set('lives', 3);
                this.scene.start('Game');
            });
        });

        btnOpciones.box.on('pointerup', () => this._showOptions());
        btnInstr.box.on('pointerup', () => this._showInstructions());

        this.cameras.main.fadeIn(800, 0, 0, 0);

        this._buildInstrOverlay(CX, CY);
        this._buildOptionsOverlay(CX, CY);
    }

    _createButton(x, y, w, h, label, colorNormal, colorHover, textColor) {
        const box = this.add.rectangle(x, y, w, h, colorNormal)
            .setStrokeStyle(3, colorHover).setInteractive({ cursor: 'pointer' });
        const txt = this.add.text(x, y, label, {
            fontFamily: 'Orbitron, Arial Black', fontSize: 24, color: textColor,
            stroke: '#000000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(1);

        box.on('pointerover', () => {
            box.setFillStyle(colorHover); txt.setColor('#ffffff');
            this.tweens.add({ targets: [box, txt], scaleX: 1.08, scaleY: 1.08, duration: 120 });
        });
        box.on('pointerout', () => {
            box.setFillStyle(colorNormal); txt.setColor(textColor);
            this.tweens.add({ targets: [box, txt], scaleX: 1, scaleY: 1, duration: 120 });
        });
        return { box, txt };
    }

    // ─────────────────────────────────────────────────────────
    //  Opciones (Volumen y Pantalla Completa)
    // ─────────────────────────────────────────────────────────
    _buildOptionsOverlay(CX, CY) {
        this._optOverlay = this.add.container(0, 0).setDepth(200).setAlpha(0).setVisible(false);
        const bg = this.add.rectangle(CX, CY, 1024, 768, 0x000011, 0.95).setInteractive();
        const panel = this.add.rectangle(CX, CY, 600, 450, 0x001122).setStrokeStyle(3, 0x0088ff);

        const title = this.add.text(CX, CY - 180, 'CONFIGURACIÓN', {
            fontFamily: 'Orbitron, Arial Black', fontSize: 32, color: '#00ccff', stroke: '#000', strokeThickness: 5
        }).setOrigin(0.5);

        // Volumen
        const volTxt = this.add.text(CX - 150, CY - 60, 'Volumen General:', {
            fontFamily: 'Orbitron, Arial', fontSize: 20, color: '#ffffff'
        }).setOrigin(0, 0.5);

        const volBar = this.add.rectangle(CX + 50, CY - 60, 200, 20, 0x444444).setOrigin(0, 0.5).setInteractive();
        const volFill = this.add.rectangle(CX + 50, CY - 60, AudioGen.globalVolume * 200, 20, 0x00ff00).setOrigin(0, 0.5);
        
        volBar.on('pointerdown', (p) => {
            const pct = Phaser.Math.Clamp((p.x - (CX + 50)) / 200, 0, 1);
            volFill.width = pct * 200;
            AudioGen.setVolume(pct);
        });
        volBar.on('pointermove', (p) => {
            if (p.isDown) {
                const pct = Phaser.Math.Clamp((p.x - (CX + 50)) / 200, 0, 1);
                volFill.width = pct * 200;
                AudioGen.setVolume(pct);
            }
        });

        // Pantalla Completa
        const btnFs = this._createButton(CX, CY + 40, 300, 50, 'PANTALLA COMPLETA', 0x224400, 0x55aa00, '#aaffaa');
        btnFs.box.on('pointerup', () => {
            if (this.scale.isFullscreen) this.scale.stopFullscreen();
            else this.scale.startFullscreen();
        });

        const closeBtn = this._createButton(CX, CY + 150, 200, 50, 'CERRAR', 0x440000, 0xaa2222, '#ffffff');
        closeBtn.box.on('pointerup', () => this._hideOptions());

        this._optOverlay.add([bg, panel, title, volTxt, volBar, volFill, btnFs.box, btnFs.txt, closeBtn.box, closeBtn.txt]);
    }

    _showOptions() {
        this._optOverlay.setVisible(true);
        this.tweens.add({ targets: this._optOverlay, alpha: 1, duration: 250 });
    }
    _hideOptions() {
        this.tweens.add({ targets: this._optOverlay, alpha: 0, duration: 200, onComplete: () => this._optOverlay.setVisible(false) });
    }

    // ─────────────────────────────────────────────────────────
    //  Overlay de instrucciones
    // ─────────────────────────────────────────────────────────
    _buildInstrOverlay(CX, CY) {
        this._instrOverlay = this.add.container(0, 0).setDepth(200).setAlpha(0).setVisible(false);
        const bg = this.add.rectangle(CX, CY, 1024, 768, 0x000011, 0.95).setInteractive();
        const panel = this.add.rectangle(CX, CY, 680, 640, 0x000a1a).setStrokeStyle(2, 0xf5c518);

        const title = this.add.text(CX, CY - 285, '─── INSTRUCCIONES ───', {
            fontFamily: 'Orbitron, Arial Black', fontSize: 26, color: '#f5c518', stroke: '#8b6914', strokeThickness: 4
        }).setOrigin(0.5);

        const lines = [
            { t: 'OBJETIVO', col: '#ff4444', bold: true },
            { t: 'Destruye los TIE Fighters y Asteroides.', col: '#ccddff' },
            { t: 'Sobrevive 30 segundos hasta que llegue la Estrella.', col: '#ccddff' },
            { t: '', col: '' },
            { t: 'CONTROLES (Opc. reconfigurables en tu teclado)', col: '#f5c518', bold: true },
            { t: 'Flechas (↑ ↓ ← →)   →   Mover la nave', col: '#88ccff' },
            { t: 'ESPACIO           →   Disparar', col: '#44ff88' },
            { t: '', col: '' },
            { t: 'VIDA', col: '#f5c518', bold: true },
            { t: 'Tienes 3 escudos.', col: '#ff8888' },
            { t: 'Perseguidor TIE: resiste más golpes pero da 150 pts.', col: '#ffaa44' },
            { t: '', col: '' },
            { t: 'VICTORIA', col: '#f5c518', bold: true },
            { t: 'Impacta la Estrella de la Muerte 20 veces.', col: '#44ff88' }
        ];

        const textObjs = lines.map((l, i) => {
            if (!l.t) return this.add.text(0, 0, '', { fontSize: 1 });
            return this.add.text(CX, CY - 240 + i * 32, l.t, {
                fontFamily: l.bold ? 'Orbitron, Arial Black' : 'Arial',
                fontSize: l.bold ? 18 : 15, color: l.col, stroke: '#000000', strokeThickness: 2
            }).setOrigin(0.5);
        });

        const closeBtn = this._createButton(CX, CY + 260, 200, 50, 'CERRAR', 0x440000, 0xaa2222, '#ffffff');
        closeBtn.box.on('pointerup', () => this._hideInstructions());

        this._instrOverlay.add([bg, panel, title, ...textObjs, closeBtn.box, closeBtn.txt]);
    }

    _showInstructions() {
        this._instrOverlay.setVisible(true);
        this.tweens.add({ targets: this._instrOverlay, alpha: 1, duration: 250 });
    }
    _hideInstructions() {
        this.tweens.add({ targets: this._instrOverlay, alpha: 0, duration: 200, onComplete: () => this._instrOverlay.setVisible(false) });
    }
}
