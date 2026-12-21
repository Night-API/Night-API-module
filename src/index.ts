import { assertId, Client, NightAPIError, toImageInput, type ClientOptions, type NightResponse } from './client';
import type {
  Animal, Captcha, Country, Fact, GameServer, Image, ImageCatalog, IpInfo, Joke, JokeType, NSFWType, PickupLine, Prompt, QRCodeOptions, QRCodeRead, Quiz, Quote, Riddle,
  BannerOptions, ConvertImageOptions, DataFormat, GameHistory, HashAlgorithm, ImageInput, MemeOptions, QuoteCardOptions, RankOptions, SocialPlatform, WelcomeOptions,
  SerializedBuffer, SFWType, TextCategoryInfo, TextOptions, Word,
} from './types';

export * from './types';
export { NightAPIError, type ClientOptions, type NightResponse };

const JOKE_TYPES: JokeType[] = ['global', 'dev', 'dark', 'limit', 'beauf', 'blondes'];
const ANIMALS: Animal[] = ['dog', 'cat', 'fox', 'wolf', 'giraffe', 'kangaroo', 'lion', 'quokka', 'lezard', 'leopard', 'singes', 'paon', 'hamster', 'koala'];
const SFW: SFWType[] = ['coffee', 'food', 'holo', 'kanna'];
const NSFW: NSFWType[] = ['anal', 'ass', 'boobs', 'gonewild', 'hanal', 'hass', 'hboobs', 'hentai', 'hkitsune', 'hmidriff', 'hneko', 'hthigh', 'neko', 'paizuri', 'pgif', 'pussy', 'tentacle', 'thigh', 'yaoi'];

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

  /** Image aléatoire, toutes catégories confondues */
  random() {
    return this.c.get<Image>(`/images/${this.category}/random`);
  }

  /** Liste des types disponibles et nombre d'images */
  types() {
    return this.c.get<{ type: string; count: number }[]>(`/images/${this.category}/types`);
  }

  /** Image aléatoire d'un type, ou précise si `id` est fourni */
  get(type: T, id?: number) {
    const n = assertId(id);
    return this.c.get<Image>(`/images/${this.category}/${type}${n === undefined ? '' : `/${n}`}`);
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
}

/* --------------------------- Toutes les images ---------------------------- */
export class Images {
  constructor(private c: Client) {}
  /** Catalogue : catégories (animals, dogs, wallpapers, space, art, memes...) et types */
  catalog = () => this.c.get<ImageCatalog[]>('/images');
  /** Image aléatoire d'une catégorie, d'un type, ou précise avec `id` */
  get(category: string, type?: string, id?: number) {
    const n = assertId(id);
    return this.c.get<Image>(`/images/${encodeURIComponent(category)}${type ? `/${encodeURIComponent(type)}` : ''}${type && n !== undefined ? `/${n}` : ''}`);
  }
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
  avatar = (image: ImageInput, effect: string, size = 512) => this.draw('avatar', { image, effect, size });
  /** Conversion, redimensionnement et rotation d'une image */
  convert = (image: ImageInput, options: ConvertImageOptions = {}) => this.c.binary('POST', '/images/convert', { body: images({ image, ...options }) });
}

/* --------------------------------- Outils --------------------------------- */
export class Tools {
  constructor(private c: Client) {}
  uuid = (count = 1) => this.c.get('/tools/uuid', { count });
  password = (options: { length?: number; count?: number; symbols?: boolean; digits?: boolean; uppercase?: boolean } = {}) => this.c.get('/tools/password', options);
  hash = (text: string, algorithm: HashAlgorithm = 'sha256') => this.c.post('/tools/hash', { text, algorithm });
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
  create = (options: { platform?: SocialPlatform; channel: string; webhookUrl: string; message?: string }) => this.c.post('/notifications', { platform: 'youtube', ...options });
  test = (id: number) => this.c.post(`/notifications/${assertId(id)}/test`, {});
  delete = (id: number) => this.c.delete(`/notifications/${assertId(id)}`);
}

/* ----------------------------------- IA ----------------------------------- */
/** IA hébergée par Night-API : comptez plusieurs secondes par réponse (délai par défaut du client : 15 s, voir `timeout`) */
export class AI {
  constructor(private c: Client) {}
  chat = (message: string, options: { persona?: string; history?: { role: 'user' | 'assistant'; content: string }[] } = {}) => this.c.post<{ reply: string }>('/ai/chat', { message, ...options });
  moderate = (text: string) => this.c.post<{ flagged: boolean; category: string }>('/ai/moderate', { text });
  translate = (text: string, to: string) => this.c.post<{ to: string; text: string }>('/ai/translate', { text, to });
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
