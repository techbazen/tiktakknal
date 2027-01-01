// Begrippendatabase voor Tik Tak Knal.
//
// Niveaus:
//   1 = peuter (±3 jaar): heel concreet, met plaatje
//   2 = kleuter (±5 jaar): kent een kleuter, met plaatje
//   3 = algemeen: kent bijna elke volwassene
//   4 = kenner: alleen voor wie het onderwerp als interesse heeft
//       (bij algemene thema's: "pittig", voor alle volwassenen)
//
// Notatie per niveau: termen gescheiden door '|'. Een emoji aan het eind wordt
// als plaatje getoond. Achtervoegsel '*' = modern (minder bekend bij 60+),
// '^' = vintage (minder bekend bij mensen onder de 45).
//
// group: 'algemeen' = algemene thema's (iedereen raadt mee)
//        'interesse' = interessegebieden van volwassenen
//        'kids' = interessegebieden van kinderen

import { EXTRA_THEMES, EXTRA_TERMS } from './terms_extra.js';

const BASE = [
  // ───────────────────────── ALGEMENE THEMA'S ─────────────────────────
  {
    key: 'hoofdsteden', label: 'Hoofdsteden', icon: '🏛️', group: 'algemeen',
    terms: {
      2: 'Amsterdam 🚲|Parijs 🗼',
      3: 'Berlijn|Londen|Rome|Madrid|Brussel|Lissabon|Wenen|Praag|Kopenhagen|Oslo|Stockholm|Athene|Dublin|Tokio|Washington|Moskou|Peking|Bern|Warschau|Boedapest|Helsinki|Ankara|Caïro|Bangkok|Luxemburg|Kyiv|Seoul|New Delhi|Jakarta|Mexico-Stad|Havana|Paramaribo|Buenos Aires|Edinburgh|Reykjavik',
      4: 'Canberra|Ottawa|Ljubljana|Bratislava|Hanoi|Nairobi|Brasília|Lima|Bogotá|Santiago|Wellington|Riga|Tallinn|Vilnius|Zagreb|Sofia|Boekarest|Belgrado|Tirana|Valletta|Nicosia|Manilla|Teheran|Rabat|Pretoria|Abu Dhabi|Doha|Islamabad|Willemstad|Montevideo|Kathmandu|Ulaanbaatar|Addis Abeba|Dakar|Tbilisi|Jerevan|Sarajevo|Podgorica|Skopje|Vaduz|Monaco|Andorra la Vella|Kuala Lumpur|Singapore|Oranjestad|Kingston|Quito|La Paz|Dhaka|Colombo|Muscat|Amman|Beiroet|Tunis|Algiers|Accra|Kampala|Harare|Lusaka|Antananarivo'
    }
  },
  {
    key: 'landen', label: 'Landen', icon: '🌍', group: 'algemeen',
    terms: {
      2: 'Nederland 🇳🇱|Spanje 🇪🇸|Frankrijk 🇫🇷',
      3: 'België|Duitsland|Italië|Portugal|Griekenland|Engeland|Schotland|Ierland|Zwitserland|Oostenrijk|Noorwegen|Zweden|Denemarken|Finland|IJsland|Polen|Turkije|Marokko|Egypte|Zuid-Afrika|Kenia|Verenigde Staten|Canada|Mexico|Brazilië|Argentinië|Australië|Nieuw-Zeeland|China|Japan|India|Thailand|Indonesië|Rusland|Oekraïne|Kroatië|Suriname|Curaçao|Cuba|Peru|Chili|Vietnam|Zuid-Korea|Hongarije|Tsjechië|Luxemburg|Vaticaanstad|Colombia|Costa Rica|Filipijnen|Singapore|Jamaica|Aruba|Bonaire|Monaco|Malta|Cyprus|Wales',
      4: 'Liechtenstein|Andorra|San Marino|Bhutan|Nepal|Mongolië|Madagaskar|Ethiopië|Ghana|Senegal|Tanzania|Bolivia|Ecuador|Uruguay|Paraguay|Kazachstan|Oezbekistan|Georgië|Armenië|Albanië|Montenegro|Slovenië|Slowakije|Estland|Letland|Litouwen|Sri Lanka|Maleisië|Jordanië|Oman|Qatar|Namibië|Botswana|Zimbabwe|Mozambique|Oeganda|Rwanda|Tunesië|Algerije|Bosnië en Herzegovina|Noord-Macedonië|Moldavië|Wit-Rusland|Laos|Cambodja|Myanmar|Bangladesh|Pakistan|Fiji|Papoea-Nieuw-Guinea|Guatemala|Panama|Venezuela|Dominicaanse Republiek|Haïti|Kaapverdië|Seychellen|Malediven|Mauritius|Groenland'
    }
  },
  {
    key: 'reizen', label: 'Reizen & vakantie', icon: '✈️', group: 'algemeen',
    terms: {
      1: 'Vliegtuig ✈️|Koffer 🧳|Strand 🏖️|Boot ⛵',
      2: 'Zonnebrandcrème 🧴|Tent ⛺|Camping 🏕️|Hotel 🏨|Landkaart 🗺️|IJsje 🍦|Zandkasteel 🏰|Efteling 🎢|Disneyland 🏰|Achtbaan 🎢|Zonnebril 🕶️|Slippers 🩴',
      3: 'Paspoort|Vliegveld|Douane|Jetlag|Instapkaart|Handbagage|Reisverzekering|Camper|Caravan|All-inclusive|Rugzak|Hostel|Cruiseschip|Rondreis|Souvenir|Ansichtkaart|Wintersport|Skilift|Après-ski|Strandstoel|Parasol|Bed & breakfast|Rondvaart|Stadswandeling|Reisgids|Tolweg|Vignet|Tankstation|ANWB|Schiphol|Eiffeltoren|Vrijheidsbeeld|Colosseum|Big Ben|Chinese Muur|Piramides|Scheve toren van Pisa|Sagrada Família|Taj Mahal|Niagarawatervallen|Grand Canyon|Mount Everest|Sahara|Santorini|Kreta|Ibiza|Tenerife|Bali|Las Vegas|New York|Center Parcs|Gardameer|Alpen|Ardennen|Waddeneilanden|Texel|Noorderlicht|Duty free|Zonnesteek|Vakantieliefde|Reiswekker|Zakwoordenboek|Kofferband|Wisselkoers|Overstappen|Nachttrein|Snelweg|File|Hangmat|Zwemvest|Luchtbed',
      4: 'Machu Picchu|Petra|Angkor Wat|Stonehenge|Kilimanjaro|Uluru|Galápagoseilanden|Noorse fjorden|Route 66|Transsiberië-Express|Lonely Planet|Interrail|Overboeking|Tussenstop|Visum|Couchsurfing|Backpacken|Hop-on-hop-off-bus|Alhambra|Akropolis|Neuschwanstein|Mont Saint-Michel|Cinque Terre|Dolomieten|Lapland|Kaap de Goede Hoop|Ha Long-baai|Rio de Janeiro|Christus de Verlosser|Golden Gate Bridge|Times Square|Sydney Opera House|Burj Khalifa|Djemaa el Fna|Venetië|Gondel|Vaporetto|Skipas|Gletsjerwandeling|Safari|Roadtrip|Glamping|Digital nomad*'
    }
  },
  {
    key: 'muziek', label: 'Muziek', icon: '🎵', group: 'algemeen',
    terms: {
      1: 'Trommel 🥁|Zingen 🎤',
      2: 'Gitaar 🎸|Viool 🎻|Fluit 🪈|Microfoon 🎤|Koptelefoon 🎧|K3 🎤|Xylofoon 🎶|Triangel 🔺|Dansen 💃',
      3: 'Rockconcert|Festival|Karaoke|Dirigent|Orkest|Koor|DJ|Saxofoon|Trompet|Drumstel|Elektrische gitaar|Basgitaar|Songfestival|Top 2000|Spotify|Langspeelplaat~|Cassettebandje~|Walkman~|Hitparade~|Popster|Rapper|Boyband|Album|Videoclip|Ed Sheeran|Taylor Swift|Adele|Beyoncé|Madonna~|Michael Jackson|Queen~|ABBA~|Coldplay|André Hazes|Marco Borsato|Guus Meeuwis|Frans Bauer|Doe Maar~|BLØF~|Duncan Laurence|Armin van Buuren|Tiësto|Martin Garrix|Lady Gaga|Rihanna|Bruno Mars|Billie Eilish*|Harry Styles*|Dua Lipa*|Kensington~|Davina Michelle*|Danny Vera~|Snollebollekes|Ukelele|Accordeon|Klarinet|Mondharmonica|Doedelzak|Kinderen voor Kinderen|Smartlap~|Carnavalsschlager~|Luchtgitaar|Encore~|Meezinger|Polonaise|Draaiorgel|Fanfare|Musical',
      4: 'Metronoom|A capella|Harp|Hobo|Fagot|Contrabas|Synthesizer|Hoorn|Tuba|Panfluit|Sitar|Steeldrum|Theremin|Snelle*|Suzan & Freek*|Typhoon*|Ilse DeLange|Anouk|Caro Emerald|Golden Earring|Within Temptation|Krezip|Racoon|Di-rect|Acda en De Munnik|Hazes junior|Nick & Simon|Roxeanne Hazes*|Joost Klein*|Europapa*|Eurovisie-puntentelling|Douze points|Mosh pit|Crowdsurfen|Soundcheck|Roadie|Setlist|Backstage|Playback|Autotune*|Remix|Sample|Cover|Gouden plaat|Edison|Grammy|Pinkpop|Lowlands|Concert at Sea|North Sea Jazz'
    }
  },
  {
    key: 'sport', label: 'Sport', icon: '🏅', group: 'algemeen',
    terms: {
      1: 'Bal ⚽|Fiets 🚲|Rennen 🏃',
      2: 'Voetbal ⚽|Tennis 🎾|Schaatsen ⛸️|Turnen 🤸|Paardrijden 🏇|Skiën ⛷️|Basketbal 🏀|Medaille 🥇|Beker 🏆|Judo 🥋|Hockey 🏑|Trampolinespringen 🤸',
      3: 'Olympische Spelen|Elfstedentocht|Tour de France|Wimbledon|Marathon|Golf|Volleybal|Handbal|Korfbal|Darts|Snooker|Biljart|Boksen|Wielrennen|Mountainbike|Triatlon|Kitesurfen|Surfen|Roeien|Zeilen|Klimmen|Bowlen|Jeu de boules|Padel*|Badminton|Tafeltennis|Honkbal|American football|Rugby|Sumoworstelen|Schaken|Sven Kramer|Ireen Wüst|Dafne Schippers|Sifan Hassan|Femke Bol|Mathieu van der Poel|Epke Zonderland|Michael van Gerwen|Raymond van Barneveld|Usain Bolt|Serena Williams|Roger Federer|Tiger Woods|Michael Jordan|Tijdrit|Sprint|Estafette|Polsstokhoogspringen|Speerwerpen|Kogelstoten|Hordelopen|Verspringen|Hoogspringen|Kunstrijden|Cricket|Squash|Waterpolo|Schermen|Fitness|Yoga|Pilates|Zumba|Hardlopen|Spinning|Scheidsrechter|Fotofinish|Doping|Supporters|Schaatsbaan|Thialf|Natuurijs|Klapschaats|Wereldrecord|Gele trui|Bolletjestrui|Alpe d\'Huez',
      4: 'Curling|Biatlon|Skeleton|Bobslee|Moderne vijfkamp|Lacrosse|Kanovaren|Joop Zoetemelk|Fanny Blankers-Koen|Anky van Grunsven|Pieter van den Hoogenband|Inge de Bruijn|Ranomi Kromowidjojo|Dorian van Rijsselberghe|Hein Vergeer|Ard Schenk|Kees Verkerk|Yvonne van Gennip|Rintje Ritsma|Gianni Romme|Nicolien Sauerbreij|Esther Vergeer|Jorien ter Mors|Kjeld Nuis|Joy Beune*|Jutta Leerdam*|Tom Dumoulin|Annemiek van Vleuten|Marianne Vos|Puck Moonen*|Rafael Nadal|Novak Djokovic|Muhammad Ali|Mike Tyson|Nadia Comaneci|Simone Biles*|Carl Lewis|Eliud Kipchoge|Ironman|Ultraloop|Hink-stap-sprong|Tienkamp|Zevenkamp|Discuswerpen|Kogelslingeren|Steeplechase|Ploegenachtervolging|Massastart|Shorttrack|Rondjes schaatsen|Peloton|Waaiers|Bergetappe|Rode lantaarn|Hors catégorie'
    }
  },
  {
    key: 'beroemdheden', label: 'Beroemdheden', icon: '⭐', group: 'algemeen',
    terms: {
      2: 'Sinterklaas 🎁|De Kerstman 🎅|De koning 👑|Mr. Bean 🧸',
      3: 'Willem-Alexander|Koningin Máxima|Prinses Amalia|Koningin Beatrix|Barack Obama|Elon Musk|Bill Gates|Steve Jobs|Mark Zuckerberg|Albert Einstein|Vincent van Gogh|Rembrandt|Anne Frank|Johan Cruijff|Max Verstappen|Linda de Mol|André van Duin|Paul de Leeuw|Gordon|Johnny de Mol|Chantal Janzen|Humberto Tan|Arjen Lubach|Youp van \'t Hek|Freek de Jonge|Herman Finkers|Najib Amhali|Doutzen Kroes|Famke Janssen|Carice van Houten|Rutger Hauer|Paul Verhoeven|Oprah Winfrey|Kim Kardashian*|Cristiano Ronaldo|Lionel Messi|Brad Pitt|Angelina Jolie|Leonardo DiCaprio|Tom Cruise|Tom Hanks|Julia Roberts|Meryl Streep|George Clooney|Dwayne Johnson|Koning Charles|De paus|Charlie Chaplin|Marilyn Monroe|Neil Armstrong|Martin Luther King|Nelson Mandela|Mahatma Gandhi|Napoleon|Julius Caesar|Cleopatra|Willem van Oranje|Greta Thunberg*|Prinses Diana|Koningin Elizabeth|Mark Rutte|Hans Klok|Bassie en Adriaan|Wendy van Dijk|Tijl Beckand|Jeroen Krabbé|Peter R. de Vries|Fred van Leer|Martien Meiland*|Gerard Joling|Gordon Ramsay|Jamie Oliver|Herman den Blijker|Piet Paulusma|Erik Scherder|Freek Vonk|Dick Advocaat|Louis van Gaal|David Beckham|Taylor Swift|Zendaya*|Timothée Chalamet*|Margot Robbie*|Ryan Gosling|Keanu Reeves|Will Smith|Morgan Freeman|Johnny Depp|Emma Watson|Daniel Radcliffe|Arnold Schwarzenegger|Sylvester Stallone|Jackie Chan|Bruce Lee|Robbie Williams|Mick Jagger|Paul McCartney',
      4: 'Michiel de Ruyter|Piet Hein|Johan van Oldenbarnevelt|Erasmus|Spinoza|Christiaan Huygens|Antoni van Leeuwenhoek|Johan Rudolph Thorbecke|Aletta Jacobs|Annie M.G. Schmidt|Dick Bruna|M.C. Escher|Hendrik Lorentz|Daan Roosegaarde|Rutger Bregman|Boyan Slat|Floortje Dessing|Arjen Robben|Henny Huisman|Ivo Niehe|Sonja Barend|Catherine Keyl|Matthijs van Nieuwkerk|Eva Jinek|Jeroen Pauw|Philip Freriks|Sacha de Boer|Dionne Stax|Kees van Kooten|Wim de Bie|Theo Maassen|Hans Teeuwen|Brigitte Kaandorp|Claudia de Breij|Jochem Myjer|Guido Weijers|Frans Bauer|Jan Smit|Danny de Munk|Ali B|Lil Kleine*|Bridget Maasland|Patty Brard|Hélène Hendriks|Frank Lammers|Huub Stapel|Monic Hendrickx|Georgina Verbaan|Katja Schuurman|Thijs Römer|Halina Reijn|Michiel Huisman|Barry Atsma|Jim Bakkum'
    }
  },
  {
    key: 'huishouden', label: 'In huis', icon: '🏠', group: 'algemeen',
    terms: {
      1: 'Bed 🛏️|Stoel 🪑|Tafel 🍽️|Lepel 🥄|Beker 🥤|Tandenborstel 🪥|Bad 🛁|Lamp 💡|Deur 🚪|Sleutel 🔑|Kussen 🛏️|Bord 🍽️|Vork 🍴|Wc 🚽|Raam 🪟',
      2: 'Stofzuiger 🧹|Wasmachine 🫧|Koelkast 🧊|Oven 🔥|Magnetron ♨️|Strijkijzer 👕|Bezem 🧹|Vaatwasser 🍽️|Theepot 🫖|Broodrooster 🍞|Wekker ⏰|Föhn 💨|Prullenbak 🗑️|Douche 🚿|Wc-papier 🧻|Handdoek 🧺|Spiegel 🪞|Gordijn 🪟|Paraplu ☂️|Pan 🍳|Mes 🔪|Schaar ✂️|Emmer 🪣|Dweil 🧽|Zeep 🧼',
      3: 'Afzuigkap|Airfryer|Robotstofzuiger|Wasknijper|Droogrek|Wasdroger|Kruimeldief|Plumeau|Ontkalker|Senseo|Waterkoker|Mixer|Staafmixer|Keukenrol|Theedoek|Vaatdoek|Zeef|Vergiet|Kaasschaaf|Flessenopener|Kurkentrekker|Blikopener|Rasp|Deegroller|Ovenwant|Pannenkoekenpan|Wokpan|Snelkookpan|Fondueset|Gourmetstel|Raclette|Tosti-ijzer|Wafelijzer|Kliko|Groene bak|Statiegeld|Boodschappenlijstje|Strijkplank|Wasverzachter|Dekbedovertrek|Hoeslaken|Thermostaat|Cv-ketel|Radiator|Rookmelder|Deurbel|Brievenbus|Meterkast|Stopcontact|Verlengsnoer|Ledlamp|Zonnescherm|Rolluik|Vloerkleed|Tochtstrip|Logeerbed|Bankstel|Schommelstoel|Boekenkast|Ladekast|Klerenhanger|Schoenlepel|Notenkraker|Knoflookpers|Eierkoker|Inductiekookplaat|Afwasmiddel|Schuursponsje|Gootsteen|Kraan|Wasmand|Strijkbout|Sokken sorteren|Lunchtrommel|Broodtrommel|Koffiezetapparaat|Theezakje|Suikerpot|Kaasstolp|Botervloot|Pindakaas|Hagelslag|Ontbijtkoek|Stroopwafel|Afwassen|Stoffen|Ramen lappen|Voorjaarsschoonmaak',
      4: 'Kookwekker|Vacuümsealer|Sous-vide|Mandoline|Slacentrifuge|Servetring|Theemuts|Stoomreiniger|Ontvochtiger|Warmtepomp|Vloerverwarming|Slimme thermostaat|Zonneboiler|Waterontharder|Melkopschuimer|Vijzel|Garde|Spatel|Pollepel|Schuimspaan|Juskom|Eierdopje|Kaasrasp|Appelboor|Citruspers|Vleesthermometer|Bakpapier|Aluminiumfolie|Huishoudfolie|Diepvrieszakje|Wasstrijker|Kledingroller|Pluizenroller|Stofdoek|Zwabber|Trekker (vloerwisser)|Dweilemmer|Vlekkenmiddel|Bleekmiddel|Ontstopper|Plopper|Afvoerputje|Wasbak|Badmat|Douchegordijn|Waterbesparende douchekop'
    }
  },
  {
    key: 'films_series', label: 'Films & series', icon: '🎬', group: 'algemeen',
    terms: {
      2: 'Toy Story 🤠|Finding Nemo 🐠|De Leeuwenkoning 🦁|Shrek 🧌|Minions 🍌|Mickey Mouse 🐭|Spider-Man 🕷️|Sesamstraat 🍪|Popcorn 🍿|Tekenfilm 📺|Cars 🚗|Ratatouille 🐀|Monsters en Co 👾|Kung Fu Panda 🐼|Moana 🌊|Encanto 🦋|Coco 💀|Zootopia 🐰|Paddington 🐻|Harry Potter ⚡',
      3: 'Titanic|Star Wars|Jurassic Park|E.T.|Back to the Future|Pirates of the Caribbean|James Bond|Indiana Jones|Rocky|The Godfather|Home Alone|Mamma Mia!|Grease|Dirty Dancing|Pretty Woman|Forrest Gump|The Matrix|Avatar|Barbie*|Oppenheimer*|Top Gun|Mission: Impossible|The Lord of the Rings|The Hobbit|Avengers|Batman|Superman|Iron Man|Up|Inside Out|Friends|Game of Thrones|Breaking Bad|Stranger Things*|The Crown|Squid Game*|La Casa de Papel*|Grey\'s Anatomy|The Simpsons|Baantjer|Flodder|Goede Tijden Slechte Tijden|Wie is de Mol?|Boer zoekt Vrouw|Heel Holland Bakt|The Voice of Holland|Lingo|Jeugdjournaal|Het Klokhuis|Netflix|Videoland|Bioscoop|Oscar|Regisseur|Ondertiteling|Trailer|Binge-watchen*|Spoiler|Cliffhanger|Soap|Sitcom|Documentaire|Musical|Soldaat van Oranje|Zwartboek|Alles is Liefde|The Big Bang Theory|Sherlock|Mr. Bean|Fawlty Towers|De Luizenmoeder|Kees en Co|Toen was geluk heel gewoon|Zondag met Lubach|Ik Vertrek|Married at First Sight*|Expeditie Robinson|De Slimste Mens|Kopen zonder kijken|Ghostbusters|Gremlins|The Lion King|Jaws|Star Trek|Mary Poppins|The Sound of Music|Love Actually|The Notebook|Bridget Jones|Notting Hill|Ghost|Kerstfilm|Hallmark-film*|Bambi|Sneeuwwitje en de zeven dwergen|101 Dalmatiërs|Aladdin|De kleine zeemeermin',
      4: 'Pulp Fiction|Inception|Interstellar|The Shining|Psycho|Casablanca|Gone with the Wind|Schindler\'s List|Blade Runner|Alien|The Terminator|Fight Club|The Office|Seinfeld|The Sopranos|Black Mirror|Peaky Blinders|The Mandalorian*|The Last of Us*|Severance*|Undercover|Penoza|Mocro Maffia*|Dune*|House of Cards|Doctor Who|The Wire|Mad Men|Lost|Prison Break|24|Dexter|Twin Peaks|Downton Abbey|Ted Lasso*|Succession*|The Bear*|Wednesday*|Bridgerton*|The Witcher|The Boys*|Fargo|True Detective|Better Call Saul|Chernobyl|Band of Brothers|Gladiator|Braveheart|The Silence of the Lambs|Goodfellas|Taxi Driver|Apocalypse Now|Platoon|Saving Private Ryan|The Shawshank Redemption|The Green Mile|Amélie|Parasite|Everything Everywhere All at Once*|Turks Fruit|Keetje Tippel|Spetters|Het meisje met het rode haar|Karakter|Antonia|De Aanslag|Ciske de Rat|Kruimeltje|Pluk van de Petteflet|Dik Trom|Abel|New Kids'
    }
  },
  {
    key: 'oudnieuw', label: 'Oud & Nieuw', icon: '🎆', group: 'algemeen', weight: 1.6,
    terms: {
      1: 'Vuurwerk 🎆|Oliebol 🍩|Feest 🎉|Ballon 🎈|Klok 🕛',
      2: 'Sterretje ✨|Appelflap 🍎|Aftellen ⏰|Kinderchampagne 🥂|Confetti 🎊|Feesthoedje 🥳|Vuurpijl 🚀|Poedersuiker 🍩|Toeter 📯|Knal 💥|Slingers 🎉|Fontein 🎇',
      3: 'Oudejaarsconference|Top 2000|Nieuwjaarsduik|Goede voornemens|Proosten|Carbidschieten|Vuurwerkverbod|Gelukkig nieuwjaar|Middernacht|Countdown|Champagnekurk|Nieuwjaarsreceptie|Nieuwjaarskus|Oudejaarsavond|Kater|Rotje|Duizendklapper|Romeinse kaars|Gourmetten|Kaasfondue|Bubbels|Oliebollenkraam|Kerstboomverbranding|Vuurwerkbril|Lont|Jaaroverzicht|Nieuwjaarswens|Champagne|Krentenbol|Nieuwjaarsdag|Vuurwerkshow|Oliebollentest|Beste wensen|Oudejaarsloterij|Zelfgebakken oliebollen|Frituurpan|Vreugdevuur|Verkleedfeest|Oudejaarsborrel|Jaarwisseling',
      4: 'Nieuwjaarsconcert Wenen|Ball drop Times Square|Carbid in een melkbus|Gregoriaanse kalender|Schrikkeljaar|Janus (god van januari)|Sylvester|Hogmanay|Chinees nieuwjaar|Twaalf druiven om middernacht|Rode onderbroek (Italië)|Nieuwjaarsbrief|Auld Lang Syne|Vuurwerkvergunning|Siervuurwerk|Cakebox|Single shot|Knalvuurwerk|Vuurwerkvrije zone|Oud en nieuw op de Erasmusbrug|Nieuwjaarsrede|Dry January*|Veganuary*|Sportschool-abonnement in januari'
    }
  },

  {
    key: 'eindhoven', label: 'Eindhoven & Brabant', icon: '🥖', group: 'algemeen', weight: 1.4,
    terms: {
      2: 'Carnaval 🎭|Worstenbroodje 🥖|Beekse Bergen 🦒|Dierenrijk 🐻|Gloeilamp 💡|Lichtjes kijken ✨|Polonaise 🎉|Holle Bolle Gijs 🗑️|Langnek 🦒',
      3: 'Philips|PSV|Philips Stadion|Evoluon|GLOW|Dutch Design Week|Strijp-S|ASML|High Tech Campus|Stratumseind|De Effenaar|Muziekgebouw Eindhoven|Van Abbemuseum|Catharinakerk|DAF|Genneper Parken|De Tongelreep|De Blob|18 Septemberplein|Heuvel Galerie|Lichtstad|Lampegat|Brainport|TU Eindhoven|Eindhoven Airport|Station Eindhoven|Marathon Eindhoven|De Dommel|Nuenen|Veldhoven|Helmond|Geldrop|Valkenswaard|Den Bosch|Tilburg|Breda|Oss|Bossche bol|Brabantse koffietafel|Houdoe|Zachte g|Prins Carnaval|Boerenkiel|Brabant (lied van Guus Meeuwis)|Droomvlucht|Fata Morgana|Loonse en Drunense Duinen|De Kempen|De Peel|Sint-Janskathedraal|Bavaria|Tilburgse kermis|Autotron|Aquabest|Ruud van Nistelrooij|Guus Hiddink|Romário|Eindhovens Dagblad|Omroep Brabant|Lichtjesroute|Philishave|Compact disc|Senseo|Stadswandelpark|Woensel|Stratum|Winkelcentrum Woensel|Kasteel Helmond',
      4: 'Philips Natlab|Klokgebouw|De Witte Dame|Karpendonkse Plas|Hovenring|Flying Pins|preHistorisch Dorp|Philips Museum|Kleine Berg|Parktheater|Frits Philips|Philips Fruittuin|Piet Hein Eek|Vlisco|Strabrechtse Heide|Ekkersrijt|VDL|Willy van der Kuijlen|Theo Maassen|Peter Koelewijn|Lenny Kuhr|Wim Daniëls|Dynamo Open Air|Paaspop|Roze Maandag|013 Tilburg|Bloemencorso Zundert|Textielmuseum|Zuid-Willemsvaart|Operatie Market Garden|La Trappe|Oeteldonk|Kielegat|Kruikenzeiker|Brandevoort|Kasteel Heeze|Peerke Donders|040'
    }
  },
  {
    key: 'nederland', label: 'Typisch Nederland', icon: '🧀', group: 'algemeen', weight: 1.4,
    terms: {
      1: 'Kaas 🧀|Fiets 🚲|Koe 🐄',
      2: 'Klompen 👞|Pannenkoek 🥞|Patat 🍟|Drop 🍬|Hagelslag 🍞|Koningsdag 👑|Pepernoten 🍪|Nijntje 🐰|Schaatsen op de sloot ⛸️|Madurodam 🏘️|Zwemles 🏊|Bakfiets 🚲',
      3: 'Stroopwafel|Haring happen|Bitterbal|Frikandel speciaal|Kapsalon|Kroket uit de muur|Poffertjes|Boerenkool met worst|Erwtensoep|Hutspot|Tompouce|Beschuit met muisjes|Vla|Rookworst|HEMA|Albert Heijn|Bonuskaart|Action|Marktplaats|Tikkie*|Vrijmarkt|Wilhelmus|Prinsjesdag|Gouden Koets|Binnenhof|Tweede Kamer|Paleis op de Dam|Dodenherdenking|Bevrijdingsdag|Sint-Maarten|Surprise|Schoen zetten|Avondvierdaagse|Zwemdiploma|Elfstedentocht|Fietspad|Omafiets|OV-chipkaart|NS|Afsluitdijk|Deltawerken|Kinderdijk|Zaanse Schans|Giethoorn|Volendam|Kaasmarkt van Alkmaar|Amsterdamse grachten|Anne Frank Huis|Euromast|Erasmusbrug|Domtoren|Scheveningen|Maastricht|Drielandenpunt|Kringverjaardag|Drie zoenen|Doe maar gewoon|Gezellig|Koffie met één koekje|Klagen over het weer|Watersnoodramp|VOC|Gouden Eeuw|KNMI|Buienradar|Rijkswaterstaat|Flitspaal|Sjoelbak|Bingo|Postcodeloterij|Molen|Kroeg|Snert|Achter de geraniums|De aap komt uit de mouw|De kat uit de boom kijken|Helaas pindakaas|Met de deur in huis vallen|Appeltje-eitje|Een koekje van eigen deeg|Nu breekt mijn klomp|Water bij de wijn doen',
      4: 'Luctor et Emergo|Slag bij Nieuwpoort|Tachtigjarige Oorlog|Beeldenstorm|Leidens ontzet|Batavieren|Floris de Vijfde|Hugo de Groot|Kenau|Thorbecke|Hongerwinter|Slag om Arnhem|Oosterscheldekering|Maeslantkering|Flevoland|Cornelis Lely|NAP|Poldermodel|Gedogen|Verzuiling|Troonrede|Lintjesregen|Paalzitten|Beerenburg|Limburgse vlaai|Zeeuwse bolus|Twentse krentenwegge|Kopstoot|Eierbal|Zwarte Cross|Muiderslot|Slot Loevestein|Paleis Het Loo|Bourtange|Urk|Betuwe|Zeeuws meisje|Flipje|Loekie de Leeuw|Postbus 51|Bartlehiem|Evert van Benthem|It giet oan'
    }
  },

  // ───────────────────────── INTERESSEGEBIEDEN ─────────────────────────
  {
    key: 'technologie', label: 'Technologie', icon: '💡', group: 'interesse',
    terms: {
      1: 'Telefoon 📱',
      2: 'Computer 💻|Robot 🤖|Batterij 🔋|Tablet 📲|Raket 🚀|Camera 📷',
      3: 'Smartphone|Laptop|Wifi|Bluetooth|Oplader|Powerbank|Usb-stick|Drone|3D-printer|Smartwatch|Elektrische auto|Tesla|Zonnepaneel|Laadpaal|Virtual reality|QR-code|App|Internet|Wachtwoord|Selfie|Emoji|Touchscreen|Hashtag|GPS|Navigatiesysteem|Satelliet|Microchip|Accu|Draadloos opladen|Slimme speaker|Videobellen|Streamen|De cloud|Podcast|Influencer*|YouTube|WhatsApp|Instagram*|TikTok*|Facebook|Google|Apple|Samsung|Microsoft|iPhone|ASML|Philips|Gloeilamp|Datacenter|Silicon Valley|Gezichtsherkenning|Vingerafdrukscanner|Zelfrijdende auto|Elektrische step|E-bike|Smart-tv|Afstandsbediening|Spelcomputer|Koptelefoon met noise cancelling|Oordopjes|Airpods*|Updates installeren|Batterij bijna leeg|Wereldwijd web|Uitvinding|Telegraaf|Fax|Pieper|Antwoordapparaat|Videorecorder|Diaprojector|Polaroid',
      4: 'Halfgeleider|Lithografie|Quantumcomputer|Open source|Lidar|Exoskelet|Nanotechnologie|Kernfusie|Augmented reality|Wearable|NFC|Tweestapsverificatie|Big data|Internet of Things|Wet van Moore|Waferstepper|Lithium-ionaccu|Waterstofauto|Thuisbatterij|Slimme meter|Digitale tweeling|Edge computing|Starlink|SpaceX|Mars-rover|James Webb-telescoop|ISS|Elektronenmicroscoop|Supergeleider|Grafeen|Biometrie|E-ink|OLED|Retina-scherm|Haptische feedback|Spraakgestuurd|Firmware|Beta-versie|Early adopter|Gadget|Kickstarter|Startup|Unicorn (bedrijf)|Disruptie|Hackathon|Tech-reus|Chip-tekort'
    }
  },
  {
    key: 'beleggen', label: 'Beleggen & geld', icon: '📈', group: 'interesse',
    terms: {
      1: 'Geld 💰',
      2: 'Spaarpot 🐷|Muntjes 🪙|Portemonnee 👛|Pinautomaat 🏧',
      3: 'Aandeel|Beurs|Dividend|Rente|Spaarrekening|Hypotheek|Inflatie|Pensioen|Belasting|Bank|Pinpas|Creditcard|Rood staan|Lening|Euro|Dollar|Budget|Koersdaling|Beurskrach|AEX|Wall Street|Damrak|Belegger|Risico|Vermogen|Huizenmarkt|Huur|Makelaar|Spaargeld|Salaris|Vakantiegeld|Dertiende maand|Belastingaangifte|Toeslagen|Kasboek|Huishoudboekje|Tikkie*|Contant geld|Muntgeld|Biljet|Goudstaaf|Kluis|Sparen voor later|Erfenis|Loterij|Staatsloterij|Jackpot|Miljonair|Bitcoin|Schulden|Aflossen',
      4: 'ETF|Indexfonds|Obligatie|Rendement|Volatiliteit|Short gaan|Optie (beurs)|Portefeuille|Rente-op-rente|FIRE-beweging*|Warren Buffett|Marktkapitalisatie|Bull market|Bear market|Daytrader|Hedgefund|Stop-loss|Diversificatie|Koers-winstverhouding|Periodiek inleggen|Vastgoed|Box 3|Beleggingsfonds|Beursgang|Aandelensplitsing|Dividendrendement|Margin call|Centrale bank|ECB|Rentebesluit|Recessie|Stagflatie|Herbalanceren|Lijfrente|Vermogensbelasting|Beleggingsrekening|Broker|DeGiro|Kostenratio|Wereldindex|S&P 500|Nasdaq|Dow Jones|Blue chips|Penny stock|Groeiaandeel|Waardebeleggen|Technische analyse|Candlestick-grafiek|Ondersteuningsniveau'
    }
  },
  {
    key: 'crypto', label: 'Crypto', icon: '🪙', group: 'interesse',
    terms: {
      3: 'Bitcoin|Cryptomunt|Blockchain|NFT*|Digitale portemonnee|Elon Musk-tweet',
      4: 'Ethereum|Dogecoin|Satoshi Nakamoto|Halving|Mining|Seed phrase|Private key|Stablecoin|Altcoin|HODL|To the moon|Smart contract|Gas fee|Crypto-exchange|Cold wallet|Bull run|Pump and dump|DeFi|Proof of stake|Proof of work|Solana|XRP|Bitvavo|Lightning network|Airdrop|Whale|Rug pull|Memecoin|Staking|Hardware wallet|Satoshi (eenheid)|Genesis-blok|Hashrate|Node|Fork|Bitcoin-pizza|Laser eyes|FOMO|FUD|Diamond hands|Paper hands|Shitcoin|Token|Metaverse|Web3|DAO|Crypto-winter|Market cap|Binance|Coinbase|MetaMask|Ledger|Bitcoin-ETF|Bitcoin-pinautomaat|Mempool|Block reward|Double spending|51%-aanval'
    }
  },
  {
    key: 'wiskunde', label: 'Wiskunde & logica', icon: '🧮', group: 'interesse',
    terms: {
      2: 'Rekenmachine 🧮|Liniaal 📏|Dobbelsteen 🎲',
      3: 'Passer|Geodriehoek|Breuk|Procent|Gemiddelde|Driehoek|Cirkel|Vierkant|Kubus|Piramide|Pi|Wortel|Kwadraat|Tafels oefenen|Staartdeling|Sudoku|Kansberekening|Statistiek|Grafiek|Formule|Vergelijking|Oneindig|Nul|Even getal|Oneven getal|Romeinse cijfers|Kruiswoordpuzzel|Rubiks kubus|Pythagoras|E=mc²|Telraam|Rekenen uit je hoofd|Plus en min|Keersom|Deelsom|Optellen|Miljoen|Miljard|Percentage korting|Hoek van 90 graden|Omtrek|Oppervlakte|Inhoud|Lengte|Gewicht|Kilogram|Kilometer|Thermometer|Klok kijken|Logische puzzel|Raadsel|Doolhof|Schaakprobleem|Tangram',
      4: 'Priemgetal|Stelling van Pythagoras|Rij van Fibonacci|Gulden snede|Logaritme|Integraal|Differentiëren|Algoritme|Binair|Matrix|Vector|Sinus|Cosinus|Parabool|Schuine zijde|Abc-formule|Exponentieel|Faculteit|Kansboom|Mediaan|Standaarddeviatie|Möbiusband|Fractal|Euclides|Archimedes|Eureka!|Wiskunde-olympiade|Grafische rekenmachine|Venn-diagram|Coördinatenstelsel|Asymptoot|Limiet|Complex getal|Imaginair getal|Wortel uit min één|Bewijs uit het ongerijmde|Paradox|Monty Hall-probleem|Gevangenendilemma|Speltheorie|Kansverdeling|Normale verdeling|Correlatie|Regressie|Spreadsheet-formule|Excel-draaitabel|Kruistabel|Data-analyse|Hypothese|Steekproef'
    }
  },
  {
    key: 'voetbal', label: 'Voetbal', icon: '⚽', group: 'interesse',
    terms: {
      1: 'Voetbal ⚽|Doel 🥅',
      2: 'Keeper 🧤|Gele kaart 🟨|Fluitje 📣|Doelpunt 🥅|Voetbalshirt 👕',
      3: 'Ajax|Feyenoord|PSV|Oranje|Johan Cruijff|Marco van Basten~|Ruud Gullit~|Virgil van Dijk|Frenkie de Jong|Memphis Depay|Arjen Robben|Robin van Persie|Wesley Sneijder~|Dennis Bergkamp~|Louis van Gaal|Ronald Koeman|Lionel Messi|Cristiano Ronaldo|Kylian Mbappé*|Erling Haaland*|Pelé|Diego Maradona~|Penalty|Rode kaart|Buitenspel|Hoekschop|Vrije trap|Kopbal|Hattrick|VAR*|Wereldkampioenschap|Europees kampioenschap|Champions League|Eredivisie|Stadion|Johan Cruijff ArenA|De Kuip|Supporter|De wave|Spits|Verdediger|Middenvelder|Aanvoerder|Transfer|Blessuretijd|Rust|Verlenging|Strafschoppenserie|Oranjegekte|Voetbalplaatjes|FC Barcelona|Real Madrid|Manchester United|Liverpool|Bayern München|Juventus|Scheidsrechter|Grensrechter|Voetbalschoenen|Scheenbeschermers|Dug-out|Wissel|Eigen doelpunt|Gelijkspel|Kampioen|Schaal',
      4: 'Totaalvoetbal|Panenka|Schwalbe|Hand van God|Zonaal dekken|Libero|Catenaccio|Tiki-taka|Sliding|Panna|Hakbal|Omhaal|Gele Muur|De Klassieker|Derby|Degradatie|Play-offs|KNVB|UEFA|FIFA|Ballon d\'Or|Gouden Schoen|Abe Lenstra|Faas Wilkes|Johan Neeskens|Wim van Hanegem|Rinus Michels|Dirk Kuyt|Edwin van der Sar|Clarence Seedorf|Patrick Kluivert|Frank Rijkaard|Ronald de Boer|Phillip Cocu|Jaap Stam|Wim Kieft|Hans van Breukelen|Ruud van Nistelrooy|Klaas-Jan Huntelaar|Cody Gakpo*|Xavi Simons*|Matthijs de Ligt|Denzel Dumfries|Pep Guardiola|José Mourinho|Jürgen Klopp|Sir Alex Ferguson|Arne Slot*|Zinédine Zidane|Thierry Henry|Zlatan Ibrahimović|Ronaldinho|Franz Beckenbauer|Gerd Müller|Bobby Charlton|George Best|Eusébio|Johan Cruijff-draai|Kopbalduel|Counter|Pressing|Hoge druk|Negen-plus-één|Valse negen|Wingback|Opstelling 4-3-3|Tussenbalk|Lat en paal|Kruising|Wereldgoal|Kampioensschaal|KNVB-beker|Johan Cruijff Schaal'
    }
  },
  {
    key: 'natuur', label: 'Natuur & wandelen', icon: '🌲', group: 'interesse',
    terms: {
      1: 'Boom 🌳|Bloem 🌸|Zon ☀️|Regen 🌧️|Maan 🌙|Ster ⭐|Blad 🍂|Paddenstoel 🍄',
      2: 'Bos 🌲|Berg ⛰️|Rivier 🏞️|Waterval 💦|Vulkaan 🌋|Sneeuw ❄️|Onweer ⛈️|Kastanje 🌰|Dennenappel 🌲|Wolken ☁️|Regenboog 🌈|Modder 🟤|Plas 💧',
      3: 'Wandelschoenen|Kompas|Verrekijker|Wandelroute|Nationaal park|De Hoge Veluwe|Waddenzee|Wadlopen|Duinen|Heide|Moeras|Gletsjer|Grot|Klif|Vallei|Bergtop|Berghut|Zonsondergang|Dauw|Mist|Eb en vloed|Pieterpad|Veluwe|Biesbosch|Boswachter|Staatsbosbeheer|Natuurmonumenten|Vogelspotten|Wandelstok|Picknick|Kampvuur|Blaren|Teek|Mug|Brandnetel|Uitkijktoren|Nijmeegse Vierdaagse|Hunebed|Zandverstuiving|Beekje|Stuwmeer|Bergmeer|Herfstkleuren|Lentebloesem|Zwammen|Mos|Varen|Eikenboom|Berk|Wilg|Knotwilg|Weiland|Slootje springen|Molen|Polder|Dijk|Kwelder|Hagel|Bliksem|Storm|Tornado|Orkaan|Aardbeving|Tsunami',
      4: 'Laarzenpad|Wandelknooppunt|GR-route|Trailrunning|Sequoia|Biodiversiteit|Ecosysteem|Fotosynthese|Mycelium|Korstmos|Camino de Santiago|Kungsleden|West Highland Way|Tour du Mont Blanc|Zevenheuvelenloop|Lange-afstandswandelpad|Hoogteziekte|Steenmannetje|Markering (rood-wit)|Tekenkaart|Hoogtelijnen|Wandelapp|Gamaschen|Merinowol|Ademende jas|Bivakzak|Fjällräven|Nationaal Park De Biesbosch|Oostvaardersplassen|Schiermonnikoog|Drents-Friese Wold|Sallandse Heuvelrug|Utrechtse Heuvelrug|Vaalserberg|Eifel|Sauerland|Schotse Hooglanden|Zwitserse Alpen|Pyreneeën|Atlas-gebergte|Amazone|Taiga|Toendra|Permafrost|Mangrove|Koraalrif|Getijdenpoel|Trekvogels|Ooievaarsnest|Bever-dam'
    }
  },
  {
    key: 'japan', label: 'Japan', icon: '🗾', group: 'interesse',
    terms: {
      2: 'Sushi 🍣|Hello Kitty 🐱|Eetstokjes 🥢|Pokémon ⚡',
      3: 'Tokio|Samoerai|Ninja|Karate|Judo|Sumo|Kimono|Origami|Bonsai|Manga|Anime|Super Mario|Nintendo|Sony|Toyota|Fuji|Kersenbloesem|Wasabi|Ramen|Sake|Karaoke|Hogesnelheidstrein|Geisha|Tempel|Haiku|Godzilla|Tamagotchi|Sudoku|Walkman|Emoji|Kawaii|Sojasaus|Tsunami|Tofu|Mount Fuji|Nikon|Canon|Honda|Mazda|Nissan|Yamaha|Lego Ninjago|Dragon Ball',
      4: 'Shinkansen|Hanami|Onsen|Ryokan|Torii|Tatami|Matcha|Miso|Tempura|Teriyaki|Bento|Yen|Shogun|Kyoto|Osaka|Hiroshima|Shibuya|Harajuku|Ikigai|Wabi-sabi|Kintsugi|Ikebana|Studio Ghibli|Mijn buurman Totoro|Spirited Away|Haruki Murakami|De grote golf van Kanagawa|Pachinko|Capsulehotel|Zen-tuin|Koi-karper|Sakura|Shintoïsme|Gyoza|Onigiri|Okonomiyaki|Takoyaki|Mochi|Yakitori|Udon|Soba|Dashi|Umami|Furoshiki|Kendo|Aikido|Bushido|Katana|Daruma|Maneki-neko|Kokeshi|Shamisen|Taiko|Kabuki|Noh|Origami-kraanvogel|Mount Takao|Nara-herten|Fushimi Inari|Gouden Paviljoen|Jidōhanbaiki (automaat)|Konbini|Shibuya Crossing|Akihabara|Mario Kart|The Legend of Zelda|Final Fantasy|Naruto|One Piece|Sailor Moon'
    }
  },
  {
    key: 'piano', label: 'Piano & klassiek', icon: '🎹', group: 'interesse',
    terms: {
      1: 'Piano 🎹',
      2: 'Muzieknoot 🎵|Keyboard 🎹',
      3: 'Vleugel|Toetsen|Pedaal|Bladmuziek|Metronoom|Pianist|Concert|Mozart|Beethoven|Bach|Chopin|De vier jaargetijden|Für Elise|Pianoles|Pianostemmer|Concertgebouw|Componist|Do re mi|Muzieksleutel|Toonladder|Zwarte toetsen|Pianokruk|Muziekstandaard|Klassieke muziek|Symfonie|Opera|Ballet|Het Zwanenmeer|De Notenkraker|Bolero|Mondscheinsonate|Rondo alla Turca|Requiem|Strijkkwartet|Solist|Applaus|Toegift|Muziekschool|Conservatorium|André Rieu|Wibi Soerjadi|Liszt',
      4: 'Rachmaninov|Debussy|Clair de lune|Satie|Gymnopédie|Ludovico Einaudi|Yiruma|Joep Beving|Lang Lang|Igor Levit|Glenn Gould|Martha Argerich|Sonate|Etude|Nocturne|Prelude|Fuga|Arpeggio|Akkoord|Kruis en mol|Octaaf|Sustainpedaal|Staccato|Legato|Fortissimo|Pianissimo|Crescendo|Steinway|Bösendorfer|Kamermuziek|Bovenstem|Linkerhand-begeleiding|Toonsoort|C-majeur|A-mineur|Kwintencirkel|Vingerzetting|Toonladders oefenen|Hanon|Czerny|Prima vista spelen|Improviseren|Jazzpiano|Boogie-woogie|Ragtime|Scott Joplin|Elton John|Billy Joel|Ray Charles|Alicia Keys|Pianobar|Pianotuner|Hamertjes|Snaren|Klankkast|Digitale piano|Midi-keyboard|Synthesizer|Orgel|Klavecimbel|Accordeon'
    }
  },
  {
    key: 'muziek6070', label: "Muziek jaren '60 & '70", icon: '🎸', group: 'interesse',
    terms: {
      3: 'The Beatles|The Rolling Stones|Elvis Presley|ABBA|Queen|David Bowie|Bob Dylan|Jimi Hendrix|The Beach Boys|Simon & Garfunkel|Bee Gees|Pink Floyd|Elton John|Rod Stewart|Tina Turner|Aretha Franklin|Stevie Wonder|Johnny Cash|Frank Sinatra|Dolly Parton|Cher|Boney M.|Golden Earring^|Boudewijn de Groot^|Ramses Shaffy^|Rob de Nijs^|Toon Hermans^|Willeke Alberti^|Woodstock|Flowerpower|Hippie|Jukebox|Singletje|Platenspeler|Discotheek|Disco|Saturday Night Fever|Bohemian Rhapsody|Yesterday|Hotel California|Imagine|Waterloo|Dancing Queen|Radio Veronica^|Toppop^|Vinyl|Elpee|Beatlemania|Wijde pijpen|Mick Jagger|John Lennon|Paul McCartney|Freddie Mercury|Fleetwood Mac|Led Zeppelin|The Doors|The Who|Janis Joplin|Diana Ross|Marvin Gaye|Grease|Hair (musical)|Afro-kapsel|Discobal',
      4: 'Shocking Blue|Venus (Shocking Blue)|Herman Brood|Wim Sonneveld|Conny Vandenbos|Liesbeth List|Lenny Kuhr|Teach-In|Ding-a-dong|George Baker Selection|Una Paloma Blanca|Earth & Fire|Focus|Hocus Pocus|The Cats|BZN|Normaal|Radar Love|Mouth & MacNeal|How Do You Do|Tee Set|Ma Belle Amie|Radio Caroline|Piratenzender|The Kinks|The Byrds|Creedence Clearwater Revival|Santana|Deep Purple|Black Sabbath|Status Quo|Slade|T. Rex|The Supremes|Otis Redding|Nina Simone|Jacques Brel|Johnny Hallyday|Ekseption|Massada|Fats Domino|Chuck Berry|Buddy Holly|Abbey Road|Sgt. Pepper\'s|Penny Lane|Hey Jude|Let It Be|Satisfaction|Paint It Black|Space Oddity|Like a Rolling Stone|Mrs. Robinson|Stayin\' Alive|Night Fever|Rivers of Babylon|Daddy Cool|Mamma Mia (ABBA)|Fernando|Jolene|Respect|Proud Mary|The Sound of Silence|Mr. Tambourine Man|Nights in White Satin|A Whiter Shade of Pale|Wish You Were Here|Smoke on the Water|Stairway to Heaven|Wim Kan^|Zangeres Zonder Naam|Johnny Jordaan|Tante Leen|Rita Reys|Heintje|Mieke Telkamp|Corry Brokken|Jacques Herb|Vader Abraham|Het Smurfenlied|Kinderen voor Kinderen 1|Ome Willem|Gerard Cox|Het is weer voorbij die mooie zomer|Ik ben gelukkig zonder jou|Malle Babbe|Kom van dat dak af|Pastorale|Testament (Boudewijn de Groot)|Avond (Boudewijn de Groot)'
    }
  },
  {
    key: 'gereedschap', label: 'Gereedschap & klussen', icon: '🔨', group: 'interesse',
    terms: {
      1: 'Hamer 🔨',
      2: 'Schroevendraaier 🪛|Zaag 🪚|Schroef 🔩|Spijker 📌|Tang 🔧|Ladder 🪜|Boormachine 🛠️|Meetlint 📏|Gereedschapskist 🧰|Helm ⛑️',
      3: 'Waterpas|Rolmaat|Accuboormachine|Klopboor|Stanleymes|Breekijzer|Koevoet|Moersleutel|Steeksleutel|Inbussleutel|Bankschroef|Lijmklem|Lijmpistool|Soldeerbout|Kitpistool|Plamuurmes|Schuurpapier|Verfroller|Kwast|Nijptang|Waterpomptang|Combinatietang|Werkbank|Bouwmarkt|Gamma|Praxis|Karwei|Hornbach|Bosch|Makita|Pluggen|Bout en moer|Duct tape|WD-40|Veiligheidsbril|Gehoorbeschermer|Werkhandschoenen|Kniebeschermers|Steiger|Hoogwerker|Decoupeerzaag|Cirkelzaag|Kettingzaag|Hogedrukreiniger|Compressor|Multimeter|Stofmasker|Klussen|Klusjesman|Kabelbinder|Isolatietape|Kwastjes uitwassen|Behangen|Behangtafel|Afplaktape|Muurverf|Schuurmachine|Lasapparaat|Spanband|Aanhanger|Werkkleding|Overall|Timmerman|Loodgieter|Elektricien|Stucadoor|Metselaar',
      4: 'Haakse slijper|Kolomboormachine|Afkortzaag|Tafelzaag|Lintzaag|Bovenfrees|Multitool|Momentsleutel|Popnageltang|Draadsnijder|Tapeind|Ratel|Dopsleutelset|Torx|Kruiskop|Platte kop|Leidingzoeker|Voegspijker|Troffel|Speedboor|Houtboor|Steenboor|Gatenzaag|Krimpkous|Verstekbak|Stiftsleutel|Pijpensnijder|Persfitting|Knelkoppeling|Teflontape|Kitspuit|Siliconenkit|Purschuim|Kruislijnlaser|Slagmoersleutel|Breekhamer|SDS-boor|Diamantzaag|Tegelsnijder|Tegelkruisjes|Voegmiddel|Plamuur|Gips|Stucloper|Spaanplaatschroef|Keilbout|Chemisch anker|Hollewandplug|Pluggen zetten|Kabelgoot|Wago-klem|Aardlekschakelaar|Groepenkast|Spanningzoeker'
    }
  },
  {
    key: 'houtbewerking', label: 'Houtbewerking', icon: '🪵', group: 'interesse',
    terms: {
      2: 'Hout 🪵|Plank 🪵|Timmeren 🔨|Pinokkio 🤥|Boomhut 🌳',
      3: 'Timmerman|Meubelmaker|Schaaf|Beitel|Houtlijm|Beits|Lak|Vernis|Houtsnijwerk|Vogelhuisje|Werkplaats|Eikenhout|Grenenhout|Beukenhout|Teakhout|Bamboe|Multiplex|MDF|Spaanplaat|Houtnerf|Knoest|Jaarringen|Houtkrullen|Zaagsel|Draaibank|Houtkachel|Openhaard|Klompen|Blokhut|Houtrot|Houten kist|Krukje|Houten speelgoed|Schuurpapier|Schroeven voorboren|Houtworm|Zaagbok|Hakblok|Bijl|Brandhout|Houtstapel|Steigerhout|Pallethout|Tafelpoot|Laden maken|Scharnier|Deurklink',
      4: 'Zwaluwstaartverbinding|Pen-en-gatverbinding|Deuvel|Frees|Steekbeitel|Guts|Houtrasp|Excentrische schuurmachine|Houtdraaien|Fineer|Intarsia|Lijmklemmen|Bankhaak|Japanse trekzaag|Kantschaaf|Blokschaaf|Hardhout|Zachthout|Notenhout|Mahonie|Olijfhout|Kersenhout|Esdoorn|Hout drogen|Stoombuigen|Lijnolie|Bijenwas|Houtolie|Schellak|Houtpasta|Haaks zetten|Verstekzaag|Zwaluwstaartmal|Pocket screws|Lamello|Rondhoutfrees|Slijpsteen|Wetsteen|Aanzetten van beitels|Houtsoort herkennen|Kwartiers gezaagd|Spint en kernhout|Krimpen en zwellen|Houtvochtmeter|Werkbankvloer|Stofafzuiging|Gerrit Rietveld|Rood-blauwe stoel|Zigzagstoel|Thonet-stoel'
    }
  },
  {
    key: 'formule1', label: 'Formule 1', icon: '🏎️', group: 'interesse',
    terms: {
      2: 'Raceauto 🏎️|Finishvlag 🏁|Racehelm ⛑️',
      3: 'Max Verstappen|Lewis Hamilton|Michael Schumacher|Ayrton Senna|Niki Lauda|Ferrari|Red Bull|Mercedes|McLaren|Pitstop|Pole position|Grand Prix|Circuit Zandvoort|Monaco|Silverstone|Spa-Francorchamps|Podium|Champagne spuiten|Wereldkampioen|Coureur|Safety car|Geblokte vlag|Bandenwissel|Startgrid|Kwalificatie|Olav Mol|Jos Verstappen|Pitstraat|Startlichten|Inhalen|Crash|Monza|Fernando Alonso|Charles Leclerc|Lando Norris*|Sebastian Vettel|Oranje Tribune|Snelste ronde|Regenbanden|Slicks|Monteur|Teambaas|Motorhome|Racesimulator|Formule 1-auto|Rookie',
      4: 'Bahrein|Interlagos|Suzuka|Eau Rouge|Tarzanbocht|Hugenholtzbocht|Arie Luyendijkbocht|Undercut|Overcut|Downforce|Slipstream|DRS|Kerbstone|Halo|Parc fermé|Drive-through penalty|Track limits|Grand Slam (F1)|Jochen Rindt|Jim Clark|Jackie Stewart|Alain Prost|Nigel Mansell|Mika Häkkinen|Kimi Räikkönen|Christian Horner|Toto Wolff|Adrian Newey|Bernie Ecclestone|Jan Lammers|Gijs van Lennep|24 uur van Le Mans|Pirelli|Gele vlag|Rode vlag|Virtual safety car|Formatieronde|Grid girls|Constructeurskampioenschap|Sprintrace|Budgetcap|Porpoising|Ground effect|Wind tunnel|Telemetrie|Box box!|Team radio|Hamilton-Verstappen 2021|Abu Dhabi 2021|Michael Masi|Zandvoort-kombocht|Banking|Brazilië 2016|Las Vegas Grand Prix|Singapore by night|Monaco tunnel|Rascasse|Kemmel Straight|Parabolica|Senna-S'
    }
  },
  {
    key: 'tuinieren', label: 'Tuinieren', icon: '🌷', group: 'interesse',
    terms: {
      1: 'Bloem 🌷|Worm 🪱|Bij 🐝',
      2: 'Gieter 🚿|Schep 🪏|Tulp 🌷|Zonnebloem 🌻|Tuinslang 💦|Kruiwagen 🛒|Hark 🍂|Zaadje 🌱|Moestuin 🥕|Tomaat 🍅|Aardbei 🍓|Kas 🏡|Roos 🌹|Cactus 🌵',
      3: 'Snoeischaar|Grasmaaier|Robotmaaier|Bladblazer|Heggenschaar|Compost|Mest|Potgrond|Bloembol|Keukenhof|Bloemencorso|Volkstuin|Vijver|Tuinkabouter|Schutting|Pergola|Terras|Kruidentuin|Basilicum|Rozemarijn|Lavendel|Orchidee|Geranium|Hortensia|Dahlia|Narcis|Krokus|Sneeuwklokje|Paardenbloem|Onkruid|Gazon|Bladluis|Vlinderstruik|Bijenhotel|Kamerplant|Vetplant|Monstera|Ficus|Groene vingers|Tuincentrum|Intratuin|Bloembak|Hangplant|Regenton|Snoeien|Wieden|Zaaien|Oogsten|Courgette|Pompoen|Sla|Boontjes|Aardappels poten|Frambozen|Bessenstruik|Appelboom|Fruitboom|Kerstroos|Buxus|Coniferen|Heg|Grind|Tegels wippen*|Tuinhuisje|Tuinset|Parasolvoet|Barbecue',
      4: 'Verticuteren|Stekken|Verspenen|Enten|Mulchen|Bodembedekker|Vaste plant|Eenjarige|Wisselteelt|Haagbeuk|Buxusmot|Rododendron|Clematis|Blauwe regen|Pioenroos|Kamperfoelie|Hosta|Siergras|Bemesten|Bokashi|Permacultuur|Stinzenplanten|Piet Oudolf|Kew Gardens|Floriade|Tulpenmanie|Hortus botanicus|Pluktuin|Theetuin|Rotstuin|Prairietuin|Japanse esdoorn|Magnolia|Forsythia|Toverhazelaar|Akelei|Vingerhoedskruid|Lupine|Ridderspoor|Stokroos|Vergeet-mij-nietje|Viooltje|Begonia|Fuchsia|Lobelia|Petunia|Oost-Indische kers|Slakkenkorrels|Biologisch bestrijden|Lieveheersbeestjes uitzetten|Groenbemester|Moestuinkalender|Zaaibakje|Kiemplantje|Uitgeschoten sla|Composthoop omzetten|Wormenhotel'
    }
  },
  {
    key: 'boeken', label: 'Boeken & lezen', icon: '📚', group: 'interesse',
    terms: {
      1: 'Boek 📖',
      2: 'Prentenboek 📖|Bibliotheek 📚|Jip en Janneke 👧|Rupsje Nooitgenoeg 🐛|Sprookjesboek 🧚|Voorlezen 📖|Nijntje-boekje 🐰',
      3: 'Boekenlegger|Bestseller|E-reader|Kindle|Luisterboek|Leesbril|Roman|Detective|Thriller|Gedicht|Dichter|Schrijver|Uitgeverij|Boekhandel|Kinderboekenweek|Boekenweek|Boekenbal|Leesclub|De Hobbit|In de ban van de ring|Het Achterhuis|Sherlock Holmes|Agatha Christie|Hercule Poirot|Roald Dahl|Sjakie en de chocoladefabriek|Annie M.G. Schmidt|Pippi Langkous|Astrid Lindgren|Paulus de boskabouter|Tom Poes|Kuifje|Asterix en Obelix|Donald Duck|Libelle|Margriet|Max Havelaar|Multatuli|Harry Mulisch|De Aanslag|Jan Wolkers|Gerard Reve|Het diner|Saskia Noort|De Da Vinci Code|Stephen King|J.K. Rowling|Tolkien|Shakespeare|Romeo en Julia|Don Quichot|Hamlet|Jane Austen|Charles Dickens|Oliver Twist|De kleine prins|Alice in Wonderland|Kruimeltje|Pluk van de Petteflet|Ezelsoor|Hoofdstuk|Strip|Krant|Tijdschrift|Kruiswoordpuzzel|Woordzoeker|Leesvoer|Nachtkastjesboek|Bladwijzer|Boekenkast|Boekenruil|Minibieb*',
      4: 'Het Bureau|Turks fruit|De avonden|Karakter|Nooit meer slapen|Erik of het klein insectenboek|Godfried Bomans|Oeroeg|Hella Haasse|De brief voor de koning|Tonke Dragt|Kruistocht in spijkerbroek|Thea Beckman|Paul Biegel|Toon Tellegen|Simon Vestdijk|Arendsoog|Dik Trom|Pinkeltje|Honderd jaar eenzaamheid|Oorlog en vrede|Anna Karenina|Misdaad en straf|Les Misérables|De gedaanteverwisseling|Ken Follett|De pilaren van de aarde|Elena Ferrante|Isabel Allende|Haruki Murakami|Colofon|Proloog|Epiloog|Ghostwriter|Pseudoniem|Boekenweekgeschenk|Libris Literatuur Prijs|Nobelprijs voor Literatuur|Pageturner|Stationsroman|Streekroman|Bouquetreeks|Doktersroman|Feelgood-roman|Young adult*|Graphic novel|Paperback|Gebonden editie|Eerste druk|Signeersessie|Achterflap|Recensie|Literaire thriller|Ik-verteller|Open einde|Plotwending|Cliffhanger|Trilogie|Vervolgdeel|Het smelt*|Lucas Rijneveld*|Arnon Grunberg|Connie Palmen|Marga Minco|Het bittere kruid|Anne de Vries|Jan Siebelink|Knielen op een bed violen|Tommy Wieringa|Joe Speedboot|Arthur Japin|Ilja Leonard Pfeijffer|Grand Hotel Europa'
    }
  },
  {
    key: 'kunst', label: 'Schilderen & kunst', icon: '🎨', group: 'interesse',
    terms: {
      2: 'Verf 🎨|Kwast 🖌️|Schilderij 🖼️|Museum 🏛️',
      3: 'Vincent van Gogh|Rembrandt|Johannes Vermeer|Het meisje met de parel|De Nachtwacht|Zonnebloemen|De sterrennacht|Mona Lisa|Leonardo da Vinci|Picasso|Mondriaan|Salvador Dalí|Claude Monet|Waterlelies|Michelangelo|Rijksmuseum|Van Gogh Museum|Mauritshuis|Louvre|Schildersezel|Palet|Schilderdoek|Olieverf|Waterverf|Aquarel|Acrylverf|Portret|Landschap|Stilleven|Zelfportret|Expositie|Beeldhouwer|Atelier|Galerie|Kunstenaar|Lijst|Graffiti|Banksy|De Schreeuw|Escher|Andy Warhol|Frida Kahlo|De Kus (Klimt)|Jeroen Bosch|Pieter Bruegel|Frans Hals|Een huishouden van Jan Steen|Karel Appel|Impressionisme|Bob Ross|Schetsboek|Houtskool|Pastelkrijt|Tekenles|Modeltekenen|Kunstwerk|Beeldentuin|Veiling|Vervalsing|Restaurateur|Kunstroof',
      4: 'Kubisme|Surrealisme|Pointillisme|Expressionisme|Pop-art|Abstract expressionisme|Perspectief|Penseelstreek|Clair-obscur|Gouache|Ets|Grondverf|Paletmes|Triptiek|De Stijl|Gerrit Rietveld|Kröller-Müller Museum|Stedelijk Museum|Turner|Caravaggio|Rubens|Botticelli|De geboorte van Venus|Edward Hopper|Nighthawks|Marlene Dumas|Charley Toorop|Jan Toorop|Isaac Israëls|Panorama Mesdag|Victory Boogie Woogie|Corneille|CoBrA|Kandinsky|Paul Klee|Matisse|Cézanne|Gauguin|Seurat|Degas|Renoir|Vermeer-blauw|Ultramarijn|Lapis lazuli|Vernissage|Kunstuitleen|Plein air schilderen|Natte-in-nat|Glaceren|Impasto|Sfumato|Ezel-landschap|Gulden snede in kunst|Complementaire kleuren|Kleurencirkel|Primaire kleuren|Van Goghs oor|Aardappeleters|Het melkmeisje|Het Joodse bruidje|De Staalmeesters|Anatomische les'
    }
  },
  {
    key: 'keramiek', label: 'Keramiek', icon: '🏺', group: 'interesse',
    terms: {
      2: 'Klei 🟫|Vaas 🏺|Bloempot 🪴|Mok ☕',
      3: 'Pottenbakken|Draaischijf|Glazuur|Aardewerk|Porselein|Delfts blauw|Tegeltjeswijsheid|Mozaïek|Terracotta|Theepot|Kopje en schotel|Servies|Beeldje|Scherf|Kom|Boetseren|Kleien|Tegel|Ming-vaas|Pottenbakkerij|Keramiekoven|Kleiplank|Kleirol|Handgemaakt servies|Kleiworkshop|Bord beschilderen|Barst|Lijmen|Kunstnijverheid|Keramiekmarkt|Atelier',
      4: 'Raku|Kintsugi|Engobe|Biscuitbak|Steengoed|Chamotte|Slib|Majolica|Celadon|Craquelé|Centreren|Rolletjestechniek|Duimpotje|Gietklei|Glazuurbad|Oxiden|Terra sigillata|Makkum aardewerk|Gouds plateel|De Porceleyne Fles|Wedgwood|Meissen|Lederhard|Botdroog|Stookschema|Reductiestook|Oxidatiestook|Kegeltjes (Seger)|Draaien uit de klomp|Afdraaien|Oor zetten|Kleidraad|Draaiplaat|Spons en lat|Mal (gips)|Slibgieten|Plaattechniek|Sgraffito|Inleggen (mishima)|Zoutglazuur|Houtstook|Anagama-oven|Japanse theekom|Chawan|Wabi-sabi-kom|Porseleinklei|Sinteren|Krimp na stoken|Glazuurfout|Blaasjes in glazuur'
    }
  },
  {
    key: 'sterren_vroeger', label: 'Beroemdheden van vroeger', icon: '🎞️', group: 'interesse',
    terms: {
      3: 'Marilyn Monroe|Audrey Hepburn|Elizabeth Taylor|Grace Kelly^|Sophia Loren^|Brigitte Bardot^|Charlie Chaplin|Laurel en Hardy^|James Dean^|Marlon Brando^|John Wayne^|Clint Eastwood|Sean Connery|Fred Astaire^|Prinses Diana|Koningin Juliana^|Prins Bernhard^|John F. Kennedy|Jacqueline Kennedy^|Muhammad Ali|Neil Armstrong|Twiggy^|Paul Newman^|Robert Redford^|Doris Day^|Julie Andrews^|Shirley Temple^|Sissi^|Romy Schneider^|Lassie^|Flipper^|Bonanza^|Dallas^|J.R. Ewing^|Kojak^|Columbo^|Coco Chanel|Bassie en Adriaan|Dik Voormekaar Show^|De Fabeltjeskrant|Meneer de Uil|Barend Servet^|Paulus de Boskabouter',
      4: 'Mies Bouwman|Willem Duys|Swiebertje|Pipo de Clown|Ja zuster, nee zuster|Wim Kan|Rudi Carrell|Johnny Kraaijkamp|Rijk de Gooyer|Piet Bambergen|Willem Ruis|Teddy Scholten|Ted de Braak|Een van de acht|Mini en Maxi|Snip en Snap|Ciske de Rat|Kees de jongen|Dorus|Farah Diba|Prinses Margriet|Ome Willem|Greta Garbo|Bette Davis|Humphrey Bogart|Cary Grant|Ingrid Bergman|Gene Kelly|Rita Hayworth|Jean Gabin|Alain Delon|Catherine Deneuve|Jane Fonda|Mary Quant|Yves Saint Laurent|Jacques Cousteau|Thor Heyerdahl|Kon-Tiki|Corry Brokken|Kees Brusse|Fien de la Mar|Heintje|Godfried Bomans|Fanny Blankers-Koen|Anton Geesink|Coen Moulijn|Abe Lenstra|Joop den Uyl|Willem Drees|Prinses Irene|Prins Claus|Koningin Wilhelmina|Annie M.G. Schmidt|Toon Hermans|Wim Sonneveld|Max Tailleur|Seth Gaaikema|Fred Haché|Johnny Jordaan|Lou Bandy|Wim T. Schippers|Sesamstraat met Ieniemienie|Peppi en Kokki|Stuif es in|De Stratemakeropzeeshow|Q & Q|Zeskamp|Spel zonder grenzen|Wie van de Drie|Twee voor Twaalf|Willem Ruis-show|AVRO\'s Wie-kent-kwis'
    }
  },
  {
    key: 'ai', label: 'Kunstmatige intelligentie', icon: '🤖', group: 'interesse',
    terms: {
      2: 'Robot 🤖|WALL-E 🤖',
      3: 'Kunstmatige intelligentie|Chatbot*|ChatGPT*|Spraakassistent*|Siri|Alexa*|Google Assistent*|Zelfrijdende auto|Deepfake*|Algoritme|Gezichtsherkenning|Google Translate|Robotarm|R2-D2|C-3PO|Spraakherkenning|Smart home*|The Terminator|The Matrix|Robotstofzuiger|Schaakcomputer|Vertaalapp*|Slimme camera*|Filmpjes van AI*|Nepnieuws',
      4: 'Prompt|Neuraal netwerk|Machine learning|Large language model|Hallucinatie (AI)|Turingtest|Alan Turing|Deep Blue|AlphaGo|OpenAI|Nvidia|GPU|Midjourney|DALL-E|Sam Altman|AI-agent|Trainingsdata|Tokens|Copilot|Gemini|Claude|Humanoïde robot|Boston Dynamics|HAL 9000|Ex Machina|Black Mirror|Singulariteit|Superintelligentie|AI-verordening|Spraakklonen|Text-to-speech|ElevenLabs|Beeldgenerator|Fine-tunen|Reinforcement learning|Deep learning|Transformer|Embedding|Vectordatabase|RAG|Context window|Systeemprompt|Jailbreak|Benchmark|Overfitting|Bias in AI|Uitlegbare AI|Computer vision|Objectherkenning|Aanbevelingsalgoritme|Recommendation engine|Chatbot op de klantenservice|Vibe coding*|Agentic workflow|n8n-workflow|Automatisering|Robotic process automation|Data labelen|Synthetische data'
    }
  },
  {
    key: 'games', label: 'Games', icon: '🎮', group: 'interesse',
    terms: {
      2: 'Super Mario 🍄|Pokémon ⚡|Minecraft ⛏️|Uno 🃏|Memory 🧠|Controller 🎮',
      3: 'Luigi|Pac-Man|Tetris|Pikachu|Fortnite*|Sonic|Zelda|Donkey Kong|Mario Kart|Call of Duty~|FIFA-game|GTA~|The Sims|Angry Birds|Candy Crush~|Wii~|PlayStation|Xbox|Nintendo Switch|Game Boy~|Joystick|Gamer|Level|Game over|Highscore|Eindbaas|Extra leven|Speelhal~|Flipperkast~|Pong~|Space Invaders~|Wordfeud~|Monopoly|Mens-erger-je-niet|Scrabble|Stratego|Kolonisten van Catan~|Schaken|Dammen|Twister|Pictionary|Cluedo|Rummikub|Yahtzee|Ganzenbord|Kwartet|Pesten (kaartspel)|Klaverjassen~|Solitaire~|Mijnenveger~|Snake (Nokia)~|Wii Sports~|Guitar Hero~|SingStar~|Just Dance|Tamagotchi~|Roblox*|Among Us*',
      4: 'World of Warcraft|League of Legends|Counter-Strike|Halo|Doom|Half-Life|The Witcher|Elden Ring|Dark Souls|Skyrim|Red Dead Redemption|The Last of Us|God of War|Cyberpunk 2077|Portal|Fall Guys|Overwatch|StarCraft|Age of Empires|SimCity|RollerCoaster Tycoon|Baldur\'s Gate|Speedrun|Lootbox|Battle royale|Respawn|Lag|Noob|Easter egg|Esports|Twitch|Steam|Retrogaming|Unreal Engine|Unity|Pixel art|Open wereld|NPC|Side quest|Skill tree|DLC|Patch|Day one patch|Rage quit|Achievement|Save point|Checkpoint|Cheatcode|Konami-code|Konami|Sega|Atari|Commodore 64|Amiga|MS-DOS-games|Prince of Persia|Lemmings|Monkey Island|Command & Conquer|Diablo|Civilization|Minecraft-creeper|Zelda Breath of the Wild|Animal Crossing|Stardew Valley|Hades|Baldur\'s Gate 3|Hollow Knight|Celeste|Steam Deck|Game Pass|VR-bril|Meta Quest'
    }
  },
  {
    key: 'computers', label: 'Computers & netwerk', icon: '🖥️', group: 'interesse',
    terms: {
      2: 'Computermuis 🖱️|Toetsenbord ⌨️|Laptop 💻',
      3: 'Beeldscherm|Printer|Scanner|Router|Wifi-wachtwoord|Modem|Netwerkkabel|Usb-poort|Harde schijf|Virus|Virusscanner|Hacker|Spam|Phishing|E-mail|Bijlage|Downloaden|Uploaden|Opslaan|Bureaublad|Icoon|Map|Bestand|Windows|Mac|Linux|Excel|Word|PowerPoint|Zoekmachine|Website|Browser|Wikipedia|Opnieuw opstarten|Ctrl-Alt-Delete|Kopiëren en plakken|Update|Blauw scherm|Back-up|Webcam|Headset|Gaming-pc|Processor|Werkgeheugen|Moederbord|Videokaart|Glasvezel|Wifi-versterker|Hotspot|Megabyte|Gigabyte|Pixel|Inloggen|Programmeren|Bug|Floppy disk|Cd-rom|Wachtwoord vergeten|Helpdesk|Heb je hem al aan en uit gezet?|Captcha|Cookies|Spamfilter|Prullenbak legen|Screenshot|Muismat|Kabelsalade|Stekkerdoos',
      4: 'IP-adres|DNS|Firewall|VPN|Netwerkswitch|Patchkabel|Mesh-wifi|Ethernet|Subnet|DHCP|Server|Serverrack|NAS|Raspberry Pi|Arduino|Terminal|Command line|Python|JavaScript|HTML|SQL|Git|Docker|Kubernetes|API|Broncode|Compileren|Debuggen|Stack Overflow|Ransomware|DDoS-aanval|SSD|RAID|BIOS|Overklokken|Koelpasta|Waterkoeling|Thunderbolt|USB-C|Latency|Bandbreedte|Pakketverlies|Traceroute|Wireshark|Cat6-kabel|Port forwarding|MAC-adres|Localhost|404-foutmelding|Wachtwoordmanager|Home Assistant|Pi-hole|Proxmox|Virtuele machine|Homelab|PoE-switch|Access point|VLAN|IPv6|Ping|Uptime|Datalek|Zero-day|Penetratietest|SSH|HTTPS|SSL-certificaat|Load balancer|CDN|Cloudflare|AWS|Azure|Google Cloud|Firebase|GitHub|Pull request|Merge conflict|Commit|Open source|Linux-pinguïn Tux|Sudo|Blue team|Red team'
    }
  },

  // ───────────────────────── KINDEREN ─────────────────────────
  {
    key: 'tekenen', label: 'Tekenen & kleuren', icon: '🖍️', group: 'kids',
    terms: {
      1: 'Potlood ✏️|Kleurpotlood 🖍️|Papier 📄|Verf 🎨|Kwast 🖌️|Hartje ❤️|Sterretje ⭐|Huisje 🏠|Schaar ✂️|Rood 🔴|Blauw 🔵|Geel 🟡|Groen 🟢|Paars 🟣|Roze 🩷|Oranje 🟠|Zwart ⚫|Wit ⚪|Bruin 🟤',
      2: 'Gum 🧽|Puntenslijper ✏️|Kleurplaat 🖍️|Stoepkrijt 🖍️|Vingerverf 🖐️|Glitters ✨|Stickers ⭐|Tekening 🖼️|Knutselen ✂️|Lijmstift 🧴|Stift 🖊️|Mannetje tekenen 🧍|Zon tekenen ☀️|Regenboog kleuren 🌈|Kleuren mengen 🎨|Waskrijt 🖍️|Prikken en knippen ✂️|Strijkkralen 🔴'
    }
  },
  {
    key: 'rekenen', label: 'Tellen & rekenen', icon: '🔢', group: 'kids',
    terms: {
      1: 'Eén 1️⃣|Twee 2️⃣|Drie 3️⃣|Vier 4️⃣|Vijf 5️⃣|Dobbelsteen 🎲|Rondje ⚪',
      2: 'Zes 6️⃣|Zeven 7️⃣|Acht 8️⃣|Negen 9️⃣|Tien 🔟|Plus ➕|Min ➖|Vierkant 🟦|Driehoek 🔺|Ster ⭐|Ruit 🔷|Tellen 🔢|Klok 🕐|Telraam 🧮|Liniaal 📏|Meer en minder ⚖️|Groot en klein 🐘|Half 🌗|Verdubbelen ✌️'
    }
  },
  {
    key: 'speelgoed', label: 'Speelgoed', icon: '🧸', group: 'kids',
    terms: {
      1: 'Knuffelbeer 🧸|Pop 🎎|Puzzel 🧩|Schommel 🌳|Glijbaan 🛝|Trampoline 🤸|Step 🛴|Vlieger 🪁|Jojo 🪀|Zandbak 🏖️|Emmertje en schepje 🪣|Speelgoedauto 🚗',
      2: 'Barbie 👱‍♀️|Playmobil 🧍|Poppenhuis 🏠|Speelgoedkeukentje 🍳|Knikkers 🔵|Springtouw 🪢|Hoepel ⭕|Bellenblaas 🫧|Waterpistool 💦|Toverstaf 🪄|Prinsessenjurk 👗|Verkleedkleren 🎭|Kasteel 🏰|Eenhoorn-knuffel 🦄|Hobbelpaard 🐴|Kiekeboe 🙈|Verstoppertje 🙈|Tikkertje 🏃|Kaartspel 🃏|Speeltuin 🛝|Kinderfiets 🚲|Loopfiets 🚲|Poppenwagen 👶'
    }
  },
  {
    key: 'stitch', label: 'Lilo & Stitch', icon: '💙', group: 'kids',
    terms: {
      2: 'Stitch 💙|Lilo 👧|Hawaï 🌺|Surfen 🏄|Ruimteschip 🛸|Alien 👽|Ohana betekent familie 👨‍👩‍👧|Nani 👩|Jumba 👾|Pleakley 👽|Hula-dansen 💃|Blauwe oren 👂|Zandstrand 🏝️',
      3: 'Experiment 626|Elvis Presley (Lilo\'s held)|Ukelele|Scrump (Lilo\'s pop)'
    }
  },
  {
    key: 'frozen', label: 'Frozen', icon: '❄️', group: 'kids',
    terms: {
      2: 'Elsa ❄️|Anna 👸|Olaf ☃️|Sven 🦌|Kristoff 🧔|Prins Hans 🤴|Arendelle 🏰|IJspaleis 🏰|Sneeuwpop ☃️|Laat het los 🎶|Toverkracht ✨|Koningin 👑|Wortelneus 🥕|Trollen 🪨|Rendier 🦌|Schaatsen ⛸️|Sneeuwvlok ❄️|Zusjes 👭|IJskoud 🥶'
    }
  },
  {
    key: 'dikkiedik', label: 'Dikkie Dik', icon: '🐱', group: 'kids',
    terms: {
      1: 'Dikkie Dik 🐱|Kat 🐈|Kattenmand 🧺|Visje 🐟|Muisje 🐭|Melk 🥛|Bolletje wol 🧶|Slapen 😴|Vogeltje 🐦|Pootjes 🐾|Miauw 🐱|Staart 🐈|Snorharen 🐱',
      2: 'Rode kater 🐈|Krabpaal 🐾|Vensterbank 🪟|Brokjes 🥣|Spinnen 😻|Kattenluik 🚪|Muizenhol 🕳️|Op de kast klimmen 🐈'
    }
  },
  {
    key: 'familie', label: 'Familie', icon: '👨‍👩‍👧', group: 'kids',
    terms: {
      1: 'Mama 👩|Papa 👨|Opa 👴|Oma 👵|Baby 👶|Broer 👦|Zus 👧|Knuffelen 🤗|Kusje 😘',
      2: 'Tante 👩|Oom 👨|Neef 👦|Nicht 👧|Verjaardag 🎂|Logeren 🛏️|Familiefoto 📸|Tweeling 👯|Samen eten 🍽️|Kinderfeestje 🎈'
    },
    // Hier worden tijdens het spel ook de namen van de spelers aan toegevoegd.
    dynamicPlayers: true
  },
  {
    key: 'dieren', label: 'Dieren', icon: '🐶', group: 'kids',
    terms: {
      1: 'Hond 🐶|Kat 🐱|Koe 🐮|Paard 🐴|Varken 🐷|Schaap 🐑|Kip 🐔|Eend 🦆|Vis 🐟|Vogel 🐦|Konijn 🐰|Muis 🐭|Olifant 🐘|Leeuw 🦁|Aap 🐒|Giraffe 🦒|Beer 🐻|Kikker 🐸|Slang 🐍|Vlinder 🦋|Bij 🐝|Lieveheersbeestje 🐞|Slak 🐌|Uil 🦉|Haai 🦈|Walvis 🐳|Dolfijn 🐬|Krokodil 🐊|Zebra 🦓|Pinguïn 🐧|IJsbeer 🐻‍❄️|Panda 🐼|Tijger 🐯|Egel 🦔|Eekhoorn 🐿️|Hert 🦌|Vos 🦊|Wolf 🐺|Kangoeroe 🦘|Nijlpaard 🦛|Neushoorn 🦏|Kameel 🐫|Octopus 🐙|Krab 🦀|Spin 🕷️|Mier 🐜|Dinosaurus 🦖|Papegaai 🦜|Flamingo 🦩|Zeehond 🦭|Hamster 🐹',
      2: 'Cavia 🐹|Koala 🐨|Luiaard 🦥|Pauw 🦚|Zwaan 🦢|Kwal 🪼|Zeepaardje 🐴|Zeester ⭐|Vleermuis 🦇|Lama 🦙|Ezel 🫏|Geit 🐐|Mol 🕳️|Ooievaar 🦩|Gorilla 🦍|Bever 🦫|Wasbeer 🦝|Stinkdier 🦨|Pelikaan 🐦|Struisvogel 🐦|Kreeft 🦞|Garnaal 🦐|Rups 🐛|Libelle 🪰|Sprinkhaan 🦗|Kalkoen 🦃|Haan 🐓|Kuiken 🐤|Puppy 🐶|Kitten 🐱|Kikkervisje 🐸|T-rex 🦖|Kinderboerderij 🐐|Dierentuin 🦁|Aquarium 🐠'
    }
  },
  {
    key: 'autootjes', label: 'Autootjes', icon: '🚗', group: 'kids',
    terms: {
      1: 'Auto 🚗|Brandweerauto 🚒|Politieauto 🚓|Ambulance 🚑|Bus 🚌|Vrachtwagen 🚚|Tractor 🚜|Trein 🚂|Helikopter 🚁|Motor 🏍️|Raceauto 🏎️|Kraan 🏗️|Vuilniswagen 🚛|Taxi 🚕|Wiel 🛞|Stoplicht 🚦|Toet toet 📯|Graafmachine 🚜',
      2: 'Bliksem McQueen ⚡|Takel 🚛|Racebaan 🏁|Sirene 🚨|Stuur 🛞|Autosleutel 🔑|Parkeren 🅿️|Rotonde 🔄|Zebrapad 🦓|Benzinepomp ⛽|Garage 🏠|Cementwagen 🚛|Takelwagen 🚛|Bulldozer 🚜|Monstertruck 🛻|Kiepwagen 🚚|Wasstraat 🫧|Autostoeltje 💺|Verkeersbord 🛑|Tunnel 🚇|Brug 🌉'
    }
  },
  {
    key: 'schildpadden', label: 'Schildpadden', icon: '🐢', group: 'kids',
    terms: {
      1: 'Schildpad 🐢|Schild 🛡️|Zee 🌊|Ei 🥚|Zeeschildpad 🐢|Zand 🏖️|Langzaam 🐌',
      2: 'Schildpadjes uit het ei 🐣|Landschildpad 🐢|Waterschildpad 🐢|Haas en schildpad 🐇|Sla eten 🥬|In je schild kruipen 🐢|Koraal 🪸|Zwemmen in zee 🌊|Crush uit Nemo 🐢',
      3: 'Teenage Mutant Ninja Turtles|Galápagos-reuzenschildpad|Bijtschildpad'
    }
  },
  {
    key: 'zwemmen', label: 'Zwemmen', icon: '🏊', group: 'kids',
    terms: {
      1: 'Zwembad 🏊|Zwembandjes 🦺|Badpak 🩱|Zwembroek 🩳|Duiken 🤿|Waterglijbaan 🛝|Spetteren 💦|Bubbels blazen 🫧|Badeend 🦆|Golf 🌊|Handdoek 🧺',
      2: 'Zwemdiploma 🏅|Duikbril 🥽|Badmuts 🧢|Zwemles 🏊|Drijven 🛟|Onderwater 🐠|Pierenbadje 💧|Springplank 🤸|Opblaasbeest 🦩|Schoolslag 🐸|Rugslag 🏊|Snorkel 🤿|Zwemband 🛟|Bommetje! 💥'
    }
  },
  {
    key: 'bouwen', label: 'Bouwen', icon: '🧱', group: 'kids',
    terms: {
      1: 'Blokken 🧱|Toren bouwen 🗼|Lego 🧱|Duplo 🧱|Zandkasteel 🏖️|Huis 🏠|Brug 🌉|Bouwvakker 👷|Kasteel 🏰|Omgooien 💥',
      2: 'Bob de Bouwer 👷|Bouwplaats 🚧|Cement 🪣|Stenen 🧱|Muur 🧱|Dak 🏠|Magneetblokken 🧲|Houten treinbaan 🛤️|Bouwtekening 📐|Kruiwagen 🛒|Graven 🪏|Hijskraan 🏗️'
    }
  },
  {
    key: 'sprookjes', label: 'Sprookjes & prinsessen', icon: '🧚', group: 'kids',
    terms: {
      1: 'Prinses 👸|Prins 🤴|Draak 🐉|Kroon 👑|Heks 🧙‍♀️|Fee 🧚',
      2: 'Eenhoorn 🦄|Toverstaf 🪄|Roodkapje 🧺|Assepoester 👠|Sneeuwwitje 🍎|De zeven dwergen ⛏️|Doornroosje 🌹|Rapunzel 👱‍♀️|Zeemeermin 🧜‍♀️|Hans en Grietje 🍬|Pinokkio 🤥|Peter Pan 🧚|Tinkelbel ✨|Sprookjesbos 🌳|Kabouter 🍄|Reus 🧌|Toverspreuk ✨|Kikkerkoning 🐸|Belle en het Beest 🌹|Geest uit de lamp 🧞|Vaiana 🌊|Glazen muiltje 👠|Betoverd kasteel 🏰|Langnek 🦒'
    }
  },
  {
    key: 'kindertv', label: 'Kinder-tv', icon: '📺', group: 'kids',
    terms: {
      1: 'Nijntje 🐰|Peppa Pig 🐷|Bumba 🤡|Paw Patrol 🐶|Elmo 🔴|Koekiemonster 🍪',
      2: 'Bluey 🐕|Woezel en Pip 🐶|Dribbel 🐶|Thomas de Trein 🚂|Teletubbies 📺|Brandweerman Sam 🚒|Bing 🐰|Masha en de beer 🐻|Pino 🐦|Kikker en zijn vriendjes 🐸|Sinterklaasjournaal 🎁|K3 🎤|Pieter Post 📮|Nijntje in de speeltuin 🛝|Paw Patrol Chase 🚓|Peppa\'s broertje George 🦖|Rubble 🚧|Juf Roos 🌹'
    }
  }
];

// Extra thema's komen achter de algemene thema's; op niveau 4 hoort het deel na '=' bij de hulpjes
const zonderHulp = src => src.split('|').map(x => x.split('=')[0]).join('|');
const extra = EXTRA_THEMES.map(({ key, label, icon, weight, ...lv }) => ({
  key, label, icon, weight, group: 'algemeen',
  terms: Object.fromEntries([1, 2, 3, 4].filter(l => lv[l]).map(l => [l, l === 4 ? zonderHulp(lv[l]) : lv[l]]))
}));
for (const c of BASE) for (const [l, src] of Object.entries(EXTRA_TERMS[c.key] || {})) c.terms[l] = (c.terms[l] ? c.terms[l] + '|' : '') + src;
const last = BASE.map(c => c.group).lastIndexOf('algemeen') + 1;
export const CATEGORIES = [...BASE.slice(0, last), ...extra, ...BASE.slice(last)];

export const GROUP_LABELS = {
  algemeen: 'Algemene thema\'s',
  interesse: 'Interesses',
  kids: 'Voor de kinderen'
};
