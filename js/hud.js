/**
 * HUD-System für das Ballon-Zähl-Spiel
 * Zeigt Zielzahl, Fortschritt, Slots und Zeitbalken
 */

const HUD = {
    // Animationszustände
    targetPulse: 0,
    slotAnimations: [],
    timeBarBlink: 0,
    isBlinking: false,
    
    // Erfolg/Fehler Overlay
    overlayType: null,  // 'success', 'error_overflow', 'error_timeout'
    overlayProgress: 0,
    
    // Konfetti für Erfolg
    confetti: [],

    /**
     * Initialisiert HUD
     */
    init() {
        this.targetPulse = 0;
        this.slotAnimations = [];
        this.timeBarBlink = 0;
        this.isBlinking = false;
        this.overlayType = null;
        this.overlayProgress = 0;
        this.confetti = [];
    },

    /**
     * Aktualisiert HUD-Animationen
     */
    update(deltaTime, gameState) {
        // Target-Puls Animation
        if (this.targetPulse > 0) {
            this.targetPulse -= deltaTime * 2;
        }
        
        // Slot-Animationen
        this.slotAnimations = this.slotAnimations.filter(anim => {
            anim.progress += deltaTime * 4;
            return anim.progress < 1;
        });
        
        // Zeitbalken blinken
        if (this.isBlinking) {
            this.timeBarBlink += deltaTime * 8;
        }
        
        // Overlay-Animation
        if (this.overlayType) {
            this.overlayProgress += deltaTime * 2;
        }
        
        // Konfetti aktualisieren
        this.confetti.forEach(c => {
            c.y += c.vy * deltaTime;
            c.x += c.vx * deltaTime;
            c.vy += 200 * deltaTime; // Schwerkraft
            c.rotation += c.rotationSpeed * deltaTime;
            c.alpha -= deltaTime * 0.5;
        });
        this.confetti = this.confetti.filter(c => c.alpha > 0 && c.y < window.innerHeight + 50);
    },

    /**
     * Zeichnet das komplette HUD
     */
    draw(ctx, screenWidth, screenHeight, gameData) {
        const { targetNumber, currentCount, timeRemaining, totalTime, state, checkPhaseTime, level, score, levelProgress, levelProgressMax } = gameData;
        
        // Responsive Größen
        const scale = Math.min(screenWidth, screenHeight) / 800;
        
        // Hintergrund-Gradient
        this.drawBackground(ctx, screenWidth, screenHeight);
        
        // Level und Score (oben links)
        this.drawLevelAndScore(ctx, level, score, levelProgress, levelProgressMax, scale);
        
        // Zielzahl (oben Mitte) - mit Farbinfos wenn nötig
        this.drawTargetNumber(ctx, targetNumber, screenWidth, scale, gameData);
        
        // Fortschritt (unter Zielzahl) - nur für nicht-Farbmodus
        this.drawProgress(ctx, currentCount, targetNumber, screenWidth, scale, gameData);
        
        // Slot-Anzeige (5er-Gruppen oder farbig)
        this.drawSlots(ctx, currentCount, targetNumber, screenWidth, screenHeight, scale, gameData);
        
        // Zeitbalken (rechts)
        this.drawTimeBar(ctx, timeRemaining, totalTime, screenWidth, screenHeight, state, checkPhaseTime);
        
        // Overlays
        if (this.overlayType) {
            this.drawOverlay(ctx, screenWidth, screenHeight);
        }
        
        // Konfetti
        this.drawConfetti(ctx);
    },

    /**
     * Zeichnet Hintergrund
     */
    drawBackground(ctx, width, height) {
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(0.5, '#16213e');
        gradient.addColorStop(1, '#0f3460');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // Dezente Sterne/Punkte im Hintergrund
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < 50; i++) {
            const x = (i * 137.5) % width;
            const y = (i * 73.7) % height;
            const size = (i % 3) + 1;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    /**
     * Zeichnet Level und Score Anzeige mit Fortschrittsbalken (oben links)
     */
    drawLevelAndScore(ctx, level, score, levelProgress, levelProgressMax, scale) {
        const fontSize = Math.max(14, 18 * scale);
        const x = 15;
        const y = 18;
        
        ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        
        // Level
        ctx.fillStyle = '#4ECDC4';
        ctx.fillText(`Level ${level}`, x, y);
        
        // Level-Fortschrittsbalken (Runden bis zum nächsten Level)
        const barX = x;
        const barY = y + fontSize * 0.8;
        const barWidth = 80;
        const barHeight = 8;
        const progress = levelProgress / levelProgressMax;
        
        // Hintergrund
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barWidth, barHeight, 4);
        ctx.fill();
        
        // Fortschritt
        if (progress > 0) {
            const gradient = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
            gradient.addColorStop(0, '#4ECDC4');
            gradient.addColorStop(1, '#45B7D1');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(barX, barY, barWidth * progress, barHeight, 4);
            ctx.fill();
        }
        
        // Fortschritts-Punkte (zeigen wie viele Runden geschafft)
        const dotSize = 6;
        const dotGap = (barWidth - dotSize * levelProgressMax) / (levelProgressMax + 1);
        for (let i = 0; i < levelProgressMax; i++) {
            const dotX = barX + dotGap * (i + 1) + dotSize * i + dotSize / 2;
            const dotY = barY + barHeight / 2;
            
            ctx.beginPath();
            ctx.arc(dotX, dotY, dotSize / 2, 0, Math.PI * 2);
            ctx.fillStyle = i < levelProgress ? '#FFFFFF' : 'rgba(255, 255, 255, 0.3)';
            ctx.fill();
        }
        
        // "Nächstes Level" Text wenn fast geschafft (bei 2 Runden: wenn 1 geschafft)
        if (levelProgress === levelProgressMax - 1 && level < 8) {
            ctx.font = `bold ${fontSize * 0.8}px 'Segoe UI', Arial, sans-serif`;
            ctx.fillStyle = '#F7DC6F';
            ctx.fillText('→ Lv.' + (level + 1), barX + barWidth + 8, barY + barHeight / 2);
        }
        
        // Score (unter dem Fortschrittsbalken)
        ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
        ctx.fillStyle = '#F7DC6F';
        ctx.fillText(`★ ${score}`, x, barY + barHeight + fontSize);
    },

    /**
     * Zeichnet Zielanzeige - normal oder mit Farben
     */
    drawTargetNumber(ctx, target, screenWidth, scale, gameData) {
        const useColors = gameData && gameData.useColors;
        const colorTargets = gameData && gameData.colorTargets;
        const colorCounts = gameData && gameData.colorCounts;
        
        if (useColors && colorTargets) {
            this.drawColorTargets(ctx, colorTargets, colorCounts, screenWidth, scale);
        } else {
            this.drawSimpleTarget(ctx, target, screenWidth, scale);
        }
    },

    /**
     * Zeichnet einfache Zielzahl (Level 1-2)
     */
    drawSimpleTarget(ctx, target, screenWidth, scale) {
        const fontSize = Math.max(48, 70 * scale);
        const y = 70 + fontSize / 2;
        
        const pulseScale = 1 + this.targetPulse * 0.1;
        
        ctx.save();
        ctx.translate(screenWidth / 2, y);
        ctx.scale(pulseScale, pulseScale);
        
        this.drawStar(ctx, -fontSize * 0.7, 0, fontSize * 0.2, '#FFD700');
        
        ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillText(target, 3, 3);
        
        const gradient = ctx.createLinearGradient(0, -fontSize/2, 0, fontSize/2);
        gradient.addColorStop(0, '#FFFFFF');
        gradient.addColorStop(1, '#E0E0E0');
        ctx.fillStyle = gradient;
        ctx.fillText(target, 0, 0);
        
        this.drawStar(ctx, fontSize * 0.7, 0, fontSize * 0.2, '#FFD700');
        
        ctx.restore();
    },

    /**
     * Zeichnet Farbziele (ab Level 3)
     */
    drawColorTargets(ctx, colorTargets, colorCounts, screenWidth, scale) {
        const colors = Object.keys(colorTargets);
        const balloonSize = Math.max(28, 40 * scale);
        const gap = balloonSize * 0.5;
        const y = 85;
        
        // Gesamtbreite berechnen
        let totalWidth = 0;
        colors.forEach((color, i) => {
            const count = colorTargets[color];
            totalWidth += balloonSize + gap + 30 * scale; // Ballon + Zahl
            if (i < colors.length - 1) totalWidth += gap * 1.5;
        });
        
        let x = (screenWidth - totalWidth) / 2;
        
        const pulseScale = 1 + this.targetPulse * 0.05;
        
        ctx.save();
        
        colors.forEach((colorName, index) => {
            const targetCount = colorTargets[colorName];
            const currentCount = colorCounts ? (colorCounts[colorName] || 0) : 0;
            const isComplete = currentCount >= targetCount;
            const colorHex = Utils.getColorByName(colorName);
            
            // Mini-Ballon zeichnen
            ctx.save();
            ctx.translate(x + balloonSize/2, y);
            if (!isComplete) {
                ctx.scale(pulseScale, pulseScale);
            }
            
            // Ballon-Form
            ctx.beginPath();
            ctx.ellipse(0, 0, balloonSize * 0.4, balloonSize * 0.5, 0, 0, Math.PI * 2);
            
            // Gradient
            const gradient = ctx.createRadialGradient(
                -balloonSize * 0.1, -balloonSize * 0.1, 0,
                0, 0, balloonSize * 0.5
            );
            gradient.addColorStop(0, this.lightenColor(colorHex, 30));
            gradient.addColorStop(0.7, colorHex);
            gradient.addColorStop(1, this.darkenColor(colorHex, 20));
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Glanzpunkt
            ctx.beginPath();
            ctx.ellipse(-balloonSize * 0.1, -balloonSize * 0.15, balloonSize * 0.08, balloonSize * 0.05, -0.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fill();
            
            // Häkchen wenn komplett
            if (isComplete) {
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(-8, 0);
                ctx.lineTo(-2, 6);
                ctx.lineTo(10, -8);
                ctx.stroke();
            }
            
            ctx.restore();
            
            // Zähler neben Ballon
            const fontSize = Math.max(20, 28 * scale);
            ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            
            // Fortschritt: "2/4"
            const text = `${currentCount}/${targetCount}`;
            ctx.fillStyle = isComplete ? '#4ECDC4' : '#FFFFFF';
            ctx.fillText(text, x + balloonSize + 5, y);
            
            x += balloonSize + gap + ctx.measureText(text).width + gap * 1.5;
        });
        
        ctx.restore();
    },

    /**
     * Hilfsfunktion: Farbe aufhellen
     */
    lightenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `rgb(${R}, ${G}, ${B})`;
    },

    /**
     * Hilfsfunktion: Farbe abdunkeln
     */
    darkenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `rgb(${R}, ${G}, ${B})`;
    },

    /**
     * Zeichnet einen Stern
     */
    drawStar(ctx, x, y, size, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const px = Math.cos(angle) * size;
            const py = Math.sin(angle) * size;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
    },

    /**
     * Zeichnet numerischen Fortschritt (nur für nicht-Farbmodus)
     */
    drawProgress(ctx, current, target, screenWidth, scale, gameData) {
        // Im Farbmodus wird der Fortschritt schon oben bei den Farben gezeigt
        if (gameData && gameData.useColors) {
            return;
        }
        
        const fontSize = Math.max(24, 32 * scale);
        const y = 145;
        
        ctx.font = `${fontSize}px 'Segoe UI', Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.fillStyle = current >= target ? '#4ECDC4' : '#FFFFFF';
        if (current > target) ctx.fillStyle = '#FF6B6B';
        
        ctx.fillText(`${current} / ${target}`, screenWidth / 2, y);
    },

    /**
     * Zeichnet Slot-Anzeige in 5er-Gruppen (oder farbig im Farbmodus)
     */
    drawSlots(ctx, current, target, screenWidth, screenHeight, scale, gameData) {
        const useColors = gameData && gameData.useColors;
        const colorTargets = gameData && gameData.colorTargets;
        const colorCounts = gameData && gameData.colorCounts;
        
        if (useColors && colorTargets) {
            this.drawColorSlots(ctx, colorTargets, colorCounts, screenWidth, screenHeight, scale);
            return;
        }
        
        const slotSize = Math.max(18, 24 * scale);
        const gap = slotSize * 0.25;
        const groupGap = slotSize * 0.6;
        
        // Gruppen berechnen
        const groups = [];
        let remaining = target;
        while (remaining > 0) {
            groups.push(Math.min(5, remaining));
            remaining -= 5;
        }
        
        // Gesamtbreite berechnen
        let totalWidth = 0;
        groups.forEach((groupSize, i) => {
            totalWidth += groupSize * (slotSize + gap) - gap;
            if (i < groups.length - 1) totalWidth += groupGap;
        });
        
        // Startposition
        let startX = (screenWidth - totalWidth) / 2;
        const y = 175; // Feste Position
        
        let slotIndex = 0;
        
        groups.forEach((groupSize, groupIndex) => {
            for (let i = 0; i < groupSize; i++) {
                const x = startX + i * (slotSize + gap);
                const isFilled = slotIndex < current;
                const isOverflow = slotIndex >= target;
                
                // Animation für diesen Slot
                let animScale = 1;
                const anim = this.slotAnimations.find(a => a.index === slotIndex);
                if (anim) {
                    animScale = 1 + (1 - anim.progress) * 0.3;
                }
                
                ctx.save();
                ctx.translate(x + slotSize/2, y + slotSize/2);
                ctx.scale(animScale, animScale);
                
                // Slot zeichnen
                ctx.beginPath();
                ctx.roundRect(-slotSize/2, -slotSize/2, slotSize, slotSize, slotSize * 0.2);
                
                if (isOverflow) {
                    ctx.fillStyle = '#FF6B6B';
                } else if (isFilled) {
                    ctx.fillStyle = '#4ECDC4';
                } else {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
                }
                ctx.fill();
                
                // Rand
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.lineWidth = 2;
                ctx.stroke();
                
                ctx.restore();
                
                slotIndex++;
            }
            
            startX += groupSize * (slotSize + gap) - gap + groupGap;
        });
    },

    /**
     * Zeichnet farbige Slots im Farbmodus
     */
    drawColorSlots(ctx, colorTargets, colorCounts, screenWidth, screenHeight, scale) {
        const slotSize = Math.max(16, 22 * scale);
        const gap = slotSize * 0.2;
        const colorGap = slotSize * 0.8;
        const y = 130;
        
        const colors = Object.keys(colorTargets);
        
        // Gesamtbreite berechnen
        let totalWidth = 0;
        colors.forEach((color, i) => {
            const count = colorTargets[color];
            totalWidth += count * (slotSize + gap) - gap;
            if (i < colors.length - 1) totalWidth += colorGap;
        });
        
        let x = (screenWidth - totalWidth) / 2;
        
        colors.forEach((colorName, colorIndex) => {
            const targetCount = colorTargets[colorName];
            const currentCount = colorCounts ? (colorCounts[colorName] || 0) : 0;
            const colorHex = Utils.getColorByName(colorName);
            
            for (let i = 0; i < targetCount; i++) {
                const isFilled = i < currentCount;
                const slotX = x + i * (slotSize + gap);
                
                // Animation
                let animScale = 1;
                const globalIndex = this.getGlobalSlotIndex(colorTargets, colorName, i);
                const anim = this.slotAnimations.find(a => a.index === globalIndex);
                if (anim) {
                    animScale = 1 + (1 - anim.progress) * 0.3;
                }
                
                ctx.save();
                ctx.translate(slotX + slotSize/2, y + slotSize/2);
                ctx.scale(animScale, animScale);
                
                // Slot zeichnen (rund für Farb-Ballons)
                ctx.beginPath();
                ctx.arc(0, 0, slotSize/2, 0, Math.PI * 2);
                
                if (isFilled) {
                    // Gefüllter Slot in Ballonfarbe
                    const gradient = ctx.createRadialGradient(-slotSize*0.1, -slotSize*0.1, 0, 0, 0, slotSize/2);
                    gradient.addColorStop(0, this.lightenColor(colorHex, 20));
                    gradient.addColorStop(1, colorHex);
                    ctx.fillStyle = gradient;
                } else {
                    // Leerer Slot mit Farbandeutung
                    ctx.fillStyle = this.darkenColor(colorHex, 60);
                    ctx.globalAlpha = 0.4;
                }
                ctx.fill();
                ctx.globalAlpha = 1;
                
                // Rand
                ctx.strokeStyle = colorHex;
                ctx.lineWidth = 2;
                ctx.stroke();
                
                ctx.restore();
            }
            
            x += targetCount * (slotSize + gap) - gap + colorGap;
        });
    },

    /**
     * Berechnet globalen Slot-Index für Animationen
     */
    getGlobalSlotIndex(colorTargets, colorName, localIndex) {
        let globalIndex = 0;
        for (const color of Object.keys(colorTargets)) {
            if (color === colorName) {
                return globalIndex + localIndex;
            }
            globalIndex += colorTargets[color];
        }
        return globalIndex;
    },

    /**
     * Zeichnet Zeitbalken
     */
    drawTimeBar(ctx, timeRemaining, totalTime, screenWidth, screenHeight, state, checkPhaseTime) {
        const barWidth = Math.max(20, screenWidth * 0.03);
        const barHeight = screenHeight * 0.33;
        const x = screenWidth - barWidth - 20;
        const y = (screenHeight - barHeight) / 2;
        
        // Hintergrund
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2);
        ctx.fill();
        
        // Fortschritt berechnen
        let progress = timeRemaining / totalTime;
        if (state === 'CHECK_PHASE') {
            progress = 1; // Voll während Prüfphase
        }
        progress = Utils.clamp(progress, 0, 1);
        
        const fillHeight = barHeight * progress;
        const fillY = y + barHeight - fillHeight;
        
        // Farbe basierend auf Zeit
        let barColor;
        if (state === 'CHECK_PHASE') {
            // Prüfphase: Pulsierendes Blau
            const pulse = Math.sin(checkPhaseTime * 4) * 0.2 + 0.8;
            barColor = `rgba(78, 205, 196, ${pulse})`;
        } else if (this.isBlinking) {
            // Blinken bei Timeout
            barColor = Math.sin(this.timeBarBlink) > 0 ? '#FF6B6B' : '#FFFFFF';
        } else if (progress > 0.5) {
            barColor = '#4ECDC4'; // Grün
        } else if (progress > 0.25) {
            barColor = '#F7DC6F'; // Gelb
        } else {
            barColor = '#FF6B6B'; // Rot
        }
        
        // Gefüllter Teil
        ctx.fillStyle = barColor;
        ctx.beginPath();
        ctx.roundRect(x, fillY, barWidth, fillHeight, barWidth / 2);
        ctx.fill();
        
        // Rand
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2);
        ctx.stroke();
        
        // Prüfphase-Indikator
        if (state === 'CHECK_PHASE') {
            const indicatorSize = barWidth * 1.5;
            ctx.fillStyle = '#4ECDC4';
            ctx.beginPath();
            ctx.arc(x + barWidth/2, y - indicatorSize, indicatorSize/2, 0, Math.PI * 2);
            ctx.fill();
            
            // Countdown in Prüfphase
            ctx.font = `bold ${indicatorSize * 0.8}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#1a1a2e';
            ctx.fillText(Math.ceil(3 - checkPhaseTime), x + barWidth/2, y - indicatorSize);
        }
    },

    /**
     * Zeichnet Erfolg/Fehler Overlay
     */
    drawOverlay(ctx, width, height) {
        const progress = Utils.easeOutCubic(Math.min(1, this.overlayProgress));
        
        ctx.save();
        
        if (this.overlayType === 'success') {
            // Erfolg: Grüner Schimmer
            ctx.fillStyle = `rgba(78, 205, 196, ${0.3 * progress})`;
            ctx.fillRect(0, 0, width, height);
            
            // Großes Häkchen
            const size = Math.min(width, height) * 0.3 * progress;
            ctx.translate(width/2, height/2);
            ctx.strokeStyle = '#4ECDC4';
            ctx.lineWidth = size * 0.15;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-size * 0.3, 0);
            ctx.lineTo(-size * 0.05, size * 0.25);
            ctx.lineTo(size * 0.35, -size * 0.25);
            ctx.stroke();
            
        } else if (this.overlayType === 'error_overflow') {
            // Fehler "zu viel": Roter Schimmer
            ctx.fillStyle = `rgba(255, 107, 107, ${0.25 * progress})`;
            ctx.fillRect(0, 0, width, height);
            
        } else if (this.overlayType === 'error_timeout') {
            // Fehler "Zeit": Blauer Schimmer
            ctx.fillStyle = `rgba(69, 183, 209, ${0.25 * progress})`;
            ctx.fillRect(0, 0, width, height);
        }
        
        ctx.restore();
    },

    /**
     * Zeichnet Konfetti
     */
    drawConfetti(ctx) {
        this.confetti.forEach(c => {
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rotation);
            ctx.globalAlpha = c.alpha;
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.width/2, -c.height/2, c.width, c.height);
            ctx.restore();
        });
    },

    /**
     * Triggert Slot-Animation
     */
    animateSlot(index) {
        this.slotAnimations.push({
            index: index,
            progress: 0
        });
    },

    /**
     * Triggert Ziel-Puls
     */
    pulseTarget() {
        this.targetPulse = 1;
    },

    /**
     * Startet Zeitbalken-Blinken
     */
    startBlinking() {
        this.isBlinking = true;
        this.timeBarBlink = 0;
    },

    /**
     * Stoppt Zeitbalken-Blinken
     */
    stopBlinking() {
        this.isBlinking = false;
    },

    /**
     * Zeigt Erfolgs-Overlay
     */
    showSuccess() {
        this.overlayType = 'success';
        this.overlayProgress = 0;
        this.spawnConfetti();
    },

    /**
     * Zeigt Fehler-Overlay (zu viel)
     */
    showErrorOverflow() {
        this.overlayType = 'error_overflow';
        this.overlayProgress = 0;
    },

    /**
     * Zeigt Fehler-Overlay (Zeit)
     */
    showErrorTimeout() {
        this.overlayType = 'error_timeout';
        this.overlayProgress = 0;
    },

    /**
     * Versteckt Overlay
     */
    hideOverlay() {
        this.overlayType = null;
        this.overlayProgress = 0;
    },

    /**
     * Spawnt Konfetti
     */
    spawnConfetti() {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFEAA7', '#DDA0DD', '#F7DC6F'];
        
        for (let i = 0; i < 100; i++) {
            this.confetti.push({
                x: window.innerWidth / 2 + Utils.randomFloat(-100, 100),
                y: window.innerHeight / 2,
                vx: Utils.randomFloat(-300, 300),
                vy: Utils.randomFloat(-500, -200),
                width: Utils.randomFloat(8, 15),
                height: Utils.randomFloat(8, 15),
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Utils.randomFloat(0, Math.PI * 2),
                rotationSpeed: Utils.randomFloat(-10, 10),
                alpha: 1
            });
        }
    }
};
