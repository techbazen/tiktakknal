# 🎆 Tik Tak Knal – het oudejaars-raadspel

Een uitleg-en-raadspel voor oudejaarsavond met de hele familie (3 tot 99 jaar).
De **TV is het hoofdscherm**, iedereen speelt met de **eigen telefoon** als speelkaart.

▶ **Spelen:** https://techbazen.github.io/tiktakknal/ · **Hoofdscherm (TV):** https://techbazen.github.io/tiktakknal/?tv

## Zo speel je vanavond

1. **Hoofdscherm**: open https://techbazen.github.io/tiktakknal/?tv in **Chrome op een laptop**.
   Klik op het scherm (zodat het geluid aan mag) en cast het tabblad naar de Chromecast:
   Chrome-menu ⋮ → **Casten…** → kies de TV → bron **Tabblad casten**. Het geluid gaat mee.
   Tip: zet de laptop aan de lader en druk op ⛶ voor volledig scherm.
2. **Telefoons**: scan de QR-code op de TV (of open de site en vul de code van 5 tekens in).
   Tik op je naam. Speel je ook voor een kind zonder telefoon, tik dat kind er dan ook bij.
3. Klik op de TV op **Maak de teams** → controleer de teams (klik op een speler om te wisselen) → **Start het spel!**
4. Wie aan de beurt is, ziet de begrippen op de eigen telefoon en drukt op **START**.
   Tik aan wat geraden is. Na de tijd: controleren → **Punten tellen**.

Heeft iemand die aan de beurt is geen telefoon (bijv. opa)? Dan verschijnt op alle telefoons
**“Neem de beurt over”**.

## Spelregels (samengevat)

- Teams om de beurt; één speler legt uit, de teamgenoten raden. Zeg het woord (of een deel) niet, niet spellen, niet vertalen.
- Volwassenen: 30 seconden en 5 begrippen. Kinderen krijgen meer tijd en plaatjes (Nolan 90 s / 3 plaatjes, Lune 60 s / 4 plaatjes).
- De dobbelsteen haalt er 0, 0, 1, 1, 2 of 2 punten af. Voor kinderen telt hij niet.
- Na een kinderbeurt volgt een tel- of rekenbonus (+1 punt).
- Wie het eerst 30 punten heeft, wint (instelbaar).
- Om **23:59:50** pauzeert het spel vanzelf en telt de presentator samen met iedereen af naar het nieuwe jaar 🎆
  (test dit vooraf via ⚙️ Instellingen → Spelregels → *Test de aftelling*).

## Kaarten op maat

Elke kaart is samengesteld voor de uitlegger **en** de raders: één begrip uit de eigen interesses,
begrippen die de teamgenoten kennen (voor de kleintjes met plaatje) en minstens twee algemene thema's
(hoofdsteden, landen, reizen, muziek, sport, beroemdheden, huishouden, films & series, oud & nieuw).
Ruim 4000 begrippen in 43 thema's. Spelers, leeftijden, tijden, interesses en thema's zijn aan te passen
via ⚙️ op de TV; spelers kunnen zichzelf ook via hun telefoon toevoegen.

## Techniek

- Statische site (GitHub Pages), geen eigen server nodig.
- Realtime via publieke MQTT-brokers (EMQX, HiveMQ, Mosquitto als reserve). Alles wat over de lijn gaat is
  end-to-end versleuteld (AES-GCM, sleutel afgeleid van de spelcode). De TV is de enige bron van waarheid.
- Stem: ElevenLabs (stem “Hugo”), 62 vooraf opgenomen zinnen + 5 geluidseffecten in `public/audio/`.
  Voor nieuwe namen valt het spel terug op de spraak van de browser.

```bash
npm install
npm test            # unit-tests van kaarten en spelmotor
npm run build       # bouwt dist/
node test/e2e.mjs   # volledige test met 7 spelers in de browser (lokale broker)
node test/serve.mjs # lokaal spelen: http://localhost:8080/?tv&broker=ws://localhost:8080/mqtt
```

Publiceren: `npm run deploy` bouwt de site en zet `dist/` op de branch `gh-pages`.
