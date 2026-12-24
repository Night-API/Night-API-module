/**
 * Met à jour src/image-types.ts avec les types d'images servis par l'API. À lancer avant chaque publication.
 *   NIGHT_API_KEY=... npm run update-types           depuis l'API (NIGHT_API_URL pour une autre adresse)
 *   npm run update-types -- --file=catalogue.json    depuis un fichier
 * nsfw n'est mis à jour qu'avec --nsfw : à faire seulement quand toutes les images publiées ont un accord écrit.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const MIN = 20;
const V1 = {
  animals: ['dog', 'cat', 'fox', 'wolf', 'giraffe', 'kangaroo', 'lion', 'quokka', 'lezard', 'leopard', 'singes', 'paon', 'hamster', 'koala'],
  sfw: ['coffee', 'food', 'holo', 'kanna'],
  nsfw: ['anal', 'ass', 'boobs', 'gonewild', 'hanal', 'hass', 'hboobs', 'hentai', 'hkitsune', 'hmidriff', 'hneko', 'hthigh', 'neko', 'paizuri', 'pgif', 'pussy', 'tentacle', 'thigh', 'yaoi'],
};
let list;
if (arg('file')) list = JSON.parse(readFileSync(arg('file'), 'utf8'));
else {
  const r = await fetch(`${process.env.NIGHT_API_URL ?? 'https://api.night-api.com'}/images`, { headers: { authorization: process.env.NIGHT_API_KEY ?? '', 'x-api-version': '2' } });
  if (!r.ok) throw new Error(`API : ${r.status} ${await r.text()}`);
  list = (await r.json()).content;
}
const out = Object.fromEntries(Object.entries(V1).map(([k, v]) => [k, new Set(v)]));
for (const c of list) {
  if (c.category === 'nsfw' && !process.argv.includes('--nsfw')) continue;
  const set = (out[c.category] ??= new Set());
  for (const t of c.types) if (t.count >= MIN) set.add(t.type);
}
const body = Object.keys(out).sort().filter((k) => out[k].size).map((k) => `  ${k}: [${[...out[k]].sort().map((t) => `'${t}'`).join(', ')}],`).join('\n');
writeFileSync(new URL('../src/image-types.ts', import.meta.url), `/** Fichier généré par scripts/update-types.mjs : ne pas modifier à la main */\nexport const IMAGE_TYPES = {\n${body}\n} as const;\n\nexport type ImageCategoryName = keyof typeof IMAGE_TYPES;\nexport type ImageTypeOf<C extends ImageCategoryName> = (typeof IMAGE_TYPES)[C][number];\n`);
console.log(Object.entries(out).map(([k, v]) => `${k} ${v.size}`).join(', '));
