# Tipote

[Pelaa Tipotea selaimessa](https://tipote-kuokkala.growingmeringue2048.chatgpt.site/)

Tipote on 2–6 pelaajan korttipeli. Valitse seitsemästä kortista kaksi holdemiin ja käytä muut viisi tikkiin ja pokeriin. Tavoitteena on päättää kierros tasan viiteen pisteeseen. Tarkemmat säännöt löytyvät pelin päävalikosta.

## Pelaaminen puhelimella

Valitse **Verkkopeli**, anna nimimerkki ja luo huone. Lähetä kutsulinkki kavereille tai kerro kuusinumeroinen huonekoodi. Pidä pelisivu auki koko pelin ajan. Sivun päivittäminen katkaisee pelaajayhteyden.

**Uusi peli** käynnistää paikallisen pelin tietokonevastustajia vastaan tai samalla laitteella vuorotellen.

## Kehitys

Tarvitset Node.js:n ja npm:n. Aja projektin juuressa

```sh
npm ci
npm test
npm run build
```

Avaa syntynyt `Tipote.html` selaimessa. `Olohuone.html` on erillinen 3D-huoneen esikatselu. [Lähiverkkopelin ohje](Verkkopeli.md) koskee omalla koneella ajettavaa palvelinta.

## Lähdekoodi

- `engine.js` sisältää jaon, lailliset siirrot, käsien vertailun ja pisteytyksen.
- `play.js`, `index.html` ja `style.css` toteuttavat käyttöliittymän.
- `room.js` piirtää olohuoneen, pelaajat ja animaatiot Three.js:llä.
- `deck.js`, `portraits.js` ja `sfx.js` sisältävät korttipakan, pikselimuotokuvat ja pelin äänet.
- `network.js` ja `server.cjs` hoitavat verkkopelin.
- `cloud/` sisältää pilvipalvelimen ja tietokannan skeeman.

Pilviversion saa koottua komennolla `npm run build:cloud`. Tuloksena on Worker-moduuli `dist/server/index.js` sekä tietokantamigraatiot `dist/drizzle/`. Palvelin tarvitsee D1-tietokannan nimellä `DB`. GitHubiin lähetetyt muutokset eivät päivity automaattisesti julkaistuun peliin.

Korttipakka sisältää henkilökuvia. Julkinen lähdekoodi ei itsessään anna lupaa kuvien uudelleenkäyttöön.
