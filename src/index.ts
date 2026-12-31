import { assertId, Client, NightAPIError, toImageInput, type ClientOptions, type NightResponse } from './client';
import type {
  Animal, Captcha, ImageOptions, Country, Fact, GameServer, Image, ImageCatalog, IpInfo, Joke, JokeType, NSFWType, PickupLine, Prompt, QRCodeOptions, QRCodeRead, Quiz, Quote, Riddle,
  BannerOptions, ConvertImageOptions, DataFormat, GameHistory, HashAlgorithm, ImageInput, LookOptions, MemeOptions, NotificationPlatform, PlaceOptions, QuoteCardOptions, RankOptions, SocialPlatform, WelcomeOptions,
  SerializedBuffer, SFWType, TextCategoryInfo, TextOptions, Word,
} from './types';

import { IMAGE_TYPES, type ImageCategoryName, type ImageTypeOf } from './image-types';

export * from './types';
export { IMAGE_TYPES, type ImageCategoryName, type ImageTypeOf };
export { NightAPIError, type ClientOptions, type NightResponse };

const JOKE_TYPES: JokeType[] = ['global', 'dev', 'dark', 'limit', 'beauf', 'blondes'];
const ANIMALS: readonly Animal[] = IMAGE_TYPES.animals;
const SFW: readonly SFWType[] = IMAGE_TYPES.sfw;
const NSFW: readonly NSFWType[] = IMAGE_TYPES.nsfw;

/* --------------------------------- Blagues -------------------------------- */
export class Jokes {
  constructor(private c: Client) {}

  /** Blague aléatoire. `disallow` exclut des catégories. */
  random(options?: { disallow?: JokeType | JokeType[]; /** fr (défaut), en, de, es, pt... */ lang?: string }) {
    const disallow = options?.disallow === undefined ? undefined : ([] as JokeType[]).concat(options.disallow);
    if (disallow?.some((d) => !JOKE_TYPES.includes(d))) throw new TypeError(`"disallow" must be one of: ${JOKE_TYPES.join(', ')}`);
    return this.c.get<Joke>('/jokes/random', { disallow, lang: options?.lang });
  }

  byID(id: number | string) {
    return this.c.get<Joke>(`/jokes/id/${assertId(id)}`);
  }

  byCategory(category: JokeType, options?: { lang?: string }) {
    if (!JOKE_TYPES.includes(category?.toLowerCase() as JokeType)) throw new TypeError('Invalid "category" type provided');
    return this.c.get<Joke>(`/jokes/type/${category.toLowerCase()}`, { lang: options?.lang });
  }

  /** Alias de byCategory (nom utilisé dans l'ancien README) */
  byType(category: JokeType) {
    return this.byCategory(category);
  }
}

/* ------------------------------ Images (base) ----------------------------- */
abstract class ImageCategory<T extends string> {
  constructor(protected c: Client, private readonly category: string) {}

  /** Image aléatoire, tous types confondus. `count` renvoie un tableau */
  random(options: ImageOptions & { count: number }): Promise<NightResponse<Image[]>>;
  random(options?: ImageOptions): Promise<NightResponse<Image>>;
  random(options: ImageOptions = {}) {
    return this.c.get<unknown>(`/images/${this.category}/random`, { ...options }) as Promise<NightResponse<never>>;
  }

  /** Liste des types disponibles et nombre d'images */
  types() {
    return this.c.get<{ type: string; count: number }[]>(`/images/${this.category}/types`);
  }

  /** Vérifie en direct sur l'API qu'un type existe et contient au moins une image */
  async exists(type: string): Promise<boolean> {
    const { content } = await this.types();
    return Array.isArray(content) && content.some((t) => t.type === type && t.count > 0);
  }

