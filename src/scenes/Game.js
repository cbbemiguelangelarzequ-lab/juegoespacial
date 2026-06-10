import { AudioGen } from '../utils/AudioGen.js';

export class Game extends Phaser.Scene {
    constructor() { super('Game'); }

    create() {
        const W = 1024, H = 768;
        this.W = W; this.H = H;
        this.score = 0;
        this.lives = this.registry.get('lives') || 3;
        this.dsHP = 15;
        this.invincible = false;
        this.gameRunning = true;
        this.dsSpawned = false;
        this.dsHit = false;
        this.lastFired = 0;

        // Manejador global de errores
        let errCount = 0;
        window.onerror = (msg, url, lineNo, columnNo, error) => {
            if (errCount++ === 0 && this.sys && this.sys.game) {
                const errTxt = this.add.text(10, 50, `ERROR: ${msg}\nLinea: ${lineNo}`, {
                    fontFamily: 'monospace', fontSize: 16, color: '#ff0000', backgroundColor: '#000000', padding: 10
                }).setDepth(1000).setScrollFactor(0);
            }
            return false;
        };

        // Audio
        AudioGen.init();
        AudioGen.stopMenuMusic();
        AudioGen.playGameMusic();

        // FONDO
        this.add.image(W/2, H/2, 'bg_stars').setDisplaySize(W, H);
        this._stars(W, H);

        // GRUPOS
        this.laserGroup  = this.physics.add.group();
        this.enemyGroup  = this.physics.add.group();
        this.tieGroup    = this.physics.add.group();
        this.rockGroup   = this.physics.add.group();

        // X-WING
        this.xwing = this.physics.add.image(130, H/2, 'xwing')
            .setCollideWorldBounds(true).setDepth(5);
        this.xwing.body.allowGravity = false;

        // LLAMA
        this.flame = this.add.graphics().setDepth(4);

        // TIE PERSEGUIDOR (entra a los 8s)
        this.pursuer = null;
        this.time.delayedCall(8000, () => {
            if (!this.gameRunning) return;
            this.pursuer = this.physics.add.image(-80, H/2, 'tie_fighter')
                .setTint(0xff8866).setDepth(4);
            this.pursuer.body.allowGravity = false;
            const w = this.add.text(512,80,'⚠ TIE PERSEGUIDOR ⚠',{
                fontFamily:'Orbitron,Arial', fontSize:18, color:'#ff4444',
                stroke:'#000', strokeThickness:4
            }).setOrigin(0.5).setDepth(50);
            this.tweens.add({targets:w,alpha:0,duration:2500,onComplete:()=>w.destroy()});
            this.physics.add.overlap(this.laserGroup, this.pursuer, this._hitPursuer, null, this);
            this.physics.add.overlap(this.xwing, this.pursuer, this._playerHit, null, this);
            this.time.addEvent({
                delay:2800, loop:true, callback:()=>{
                    if (!this.gameRunning||!this.pursuer||!this.pursuer.active) return;
                    if (this.pursuer.x > 0 && this.pursuer.x < this.W-60) {
                        const L = this.physics.add.image(this.pursuer.x+42, this.pursuer.y,'laser_red')
                            .setDepth(4).setTint(0xff8800);
                        this.enemyGroup.add(L);
                        L.body.allowGravity=false; L.body.setVelocityX(500);
                    }
                }
            });
        });

        // ── ESTRELLA DE LA MUERTE ─────────────────────────────
        this.deathStar = null;
        // Aparece a los 30 segundos
        this.time.delayedCall(30000, ()=> this._spawnDS());

        // HUD
        this._hud();

        // CONTROLES (Flechas y WASD)
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // TIMERS spawn
        this.tieTimer = this.time.addEvent({delay:2200, loop:true, callback:this._spawnTIE,  callbackScope:this});
        this.shootTimer = this.time.addEvent({delay:2800, loop:true, callback:this._tieShoot,  callbackScope:this});
        this.rockTimer = this.time.addEvent({delay:2600, loop:true, callback:this._spawnRock, callbackScope:this});

        // COLISIONES
        this.physics.add.overlap(this.laserGroup,  this.tieGroup,   this._hitTIE,    null, this);
        this.physics.add.overlap(this.laserGroup,  this.rockGroup,  this._hitRock,   null, this);
        this.physics.add.overlap(this.enemyGroup,  this.xwing,      this._playerHit, null, this);
        this.physics.add.overlap(this.xwing,       this.tieGroup,   this._playerHit, null, this);
        this.physics.add.overlap(this.xwing,       this.rockGroup,  this._playerHit, null, this);

        this.cameras.main.fadeIn(600,0,0,0);
    }

