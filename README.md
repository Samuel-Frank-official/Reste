# Reste

Ein deutschsprachiges 3D-Horrorspiel für eine Person im Browser. Du hast Nachtschicht in der IT. Dein PC startet nicht, der Chef ist weg und du willst eigentlich nur noch ausstempeln.

## Spiel starten

1. Auf GitHub **Code → Download ZIP** wählen und den ganzen Ordner entpacken. Alternativ das Repository klonen.
2. `index.html` in Chrome oder Edge öffnen.
3. Figur auswählen und mit **Enter** die Schicht beginnen.

Das Spiel läuft lokal und offline. Ein Webserver und eine Installation sind nicht erforderlich. Kopfhörer helfen beim Orten der Geräusche. Das Spiel enthält flackerndes Licht und plötzliche Schreckmomente.

## Steuerung

| Taste | Funktion |
| --- | --- |
| WASD | Gehen |
| Maus oder Pfeiltasten | Umsehen |
| E | Benutzen, verstecken oder Versteck verlassen |
| Umschalt | Rennen |
| C oder Strg | Ducken und schleichen |
| F | Taschenlampe nach dem Stromausfall |
| Q | Richtung zum nächsten Ziel |
| M | Ton umschalten |
| Esc | Pause |

Der Browser speichert beim Blackout und nach jeder gefundenen Festplatte. Zum Fortsetzen das Spiel im selben Browser aus demselben Ordner öffnen. Eine neue Schicht ersetzt den bisherigen Spielstand.

## Dateien und Bearbeitung

| Datei | Inhalt |
| --- | --- |
| `grundriss.js` | Wände und Türen in Metern, Lüftung und Verstecke |
| `welt.js`, `ausstattung.js` | 3D-Szene, Beleuchtung und Einrichtung |
| `spiel.js`, `nacht.js` | Steuerung, Aufgaben und Spielstände |
| `monster.js`, `spannung.js` | Verfolgung, Schreckmomente und Dialoge |
| `ton.js` | Klangerzeugung und Wiedergabe |
| `figuren.js`, `stimmen.js`, `sprueche.js` | Eingebettete Figuren und Sprachaufnahmen |
| `index.html`, `stil.css` | Benutzeroberfläche |

Three.js und der GLTFLoader sind lokal in `three.js` enthalten. Die zugehörige Lizenz steht in [Three-Lizenz.txt](Three-Lizenz.txt). Die deutschen Stimmen wurden mit Piper und dem Sprachmodell `de_DE-thorsten-medium` erzeugt.

## Vertraulichkeit

Der Ordner [Originale](Originale/) enthält das Design-Dokument, die Stationskarte, beide Gebäudepläne und die sechs Originalfotos. Zum Spielen wird dieser Ordner nicht benötigt.

Das Spiel selbst enthält einen vereinfachten realen Gebäudegrundriss und Figuren mit Fototexturen. Bitte das Repository privat halten und keine öffentliche Spielseite aktivieren.
