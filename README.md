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
   Kies boven de spelers op de TV wie er meedoen: **Onze familie** (7), **Gezin Dennis & Sanne** (4) of **Allemaal samen** (11).
3. Klik op de TV op **Maak de teams** → controleer de teams (klik op een speler om te wisselen) → **Start het spel!**
4. Wie aan de beurt is, ziet de begrippen op de eigen telefoon en drukt op **START**.
   Tik aan wat geraden is. Na de tijd: controleren → **Punten tellen**.

Heeft iemand die aan de beurt is geen telefoon (bijv. opa)? Dan verschijnt op alle telefoons
**“Neem de beurt over”**.

## Spelregels (samengevat)

- Teams om de beurt; één speler legt uit, de teamgenoten raden. Zeg het woord (of een deel) niet, niet spellen, niet vertalen.
- Volwassenen: 30 seconden en 5 begrippen. Kinderen krijgen meer tijd: Nolan 90 s, Lune 60 s, Max (8) 45 s, Noa (11) 40 s.
- Kinderen die nog niet lezen (jonger dan 8) zien **steeds één groot plaatje**. Geraden? Tik op het plaatje en het volgende verschijnt.
  Het zijn **echte foto's** (355 stuks) die precies laten zien wat het woord is: dieren, eten, voertuigen, familie, spullen in huis en meer.
  Kleuren, vormen en getallen (Nolan 1–5, Lune 1–10) worden groot getekend. Ook de telbonus gebruikt foto's.
- **Alleen meespelen** kan op twee manieren: kies op de TV **Ieder voor zich** (vanaf 2 spelers, standaard tot 15 punten), of klik in
  het teamscherm bij één speler op **🙋 alleen** zodat die het tegen de teams opneemt. Wie alleen speelt raadt zelf: om de beurt
  legt iemand van een ander team uit en de punten zijn voor de rader. Is minstens de helft geraden, dan krijgt de uitlegger ook
  1 punt. Een kind dat nog niet leest vertelt zelf over de plaatjes, en dan mag iedereen raden.
- **Jouw thema's worden áán jou gevraagd** (🎯): een teamgenoot legt uit, jij raadt. Bij bijna 1200 kennersbegrippen staat een
  hulpje 💡 voor de uitlegger (`src/data/hints.js`), zodat ook een leek een "undercut" kan uitleggen.
- Nieuwe thema's voor volwassenen: **Dierenwereld**, **Geschiedenis**, **Sprookjes & legendes**, **Eten & drinken**, **Unesco-werelderfgoed**,
  spreekwoorden, lichaam & gezondheid, beroepen, jeugdsentiment, wetenschap & heelal, feesten & tradities en merken & winkels (`src/data/terms_extra.js`).
- Algemene thema's, ook regionaal: **Eindhoven & Brabant** en **Typisch Nederland**. Aan of uit te zetten bij Instellingen → Thema's.
- **Zuinig met de accu**: het scherm van een telefoon mag uit tot die speler aan de beurt is. Na ontgrendelen is de telefoon
  meteen weer verbonden. Wie dat niet wil, tikt onderaan het scherm op "wijzig".
- De dobbelsteen haalt er 0, 0, 1, 1, 2 of 2 punten af. Voor kinderen telt hij niet.
- Na een kinderbeurt volgt een tel- of rekenbonus (+1 punt).
- Wie het eerst 30 punten heeft, wint (instelbaar).
- Om **23:59:50** pauzeert het spel vanzelf en telt de presentator samen met iedereen af naar het nieuwe jaar 🎆
  (test dit vooraf via ⚙️ Instellingen → Spelregels → *Test de aftelling*).

## Kaarten op maat

Elke kaart is samengesteld voor de uitlegger **en** de raders: één begrip uit de eigen interesses,
begrippen die de teamgenoten kennen (voor de kleintjes met plaatje) en minstens twee algemene thema's
(van hoofdsteden, muziek en sport tot geschiedenis, Unesco en sprookjes).
Ruim 6200 begrippen in 57 thema's. Spelers, leeftijden, tijden, interesses en thema's zijn aan te passen
via ⚙️ op de TV; spelers kunnen zichzelf ook via hun telefoon toevoegen.

## Techniek

- Statische site (GitHub Pages), geen eigen server nodig.
- Realtime via publieke MQTT-brokers (EMQX, HiveMQ, Mosquitto als reserve). Alles wat over de lijn gaat is
  end-to-end versleuteld (AES-GCM, sleutel afgeleid van de spelcode). De TV is de enige bron van waarheid.
- Stem: ElevenLabs (stem “Hugo”), 98 vooraf opgenomen zinnen + 5 geluidseffecten in `public/audio/`.
  Voor nieuwe namen valt het spel terug op de spraak van de browser.

- Foto's: `public/fotos/`, uit de verzameling Open Images, licentie CC BY 2.0, bijgesneden en verkleind. Makers en bronnen staan in
  `public/fotos.html` (in het spel: "Makers van de foto's"). Nieuw plaatje? Zet het woord in `src/data/pictures.js`, de foto als
  `public/fotos/<woord>.webp` en de maker in `fotos.html`; `npm test` controleert of alles compleet is.

```bash
npm install
npm test            # unit-tests van kaarten en spelmotor
npm run build       # bouwt dist/
node test/e2e.mjs   # volledige test met 7 spelers in de browser (lokale broker)
node test/solo-e2e.mjs   # alleen meespelen: ieder voor zich, en één speler tegen de teams
node test/family-e2e.mjs # heel potje met Dennis, Sanne, Noa en Max
npm run e2e:snel    # drie testpotjes tegelijk
node test/slaap.mjs     # telefoon valt in slaap en komt terug
node test/battery.mjs   # hoeveel werk doet een telefoon (accu)
node test/serve.mjs # lokaal spelen: http://localhost:8080/?tv&broker=ws://localhost:8080/mqtt
```

Publiceren: `npm run deploy` bouwt de site en zet `dist/` op de branch `gh-pages`.
