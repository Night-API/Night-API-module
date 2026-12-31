/**
 * Copie la liste des routes de l'API (méthode, chemin, paramètres) dans tests/api-routes.json.
 *   npm run update-api            (NIGHT_API_URL pour une autre adresse)
 * tests/parite.test.js échoue ensuite si une route ou une option de l'API manque dans le module.
 */
import { writeFileSync } from 'node:fs';
const base = process.env.NIGHT_API_URL ?? 'https://api.night-api.com';
const spec = await (await fetch(`${base}/docs/json`)).json();
const out = {};
for (const [path, ops] of Object.entries(spec.paths)) for (const [m, o] of Object.entries(ops)) {
  const body = Object.values(o.requestBody?.content ?? {}).flatMap((c) => Object.keys(c.schema?.properties ?? {}));
  out[`${m.toUpperCase()} ${path}`] = [...new Set([...(o.parameters ?? []).filter((p) => p.in === 'query').map((p) => p.name), ...body])].sort();
}
if (Object.keys(out).length < 100) throw new Error('Liste de routes incomplète');
writeFileSync(new URL('../tests/api-routes.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
console.log(`${Object.keys(out).length} routes`);
