import type { ImageTypeOf } from './image-types';

export type JokeType = 'global' | 'dev' | 'dark' | 'limit' | 'beauf' | 'blondes';
export type Animal = ImageTypeOf<'animals'>;
export type SFWType = ImageTypeOf<'sfw'>;
export type NSFWType = ImageTypeOf<'nsfw'>;

export interface Joke { id: number; type: JokeType; blague: string; reponse: string; /** présent hors français */ lang?: string }
export interface Image { id: number; type: string; url: string; author?: string; license?: string; source?: string }
export interface SerializedBuffer { type: 'Buffer'; data: number[] }
export interface Captcha { code: string; codeSize: number; image: SerializedBuffer }
export interface QRCodeRead { type: 'link' | 'text' | 'wifi' | 'tel' | 'sms' | 'email' | 'geo' | 'vcard' | 'vcalendar' | 'vevent'; target: string; data?: Record<string, unknown> }
export interface PickupLine { id: number; lang: string; spicy: boolean; text: string }
export interface IpInfo {
  ip: string;
  country?: { iso_code?: string; names?: Record<string, string> };
  city?: { names?: Record<string, string> };
  location?: { latitude?: number; longitude?: number; time_zone?: string };
  autonomous_system_number?: number | null;
  autonomous_system_organization?: string | null;
  is_v4: boolean;
  is_v6: boolean;
  privacy: Record<string, boolean | null>;
}
export type GameServer = Record<string, unknown> & { name?: string; map?: string; maxplayers?: number; players?: unknown[]; ping?: number; connect?: string };

export interface QRCodeOptions {
  text: string;
  size?: number;
  colorDark?: string;
  colorLight?: string;
  margin?: number;
  autoColor?: boolean;
  /** URL https, data URL ou base64 */
  backgroundImage?: string;
  backgroundDimming?: string;
  /** URL https, data URL ou base64 */
  logoImage?: string;
  logoCornerRadius?: number;
}

/* ---------------------------- Contenus texte (v2) ---------------------------- */
export type TextCategory = 'truth' | 'dare' | 'wyr' | 'nhie' | 'paranoia' | 'quiz' | 'fact' | 'quote' | 'riddle' | 'word' | 'country';
export interface TextOptions {
  /** Langue souhaitée (fr par défaut) ; l'anglais est servi si la langue n'existe pas */
  lang?: string;
  /** Inclure le contenu pour adultes (compte avec NSFW activé) */
  nsfw?: boolean;
  /** Sous-type : pg, pg13, r (action/vérité), catégorie de quiz, short/medium/long (mots)... */
  type?: string;
}
interface TextBase { id: number; category: TextCategory; type: string | null; lang: string; nsfw: boolean }
export type Prompt = TextBase & { text: string; rating?: 'pg' | 'pg13' | 'r' };
export type Quiz = TextBase & { question: string; answer: string; choices: string[]; difficulty: 'easy' | 'medium' | 'hard'; format: 'multiple' | 'true_false' };
export type Fact = TextBase & { text: string; source?: string };
export type Quote = TextBase & { text: string; author: string };
export type Riddle = TextBase & { question: string; answer: string };
export type Word = TextBase & { word: string; length: number; definition?: string };
export interface Country {
  id: number; lang: string; name: string; official: string; code: string; code3: string; capital: string | null; region: string; subregion: string | null;
  area: number; latlng: number[]; flag: string; flagPng: string; emoji: string | null; languages: string[]; currencies: { code: string; name: string; symbol?: string }[];
}
export interface TextCategoryInfo { category: TextCategory; label: { fr: string; en: string }; count: number; langs: { lang: string; count: number }[]; types: string[] }
export interface ImageCatalog { category: string; types: { type: string; count: number }[] }

/* ------------------------- Générateurs, outils, notifications ------------------------- */
/** Image : Buffer, base64 ou URL https */
export type ImageInput = Buffer | string;
export interface LookOptions {
  /** Thème (voir generate.styles()) : night, aurora, christmas... */
  theme?: string;
  pattern?: string;
  /** Couleur d'accent, ex. #7c3aed */
  accent?: string;
  background?: ImageInput;
}
export interface WelcomeOptions extends LookOptions { username: string; title?: string; subtitle?: string; avatar?: ImageInput; layout?: string }
export interface RankOptions extends LookOptions { username: string; level: number; xp: number; xpMax: number; rank?: number; avatar?: ImageInput; labelLevel?: string; labelRank?: string }
export interface QuoteCardOptions extends LookOptions { text: string; author?: string; avatar?: ImageInput }
export interface MemeOptions { image: ImageInput; top?: string; bottom?: string }
export interface ConvertImageOptions { format?: 'png' | 'jpg' | 'jpeg' | 'webp' | 'avif' | 'gif'; width?: number; height?: number; fit?: 'cover' | 'contain' | 'inside' | 'fill'; quality?: number; rotate?: 0 | 90 | 180 | 270 }
export interface BannerOptions { theme?: string; pattern?: string; accent?: string; lang?: 'fr' | 'en' }
export type DataFormat = 'json' | 'yaml' | 'csv';
export type HashAlgorithm = 'md5' | 'sha1' | 'sha256' | 'sha384' | 'sha512';
export interface GameHistory { name: string | null; trackedSince: string | null; hours: number; samples: number; uptimePercent: number | null; averagePlayers: number | null; peakPlayers: number | null; points: { at: string; online: number; players: number }[] }
export type SocialPlatform = 'youtube' | 'tiktok' | 'twitch';
export type NotificationPlatform = SocialPlatform | 'gameserver' | 'freegames';
/** Une ville, ou des coordonnées */
export interface PlaceOptions { city?: string; country?: string; lat?: number; lon?: number }

/** Options des images aléatoires */
export interface ImageOptions {
  /** Plusieurs images d'un coup, sans doublon : la réponse devient un tableau */
  count?: number;
  orientation?: 'landscape' | 'portrait' | 'square';
  /** Largeur minimale, en pixels */
  minWidth?: number;
}
