// ═══════════════════════════════════════════════════════
//  AudioGen — Generador de sonidos y música via Web Audio API
//  No requiere archivos externos: todo sintético en tiempo real
// ═══════════════════════════════════════════════════════
export const AudioGen = {
    ctx: null,
    masterGain: null,
    menuNodes: [],
    gameNodes: [],
    globalVolume: 1.0,

    // ────────────────────────────────────────────────────
    //  Inicializar (llamar al primer click del usuario)
    // ────────────────────────────────────────────────────
    init() {
        if (!this.ctx) {
            try {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = this.globalVolume;
                this.masterGain.connect(this.ctx.destination);
            } catch(e) { console.warn('Web Audio no disponible'); }
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        return this;
    },

    setVolume(vol) {
        this.globalVolume = vol;
        if (this.masterGain) this.masterGain.gain.value = vol;
    },

    // ────────────────────────────────────────────────────
    //  Detener todos los nodos de un array
    // ────────────────────────────────────────────────────
    _stopAll(arr) {
        arr.forEach(n => { try { n.stop(); } catch(e){} });
        arr.length = 0;
    },

    // ────────────────────────────────────────────────────
    //  MÚSICA MENÚ — Tema Star Wars (Fanfarria)
    // ────────────────────────────────────────────────────
    playMenuMusic() {
        if (!this.ctx) return;
        this._stopAll(this.menuNodes);

        const musicGain = this.ctx.createGain();
        musicGain.gain.value = 0.25;
        musicGain.connect(this.masterGain);

        // Bajo profundo épico constante
        const bass = this.ctx.createOscillator();
        bass.type = 'sawtooth'; bass.frequency.value = 98; // G2
        const bg = this.ctx.createGain(); bg.gain.value = 0.3;
        bass.connect(bg); bg.connect(musicGain);
        bass.start();
        this.menuNodes.push(bass);

        // Secuencia Star Wars Main Theme simplificada
        // Frecuencias: G3=196, D4=293.6, C4=261.6, B3=246.9, A3=220, G4=392
        const notes = [
            {f: 196,   d: 0.8}, // G3
            {f: 293.6, d: 0.8}, // D4
            {f: 261.6, d: 0.2}, // C4
            {f: 246.9, d: 0.2}, // B3
            {f: 220,   d: 0.2}, // A3
            {f: 392,   d: 0.8}, // G4
            {f: 293.6, d: 0.8}, // D4
            {f: 261.6, d: 0.2}, // C4
            {f: 246.9, d: 0.2}, // B3
            {f: 220,   d: 0.2}, // A3
            {f: 392,   d: 0.8}, // G4
            {f: 293.6, d: 0.8}, // D4
            {f: 261.6, d: 0.2}, // C4
            {f: 246.9, d: 0.2}, // B3
            {f: 261.6, d: 0.2}, // C4
            {f: 220,   d: 1.0}  // A3
        ];

        let step = 0;
        const playNext = () => {
            if (!this.ctx || this.menuNodes.length === 0) return;
            const n = notes[step % notes.length];
            const osc = this.ctx.createOscillator();
            osc.type = 'square';
            osc.frequency.value = n.f;
            
            const env = this.ctx.createGain();
            env.gain.setValueAtTime(0, this.ctx.currentTime);
            env.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + 0.05);
            env.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + n.d);
            
            osc.connect(env); env.connect(musicGain);
            osc.start(); osc.stop(this.ctx.currentTime + n.d + 0.1);
            
            step++;
            this._melodyTimeout = setTimeout(playNext, n.d * 1000);
        };
        playNext();
    },

    stopMenuMusic() {
        this._stopAll(this.menuNodes);
        if (this._melodyTimeout) { clearTimeout(this._melodyTimeout); this._melodyTimeout = null; }
    },

    // ────────────────────────────────────────────────────
    //  MÚSICA DE JUEGO — Tensión espacial (loop)
    // ────────────────────────────────────────────────────
    playGameMusic() {
        if (!this.ctx) return;
        this._stopAll(this.gameNodes);

        const master = this.ctx.createGain();
        master.gain.value = 0.08;
        master.connect(this.ctx.destination);

        // Pulso rítmico de baja frecuencia
        const playPulse = () => {
            if (this.gameNodes.length === 0) return;
            const osc = this.ctx.createOscillator();
            osc.type = 'square'; osc.frequency.value = 60;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.4, this.ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
            osc.connect(g); g.connect(master);
            osc.start(); osc.stop(this.ctx.currentTime + 0.31);
        };
        const pulseInt = setInterval(playPulse, 400);
        // Guardar interval para detenerlo
        this.gameNodes._interval = pulseInt;

        // Pad tensión
        [82.4, 98, 110].forEach(freq => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth'; osc.frequency.value = freq;
            const g = this.ctx.createGain(); g.gain.value = 0.1;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass'; filter.frequency.value = 400;
            osc.connect(filter); filter.connect(g); g.connect(master);
            osc.start();
            this.gameNodes.push(osc);
        });
    },

    stopGameMusic() {
        if (this.gameNodes._interval) { clearInterval(this.gameNodes._interval); }
        this._stopAll(this.gameNodes);
    },

    // ────────────────────────────────────────────────────
    //  EFECTOS DE SONIDO
    // ────────────────────────────────────────────────────

    // Disparo láser (zap descendente)
    laser() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.13);
    },

    // Explosión (ruido filtrado)
    explosion(size = 1) {
        if (!this.ctx) return;
        const dur = 0.3 + size * 0.25;
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++)
            data[i] = (Math.random()*2-1) * Math.pow(1 - i/data.length, 1.5);
        const src = this.ctx.createBufferSource(); src.buffer = buf;
        const f = this.ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value = 300 + size*200;
        const g = this.ctx.createGain(); g.gain.value = 0.5 * size;
        src.connect(f); f.connect(g); g.connect(this.ctx.destination);
        src.start();
    },

    // Crack roca (explosión corta y aguda)
    rockBreak() {
        if (!this.ctx) return;
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.2, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++)
            data[i] = (Math.random()*2-1) * Math.pow(1 - i/data.length, 2);
        const src = this.ctx.createBufferSource(); src.buffer = buf;
        const f = this.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value = 1200; f.Q.value=0.8;
        const g = this.ctx.createGain(); g.gain.value = 0.35;
        src.connect(f); f.connect(g); g.connect(this.ctx.destination);
        src.start();
    },

    // Alarma Estrella de la Muerte (sirena amenazante)
    deathStarAlarm() {
        if (!this.ctx) return;
        const steps = [120, 90, 120, 90, 150, 90];
        steps.forEach((freq, i) => {
            const t = this.ctx.currentTime + i * 0.35;
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth'; osc.frequency.value = freq;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.22, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
            osc.connect(g); g.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.32);
        });
    },

    // Victoria (fanfarria ascendente)
    victory() {
        if (!this.ctx) return;
        const notes = [261.6, 329.6, 392, 523.2, 659.3, 784];
        notes.forEach((freq, i) => {
            const t = this.ctx.currentTime + i * 0.18;
            const osc = this.ctx.createOscillator();
            osc.type = 'square'; osc.frequency.value = freq;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.2, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
            osc.connect(g); g.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.42);
        });
    },

    // Game Over (descenso trágico)
    gameOver() {
        if (!this.ctx) return;
        const notes = [392, 349.2, 311.1, 261.6, 220, 196];
        notes.forEach((freq, i) => {
            const t = this.ctx.currentTime + i * 0.22;
            const osc = this.ctx.createOscillator();
            osc.type = 'triangle'; osc.frequency.value = freq;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.18, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
            osc.connect(g); g.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.47);
        });
    }
};
