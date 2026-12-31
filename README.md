[![Discord](https://img.shields.io/discord/832296913695932428?color=informational&logo=discord&logoColor=white)](https://discord.gg/dcscS5gvFw)
[![NPM](https://img.shields.io/npm/v/night-api?color=crimson&logo=npm)](https://www.npmjs.com/package/night-api)
[![Download](https://img.shields.io/npm/dt/night-api)](https://www.npmjs.com/package/night-api)

# Night-API

Module officiel pour [Night-API](https://night-api.com) : blagues, images (animaux, SFW, NSFW), QR codes, captchas,
infos IP, serveurs de jeux, ASCII art, disquettes… Typé (TypeScript), sans dépendance.

📚 Documentation complète (routes HTTP + module au même endroit) : **https://night-api.com/docs**

## Installation

```sh
npm install night-api
```

Node.js **18+** requis (utilise `fetch` natif).

## Démarrage

```js
// ESM / TypeScript
import { NightAPI } from 'night-api';
// CommonJS
const { NightAPI } = require('night-api');

const api = new NightAPI(process.env.NIGHT_API_KEY); // clé disponible sur https://night-api.com/dashboard
```

Options :

```js
new NightAPI(key, {
  baseUrl: 'https://api.night-api.com', // défaut
  timeout: 15000,       // ms
  retries: 1,           // nouvelle tentative automatique après un 429
  throwOnError: false,  // true : les erreurs rejettent la promesse (NightAPIError)
});
```

## Exemples

```js
await api.jokes.random({ disallow: ['dark', 'limit'] });
await api.jokes.byCategory('dev');
await api.jokes.byID(44);

await api.animals.dog();        // image aléatoire
await api.animals.cat(12);      // image précise
await api.animals.random();     // n'importe quel animal
await api.animals.types();      // liste à jour + nombre d'images
await api.animals.exists('capybara'); // true si le type existe sur l'API en ce moment
await api.animals.get('capybara', { count: 5, orientation: 'portrait', minWidth: 1080 }); // tableau de 5 images
await api.fun.byID('truth', 12); // un texte précis
await api.animals.get('capybara'); // n'importe quel type de la liste, même sans raccourci

await api.sfw.coffee();
await api.nsfw.neko();          // 18+

const qr = await api.qrcode.generate({ text: 'https://night-api.com', size: 500 });
fs.writeFileSync('qr.png', Buffer.from(qr.content.data));
await api.qrcode.read(fs.readFileSync('qr.png')); // { type: 'link', target: '…' }

const { content } = await api.captcha.generate(6); // content.code, content.image

await api.utils.ipinfo('8.8.8.8');
await api.utils.textToAscii('Night');
await api.games.minecraft('mc.hypixel.net');

await api.fun.disquette({ lang: 'fr' });
await api.fun.tictactoe(['X', 'X', '', '', 'O', '', '', '', '']);

// Nouveau en 2.1
await api.jokes.random({ lang: 'en' });            // blagues dans d'autres langues
await api.fun.truth({ lang: 'fr', type: 'pg13' });  // action ou vérité
await api.fun.dare();
await api.fun.wouldYouRather();                    // « tu préfères… »
await api.fun.neverHaveIEver();
await api.fun.quiz();                               // { question, answer, choices, difficulty }
await api.fun.fact();                               // le saviez-vous ?
await api.fun.quote();
await api.fun.riddle();
await api.fun.word({ type: 'medium' });             // pendu, motus…
await api.fun.categories();                         // ce qui est disponible, par langue
await api.data.countries('fr');                     // tous les pays
await api.data.country('FR');
await api.images.catalog();                         // toutes les catégories d'images
await api.images.get('wallpapers', 'nature');       // dogs, food, nature, places, objects, vehicles, wallpapers, space, art, memes, reactions

await api.verify(); // true si la clé est valide
```

Toutes les méthodes renvoient `{ status, content }`, comme l'API.

### Images pour bots, serveurs de jeu, notifications (2.2)

```js
const { writeFileSync } = require('node:fs');

// Les générateurs renvoient directement un Buffer
writeFileSync('welcome.png', await api.generate.welcome({ username: 'Max', title: 'Bienvenue', theme: 'christmas' }));
writeFileSync('server.png', await api.games.banner('minecraft', 'mc.hypixel.net', { theme: 'aurora' }));

await api.games.history('minecraft', 'mc.hypixel.net');
await api.tools.convert('[{"a":1}]', 'json', 'csv');
await api.notifications.create({ channel: 'UC_x5XG1OV2P6uZZ5FSM9Ttw', webhookUrl: 'https://discord.com/api/webhooks/...' });
```

## Migration depuis la v1

- Aucune méthode n'a été supprimée ; `jokes.byType` existe en alias de `byCategory`.
- La clé n'est plus vérifiée automatiquement dans le constructeur (ça faisait planter le process en cas de clé invalide) : utilisez `await api.verify()`.
- `axios` n'est plus une dépendance : Node 18 minimum.
- Nouveautés : `animals.random()`, `animals.types()`, `animals.koala()`, `nsfw.byID()`, `utils.*`, `fun.*`, options `retries` / `throwOnError`, types TypeScript complets.

## Tests

```sh
NIGHT_API_KEY=xxx npm test
```

## Licence

MIT — Night Group
