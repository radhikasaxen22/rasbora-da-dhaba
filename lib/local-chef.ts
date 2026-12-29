import type { Recipe, RecipeIngredient, RecipeRequest } from '@/types/recipe';
import { pickRecipeImage } from '@/lib/recipe-schema';

interface IngredientInfo {
  key: string;
  aliases: string[];
  name: Record<'english' | 'hinglish' | 'hindi', string>;
  category: 'veg' | 'protein' | 'carb' | 'dairy' | 'pantry' | 'spice' | 'fruit';
  quantity: string;
  allergens: string[];
}

const CATALOG: IngredientInfo[] = [
  { key: 'potato', aliases: ['aloo', 'potato', 'आलू'], name: { english: 'Potato', hinglish: 'Aloo', hindi: 'आलू' }, category: 'veg', quantity: '2 medium', allergens: [] },
  { key: 'onion', aliases: ['pyaaz', 'pyaz', 'onion', 'प्याज'], name: { english: 'Onion', hinglish: 'Pyaaz', hindi: 'प्याज़' }, category: 'veg', quantity: '1 medium', allergens: ['onion'] },
  { key: 'tomato', aliases: ['tamatar', 'tomato', 'टमाटर'], name: { english: 'Tomato', hinglish: 'Tamatar', hindi: 'टमाटर' }, category: 'veg', quantity: '2 medium', allergens: [] },
  { key: 'bread', aliases: ['bread', 'roti', 'toast', 'ब्रेड'], name: { english: 'Bread slices', hinglish: 'Bread', hindi: 'ब्रेड' }, category: 'carb', quantity: '4 slices', allergens: ['gluten', 'wheat'] },
  { key: 'maggi', aliases: ['maggi', 'noodle', 'noodles', 'मैगी'], name: { english: 'Instant noodles', hinglish: 'Maggi', hindi: 'मैगी' }, category: 'carb', quantity: '1 packet', allergens: ['gluten', 'wheat'] },
  { key: 'rice', aliases: ['rice', 'chawal', 'बासमती', 'चावल'], name: { english: 'Rice', hinglish: 'Chawal', hindi: 'चावल' }, category: 'carb', quantity: '1 cup', allergens: [] },
  { key: 'paneer', aliases: ['paneer', 'cottage cheese', 'पनीर'], name: { english: 'Paneer', hinglish: 'Paneer', hindi: 'पनीर' }, category: 'protein', quantity: '200 g', allergens: ['dairy', 'lactose'] },
  { key: 'egg', aliases: ['egg', 'eggs', 'anda', 'अंडा'], name: { english: 'Egg', hinglish: 'Anda', hindi: 'अंडा' }, category: 'protein', quantity: '2', allergens: ['egg'] },
  { key: 'chicken', aliases: ['chicken', 'chiken', 'मुर्गा'], name: { english: 'Chicken', hinglish: 'Chicken', hindi: 'चिकन' }, category: 'protein', quantity: '250 g', allergens: [] },
  { key: 'dal', aliases: ['dal', 'daal', 'lentil', 'lentils', 'moong', 'toor', 'दाल'], name: { english: 'Lentils', hinglish: 'Dal', hindi: 'दाल' }, category: 'protein', quantity: '1/2 cup', allergens: [] },
  { key: 'chickpea', aliases: ['chana', 'chole', 'chickpea', 'चना'], name: { english: 'Chickpeas', hinglish: 'Chana', hindi: 'चना' }, category: 'protein', quantity: '1 cup cooked', allergens: [] },
  { key: 'capsicum', aliases: ['capsicum', 'pepper', 'shimla mirch', 'शिमला मिर्च'], name: { english: 'Capsicum', hinglish: 'Shimla Mirch', hindi: 'शिमला मिर्च' }, category: 'veg', quantity: '1 small', allergens: [] },
  { key: 'carrot', aliases: ['carrot', 'gajar', 'गाजर'], name: { english: 'Carrot', hinglish: 'Gajar', hindi: 'गाजर' }, category: 'veg', quantity: '1 medium', allergens: [] },
  { key: 'peas', aliases: ['peas', 'matar', 'मटर'], name: { english: 'Green peas', hinglish: 'Matar', hindi: 'मटर' }, category: 'veg', quantity: '1/2 cup', allergens: [] },
  { key: 'cabbage', aliases: ['cabbage', 'patta gobhi', 'गोभी'], name: { english: 'Cabbage', hinglish: 'Patta Gobhi', hindi: 'पत्ता गोभी' }, category: 'veg', quantity: '1/2 small', allergens: [] },
  { key: 'spinach', aliases: ['spinach', 'palak', 'पालक'], name: { english: 'Spinach', hinglish: 'Palak', hindi: 'पालक' }, category: 'veg', quantity: '1 bunch', allergens: [] },
  { key: 'cucumber', aliases: ['cucumber', 'kheera', 'खीरा'], name: { english: 'Cucumber', hinglish: 'Kheera', hindi: 'खीरा' }, category: 'veg', quantity: '1/2', allergens: [] },
  { key: 'lemon', aliases: ['lemon', 'nimbu', 'नींबू'], name: { english: 'Lemon', hinglish: 'Nimbu', hindi: 'नींबू' }, category: 'fruit', quantity: '1/2', allergens: [] },
  { key: 'curd', aliases: ['curd', 'dahi', 'yogurt', 'दही'], name: { english: 'Curd', hinglish: 'Dahi', hindi: 'दही' }, category: 'dairy', quantity: '1/2 cup', allergens: ['dairy', 'lactose'] },
  { key: 'milk', aliases: ['milk', 'doodh', 'दूध'], name: { english: 'Milk', hinglish: 'Doodh', hindi: 'दूध' }, category: 'dairy', quantity: '1 cup', allergens: ['dairy', 'lactose'] },
  { key: 'cheese', aliases: ['cheese', 'चीज़'], name: { english: 'Cheese', hinglish: 'Cheese', hindi: 'चीज़' }, category: 'dairy', quantity: '50 g', allergens: ['dairy', 'lactose'] },
  { key: 'butter', aliases: ['butter', 'मक्खन'], name: { english: 'Butter', hinglish: 'Butter', hindi: 'मक्खन' }, category: 'dairy', quantity: '1 tsp', allergens: ['dairy', 'lactose'] },
  { key: 'chilli', aliases: ['chilli', 'chili', 'mirch', 'मिर्च'], name: { english: 'Green chilli', hinglish: 'Hari Mirch', hindi: 'हरी मिर्च' }, category: 'spice', quantity: '1', allergens: ['chilli', 'spicy'] },
  { key: 'chilli-powder', aliases: ['red chilli powder', 'chilli powder', 'mirch powder', 'लाल मिर्च'], name: { english: 'Red chilli powder', hinglish: 'Lal Mirch', hindi: 'लाल मिर्च' }, category: 'spice', quantity: '1/2 tsp', allergens: ['chilli', 'spicy'] },
  { key: 'turmeric', aliases: ['turmeric', 'haldi', 'हल्दी'], name: { english: 'Turmeric', hinglish: 'Haldi', hindi: 'हल्दी' }, category: 'spice', quantity: '1/4 tsp', allergens: [] },
  { key: 'garam-masala', aliases: ['garam masala', 'masala', 'मसाला'], name: { english: 'Garam masala', hinglish: 'Garam Masala', hindi: 'गरम मसाला' }, category: 'spice', quantity: '1/2 tsp', allergens: [] },
  { key: 'salt', aliases: ['salt', 'namak', 'नमक'], name: { english: 'Salt', hinglish: 'Namak', hindi: 'नमक' }, category: 'pantry', quantity: 'to taste', allergens: [] },
  { key: 'oil', aliases: ['oil', 'ghee', 'tel', 'तेल', 'घी'], name: { english: 'Cooking oil', hinglish: 'Tel', hindi: 'तेल' }, category: 'pantry', quantity: '1 tbsp', allergens: [] },
  { key: 'sugar', aliases: ['sugar', 'cheeni', 'चीनी'], name: { english: 'Sugar', hinglish: 'Cheeni', hindi: 'चीनी' }, category: 'pantry', quantity: '1 tsp', allergens: [] },
  { key: 'oats', aliases: ['oats', 'ओट्स'], name: { english: 'Oats', hinglish: 'Oats', hindi: 'ओट्स' }, category: 'carb', quantity: '1/2 cup', allergens: ['gluten'] },
  { key: 'peanut', aliases: ['peanut', 'moongfali', 'मूँगफली'], name: { english: 'Peanuts', hinglish: 'Moongfali', hindi: 'मूँगफली' }, category: 'protein', quantity: '2 tbsp', allergens: ['nut', 'peanut'] },
  { key: 'ginger', aliases: ['ginger', 'adrak', 'अदरक'], name: { english: 'Ginger', hinglish: 'Adrak', hindi: 'अदरक' }, category: 'spice', quantity: '1 tsp grated', allergens: [] },
  { key: 'garlic', aliases: ['garlic', 'lahsun', 'लहसुन'], name: { english: 'Garlic', hinglish: 'Lahsun', hindi: 'लहसुन' }, category: 'spice', quantity: '2 cloves', allergens: ['garlic'] },
];

