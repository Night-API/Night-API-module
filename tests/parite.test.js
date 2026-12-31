// Le module doit savoir appeler TOUTES les routes de l'API, avec toutes leurs options (tests/api-routes.json, mis à jour par npm run update-api)
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { NightAPI } = require('../lib');
const ROUTES = require('./api-routes.json');

/** Mêmes données par une autre route, déjà couverte */
const ALIAS = {
  'GET /jokes': 'GET /jokes/random', 'GET /images/animals': 'GET /images/animals/random', 'GET /images/sfw': 'GET /images/sfw/random', 'GET /images/nsfw': 'GET /images/nsfw/random',
  'GET /images/memes': 'GET /images/{category}', 'GET /images/reactions': 'GET /images/{category}', 'GET /images/{category}/random': 'GET /images/{category}', 'GET /web/link-check': 'POST /web/link-check',
};
for (const c of ['memes', 'reactions']) for (const s of ['random', 'types', '{type}', '{type}/{id}']) ALIAS[`GET /images/${c}/${s}`] = s === 'random' ? 'GET /images/{category}' : `GET /images/{category}/${s}`;
/** Options sans intérêt dans un module Node : `redirect` renvoie le navigateur vers l'image */
const IGNORED = new Set(['redirect']);

const calls = (api) => {
  const img = Buffer.from('image'), place = { city: 'Paris', country: 'FR', lat: 1, lon: 2, lang: 'fr' }, pick = { count: 2, orientation: 'landscape', minWidth: 100 }, text = { lang: 'fr', nsfw: false, type: 'pg' };
  return [
    api.verify(), api.jokes.random({ disallow: 'dark', lang: 'fr' }), api.jokes.byCategory('dev', { lang: 'fr' }), api.jokes.byID(1),
    ...['animals', 'sfw', 'nsfw'].flatMap((k) => [api[k].random(pick), api[k].types(), api[k].get('cat', pick), api[k].get('cat', 1)]),
    api.images.catalog(), api.images.get('space', undefined, pick), api.images.types('space'), api.images.get('space', 'nebula', pick), api.images.get('space', 'nebula', 1),
    api.captcha.generate(), api.qrcode.generate({ text: 'a' }), api.qrcode.read(img), api.utils.imageToAscii(img), api.utils.textToAscii('a'), api.utils.asciiFonts(), api.utils.ipinfo('1.1.1.1'),
    api.games.types(), api.games.get('rust', 'a.fr'), api.games.history('rust', 'a.fr', 24), api.games.banner('rust', 'a.fr', { theme: 'night', pattern: 'dots', accent: '#fff', lang: 'fr' }),
    api.fun.disquette({ lang: 'fr', spicy: false }), api.fun.disquetteByID(1), api.fun.tictactoe(Array(9).fill('')), api.fun.categories(), api.fun.truth(text), api.fun.byID('truth', 1),
    api.data.countries('fr'), api.data.country('FR', 'fr'), api.data.weather({ ...place, days: 2 }), api.data.time({ ...place, timezone: 'Europe/Paris' }), api.data.cities('a', { country: 'FR', limit: 1 }), api.data.postalCode('94230'),
    api.data.holidays('FR', { year: 2027, region: 'x', lang: 'fr' }), api.data.currencies(), api.data.convert(1, 'EUR', 'USD'), api.data.freeGames({ platform: 'pc', limit: 1 }), api.data.gameDeals({ title: 'a', maxPrice: 1, minDiscount: 1, store: 'steam', limit: 1 }),
    api.data.airports('a', { country: 'FR', limit: 1 }), api.data.earthquakes({ period: 'day', minMagnitude: 1, limit: 1 }), api.data.product('1', 'fr'), api.data.book('1'), api.data.companies('a', 1), api.data.wikipedia('a', 'fr'),
    api.generate.styles(), api.generate.welcome({ username: 'a' }), api.generate.rank({ username: 'a', level: 1, xp: 1, xpMax: 2 }), api.generate.quote({ text: 'a' }), api.generate.meme({ image: img }), api.generate.avatar(img, 'circle'), api.generate.og({ title: 'a' }),
    api.generate.birthday({ username: 'a' }), api.generate.countdown({ title: 'a', date: new Date(0) }), api.generate.chart({ values: [1] }), api.generate.weather({ city: 'a' }), api.generate.leaderboard({ entries: [{ name: 'a', value: 1, avatar: img }] }), api.generate.convert(img),
    api.tools.uuid(1), api.tools.password({ length: 9, count: 1, symbols: true, digits: true, uppercase: true }), api.tools.hash('a'), api.tools.base64('a'), api.tools.color('#fff'), api.tools.convert('{}', 'json', 'yaml'),
    api.notifications.latest('youtube', '@a'), api.notifications.list(), api.notifications.create({ channel: '@a', webhookUrl: 'https://a.fr', message: 'a' }), api.notifications.test(1), api.notifications.delete(1),
    api.ai.moderate('a'), api.ai.sentiment('a'), api.ai.classify('a', ['b'], 'c'), api.ai.translate('a', 'en'), api.ai.summarize('a', { lang: 'fr', sentences: 1 }), api.ai.correct('a'), api.ai.keywords('a', 1), api.ai.moderateImage(img, 0.5), api.ai.classifyImage(img, ['a']), api.ai.describeImage(img, 'fr'),
    api.web.checkLinks('a'), api.web.linkPreview('https://a.fr'), api.web.dns('a.fr'), api.web.checkEmail('a@a.fr'), api.web.language('a'), api.web.checkIp('1.1.1.1'), api.web.checkPassword('a'), api.web.checkPasswordHash('a'.repeat(40)), api.web.mac('a'), api.web.exploitedVulnerabilities({ q: 'a', ransomware: true, limit: 1 }), api.web.cve('CVE-1'),
  ];
};

