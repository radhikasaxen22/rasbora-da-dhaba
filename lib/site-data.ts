import type { RecipeRequest, Taste } from '@/types/recipe';

export type RecipePreset = Omit<RecipeRequest, 'regenerate'>;

function preset(overrides: Partial<RecipePreset>): RecipePreset {
  return {
    ingredients: [],
    taste: 'surprise',
    maxCookTimeMinutes: 20,
    diet: 'vegetarian',
    language: 'hinglish',
    restrictions: '',
    hostelMode: false,
    ...overrides,
  };
}

export interface TasteOption {
  id: Taste;
  label: string;
  hindi: string;
  emoji: string;
  color: string;
  glow: string;
  description: string;
}

export const TASTE_OPTIONS: TasteOption[] = [
  { id: 'spicy', label: 'Spicy', hindi: 'Teekha', emoji: '🌶️', color: '#B83320', glow: 'rgba(200,66,43,0.65)', description: 'Mirch ka josh' },
  { id: 'sweet', label: 'Sweet', hindi: 'Meetha', emoji: '🍯', color: '#D99A1C', glow: 'rgba(230,168,23,0.65)', description: 'Thoda meetha' },
  { id: 'tangy', label: 'Tangy', hindi: 'Khatta', emoji: '🍋', color: '#C9A227', glow: 'rgba(201,162,39,0.6)', description: 'Nimbu ka tikhapan' },
  { id: 'savory', label: 'Savory', hindi: 'Namkeen', emoji: '🧂', color: '#8A6A45', glow: 'rgba(170,130,80,0.6)', description: 'Classic dhaba taste' },
  { id: 'crispy', label: 'Crispy', hindi: 'Kurkura', emoji: '🍘', color: '#C47A28', glow: 'rgba(228,140,45,0.65)', description: 'Kurk-kurk' },
  { id: 'creamy', label: 'Creamy', hindi: 'Malai', emoji: '🥛', color: '#E5D2AE', glow: 'rgba(245,225,185,0.65)', description: 'Soft & rich' },
  { id: 'chatpata', label: 'Chatpata', hindi: 'Chatpata', emoji: '✨', color: '#2E7D4F', glow: 'rgba(47,122,80,0.65)', description: 'Tangy + spicy' },
  { id: 'surprise', label: 'Surprise Me', hindi: 'Dhaba Special', emoji: '🎲', color: '#7B3F8C', glow: 'rgba(150,90,170,0.55)', description: 'Chef AI choose kare' },
];

export interface ShelfItem {
  label: string;
  emoji: string;
  tint: string;
}

export const QUICK_ADD_SHELF: ShelfItem[] = [
  { label: 'Aloo', emoji: '🥔', tint: '#D8B07A' },
  { label: 'Pyaaz', emoji: '🧅', tint: '#C48FA0' },
  { label: 'Tamatar', emoji: '🍅', tint: '#D85A43' },
  { label: 'Bread', emoji: '🍞', tint: '#E0B87A' },
  { label: 'Maggi', emoji: '🍜', tint: '#E2A23C' },
  { label: 'Paneer', emoji: '🧀', tint: '#EBD69B' },
  { label: 'Rice', emoji: '🍚', tint: '#E8E2D2' },
  { label: 'Egg', emoji: '🥚', tint: '#E5CBA0' },
  { label: 'Dal', emoji: '🫘', tint: '#C9A85B' },
  { label: 'Lemon', emoji: '🍋', tint: '#E8CC54' },
  { label: 'Mirch', emoji: '🌶️', tint: '#D14B36' },
  { label: 'Curd', emoji: '🥛', tint: '#DCE4E0' },
];

export const TIME_OPTIONS = [10, 15, 20, 30, 45];

