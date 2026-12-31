/** Fichier généré par scripts/update-types.mjs : ne pas modifier à la main */
export const IMAGE_TYPES = {
  animals: ['alpaca', 'badger', 'bee', 'camel', 'capybara', 'cat', 'cheetah', 'chicken', 'cow', 'crab', 'dog', 'ferret', 'fox', 'frog', 'giraffe', 'goat', 'gorilla', 'hamster', 'hedgehog', 'hippo', 'horse', 'jaguar', 'kangaroo', 'koala', 'leopard', 'lezard', 'lion', 'lynx', 'meerkat', 'mouse', 'orangutan', 'otter', 'paon', 'pig', 'polar-bear', 'puffin', 'quokka', 'rabbit', 'raccoon', 'red-panda', 'seahorse', 'singes', 'snake', 'spider', 'swan', 'tiger', 'wolf', 'zebra'],
  art: ['abstract', 'cats', 'impressionism', 'landscape', 'monet', 'portrait', 'poster', 'sculpture', 'seascape', 'still-life', 'ukiyo-e', 'van-gogh'],
  dogs: ['beagle', 'bernese-mountain', 'border-collie', 'boxer', 'cardigan-corgi', 'chihuahua', 'chow', 'cocker-spaniel', 'doberman', 'french-bulldog', 'germanshepherd', 'golden-retriever', 'husky', 'italian-greyhound', 'labrador', 'malamute', 'newfoundland', 'pembroke', 'pomeranian', 'pug', 'rottweiler', 'samoyed', 'shiba', 'shihtzu', 'standard-poodle', 'stbernard', 'yorkshire-terrier'],
  food: ['bread', 'burger', 'cheese', 'coffee', 'dessert', 'fruit', 'pasta', 'pizza', 'ramen', 'sushi'],
  memes: ['anime', 'dank', 'dev', 'en', 'fr', 'gaming', 'wholesome'],
  nature: ['aurora', 'autumn', 'beach', 'desert', 'flower', 'forest', 'lake', 'mountain', 'snow', 'storm', 'volcano', 'waterfall'],
  nsfw: ['anal', 'ass', 'bdsm', 'blowjob', 'bondage', 'boobs', 'cosplay', 'curvy', 'ecchi', 'feet', 'gonewild', 'hanal', 'hass', 'hblowjob', 'hboobs', 'hbunny', 'hcum', 'helf', 'hentai', 'hfeet', 'hkitsune', 'hmaid', 'hmidriff', 'hneko', 'hpussy', 'hthigh', 'lesbian', 'lingerie', 'milf', 'neko', 'paizuri', 'pgif', 'pussy', 'redhead', 'succubus', 'swimsuit', 'tattoo', 'tentacle', 'thigh', 'yaoi', 'yoga', 'yuri'],
  objects: ['books', 'clock', 'guitar', 'retro-tech'],
  places: ['bridge', 'castle', 'city', 'lighthouse', 'new-york', 'paris', 'temple', 'tokyo'],
  reactions: ['hq', 'template'],
  sfw: ['angel', 'angry', 'blush', 'cat-boy', 'coffee', 'cry', 'cuddle', 'cyberpunk', 'dance', 'demon', 'dragon', 'eat', 'elf', 'food', 'glasses', 'holo', 'hug', 'husbando', 'kanna', 'kimono', 'kitsune', 'maid', 'neko', 'pat', 'sleep', 'smile', 'usagi', 'vampire', 'waifu', 'wave', 'wink', 'witch'],
  space: ['astronaut', 'aurora', 'comet', 'earth', 'galaxy', 'hubble', 'iss', 'jupiter', 'launch', 'mars', 'moon', 'nebula', 'saturn', 'sun', 'webb'],
  vehicles: ['bicycle', 'boat', 'car', 'classic-car', 'motorcycle', 'plane', 'rocket', 'train'],
  wallpapers: ['amoled', 'anime', 'city', 'general', 'minimal', 'mobile', 'nature', 'space'],
} as const;

export type ImageCategoryName = keyof typeof IMAGE_TYPES;
export type ImageTypeOf<C extends ImageCategoryName> = (typeof IMAGE_TYPES)[C][number];