    // ─────────────────────────────────────────────────
    update(time) {
        if (!this.gameRunning) return;
        const spd = 300;

        this.xwing.setVelocity(0,0);
        if (this.cursors.left.isDown || this.wasd.left.isDown)  this.xwing.setVelocityX(-spd);
        if (this.cursors.right.isDown || this.wasd.right.isDown) this.xwing.setVelocityX(spd);
        if (this.cursors.up.isDown || this.wasd.up.isDown)    this.xwing.setVelocityY(-spd);
        if (this.cursors.down.isDown || this.wasd.down.isDown)  this.xwing.setVelocityY(spd);

        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && time > this.lastFired + 280) {
            this._fire(); this.lastFired = time;
        }

        // Llama motor
        this.flame.clear();
        const fx=this.xwing.x-44, fy=this.xwing.y;
        this.flame.fillStyle(0x4499ff,0.75); this.flame.fillEllipse(fx,fy,20,11);
        this.flame.fillStyle(0xffffff,0.90); this.flame.fillEllipse(fx+3,fy,9,6);
        this.flame.fillStyle(0xff8800,0.50); this.flame.fillEllipse(fx-4,fy,13,8);

        // IA Perseguidor
        if (this.pursuer && this.pursuer.active) {
            this.pursuer.body.setVelocityX(90);
            const dy = this.xwing.y - this.pursuer.y;
            this.pursuer.body.setVelocityY(Phaser.Math.Clamp(dy*1.8,-130,130));
            if (this.pursuer.x > this.W+100)
                this.pursuer.setPosition(-80, Phaser.Math.Between(80,this.H-80));
        }

        // DS se mueve sola
        if (this.dsSpawned && this.deathStar && this.deathStar.active) {
            if (this.deathStar.x > 820)
                this.deathStar.body.setVelocityX(-50);
            else
                this.deathStar.body.setVelocityX(0);
        }