export const DIET_OPTIONS = [
  { id: 'vegetarian', label: 'Vegetarian', emoji: '🥬' },
  { id: 'vegan', label: 'Vegan', emoji: '🌱' },
  { id: 'non-vegetarian', label: 'Non-Veg', emoji: '🍗' },
  { id: 'any', label: 'Anything', emoji: '🍲' },
] as const;

export const LANGUAGE_OPTIONS = [
  { id: 'hinglish', label: 'Hinglish', sub: 'हिंग्लिश' },
  { id: 'english', label: 'English', sub: 'English' },
  { id: 'hindi', label: 'हिन्दी', sub: 'Hindi' },
] as const;

export const LOADING_MESSAGES = [
  'Aapke ingredients se kuch tasty bana rahe hain...',
  'Chef AI is finding the perfect recipe...',
  'Thoda sa wait, deliciousness is loading!',
  'Masala dabba khul raha hai, kadhai garam ho rahi hai...',
];

export const CRAVING_CATEGORIES: ({
  id: string;
  title: string;
  subtitle: string;
  image: string;
  taste: Taste;
  badge: string;
} & { preset: RecipePreset })[] = [
  {
    id: 'spicy',
    title: 'Teekha & Spicy',
    subtitle: 'Mirch ka asli josh',
    image: '/images/butter-paneer.jpg',
    taste: 'spicy',
    badge: '🔥 Fire up',
    preset: preset({
      ingredients: ['paneer', 'pyaaz', 'tamatar', 'hari mirch', 'lal mirch', 'namak', 'tel'],
      taste: 'spicy',
      maxCookTimeMinutes: 20,
      dishIdea: 'Teekha dhaba-style paneer curry',
    }),
  },
  {
    id: 'sweet',
    title: 'Meetha & Sweet',
    subtitle: 'Shaam ka meetha break',
    image: '/images/dessert.jpg',
    taste: 'sweet',
    badge: '🍫 Sweet tooth',
    preset: preset({
      ingredients: ['bread', 'milk', 'cheeni', 'butter', 'cocoa'],
      taste: 'sweet',
      maxCookTimeMinutes: 15,
      dishIdea: 'Quick meetha bread pudding / chocolate snack',
    }),
  },
  {
    id: 'crispy',
    title: 'Kurkura & Crispy',
    subtitle: 'Chai ke saath perfect',
    image: '/images/aloo-tikki.jpg',
    taste: 'crispy',
    badge: '🥔 Crunch time',
    preset: preset({
      ingredients: ['aloo', 'pyaaz', 'bread', 'lal mirch', 'namak', 'tel'],
      taste: 'crispy',
      maxCookTimeMinutes: 20,
      dishIdea: 'Crispy masala aloo tikki',
    }),
  },
  {
    id: 'creamy',
    title: 'Malai & Creamy',
    subtitle: 'Dil ko lagne wali',
    image: '/images/curry-rice.jpg',
    taste: 'creamy',
    badge: '🥛 Rich & soft',
    preset: preset({
      ingredients: ['paneer', 'tamatar', 'butter', 'dahi', 'garam masala', 'namak'],
      taste: 'creamy',
      maxCookTimeMinutes: 25,
      dishIdea: 'Creamy butter paneer gravy',
    }),
  },
  {
    id: 'chatpata',
    title: 'Chatpata Street',
    subtitle: 'Nimbu-mirch wala kick',
    image: '/images/chaat.jpg',
    taste: 'chatpata',
    badge: '✨ Street style',
    preset: preset({
      ingredients: ['pyaaz', 'tamatar', 'kheera', 'nimbu', 'lal mirch', 'namak'],
      taste: 'chatpata',
      maxCookTimeMinutes: 10,
      dishIdea: 'Chatpata street-style chaat',
    }),
  },
];

