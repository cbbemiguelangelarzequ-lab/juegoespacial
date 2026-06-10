// ═══════════════════════════════════════════════════════════
//  PRELOADER — Carga assets + genera texturas procedurales
// ═══════════════════════════════════════════════════════════
export class Preloader extends Phaser.Scene {
    constructor() { super('Preloader'); }

    init() {
        this.add.image(512, 384, 'bg_stars').setDisplaySize(1024, 768);

        this.add.rectangle(512, 384, 500, 4, 0x333355);
        const bar = this.add.rectangle(512 - 246, 384, 4, 4, 0xf5c518);

        this.add.text(512, 300, 'STAR WARS', {
            fontFamily: 'Orbitron, Arial Black',
            fontSize: 64,
            color: '#f5c518',
            stroke: '#8b6914',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(512, 365, 'Asalto a la Estrella de la Muerte', {
            fontFamily: 'Orbitron, Arial',
            fontSize: 18,
            color: '#aaaacc'
        }).setOrigin(0.5);

        this.add.text(512, 410, 'Cargando recursos...', {
            fontFamily: 'Orbitron, Arial',
            fontSize: 14,
            color: '#666688'
        }).setOrigin(0.5);

        this.load.on('progress', p => { bar.width = 4 + 492 * p; });
    }

    preload() {
        // Solo cargamos la imagen de fondo de estrellas (ya disponible)
        // Las demás texturas las generamos proceduralmente en create()
    }

    create() {
        // ── Generar X-Wing 8-bit pixel art con canvas ─────────────
        this._makeXWing();
        // ── Generar TIE Fighter 8-bit pixel art con canvas ────────
        this._makeTIE();
        // ── Generar Estrella de la Muerte ─────────────────────────
        this._makeDeathStar();
        // ── Generar láser verde y rojo ────────────────────────────
        this._makeLasers();
        // ── Generar asteroide / roca espacial ─────────────────────
        this._makeAsteroid();
        // ── Generar llama del motor ────────────────────────────────
        this._makeEngineFire();

        this.scene.start('MainMenu');
    }

    // ─────────────────────────────────────────────────────────
    //  X-WING — pixel art 64x48, visto desde arriba
    // ─────────────────────────────────────────────────────────
    _makeXWing() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        const W = 80, H = 60;

        // Color palette
        const LGRAY = 0xdddddd; // gris claro carrocería
        const MGRAY = 0xaaaaaa; // gris medio
        const DGRAY = 0x555555; // oscuro
        const RED   = 0xcc2222; // rojo emblema
        const WHITE = 0xffffff;

        // Fuselaje central (rectángulo horizontal)
        g.fillStyle(LGRAY); g.fillRect(10, 22, 52, 16);
        // Cabina
        g.fillStyle(MGRAY); g.fillRect(42, 25, 16, 10);
        // Cono nariz
        g.fillStyle(WHITE); g.fillRect(56, 27, 12, 6);
        // Detalle cabina
        g.fillStyle(0x4488ff); g.fillRect(47, 27, 8, 6);

        // Motor trasero
        g.fillStyle(DGRAY); g.fillRect(8, 24, 6, 12);
        g.fillStyle(0xff8800); g.fillRect(4, 26, 6, 8);  // llama motor

        // Ala superior izquierda
        g.fillStyle(LGRAY); g.fillRect(20, 6, 30, 8);
        g.fillStyle(RED);   g.fillRect(24, 8, 18, 3);
        // Cañón ala sup izq
        g.fillStyle(DGRAY); g.fillRect(46, 4, 18, 3);

        // Ala inferior izquierda (simétrica)
        g.fillStyle(LGRAY); g.fillRect(20, 46, 30, 8);
        g.fillStyle(RED);   g.fillRect(24, 49, 18, 3);
        // Cañón ala inf izq
        g.fillStyle(DGRAY); g.fillRect(46, 53, 18, 3);

        // Líneas de detalle
        g.fillStyle(DGRAY); g.fillRect(10, 29, 50, 2);

        g.generateTexture('xwing', W, H);
        g.destroy();
    }

    // ─────────────────────────────────────────────────────────
    //  TIE FIGHTER — pixel art 64x64
    // ─────────────────────────────────────────────────────────
    _makeTIE() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        const S = 70;

        const PANEL = 0x334455;  // panel azul-gris
        const FRAME = 0x778899;  // marco
        const DARK  = 0x223344;  // oscuro
        const CABIN = 0x666677;  // cabina

        // Panel izquierdo (hexagonal aproximado con rectángulos)
        g.fillStyle(PANEL);
        g.fillRect(0, 10, 18, 50);
        g.fillRect(2, 5, 14, 60);
        g.fillStyle(DARK);
        // Rejilla panel izq
        for (let r = 0; r < 5; r++) {
            g.fillRect(3, 10 + r * 10, 14, 2);
        }

        // Panel derecho
        g.fillStyle(PANEL);
        g.fillRect(52, 10, 18, 50);
        g.fillRect(54, 5, 14, 60);
        g.fillStyle(DARK);
        for (let r = 0; r < 5; r++) {
            g.fillRect(53, 10 + r * 10, 14, 2);
        }

        // Marco / brazo izquierdo
        g.fillStyle(FRAME);
        g.fillRect(16, 26, 12, 18);

        // Marco / brazo derecho
        g.fillRect(42, 26, 12, 18);

        // Cabina esférica central
        g.fillStyle(CABIN);
        g.fillCircle(35, 35, 14);
        g.fillStyle(0x445566);
        g.fillCircle(35, 35, 10);
        // Ventana cabina
        g.fillStyle(0xff3300);
        g.fillCircle(35, 35, 5);
        g.fillStyle(0xff6600, 0.5);
        g.fillCircle(33, 33, 2);

        g.generateTexture('tie_fighter', S, S);
        g.destroy();
    }