  /**
   * Image aléatoire d'un type, ou précise si un numéro est fourni. Accepte tous les types de `types()`, pas seulement les raccourcis.
   * Options à la place du numéro : `{ count: 5, orientation: 'portrait', minWidth: 1080 }` (`count` renvoie un tableau)
   */
  get(type: T | (string & {}), options: ImageOptions & { count: number }): Promise<NightResponse<Image[]>>;
  get(type: T | (string & {}), idOrOptions?: number | ImageOptions): Promise<NightResponse<Image>>;
  get(type: T | (string & {}), idOrOptions?: number | ImageOptions) {
    const path = `/images/${this.category}/${encodeURIComponent(type)}`;
    if (typeof idOrOptions === 'object' && idOrOptions !== null) return this.c.get<unknown>(path, { ...idOrOptions }) as Promise<NightResponse<never>>;
    const n = assertId(idOrOptions);
    return this.c.get<unknown>(`${path}${n === undefined ? '' : `/${n}`}`) as Promise<NightResponse<never>>;
  }
}

export class Animals extends ImageCategory<Animal> {
  constructor(c: Client) {
    super(c, 'animals');
  }
  dog = (id?: number) => this.get('dog', id);
  cat = (id?: number) => this.get('cat', id);
  fox = (id?: number) => this.get('fox', id);
  wolf = (id?: number) => this.get('wolf', id);
  giraffe = (id?: number) => this.get('giraffe', id);
  kangaroo = (id?: number) => this.get('kangaroo', id);
  lion = (id?: number) => this.get('lion', id);
  quokka = (id?: number) => this.get('quokka', id);
  lezard = (id?: number) => this.get('lezard', id);
  leopard = (id?: number) => this.get('leopard', id);
  singes = (id?: number) => this.get('singes', id);
  paon = (id?: number) => this.get('paon', id);
  hamster = (id?: number) => this.get('hamster', id);
  koala = (id?: number) => this.get('koala', id);
  static readonly list = ANIMALS;
}

export class SFWImages extends ImageCategory<SFWType> {
  constructor(c: Client) {
    super(c, 'sfw');
  }
  coffee = (id?: number) => this.get('coffee', id);
  food = (id?: number) => this.get('food', id);
  holo = (id?: number) => this.get('holo', id);
  kanna = (id?: number) => this.get('kanna', id);
  static readonly list = SFW;
}

export class NSFWImages extends ImageCategory<NSFWType> {
  constructor(c: Client) {
    super(c, 'nsfw');
  }
  /** Image précise par ID global */
  byID(id: number) {
    return this.c.get<Image>(`/images/nsfw/${assertId(id)}`);
  }
  anal = (id?: number) => this.get('anal', id);
  ass = (id?: number) => this.get('ass', id);
  boobs = (id?: number) => this.get('boobs', id);
  gonewild = (id?: number) => this.get('gonewild', id);
  hanal = (id?: number) => this.get('hanal', id);
  hass = (id?: number) => this.get('hass', id);
  hboobs = (id?: number) => this.get('hboobs', id);
  hentai = (id?: number) => this.get('hentai', id);
  hkitsune = (id?: number) => this.get('hkitsune', id);
  hmidriff = (id?: number) => this.get('hmidriff', id);
  hneko = (id?: number) => this.get('hneko', id);
  hthigh = (id?: number) => this.get('hthigh', id);
  neko = (id?: number) => this.get('neko', id);
  paizuri = (id?: number) => this.get('paizuri', id);
  pgif = (id?: number) => this.get('pgif', id);
  pussy = (id?: number) => this.get('pussy', id);
  tentacle = (id?: number) => this.get('tentacle', id);
  thigh = (id?: number) => this.get('thigh', id);
  yaoi = (id?: number) => this.get('yaoi', id);
  static readonly list = NSFW;
}

/* ------------------------------- Utilitaires ------------------------------ */
export class QRcode {
  constructor(private c: Client) {}

  generate(options: QRCodeOptions) {
    if (!options || typeof options !== 'object') throw new TypeError('The options must be an object');
    if (!options.text) throw new Error('"text" option is missing');
    if (options.size !== undefined && Number.isNaN(Number(options.size))) throw new TypeError('The option "size" must be a Number');
    if (options.autoColor !== undefined && typeof options.autoColor !== 'boolean') throw new TypeError('The option "autoColor" must be a boolean');
    return this.c.post<SerializedBuffer>('/images/qrcode', options);
  }