export const TRENDING_RECIPES: ({
  title: string;
  time: string;
  difficulty: string;
  image: string;
  tag: string;
} & { preset: RecipePreset })[] = [
  {
    title: 'Butter Paneer & Naan',
    time: '25 min',
    difficulty: 'Easy',
    image: '/images/butter-paneer.jpg',
    tag: 'Dhaba Classic',
    preset: preset({
      ingredients: ['paneer', 'tamatar', 'pyaaz', 'butter', 'garam masala', 'namak'],
      taste: 'creamy',
      maxCookTimeMinutes: 25,
      dishIdea: 'Butter Paneer with soft naan-style roti on the side',
    }),
  },
  {
    title: 'Dum Biryani',
    time: '35 min',
    difficulty: 'Medium',
    image: '/images/biryani.jpg',
    tag: 'Sunday Special',
    preset: preset({
      ingredients: ['chawal', 'aloo', 'matar', 'pyaaz', 'dahi', 'garam masala', 'namak', 'tel'],
      taste: 'spicy',
      maxCookTimeMinutes: 35,
      dishIdea: 'Dum-style vegetable biryani',
    }),
  },
  {
    title: 'Masala Aloo Tikki',
    time: '15 min',
    difficulty: 'Easy',
    image: '/images/aloo-tikki.jpg',
    tag: 'Tea Time',
    preset: preset({
      ingredients: ['aloo', 'pyaaz', 'bread', 'lal mirch', 'namak', 'tel'],
      taste: 'crispy',
      maxCookTimeMinutes: 20,
      dishIdea: 'Crispy Masala Aloo Tikki',
    }),
  },
  {
    title: 'Masala Maggi',
    time: '10 min',
    difficulty: 'Easy',
    image: '/images/masala-maggi.jpg',
    tag: 'Hostel Hero',
    preset: preset({
      ingredients: ['maggi', 'pyaaz', 'tamatar', 'hari mirch', 'namak'],
      taste: 'spicy',
      maxCookTimeMinutes: 10,
      hostelMode: true,
      dishIdea: 'Masala Maggi',
    }),
  },
  {
    title: 'Chaat Platter',
    time: '8 min',
    difficulty: 'Easy',
    image: '/images/chaat.jpg',
    tag: 'No-Cook',
    preset: preset({
      ingredients: ['pyaaz', 'tamatar', 'kheera', 'nimbu', 'lal mirch', 'namak'],
      taste: 'chatpata',
      maxCookTimeMinutes: 10,
      dishIdea: 'Chatpata Chaat Platter',
    }),
  },
  {
    title: 'Masala Dosa',
    time: '20 min',
    difficulty: 'Medium',
    image: '/images/dosa.jpg',
    tag: 'South Indian',
    preset: preset({
      ingredients: ['chawal', 'dal', 'aloo', 'pyaaz', 'haldi', 'namak', 'tel'],
      taste: 'savory',
      maxCookTimeMinutes: 25,
      dishIdea: 'Masala Dosa with spiced aloo filling',
    }),
  },
];

export function dayNumber(date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

export function rotateForDay<T>(items: readonly T[], date = new Date(), salt = 0): T[] {
  if (items.length === 0) return [];
  const start = (((dayNumber(date) + salt) % items.length) + items.length) % items.length;
  return [...items.slice(start), ...items.slice(0, start)];
}

export function dailyDateLabel(date = new Date()): string {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function timeBasedGreeting(hour = new Date().getHours()): { line: string; sub: string } {
  if (hour >= 5 && hour < 11) {
    return { line: 'Subah ka nashta?', sub: 'Chai garam hai, kuch jaldi bana lein!' };
  }
  if (hour >= 11 && hour < 16) {
    return { line: 'Dopahar ki bhook?', sub: 'Ghar ke ingredients se ekdum dhaba-style lunch.' };
  }
  if (hour >= 16 && hour < 20) {
    return { line: 'Shaam ki chai ke saath?', sub: 'Kurkura, chatpata aur garam-garam nashta.' };
  }
  return { line: 'Raat ki bhook? Maggi time.', sub: 'Late-night cravings, sorted in minutes.' };
}