    // ─────────────────────────────────────────────────────────
    //  ESTRELLA DE LA MUERTE — pixel art circular
    // ─────────────────────────────────────────────────────────
    _makeDeathStar() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        const R = 60, S = 130;
        const cx = 65, cy = 65;

        // Cuerpo principal gris
        g.fillStyle(0x777788);
        g.fillCircle(cx, cy, R);

        // Paneles de superficie
        g.fillStyle(0x555566);
        g.fillRect(cx - R + 5, cy - 8, R * 2 - 10, 8);
        g.fillRect(cx - R + 5, cy + 5, R * 2 - 10, 8);
        g.fillRect(cx - R + 15, cy - 25, R * 2 - 30, 6);
        g.fillRect(cx - R + 15, cy + 20, R * 2 - 30, 6);

        // Líneas verticales
        g.fillStyle(0x445555);
        for (let i = -2; i <= 2; i++) {
            g.fillRect(cx + i * 18 - 1, cy - R + 5, 2, R * 2 - 10);
        }

        // Ranura ecuatorial
        g.fillStyle(0x223344);
        g.fillRect(cx - R + 5, cy - 3, R * 2 - 10, 6);

        // Plato superlaser (parte superior izquierda)
        g.fillStyle(0x334455);
        g.fillCircle(cx - 22, cy - 20, 18);
        g.fillStyle(0x001122);
        g.fillCircle(cx - 22, cy - 20, 12);
        // Láser verde
        g.fillStyle(0x00ff44);
        g.fillCircle(cx - 22, cy - 20, 5);

        // Borde oscuro
        g.lineStyle(3, 0x334444);
        g.strokeCircle(cx, cy, R);

        g.generateTexture('death_star', S, S);
        g.destroy();
    }

    // ─────────────────────────────────────────────────────────
    //  LÁSERS
    // ─────────────────────────────────────────────────────────
    _makeLasers() {
        // Láser verde (X-Wing)
        const lg = this.make.graphics({ x: 0, y: 0, add: false });
        lg.fillStyle(0x00ff88); lg.fillRect(0, 1, 24, 4);
        lg.fillStyle(0x88ffaa, 0.4); lg.fillRect(0, 0, 24, 6);
        lg.generateTexture('laser_green', 24, 6);
        lg.destroy();

        // Láser rojo (TIE)
        const lr = this.make.graphics({ x: 0, y: 0, add: false });
        lr.fillStyle(0xff2200); lr.fillRect(0, 1, 20, 3);
        lr.fillStyle(0xff6644, 0.4); lr.fillRect(0, 0, 20, 5);
        lr.generateTexture('laser_red', 20, 5);
        lr.destroy();
    }

    // ─────────────────────────────────────────────────────────
    //  ASTEROIDE — roca espacial irregular
    // ─────────────────────────────────────────────────────────
    _makeAsteroid() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        const cx = 32, cy = 32;

        // Forma irregular: círculo base + deformaciones
        g.fillStyle(0x665544);
        g.fillCircle(cx, cy, 28);

        // Parches más oscuros (cráteres)
        g.fillStyle(0x443322);
        g.fillCircle(cx - 10, cy - 8,  10);
        g.fillCircle(cx + 8,  cy + 10, 8);
        g.fillCircle(cx - 5,  cy + 12, 7);

        // Parches más claros (relieve)
        g.fillStyle(0x887766);
        g.fillCircle(cx + 6,  cy - 12, 8);
        g.fillCircle(cx - 12, cy + 5,  6);

        // Cráteres pequeños
        g.fillStyle(0x332211);
        g.fillCircle(cx + 14, cy - 5,  4);
        g.fillCircle(cx - 8,  cy + 18, 3);
        g.fillCircle(cx + 2,  cy - 18, 3);

        // Borde irregular oscuro
        g.lineStyle(3, 0x332211, 0.8);
        g.strokeCircle(cx, cy, 27);

        g.generateTexture('asteroid', 64, 64);
        g.destroy();

        // Asteroide pequeño (fragmento)
        const gs = this.make.graphics({ x: 0, y: 0, add: false });
        gs.fillStyle(0x554433);
        gs.fillCircle(16, 16, 13);
        gs.fillStyle(0x332211);
        gs.fillCircle(10, 10, 5);
        gs.fillStyle(0x776655);
        gs.fillCircle(20, 12, 4);
        gs.generateTexture('asteroid_sm', 32, 32);
        gs.destroy();
    }

    // ─────────────────────────────────────────────────────────
    //  LLAMA DEL MOTOR — sprite estático pequeño
    // ─────────────────────────────────────────────────────────
    _makeEngineFire() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        // Llama exterior azul
        g.fillStyle(0x4488ff, 0.7);
        g.fillEllipse(8, 8, 16, 10);
        // Núcleo blanco
        g.fillStyle(0xffffff, 0.9);
        g.fillEllipse(8, 8, 8, 5);
        g.generateTexture('engine_fire', 16, 10);
        g.destroy();
    }
}
