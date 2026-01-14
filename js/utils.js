/**
 * Hilfsfunktionen für das Ballon-Zähl-Spiel
 */

const Utils = {
    /**
     * Zufallszahl zwischen min und max (inklusive)
     */
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * Zufallszahl zwischen min und max (float)
     */
    randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    },

    /**
     * Distanz zwischen zwei Punkten
     */
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    /**
     * Prüft ob Punkt in Kreis liegt
     */
    pointInCircle(px, py, cx, cy, radius) {
        return this.distance(px, py, cx, cy) <= radius;
    },

    /**
     * Lineares Interpolieren
     */
    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    /**
     * Wert auf Bereich begrenzen
     */
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    /**
     * Easing-Funktion für Animationen (ease-out)
     */
    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    },

    /**
     * Easing-Funktion (ease-in-out)
     */
    easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    },

    /**
     * Definierte Ballonfarben mit Namen (für Farbmodus)
     */
    BALLOON_COLORS: {
        rot: '#FF6B6B',
        gelb: '#F7DC6F',
        blau: '#45B7D1',
        gruen: '#4ECDC4',
        lila: '#BB8FCE',
        orange: '#F39C12'
    },

    /**
     * Zufällige Farbe aus Palette (für Level ohne Farbmodus)
     */
    randomColor() {
        const colors = Object.values(this.BALLOON_COLORS);
        return colors[Math.floor(Math.random() * colors.length)];
    },

    /**
     * Zufällige benannte Farbe (für Farbmodus)
     */
    randomNamedColor() {
        const colorNames = Object.keys(this.BALLOON_COLORS);
        const name = colorNames[Math.floor(Math.random() * colorNames.length)];
        return { name, hex: this.BALLOON_COLORS[name] };
    },

    /**
     * Farbe nach Name holen
     */
    getColorByName(name) {
        return this.BALLOON_COLORS[name] || '#FFFFFF';
    },

    /**
     * Farbname aus Hex ermitteln
     */
    getColorName(hex) {
        for (const [name, value] of Object.entries(this.BALLOON_COLORS)) {
            if (value === hex) return name;
        }
        return null;
    },

    /**
     * Shuffle Array (Fisher-Yates)
     */
    shuffleArray(array) {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
};