type Localized = Record<'english' | 'hinglish' | 'hindi', string>;

interface Template {
  id: string;
  title: Localized;
  description: Localized;
  requires: string[];
  optional: string[];
  prep: number;
  cook: number;
  hostelFriendly: boolean;
  vegetarian: boolean;
  vegan: boolean;
  instructions: Localized[];
  tips: Localized[];
  substitutions: Localized[];
  image: string;
}

const TEMPLATES: Template[] = [
  {
    id: 'maggi',
    title: { english: 'Masala Maggi', hinglish: 'Masala Maggi', hindi: 'मसाला मैगी' },
    description: {
      english: 'A steaming, spicy 10-minute noodle bowl with whatever veggies you have.',
      hinglish: 'Garam garam, chatpati Maggi jo 10 minute mein ban jaati hai!',
      hindi: 'गरम-गरम, चटपटी मैगी जो 10 मिनट में तैयार हो जाती है।',
    },
    requires: ['maggi'],
    optional: ['onion', 'tomato', 'carrot', 'peas', 'chilli', 'cheese', 'egg'],
    prep: 3,
    cook: 7,
    hostelFriendly: true,
    vegetarian: true,
    vegan: false,
    instructions: [
      { english: 'Boil 1.5 cups of water in a kettle or small pot.', hinglish: 'Kettle ya chhote bartan mein 1.5 cup paani garam karein.', hindi: 'केतली या छोटे बर्तन में 1.5 कप पानी गरम करें।' },
      { english: 'Finely chop any vegetables you have. Wash them first.', hinglish: 'Jo bhi sabzi hai, dhokar chhoti-chhoti kaat lein.', hindi: 'जो भी सब्ज़ी है, धोकर छोटी-छोटी काट लें।' },
      { english: 'Add the noodles and vegetables to boiling water. Stir gently.', hinglish: 'Ubalte paani mein noodles aur sabzi daalein, halka sa chammein.', hindi: 'उबलते पानी में नूडल्स और सब्ज़ी डालें, हल्का सा चम्में।' },
      { english: 'Cook for 2-3 minutes until the noodles are soft, not mushy.', hinglish: '2-3 minute pakayein jab tak noodles naram ho jayein.', hindi: '2-3 मिनट पकाएँ जब तक नूडल्स नरम न हो जाएँ।' },
      { english: 'Turn off the heat, mix in the tastemaker spice, and stir well. Eat hot.', hinglish: 'Aanch band karein, masala mixed karein aur garam-garam khaayein.', hindi: 'आँच बंद करें, मसाला मिलाएँ और गरम-गरम खाएँ।' },
    ],
    tips: [
      { english: 'Add the tastemaker after turning off the heat so it does not taste bitter.', hinglish: 'Masala aanch band karke daalein, warna kada ho sakta hai.', hindi: 'मसाला आँच बंद करके डालें, अन्यथा कड़ा हो सकता है।' },
      { english: 'A squeeze of lemon makes it taste instantly fresher.', hinglish: 'Thoda nimbu nichodne se swaad aur badh jaata hai.', hindi: 'थोड़ा नींबू निचोड़ने से स्वाद और बढ़ जाता है।' },
    ],
    substitutions: [
      { english: 'No vegetables? Plain masala Maggi is still delicious.', hinglish: 'Sabzi na ho? Seedhi masala Maggi bhi mast hai.', hindi: 'सब्ज़ी न हो? सादी मसाला मैगी भी स्वादिष्ट है।' },
    ],
    image: '/images/masala-maggi.jpg',
  },
  {
    id: 'aloo-toast',
    title: { english: 'Masala Aloo Toast', hinglish: 'Masala Aloo Toast', hindi: 'मसाला आलू टोस्ट' },
    description: {
      english: 'Crispy golden bread topped with spiced mashed potato — a dhaba-style snack.',
      hinglish: 'Kurse bread aur masaledaar aloo ka dhaba-style nashta!',
      hindi: 'खुरा ब्रेड और मसालेदार आलू का ढाबा-स्टाइल नाश्ता।',
    },
    requires: ['potato', 'bread'],
    optional: ['onion', 'chilli', 'turmeric', 'chilli-powder', 'garam-masala', 'salt', 'oil', 'coriander'],
    prep: 7,
    cook: 10,
    hostelFriendly: true,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Wash and peel the potatoes. Cut them into small cubes so they cook fast.', hinglish: 'Aloo dhokar chheel lein aur chhote cube kaat lein.', hindi: 'आलू धोकर छीलें और छोटे क्यूब काट लें।' },
      { english: 'Boil the cubes in a pot with a pinch of salt for 6-8 minutes until soft.', hinglish: 'Chhute namak ke saath 6-8 minute ubaalein jab tak naram ho jayein.', hindi: 'चुटकी भर नमक के साथ 6-8 मिनट उबालें जब तक नरम हो जाएँ।' },
      { english: 'Drain the water and mash the potatoes with a fork.', hinglish: 'Paani nikaal dein aur kaanse se aloo mash karein.', hindi: 'पानी निकालें और काँटे से आलू मैश करें।' },
      { english: 'Mix in salt and any spices you listed. Chopped onion or chilli also works well.', hinglish: 'Namak aur jo masale paas hain mila lein. Pyaaz ya mirch bhi daal sakte hain.', hindi: 'नमक और जो मसाले पास हैं मिला लें। प्याज़ या मिर्च भी डाल सकते हैं।' },
      { english: 'Spread the mixture on bread slices and toast on medium heat with a little oil until golden and crisp.', hinglish: 'Bread par mixture phailayein aur thode tel mein medium aanch par sunehra karke toast karein.', hindi: 'ब्रेड पर मिश्रण फैलाएँ और थोड़े तेल में मध्यम आँच पर सुनहरा व खुरा करें।' },
    ],
    tips: [
      { english: 'Medium heat crisps the bread without burning it.', hinglish: 'Medium aanch se bread kuri hoti hai, jaldi nahi jalti.', hindi: 'मध्यम आँच से ब्रेड खुरी होती है, जल्दी नहीं जलती।' },
      { english: 'Mash while the potatoes are still warm for a smoother texture.', hinglish: 'Aloo garam-garam mash karein, texture smooth banta hai.', hindi: 'आलू गरम-गरम मैश करें, बनावट चिकनी होती है।' },
    ],
    substitutions: [
      { english: 'No bread? Eat the spiced mashed potato as a quick bowl.', hinglish: 'Bread na ho? Masaledaar aloo seedha katori mein khaayein.', hindi: 'ब्रेड न हो? मसालेदार आलू सीधे कटोरी में खाएँ।' },
    ],
    image: '/images/aloo-tikki.jpg',
  },
  {
    id: 'paneer-bhurji',
    title: { english: 'Quick Paneer Bhurji', hinglish: 'Quick Paneer Bhurji', hindi: 'पनीर भुर्जी' },
    description: {
      english: 'Soft crumbled paneer tossed with onion and tomato in a few minutes.',
      hinglish: 'Pyaaz-tamatar ke saath jaldi banne wali swaadish paneer bhurji!',
      hindi: 'प्याज़-टमाटर के साथ जल्दी बनने वाली स्वादिष्ट पनीर भुर्जी।',
    },
    requires: ['paneer'],
    optional: ['onion', 'tomato', 'capsicum', 'chilli', 'turmeric', 'garam-masala', 'salt', 'oil'],
    prep: 5,
    cook: 8,
    hostelFriendly: false,
    vegetarian: true,
    vegan: false,
    instructions: [
      { english: 'Crumble the paneer into small pieces with clean hands.', hinglish: 'Saaf hathon se paneer ko chhote tukdon mein todein.', hindi: 'साफ़ हाथों से पनीर को छोटे टुकड़ों में तोड़ें।' },
      { english: 'Finely chop any onion, tomato or capsicum you have. Wash them first.', hinglish: 'Pyaaz, tamatar ya capsicum dhokar barik kaat lein.', hindi: 'प्याज़, टमाटर या शिमला मिर्च धोकर बारीक काट लें।' },
      { english: 'Heat 1 tbsp oil in a pan on medium heat. Add onion and cook 2 minutes until soft.', hinglish: 'Kadhai mein 1 tbsp tel medium aanch par garam karein, pyaaz daal 2 minute pakayein.', hindi: 'कड़ाही में 1 बड़ा चम्मच तेल मध्यम आँच पर गरम करें, प्याज़ डाल 2 मिनट पकाएँ।' },
      { english: 'Add tomato, salt and your spices. Cook 2-3 minutes until the tomato turns soft and oily.', hinglish: 'Tamatar, namak aur masale daal 2-3 minute pakayein jab tak naram ho jaye.', hindi: 'टमाटर, नमक और मसाले डाल 2-3 मिनट पकाएँ जब तक नरम हो जाए।' },
      { english: 'Add the crumbled paneer and stir gently for 2 minutes. Serve hot with roti or bread.', hinglish: 'Paneer daal halka chammein 2 minute, garam-garam roti ke saath khaayein.', hindi: 'पनीर डाल हल्का चम्में 2 मिनट, गरम-गरम रोटी के साथ खाएँ।' },
    ],
    tips: [
      { english: 'Do not over-stir the paneer or it will turn rubbery.', hinglish: 'Paneer ko zyada na chammein, warna rubber jaisa ho jaata hai.', hindi: 'पनीर को ज़्यादा न चम्में, अन्यथा रबर जैसा हो जाता है।' },
    ],
    substitutions: [
      { english: 'No paneer? Firm tofu or boiled, crumbled egg works in the same way.', hinglish: 'Paneer na ho? Tofu ya ubla hua anda same tarike se use karein.', hindi: 'पनीर न हो? टोफू या उबला अंडा इसी तरह इस्तेमाल करें।' },
    ],
    image: '/images/butter-paneer.jpg',
  },
  {
    id: 'egg-bhurji',
    title: { english: 'Masala Egg Bhurji', hinglish: 'Masala Anda Bhurji', hindi: 'मसाला अंडा भुर्जी' },
    description: {
      english: 'Fluffy scrambled eggs with onion, tomato and spices — quick and filling.',
      hinglish: 'Pyaaz-tamatar wali swift aur filling anda bhurji!',
      hindi: 'प्याज़-टमाटर वाली झटपट और भरपूर अंडा भुर्जी।',
    },
    requires: ['egg'],
    optional: ['onion', 'tomato', 'chilli', 'turmeric', 'salt', 'oil', 'bread'],
    prep: 4,
    cook: 7,
    hostelFriendly: false,
    vegetarian: false,
    vegan: false,
    instructions: [
      { english: 'Wash your hands. Crack the eggs into a bowl and beat with a fork and a pinch of salt.', hinglish: 'Hath dhoyein, ande katori mein fool kar chutki namak ke saath beat karein.', hindi: 'हाथ धोएँ, अंडे कटोरी में फोड़कर चुटकी नमक के साथ फेंटें।' },
      { english: 'Chop any onion, tomato or chilli you have.', hinglish: 'Jo pyaaz, tamatar ya mirch hai, barik kaat lein.', hindi: 'जो प्याज़, टमाटर या मिर्च है, बारीक काट लें।' },
      { english: 'Heat 1 tbsp oil in a pan on medium heat. Cook onion for 2 minutes, then add tomato and spices.', hinglish: 'Medium aanch par tel garam karein, pyaaz 2 minute pakayein phir tamatar aur masale daalein.', hindi: 'मध्यम आँच पर तेल गरम करें, प्याज़ 2 मिनट पकाएँ फिर टमाटर और मसाले डालें।' },
      { english: 'Pour in the beaten eggs and stir continuously on low-medium heat for 2-3 minutes until fully cooked and no liquid egg remains.', hinglish: 'Ande daal low-medium aanch par lagataar chammein 2-3 minute jab tak poori tarah pak na jayein.', hindi: 'अंडे डालें और धीमी-मध्यम आँच पर लगातार चम्में 2-3 मिनट जब तक पूरी तरह पक न जाएँ।' },
      { english: 'Serve hot. Never eat undercooked egg.', hinglish: 'Garam-garam serve karein. Kacha anda kabhi na khaayein.', hindi: 'गरम-गरम परोसें। कच्चा अंडा कभी न खाएँ।' },
    ],
    tips: [
      { english: 'Keep the heat low once eggs go in so they stay soft and fluffy.', hinglish: 'Ande daalne ke baad aanch thoda kam karein, bhurji soft banti hai.', hindi: 'अंडे डालने के बाद आँच थोड़ी कम करें, भुर्जी नरम बनती है।' },
    ],
    substitutions: [
      { english: 'No onion or tomato? Plain salt-and-pepper egg bhurji is just as quick.', hinglish: 'Pyaaz-tamatar na ho? Sirf namak-mirch wali anda bhurji bhi ban jaati hai.', hindi: 'प्याज़-टमाटर न हो? सिर्फ़ नमक-मिर्च वाली अंडा भुर्जी भी बन जाती है।' },
    ],
    image: '/images/feast-spread.jpg',
  },
  {
    id: 'khichdi',
    title: { english: 'One-Pot Masala Khichdi', hinglish: 'One-Pot Masala Khichdi', hindi: 'एक-बर्तन मसाला खिचड़ी' },
    description: {
      english: 'Comforting rice and lentils cooked together in one pot with gentle spices.',
      hinglish: 'Ek hi bartan mein banne wali garam-garam, halki masaledaar khichdi!',
      hindi: 'एक ही बर्तन में बनने वाली गरम-गरम, हल्की मसालेदार खिचड़ी।',
    },
    requires: ['rice', 'dal'],
    optional: ['potato', 'carrot', 'peas', 'tomato', 'turmeric', 'salt', 'oil', 'ghee'],
    prep: 5,
    cook: 20,
    hostelFriendly: true,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Rinse the rice and lentils together in clean water 2-3 times.', hinglish: 'Chawal aur dal ko saaf paani se 2-3 baar dhoyein.', hindi: 'चावल और दाल को साफ़ पानी से 2-3 बार धोएँ।' },
      { english: 'Wash and chop any vegetables you have into small cubes.', hinglish: 'Sabzi dhokar chhote cube mein kaat lein.', hindi: 'सब्ज़ी धोकर छोटे क्यूब में काट लें।' },
      { english: 'In one pot, add rice, lentils, vegetables, 3 cups water, salt and turmeric. Bring to a boil.', hinglish: 'Ek bartan mein sab kuch aur 3 cup paani daal kar ubaalne rakhein.', hindi: 'एक बर्तन में सब कुछ और 3 कप पानी डालकर उबालने रखें।' },
      { english: 'Lower the heat, cover with a lid and cook 15-18 minutes, stirring occasionally, until soft and porridge-like.', hinglish: 'Aanch kam karein, dhakkar 15-18 minute pakayein, kabhi-kabhi chammein.', hindi: 'आँच कम करें, ढककर 15-18 मिनट पकाएँ, कभी-कभी चम्में।' },
      { english: 'Turn off the heat and let it rest 2 minutes before serving.', hinglish: 'Aanch band karein, 2 minute rakh kar garam serve karein.', hindi: 'आँच बंद करें, 2 मिनट रखकर गरम परोसें।' },
    ],
    tips: [
      { english: 'If it thickens too much, add a little warm water and stir.', hinglish: 'Agar zyada gada ho jaye, thoda garam paani mila lein.', hindi: 'अगर ज़्यादा गाढ़ा हो जाए, थोड़ा गरम पानी मिला लें।' },
    ],
    substitutions: [
      { english: 'Only rice, no dal? Make a simple masala rice with more water and shorter cooking.', hinglish: 'Sirf chawal hai, dal nahi? Thode zyada paani mein simple masala chawal bana lein.', hindi: 'सिर्फ़ चावल है, दाल नहीं? ज़्यादा पानी में सादा मसाला चावल बना लें।' },
    ],
    image: '/images/curry-rice.jpg',
  },
  {
    id: 'quick-sabzi',
    title: { english: 'Dhaba-Style Quick Sabzi', hinglish: 'Dhaba-Style Quick Sabzi', hindi: 'ढाबा-स्टाइल झटपट सब्ज़ी' },
    description: {
      english: 'Simple pan-cooked vegetables with tomato and basic spices, ready in minutes.',
      hinglish: 'Tamatar aur masalon ke saath jaldi banne wali ghar ki sabzi!',
      hindi: 'टमाटर और मसालों के साथ जल्दी बनने वाली घर की सब्ज़ी।',
    },
    requires: ['tomato'],
    optional: ['potato', 'onion', 'peas', 'carrot', 'capsicum', 'cabbage', 'spinach', 'chilli', 'turmeric', 'garam-masala', 'salt', 'oil'],
    prep: 6,
    cook: 12,
    hostelFriendly: false,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Wash all vegetables well. Chop them into small, even pieces so they cook at the same speed.', hinglish: 'Sabhi sabzi achhe se dhoyein aur barabar chhote tukde kaat lein.', hindi: 'सभी सब्ज़ी अच्छे से धोएँ और बराबर छोटे टुकड़े काट लें।' },
      { english: 'Heat 1 tbsp oil in a pan on medium heat.', hinglish: 'Kadhai mein 1 tbsp tel medium aanch par garam karein.', hindi: 'कड़ाही में 1 बड़ा चम्मच तेल मध्यम आँच पर गरम करें।' },
      { english: 'Add onion if you have it and cook 2 minutes until it turns light golden.', hinglish: 'Pyaaz ho to daal 2 minute halka sunehra hone tak pakayein.', hindi: 'प्याज़ हो तो डाल 2 मिनट हल्का सुनहरा होने तक पकाएँ।' },
      { english: 'Add tomato, salt and any spices you listed. Stir and cook 2 minutes.', hinglish: 'Tamatar, namak aur masale daal 2 minute chammein.', hindi: 'टमाटर, नमक और मसाले डाल 2 मिनट चम्में।' },
      { english: 'Add the remaining vegetables, cover and cook 6-8 minutes until tender. Stir in between.', hinglish: 'Baaki sabzi daal dhakkar 6-8 minute pakayein, beech mein chamte rahein.', hindi: 'बाकी सब्ज़ी डाल ढककर 6-8 मिनट पकाएँ, बीच में चम्मते रहें।' },
      { english: 'Taste and adjust salt. Serve hot with rice or roti.', hinglish: 'Namak check karein aur garam-garam chawal ya roti ke saath khaayein.', hindi: 'नमक जाँचें और गरम-गरम चावल या रोटी के साथ खाएँ।' },
    ],
    tips: [
      { english: 'Cut harder vegetables like potato smaller so they cook with the rest.', hinglish: 'Aloo jaisi kadi sabzi chhoti kaatein taaki sab saath mein pakain.', hindi: 'आलू जैसी कड़ी सब्ज़ी छोटी काटें ताकि सब साथ में पकें।' },
    ],
    substitutions: [
      { english: 'No fresh tomato? Skip it and cook the vegetables with salt and spices only.', hinglish: 'Tamatar na ho? Sirf namak-masale ke saath sabzi pakayein.', hindi: 'टमाटर न हो? सिर्फ़ नमक-मसालों के साथ सब्ज़ी पकाएँ।' },
    ],
    image: '/images/curry-bowl.jpg',
  },
  {
    id: 'aloo-bhaji',
    title: { english: 'Masala Aloo Bhaji', hinglish: 'Masala Aloo Bhaji', hindi: 'मसाला आलू भाजी' },
    description: {
      english: 'Soft, spiced potatoes pan-cooked with onion and tomato — the classic home comfort.',
      hinglish: 'Pyaaz-tamatar wali ghar jaisi swaadish aloo bhaji!',
      hindi: 'प्याज़-टमाटर वाली घर जैसी स्वादिष्ट आलू भाजी।',
    },
    requires: ['potato'],
    optional: ['onion', 'tomato', 'chilli', 'turmeric', 'garam-masala', 'salt', 'oil', 'coriander'],
    prep: 6,
    cook: 12,
    hostelFriendly: false,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Wash and peel the potatoes, then cut into small cubes.', hinglish: 'Aloo dhokar chheel lein aur chhote cube kaat lein.', hindi: 'आलू धोकर छीलें और छोटे क्यूब काट लें।' },
      { english: 'Heat 1 tbsp oil in a pan on medium heat. Add chopped onion and cook 2 minutes.', hinglish: 'Medium aanch par tel garam karein, pyaaz daal 2 minute pakayein.', hindi: 'मध्यम आँच पर तेल गरम करें, प्याज़ डाल 2 मिनट पकाएँ।' },
      { english: 'Add tomato, salt, turmeric and any other spices you have. Stir for 1 minute.', hinglish: 'Tamatar, namak, haldi aur jo masale hon daal 1 minute chammein.', hindi: 'टमाटर, नमक, हल्दी और जो मसाले हों डाल 1 मिनट चम्में।' },
      { english: 'Add potato cubes and 2-3 tbsp water. Cover and cook 8-10 minutes until potatoes are soft.', hinglish: 'Aloo aur 2-3 tbsp paani daal dhakkar 8-10 minute pakayein.', hindi: 'आलू और 2-3 बड़ा चम्मच पानी डाल ढककर 8-10 मिनट पकाएँ।' },
      { english: 'Mash a few cubes with the spoon to thicken the gravy. Serve hot.', hinglish: 'Kuch aloo chammech se dabaa kar gravy gada karein, garam serve karein.', hindi: 'कुछ आलू चम्मच से दबाकर ग्रेवी गाढ़ी करें, गरम परोसें।' },
    ],
    tips: [
      { english: 'Stir occasionally so the potatoes do not stick to the pan.', hinglish: 'Beech-beech mein chamte rahein warna aloo kadhai se chipak sakte hain.', hindi: 'बीच-बीच में चम्मते रहें अन्यथा आलू कड़ाही से चिपक सकते हैं।' },
    ],
    substitutions: [
      { english: 'No tomato? The potato still tastes great with just salt, turmeric and chilli.', hinglish: 'Tamatar na ho? Namak, haldi aur mirch ke saath bhi aloo mast lagta hai.', hindi: 'टमाटर न हो? नमक, हल्दी और मिर्च के साथ भी आलू स्वादिष्ट लगता है।' },
    ],
    image: '/images/aloo-tikki.jpg',
  },
  {
    id: 'masala-toast',
    title: { english: 'Chatpata Masala Toast', hinglish: 'Chatpata Masala Toast', hindi: 'चटपटा मसाला टोस्ट' },
    description: {
      english: 'Golden, crispy toast with a quick savory topping — perfect with evening chai.',
      hinglish: 'Shaam ki chai ke saath perfect, kurkura masala toast!',
      hindi: 'शाम की चाय के साथ बिल्कुल सही, खुरखुरा मसाला टोस्ट।',
    },
    requires: ['bread'],
    optional: ['potato', 'tomato', 'onion', 'cheese', 'egg', 'butter', 'chilli', 'salt', 'oil'],
    prep: 4,
    cook: 5,
    hostelFriendly: true,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Wash and finely chop any vegetable you want to use, then pat dry.', hinglish: 'Sabzi dhokar barik kaat lein aur thoda sukha lein.', hindi: 'सब्ज़ी धोकर बारीक काट लें और थोड़ा सुखा लें।' },
      { english: 'Place bread slices on a clean plate.', hinglish: 'Bread slices ek saaf plate par rakhein.', hindi: 'ब्रेड स्लाइस एक साफ़ प्लेट पर रखें।' },
      { english: 'Top with your chopped ingredients, a pinch of salt and a few drops of oil.', hinglish: 'Upar sabzi, chutki namak aur kuch boondein tel ki daalein.', hindi: 'ऊपर सब्ज़ी, चुटकी नमक और कुछ बूँदें तेल की डालें।' },
      { english: 'Toast in a pan on medium heat for 2-3 minutes per side until golden and crisp.', hinglish: 'Medium aanch par pan mein dono taraf 2-3 minute toast karein jab tak sunehra ho jaye.', hindi: 'मध्यम आँच पर पैन में दोनों तरफ़ 2-3 मिनट टोस्ट करें जब तक सुनहरा न हो जाए।' },
      { english: 'Cut in half and eat while warm.', hinglish: 'Aadha kaat kar garam-garam khaayein.', hindi: 'आधा काटकर गरम-गरम खाएँ।' },
    ],
    tips: [
      { english: 'Keep the topping thin so the toast actually gets crispy.', hinglish: 'Topping patli rakhein taaki toast sach mein kurkura bane.', hindi: 'टॉपिंग पतली रखें ताकि टोस्ट सच में खुरा बने।' },
    ],
    substitutions: [
      { english: 'No toppings? A little oil, salt and chilli powder on toast is a classic quick snack.', hinglish: 'Kuch topping na ho? Tel, namak aur mirch ka toast bhi classic hai.', hindi: 'कोई टॉपिंग न हो? तेल, नमक और मिर्च का टोस्ट भी क्लासिक है।' },
    ],
    image: '/images/naan-curry.jpg',
  },
  {
    id: 'quick-chaat',
    title: { english: '5-Minute Chatpata Chaat', hinglish: '5-Minute Chatpata Chaat', hindi: '5-मिनट चटपटा चाट' },
    description: {
      english: 'Fresh, tangy, crunchy chopped salad-chaat with lemon and spices. No cooking needed.',
      hinglish: 'Bina pakaye, nimbu-mirch wali taza chatpati chaat!',
      hindi: 'बिना पकाए, नींबू-मिर्च वाली ताज़ा चटपटी चाट।',
    },
    requires: ['tomato', 'onion'],
    optional: ['cucumber', 'potato', 'lemon', 'chilli', 'chilli-powder', 'salt', 'curd', 'peanut'],
    prep: 6,
    cook: 0,
    hostelFriendly: true,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Wash all vegetables thoroughly under clean running water.', hinglish: 'Sabhi sabzi saaf bachte paani se achhe se dhoyein.', hindi: 'सभी सब्ज़ी साफ़ बहते पानी से अच्छे से धोएँ।' },
      { english: 'Finely chop the onion, tomato and any cucumber into small pieces.', hinglish: 'Pyaaz, tamatar aur kheera barik kaat lein.', hindi: 'प्याज़, टमाटर और खीरा बारीक काट लें।' },
      { english: 'Put them in a bowl. Add salt, chilli powder and a squeeze of lemon if you have it.', hinglish: 'Katori mein daalein, namak, mirch aur nimbu mila lein.', hindi: 'कटोरी में डालें, नमक, मिर्च और नींबू मिला लें।' },
      { english: 'Toss well and eat immediately while fresh and crunchy.', hinglish: 'Achhe se mix karein aur taza-teza khaayein.', hindi: 'अच्छे से मिलाएँ और ताज़ा-ताज़ा खाएँ।' },
    ],
    tips: [
      { english: 'Only eat raw vegetables that you have washed properly.', hinglish: 'Sirf achhe se dhuli hui sabzi hi kachi khaayein.', hindi: 'सिर्फ़ अच्छे से धुली हुई सब्ज़ी ही कच्ची खाएँ।' },
    ],
    substitutions: [
      { english: 'No lemon? A pinch of chaat masala or extra chilli powder adds the tang.', hinglish: 'Nimbu na ho? Chaat masala ya thodi aur mirch daalein.', hindi: 'नींबू न हो? चाट मसाला या थोड़ी और मिर्च डालें।' },
    ],
    image: '/images/chaat.jpg',
  },
  {
    id: 'kettle-oats',
    title: { english: 'Kettle Masala Oats', hinglish: 'Kettle Masala Oats', hindi: 'केतली मसाला ओट्स' },
    description: {
      english: 'Warm, filling masala oats made with just hot water — a hostel favourite.',
      hinglish: 'Sirf garam paani se banne wale swaadish masala oats!',
      hindi: 'सिर्फ़ गरम पानी से बनने वाले स्वादिष्ट मसाला ओट्स।',
    },
    requires: ['oats'],
    optional: ['potato', 'carrot', 'peas', 'onion', 'chilli', 'salt', 'oil', 'cheese'],
    prep: 3,
    cook: 5,
    hostelFriendly: true,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Boil 1.5 cups of water in a kettle or pot.', hinglish: 'Kettle mein 1.5 cup paani ubaal lein.', hindi: 'केतली में 1.5 कप पानी उबाल लें।' },
      { english: 'Finely chop any vegetables you have and wash them first.', hinglish: 'Jo sabzi hai dhokar barik kaat lein.', hindi: 'जो सब्ज़ी है धोकर बारीक काट लें।' },
      { english: 'Add oats, vegetables, salt and spices to a bowl, then pour in the boiling water.', hinglish: 'Katori mein oats, sabzi, namak aur masale daal kar garam paani daalein.', hindi: 'कटोरी में ओट्स, सब्ज़ी, नमक और मसाले डालकर गरम पानी डालें।' },
      { english: 'Cover for 3-4 minutes, stir well and eat hot.', hinglish: '3-4 minute dhak kar rakhein, chammein aur garam khaayein.', hindi: '3-4 मिनट ढककर रखें, चम्में और गरम खाएँ।' },
    ],
    tips: [
      { english: 'Do not add too much water — the oats should be thick and creamy.', hinglish: 'Zyada paani na daalein, oats gade aur creamy banne chahiye.', hindi: 'ज़्यादा पानी न डालें, ओट्स गाढ़े और क्रीमी बनने चाहिए।' },
    ],
    substitutions: [
      { english: 'No veggies? Plain salted masala oats still make a warm meal.', hinglish: 'Sabzi na ho? Sirf namak-masale wale oats bhi garam bhojan hain.', hindi: 'सब्ज़ी न हो? सिर्फ़ नमक-मसाले वाले ओट्स भी गरम भोजन हैं।' },
    ],
    image: '/images/feast-spread.jpg',
  },
  {
    id: 'simple-dal',
    title: { english: 'Comforting Dal Tadka', hinglish: 'Ghar Jaisi Dal Tadka', hindi: 'घर जैसी दाल तड़का' },
    description: {
      english: 'Soft, warm lentils finished with a simple sizzling spice tempering.',
      hinglish: 'Halki tadke wali, dil ko lagne wali ghar ki dal!',
      hindi: 'हल्के तड़के वाली, दिल को लगने वाली घर की दाल।',
    },
    requires: ['dal'],
    optional: ['onion', 'tomato', 'chilli', 'turmeric', 'garam-masala', 'salt', 'oil', 'ginger', 'garlic'],
    prep: 5,
    cook: 20,
    hostelFriendly: false,
    vegetarian: true,
    vegan: true,
    instructions: [
      { english: 'Wash the lentils 2-3 times until the water runs clear.', hinglish: 'Dal 2-3 baar dhoyein jab tak paani saaf na ho jaye.', hindi: 'दाल 2-3 बार धोएँ जब तक पानी साफ़ न हो जाए।' },
      { english: 'Boil with 2.5 cups water, salt and turmeric for 15-18 minutes until soft.', hinglish: '2.5 cup paani, namak aur haldi ke saath 15-18 minute ubaalein.', hindi: '2.5 कप पानी, नमक और हल्दी के साथ 15-18 मिनट उबालें।' },
      { english: 'In a small pan, heat 1 tbsp oil and cook chopped onion, tomato or chilli for 2 minutes.', hinglish: 'Chhote pan mein tel garam kar pyaaz, tamatar ya mirch 2 minute pakayein.', hindi: 'छोटे पैन में तेल गरम कर प्याज़, टमाटर या मिर्च 2 मिनट पकाएँ।' },
      { english: 'Pour this sizzling tempering over the cooked dal and mix well. Serve hot.', hinglish: 'Garam tadka dal par daal kar achhe se mix karein, garam serve karein.', hindi: 'गरम तड़का दाल पर डालकर अच्छे से मिलाएँ, गरम परोसें।' },
    ],
    tips: [
      { english: 'Stir the dal while boiling so it does not stick to the bottom.', hinglish: 'Ubalte waqt dal ko chamte rahein taaki neeche na chipke.', hindi: 'उबालते समय दाल को चम्मते रहें ताकि नीचे न चिपके।' },
    ],
    substitutions: [
      { english: 'No tadka ingredients? The boiled dal with salt and turmeric is still nourishing.', hinglish: 'Tadka ka samaan na ho? Namak-haldi wali ubli dal bhi achhi hai.', hindi: 'तड़के का सामान न हो? नमक-हल्दी वाली उबली दाल भी अच्छी है।' },
    ],
    image: '/images/curry-rice.jpg',
  },
];

