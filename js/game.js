/**
 * Haupt-Spiellogik mit State Machine
 */

const GAME_STATES = {
    READY: 'READY',
    PLAYING: 'PLAYING',
    CHECK_PHASE: 'CHECK_PHASE',
    ERROR_OVERFLOW: 'ERROR_OVERFLOW',
    ERROR_TIMEOUT: 'ERROR_TIMEOUT',
    SUCCESS: 'SUCCESS'
};

const Game = {
    // Spielzustand
    state: GAME_STATES.READY,
    stateTimer: 0,
    
    // Aktuelle Runde
    currentLevel: 1,
    targetNumber: 5,
    currentCount: 0,
    lastTargetNumber: null,
    
    // Farbmodus (ab Level 3)
    useColors: false,
    colorTargets: null,      // z.B. { rot: 2, gelb: 4 }
    colorCounts: null,       // z.B. { rot: 1, gelb: 2 } - aktueller Stand
    
    // Zeit
    timeRemaining: 0,
    totalTime: 0,
    checkPhaseTime: 0,
    
    // Statistiken
    score: 0,
    roundsWon: 0,
    consecutiveFails: 0,
    
    // Eingabe-Schutz
    lastClickTime: 0,
    clickCooldown: 100, // ms
    
    // Level-Config Cache
    levelConfig: null,

    /**
     * Initialisiert das Spiel
     */
    init() {
        this.currentLevel = 1;
        this.score = 0;
        this.roundsWon = 0;
        this.consecutiveFails = 0;
        this.lastTargetNumber = null;
        
        BalloonManager.init();
        HUD.init();
        AudioManager.init();
        
        this.startRound();
    },

    /**
     * Startet eine neue Runde
     */
    startRound() {
        this.levelConfig = Levels.getLevel(this.currentLevel);
        this.useColors = this.levelConfig.useColors || false;
        
        // Farbziele oder normale Zielzahl generieren
        if (this.useColors) {
            this.colorTargets = Levels.generateColorTargets(this.currentLevel);
            this.colorCounts = {};
            // Alle Farben auf 0 initialisieren
            for (const color of Object.keys(this.colorTargets)) {
                this.colorCounts[color] = 0;
            }
            this.targetNumber = Levels.getTotalFromColorTargets(this.colorTargets);
        } else {
            this.colorTargets = null;
            this.colorCounts = null;
            this.targetNumber = Levels.generateTargetNumber(this.currentLevel, this.lastTargetNumber);
        }
        this.lastTargetNumber = this.targetNumber;
        
        // Reset
        this.currentCount = 0;
        this.totalTime = Levels.calculateTimeLimit(this.currentLevel, this.targetNumber, this.colorTargets);
        this.timeRemaining = this.totalTime;
        this.checkPhaseTime = 0;
        
        // Ballons initialisieren
        BalloonManager.init();
        
        // Im Farbmodus: Benötigte Farben setzen
        if (this.useColors && this.colorTargets) {
            BalloonManager.setRequiredColors(this.colorTargets);
        }
        
        // HUD zurücksetzen
        HUD.init();
        HUD.pulseTarget();
        
        // Zustand: Bereit
        this.state = GAME_STATES.READY;
        this.stateTimer = 0;
        
        AudioManager.playReady();
    },

    /**
     * Haupt-Update-Funktion
     */
    update(deltaTime, screenWidth, screenHeight) {
        this.stateTimer += deltaTime;
        
        switch (this.state) {
            case GAME_STATES.READY:
                this.updateReady(deltaTime, screenWidth, screenHeight);
                break;
                
            case GAME_STATES.PLAYING:
                this.updatePlaying(deltaTime, screenWidth, screenHeight);
                break;
                
            case GAME_STATES.CHECK_PHASE:
                this.updateCheckPhase(deltaTime, screenWidth, screenHeight);
                break;
                
            case GAME_STATES.ERROR_OVERFLOW:
            case GAME_STATES.ERROR_TIMEOUT:
                this.updateError(deltaTime);
                break;
                
            case GAME_STATES.SUCCESS:
                this.updateSuccess(deltaTime);
                break;
        }
        
        // HUD aktualisieren
        HUD.update(deltaTime, this.state);
    },

    /**
     * Update: Bereit-Phase
     */
    updateReady(deltaTime, screenWidth, screenHeight) {
        // Kurze Verzögerung, dann Start
        if (this.stateTimer >= Utils.randomFloat(0.3, 0.7)) {
            this.state = GAME_STATES.PLAYING;
            this.stateTimer = 0;
        }
        
        // Ballons schon spawnen
        BalloonManager.update(deltaTime, this.levelConfig, screenWidth, screenHeight, true);
    },

    /**
     * Update: Spielen-Phase
     */
    updatePlaying(deltaTime, screenWidth, screenHeight) {
        // Zeit abziehen
        this.timeRemaining -= deltaTime;
        
        // Zeit abgelaufen?
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.handleTimeout();
            return;
        }
        
        // Ballons aktualisieren
        BalloonManager.update(deltaTime, this.levelConfig, screenWidth, screenHeight, true);
    },

    /**
     * Update: Prüfphase (3 Sekunden nach Erreichen des Ziels)
     */
    updateCheckPhase(deltaTime, screenWidth, screenHeight) {
        this.checkPhaseTime += deltaTime;
        
        // 3 Sekunden erfolgreich überstanden?
        if (this.checkPhaseTime >= 3) {
            this.handleSuccess();
            return;
        }
        
        // Ballons bewegen sich weiter (aber Zeit läuft nicht)
        BalloonManager.update(deltaTime, this.levelConfig, screenWidth, screenHeight, true);
    },

    /**
     * Update: Fehler-Phase
     */
    updateError(deltaTime) {
        // Kurze Pause, dann Neustart
        if (this.stateTimer >= 1.0) {
            HUD.hideOverlay();
            HUD.stopBlinking();
            this.startRound(); // Gleiche Zielzahl (wird neu generiert, aber gleiches Level)
        }
    },

    /**
     * Update: Erfolg-Phase
     */
    updateSuccess(deltaTime) {
        // Kurze Feier, dann nächste Runde
        if (this.stateTimer >= 2.0) {
            HUD.hideOverlay();
            
            // Level-Fortschritt prüfen (nur 2 Runden pro Level!)
            this.roundsWon++;
            if (this.roundsWon % 2 === 0 && this.currentLevel < 8) {
                this.currentLevel++;
            }
            
            this.consecutiveFails = 0;
            this.startRound();
        }
    },

    /**
     * Verarbeitet Klick/Touch
     */
    handleClick(x, y) {
        // Eingabe-Schutz (Doppelklick verhindern)
        const now = Date.now();
        if (now - this.lastClickTime < this.clickCooldown) {
            return;
        }
        this.lastClickTime = now;
        
        // Audio-Kontext aktivieren (für Mobile)
        AudioManager.resume();
        
        // Nur in aktiven Phasen Klicks verarbeiten
        if (this.state !== GAME_STATES.PLAYING && this.state !== GAME_STATES.CHECK_PHASE) {
            return;
        }
        
        // Treffer prüfen
        const balloon = BalloonManager.checkHit(x, y);
        if (balloon) {
            balloon.pop();
            AudioManager.playPop();
            
            // Farbmodus: Nur richtige Farben zählen, falsche = Fehler!
            if (this.useColors && this.colorTargets) {
                const colorName = balloon.colorName;
                
                // Ist diese Farbe überhaupt relevant?
                if (!(colorName in this.colorTargets)) {
                    // Falsche Farbe getroffen -> Fehler!
                    this.handleOverflow();
                    return;
                }
                
                // Richtige Farbe, aber schon voll?
                if (this.colorCounts[colorName] >= this.colorTargets[colorName]) {
                    // Zu viele von dieser Farbe -> Fehler!
                    this.handleOverflow();
                    return;
                }
                
                // Alles ok - Farbe zählen
                this.colorCounts[colorName]++;
                this.currentCount++;
                HUD.animateSlot(this.currentCount - 1);
                AudioManager.playSlotFill();
                
                // Alle Farbziele erreicht?
                if (this.checkColorTargetsComplete()) {
                    this.state = GAME_STATES.CHECK_PHASE;
                    this.checkPhaseTime = 0;
                    this.stateTimer = 0;
                }
            } else {
                // Normaler Modus (ohne Farben)
                this.currentCount++;
                HUD.animateSlot(this.currentCount - 1);
                AudioManager.playSlotFill();
                
                // Ziel erreicht?
                if (this.currentCount === this.targetNumber) {
                    this.state = GAME_STATES.CHECK_PHASE;
                    this.checkPhaseTime = 0;
                    this.stateTimer = 0;
                }
                // Zu viel?
                else if (this.currentCount > this.targetNumber) {
                    this.handleOverflow();
                }
            }
        }
    },

    /**
     * Prüft ob alle Farbziele erreicht sind
     */
    checkColorTargetsComplete() {
        if (!this.colorTargets || !this.colorCounts) return false;
        
        for (const color of Object.keys(this.colorTargets)) {
            if (this.colorCounts[color] < this.colorTargets[color]) {
                return false;
            }
        }
        return true;
    },

    /**
     * Behandelt Fehler: Zu viele Ballons
     */
    handleOverflow() {
        this.state = GAME_STATES.ERROR_OVERFLOW;
        this.stateTimer = 0;
        this.consecutiveFails++;
        
        AudioManager.playErrorOverflow();
        HUD.showErrorOverflow();
    },

    /**
     * Behandelt Fehler: Zeit abgelaufen
     */
    handleTimeout() {
        this.state = GAME_STATES.ERROR_TIMEOUT;
        this.stateTimer = 0;
        this.consecutiveFails++;
        
        AudioManager.playTimeout();
        HUD.showErrorTimeout();
        HUD.startBlinking();
    },

    /**
     * Behandelt Erfolg
     */
    handleSuccess() {
        this.state = GAME_STATES.SUCCESS;
        this.stateTimer = 0;
        this.score += this.targetNumber * this.currentLevel;
        
        AudioManager.playSuccess();
        HUD.showSuccess();
    },

    /**
     * Zeichnet das Spiel
     */
    draw(ctx, screenWidth, screenHeight) {
        // Berechne Fortschritt zum nächsten Level (nur 2 Runden!)
        const roundsForNextLevel = 2;
        const roundsInCurrentLevel = this.roundsWon % roundsForNextLevel;
        
        // HUD (inklusive Hintergrund)
        HUD.draw(ctx, screenWidth, screenHeight, {
            targetNumber: this.targetNumber,
            currentCount: this.currentCount,
            timeRemaining: this.timeRemaining,
            totalTime: this.totalTime,
            state: this.state,
            checkPhaseTime: this.checkPhaseTime,
            level: this.currentLevel,
            score: this.score,
            levelProgress: roundsInCurrentLevel,
            levelProgressMax: roundsForNextLevel,
            // Farbmodus-Daten
            useColors: this.useColors,
            colorTargets: this.colorTargets,
            colorCounts: this.colorCounts
        });
        
        // Ballons
        BalloonManager.draw(ctx);
    },

    /**
     * Gibt aktuelle Spielinformationen zurück
     */
    getInfo() {
        return {
            state: this.state,
            level: this.currentLevel,
            target: this.targetNumber,
            count: this.currentCount,
            time: this.timeRemaining,
            score: this.score
        };
    }
};
