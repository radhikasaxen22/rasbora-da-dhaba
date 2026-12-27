import type { Taste } from '@/types/recipe';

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

export const CRAVING_CATEGORIES = [
  {
    id: 'spicy',
    title: 'Teekha & Spicy',
    subtitle: 'Mirch ka asli josh',
    image: '/images/butter-paneer.jpg',
    taste: 'spicy' as Taste,
    badge: '🔥 Fire up',
  },
  {
    id: 'sweet',
    title: 'Meetha & Sweet',
    subtitle: 'Shaam ka meetha break',
    image: '/images/dessert.jpg',
    taste: 'sweet' as Taste,
    badge: '🍫 Sweet tooth',
  },
  {
    id: 'crispy',
    title: 'Kurkura & Crispy',
    subtitle: 'Chai ke saath perfect',
    image: '/images/aloo-tikki.jpg',
    taste: 'crispy' as Taste,
    badge: '🥔 Crunch time',
  },
  {
    id: 'creamy',
    title: 'Malai & Creamy',
    subtitle: 'Dil ko lagne wali',
    image: '/images/curry-rice.jpg',
    taste: 'creamy' as Taste,
    badge: '🥛 Rich & soft',
  },
  {
    id: 'chatpata',
    title: 'Chatpata Street',
    subtitle: 'Nimbu-mirch wala kick',
    image: '/images/chaat.jpg',
    taste: 'chatpata' as Taste,
    badge: '✨ Street style',
  },
];

export const TRENDING_RECIPES = [
  { title: 'Butter Paneer & Naan', time: '25 min', difficulty: 'Easy', image: '/images/butter-paneer.jpg', tag: 'Dhaba Classic' },
  { title: 'Dum Biryani', time: '35 min', difficulty: 'Medium', image: '/images/biryani.jpg', tag: 'Sunday Special' },
  { title: 'Masala Aloo Tikki', time: '15 min', difficulty: 'Easy', image: '/images/aloo-tikki.jpg', tag: 'Tea Time' },
  { title: 'Masala Maggi', time: '10 min', difficulty: 'Easy', image: '/images/masala-maggi.jpg', tag: 'Hostel Hero' },
  { title: 'Chaat Platter', time: '8 min', difficulty: 'Easy', image: '/images/chaat.jpg', tag: 'No-Cook' },
  { title: 'Masala Dosa', time: '20 min', difficulty: 'Medium', image: '/images/dosa.jpg', tag: 'South Indian' },
];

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
