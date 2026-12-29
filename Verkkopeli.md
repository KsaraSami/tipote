# Tipote lähiverkossa

1. Yhdistä tietokone ja pelaajien puhelimet samaan luotettuun kotiverkkoon. Tietokone voi olla kytketty reitittimeen myös kaapelilla.
2. Avaa tietokoneella Verkkopeli.cmd. Jätä ikkuna auki. Jos selain ei aukea, avaa http://127.0.0.1:3789/ tietokoneella.
3. Valitse Verkkopeli, kirjoita nimimerkkisi ja valitse Luo huone. Huoneen luoja on yksi pelaajista.
4. Näytä huoneessa näkyvä osoite kavereille. He avaavat sen puhelimen selaimessa ja liittyvät omilla nimimerkeillään. Osoitteen lopussa oleva kuusinumeroinen koodi täytetään automaattisesti. Myös palvelinikkunan Pelaajat-osoite toimii, kun koodin kirjoittaa erikseen.
5. Kun kaikki 2–6 pelaajaa näkyvät listassa, huoneen luoja valitsee Aloita peli.

Kaikki valitsevat omat holdem-korttinsa samaan aikaan. Tikki pelataan vuorotellen. Tikin ja tulosruutujen jälkeen peli jatkuu, kun kaikki ovat painaneet jatkopainiketta.

Pidä pelivälilehti auki. Yhteys palautuu lyhyen katkon jälkeen, jos sama sivu pysyy auki. Päivitys tai sivun sulkeminen hukkaa pelaajapaikan. Jos joku on poissa yli kolme minuuttia, käynnissä oleva huone sulkeutuu. Peliä ei tallenneta. Avaa pelin valikko huoneen sulkemista varten. Palvelin sammuu näppäimillä Ctrl+C palvelinikkunassa.

## Jos puhelin ei saa yhteyttä

Tarkista, että puhelin on samassa verkossa ja ettei kyseessä ole eristetty vierasverkko. Käytä kutsulinkin http-alkuista osoitetta. Windowsin palomuuri voi pyytää Node.js:lle lupaa yksityisessä verkossa. Älä avaa porttia internetiin. Peli toimii lähiverkossa salaamattomalla HTTP-yhteydellä. Linkin saaneet voivat ladata myös henkilökuvia sisältävän korttipakan.

Paikallispeli toimii edelleen avaamalla Tipote.html suoraan. Palvelin tarvitsee Node.js:n. Tämän tietokoneen asennuksessa se on jo mukana.
