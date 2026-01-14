# Ballon-Zähl-Spiel 🎈

Ein Lernspiel für Kinder (4-7 Jahre) zum Üben von Zahlen und Mengen. Das Kind muss genau die angezeigte Anzahl an Ballons platzen lassen - nicht mehr und nicht weniger!

## Spielprinzip

1. **Zielzahl** wird angezeigt (z.B. "7")
2. **Ballons platzen** durch Tippen/Klicken
3. **Bei genau N Treffern**: 3-Sekunden-Prüfphase - nicht mehr klicken!
4. **Bei N+1**: Sofort verloren (freundliches Feedback)
5. **Zeit abgelaufen**: Runde vorbei

### Der Lernkern
> "Ich muss zählen und vor allem rechtzeitig aufhören."

## Features

- **8 Level** mit steigender Schwierigkeit
- **Responsive Design** - funktioniert auf Tablet, Handy und Desktop
- **Touch & Maus** Unterstützung
- **Keine Textabhängigkeit** - rein visuelles Feedback
- **Generierte Sounds** - keine externen Assets nötig
- **5er-Gruppen Slots** - Mengenerfassung wie im Matheunterricht

## Starten

Einfach `index.html` im Browser öffnen. Es werden keine Server oder Abhängigkeiten benötigt.

Für lokale Entwicklung mit Live-Reload:
```bash
# Mit Python
python -m http.server 8000

# Oder mit Node.js (npx)
npx serve .
```

## Level-Übersicht

| Level | Zahlenraum | Ballongröße | Geschwindigkeit |
|-------|------------|-------------|-----------------|
| 1 | 1-5 | Sehr groß | Langsam |
| 2 | 1-8 | Groß | Langsam |
| 3 | 1-10 | Mittel-groß | Mittel |
| 4 | 1-12 | Mittel | Mittel |
| 5 | 1-15 | Mittel-klein | Schneller |
| 6 | 1-18 | Klein | Schnell |
| 7 | 1-20 | Klein | Schnell |
| 8 | 1-25 | Sehr klein | Sehr schnell |

## Steuerung

- **Touch/Klick**: Ballon platzen
- **R-Taste**: Spiel neu starten (nur Desktop)

## Technologie

- Vanilla HTML5 Canvas
- JavaScript (ES6+)
- Web Audio API für Sounds
- Keine externen Abhängigkeiten

## Projektstruktur

```
├── index.html          # Hauptseite
├── css/
│   └── style.css       # Responsive Styles
├── js/
│   ├── main.js         # Game-Loop & Events
│   ├── game.js         # Spiellogik & State Machine
│   ├── balloon.js      # Ballon-Klasse & Partikel
│   ├── hud.js          # UI-Rendering
│   ├── levels.js       # Level-Konfiguration
│   ├── audio.js        # Sound-Generator
│   └── utils.js        # Hilfsfunktionen
└── README.md
```

## Fairness-Garantien

- Zeitlimit passt sich an Zielzahl und Level an
- Immer genug Ballons verfügbar (1.8x mehr als nötig)
- Keine direkte Zahlen-Wiederholung
- Spawn in Wellen für dynamisches Gameplay
