/**
 * Audio-System mit Web Audio API
 * Generiert alle Töne programmatisch
 */

const AudioManager = {
    context: null,
    masterGain: null,
    initialized: false,

    /**
     * Initialisiert das Audio-System (muss nach User-Interaktion aufgerufen werden)
     */
    init() {
        if (this.initialized) return;
        
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.context.createGain();
            this.masterGain.gain.value = 0.5;
            this.masterGain.connect(this.context.destination);
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API nicht verfügbar:', e);
        }
    },

    /**
     * Stellt sicher, dass AudioContext läuft (für Mobile)
     */
    resume() {
        if (this.context && this.context.state === 'suspended') {
            this.context.resume();
        }
    },

    /**
     * Spielt einen Ton mit gegebener Frequenz und Dauer
     */
    playTone(frequency, duration, type = 'sine', volume = 0.3, delay = 0) {
        if (!this.initialized) return;
        
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        
        osc.type = type;
        osc.frequency.value = frequency;
        
        gain.gain.setValueAtTime(0, this.context.currentTime + delay);
        gain.gain.linearRampToValueAtTime(volume, this.context.currentTime + delay + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + delay + duration);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start(this.context.currentTime + delay);
        osc.stop(this.context.currentTime + delay + duration);
    },

    /**
     * Ballon-Platzen-Sound (kurzer, hoher Pop)
     */
    playPop() {
        if (!this.initialized) return;
        
        // Noise-Burst für realistischen Pop
        const bufferSize = this.context.sampleRate * 0.05;
        const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
        }
        
        const noise = this.context.createBufferSource();
        noise.buffer = buffer;
        
        const filter = this.context.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1000;
        
        const gain = this.context.createGain();
        gain.gain.setValueAtTime(0.4, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.05);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        
        noise.start();
        
        // Zusätzlicher hoher Ton
        this.playTone(880, 0.08, 'sine', 0.15);
    },

    /**
     * Erfolgs-Sound (aufsteigende Melodie)
     */
    playSuccess() {
        if (!this.initialized) return;
        
        // Aufsteigende Töne
        this.playTone(523.25, 0.15, 'sine', 0.25, 0);      // C5
        this.playTone(659.25, 0.15, 'sine', 0.25, 0.1);    // E5
        this.playTone(783.99, 0.25, 'sine', 0.3, 0.2);     // G5
        this.playTone(1046.50, 0.4, 'sine', 0.25, 0.35);   // C6
        
        // Shimmer-Effekt
        for (let i = 0; i < 5; i++) {
            this.playTone(1500 + i * 200, 0.1, 'sine', 0.05, 0.4 + i * 0.05);
        }
    },

    /**
     * Fehler-Sound (zu viel - sanftes "Oops")
     */
    playErrorOverflow() {
        if (!this.initialized) return;
        
        // Abfallende Töne
        this.playTone(400, 0.15, 'sine', 0.25, 0);
        this.playTone(300, 0.2, 'sine', 0.2, 0.1);
        this.playTone(200, 0.3, 'triangle', 0.15, 0.2);
    },

    /**
     * Zeit-Ablauf-Sound (deutliches Signal)
     */
    playTimeout() {
        if (!this.initialized) return;
        
        // Zwei kurze Warntöne
        this.playTone(600, 0.15, 'square', 0.15, 0);
        this.playTone(400, 0.25, 'square', 0.15, 0.2);
    },

    /**
     * Runden-Start-Sound (kurzer Aufmerksamkeitston)
     */
    playReady() {
        if (!this.initialized) return;
        
        this.playTone(440, 0.1, 'sine', 0.2, 0);
        this.playTone(660, 0.15, 'sine', 0.25, 0.08);
    },

    /**
     * Slot-Füll-Sound (subtiler Ton beim Zählen)
     */
    playSlotFill() {
        if (!this.initialized) return;
        
        this.playTone(600 + Math.random() * 200, 0.05, 'sine', 0.1);
    },

    /**
     * Countdown-Tick (optionaler Warnton bei wenig Zeit)
     */
    playTick() {
        if (!this.initialized) return;
        
        this.playTone(800, 0.03, 'square', 0.08);
    }
};
