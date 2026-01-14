# Ballon-Zähl-Spiel - Anleitung zur Weitergabe

## Option 1: GitHub Pages (Empfohlen - Kostenlos!)

### Schritt 1: GitHub Repository erstellen
1. Gehe zu https://github.com und melde dich an (oder erstelle einen Account)
2. Klicke auf "New repository" (grüner Button)
3. Name: `ballon-zaehl-spiel`
4. Wähle "Public"
5. Klicke "Create repository"

### Schritt 2: Dateien hochladen
1. Klicke auf "uploading an existing file"
2. Ziehe ALLE Dateien aus diesem Ordner in das Upload-Feld:
   - `index.html`
   - `manifest.json`
   - `sw.js`
   - `css/` (ganzer Ordner)
   - `js/` (ganzer Ordner)
   - `icons/` (ganzer Ordner)
3. Klicke "Commit changes"

### Schritt 3: GitHub Pages aktivieren
1. Gehe zu "Settings" (Zahnrad-Symbol)
2. Klicke links auf "Pages"
3. Unter "Source" wähle "main" und "/ (root)"
4. Klicke "Save"
5. Warte 1-2 Minuten

### Schritt 4: Link teilen
Dein Spiel ist jetzt unter dieser Adresse verfügbar:
```
https://DEIN-USERNAME.github.io/ballon-zaehl-spiel/
```

Diesen Link kannst du an alle Kollegen schicken!

---

## Auf Android installieren (als App)

Wenn jemand den Link auf einem Android-Gerät öffnet:

1. Öffne den Link in **Chrome**
2. Warte bis die Seite geladen ist
3. Tippe auf die **3 Punkte** (Menü oben rechts)
4. Wähle **"Zum Startbildschirm hinzufügen"** oder **"App installieren"**
5. Bestätige mit "Hinzufügen"

Das Spiel erscheint jetzt als App-Icon auf dem Homescreen!
Es funktioniert auch **offline** (ohne Internet).

---

## Option 2: Als ZIP-Datei teilen

Falls kein GitHub gewünscht:

1. Packe den ganzen Ordner als ZIP-Datei
2. Schicke die ZIP per E-Mail oder Messenger
3. Der Empfänger entpackt die ZIP
4. Doppelklick auf `index.html` öffnet das Spiel im Browser

**Hinweis:** Diese Methode funktioniert am besten auf Desktop.
Auf Android müsste man einen lokalen Server starten.

---

## Option 3: Netlify (Alternative zu GitHub)

1. Gehe zu https://netlify.com
2. Erstelle einen kostenlosen Account
3. Ziehe den gesamten Ordner auf "Drag and drop your site"
4. Fertig! Du bekommst sofort einen Link

---

## Icons erstellen (optional)

Für schöne App-Icons:
1. Gehe zu https://favicon.io/favicon-generator/
2. Erstelle ein Icon mit einem Ballon-Emoji 🎈
3. Lade die PNG-Dateien herunter
4. Benenne sie um in `icon-192.png` und `icon-512.png`
5. Lege sie in den `icons/` Ordner

Oder nutze die mitgelieferte SVG-Datei und konvertiere sie online.

---

## Fehlerbehebung

**Spiel lädt nicht?**
- Stelle sicher, dass alle Dateien hochgeladen wurden
- Prüfe ob die Ordnerstruktur stimmt (css/, js/, icons/)

**Kein Sound auf Mobile?**
- Der erste Klick aktiviert den Sound (Browser-Sicherheit)
- Das ist normal!

**App lässt sich nicht installieren?**
- Nutze Chrome (nicht Firefox oder Samsung Browser)
- Die Seite muss über HTTPS geladen werden (GitHub Pages macht das automatisch)