  /** Lit un QR code depuis un Buffer, du base64 ou une URL https */
  read(image: Buffer | string) {
    if (!image) throw new Error('The "image" option is missing');
    return this.c.post<QRCodeRead>('/images/qrcode/reader', { image: toImageInput(image) });
  }
}

export class CaptchaGenerator {
  constructor(private c: Client) {}

  generate(codeSize = 6) {
    if (!Number.isInteger(codeSize) || codeSize < 4 || codeSize > 10) throw new Error('The "codeSize" option must be between 4 and 10');
    return this.c.post<Captcha>('/images/captcha', { codeSize });
  }
}

export class Utils {
  constructor(private c: Client) {}

  ipinfo(ip: string) {
    if (!ip || typeof ip !== 'string') throw new TypeError('The IP must be a string');
    return this.c.get<IpInfo>(`/general/ipinfo/${encodeURIComponent(ip)}`);
  }

  textToAscii(text: string, font = 'Standard') {
    return this.c.get<{ font: string; ascii: string }>('/utils/ascii', { text, font });
  }

  asciiFonts() {
    return this.c.get<string[]>('/utils/ascii/fonts');
  }

  imageToAscii(image: Buffer | string, width = 80) {
    return this.c.post<{ width: number; ascii: string }>('/images/ascii', { image: toImageInput(image), width });
  }
}

/* --------------------------------- Jeux ----------------------------------- */
export class Games {
  constructor(private c: Client) {}

  private server(type: string, ip: string) {
    if (!ip || typeof ip !== 'string') throw new Error('The IP is required for Games servers and must be a string');
    return this.c.get<GameServer>(`/game/${type}/${encodeURIComponent(ip)}`);
  }
  minecraft = (ip: string) => this.server('minecraft', ip);
  garrysmod = (ip: string) => this.server('garrysmod', ip);
  fivem = (ip: string) => this.server('fivem', ip);
  /** N'importe quel jeu de `types()` : rust, valheim, counterstrike2... */
  get = (type: string, ip: string) => this.server(encodeURIComponent(type), ip);
  /** Jeux pris en charge */
  types = () => this.c.get<unknown[]>('/game/types');
  /** Joueurs et disponibilité (24 h en Free, jusqu'à 720 h avec un plan payant) */
  history = (type: string, ip: string, hours = 24) => this.c.get<GameHistory>(`/game/${encodeURIComponent(type)}/${encodeURIComponent(ip)}/history`, { hours });
  /** Bannière PNG du serveur */
  banner = (type: string, ip: string, options: BannerOptions = {}) => this.c.binary('GET', `/game/${encodeURIComponent(type)}/${encodeURIComponent(ip)}/banner`, { query: { ...options } });
}

/* ---------------------------------- Fun ----------------------------------- */
export class Fun {
  constructor(private c: Client) {}

  /** Disquette (phrase de drague) aléatoire */
  disquette(options: { lang?: string; spicy?: boolean } = {}) {
    return this.c.get<PickupLine>('/fun/disquette', { lang: options.lang, spicy: options.spicy });
  }

  /** Disquette précise */
  disquetteByID = (id: number) => this.c.get<PickupLine>(`/fun/disquette/${assertId(id)}`);
  /** Texte précis d'une catégorie (truth, dare, wyr, nhie, paranoia, quiz, fact, quote, riddle, word) */
  byID = <T = Prompt>(category: string, id: number) => this.c.get<T>(`/fun/${encodeURIComponent(category)}/${assertId(id)}`);