test('parité avec l’API : chaque route et chaque option', async (t) => {
  const seen = [];
  t.mock.method(globalThis, 'fetch', async (u, o) => { const url = new URL(u); seen.push({ m: o.method, p: url.pathname, keys: [...url.searchParams.keys(), ...Object.keys(o.body ? JSON.parse(o.body) : {})] }); return new Response('{"status":200,"content":{}}', { headers: { 'content-type': 'application/json' } }); });
  await Promise.allSettled(calls(new NightAPI('cle-de-test')));

  // la route la plus précise gagne : /images/animals/types avant /images/{category}/{type}
  const routes = Object.keys(ROUTES).map((r) => { const [m, p] = r.split(' '); return { r, m, holes: (p.match(/{/g) ?? []).length, re: new RegExp(`^${p.replace(/[.]/g, '\\.').replace(/{\w+}/g, '[^/]+')}$`) }; }).sort((a, b) => a.holes - b.holes);
  const used = new Map(), unknown = [];
  for (const c of seen) {
    const hit = routes.find((x) => x.m === c.m && x.re.test(c.p));
    if (!hit) { unknown.push(`${c.m} ${c.p}`); continue; }
    used.set(hit.r, new Set([...(used.get(hit.r) ?? []), ...c.keys]));
  }
  assert.deepEqual(unknown, [], 'le module appelle des routes qui n’existent pas');

  const covered = (r) => used.has(r) || (ALIAS[r] && used.has(ALIAS[r])) || (r.startsWith('GET ') && used.has(r.replace('GET ', 'POST ')));
  assert.deepEqual(Object.keys(ROUTES).filter((r) => !covered(r)), [], 'routes de l’API absentes du module');
  const missing = Object.entries(ROUTES).filter(([r]) => used.has(r)).flatMap(([r, opts]) => opts.filter((o) => !IGNORED.has(o) && !used.get(r).has(o)).map((o) => `${r} : ${o}`));
  assert.deepEqual(missing, [], 'options de l’API absentes du module');
});
