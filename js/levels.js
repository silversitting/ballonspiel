/**
 * Level-Konfiguration für das Ballon-Zähl-Spiel
 * Alle 8 Level mit exakten Parametern
 */

const MOVEMENT_PATTERNS = {
    UPWARD: 'upward',           // Langsam aufwärts + leichtes Driften
    DIAGONAL: 'diagonal',        // Diagonal sanft
    DIAGONAL_BOUNCE: 'diagonalBounce', // Diagonal + Bounce an 1 Rand
    S_CURVE: 'sCurve',          // Leichte Kurven (S-Bewegung)
    ZIGZAG: 'zigzag',           // Zickzack, unregelmäßige Drift
    CURVED_ACCEL: 'curvedAccel', // Kurven + kurze Beschleunigungsphasen
    COMPLEX_MIX: 'complexMix',   // Komplexer Mix (Kurve + Bounce)
    FAST_WAVE: 'fastWave'       // Zügig, wechselnde Muster
};

const Levels = {
    /**
     * Level-Definitionen
     * size: Relative Größe (1.0 = Basis)
     * speed: Bildschirmhöhe pro Sekunde
     * pattern: Bewegungsmuster
     * maxBalloons: Maximale Ballons gleichzeitig
     * spawnRate: Ballons pro Sekunde (Durchschnitt)
     * timeBase: Basiszeit in Sekunden
     * timeFactor: Zusätzliche Zeit pro Zielzahl
     */
    config: [
        // Level 1: Einfach, nur Anzahl zählen
        {
            level: 1,
            numberRange: { min: 2, max: 5 },
            size: 1.0,
            speed: 0.20,
            pattern: MOVEMENT_PATTERNS.DIAGONAL,
            maxBalloons: 8,
            spawnRate: 2.0,
            timeBase: 12,
            timeFactor: 1.5,
            useColors: false,
            description: 'Einfaches Zählen'
        },
        // Level 2: Etwas schwieriger
        {
            level: 2,
            numberRange: { min: 3, max: 7 },
            size: 0.9,
            speed: 0.25,
            pattern: MOVEMENT_PATTERNS.DIAGONAL_BOUNCE,
            maxBalloons: 10,
            spawnRate: 2.5,
            timeBase: 12,
            timeFactor: 1.3,
            useColors: false,
            description: 'Mehr Ballons'
        },
        // Level 3: FARBEN EINFÜHREN - 2 Farben
        {
            level: 3,
            numberRange: { min: 3, max: 6 },
            size: 0.85,
            speed: 0.28,
            pattern: MOVEMENT_PATTERNS.ZIGZAG,
            maxBalloons: 12,
            spawnRate: 3.0,
            timeBase: 14,
            timeFactor: 1.4,
            useColors: true,
            colorCount: 2,  // 2 verschiedene Farben
            description: 'Farben zählen!'
        },
        // Level 4: 2 Farben, etwas schwieriger
        {
            level: 4,
            numberRange: { min: 4, max: 8 },
            size: 0.8,
            speed: 0.30,
            pattern: MOVEMENT_PATTERNS.S_CURVE,
            maxBalloons: 14,
            spawnRate: 3.5,
            timeBase: 14,
            timeFactor: 1.3,
            useColors: true,
            colorCount: 2,
            description: '2 Farben, mehr Ballons'
        },
        // Level 5: 3 Farben
        {
            level: 5,
            numberRange: { min: 3, max: 6 },
            size: 0.75,
            speed: 0.32,
            pattern: MOVEMENT_PATTERNS.COMPLEX_MIX,
            maxBalloons: 16,
            spawnRate: 4.0,
            timeBase: 16,
            timeFactor: 1.4,
            useColors: true,
            colorCount: 3,
            description: '3 Farben!'
        },
        // Level 6: 3 Farben, mehr
        {
            level: 6,
            numberRange: { min: 4, max: 7 },
            size: 0.7,
            speed: 0.35,
            pattern: MOVEMENT_PATTERNS.CURVED_ACCEL,
            maxBalloons: 18,
            spawnRate: 4.5,
            timeBase: 16,
            timeFactor: 1.3,
            useColors: true,
            colorCount: 3,
            description: '3 Farben, schneller'
        },
        // Level 7: 4 Farben
        {
            level: 7,
            numberRange: { min: 2, max: 5 },
            size: 0.65,
            speed: 0.38,
            pattern: MOVEMENT_PATTERNS.FAST_WAVE,
            maxBalloons: 20,
            spawnRate: 5.0,
            timeBase: 18,
            timeFactor: 1.5,
            useColors: true,
            colorCount: 4,
            description: '4 Farben!'
        },
        // Level 8: Maximale Herausforderung
        {
            level: 8,
            numberRange: { min: 3, max: 6 },
            size: 0.6,
            speed: 0.40,
            pattern: MOVEMENT_PATTERNS.FAST_WAVE,
            maxBalloons: 22,
            spawnRate: 5.5,
            timeBase: 20,
            timeFactor: 1.4,
            useColors: true,
            colorCount: 4,
            description: '4 Farben, Profi!'
        }
    ],

    /**
     * Holt Level-Config nach Level-Nummer
     */
    getLevel(levelNumber) {
        const index = Utils.clamp(levelNumber - 1, 0, this.config.length - 1);
        return this.config[index];
    },

    /**
     * Berechnet Zeitlimit für eine Runde
     * Berücksichtigt: Anzahl Ballons, Anzahl Farben, Level-Schwierigkeit
     */
    calculateTimeLimit(levelNumber, targetNumber, colorTargets = null) {
        const level = this.getLevel(levelNumber);
        
        // Basiszeit: Jeder zu treffende Ballon braucht Zeit
        // Frühe Level: mehr Zeit pro Ballon, späte Level: etwas weniger
        const timePerBalloon = 2.5 - (levelNumber * 0.1); // 2.4s (Lv1) bis 1.7s (Lv8)
        let totalTime = 8 + (targetNumber * timePerBalloon);
        
        // Farbmodus: Extra Zeit weil man selektiver sein muss
        if (colorTargets) {
            const colorCount = Object.keys(colorTargets).length;
            
            // Pro Farbe: +4 Sekunden Bonus (man muss die richtige finden)
            totalTime += colorCount * 4;
            
            // Je mehr verschiedene Farben, desto schwieriger
            // Zusätzlicher Multiplikator
            const colorMultiplier = 1 + (colorCount - 1) * 0.15; // 1.0 bei 1 Farbe, 1.45 bei 4 Farben
            totalTime *= colorMultiplier;
        }
        
        // Minimum: 15 Sekunden, Maximum: 60 Sekunden
        return Math.max(15, Math.min(60, totalTime));
    },

    /**
     * Generiert zufällige Zielzahl für Level (mit Fairness-Regeln)
     */
    generateTargetNumber(levelNumber, lastTarget = null) {
        const level = this.getLevel(levelNumber);
        const { min, max } = level.numberRange;
        
        let target;
        let attempts = 0;
        
        do {
            // Gewichtung: Extreme Werte am Anfang seltener
            if (levelNumber <= 2 && Math.random() < 0.3) {
                // 30% Chance auf mittlere Werte
                const middle = Math.floor((min + max) / 2);
                const range = Math.floor((max - min) / 4);
                target = Utils.randomInt(middle - range, middle + range);
            } else {
                target = Utils.randomInt(min, max);
            }
            attempts++;
        } while (target === lastTarget && attempts < 10);
        
        return Utils.clamp(target, min, max);
    },

    /**
     * Generiert Farbziele für Level mit Farbmodus
     * Gibt ein Objekt zurück wie: { rot: 2, gelb: 4 }
     */
    generateColorTargets(levelNumber) {
        const level = this.getLevel(levelNumber);
        
        if (!level.useColors) {
            return null;
        }
        
        const colorCount = level.colorCount || 2;
        const { min, max } = level.numberRange;
        
        // Verfügbare Farben mischen
        const availableColors = Utils.shuffleArray(Object.keys(Utils.BALLOON_COLORS));
        const selectedColors = availableColors.slice(0, colorCount);
        
        // Zielzahlen pro Farbe generieren
        const targets = {};
        let totalTarget = 0;
        
        selectedColors.forEach((color, index) => {
            // Jede Farbe bekommt 1-max Ballons
            const colorTarget = Utils.randomInt(1, Math.min(max, 5));
            targets[color] = colorTarget;
            totalTarget += colorTarget;
        });
        
        return targets;
    },

    /**
     * Berechnet Gesamtziel aus Farbzielen
     */
    getTotalFromColorTargets(colorTargets) {
        if (!colorTargets) return 0;
        return Object.values(colorTargets).reduce((sum, count) => sum + count, 0);
    },

    /**
     * Berechnet Ballongröße in Pixeln basierend auf Bildschirmhöhe
     */
    getBalloonSize(levelNumber, screenHeight) {
        const level = this.getLevel(levelNumber);
        const baseSize = screenHeight * 0.08; // 8% der Bildschirmhöhe als Basis (kleiner)
        return Math.max(30, baseSize * level.size); // Mindestens 30px für Touch
    },

    /**
     * Berechnet Ballongeschwindigkeit in Pixel pro Sekunde
     */
    getBalloonSpeed(levelNumber, screenHeight) {
        const level = this.getLevel(levelNumber);
        return screenHeight * level.speed;
    }
};