  private text<T>(category: string, o: TextOptions = {}) {
    return this.c.get<T>(`/fun/${category}`, { lang: o.lang, nsfw: o.nsfw, type: o.type });
  }
  /** Action ou vérité : une vérité (type : pg, pg13, r) */
  truth = (o?: TextOptions) => this.text<Prompt>('truth', o);
  /** Action ou vérité : une action */
  dare = (o?: TextOptions) => this.text<Prompt>('dare', o);
  /** « Tu préfères… » */
  wouldYouRather = (o?: TextOptions) => this.text<Prompt>('wyr', o);
  /** « Je n'ai jamais… » */
  neverHaveIEver = (o?: TextOptions) => this.text<Prompt>('nhie', o);
  paranoia = (o?: TextOptions) => this.text<Prompt>('paranoia', o);
  /** Question de quiz (QCM ou vrai/faux) */
  quiz = (o?: TextOptions) => this.text<Quiz>('quiz', o);
  /** Anecdote « le saviez-vous ? » */
  fact = (o?: TextOptions) => this.text<Fact>('fact', o);
  quote = (o?: TextOptions) => this.text<Quote>('quote', o);
  riddle = (o?: TextOptions) => this.text<Riddle>('riddle', o);
  /** Mot aléatoire (pendu, motus...) : type short, medium ou long */
  word = (o?: TextOptions) => this.text<Word>('word', o);
  /** Catégories disponibles, langues et nombre d'éléments */
  categories = () => this.c.get<TextCategoryInfo[]>('/fun/categories');

  /** Meilleur coup au morpion (minimax) */
  tictactoe(board: ('X' | 'O' | '')[], player: 'X' | 'O' = 'O') {
    if (!Array.isArray(board) || board.length !== 9) throw new TypeError('"board" must be an array of 9 cells');
    return this.c.post<{ move: number | null; board?: string[]; winner: string | null }>('/fun/tictactoe', { board, player });
  }
}

/* ---------------------------------- Data ---------------------------------- */
export class Data {
  constructor(private c: Client) {}
  /** Tous les pays (nom traduit, capitale, drapeau, population...) */
  countries = (lang = 'fr') => this.c.get<Country[]>('/data/countries', { lang });
  /** Un pays par code ISO (FR ou FRA) */
  country = (code: string, lang = 'fr') => this.c.get<Country>(`/data/countries/${encodeURIComponent(code)}`, { lang });

  weather = (place: PlaceOptions & { days?: number; lang?: 'fr' | 'en' }) => this.c.get('/data/weather', { ...place });
  time = (place: PlaceOptions & { timezone?: string; lang?: 'fr' | 'en' }) => this.c.get('/data/time', { ...place });
  cities = (q: string, options: { country?: string; limit?: number } = {}) => this.c.get('/data/cities', { q, ...options });
  /** Communes d'un code postal français */
  postalCode = (code: string) => this.c.get(`/data/postal/fr/${encodeURIComponent(code)}`);
  holidays = (country: string, options: { year?: number; region?: string; lang?: string } = {}) => this.c.get<{ date: string; name: string; substitute: boolean }[]>(`/data/holidays/${encodeURIComponent(country)}`, options);
  currencies = () => this.c.get<{ base: string; date: string; rates: Record<string, number> }>('/data/currencies');
  convert = (amount: number, from: string, to: string) => this.c.get<{ rate: number; result: number; date: string }>('/data/currencies/convert', { amount, from, to });
  freeGames = (options: { platform?: string; limit?: number } = {}) => this.c.get('/data/free-games', options);
  airports = (q: string, options: { country?: string; limit?: number } = {}) => this.c.get('/data/airports', { q, ...options });
  earthquakes = (options: { period?: 'day' | 'week'; minMagnitude?: number; limit?: number } = {}) => this.c.get('/data/earthquakes', options);
  product = (barcode: string, lang?: string) => this.c.get(`/data/product/${encodeURIComponent(barcode)}`, { lang });
  book = (isbn: string) => this.c.get(`/data/book/${encodeURIComponent(isbn)}`);
  /** Entreprises françaises : nom, SIREN ou SIRET */
  companies = (q: string, limit?: number) => this.c.get('/data/companies/fr', { q, limit });
  wikipedia = (title: string, lang?: string) => this.c.get(`/data/wikipedia/${encodeURIComponent(title)}`, { lang });
  gameDeals = (options: { title?: string; maxPrice?: number; minDiscount?: number; store?: 'all' | 'steam'; limit?: number } = {}) => this.c.get('/data/game-deals', options);
}

