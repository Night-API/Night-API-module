// Tests d'intégration : NIGHT_API_KEY=... [NIGHT_API_URL=http://localhost:3001] npm test
const { test } = require('node:test');
const assert = require('node:assert');
const { NightAPI, NightAPIError } = require('../lib');

const key = process.env.NIGHT_API_KEY;
const api = key ? new NightAPI(key, { baseUrl: process.env.NIGHT_API_URL }) : null;
const opts = { skip: !key && 'NIGHT_API_KEY non défini' };

test('constructeur', () => {
  assert.throws(() => new NightAPI(''), /missing/);
  assert.ok(new NightAPI('Bearer abc').token === 'abc');
});

test('validation locale', () => {
  const local = new NightAPI('x');
  assert.throws(() => local.jokes.byCategory('nope'), TypeError);
  assert.throws(() => local.captcha.generate(2), /between 4 and 10/);
  assert.throws(() => local.animals.dog(-1), TypeError);
});

test('clé valide', opts, async () => assert.strictEqual(await api.verify(), true));

test('blagues', opts, async () => {
  const r = await api.jokes.random({ disallow: ['dark', 'limit'] });
  assert.strictEqual(r.status, 200);
  assert.ok(!['dark', 'limit'].includes(r.content.type));
  assert.strictEqual((await api.jokes.byCategory('dev')).content.type, 'dev');
});

test('images', opts, async () => {
  const dog = await api.animals.dog(0);
  assert.strictEqual(dog.content.id, 0);
  assert.match(dog.content.url, /^https?:\/\//);
  assert.strictEqual((await api.sfw.coffee()).status, 200);
});

test('utilitaires', opts, async () => {
  const qr = await api.qrcode.generate({ text: 'https://night-api.com' });
  const read = await api.qrcode.read(Buffer.from(qr.content.data));
  assert.strictEqual(read.content.target, 'https://night-api.com');
  const cap = await api.captcha.generate(6);
  assert.strictEqual(cap.content.code.length, 6);
  assert.match((await api.utils.textToAscii('Hi')).content.ascii, /_/);
});

test('fun', opts, async () => {
  assert.ok((await api.fun.disquette({ lang: 'fr' })).content.text);
  assert.strictEqual((await api.fun.tictactoe(['X', 'X', '', '', 'O', '', '', '', ''])).content.move, 2);
});

test('throwOnError', opts, async () => {
  const strict = new NightAPI(key, { baseUrl: process.env.NIGHT_API_URL, throwOnError: true });
  await assert.rejects(() => strict.jokes.byID(999999), NightAPIError);
});

test('contenus v2 (textes, catalogue d’images, pays)', opts, async () => {
  const cats = await api.fun.categories();
  assert.strictEqual(cats.status, 200);
  assert.ok(Array.isArray(cats.content));
  const catalog = await api.images.catalog();
  assert.ok(catalog.content.some((c) => c.category === 'animals'));
  assert.throws(() => new NightAPI('x').images.get('animals', 'cat', -1), TypeError);
});

test('générateurs, jeux et outils', opts, async () => {
  const isPng = (b) => assert.strictEqual(b.subarray(1, 4).toString(), 'PNG');
  const card = await api.generate.welcome({ username: 'Lacostar', theme: 'aurora' });
  isPng(card);
  const small = await api.generate.convert(card, { format: 'webp', width: 64 });
  assert.strictEqual(small.subarray(8, 12).toString(), 'WEBP');
  await assert.rejects(api.generate.welcome({ username: 'a', theme: 'nope' }), NightAPIError);
  assert.ok((await api.games.types()).content.length > 300);
  assert.strictEqual((await api.tools.color('#7c3aed')).status, 200);
  assert.strictEqual((await api.tools.uuid(3)).status, 200);
  assert.strictEqual((await api.notifications.list()).status, 200);
});

test('données, web et IA', opts, async () => {
  assert.strictEqual((await api.data.weather({ city: 'Paris' })).status, 200);
  assert.ok((await api.data.holidays('FR', { year: 2027 })).content.length >= 10);
  assert.ok((await api.data.convert(10, 'EUR', 'USD')).content.result > 0);
  assert.ok(['suspicious', 'dangerous'].includes((await api.web.checkLinks('https://dlscord.gift/a')).content.verdict));
  const img = await api.generate.chart({ type: 'pie', values: [1, 2], labels: ['a', 'b'] });
  assert.strictEqual((await api.ai.moderateImage(img)).content.nsfw, false);
  assert.strictEqual((await api.ai.classify('ma facture est fausse', ['facturation', 'panne'])).content.label, 'facturation');
});

test('types d’images : liste préremplie et vérification en direct', async (t) => {
  const { NightAPI, IMAGE_TYPES } = require('../lib/index.js');
  const assert = require('node:assert/strict');
  assert.ok(IMAGE_TYPES.animals.includes('capybara') && IMAGE_TYPES.sfw.includes('kitsune') && IMAGE_TYPES.food.includes('pizza'));
  const reply = (content) => new Response(JSON.stringify({ status: 200, content }), { headers: { 'content-type': 'application/json' } });
  t.mock.method(globalThis, 'fetch', async (u) => (String(u).endsWith('/types') ? reply([{ type: 'fox', count: 3 }, { type: 'vide', count: 0 }]) : reply([{ category: 'food', types: [{ type: 'pizza', count: 2 }] }])));
  const api = new NightAPI('cle-de-test');
  assert.deepEqual([await api.animals.exists('fox'), await api.animals.exists('vide'), await api.animals.exists('licorne')], [true, false, false]);
  assert.deepEqual([await api.images.exists('food', 'pizza'), await api.images.exists('food', 'x'), await api.images.exists('rien')], [true, false, false]);
});
