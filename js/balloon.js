/**
 * Ballon-Klasse für das Ballon-Zähl-Spiel
 * Verwaltet einzelne Ballons und deren Bewegung
 */

class Balloon {
    constructor(x, y, radius, speed, pattern, screenWidth, screenHeight, initialAngle = null, colorName = null) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speed = speed;
        this.pattern = pattern;
        this.screenWidth = screenWidth;
        this.screenHeight = screenHeight;
        this.initialAngle = initialAngle;
        
        // Farbe: entweder vorgegeben oder zufällig
        if (colorName) {
            this.colorName = colorName;
            this.color = Utils.getColorByName(colorName);
        } else {
            const namedColor = Utils.randomNamedColor();
            this.colorName = namedColor.name;
            this.color = namedColor.hex;
        }
        
        this.alive = true;
        this.popping = false;
        this.popProgress = 0;
        
        // Bewegungsvariablen
        this.angle = initialAngle !== null ? initialAngle : Utils.randomFloat(0, Math.PI * 2);
        this.wobbleOffset = Utils.randomFloat(0, Math.PI * 2);
        this.wobbleSpeed = Utils.randomFloat(3, 7); // Noch schnelleres Wobbling
        this.time = 0;
        
        // Häufigere, abruptere Richtungswechsel
        this.dirChangeTimer = Utils.randomFloat(0.2, 0.8);
        this.abruptChangeTimer = Utils.randomFloat(0.5, 2.0);
        
        // Richtungsvektoren
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
        