/* ----------------------------- Web et sécurité ---------------------------- */
export class Web {
  constructor(private c: Client) {}
  /** Arnaques connues et imitations de marques, dans un message ou un lien */
  checkLinks = (text: string) => this.c.post<{ dangerous: boolean; verdict: 'safe' | 'unknown' | 'suspicious' | 'dangerous'; links: { url: string; domain: string; verdict: string; reasons: string[]; imitates: string | null }[] }>('/web/link-check', { text });
  checkIp = (ip: string) => this.c.get<{ risk: 'low' | 'medium' | 'high' | 'unknown'; blocklists: number | null; tor: boolean | null; vpn: boolean | null; hosting: boolean | null }>(`/web/ip-check/${encodeURIComponent(ip)}`);
  /** Déjà dans une fuite connue ? Rien n'est enregistré */
  checkPassword = (password: string) => this.c.post<{ leaked: boolean; count: number }>('/web/password-check', { password });
  /** Même contrôle à partir de l'empreinte SHA-1 : le mot de passe ne quitte pas votre serveur */
  checkPasswordHash = (sha1: string) => this.c.post<{ leaked: boolean; count: number }>('/web/password-check', { sha1 });
  exploitedVulnerabilities = (options: { q?: string; ransomware?: boolean; limit?: number } = {}) => this.c.get('/web/cve', options);
  cve = (id: string) => this.c.get(`/web/cve/${encodeURIComponent(id)}`);
  mac = (mac: string) => this.c.get<{ vendor: string | null; random: boolean }>(`/web/mac/${encodeURIComponent(mac)}`);
  linkPreview = (url: string) => this.c.get<{ url: string; title: string | null; description: string | null; image: string | null }>('/web/link-preview', { url });
  dns = (domain: string) => this.c.get(`/web/dns/${encodeURIComponent(domain)}`);
  checkEmail = (email: string) => this.c.post<{ valid: boolean; disposable: boolean | null; mx: boolean | null }>('/web/email-check', { email });
  language = (text: string) => this.c.post<{ language: string | null }>('/web/language', { text });
}

/* --------------------------- Toutes les images ---------------------------- */
export class Images {
  constructor(private c: Client) {}
  /** Catalogue : catégories (animals, dogs, wallpapers, space, art, memes...) et types */
  catalog = () => this.c.get<ImageCatalog[]>('/images');
  /** Vérifie en direct sur l'API qu'une catégorie (ou un type) existe */
  async exists(category: string, type?: string): Promise<boolean> {
    const { content } = await this.catalog();
    const found = Array.isArray(content) ? content.find((c) => c.category === category) : undefined;
    return !!found && (type === undefined || found.types.some((t) => t.type === type && t.count > 0));
  }
  /** Image aléatoire d'une catégorie, d'un type, ou précise avec `id` */
  get<C extends ImageCategoryName>(category: C | (string & {}), type: ImageTypeOf<C> | (string & {}) | undefined, options: ImageOptions & { count: number }): Promise<NightResponse<Image[]>>;
  get<C extends ImageCategoryName>(category: C | (string & {}), type?: ImageTypeOf<C> | (string & {}), idOrOptions?: number | ImageOptions): Promise<NightResponse<Image>>;
  get(category: string, type?: string, idOrOptions?: number | ImageOptions) {
    const path = `/images/${encodeURIComponent(category)}${type ? `/${encodeURIComponent(type)}` : ''}`;
    if (typeof idOrOptions === 'object' && idOrOptions !== null) return this.c.get<unknown>(path, { ...idOrOptions }) as Promise<NightResponse<never>>;
    const n = assertId(idOrOptions);
    return this.c.get<unknown>(`${path}${type && n !== undefined ? `/${n}` : ''}`) as Promise<NightResponse<never>>;
  }
  /** Types d'une catégorie et nombre d'images */
  types = (category: string) => this.c.get<{ type: string; count: number }[]>(`/images/${encodeURIComponent(category)}/types`);
}

/* --------------------------- Création d'images ---------------------------- */
/** Convertit les Buffer d'un objet d'options en base64 */
function images<T extends object>(options: T) {
  return Object.fromEntries(Object.entries(options).map(([k, v]) => [k, Buffer.isBuffer(v) ? toImageInput(v) : v]));
}

