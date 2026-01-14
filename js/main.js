/**
 * Haupteinstiegspunkt für das Ballon-Zähl-Spiel
 * Initialisiert Canvas, Event-Handler und Game-Loop
 */

const Main = {
    canvas: null,
    ctx: null,
    lastTime: 0,
    running: false,

    /**
     * Initialisiert das Spiel
     */
    init() {
        // Canvas Setup
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Größe anpassen
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Event-Handler
        this.setupEventHandlers();
        
        // Spiel initialisieren
        Game.init();
        
        // Game Loop starten
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.gameLoop(time));
    },

    /**
     * Passt Canvas-Größe an
     */
    resize() {
        // Pixel-Ratio für scharfe Darstellung auf Retina-Displays
        const dpr = window.devicePixelRatio || 1;
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        this.canvas.width = width * dpr;
        this.canvas.height = height * dpr;
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';
        
        this.ctx.scale(dpr, dpr);
    },

    /**
     * Richtet Event-Handler ein
     */
    setupEventHandlers() {
        // Touch-Events
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            Game.handleClick(x, y);
        }, { passive: false });

        // Verhindert Zoom/Scroll auf Touch
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });

        // Maus-Events
        this.canvas.addEventListener('mousedown', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            Game.handleClick(x, y);
        });

        // Verhindert Kontextmenü
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

        // Keyboard für Debugging
        document.addEventListener('keydown', (e) => {
            if (e.key === 'r' || e.key === 'R') {
                Game.init();
            }
        });

        // Visibility Change (Pause wenn Tab nicht sichtbar)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.running = false;
            } else {
                this.running = true;
                this.lastTime = performance.now();
                requestAnimationFrame((time) => this.gameLoop(time));
            }
        });
    },

    /**
     * Haupt-Game-Loop
     */
    gameLoop(currentTime) {
        if (!this.running) return;

        // Delta Time berechnen (in Sekunden)
        const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
        this.lastTime = currentTime;

        // Update
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        Game.update(deltaTime, screenWidth, screenHeight);

        // Render
        this.ctx.clearRect(0, 0, screenWidth, screenHeight);
        Game.draw(this.ctx, screenWidth, screenHeight);

        // Nächster Frame
        requestAnimationFrame((time) => this.gameLoop(time));
    }
};

// Spiel starten wenn DOM geladen
document.addEventListener('DOMContentLoaded', () => {
    Main.init();
});