        this.initMovement();
    }

    /**
     * Initialisiert Bewegungsrichtung basierend auf Pattern
     */
    initMovement() {
        // Basis-Richtung vom initialAngle oder zufällig
        if (this.initialAngle !== null) {
            this.angle = this.initialAngle;
        }
        
        // Geschwindigkeit in Richtung setzen
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
        
        // Pattern-spezifische Initialisierung
        switch (this.pattern) {
            case MOVEMENT_PATTERNS.UPWARD:
                // Leichtes seitliches Driften hinzufügen
                this.driftSpeed = Utils.randomFloat(-0.3, 0.3) * this.speed;
                break;
                
            case MOVEMENT_PATTERNS.DIAGONAL:
            case MOVEMENT_PATTERNS.DIAGONAL_BOUNCE:
                this.bounced = false;
                this.bounceCount = 0;
                break;
                
            case MOVEMENT_PATTERNS.S_CURVE:
                this.curveAmplitude = this.speed * 0.8;
                this.curveFrequency = Utils.randomFloat(2, 4);
                break;
                
            case MOVEMENT_PATTERNS.ZIGZAG:
                this.zigzagDir = Math.random() > 0.5 ? 1 : -1;
                this.zigzagTimer = 0;
                this.zigzagInterval = Utils.randomFloat(0.3, 0.8);
                this.zigzagStrength = Utils.randomFloat(0.5, 1.0);
                break;
                
            case MOVEMENT_PATTERNS.CURVED_ACCEL:
                this.accelPhase = false;
                this.accelTimer = Utils.randomFloat(0.5, 1.5);
                this.baseSpeed = this.speed;
                break;
                
            case MOVEMENT_PATTERNS.COMPLEX_MIX:
                this.rotationSpeed = Utils.randomFloat(-2, 2);
                break;
                
            case MOVEMENT_PATTERNS.FAST_WAVE:
                this.waveAmplitude = this.speed * 0.9;
                this.waveFrequency = Utils.randomFloat(4, 8);
                break;
        }
    }

    /**
     * Aktualisiert Ballon-Position
     */
    update(deltaTime) {
        if (this.popping) {
            this.popProgress += deltaTime * 5;
            if (this.popProgress >= 1) {
                this.alive = false;
            }
            return;
        }

        this.time += deltaTime;
        
        // Häufige kleine Richtungsänderungen (Zick-Zack)
        this.dirChangeTimer -= deltaTime;
        if (this.dirChangeTimer <= 0) {
            this.angle += Utils.randomFloat(-0.8, 0.8);
            this.dirChangeTimer = Utils.randomFloat(0.15, 0.5);
        }
        
        // Gelegentliche abrupte Richtungswechsel (auch Umkehr möglich!)
        this.abruptChangeTimer -= deltaTime;
        if (this.abruptChangeTimer <= 0) {
            // Komplett neue Richtung - kann auch zurückfliegen!
            this.angle = Utils.randomFloat(0, Math.PI * 2);
            // Manchmal auch Geschwindigkeit ändern
            this.speed = this.speed * Utils.randomFloat(0.7, 1.4);
            this.speed = Utils.clamp(this.speed, this.screenHeight * 0.15, this.screenHeight * 0.8);
            this.abruptChangeTimer = Utils.randomFloat(0.8, 2.5);
        }

        // Bewegung basierend auf Pattern
        switch (this.pattern) {
            case MOVEMENT_PATTERNS.UPWARD:
                // Sanftes Driften
                this.vx = Math.cos(this.angle) * this.speed + Math.sin(this.time * 2) * this.speed * 0.3;
                this.vy = Math.sin(this.angle) * this.speed;
                break;
                
            case MOVEMENT_PATTERNS.DIAGONAL:
                // Diagonale Bewegung mit leichtem Wobble
                this.vx = Math.cos(this.angle) * this.speed + Math.sin(this.time * 3) * this.speed * 0.2;
                this.vy = Math.sin(this.angle) * this.speed + Math.cos(this.time * 2) * this.speed * 0.2;
                break;
                
            case MOVEMENT_PATTERNS.S_CURVE:
                // S-Kurven senkrecht zur Hauptrichtung
                const perpAngle = this.angle + Math.PI / 2;
                const sOffset = Math.sin(this.time * this.curveFrequency) * this.curveAmplitude;
                this.vx = Math.cos(this.angle) * this.speed + Math.cos(perpAngle) * sOffset;
                this.vy = Math.sin(this.angle) * this.speed + Math.sin(perpAngle) * sOffset;
                break;
                
            case MOVEMENT_PATTERNS.ZIGZAG:
                this.zigzagTimer += deltaTime;
                if (this.zigzagTimer >= this.zigzagInterval) {
                    this.zigzagDir *= -1;
                    this.zigzagTimer = 0;
                    this.zigzagInterval = Utils.randomFloat(0.2, 0.6);
                }
                const zigPerp = this.angle + Math.PI / 2;
                this.vx = Math.cos(this.angle) * this.speed + Math.cos(zigPerp) * this.zigzagDir * this.speed * this.zigzagStrength;
                this.vy = Math.sin(this.angle) * this.speed + Math.sin(zigPerp) * this.zigzagDir * this.speed * this.zigzagStrength;
                break;
                
            case MOVEMENT_PATTERNS.CURVED_ACCEL:
                this.accelTimer -= deltaTime;
                if (this.accelTimer <= 0) {
                    this.accelPhase = !this.accelPhase;
                    this.accelTimer = Utils.randomFloat(0.3, 1.0);
                }
                const currentSpeed = this.accelPhase ? this.baseSpeed * 1.8 : this.baseSpeed * 0.7;
                this.angle += Math.sin(this.time * 2) * deltaTime * 2;
                this.vx = Math.cos(this.angle) * currentSpeed;
                this.vy = Math.sin(this.angle) * currentSpeed;
                break;
                
            case MOVEMENT_PATTERNS.COMPLEX_MIX:
                // Kontinuierliche Drehung mit Variation
                this.angle += this.rotationSpeed * deltaTime;
                this.vx = Math.cos(this.angle) * this.speed;
                this.vy = Math.sin(this.angle) * this.speed;
                // Gelegentlich Drehrichtung ändern
                if (Math.random() < deltaTime * 0.5) {
                    this.rotationSpeed = Utils.randomFloat(-3, 3);
                }
                break;
                
            case MOVEMENT_PATTERNS.FAST_WAVE:
                const wavePerp = this.angle + Math.PI / 2;
                const waveOffset = Math.sin(this.time * this.waveFrequency) * this.waveAmplitude;
                this.vx = Math.cos(this.angle) * this.speed * 1.2 + Math.cos(wavePerp) * waveOffset;
                this.vy = Math.sin(this.angle) * this.speed * 1.2 + Math.sin(wavePerp) * waveOffset;
                break;
                
            case MOVEMENT_PATTERNS.DIAGONAL_BOUNCE:
                // Bounce an allen Rändern
                if (this.x <= this.radius || this.x >= this.screenWidth - this.radius) {
                    this.vx *= -1;
                    this.angle = Math.atan2(this.vy, this.vx);
                    this.bounceCount++;
                }
                if (this.y <= this.radius || this.y >= this.screenHeight - this.radius) {
                    this.vy *= -1;
                    this.angle = Math.atan2(this.vy, this.vx);
                    this.bounceCount++;
                }
                // Nach mehreren Bounces Richtung leicht ändern
                if (this.bounceCount > 3) {
                    this.angle += Utils.randomFloat(-0.3, 0.3);
                    this.bounceCount = 0;
                }
                this.vx = Math.cos(this.angle) * this.speed;
                this.vy = Math.sin(this.angle) * this.speed;
                break;
                
            default:
                this.vx = Math.cos(this.angle) * this.speed;
                this.vy = Math.sin(this.angle) * this.speed;
        }

        // Position aktualisieren
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;

        // Wrap-Around Logik
        this.handleWrapAround();
    }

    /**
     * Hält Ballons im sichtbaren Bereich - sie prallen am Rand ab
     */
    handleWrapAround() {
        const margin = this.radius;
        const hudHeight = 220; // HUD-Bereich oben freihalten

        // Am Rand abprallen statt verschwinden
        // Oben (unter dem HUD)
        if (this.y < hudHeight + margin) {
            this.y = hudHeight + margin;
            this.vy = Math.abs(this.vy) * Utils.randomFloat(0.8, 1.2);
            this.angle = Math.atan2(this.vy, this.vx);
            this.triggerRandomDirectionChange();
        }
        
        // Unten
        if (this.y > this.screenHeight - margin) {
            this.y = this.screenHeight - margin;
            this.vy = -Math.abs(this.vy) * Utils.randomFloat(0.8, 1.2);
            this.angle = Math.atan2(this.vy, this.vx);
            this.triggerRandomDirectionChange();
        }
        
        // Links
        if (this.x < margin) {
            this.x = margin;
            this.vx = Math.abs(this.vx) * Utils.randomFloat(0.8, 1.2);
            this.angle = Math.atan2(this.vy, this.vx);
            this.triggerRandomDirectionChange();
        }
        
        // Rechts (Zeitbalken freihalten)
        const rightMargin = 60;
        if (this.x > this.screenWidth - rightMargin - margin) {
            this.x = this.screenWidth - rightMargin - margin;
            this.vx = -Math.abs(this.vx) * Utils.randomFloat(0.8, 1.2);
            this.angle = Math.atan2(this.vy, this.vx);
            this.triggerRandomDirectionChange();
        }
    }

    /**
     * Löst eine zufällige Richtungsänderung aus
     */
    triggerRandomDirectionChange() {
        // Zufällige zusätzliche Drehung beim Abprallen
        this.angle += Utils.randomFloat(-1.0, 1.0);
        this.vx = Math.cos(this.angle) * this.speed * Utils.randomFloat(0.8, 1.3);
        this.vy = Math.sin(this.angle) * this.speed * Utils.randomFloat(0.8, 1.3);
    }

    /**
     * Setzt Bewegung nach Wrap-Around zurück
     */
    resetMovement() {
        this.time = 0;
        this.bounced = false;
        this.initMovement();
    }

    /**
     * Prüft ob Punkt (Klick/Touch) den Ballon trifft
     */
    hitTest(px, py) {
        if (this.popping || !this.alive) return false;
        return Utils.pointInCircle(px, py, this.x, this.y, this.radius);
    }

    /**
     * Startet Platzen-Animation
     */
    pop() {
        if (this.popping) return false;
        this.popping = true;
        this.popProgress = 0;
        
        // Partikel erzeugen
        ParticleSystem.createBurstAt(this.x, this.y, this.color, 15);
        
        return true;
    }

    /**
     * Zeichnet den Ballon
     */
    draw(ctx) {
        if (!this.alive) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.popping) {
            // Platzen-Animation
            const scale = 1 + this.popProgress * 0.5;
            const alpha = 1 - this.popProgress;
            ctx.scale(scale, scale);
            ctx.globalAlpha = alpha;
        }

        // Ballon-Körper
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius * 0.85, this.radius, 0, 0, Math.PI * 2);
        
        // Gradient für 3D-Effekt
        const gradient = ctx.createRadialGradient(
            -this.radius * 0.3, -this.radius * 0.3, 0,
            0, 0, this.radius
        );
        gradient.addColorStop(0, this.lightenColor(this.color, 40));
        gradient.addColorStop(0.7, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 20));
        
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Glanzpunkt
        ctx.beginPath();
        ctx.ellipse(-this.radius * 0.25, -this.radius * 0.35, this.radius * 0.15, this.radius * 0.1, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();

        // Knoten unten
        if (!this.popping) {
            ctx.beginPath();
            ctx.moveTo(-this.radius * 0.1, this.radius * 0.95);
            ctx.lineTo(0, this.radius * 1.15);
            ctx.lineTo(this.radius * 0.1, this.radius * 0.95);
            ctx.closePath();
            ctx.fillStyle = this.darkenColor(this.color, 30);
            ctx.fill();
            
            // Faden
            ctx.beginPath();
            ctx.moveTo(0, this.radius * 1.15);
            ctx.quadraticCurveTo(
                Math.sin(this.time * 2) * 5,
                this.radius * 1.4,
                Math.sin(this.time * 3) * 3,
                this.radius * 1.5
            );
            ctx.strokeStyle = '#888';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.restore();
    }

    /**
     * Hellt Farbe auf
     */
    lightenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `rgb(${R}, ${G}, ${B})`;
    }

    /**
     * Dunkelt Farbe ab
     */
    darkenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `rgb(${R}, ${G}, ${B})`;
    }

    /**
     * Aktualisiert Bildschirmgröße
     */
    updateScreenSize(width, height) {
        this.screenWidth = width;
        this.screenHeight = height;
    }
}