/** Toutes les méthodes (sauf styles) renvoient directement l'image, dans un Buffer */
export class Generate {
  constructor(private c: Client) {}
  /** Thèmes, motifs, dispositions et effets disponibles */
  styles = () => this.c.get<Record<string, unknown>>('/generate/styles');
  private draw = (name: string, options: object) => this.c.binary('POST', `/generate/${name}`, { body: images(options) });
  welcome = (options: WelcomeOptions) => this.draw('welcome', options);
  rank = (options: RankOptions) => this.draw('rank', options);
  quote = (options: QuoteCardOptions) => this.draw('quote', options);
  meme = (options: MemeOptions) => this.draw('meme', options);
  /** Image d'aperçu de lien 1200×630 */
  og = (options: LookOptions & { title: string; description?: string; site?: string; logo?: ImageInput }) => this.draw('og', options);
  chart = (options: LookOptions & { type?: 'bar' | 'line' | 'pie'; values: number[]; labels?: string[]; title?: string; unit?: string }) => this.draw('chart', options);
  leaderboard = (options: LookOptions & { title?: string; entries: { name: string; value: string | number; avatar?: ImageInput }[] }) => this.draw('leaderboard', { ...options, entries: options.entries.map(images) });
  birthday = (options: LookOptions & { username: string; age?: number; message?: string; avatar?: ImageInput; lang?: 'fr' | 'en' }) => this.draw('birthday', options);
  countdown = ({ date, ...options }: LookOptions & { title: string; date: Date | string; done?: string; lang?: 'fr' | 'en' }) => this.draw('countdown', { ...options, date: new Date(date).toISOString() });
  weather = (options: LookOptions & PlaceOptions & { lang?: 'fr' | 'en' }) => this.draw('weather', options);
  avatar = (image: ImageInput, effect: string, size = 512) => this.draw('avatar', { image, effect, size });
  /** Conversion, redimensionnement et rotation d'une image */
  convert = (image: ImageInput, options: ConvertImageOptions = {}) => this.c.binary('POST', '/images/convert', { body: images({ image, ...options }) });
}

/* --------------------------------- Outils --------------------------------- */
export class Tools {
  constructor(private c: Client) {}
  uuid = (count = 1) => this.c.get('/tools/uuid', { count });
  password = (options: { length?: number; count?: number; symbols?: boolean; digits?: boolean; uppercase?: boolean } = {}) => this.c.get('/tools/password', options);
  hash = (text: string, algorithm: HashAlgorithm = 'sha256', encoding: 'hex' | 'base64' = 'hex') => this.c.post('/tools/hash', { text, algorithm, encoding });
  base64 = (text: string, action: 'encode' | 'decode' = 'encode') => this.c.post('/tools/base64', { text, action });
  color = (color: string) => this.c.get(`/tools/color/${encodeURIComponent(color.replace(/^#/, ''))}`);
  /** JSON, YAML et CSV, dans tous les sens */
  convert = (data: string, from: DataFormat, to: DataFormat, separator: ',' | ';' | '\t' = ',') => this.c.post('/tools/convert', { data, from, to, separator });
}

/* ------------------------------ Notifications ----------------------------- */
export class Notifications {
  constructor(private c: Client) {}
  /** Dernières vidéos YouTube ou TikTok, ou live Twitch en cours */
  latest = (platform: SocialPlatform, channel: string) => this.c.get(`/social/${platform}/${encodeURIComponent(channel)}`);
  list = () => this.c.get('/notifications');
  /** Prévient un webhook (Discord ou autre) à chaque nouvelle vidéo YouTube ou TikTok, ou live Twitch */
  create = (options: { platform?: NotificationPlatform; channel: string; webhookUrl: string; message?: string }) => this.c.post('/notifications', { platform: 'youtube', ...options });
  test = (id: number) => this.c.post(`/notifications/${assertId(id)}/test`, {});
  delete = (id: number) => this.c.delete(`/notifications/${assertId(id)}`);
}