function matches(text: string, aliases: string[]): boolean {
  const lower = text.toLowerCase();
  return aliases.some((a) => lower.includes(a.toLowerCase()));
}

function restrictionBlocks(info: IngredientInfo, restrictions: string): boolean {
  if (!restrictions) return false;
  const lower = restrictions.toLowerCase();
  return info.allergens.some((a) => lower.includes(a));
}

export function generateLocalRecipe(req: RecipeRequest): Recipe {
  const lang = req.language;
  const userText = req.ingredients.join(' ').toLowerCase();
  const unavailableText = (req.unavailableIngredients ?? []).join(' ').toLowerCase();
  const restricted = req.restrictions.toLowerCase();
  const dishIdea = (req.dishIdea ?? '').toLowerCase();

  const available: IngredientInfo[] = CATALOG.filter(
    (item) =>
      matches(userText, item.aliases) &&
      !matches(unavailableText, item.aliases) &&
      !restrictionBlocks(item, req.restrictions),
  );
  const availableKeys = new Set(available.map((i) => i.key));

  // Rank templates by how many of their required + optional ingredients the user actually has,
  // respecting diet, hostel mode, restrictions and time.
  const scored = TEMPLATES.map((t) => {
    const hasRequired = t.requires.every((k) => availableKeys.has(k));
    const dietOk =
      (req.diet !== 'vegetarian' && req.diet !== 'vegan') || t.vegetarian;
    const veganOk = req.diet !== 'vegan' || t.vegan;
    const hostelOk = !req.hostelMode || t.hostelFriendly;
    const timeOk = t.prep + t.cook <= req.maxCookTimeMinutes;
    const overlap = [...t.requires, ...t.optional].filter((k) => availableKeys.has(k)).length;
    const banned = [...t.requires, ...t.optional].some((k) => {
      const info = CATALOG.find((c) => c.key === k);
      return info ? restrictionBlocks(info, req.restrictions) : false;
    });
    const outOfStock = t.requires.some((k) => {
      const info = CATALOG.find((c) => c.key === k);
      return info ? matches(unavailableText, info.aliases) : false;
    });
    const dishBoost =
      dishIdea &&
      Object.values(t.title).some((title) =>
        title
          .toLowerCase()
          .split(/[^a-z\u0900-\u097f]+/)
          .filter((word) => word.length > 3)
          .some((word) => dishIdea.includes(word)),
      )
        ? 45
        : 0;
    return {
      t,
      score: (hasRequired ? 100 : 0) + overlap * 6 + dishBoost + (t.hostelFriendly && req.hostelMode ? 8 : 0),
      allowed: hasRequired && dietOk && veganOk && hostelOk && timeOk && !banned && !outOfStock,
    };
  })
    .filter((s) => s.allowed)
    .sort((a, b) => b.score - a.score);

  const chosen = scored[0]?.t ?? TEMPLATES.find((t) => t.id === 'quick-chaat') ?? TEMPLATES[0];

  const ingredients: RecipeIngredient[] = available
    .filter(
      (i) =>
        chosen.requires.includes(i.key) ||
        chosen.optional.includes(i.key) ||
        i.category === 'pantry',
    )
    .slice(0, 12)
    .map((i) => ({
      name: i.name[lang],
      quantity: i.quantity,
      available: true,
    }));

  // Guarantee required items appear even if the user's phrasing did not match the catalog.
  for (const key of chosen.requires) {
    if (!ingredients.some((i) => i.name === (CATALOG.find((c) => c.key === key)?.name[lang] ?? key))) {
      const info = CATALOG.find((c) => c.key === key);
      if (info) ingredients.unshift({ name: info.name[lang], quantity: info.quantity, available: true });
    }
  }

  const missingOptionalIngredients = chosen.optional
    .filter((k) => !availableKeys.has(k))
    .slice(0, 5)
    .map((k) => {
      const info = CATALOG.find((c) => c.key === k);
      return info ? info.name[lang] : k;
    });

  for (const name of req.unavailableIngredients ?? []) {
    if (!missingOptionalIngredients.some((m) => m.toLocaleLowerCase().includes(name.toLocaleLowerCase()))) {
      missingOptionalIngredients.push(`Nahi hai: ${name}`);
    }
  }

  const friendlyAllergyNote: Localized = {
    english: 'Always double-check every ingredient label for your allergy. AI and offline recipes can make mistakes.',
    hinglish: 'Allergy ho to har ingredient khud check karein — AI ya offline recipe mein galti ho sakti hai.',
    hindi: 'एलर्जी हो तो हर सामग्री स्वयं जाँच लें — AI या ऑफ़लाइन रेसिपी में गलती हो सकती है।',
  };

  const tips = chosen.tips.map((t) => t[lang]);
  if (restricted) tips.push(friendlyAllergyNote[lang]);

  const prep = Math.min(chosen.prep, req.maxCookTimeMinutes);
  const cook = Math.max(0, Math.min(chosen.cook, req.maxCookTimeMinutes - prep));
  const spiceHint =
    req.taste === 'spicy' || req.taste === 'chatpata'
      ? lang === 'hindi'
        ? 'ज़्यादा मिर्च या मसाला डालकर तीखा बनाएँ।'
        : lang === 'hinglish'
          ? 'Thodi extra mirch daal kar aur teekha bana lein!'
          : 'Add a little extra chilli or spice to make it hotter.'
      : undefined;
  if (spiceHint) tips.push(spiceHint);

  return {
    recipeName: chosen.title[lang],
    description: chosen.description[lang],
    prepTimeMinutes: prep,
    cookTimeMinutes: cook,
    totalTimeMinutes: prep + cook,
    servings: 2,
    difficulty: 'Easy',
    ingredients,
    missingOptionalIngredients,
    instructions: chosen.instructions.map((s) => s[lang]),
    tips,
    substitutions: chosen.substitutions.map((s) => s[lang]),
    image: chosen.image || pickRecipeImage(chosen.title[lang], ingredients.map((i) => i.name)),
    source: 'fallback',
    generatedAt: new Date().toISOString(),
  };
}