/**
 * Partikel-System für Platzen-Effekte
 */
const ParticleSystem = {
    particles: [],

    /**
     * Erstellt Partikel beim Platzen eines Ballons
     */
    createBurstAt(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + Utils.randomFloat(-0.3, 0.3);
            const speed = Utils.randomFloat(100, 250);
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Utils.randomFloat(4, 10),
                color: color,
                alpha: 1,
                life: Utils.randomFloat(0.4, 0.8)
            });
        }
    },

    /**
     * Aktualisiert alle Partikel
     */
    update(deltaTime) {
        this.particles.forEach(p => {
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.vy += 400 * deltaTime; // Schwerkraft
            p.life -= deltaTime;
            p.alpha = Math.max(0, p.life / 0.8);
            p.radius *= 0.98;
        });
        
        this.particles = this.particles.filter(p => p.life > 0);
    },

    /**
     * Zeichnet alle Partikel
     */
    draw(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    },

    /**
     * Leert alle Partikel
     */
    clear() {
        this.particles = [];
    }
};

/**
 * Ballon-Manager für Spawning und Verwaltung
 */
const BalloonManager = {
    balloons: [],
    spawnTimer: 0,
    waveTimer: 0,
    waveCount: 0,
    inWave: false,
    requiredColors: null,  // Farben die benötigt werden (für Farbmodus)

    /**
     * Initialisiert Manager
     */
    init() {
        this.balloons = [];
        this.spawnTimer = 0;
        this.waveTimer = 0;
        this.waveCount = 0;
        this.inWave = false;
        this.requiredColors = null;
    },

    /**
     * Setzt die benötigten Farben (für Farbmodus)
     */
    setRequiredColors(colorTargets) {
        if (colorTargets) {
            this.requiredColors = Object.keys(colorTargets);
        } else {
            this.requiredColors = null;
        }
    },

    /**
     * Wählt eine Farbe zum Spawnen (bevorzugt benötigte Farben)
     */
    pickSpawnColor() {
        if (this.requiredColors && this.requiredColors.length > 0) {
            // 70% Chance für eine benötigte Farbe
            if (Math.random() < 0.7) {
                return this.requiredColors[Utils.randomInt(0, this.requiredColors.length - 1)];
            }
        }
        // Sonst zufällige Farbe
        return null;
    },

    /**
     * Spawnt einen neuen Ballon direkt im sichtbaren Spielbereich
     */
    spawnBalloon(levelConfig, screenWidth, screenHeight, colorName = null) {
        const radius = Levels.getBalloonSize(levelConfig.level, screenHeight);
        const speed = Levels.getBalloonSpeed(levelConfig.level, screenHeight);
        
        const hudHeight = 220;
        const rightMargin = 60;
        
        // Zufällige Position IM sichtbaren Spielbereich
        const x = Utils.randomFloat(radius + 20, screenWidth - rightMargin - radius - 20);
        const y = Utils.randomFloat(hudHeight + radius + 20, screenHeight - radius - 20);
        
        // Komplett zufällige Richtung
        const initialAngle = Utils.randomFloat(0, Math.PI * 2);
        
        const balloon = new Balloon(
            x, y, radius, speed,
            levelConfig.pattern,
            screenWidth, screenHeight,
            initialAngle,
            colorName
        );
        
        this.balloons.push(balloon);
        return balloon;
    },

    /**
     * Aktualisiert alle Ballons und Spawning
     */
    update(deltaTime, levelConfig, screenWidth, screenHeight, gameActive) {
        // Ballons aktualisieren
        this.balloons.forEach(balloon => {
            balloon.updateScreenSize(screenWidth, screenHeight);
            balloon.update(deltaTime);
        });
        
        // Partikel aktualisieren
        ParticleSystem.update(deltaTime);
        
        // Tote Ballons entfernen
        this.balloons = this.balloons.filter(b => b.alive);
        
        // Spawning nur wenn Spiel aktiv
        if (!gameActive) return;
        
        // Kontinuierliches Spawning mit Wellen
        this.spawnTimer += deltaTime;
        
        // Basis-Spawn-Intervall (schneller bei höheren Leveln)
        const spawnInterval = 1.0 / levelConfig.spawnRate;
        
        if (this.inWave) {
            // Während einer Welle: sehr schnelles Spawnen
            if (this.spawnTimer >= 0.08 && this.waveCount > 0) {
                if (this.balloons.length < levelConfig.maxBalloons) {
                    const colorName = this.pickSpawnColor();
                    this.spawnBalloon(levelConfig, screenWidth, screenHeight, colorName);
                    this.waveCount--;
                }
                this.spawnTimer = 0;
            }
            
            if (this.waveCount <= 0) {
                this.inWave = false;
                this.waveTimer = Utils.randomFloat(0.3, 0.8);
            }
        } else {
            // Zwischen Wellen: normales Spawnen
            if (this.spawnTimer >= spawnInterval) {
                if (this.balloons.length < levelConfig.maxBalloons) {
                    const colorName = this.pickSpawnColor();
                    this.spawnBalloon(levelConfig, screenWidth, screenHeight, colorName);
                }
                this.spawnTimer = 0;
            }
            
            this.waveTimer -= deltaTime;
            if (this.waveTimer <= 0) {
                // Neue Welle starten
                this.inWave = true;
                this.waveCount = Utils.randomInt(3, 6);
                this.spawnTimer = 0;
            }
        }
        
        // Sicherstellen, dass immer genug Ballons da sind (Fairness)
        const minBalloons = Math.max(4, Math.floor(levelConfig.maxBalloons * 0.6));
        while (this.balloons.length < minBalloons) {
            const colorName = this.pickSpawnColor();
            this.spawnBalloon(levelConfig, screenWidth, screenHeight, colorName);
        }
        
        // Im Farbmodus: Sicherstellen dass von jeder Farbe genug da sind
        if (this.requiredColors) {
            this.ensureRequiredColors(levelConfig, screenWidth, screenHeight);
        }
    },

    /**
     * Zeichnet alle Ballons und Partikel
     */
    draw(ctx) {
        this.balloons.forEach(balloon => balloon.draw(ctx));
        ParticleSystem.draw(ctx);
    },

    /**
     * Prüft Treffer an Position
     */
    checkHit(x, y) {
        // Von vorne nach hinten prüfen (oberste zuerst)
        for (let i = this.balloons.length - 1; i >= 0; i--) {
            if (this.balloons[i].hitTest(x, y)) {
                return this.balloons[i];
            }
        }
        return null;
    },

    /**
     * Entfernt alle Ballons
     */
    clear() {
        this.balloons = [];
        this.requiredColors = null;
        ParticleSystem.clear();
    },

    /**
     * Stellt sicher, dass von jeder benötigten Farbe genug Ballons da sind
     */
    ensureRequiredColors(levelConfig, screenWidth, screenHeight) {
        if (!this.requiredColors) return;
        
        const minPerColor = 2;
        
        for (const colorName of this.requiredColors) {
            const count = this.balloons.filter(b => b.colorName === colorName && !b.popping).length;
            
            if (count < minPerColor && this.balloons.length < levelConfig.maxBalloons) {
                this.spawnBalloon(levelConfig, screenWidth, screenHeight, colorName);
            }
        }
    }
};