/* ----------------------------------- IA ----------------------------------- */
/** IA hébergée par Night-API : comptez plusieurs secondes par réponse (délai par défaut du client : 15 s, voir `timeout`) */
export class AI {
  constructor(private c: Client) {}
  moderate = (text: string) => this.c.post<{ flagged: boolean; category: string }>('/ai/moderate', { text });
  translate = (text: string, to: string) => this.c.post<{ to: string; text: string }>('/ai/translate', { text, to });
  sentiment = (text: string) => this.c.post<{ sentiment: 'positive' | 'neutral' | 'negative' }>('/ai/sentiment', { text });
  classify = (text: string, labels: string[], context?: string) => this.c.post<{ label: string }>('/ai/classify', { text, labels, context });
  correct = (text: string) => this.c.post<{ text: string; changed: boolean }>('/ai/correct', { text });
  keywords = (text: string, max?: number) => this.c.post<{ keywords: string[] }>('/ai/keywords', { text, max });
  /** Repère une image pour adultes */
  moderateImage = (image: ImageInput, threshold?: number) => this.c.post<{ nsfw: boolean; score: number }>('/ai/image/moderate', { image: toImageInput(image), threshold });
  classifyImage = (image: ImageInput, labels: string[]) => this.c.post<{ label: string; labels: { label: string; score: number }[] }>('/ai/image/classify', { image: toImageInput(image), labels });
  /** Une phrase (texte alternatif) : 5 à 10 s */
  describeImage = (image: ImageInput, lang?: string) => this.c.post<{ description: string }>('/ai/image/describe', { image: toImageInput(image), lang });
  summarize = (text: string, options: { sentences?: number; lang?: string } = {}) => this.c.post<{ summary: string }>('/ai/summarize', { text, ...options });
}

/* ------------------------------- Point d'entrée --------------------------- */
export class NightAPI {
  readonly jokes: Jokes;
  readonly animals: Animals;
  readonly sfw: SFWImages;
  readonly nsfw: NSFWImages;
  readonly games: Games;
  readonly captcha: CaptchaGenerator;
  readonly qrcode: QRcode;
  readonly utils: Utils;
  readonly fun: Fun;
  readonly data: Data;
  /** Toutes les catégories d'images, y compris les nouvelles (wallpapers, space, art, dogs...) */
  readonly images: Images;
  /** Cartes de bienvenue, de niveau, citations, memes, avatars, conversion d'images */
  readonly generate: Generate;
  readonly tools: Tools;
  readonly notifications: Notifications;
  readonly ai: AI;
  /** Liens d'arnaque, aperçu de lien, DNS, e-mails, langue */
  readonly web: Web;
  /** Client HTTP bas niveau, pour appeler une route pas encore couverte par le module */
  readonly client: Client;

  constructor(public token: string, options: ClientOptions = {}) {
    if (!token) throw new Error('The API key is missing.');
    if (typeof token !== 'string') throw new Error('An invalid API key was provided.');
    this.token = token.replace(/^(Api|Bearer)\s*/i, '');
    this.client = new Client(this.token, options);

    this.jokes = new Jokes(this.client);
    this.animals = new Animals(this.client);
    this.sfw = new SFWImages(this.client);
    this.nsfw = new NSFWImages(this.client);
    this.games = new Games(this.client);
    this.captcha = new CaptchaGenerator(this.client);
    this.qrcode = new QRcode(this.client);
    this.utils = new Utils(this.client);
    this.fun = new Fun(this.client);
    this.data = new Data(this.client);
    this.images = new Images(this.client);
    this.generate = new Generate(this.client);
    this.tools = new Tools(this.client);
    this.notifications = new Notifications(this.client);
    this.ai = new AI(this.client);
    this.web = new Web(this.client);
  }

  /**
   * Vérifie la clé API. En v1 cette vérification se faisait dans le constructeur et faisait
   * planter le process (promesse rejetée non gérée) : elle est maintenant explicite.
   */
  async verify(): Promise<boolean> {
    try {
      const res = await this.client.get('/test-token');
      return res.status === 200;
    } catch {
      return false;
    }
  }
}

export default NightAPI;
