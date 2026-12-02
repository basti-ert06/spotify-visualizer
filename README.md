# Spotify Visualizer – PWA für iPhone und Windows

Eine installierbare Web-App im dunklen Visualizer-Look. Sie liest den aktuell laufenden Titel über die offizielle Spotify Web API und zeigt Cover, Titel, Interpret und Album an.

## Wichtige Hinweise

- Kein Mac und kein Xcode erforderlich.
- Für Spotify Web API ist laut Spotify ein Premium-Konto erforderlich.
- Die Visualizer-Balken sind dekorative Animationen und **nicht** mit dem Audiosignal synchronisiert. Spotify untersagt das Synchronisieren von Spotify-Aufnahmen mit visuellen Medien.
- Die App streamt keine Musik. Die Wiedergabe läuft in Spotify.
- Die App muss über HTTPS veröffentlicht werden, damit OAuth-Redirect und PWA-Installation auf iPhone funktionieren.
- Dieses Projekt ist ein privater Prototyp. Spotify kann App-Zugriff und Development-Mode-Bedingungen ändern.

## 1. Spotify Client ID anlegen

1. Öffne https://developer.spotify.com/dashboard
2. Melde dich mit deinem Spotify-Konto an und erstelle eine App.
3. Wähle Web API.
4. Kopiere die Client ID.
5. Trage später die genaue HTTPS-Adresse deiner veröffentlichten App unter Redirect URIs ein.

Spotify verlangt bei neuen Apps im Development Mode möglicherweise zusätzliche Kontobedingungen und begrenzt die Zahl der Nutzer. Prüfe die aktuellen Vorgaben im Dashboard.

## 2. Auf GitHub Pages veröffentlichen (Windows 11)

1. Erstelle ein kostenloses Konto auf https://github.com
2. Erstelle ein neues Repository, z. B. `spotify-visualizer`.
3. Entpacke diese ZIP-Datei.
4. Lade alle Dateien und Ordner aus dem entpackten Projekt in das Repository hoch (nicht den übergeordneten Projektordner als Unterordner).
5. In GitHub: Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
6. Warte, bis GitHub Pages eine HTTPS-Adresse anzeigt, z. B. `https://DEINNAME.github.io/spotify-visualizer/`.

## 3. Redirect-URL konfigurieren

Die Callback-Adresse ist die vollständige App-Adresse ohne Query-Parameter, z. B.:

`https://DEINNAME.github.io/spotify-visualizer/`

Trage sie im Spotify Developer Dashboard exakt unter Redirect URIs ein. Öffne anschließend die veröffentlichte App, tippe auf das Zahnrad und trage Client ID sowie dieselbe Redirect-URL ein.

## 4. Auf dem iPhone installieren

1. Öffne die veröffentlichte HTTPS-Adresse in Safari.
2. Tippe auf Teilen.
3. Wähle „Zum Home-Bildschirm“.
4. Aktiviere „Als Web-App öffnen“, falls angezeigt.
5. Tippe auf Hinzufügen.

## 5. Verwenden

1. Öffne die Visualizer-App vom Home-Bildschirm.
2. Tippe „Mit Spotify verbinden“.
3. Melde dich bei Spotify an und erlaube den Zugriff.
4. Starte die Musikwiedergabe in Spotify.
5. Kehre zur Visualizer-App zurück.

Die App fragt den aktuellen Titel alle 15 Sekunden ab, solange sie geöffnet und im Vordergrund ist. iOS kann Hintergrundaktivität von Web-Apps pausieren.

## Fehlerbehebung

- `INVALID_CLIENT`: Client ID prüfen.
- `INVALID_REDIRECT_URI`: Redirect-URL stimmt nicht exakt überein oder ist nicht im Dashboard eingetragen.
- `403`: Spotify-Berechtigung, Kontostatus oder Development-Mode-Zugang prüfen.
- Kein Titel: Spotify-Wiedergabe starten und App erneut öffnen.
- Änderungen werden nicht angezeigt: App in Safari neu laden; ggf. Home-Screen-App schließen und erneut öffnen.

## Datenschutz

Die App speichert Client ID lokal im Browser. Der Spotify-Zugriffstoken wird nur in der Sitzung gespeichert. Es gibt keinen eigenen Server und keine Weitergabe an Dritte. Verwende die App nur auf einem privaten Gerät.