        // Limpieza segura de objetos fuera de pantalla
        this.laserGroup.children.each(o=>{if(o&&o.active&&o.body&&o.x>this.W+40) { o.disableBody(true,true); this.time.delayedCall(10,()=>{if(o)o.destroy()}); }});
        this.enemyGroup.children.each(o=>{if(o&&o.active&&o.body&&o.x<-40) { o.disableBody(true,true); this.time.delayedCall(10,()=>{if(o)o.destroy()}); }});
        this.tieGroup.children.each(o=>{if(o&&o.active&&o.body&&o.x<-120) { o.disableBody(true,true); this.time.delayedCall(10,()=>{if(o)o.destroy()}); }});
        this.rockGroup.children.each(o=>{if(o&&o.active&&o.body&&o.x<-120) { o.disableBody(true,true); this.time.delayedCall(10,()=>{if(o)o.destroy()}); }});
    }

    // ─────────────────────────────────────────────────
    _fire() {
        if (!this.gameRunning) return;
        const L = this.physics.add.image(this.xwing.x+52, this.xwing.y,'laser_green').setDepth(6);
        this.laserGroup.add(L);
        L.body.allowGravity=false; L.body.setVelocityX(760);
        AudioGen.laser();
        // Flash
        const g=this.add.graphics().setDepth(7);
        g.fillStyle(0x88ffaa,0.8); g.fillCircle(this.xwing.x+54,this.xwing.y,6);
        this.tweens.add({targets:g,alpha:0,duration:100,onComplete:()=>g.destroy()});
    }

    _spawnTIE() {
        if (!this.gameRunning) return;
        const y=Phaser.Math.Between(80,this.H-80);
        const T=this.physics.add.image(this.W+60,y,'tie_fighter').setDepth(4);
        this.tieGroup.add(T);
        T.body.allowGravity=false; T.body.setVelocityX(-140);
        if (Math.random()>0.4) {
            this.tweens.add({targets:T, y:y+Phaser.Math.Between(40,90),
                duration:Phaser.Math.Between(900,1800), ease:'Sine.InOut', yoyo:true, repeat:-1});
        }
    }

    _tieShoot() {
        if (!this.gameRunning) return;
        this.tieGroup.children.each(T=>{
            if (!T||!T.active||!T.body) return;
            if (T.x<this.W && T.x>80) {
                const L=this.physics.add.image(T.x-38,T.y,'laser_red').setDepth(4);
                this.enemyGroup.add(L);
                L.body.allowGravity=false; L.body.setVelocityX(-530);
            }
        });
    }

    _spawnRock() {
        if (!this.gameRunning) return;
        const big=Math.random()>0.4;
        const key=big?'asteroid':'asteroid_sm';
        const y=Phaser.Math.Between(55,this.H-55);
        const R=this.physics.add.image(this.W+60,y,key)
            .setScale(Phaser.Math.FloatBetween(0.7,1.3)).setDepth(3);
        this.rockGroup.add(R);
        R.body.allowGravity=false;
        R.body.setVelocityX(-Phaser.Math.Between(80,160));
        R.body.setVelocityY(Phaser.Math.Between(-25,25));
        R.hp=big?2:1;
        this.tweens.add({targets:R,
            angle:(Math.random()>0.5?360:-360),
            duration:Phaser.Math.Between(2000,5000),
            ease:'Linear', repeat:-1});
    }

    _spawnDS() {
        if (!this.gameRunning) return;
        this.dsSpawned = true;
        this.dsHP = 20;

        // FASE DE JEFE: detener aparición de enemigos y limpiar pantalla
        if (this.tieTimer) this.tieTimer.remove();
        if (this.shootTimer) this.shootTimer.remove();
        if (this.rockTimer) this.rockTimer.remove();
        
        this.tieGroup.clear(true, true);
        this.rockGroup.clear(true, true);
        if (this.pursuer && this.pursuer.active) this.pursuer.destroy();

        // Creación dinámica en el momento exacto
        this.deathStar = this.physics.add.image(this.W+200, this.H/2, 'death_star').setDepth(4);
        this.deathStar.body.allowGravity = false;
        
        // Agregar colisiones dinámicamente
        this.physics.add.overlap(this.laserGroup, this.deathStar, this._hitDS, null, this);
        this.physics.add.overlap(this.xwing, this.deathStar, this._playerHit, null, this);

        // Sonido alarma
        AudioGen.deathStarAlarm();

        // Alerta visual
        const w=this.add.text(512,350,'⚠ ¡ESTRELLA DE LA MUERTE! ⚠\nDestrúyela antes de que llegue',{
            fontFamily:'Orbitron,Arial Black', fontSize:26, color:'#ff0000',
            stroke:'#000', strokeThickness:6, align:'center'
        }).setOrigin(0.5).setDepth(60);
        // Parpadeo rojo
        this.tweens.add({targets:w, alpha:0.2, duration:300, yoyo:true, repeat:6,
            onComplete:()=>{ this.tweens.add({targets:w,alpha:0,duration:1500,onComplete:()=>w.destroy()}); }});

        // Disparos de la DS cada 4s
        this.time.addEvent({
            delay:4000, loop:true, callback:()=>{
                if (!this.gameRunning||!this.deathStar.active) return;
                const L=this.physics.add.image(this.deathStar.x-70,this.deathStar.y,'laser_red')
                    .setTint(0x00ff00).setScaleX(3).setDepth(5);
                this.enemyGroup.add(L);
                L.body.allowGravity=false; L.body.setVelocityX(-380);
                AudioGen.laser();
            }
        });

        this._refreshHUD();
    }

    // ─────────────────────────────────────────────────
    _hud() {
        this.add.rectangle(512,18,1024,36,0x000022,0.85).setDepth(10);
        this.scoreTxt=this.add.text(14,9,'SCORE: 0',{
            fontFamily:'Orbitron,monospace',fontSize:16,color:'#f5c518',
            stroke:'#000',strokeThickness:3}).setDepth(11);
        this.infoTxt=this.add.text(512,9,'Sobrevive 30s → aparece la Estrella de la Muerte',{
            fontFamily:'Orbitron,monospace',fontSize:11,color:'#aaaacc'
        }).setOrigin(0.5,0).setDepth(11);
        this.hearts=[];
        for(let i=0;i<3;i++)
            this.hearts.push(this.add.text(872+i*44,9,'❤',{
                fontFamily:'Arial',fontSize:24,color:'#ff2244'}).setDepth(11));
    }

    _refreshHUD() {
        this.scoreTxt.setText('SCORE: '+this.score);
        this.hearts.forEach((h,i)=>h.setAlpha(i<this.lives?1:0.15));
        if (this.dsSpawned) {
            this.infoTxt.setText('⚠ DESTRUYE LA ESTRELLA  HP:'+this.dsHP+'/20').setColor('#ff4444');
        } else {
            this.infoTxt.setText('Sobrevive 30s → Estrella de la Muerte');
        }
    }

    // ─────────────────────────────────────────────────
    //  COLISIONES (Robustas ante el orden de parámetros)
    // ─────────────────────────────────────────────────
    _hitTIE(obj1, obj2) {
        if (!obj1 || !obj2 || !obj1.active || !obj2.active) return;
        let laser = (obj1.texture && obj1.texture.key.includes('laser')) ? obj1 : obj2;
        let tie = (obj1 === laser) ? obj2 : obj1;
        
        laser.disableBody(true,true); this.time.delayedCall(10,()=>{if(laser)laser.destroy()});
        this._boom(tie.x,tie.y,0xffaa00); 
        tie.disableBody(true,true); this.time.delayedCall(10,()=>{if(tie)tie.destroy()});
        AudioGen.explosion(1.2);
        this.score+=100; this._refreshHUD();
    }

    _hitPursuer(obj1, obj2) {
        if (!obj1 || !obj2 || !obj1.active || !obj2.active) return;
        let laser = (obj1.texture && obj1.texture.key.includes('laser')) ? obj1 : obj2;
        let p = (obj1 === laser) ? obj2 : obj1;
        
        laser.disableBody(true,true); this.time.delayedCall(10,()=>{if(laser)laser.destroy()});
        this._boom(p.x,p.y,0xff6600);
        AudioGen.explosion(0.8);
        this.score+=150;
        p.body.setVelocityX(-300);
        this.time.delayedCall(1400,()=>{ if(p&&p.active) p.body.setVelocityX(90); });
        this.tweens.add({targets:p,alpha:0.3,duration:100,yoyo:true,repeat:8,
            onComplete:()=>{ if(p&&p.active) p.setAlpha(1); }});
        this._refreshHUD();
    }

    _hitDS(obj1, obj2) {
        if (!obj1 || !obj2 || !obj1.active || !obj2.active || this.dsHit) return;
        let laser = (obj1.texture && obj1.texture.key.includes('laser')) ? obj1 : obj2;
        let ds = (obj1 === laser) ? obj2 : obj1;
        
        this.dsHit = true;
        if (laser && laser.active && laser.body) {
            laser.disableBody(true,true); this.time.delayedCall(10,()=>{if(laser)laser.destroy()});
        }
        this.dsHP--;
        this._boom(ds.x+Phaser.Math.Between(-40,40), ds.y+Phaser.Math.Between(-40,40), 0xff4400);
        AudioGen.explosion(0.6);
        this.tweens.add({targets:ds,alpha:0.4,duration:80,yoyo:true});
        const pct = this.dsHP/20;
        if (pct < 0.3)      ds.setTint(0xff2200);
        else if (pct < 0.6) ds.setTint(0xff8800);
        this._refreshHUD();
        this.time.delayedCall(80, ()=>{ this.dsHit=false; });
        if (this.dsHP<=0) this._victory();
    }

    _hitRock(obj1, obj2) {
        if (!obj1 || !obj2 || !obj1.active || !obj2.active) return;
        let laser = (obj1.texture && obj1.texture.key.includes('laser')) ? obj1 : obj2;
        let rock = (obj1 === laser) ? obj2 : obj1;
        
        laser.disableBody(true,true); this.time.delayedCall(10,()=>{if(laser)laser.destroy()});
        rock.hp--;
        if (rock.hp<=0) {
            this._boom(rock.x,rock.y,0x887755); 
            rock.disableBody(true,true); this.time.delayedCall(10,()=>{if(rock)rock.destroy()});
            this.score+=50;
            AudioGen.rockBreak();
        } else {
            rock.setTint(0xff8844);
            this.tweens.add({targets:rock,alpha:0.5,duration:80,yoyo:true});
            this.score+=25;
            AudioGen.rockBreak();
        }
        this._refreshHUD();
    }

    _playerHit(obj1, obj2) {
        if (this.invincible||!this.gameRunning) return;
        if (!obj1 || !obj2 || !obj1.active || !obj2.active) return;
        
        let xwing = (obj1 === this.xwing) ? obj1 : obj2;
        let other = (obj1 === this.xwing) ? obj2 : obj1;
        
        if (other!==this.pursuer&&other!==this.deathStar&&other&&other.active&&other.body) {
            other.disableBody(true,true); this.time.delayedCall(10,()=>{if(other)other.destroy()});
        }
        this.lives--; this.invincible=true; this._refreshHUD();
        this._boom(xwing.x,xwing.y,0xff4400);
        AudioGen.explosion(1.5);
        this.tweens.add({targets:this.xwing,alpha:0.2,duration:120,yoyo:true,repeat:14,
            onComplete:()=>{ if(this.xwing.active){this.xwing.setAlpha(1);this.invincible=false;} }});
        if (this.lives<=0) this._gameOver();
    }

    // ─────────────────────────────────────────────────
    _boom(x,y,col=0xffaa00) {
        for(let i=0;i<10;i++){
            const a=(i/10)*Math.PI*2, spd=Phaser.Math.Between(50,160);
            const p=this.add.circle(x,y,Phaser.Math.Between(2,7),col).setDepth(20);
            this.physics.add.existing(p);
            p.body.setVelocity(Math.cos(a)*spd,Math.sin(a)*spd);
            p.body.allowGravity=false;
            this.tweens.add({targets:p,alpha:0,scaleX:0.1,scaleY:0.1,duration:480,
                onComplete:()=>p.destroy()});
        }
        const fl=this.add.circle(x,y,20,0xffffff,0.9).setDepth(21);
        this.tweens.add({targets:fl,alpha:0,scaleX:4,scaleY:4,duration:260,
            onComplete:()=>fl.destroy()});
    }

    _stars(W,H) {
        const g=this.add.graphics();
        const st=Array.from({length:180},()=>({
            x:Phaser.Math.Between(0,W), y:Phaser.Math.Between(0,H),
            r:Math.random()*1.2+0.3, spd:Math.random()*0.9+0.2, a:Math.random()*0.7+0.3
        }));
        this.time.addEvent({delay:40,loop:true,callback:()=>{
            g.clear();
            st.forEach(s=>{g.fillStyle(0xffffff,s.a);g.fillCircle(s.x,s.y,s.r);
                s.x-=s.spd;if(s.x<0){s.x=W;s.y=Phaser.Math.Between(0,H);}});
        }});
    }

    _victory() {
        if (!this.gameRunning) return;
        this.gameRunning=false; this.score+=1000;
        
        // Detener objetos para que no parezcan congelados mientras se mueven
        if (this.xwing && this.xwing.body) this.xwing.setVelocity(0,0);
        if (this.deathStar && this.deathStar.body) this.deathStar.setVelocity(0,0);
        
        AudioGen.stopGameMusic();
        AudioGen.victory();
        for(let i=0;i<6;i++) this.time.delayedCall(i*200,()=>{
            if(this.deathStar&&this.deathStar.active)
                this._boom(this.deathStar.x+Phaser.Math.Between(-70,70),
                           this.deathStar.y+Phaser.Math.Between(-70,70),0xffaa00);
        });
        this.time.delayedCall(1200,()=>{
            if(this.deathStar&&this.deathStar.active) this.deathStar.destroy();
        });
        const msg=this.add.text(512,350,'¡VICTORIA!\nLA GALAXIA ESTÁ A SALVO',{
            fontFamily:'Orbitron,Arial Black',fontSize:42,color:'#f5c518',
            stroke:'#8b6914',strokeThickness:8,align:'center'
        }).setOrigin(0.5).setDepth(100).setAlpha(0);
        this.tweens.add({targets:msg,alpha:1,duration:900});
        this.time.delayedCall(3500,()=>{
            this.registry.set('score',this.score); this.registry.set('victory',true);
            this.cameras.main.fadeOut(600,0,0,0);
            this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('GameOver'));
        });
    }

    _gameOver() {
        this.gameRunning=false;
        AudioGen.stopGameMusic();
        AudioGen.gameOver();
        if(this.xwing.active){this._boom(this.xwing.x,this.xwing.y,0xff0000);this.xwing.destroy();}
        this.time.delayedCall(1600,()=>{
            this.registry.set('score',this.score); this.registry.set('victory',false);
            this.cameras.main.fadeOut(600,0,0,0);
            this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('GameOver'));
        });
    }
}
