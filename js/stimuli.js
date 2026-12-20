/**
 * Culturally Adapted, Literacy-Free LMIC Neurosurgical Stimulus Packs
 *
 * Expanded South Asian, Himalayan, Indian, Pakistani, Sri Lankan, and Global LMIC Remit:
 *  - 26 Languages across Nepal (Nepali, Newari/Nepal Bhasa, Gurung/Tamu Kyi, Sherpa, Limbu/Yakthung,
 *    Rai/Bantawa), India (Hindi, Punjabi, Bangla, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam),
 *    Pakistan (Urdu, Punjabi, Pashto, Sindhi), Sri Lanka (Sinhala, Tamil), and Global LMICs
 *    (English, Swahili, Yoruba, French, Spanish, Portuguese, Arabic).
 *  - Indigenous/Himalayan languages carry `dialectReview: true` so teams verify village/valley
 *    pronunciation with the patient/family during pre-op baseline (editable inline per case!).
 *  - 24 high-contrast, literacy-free inline SVGs (zero text inside patient artwork).
 *  - 10 literacy-free visual Semantic Association triplets (DuLIP / IFOF ventral stream).
 */

import {
  STANDARD_LANGUAGES,
  STANDARD_LEXICONS
} from './languages-standard.js';

export const LANGUAGE_GROUPS = [
  { id: 'europe_americas', label: 'Europe & Americas (DuLIP / Standard Global)' },
  { id: 'nepal_himalaya', label: 'Nepal & Himalayan Languages' },
  { id: 'india', label: 'India — Regional & National Languages' },
  { id: 'pakistan_srilanka', label: 'Pakistan, Sri Lanka & Bangladesh' },
  { id: 'east_se_asia', label: 'East & Southeast Asia' },
  { id: 'mena_africa', label: 'Middle East & Africa' }
];

const BASE_LANGUAGES = {
  // Europe & Americas core (merged with STANDARD_LANGUAGES below)
  en:  { code: 'en',  group: 'europe_americas', name: 'English', native: 'English', region: 'Global Standard', carrier: 'This is a...', dialectReview: false },
  fr:  { code: 'fr',  group: 'europe_americas', name: 'French', native: 'Français', region: 'Europe / Francophone Africa / Canada', carrier: "C'est un(e)...", dialectReview: false },
  es:  { code: 'es',  group: 'europe_americas', name: 'Spanish', native: 'Español', region: 'Spain / Latin America', carrier: 'Esto es un(a)...', dialectReview: false },
  pt:  { code: 'pt',  group: 'europe_americas', name: 'Portuguese', native: 'Português', region: 'Brazil / Portugal / Lusophone Africa', carrier: 'Isto é um(a)...', dialectReview: false },

  // Nepal & Himalayan
  ne:  { code: 'ne',  group: 'nepal_himalaya', name: 'Nepali', native: 'नेपाली', region: 'Nepal', carrier: 'यो ... हो (Yo ... ho)', dialectReview: false },
  new: { code: 'new', group: 'nepal_himalaya', name: 'Newari (Nepal Bhasa)', native: 'नेपाल भाषा', region: 'Nepal (Kathmandu Valley)', carrier: 'थ्व ... खः (Thwa ... khah)', dialectReview: true },
  gvr: { code: 'gvr', group: 'nepal_himalaya', name: 'Gurung (Tamu Kyi)', native: 'तमु क्यी', region: 'Nepal (Western/Central)', carrier: 'चु ... मु (Chu ... mu)', dialectReview: true },
  xsr: { code: 'xsr', group: 'nepal_himalaya', name: 'Sherpa', native: 'शर्वा / ཤར་པ', region: 'Nepal (Solukhumbu/Himalaya)', carrier: 'दी ... यिन (Dee ... yin)', dialectReview: true },
  lif: { code: 'lif', group: 'nepal_himalaya', name: 'Limbu (Yakthung)', native: 'याक्थुङ पान', region: 'Nepal (Eastern / Limbuwan)', carrier: 'कोङ् ... लो (Kong ... lo)', dialectReview: true },
  bap: { code: 'bap', group: 'nepal_himalaya', name: 'Rai (Bantawa / Kiranti)', native: 'बान्तावा राई', region: 'Nepal (Eastern Kiranti)', carrier: 'ओको ... या (Oko ... ya)', dialectReview: true },

  // India
  hi:  { code: 'hi',  group: 'india', name: 'Hindi', native: 'हिन्दी', region: 'India', carrier: 'यह एक ... है (Yah ek ... hai)', dialectReview: false },
  pa:  { code: 'pa',  group: 'india', name: 'Punjabi', native: 'ਪੰਜਾਬੀ / پنجابی', region: 'India & Pakistan', carrier: 'ਇਹ ਇੱਕ ... ਹੈ (Eh ik ... hai)', dialectReview: false },
  mr:  { code: 'mr',  group: 'india', name: 'Marathi', native: 'मराठी', region: 'India (Maharashtra)', carrier: 'हे ... आहे (He ... aahe)', dialectReview: false },
  gu:  { code: 'gu',  group: 'india', name: 'Gujarati', native: 'ગુજરાતી', region: 'India (Gujarat)', carrier: 'આ ... છે (Aa ... chhe)', dialectReview: false },
  ta:  { code: 'ta',  group: 'india', name: 'Tamil', native: 'தமிழ்', region: 'India & Sri Lanka', carrier: 'இது ஒரு ... (Idhu oru ...)', dialectReview: false },
  te:  { code: 'te',  group: 'india', name: 'Telugu', native: 'తెలుగు', region: 'India (AP / Telangana)', carrier: 'ఇది ఒక ... (Idi oka ...)', dialectReview: false },
  kn:  { code: 'kn',  group: 'india', name: 'Kannada', native: 'ಕನ್ನಡ', region: 'India (Karnataka)', carrier: 'ಇದು ಒಂದು ... (Idu ondu ...)', dialectReview: false },
  ml:  { code: 'ml',  group: 'india', name: 'Malayalam', native: 'മലയാളം', region: 'India (Kerala)', carrier: 'ഇത് ഒരു ... ആണ് (Idhu oru ... aanu)', dialectReview: false },

  // Pakistan, Sri Lanka & Bangladesh
  bn:  { code: 'bn',  group: 'pakistan_srilanka', name: 'Bangla (Bengali)', native: 'বাংলা', region: 'Bangladesh & India', carrier: 'এটি একটি ... (Eti ekti ...)', dialectReview: false },
  ur:  { code: 'ur',  group: 'pakistan_srilanka', name: 'Urdu', native: 'اردو', region: 'Pakistan & India', carrier: 'یہ ایک ... ہے (Yeh ek ... hai)', rtl: true, dialectReview: false },
  si:  { code: 'si',  group: 'pakistan_srilanka', name: 'Sinhala', native: 'සිංහල', region: 'Sri Lanka', carrier: 'මේ ... එකක් (Me ... ekak)', dialectReview: false },
  ps:  { code: 'ps',  group: 'pakistan_srilanka', name: 'Pashto', native: 'پښتو', region: 'Pakistan / Afghanistan', carrier: 'دا یو ... دی (Daa yo ... day)', rtl: true, dialectReview: true },
  sd:  { code: 'sd',  group: 'pakistan_srilanka', name: 'Sindhi', native: 'سنڌي', region: 'Pakistan (Sindh)', carrier: 'هي هڪ ... آهي (Hee hik ... aahe)', rtl: true, dialectReview: true },

  // Middle East & Africa core (merged with STANDARD_LANGUAGES below)
  ar:  { code: 'ar',  group: 'mena_africa', name: 'Arabic', native: 'العربية', region: 'MENA', carrier: 'هذا ... (Hadha ...)', rtl: true, dialectReview: false },
  sw:  { code: 'sw',  group: 'mena_africa', name: 'Swahili', native: 'Kiswahili', region: 'East Africa', carrier: 'Hii ni...', dialectReview: false },
  yo:  { code: 'yo',  group: 'mena_africa', name: 'Yoruba', native: 'Yorùbá', region: 'West Africa', carrier: 'Èyí ni...', dialectReview: false }
};

export const LANGUAGES = {
  ...BASE_LANGUAGES,
  ...STANDARD_LANGUAGES
};

export const REGIONAL_PACKS = {
  all: {
    id: 'all',
    name: 'Global Core — All Objects (24 items)',
    description: 'High-familiarity everyday objects across Europe, Americas, Asia & Africa.'
  },
  standard_global: {
    id: 'standard_global',
    name: 'Standard Universal / DuLIP Core (21 items)',
    description: 'Cross-cultural everyday objects excluding region-specific items (jerrycan, lantern, mortar).'
  },
  south_asia: {
    id: 'south_asia',
    name: 'South Asia & Himalaya Pack (24 items)',
    description: 'Culturally salient daily objects for India, Nepal, Pakistan, Bangladesh & Sri Lanka.'
  },
  ssa: {
    id: 'ssa',
    name: 'Sub-Saharan Africa Pack (18 items)',
    description: 'High-frequency household, agricultural & transport items (pot, jerrycan, maize, goat, mango, drum).'
  },
  latam: {
    id: 'latam',
    name: 'Latin America Pack (18 items)',
    description: 'Everyday objects avoiding US-specific bias (maize/choclo, chicken, fish, pot, bicycle, umbrella).'
  }
};

export const STIMULUS_ITEMS = [
  {
    id: 'pot',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Cooking Pot', phonetic: 'pot' },
      ne: { text: 'भाँडा / कसौंडी', phonetic: 'BHAAN-daa / ka-SAUN-dee' },
      new: { text: 'देमा / हाँडि', phonetic: 'DE-maa / HAAN-di' },
      gvr: { text: 'फो / ताप्के', phonetic: 'PHO / taap-ke' },
      xsr: { text: 'सङ् / भाँडा', phonetic: 'SANG / bhaan-daa' },
      lif: { text: 'तुक्पे / भाँडा', phonetic: 'TUK-pe' },
      bap: { text: 'खेलुम / भाँडा', phonetic: 'KHE-lum' },
      hi: { text: 'पतीला / हांडी', phonetic: 'pa-TEE-la / HAAN-dee' },
      pa: { text: 'ਪਤੀਲਾ / ਹਾਂਡੀ', phonetic: 'pa-TEE-laa' },
      mr: { text: 'पातेले', phonetic: 'paa-TE-le' },
      gu: { text: 'તપેલી', phonetic: 'ta-PE-lee' },
      ta: { text: 'பானை', phonetic: 'PAA-nai' },
      te: { text: 'కుండ / గిన్నె', phonetic: 'KUN-da / GIN-ne' },
      kn: { text: 'ಪಾತ್ರೆ / ಮಡಕೆ', phonetic: 'PAA-tre' },
      ml: { text: 'കലം / പാത്രം', phonetic: 'KA-lam' },
      bn: { text: 'হাঁড়ি', phonetic: 'HAAN-ri' },
      ur: { text: 'دیگچی / پتیلا', phonetic: 'DEG-chee / pa-TEE-la' },
      si: { text: 'මුට්ටිය / වළඳ', phonetic: 'MUT-ti-ya' },
      ps: { text: 'دیګی', phonetic: 'DEY-gay' },
      sd: { text: 'ديڳڙو / پتيلي', phonetic: 'DEG-ro' },
      sw: { text: 'Sufuria', phonetic: 'soo-foo-REE-ah' },
      yo: { text: 'Ìkòkò', phonetic: 'ee-ko-ko' },
      fr: { text: 'Marmite', phonetic: 'mar-MEET' },
      es: { text: 'Olla', phonetic: 'OH-ya' },
      pt: { text: 'Panela', phonetic: 'pa-NEH-la' },
      ar: { text: 'قدر / حلة', phonetic: 'QIDR / HAL-la' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M88 52c0-10 8-16 14-20m18 20c0-10 8-16 14-20m18 20c0-10 8-16 14-20" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="120" cy="82" rx="68" ry="15" fill="#94a3b8" stroke="#111827" stroke-width="7"/>
      <path d="M52 82v62c0 24 30 42 68 42s68-18 68-42V82" fill="#475569" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <ellipse cx="120" cy="82" rx="68" ry="15" fill="#cbd5e1" stroke="#111827" stroke-width="7"/>
      <path d="M106 67c0-10 28-10 28 0" fill="none" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
      <path d="M52 104H30c-8 0-8 22 0 22h22M188 104h22c8 0 8 22 0 22h-22" fill="none" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
      <path d="M74 114c0 28 18 46 46 46" fill="none" stroke="#94a3b8" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
    </svg>`
  },
  {
    id: 'jerrycan',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa'],
    labels: {
      en: { text: 'Water Jerrycan', phonetic: 'JERRY-can' },
      ne: { text: 'जर्किन / ग्यालिन', phonetic: 'JAR-kin / GYA-lin' },
      new: { text: 'जर्किन / घः', phonetic: 'JAR-kin' },
      gvr: { text: 'जर्किन / ग्यालिन', phonetic: 'JAR-kin' },
      xsr: { text: 'जर्किन', phonetic: 'JAR-kin' },
      lif: { text: 'जर्किन', phonetic: 'JAR-kin' },
      bap: { text: 'जर्किन', phonetic: 'JAR-kin' },
      hi: { text: 'डब्बा / केन', phonetic: 'DAB-baa / kain' },
      pa: { text: 'ਕੈਨ / ਡੱਬਾ', phonetic: 'KAIN / dab-baa' },
      mr: { text: 'कॅन / डबा', phonetic: 'KAIN / da-baa' },
      gu: { text: 'કેન / ડબ્બો', phonetic: 'KAIN / dab-bo' },
      ta: { text: 'தண்ணீர் கேன்', phonetic: 'than-NEER kain' },
      te: { text: 'నీళ్ల క్యాన్', phonetic: 'NEEL-la kyan' },
      kn: { text: 'ನೀರಿನ ಕ್ಯಾನ್', phonetic: 'NEE-ri-na kyan' },
      ml: { text: 'കന്നാസ്', phonetic: 'kan-NAAS' },
      bn: { text: 'জারিক্যান / ক্যান', phonetic: 'ja-ri-kan' },
      ur: { text: 'کین / گیلن', phonetic: 'KAIN / gai-lan' },
      si: { text: 'බූලිය / කෑන් එක', phonetic: 'BOO-li-ya' },
      ps: { text: 'بوشکه / گیلن', phonetic: 'bosh-KA' },
      sd: { text: 'گيلن / ڪين', phonetic: 'GAI-lan' },
      sw: { text: 'Mtungi / Jerikani', phonetic: 'm-TOON-gee / jeh-ree-KAH-nee' },
      yo: { text: 'Jéríkàn', phonetic: 'jeh-ree-kan' },
      fr: { text: 'Bidon', phonetic: 'bee-DOHN' },
      es: { text: 'Bidón / Galón', phonetic: 'bee-DOHN / ga-LOHN' },
      pt: { text: 'Galão', phonetic: 'ga-LAO' },
      ar: { text: 'جركن ماء', phonetic: 'JER-kan maa' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <rect x="64" y="64" width="112" height="140" rx="18" fill="#facc15" stroke="#111827" stroke-width="8"/>
      <path d="M104 64V44h48v20" fill="none" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <rect x="68" y="40" width="26" height="24" rx="5" fill="#dc2626" stroke="#111827" stroke-width="6"/>
      <rect x="114" y="54" width="32" height="10" rx="4" fill="#fef08a"/>
      <path d="M88 106l64 64M152 106l-64 64" stroke="#ca8a04" stroke-width="10" stroke-linecap="round"/>
      <rect x="82" y="96" width="76" height="84" rx="10" fill="none" stroke="#111827" stroke-width="5"/>
    </svg>`
  },
  {
    id: 'maize',
    category: 'food',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Maize / Corn', phonetic: 'mayz / korn' },
      ne: { text: 'मकै', phonetic: 'ma-KAI' },
      new: { text: 'कःनि', phonetic: 'KA-ni' },
      gvr: { text: 'मकै / मकइ', phonetic: 'ma-KAI' },
      xsr: { text: 'मकै / असोम', phonetic: 'ma-KAI' },
      lif: { text: 'मकै', phonetic: 'ma-KAI' },
      bap: { text: 'मकै', phonetic: 'ma-KAI' },
      hi: { text: 'मक्का / भुट्टा', phonetic: 'MAK-kaa / BHUT-taa' },
      pa: { text: 'ਮੱਕੀ / ਛੱਲੀ', phonetic: 'MAK-kee / CHHAL-lee' },
      mr: { text: 'मका', phonetic: 'ma-KAA' },
      gu: { text: 'મકાઈ', phonetic: 'ma-KAA-ee' },
      ta: { text: 'சோளம்', phonetic: 'SO-lam' },
      te: { text: 'మొక్కజొన్న', phonetic: 'mok-ka-JON-na' },
      kn: { text: 'ಮೆಕ್ಕೆಜೋಳ', phonetic: 'mek-ke-JO-la' },
      ml: { text: 'ചോളം', phonetic: 'CHO-lam' },
      bn: { text: 'ভুট্টা', phonetic: 'BHOOT-taa' },
      ur: { text: 'مکئی / بھٹہ', phonetic: 'ma-KAI / BHUT-taa' },
      si: { text: 'බඩඉරිඟු', phonetic: 'ba-da-i-RIN-gu' },
      ps: { text: 'جوار', phonetic: 'ju-WAAR' },
      sd: { text: 'مڪئي', phonetic: 'ma-KAI' },
      sw: { text: 'Mahindi', phonetic: 'mah-HEEN-dee' },
      yo: { text: 'Àgbàdo', phonetic: 'ah-gbah-doh' },
      fr: { text: 'Maïs', phonetic: 'mah-EES' },
      es: { text: 'Maíz / Choclo', phonetic: 'mah-EES / CHOH-klo' },
      pt: { text: 'Milho', phonetic: 'MEEL-yoo' },
      ar: { text: 'ذرة', phonetic: 'DHU-ra' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="120" cy="108" rx="34" ry="74" fill="#facc15" stroke="#111827" stroke-width="7"/>
      <path d="M96 64h48M90 88h60M88 112h64M92 136h56M106 40v120M120 34v136M134 40v120" stroke="#ca8a04" stroke-width="4.5"/>
      <path d="M120 198c-44-6-68-42-66-92 18 16 32 42 42 74" fill="#16a34a" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M120 198c44-6 68-42 66-92-18 16-32 42-42 74" fill="#22c55e" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M120 198v16" stroke="#111827" stroke-width="10" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'mango',
    category: 'food',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Mango', phonetic: 'MANG-goh' },
      ne: { text: 'आँप', phonetic: 'AAMP' },
      new: { text: 'आँप / अम्बः', phonetic: 'AAMP' },
      gvr: { text: 'आँप', phonetic: 'AAMP' },
      xsr: { text: 'आँप', phonetic: 'AAMP' },
      lif: { text: 'आँप / आम्बे', phonetic: 'AAMP' },
      bap: { text: 'आँप / आम्बी', phonetic: 'AAMP' },
      hi: { text: 'आम', phonetic: 'AAM' },
      pa: { text: 'ਅੰਬ', phonetic: 'AMB' },
      mr: { text: 'आंबा', phonetic: 'AAM-baa' },
      gu: { text: 'કેરી', phonetic: 'KE-ree' },
      ta: { text: 'மாம்பழம்', phonetic: 'MAAM-pa-zham' },
      te: { text: 'మామిడి పండు', phonetic: 'MAA-mi-di' },
      kn: { text: 'ಮಾವಿನ ಹಣ್ಣು', phonetic: 'MAA-vi-na han-nu' },
      ml: { text: 'മാങ്ങ', phonetic: 'MAAN-ga' },
      bn: { text: 'আম', phonetic: 'AAM' },
      ur: { text: 'آم', phonetic: 'AAM' },
      si: { text: 'අඹ', phonetic: 'AM-ba' },
      ps: { text: 'آم', phonetic: 'AAM' },
      sd: { text: 'انب', phonetic: 'AMB' },
      sw: { text: 'Embe', phonetic: 'EHM-beh' },
      yo: { text: 'Mángòrò', phonetic: 'mahn-go-ro' },
      fr: { text: 'Mangue', phonetic: 'mahng' },
      es: { text: 'Mango', phonetic: 'MAHN-goh' },
      pt: { text: 'Manga', phonetic: 'MAHN-ga' },
      ar: { text: 'مانجو', phonetic: 'MAAN-go' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="55%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>
      </defs>
      <path d="M128 36c-2 10-4 18-8 24" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
      <path d="M124 54c24-22 54-18 60-6-12 20-38 22-60 6z" fill="#16a34a" stroke="#111827" stroke-width="6" stroke-linejoin="round"/>
      <path d="M122 58c42 0 60 36 52 78-8 44-34 68-66 64-28-4-44-24-40-46 4-18 14-26 12-46-2-28 14-50 42-50z" fill="url(#mgGrad)" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <path d="M144 84c12 16 14 40 6 62" fill="none" stroke="#fef3c7" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
    </svg>`
  },
  {
    id: 'goat',
    category: 'animal',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Goat', phonetic: 'goht' },
      ne: { text: 'बाख्रा', phonetic: 'BAAKH-raa' },
      new: { text: 'च्वलय् / दुगु', phonetic: 'CHWA-le / DU-gu' },
      gvr: { text: 'रा / र', phonetic: 'RAA' },
      xsr: { text: 'रा / रमा', phonetic: 'RAA / ra-maa' },
      lif: { text: 'मेन्दाक्', phonetic: 'MEN-daak' },
      bap: { text: 'छङ्गा / बाख्रा', phonetic: 'CHHAN-gaa' },
      hi: { text: 'बकरी', phonetic: 'BAK-ree' },
      pa: { text: 'ਬੱਕਰੀ', phonetic: 'BAK-ree' },
      mr: { text: 'शेळी / बकरी', phonetic: 'SHE-lee' },
      gu: { text: 'બકરી', phonetic: 'BAK-ree' },
      ta: { text: 'ஆடு', phonetic: 'AA-du' },
      te: { text: 'మేక', phonetic: 'ME-ka' },
      kn: { text: 'ಮೇಕೆ / ಆಡು', phonetic: 'ME-ke' },
      ml: { text: 'ആട്', phonetic: 'AA-du' },
      bn: { text: 'ছাগল', phonetic: 'CHHAA-gol' },
      ur: { text: 'بکری', phonetic: 'BAK-ree' },
      si: { text: 'එළුවා', phonetic: 'e-LU-waa' },
      ps: { text: 'وزه', phonetic: 'WA-za' },
      sd: { text: 'ٻڪري', phonetic: 'BAK-ree' },
      sw: { text: 'Mbuzi', phonetic: 'm-BOO-zee' },
      yo: { text: 'Ewúrẹ́', phonetic: 'eh-woo-reh' },
      fr: { text: 'Chèvre', phonetic: 'SHEH-vruh' },
      es: { text: 'Cabra', phonetic: 'KAH-brah' },
      pt: { text: 'Cabra', phonetic: 'KAH-brah' },
      ar: { text: 'ماعز', phonetic: 'MAA-iz' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M68 134v58M88 138v54M154 138v54M172 134v58" stroke="#111827" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="122" cy="122" rx="60" ry="34" fill="#d6d3d1" stroke="#111827" stroke-width="7"/>
      <path d="M180 108l16-14" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
      <path d="M68 112L54 78l-20 8c-8 4-10 14-4 20l18 14 14-2z" fill="#e7e5e4" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M40 116l-4 18 12-10" fill="#78716c" stroke="#111827" stroke-width="5" stroke-linejoin="round"/>
      <path d="M54 78c-2-18 8-30 22-32M62 80c4-14 14-24 26-24" fill="none" stroke="#57534e" stroke-width="8" stroke-linecap="round"/>
      <circle cx="48" cy="92" r="4.5" fill="#111827"/>
    </svg>`
  },
  {
    id: 'chicken',
    category: 'animal',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Chicken', phonetic: 'CHIK-en' },
      ne: { text: 'कुखुरा', phonetic: 'koo-KHOO-raa' },
      new: { text: 'खा', phonetic: 'KHAA' },
      gvr: { text: 'नाका / नगा', phonetic: 'NAA-kaa' },
      xsr: { text: 'च्या / ज्या', phonetic: 'CHYAA' },
      lif: { text: 'वा', phonetic: 'WAA' },
      bap: { text: 'वा / वाक्मा', phonetic: 'WAA / waak-maa' },
      hi: { text: 'मुर्गी', phonetic: 'MOOR-gee' },
      pa: { text: 'ਮੁਰਗੀ', phonetic: 'MOOR-gee' },
      mr: { text: 'कोंबडी', phonetic: 'KOM-ba-dee' },
      gu: { text: 'મરઘી', phonetic: 'MAR-ghee' },
      ta: { text: 'கோழி', phonetic: 'KO-zhi' },
      te: { text: 'కోడి', phonetic: 'KO-di' },
      kn: { text: 'ಕೋಳಿ', phonetic: 'KO-li' },
      ml: { text: 'കോഴി', phonetic: 'KO-zhi' },
      bn: { text: 'মুরগি', phonetic: 'MOOR-gee' },
      ur: { text: 'مرغی', phonetic: 'MOOR-gee' },
      si: { text: 'කිකිළි / කුකුළා', phonetic: 'ki-KI-li / ku-KU-laa' },
      ps: { text: 'چرګه', phonetic: 'CHAR-ga' },
      sd: { text: 'ڪڪڙ', phonetic: 'KU-kar' },
      sw: { text: 'Kuku', phonetic: 'KOO-koo' },
      yo: { text: 'Adìyẹ', phonetic: 'ah-dee-yeh' },
      fr: { text: 'Poule', phonetic: 'pool' },
      es: { text: 'Gallina', phonetic: 'ga-YEE-nah' },
      pt: { text: 'Galinha', phonetic: 'ga-LEEN-ya' },
      ar: { text: 'دجاجة', phonetic: 'da-JAA-ja' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M108 164v32m0 0l-14 8m14-8l12 8M138 164v32m0 0l-12 8m12-8l14 8" stroke="#d97706" stroke-width="7" stroke-linecap="round"/>
      <path d="M72 110c-2-26 20-42 36-26 14 14 26 18 52 14 18-4 32-24 40-34 4 20 2 44-10 62-12 24-36 42-68 42-34 0-54-22-50-58z" fill="#fef3c7" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M76 76c-4-14 8-20 14-10 4-14 18-12 18 2 8-8 18 0 12 12z" fill="#dc2626" stroke="#111827" stroke-width="5"/>
      <polygon points="72,94 46,102 72,110" fill="#f59e0b" stroke="#111827" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="76" cy="116" rx="6" ry="9" fill="#dc2626" stroke="#111827" stroke-width="4"/>
      <circle cx="84" cy="96" r="5" fill="#111827"/>
      <path d="M108 124c16 14 38 12 52-4" fill="none" stroke="#92400e" stroke-width="6" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'fish',
    category: 'animal',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Fish', phonetic: 'fish' },
      ne: { text: 'माछा', phonetic: 'MAA-chhaa' },
      new: { text: 'न्या', phonetic: 'NYAA' },
      gvr: { text: 'तार्ङा / ङा', phonetic: 'TAAR-ngaa / NGAA' },
      xsr: { text: 'ङा / न्या', phonetic: 'NGAA / NYAA' },
      lif: { text: 'ङा', phonetic: 'NGAA' },
      bap: { text: 'ङा', phonetic: 'NGAA' },
      hi: { text: 'मछली', phonetic: 'MACHH-lee' },
      pa: { text: 'ਮੱਛੀ', phonetic: 'MACHH-chhee' },
      mr: { text: 'मासा', phonetic: 'MAA-saa' },
      gu: { text: 'માછલી', phonetic: 'MAACHH-lee' },
      ta: { text: 'மீன்', phonetic: 'MEEN' },
      te: { text: 'చేప', phonetic: 'CHE-pa' },
      kn: { text: 'ಮೀನು', phonetic: 'MEE-nu' },
      ml: { text: 'മീൻ', phonetic: 'MEEN' },
      bn: { text: 'মাছ', phonetic: 'MAACHH' },
      ur: { text: 'مچھلی', phonetic: 'MACHH-lee' },
      si: { text: 'මාළුවා', phonetic: 'MAA-lu-waa' },
      ps: { text: 'کب / ماهي', phonetic: 'KAB / maa-HEE' },
      sd: { text: 'مڇي', phonetic: 'MA-chhee' },
      sw: { text: 'Samaki', phonetic: 'sah-MAH-kee' },
      yo: { text: 'Ẹja', phonetic: 'eh-jah' },
      fr: { text: 'Poisson', phonetic: 'pwah-SOHN' },
      es: { text: 'Pescado / Pez', phonetic: 'pes-KAH-do' },
      pt: { text: 'Peixe', phonetic: 'PAY-shee' },
      ar: { text: 'سمكة', phonetic: 'SA-ma-ka' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <polygon points="164,120 212,76 204,120 212,164" fill="#0284c7" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M98 76c16-20 42-20 56-4" fill="#0284c7" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M32 120c24-44 88-54 138 0-50 54-114 44-138 0z" fill="#38bdf8" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <path d="M84 92c-10 18-10 38 0 56" fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round"/>
      <path d="M112 96c-8 16-8 32 0 48M136 100c-6 12-6 28 0 40" fill="none" stroke="#0369a1" stroke-width="5" stroke-linecap="round"/>
      <circle cx="62" cy="112" r="7" fill="#111827"/>
    </svg>`
  },
  {
    id: 'bicycle',
    category: 'transport',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Bicycle', phonetic: 'BYE-si-kul' },
      ne: { text: 'साइकल', phonetic: 'SYE-kal' },
      new: { text: 'साइकल', phonetic: 'SYE-kal' },
      gvr: { text: 'साइकल', phonetic: 'SYE-kal' },
      xsr: { text: 'साइकल', phonetic: 'SYE-kal' },
      lif: { text: 'साइकल', phonetic: 'SYE-kal' },
      bap: { text: 'साइकल', phonetic: 'SYE-kal' },
      hi: { text: 'साइकिल', phonetic: 'SYE-kil' },
      pa: { text: 'ਸਾਈਕਲ', phonetic: 'SYE-kal' },
      mr: { text: 'सायकल', phonetic: 'SYE-kal' },
      gu: { text: 'સાયકલ', phonetic: 'SYE-kal' },
      ta: { text: 'மிதிவண்டி / சைக்கிள்', phonetic: 'mi-dhi-VAN-di / sye-kil' },
      te: { text: 'సైకిల్', phonetic: 'SYE-kil' },
      kn: { text: 'ಸೈಕಲ್', phonetic: 'SYE-kal' },
      ml: { text: 'സൈക്കിൾ', phonetic: 'SYE-kil' },
      bn: { text: 'সাইকেল', phonetic: 'SYE-kel' },
      ur: { text: 'سائیکل', phonetic: 'SYE-kil' },
      si: { text: 'බයිසිකලය', phonetic: 'bye-si-KA-la-ya' },
      ps: { text: 'بایسکل', phonetic: 'bye-si-KAL' },
      sd: { text: 'سائيڪل', phonetic: 'SYE-kal' },
      sw: { text: 'Baiskeli', phonetic: 'bye-SKEH-lee' },
      yo: { text: 'Kẹ̀kẹ́', phonetic: 'keh-keh' },
      fr: { text: 'Vélo', phonetic: 'veh-LOH' },
      es: { text: 'Bicicleta', phonetic: 'bee-see-KLEH-tah' },
      pt: { text: 'Bicicleta', phonetic: 'bee-see-KLEH-tah' },
      ar: { text: 'دراجة', phonetic: 'dar-RAA-ja' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="62" cy="156" r="38" fill="none" stroke="#111827" stroke-width="9"/>
      <circle cx="178" cy="156" r="38" fill="none" stroke="#111827" stroke-width="9"/>
      <circle cx="62" cy="156" r="6" fill="#111827"/>
      <circle cx="178" cy="156" r="6" fill="#111827"/>
      <path d="M62 156l44-58h52l20 58M106 98l12 58H62M158 98l-40 58" fill="none" stroke="#dc2626" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M90 84h28M152 76h24l8 12" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
      <path d="M106 98l-4-14M158 98l-4-22" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'bus',
    category: 'transport',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Bus', phonetic: 'bus' },
      ne: { text: 'बस / गाडी', phonetic: 'bas / GAA-dee' },
      new: { text: 'बस', phonetic: 'bas' },
      gvr: { text: 'बस / गाडी', phonetic: 'bas' },
      xsr: { text: 'बस / गाडी', phonetic: 'bas' },
      lif: { text: 'बस', phonetic: 'bas' },
      bap: { text: 'बस', phonetic: 'bas' },
      hi: { text: 'बस', phonetic: 'bas' },
      pa: { text: 'ਬੱਸ', phonetic: 'bas' },
      mr: { text: 'बस', phonetic: 'bas' },
      gu: { text: 'બસ', phonetic: 'bas' },
      ta: { text: 'பேருந்து / பஸ்', phonetic: 'PE-run-dhu / bas' },
      te: { text: 'బస్సు', phonetic: 'BAS-su' },
      kn: { text: 'ಬಸ್', phonetic: 'bas' },
      ml: { text: 'ബസ്', phonetic: 'bas' },
      bn: { text: 'বাস', phonetic: 'baas' },
      ur: { text: 'بس', phonetic: 'bas' },
      si: { text: 'බස් රථය', phonetic: 'BAS ra-tha-ya' },
      ps: { text: 'بس / موټر', phonetic: 'bas' },
      sd: { text: 'بس', phonetic: 'bas' },
      sw: { text: 'Basi / Matatu', phonetic: 'BAH-see / mah-TAH-too' },
      yo: { text: 'Bọ́ọ̀sì', phonetic: 'baw-see' },
      fr: { text: 'Bus / Car', phonetic: 'boos / kar' },
      es: { text: 'Autobús / Camión', phonetic: 'ow-toh-BOOS' },
      pt: { text: 'Ônibus', phonetic: 'OH-nee-boos' },
      ar: { text: 'حافلة / باص', phonetic: 'HAA-fi-la / baas' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="72" width="192" height="94" rx="16" fill="#2563eb" stroke="#111827" stroke-width="8"/>
      <rect x="38" y="88" width="38" height="36" rx="5" fill="#e0f2fe" stroke="#111827" stroke-width="5"/>
      <rect x="86" y="88" width="38" height="36" rx="5" fill="#e0f2fe" stroke="#111827" stroke-width="5"/>
      <rect x="134" y="88" width="38" height="36" rx="5" fill="#e0f2fe" stroke="#111827" stroke-width="5"/>
      <rect x="182" y="88" width="24" height="58" rx="5" fill="#bae6fd" stroke="#111827" stroke-width="5"/>
      <line x1="24" y1="142" x2="180" y2="142" stroke="#facc15" stroke-width="8"/>
      <circle cx="68" cy="170" r="20" fill="#334155" stroke="#111827" stroke-width="7"/>
      <circle cx="68" cy="170" r="7" fill="#cbd5e1"/>
      <circle cx="164" cy="170" r="20" fill="#334155" stroke="#111827" stroke-width="7"/>
      <circle cx="164" cy="170" r="7" fill="#cbd5e1"/>
    </svg>`
  },
  {
    id: 'bucket',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Bucket', phonetic: 'BUK-et' },
      ne: { text: 'बाल्टिन', phonetic: 'BAAL-tin' },
      new: { text: 'बाल्टि', phonetic: 'BAAL-ti' },
      gvr: { text: 'बाल्टिन', phonetic: 'BAAL-tin' },
      xsr: { text: 'बाल्टिन', phonetic: 'BAAL-tin' },
      lif: { text: 'बाल्टिन', phonetic: 'BAAL-tin' },
      bap: { text: 'बाल्टिन', phonetic: 'BAAL-tin' },
      hi: { text: 'बाल्टी', phonetic: 'BAAL-tee' },
      pa: { text: 'ਬਾਲਟੀ', phonetic: 'BAAL-tee' },
      mr: { text: 'बादली', phonetic: 'BAAD-lee' },
      gu: { text: 'ડોલ', phonetic: 'dol' },
      ta: { text: 'வாளி', phonetic: 'VAA-li' },
      te: { text: 'బకెట్ / బొక్కెన', phonetic: 'ba-KET' },
      kn: { text: 'ಬಕೆಟ್', phonetic: 'ba-KET' },
      ml: { text: 'ബക്കറ്റ് / തൊട്ടി', phonetic: 'bak-KET' },
      bn: { text: 'বালতি', phonetic: 'BAAL-tee' },
      ur: { text: 'بالٹی', phonetic: 'BAAL-tee' },
      si: { text: 'බාල්දිය', phonetic: 'BAAL-di-ya' },
      ps: { text: 'بالټۍ', phonetic: 'baal-TAY' },
      sd: { text: 'بالٽي', phonetic: 'BAAL-tee' },
      sw: { text: 'Ndoo', phonetic: 'n-DOH' },
      yo: { text: 'Bọ́kẹ́tì', phonetic: 'bo-keh-tee' },
      fr: { text: 'Seau', phonetic: 'soh' },
      es: { text: 'Balde / Cubeta', phonetic: 'BAHL-deh / koo-BEH-tah' },
      pt: { text: 'Balde', phonetic: 'BAHL-jee' },
      ar: { text: 'دلو / جردل', phonetic: 'DALW / JAR-dal' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M56 84c0-44 128-44 128 0" fill="none" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
      <polygon points="56,84 184,84 166,196 74,196" fill="#0ea5e9" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="120" cy="84" rx="64" ry="14" fill="#7dd3fc" stroke="#111827" stroke-width="7"/>
      <path d="M68 122h104" stroke="#0369a1" stroke-width="6" opacity="0.7"/>
    </svg>`
  },
  {
    id: 'broom',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Broom', phonetic: 'broom' },
      ne: { text: 'कुचो', phonetic: 'KOO-cho' },
      new: { text: 'तुफि', phonetic: 'TU-phi' },
      gvr: { text: 'फ्याँ / कुचो', phonetic: 'PHYAAN / koo-cho' },
      xsr: { text: 'ख्यो / कुचो', phonetic: 'KHYO' },
      lif: { text: 'तार्मा / कुचो', phonetic: 'TAAR-maa' },
      bap: { text: 'चेम्सु / कुचो', phonetic: 'CHEM-su' },
      hi: { text: 'झाड़ू', phonetic: 'JHAA-roo' },
      pa: { text: 'ਝਾੜੂ', phonetic: 'JHAA-roo' },
      mr: { text: 'झाडू / केरसुणी', phonetic: 'JHAA-doo' },
      gu: { text: 'સાવરણી', phonetic: 'saa-VAR-nee' },
      ta: { text: 'துடைப்பம்', phonetic: 'thu-daip-PAM' },
      te: { text: 'చీపురు', phonetic: 'CHEE-pu-ru' },
      kn: { text: 'ಪೊರಕೆ', phonetic: 'PO-ra-ke' },
      ml: { text: 'ചൂൽ', phonetic: 'CHOOL' },
      bn: { text: 'ঝাড়ু', phonetic: 'JHAA-roo' },
      ur: { text: 'جھاڑو', phonetic: 'JHAA-roo' },
      si: { text: 'කොස්ස / ඉදල', phonetic: 'KOS-sa / I-da-la' },
      ps: { text: 'جارو', phonetic: 'JAA-roo' },
      sd: { text: 'ٻهاري', phonetic: 'bu-HAA-ree' },
      sw: { text: 'Ufagio', phonetic: 'oo-fah-GEE-oh' },
      yo: { text: 'Ìgbálẹ̀', phonetic: 'ee-gbah-leh' },
      fr: { text: 'Balai', phonetic: 'bah-LAY' },
      es: { text: 'Escoba', phonetic: 'es-KOH-bah' },
      pt: { text: 'Vassoura', phonetic: 'va-SOH-rah' },
      ar: { text: 'مكنسة', phonetic: 'MIK-na-sa' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <line x1="176" y1="30" x2="100" y2="128" stroke="#92400e" stroke-width="14" stroke-linecap="round"/>
      <line x1="176" y1="30" x2="100" y2="128" stroke="#111827" stroke-width="4" stroke-linecap="round" opacity="0.25"/>
      <path d="M90 118l24 18-32 76-48-36z" fill="#eab308" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M84 128l24 18" stroke="#dc2626" stroke-width="12" stroke-linecap="round"/>
      <path d="M80 144l-24 42M92 152l-20 46M102 158l-16 46" stroke="#a16207" stroke-width="5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'key',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Key', phonetic: 'kee' },
      ne: { text: 'साँचो / चाबी', phonetic: 'SAAN-cho / CHAA-bee' },
      new: { text: 'ताचा', phonetic: 'TAA-chaa' },
      gvr: { text: 'साँचो / चाबी', phonetic: 'SAAN-cho' },
      xsr: { text: 'देमिक / चाबी', phonetic: 'DE-mik' },
      lif: { text: 'साँचो / चाबी', phonetic: 'SAAN-cho' },
      bap: { text: 'साँचो / चाबी', phonetic: 'SAAN-cho' },
      hi: { text: 'चाबी', phonetic: 'CHAA-bee' },
      pa: { text: 'ਚਾਬੀ', phonetic: 'CHAA-bee' },
      mr: { text: 'किल्ली / चावी', phonetic: 'KIL-lee / CHAA-vee' },
      gu: { text: 'ચાવી', phonetic: 'CHAA-vee' },
      ta: { text: 'சாவி', phonetic: 'SAA-vi' },
      te: { text: 'తాళం చెవి', phonetic: 'TAA-lam che-vi' },
      kn: { text: 'ಬೀಗದ ಕೈ', phonetic: 'BEE-ga-da kai' },
      ml: { text: 'താക്കോൽ', phonetic: 'THAAK-kol' },
      bn: { text: 'চাবি', phonetic: 'CHAA-bee' },
      ur: { text: 'چابی', phonetic: 'CHAA-bee' },
      si: { text: 'යතුර', phonetic: 'YA-tu-ra' },
      ps: { text: 'کیلي / کلي', phonetic: 'kee-LEE' },
      sd: { text: 'چاٻي', phonetic: 'CHAA-bee' },
      sw: { text: 'Ufunguo', phonetic: 'oo-foon-GOO-oh' },
      yo: { text: 'Kọ́kọ́rọ́', phonetic: 'ko-ko-ro' },
      fr: { text: 'Clé', phonetic: 'klay' },
      es: { text: 'Llave', phonetic: 'YAH-veh' },
      pt: { text: 'Chave', phonetic: 'SHAH-vee' },
      ar: { text: 'مفتاح', phonetic: 'mif-TAAH' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="76" cy="120" r="38" fill="#fbbf24" stroke="#111827" stroke-width="8"/>
      <circle cx="72" cy="120" r="14" fill="#ffffff" stroke="#111827" stroke-width="7"/>
      <path d="M114 110h92v20h-20v24h-18v-24h-16v18h-18v-18h-20z" fill="#fbbf24" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
    </svg>`
  },
  {
    id: 'cup',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Cup / Mug', phonetic: 'kup' },
      ne: { text: 'कप / गिलास', phonetic: 'kap' },
      new: { text: 'ख्वला / कप', phonetic: 'KHWA-laa / kap' },
      gvr: { text: 'कप', phonetic: 'kap' },
      xsr: { text: 'कोरे / कप', phonetic: 'KO-re' },
      lif: { text: 'कप', phonetic: 'kap' },
      bap: { text: 'कप', phonetic: 'kap' },
      hi: { text: 'कप / प्याला', phonetic: 'kap / PYAA-laa' },
      pa: { text: 'ਕੱਪ / ਪਿਆਲਾ', phonetic: 'kap / pi-YAA-laa' },
      mr: { text: 'कप', phonetic: 'kap' },
      gu: { text: 'કપ', phonetic: 'kap' },
      ta: { text: 'கோப்பை / கப்', phonetic: 'KOP-pai' },
      te: { text: 'కప్పు', phonetic: 'KAP-pu' },
      kn: { text: 'ಕಪ್ / ಲೋಟ', phonetic: 'kap' },
      ml: { text: 'കപ്പ്', phonetic: 'kap-pu' },
      bn: { text: 'কাপ', phonetic: 'kap' },
      ur: { text: 'کپ / پیالہ', phonetic: 'kap / pi-YAA-la' },
      si: { text: 'කෝප්පය', phonetic: 'KOP-pa-ya' },
      ps: { text: 'پیاله', phonetic: 'pi-YAA-la' },
      sd: { text: 'ڪپ / پيالو', phonetic: 'kap / pi-YAA-lo' },
      sw: { text: 'Kikombe', phonetic: 'kee-KOM-beh' },
      yo: { text: 'Ife', phonetic: 'ee-feh' },
      fr: { text: 'Tasse', phonetic: 'tahss' },
      es: { text: 'Taza', phonetic: 'TAH-sah' },
      pt: { text: 'Xícara / Caneca', phonetic: 'SHEE-ka-rah' },
      ar: { text: 'كوب / فنجان', phonetic: 'koob / fin-JAAN' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M164 90h20c20 0 24 48 0 54h-20" fill="none" stroke="#111827" stroke-width="11" stroke-linecap="round"/>
      <path d="M54 70h112v86c0 24-22 38-56 38s-56-14-56-38V70z" fill="#ef4444" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="110" cy="70" rx="56" ry="12" fill="#fca5a5" stroke="#111827" stroke-width="7"/>
      <path d="M74 102v46" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>
    </svg>`
  },
  {
    id: 'spoon',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Spoon', phonetic: 'spoon' },
      ne: { text: 'चम्चा', phonetic: 'CHAM-chaa' },
      new: { text: 'चम्चा', phonetic: 'CHAM-chaa' },
      gvr: { text: 'चम्चा', phonetic: 'CHAM-chaa' },
      xsr: { text: 'थुर्मा / चम्चा', phonetic: 'THUR-maa / cham-chaa' },
      lif: { text: 'चम्चा', phonetic: 'CHAM-chaa' },
      bap: { text: 'चम्चा', phonetic: 'CHAM-chaa' },
      hi: { text: 'चम्मच', phonetic: 'CHAM-mach' },
      pa: { text: 'ਚਮਚਾ', phonetic: 'CHAM-chaa' },
      mr: { text: 'चमचा', phonetic: 'CHAM-chaa' },
      gu: { text: 'ચમચી', phonetic: 'CHAM-chee' },
      ta: { text: 'கரண்டி / ஸ்பூன்', phonetic: 'ka-RAN-di' },
      te: { text: 'చెంచా', phonetic: 'CHEN-chaa' },
      kn: { text: 'ಚಮಚ', phonetic: 'CHA-ma-cha' },
      ml: { text: 'സ്പൂൺ / തവി', phonetic: 'spoon' },
      bn: { text: 'চামচ', phonetic: 'CHAA-moch' },
      ur: { text: 'چمچ', phonetic: 'CHAM-mach' },
      si: { text: 'හැන්ද', phonetic: 'HAEN-da' },
      ps: { text: 'کاچوغه / چمچه', phonetic: 'kaa-CHO-gha' },
      sd: { text: 'چمچو', phonetic: 'CHAM-cho' },
      sw: { text: 'Kijiko', phonetic: 'kee-JEE-koh' },
      yo: { text: 'Ṣíbí', phonetic: 'shee-bee' },
      fr: { text: 'Cuillère', phonetic: 'kwee-YAIR' },
      es: { text: 'Cuchara', phonetic: 'koo-CHAH-rah' },
      pt: { text: 'Colher', phonetic: 'ko-LYAIR' },
      ar: { text: 'ملعقة', phonetic: 'MIL-a-qa' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(35 120 120)">
        <ellipse cx="120" cy="68" rx="30" ry="44" fill="#cbd5e1" stroke="#111827" stroke-width="8"/>
        <ellipse cx="116" cy="64" rx="14" ry="22" fill="#f8fafc" opacity="0.8"/>
        <path d="M111 110h18l5 96c0 10-28 10-28 0z" fill="#94a3b8" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      </g>
    </svg>`
  },
  {
    id: 'knife',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Knife', phonetic: 'nyf' },
      ne: { text: 'चक्कु / छुरी', phonetic: 'CHAK-koo / CHHOO-ree' },
      new: { text: 'चुपि', phonetic: 'CHU-pi' },
      gvr: { text: 'कर्र / चक्कु', phonetic: 'KAR-ra / chak-koo' },
      xsr: { text: 'ठि / छुरी', phonetic: 'THI / chhoo-ree' },
      lif: { text: 'चक्कु / फेजा', phonetic: 'PHE-jaa / chak-koo' },
      bap: { text: 'दाब / चक्कु', phonetic: 'DAAB / chak-koo' },
      hi: { text: 'चाकू', phonetic: 'CHAA-koo' },
      pa: { text: 'ਚਾਕੂ / ਛੁਰੀ', phonetic: 'CHAA-koo' },
      mr: { text: 'सुरी / चाकू', phonetic: 'SU-ree' },
      gu: { text: 'ચપ્પુ', phonetic: 'CHAP-pu' },
      ta: { text: 'கத்தி', phonetic: 'KAT-thi' },
      te: { text: 'కత్తి', phonetic: 'KAT-thi' },
      kn: { text: 'ಚಾಕು', phonetic: 'CHAA-ku' },
      ml: { text: 'കത്തി', phonetic: 'KAT-thi' },
      bn: { text: 'ছুরি', phonetic: 'CHHOO-ree' },
      ur: { text: 'چاقو / چھری', phonetic: 'CHAA-qoo' },
      si: { text: 'පිහිය', phonetic: 'PI-hi-ya' },
      ps: { text: 'چاړه', phonetic: 'CHAA-ra' },
      sd: { text: 'ڇري / چاڪو', phonetic: 'CHHU-ree' },
      sw: { text: 'Kisu', phonetic: 'KEE-soo' },
      yo: { text: 'Ọ̀bẹ', phonetic: 'aw-beh' },
      fr: { text: 'Couteau', phonetic: 'koo-TOH' },
      es: { text: 'Cuchillo', phonetic: 'koo-CHEE-yoh' },
      pt: { text: 'Faca', phonetic: 'FAH-kah' },
      ar: { text: 'سكين', phonetic: 'sik-KEEN' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-40 120 120)">
        <path d="M40 104h108v30H64c-16 0-24-12-24-30z" fill="#cbd5e1" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
        <rect x="148" y="102" width="60" height="28" rx="10" fill="#78350f" stroke="#111827" stroke-width="8"/>
        <circle cx="166" cy="116" r="4" fill="#e2e8f0"/>
        <circle cx="188" cy="116" r="4" fill="#e2e8f0"/>
      </g>
    </svg>`
  },
  {
    id: 'shoe',
    category: 'clothing',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Shoe', phonetic: 'shoo' },
      ne: { text: 'जुत्ता', phonetic: 'JUT-taa' },
      new: { text: 'लाकां', phonetic: 'LAA-kaan' },
      gvr: { text: 'जुत्ता / पोला', phonetic: 'JUT-taa' },
      xsr: { text: 'काप्शा / जुत्ता', phonetic: 'KAAP-shaa' },
      lif: { text: 'लाङ्मुक / जुत्ता', phonetic: 'LAANG-muk / jut-taa' },
      bap: { text: 'जुत्ता', phonetic: 'JUT-taa' },
      hi: { text: 'जूता', phonetic: 'JOO-taa' },
      pa: { text: 'ਜੁੱਤੀ / ਬੂਟ', phonetic: 'JUT-tee' },
      mr: { text: 'बूट / जोडा', phonetic: 'BOOT / jo-daa' },
      gu: { text: 'બૂટ / જોડા', phonetic: 'BOOT' },
      ta: { text: 'காலணி / ஷூ', phonetic: 'KAA-la-ni' },
      te: { text: 'చెప్పు / బూటు', phonetic: 'CHEP-pu / boo-tu' },
      kn: { text: 'ಶೂ / ಚಪ್ಪಲಿ', phonetic: 'SHOO / chap-pa-li' },
      ml: { text: 'ഷൂ / ചെരുപ്പ്', phonetic: 'SHOO / che-rup-pu' },
      bn: { text: 'জুতো', phonetic: 'JOO-to' },
      ur: { text: 'جوتا', phonetic: 'JOO-taa' },
      si: { text: 'සපත්තුව', phonetic: 'sa-PAT-tu-wa' },
      ps: { text: 'بوټ / څپلۍ', phonetic: 'BOOT' },
      sd: { text: 'جوتو / بوٽ', phonetic: 'JOO-to' },
      sw: { text: 'Kiatu', phonetic: 'kee-AH-too' },
      yo: { text: 'Bàtà', phonetic: 'bah-tah' },
      fr: { text: 'Chaussure', phonetic: 'shoh-SOOR' },
      es: { text: 'Zapato', phonetic: 'sah-PAH-toh' },
      pt: { text: 'Sapato', phonetic: 'sah-PAH-too' },
      ar: { text: 'حذاء', phonetic: 'hi-DHAA' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M42 84h46l18 32c22 10 56 12 82 20 14 4 18 16 14 32H38V92c0-6 2-8 4-8z" fill="#92400e" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <rect x="34" y="164" width="172" height="18" rx="7" fill="#334155" stroke="#111827" stroke-width="7"/>
      <path d="M104 114l16-8M118 124l16-8" stroke="#fef3c7" stroke-width="6" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'umbrella',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Umbrella', phonetic: 'um-BREL-ah' },
      ne: { text: 'छाता', phonetic: 'CHHAA-taa' },
      new: { text: 'कुसा', phonetic: 'KU-saa' },
      gvr: { text: 'छाता / स्योलो', phonetic: 'CHHAA-taa' },
      xsr: { text: 'दुक् / छाता', phonetic: 'DUK / chhaa-taa' },
      lif: { text: 'छाता', phonetic: 'CHHAA-taa' },
      bap: { text: 'छाता', phonetic: 'CHHAA-taa' },
      hi: { text: 'छाता', phonetic: 'CHHAA-taa' },
      pa: { text: 'ਛਤਰੀ', phonetic: 'CHHAT-ree' },
      mr: { text: 'छत्री', phonetic: 'CHHAT-ree' },
      gu: { text: 'છત્રી', phonetic: 'CHHAT-ree' },
      ta: { text: 'குடை', phonetic: 'KU-dai' },
      te: { text: 'గొడుగు', phonetic: 'GO-du-gu' },
      kn: { text: 'ಛತ್ರಿ / ಕೊಡೆ', phonetic: 'KO-de / CHHAT-ri' },
      ml: { text: 'കുട', phonetic: 'KU-da' },
      bn: { text: 'ছাতা', phonetic: 'CHHAA-taa' },
      ur: { text: 'چھتری', phonetic: 'CHHAT-ree' },
      si: { text: 'කුඩය', phonetic: 'KU-da-ya' },
      ps: { text: 'چترۍ', phonetic: 'chat-RAY' },
      sd: { text: 'ڇٽي', phonetic: 'CHHAT-tee' },
      sw: { text: 'Mwavuli', phonetic: 'mwah-VOO-lee' },
      yo: { text: 'Agboòrùn', phonetic: 'ah-gbo-roon' },
      fr: { text: 'Parapluie', phonetic: 'pah-rah-PLWEE' },
      es: { text: 'Paraguas', phonetic: 'pah-RAH-gwahs' },
      pt: { text: 'Guarda-chuva', phonetic: 'GWAHR-dah SHOO-vah' },
      ar: { text: 'مظلة / شمسية', phonetic: 'mi-ZAL-la' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M120 42v144c0 16-24 18-24 2" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
      <path d="M32 122c6-48 44-74 88-74s82 26 88 74c-20-12-40-12-58 0-20-12-40-12-60 0-20-12-40-12-58 0z" fill="#7c3aed" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <path d="M120 48c-20 22-30 46-30 74M120 48c20 22 30 46 30 74" fill="none" stroke="#ddd6fe" stroke-width="5"/>
    </svg>`
  },
  {
    id: 'drum',
    category: 'culture',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Drum', phonetic: 'drum' },
      ne: { text: 'मादल / ढोल', phonetic: 'MAA-dal / dhol' },
      new: { text: 'धिमे / मादल', phonetic: 'DHI-me / MAA-dal' },
      gvr: { text: 'मादल / ढ्याङ्ग्रो', phonetic: 'MAA-dal' },
      xsr: { text: 'ङा / ढोल', phonetic: 'NGAA / dhol' },
      lif: { text: 'च्याब्रुङ / के', phonetic: 'CHYAA-brung / ke' },
      bap: { text: 'ढोल', phonetic: 'DHOL' },
      hi: { text: 'ढोल', phonetic: 'dhol' },
      pa: { text: 'ਢੋਲ', phonetic: 'dhol' },
      mr: { text: 'ढोल', phonetic: 'dhol' },
      gu: { text: 'ઢોલ', phonetic: 'dhol' },
      ta: { text: 'மேளம் / டிரம்', phonetic: 'ME-lam' },
      te: { text: 'డోలు / డప్పు', phonetic: 'DO-lu' },
      kn: { text: 'ಡೋಲು', phonetic: 'DO-lu' },
      ml: { text: 'ചെണ്ട / ഡ്രം', phonetic: 'CHEN-da' },
      bn: { text: 'ঢোল', phonetic: 'dhol' },
      ur: { text: 'ڈھول', phonetic: 'dhol' },
      si: { text: 'බෙරය', phonetic: 'BE-ra-ya' },
      ps: { text: 'ډول', phonetic: 'dhol' },
      sd: { text: 'دهل', phonetic: 'du-HUL' },
      sw: { text: 'Ngoma', phonetic: 'n-GOH-mah' },
      yo: { text: 'Ìlù', phonetic: 'ee-loo' },
      fr: { text: 'Tambour', phonetic: 'tahm-BOOR' },
      es: { text: 'Tambor', phonetic: 'tahm-BOHR' },
      pt: { text: 'Tambor', phonetic: 'tahm-BOHR' },
      ar: { text: 'طبلة', phonetic: 'TAB-la' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M56 76h128l-16 108c0 14-24 22-48 22s-48-8-48-22L56 76z" fill="#b45309" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="120" cy="76" rx="64" ry="18" fill="#fef3c7" stroke="#111827" stroke-width="8"/>
      <path d="M62 94l22 86 24-82 24 82 24-82 22 80" fill="none" stroke="#111827" stroke-width="5.5" stroke-linejoin="round"/>
    </svg>`
  },
  {
    id: 'lantern',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa'],
    labels: {
      en: { text: 'Lantern / Lamp', phonetic: 'LAN-tern' },
      ne: { text: 'लालटिन / बत्ती', phonetic: 'LAAL-tin / BAT-tee' },
      new: { text: 'मत / लालटिन', phonetic: 'MA-ta / laal-tin' },
      gvr: { text: 'बत्ती / लालटिन', phonetic: 'BAT-tee' },
      xsr: { text: 'छोमे / बत्ती', phonetic: 'CHHO-me' },
      lif: { text: 'बत्ती / लालटिन', phonetic: 'BAT-tee' },
      bap: { text: 'बत्ती / लालटिन', phonetic: 'BAT-tee' },
      hi: { text: 'लालटेन', phonetic: 'LAAL-ten' },
      pa: { text: 'ਲਾਲਟੈਨ / ਦੀਵਾ', phonetic: 'LAAL-tain' },
      mr: { text: 'कंदील / दिवा', phonetic: 'KAN-deel' },
      gu: { text: 'ફાનસ', phonetic: 'FAA-nas' },
      ta: { text: 'விளக்கு / லாந்தர்', phonetic: 'vi-LAK-ku' },
      te: { text: 'లాంతరు / దీపం', phonetic: 'LAAN-ta-ru' },
      kn: { text: 'ಲಾಂತರ್ / ದೀಪ', phonetic: 'LAAN-tar / dee-pa' },
      ml: { text: 'റാന്തൽ / വിളക്ക്', phonetic: 'RAAN-thal' },
      bn: { text: 'লণ্ঠন / হারিকেন', phonetic: 'LON-thon' },
      ur: { text: 'لالٹین', phonetic: 'LAAL-tain' },
      si: { text: 'ලාම්පුව', phonetic: 'LAAM-pu-wa' },
      ps: { text: 'لالټین / څراغ', phonetic: 'laal-TAIN' },
      sd: { text: 'فانوس / لالٽين', phonetic: 'faa-NOOS' },
      sw: { text: 'Taa / Koroboi', phonetic: 'taa / ko-ro-BOY' },
      yo: { text: 'Àtùpà', phonetic: 'ah-too-pah' },
      fr: { text: 'Lampe', phonetic: 'lahmp' },
      es: { text: 'Lámpara / Linterna', phonetic: 'LAHM-pah-rah' },
      pt: { text: 'Lanterna / Lampião', phonetic: 'lahn-TAIR-nah' },
      ar: { text: 'فانوس / مصباح', phonetic: 'faa-NOOS' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M92 64c0-26 56-26 56 0" fill="none" stroke="#111827" stroke-width="7"/>
      <rect x="82" y="64" width="76" height="18" rx="6" fill="#dc2626" stroke="#111827" stroke-width="7"/>
      <ellipse cx="120" cy="124" rx="44" ry="44" fill="#fef08a" stroke="#111827" stroke-width="7"/>
      <path d="M120 100c14 14 14 34 0 42-14-8-14-28 0-42z" fill="#f97316" stroke="#111827" stroke-width="5"/>
      <rect x="70" y="166" width="100" height="32" rx="10" fill="#dc2626" stroke="#111827" stroke-width="7"/>
      <path d="M74 82v84M166 82v84" stroke="#111827" stroke-width="7" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'mortar',
    category: 'household',
    packs: ['all', 'south_asia', 'ssa'],
    labels: {
      en: { text: 'Mortar & Pestle', phonetic: 'MOR-tar' },
      ne: { text: 'ओखल / खल', phonetic: 'OH-khal / khal' },
      new: { text: 'कुति / खल', phonetic: 'KU-ti' },
      gvr: { text: 'ओखल / खल', phonetic: 'OH-khal' },
      xsr: { text: 'ओखल', phonetic: 'OH-khal' },
      lif: { text: 'ओखल', phonetic: 'OH-khal' },
      bap: { text: 'ओखल', phonetic: 'OH-khal' },
      hi: { text: 'ओखली मूसल', phonetic: 'OKH-lee MOO-sal' },
      pa: { text: 'ਕੂੰਡੀ ਡੰਡਾ / ਓਖਲੀ', phonetic: 'KOON-dee dan-daa' },
      mr: { text: 'खलबत्ता', phonetic: 'KHAL-bat-taa' },
      gu: { text: 'ખાંડણી દસ્તો', phonetic: 'KHAAN-da-nee' },
      ta: { text: 'உரல் / உலக்கை', phonetic: 'U-ral' },
      te: { text: 'రోలు రోకలి', phonetic: 'RO-lu' },
      kn: { text: 'ಒರಳು ಕಲ್ಲು', phonetic: 'O-ra-lu' },
      ml: { text: 'ഉരൽ / ഉലക്ക', phonetic: 'U-ral' },
      bn: { text: 'হামানদিস্তা', phonetic: 'ha-maan-DIS-taa' },
      ur: { text: 'اونگھلی / ہاون دستہ', phonetic: 'HAA-wan das-taa' },
      si: { text: 'වංගෙඩිය', phonetic: 'van-GE-di-ya' },
      ps: { text: 'غوبل / هاونگ', phonetic: 'haa-WANG' },
      sd: { text: 'اُکري مُهري', phonetic: 'UK-ree' },
      sw: { text: 'Kinu na Mchi', phonetic: 'KEE-noo nah m-CHEE' },
      yo: { text: 'Odó àti Ọmọ-odó', phonetic: 'oh-doh' },
      fr: { text: 'Mortier et Pilon', phonetic: 'mor-TYAY' },
      es: { text: 'Mortero / Molcajete', phonetic: 'mor-TEH-roh' },
      pt: { text: 'Pilão', phonetic: 'pee-LAO' },
      ar: { text: 'هاون / مدق', phonetic: 'HAA-win' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <line x1="158" y1="36" x2="112" y2="128" stroke="#78350f" stroke-width="22" stroke-linecap="round"/>
      <line x1="158" y1="36" x2="112" y2="128" stroke="#111827" stroke-width="5" stroke-linecap="round" opacity="0.25"/>
      <path d="M56 104h128c-2 52-24 80-64 80s-62-28-64-80z" fill="#b45309" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <rect x="80" y="182" width="80" height="20" rx="6" fill="#78350f" stroke="#111827" stroke-width="7"/>
      <ellipse cx="120" cy="104" rx="64" ry="12" fill="#d97706" stroke="#111827" stroke-width="7"/>
    </svg>`
  },
  {
    id: 'tree',
    category: 'nature',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Tree', phonetic: 'tree' },
      ne: { text: 'रूख', phonetic: 'rookh' },
      new: { text: 'सिमा', phonetic: 'SI-maa' },
      gvr: { text: 'सिँ / धुँ', phonetic: 'SIN / DHUN' },
      xsr: { text: 'शिङ / दोङ्पो', phonetic: 'SHING / DONG-po' },
      lif: { text: 'सिङ / सिङ्बुङ', phonetic: 'SING / sing-bung' },
      bap: { text: 'सिङ / बुङ', phonetic: 'SING' },
      hi: { text: 'पेड़', phonetic: 'payr' },
      pa: { text: 'ਰੁੱਖ / ਦਰੱਖਤ', phonetic: 'RUKH / da-rakht' },
      mr: { text: 'झाड', phonetic: 'JHAAD' },
      gu: { text: 'ઝાડ / વૃક્ષ', phonetic: 'JHAAD' },
      ta: { text: 'மரம்', phonetic: 'MA-ram' },
      te: { text: 'చెట్టు', phonetic: 'CHET-tu' },
      kn: { text: 'ಮರ', phonetic: 'MA-ra' },
      ml: { text: 'മരം', phonetic: 'MA-ram' },
      bn: { text: 'গাছ', phonetic: 'gaachh' },
      ur: { text: 'درخت / پیڑ', phonetic: 'da-RAKHT / payr' },
      si: { text: 'ගස', phonetic: 'GA-sa' },
      ps: { text: 'ونه', phonetic: 'WA-na' },
      sd: { text: 'وڻ', phonetic: 'WAN' },
      sw: { text: 'Mti', phonetic: 'm-TEE' },
      yo: { text: 'Igi', phonetic: 'ee-gee' },
      fr: { text: 'Arbre', phonetic: 'AHR-bruh' },
      es: { text: 'Árbol', phonetic: 'AHR-bohl' },
      pt: { text: 'Árvore', phonetic: 'AHR-voh-ree' },
      ar: { text: 'شجرة', phonetic: 'SHA-ja-ra' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M104 128h32l10 78H94z" fill="#78350f" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <circle cx="120" cy="78" r="44" fill="#16a34a" stroke="#111827" stroke-width="7"/>
      <circle cx="80" cy="106" r="36" fill="#22c55e" stroke="#111827" stroke-width="7"/>
      <circle cx="160" cy="106" r="36" fill="#22c55e" stroke="#111827" stroke-width="7"/>
      <circle cx="120" cy="104" r="38" fill="#22c55e"/>
    </svg>`
  },
  {
    id: 'sun',
    category: 'nature',
    packs: ['all', 'south_asia', 'ssa', 'latam'],
    labels: {
      en: { text: 'Sun', phonetic: 'sun' },
      ne: { text: 'घाम / सूर्य', phonetic: 'ghaam / SOOR-ya' },
      new: { text: 'निभाः', phonetic: 'NI-bhaa' },
      gvr: { text: 'धिनी / ञी', phonetic: 'DHI-nee / NYEE' },
      xsr: { text: 'ञिमा', phonetic: 'NYI-maa' },
      lif: { text: 'नाम', phonetic: 'NAAM' },
      bap: { text: 'नाम', phonetic: 'NAAM' },
      hi: { text: 'सूरज', phonetic: 'SOO-raj' },
      pa: { text: 'ਸੂਰਜ', phonetic: 'SOO-raj' },
      mr: { text: 'सूर्य', phonetic: 'SOOR-ya' },
      gu: { text: 'સૂરજ', phonetic: 'SOO-raj' },
      ta: { text: 'சூரியன்', phonetic: 'SOO-ri-yan' },
      te: { text: 'సూర్యుడు', phonetic: 'SOOR-yu-du' },
      kn: { text: 'ಸೂರ್ಯ', phonetic: 'SOOR-ya' },
      ml: { text: 'സൂര്യൻ', phonetic: 'SOOR-yan' },
      bn: { text: 'সূর্য', phonetic: 'SHOOR-jo' },
      ur: { text: 'سورج', phonetic: 'SOO-raj' },
      si: { text: 'ඉර / සූර්යයා', phonetic: 'I-ra' },
      ps: { text: 'لمر', phonetic: 'LMAR' },
      sd: { text: 'سج', phonetic: 'SIJ' },
      sw: { text: 'Jua', phonetic: 'JOO-ah' },
      yo: { text: 'Oòrùn', phonetic: 'oh-roon' },
      fr: { text: 'Soleil', phonetic: 'soh-LAY' },
      es: { text: 'Sol', phonetic: 'sohl' },
      pt: { text: 'Sol', phonetic: 'sohl' },
      ar: { text: 'شمس', phonetic: 'shams' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#f59e0b" stroke-width="12" stroke-linecap="round">
        <line x1="120" y1="24" x2="120" y2="52"/>
        <line x1="120" y1="188" x2="120" y2="216"/>
        <line x1="24" y1="120" x2="52" y2="120"/>
        <line x1="188" y1="120" x2="216" y2="120"/>
        <line x1="52" y1="52" x2="72" y2="72"/>
        <line x1="168" y1="168" x2="188" y2="188"/>
        <line x1="188" y1="52" x2="168" y2="72"/>
        <line x1="72" y1="168" x2="52" y2="188"/>
      </g>
      <circle cx="120" cy="120" r="46" fill="#facc15" stroke="#111827" stroke-width="8"/>
    </svg>`
  },
  {
    id: 'hat',
    category: 'clothing',
    packs: ['all', 'south_asia', 'latam', 'ssa'],
    labels: {
      en: { text: 'Hat / Cap', phonetic: 'hat' },
      ne: { text: 'टोपी', phonetic: 'TOH-pee' },
      new: { text: 'तपुलि', phonetic: 'TA-pu-li' },
      gvr: { text: 'टोपी', phonetic: 'TOH-pee' },
      xsr: { text: 'शामो / टोपी', phonetic: 'SHAA-mo' },
      lif: { text: 'टोपी', phonetic: 'TOH-pee' },
      bap: { text: 'टोपी', phonetic: 'TOH-pee' },
      hi: { text: 'टोपी', phonetic: 'TOH-pee' },
      pa: { text: 'ਟੋਪੀ', phonetic: 'TOH-pee' },
      mr: { text: 'टोपी', phonetic: 'TOH-pee' },
      gu: { text: 'ટોપી', phonetic: 'TOH-pee' },
      ta: { text: 'தொப்பி', phonetic: 'THOP-pi' },
      te: { text: 'టోపీ', phonetic: 'TOH-pee' },
      kn: { text: 'ಟೋಪಿ', phonetic: 'TOH-pee' },
      ml: { text: 'തൊപ്പി', phonetic: 'THOP-pi' },
      bn: { text: 'টুপি', phonetic: 'TOO-pee' },
      ur: { text: 'ٹوپی', phonetic: 'TOH-pee' },
      si: { text: 'තොප්පිය', phonetic: 'THOP-pi-ya' },
      ps: { text: 'خوولۍ / ټوپۍ', phonetic: 'khu-LAY' },
      sd: { text: 'ٽوپي', phonetic: 'TOH-pee' },
      sw: { text: 'Kofia', phonetic: 'ko-FEE-ah' },
      yo: { text: 'Fìlà', phonetic: 'fee-lah' },
      fr: { text: 'Chapeau', phonetic: 'shah-POH' },
      es: { text: 'Sombrero', phonetic: 'sohm-BREH-roh' },
      pt: { text: 'Chapéu', phonetic: 'shah-PEH-oo' },
      ar: { text: 'قبعة', phonetic: 'QUB-ba-a' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="120" cy="148" rx="92" ry="26" fill="#d97706" stroke="#111827" stroke-width="8"/>
      <path d="M64 142c4-52 24-76 56-76s52 24 56 76z" fill="#f59e0b" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <path d="M66 130c34 12 74 12 108 0" fill="none" stroke="#dc2626" stroke-width="14"/>
    </svg>`
  },
  {
    id: 'book',
    category: 'household',
    packs: ['all', 'south_asia', 'latam'],
    labels: {
      en: { text: 'Book', phonetic: 'book' },
      ne: { text: 'किताब / पुस्तक', phonetic: 'ki-TAAB' },
      new: { text: 'सफू', phonetic: 'SA-phoo' },
      gvr: { text: 'छो / किताब', phonetic: 'CHHO / ki-taab' },
      xsr: { text: 'पेचा / किताब', phonetic: 'PE-chaa / ki-taab' },
      lif: { text: 'साप्ला / किताब', phonetic: 'SAAP-laa' },
      bap: { text: 'किताब / छाप्ला', phonetic: 'ki-TAAB' },
      hi: { text: 'किताब', phonetic: 'ki-TAAB' },
      pa: { text: 'ਕਿਤਾਬ', phonetic: 'ki-TAAB' },
      mr: { text: 'पुस्तक', phonetic: 'PUS-tak' },
      gu: { text: 'ચોપડી / પુસ્તક', phonetic: 'CHOP-dee' },
      ta: { text: 'புத்தகம்', phonetic: 'PUT-tha-gam' },
      te: { text: 'పుస్తకం', phonetic: 'PUS-ta-kam' },
      kn: { text: 'ಪುಸ್ತಕ', phonetic: 'PUS-ta-ka' },
      ml: { text: 'പുസ്തകം', phonetic: 'PUS-ta-kam' },
      bn: { text: 'বই', phonetic: 'boy' },
      ur: { text: 'کتاب', phonetic: 'ki-TAAB' },
      si: { text: 'පොත', phonetic: 'PO-ta' },
      ps: { text: 'کتاب', phonetic: 'ki-TAAB' },
      sd: { text: 'ڪتاب', phonetic: 'ki-TAAB' },
      sw: { text: 'Kitabu', phonetic: 'kee-TAH-boo' },
      yo: { text: 'Ìwé', phonetic: 'ee-weh' },
      fr: { text: 'Livre', phonetic: 'LEE-vruh' },
      es: { text: 'Libro', phonetic: 'LEE-broh' },
      pt: { text: 'Livro', phonetic: 'LEE-vroo' },
      ar: { text: 'كتاب', phonetic: 'ki-TAAB' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M32 66c30-10 62-4 88 12v114c-26-16-58-22-88-12V66z" fill="#f8fafc" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <path d="M208 66c-30-10-62-4-88 12v114c26-16 58-22 88-12V66z" fill="#f1f5f9" stroke="#111827" stroke-width="8" stroke-linejoin="round"/>
      <path d="M52 96c18-4 36 0 50 8M52 122c18-4 36 0 50 8M52 148c18-4 36 0 50 8M188 96c-18-4-36 0-50 8M188 122c-18-4-36 0-50 8M188 148c-18-4-36 0-50 8" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
    </svg>`
  }
];

export const SEMANTIC_TRIPLETS = [
  { id: 'sem-1', target: 'fish', correct: 'bucket', distractor: 'shoe', rationale: 'Water/aquatic association' },
  { id: 'sem-2', target: 'maize', correct: 'pot', distractor: 'umbrella', rationale: 'Cooking/food preparation' },
  { id: 'sem-3', target: 'mango', correct: 'tree', distractor: 'bicycle', rationale: 'Fruit grows on tree' },
  { id: 'sem-4', target: 'cup', correct: 'spoon', distractor: 'drum', rationale: 'Eating/drinking utensils' },
  { id: 'sem-5', target: 'sun', correct: 'umbrella', distractor: 'knife', rationale: 'Shade/weather protection' },
  { id: 'sem-6', target: 'goat', correct: 'chicken', distractor: 'key', rationale: 'Livestock / domestic animals' },
  { id: 'sem-7', target: 'bicycle', correct: 'bus', distractor: 'mortar', rationale: 'Vehicles / transport' },
  { id: 'sem-8', target: 'jerrycan', correct: 'bucket', distractor: 'hat', rationale: 'Water storage vessels' },
  { id: 'sem-9', target: 'shoe', correct: 'hat', distractor: 'fish', rationale: 'Wearable clothing items' },
  { id: 'sem-10', target: 'knife', correct: 'pot', distractor: 'sun', rationale: 'Kitchen / cooking tools' }
];

// Verified open-access standardized drawings (MULTIMAP BSD-3-Clause & MultiPic CC BY 4.0)
const STANDARD_OBJECT_ASSETS = {
  bicycle:  { src: './assets/stimuli/multimap/bicycle.png',  source: 'MULTIMAP', itemRef: 'Bicicleta', license: 'BSD-3-Clause', normNote: 'Concreteness 6.55/7 (BCBL)' },
  bucket:   { src: './assets/stimuli/multimap/bucket.png',   source: 'MULTIMAP', itemRef: 'Cubo',      license: 'BSD-3-Clause', normNote: 'Verified awake noun (BCBL)' },
  cup:      { src: './assets/stimuli/multimap/cup.png',      source: 'MULTIMAP', itemRef: 'Taza',      license: 'BSD-3-Clause', normNote: 'Concreteness 6.50/7 (BCBL)' },
  fish:     { src: './assets/stimuli/multimap/fish.png',     source: 'MULTIMAP', itemRef: 'Pescado',   license: 'BSD-3-Clause', normNote: 'Concreteness 6.67/7 (BCBL)' },
  hat:      { src: './assets/stimuli/multimap/hat.png',      source: 'MULTIMAP', itemRef: 'Sombrero',  license: 'BSD-3-Clause', normNote: 'Concreteness 6.76/7 (BCBL)' },
  key:      { src: './assets/stimuli/multimap/key.png',      source: 'MULTIMAP', itemRef: 'LLave',     license: 'BSD-3-Clause', normNote: 'Concreteness 6.38/7 (BCBL)' },
  knife:    { src: './assets/stimuli/multimap/knife.png',    source: 'MULTIMAP', itemRef: 'Cuchillo',  license: 'BSD-3-Clause', normNote: 'Concreteness 6.59/7 (BCBL)' },
  sun:      { src: './assets/stimuli/multimap/sun.png',      source: 'MULTIMAP', itemRef: 'Sol',       license: 'BSD-3-Clause', normNote: 'Concreteness 6.73/7 (BCBL)' },
  tree:     { src: './assets/stimuli/multimap/tree.png',     source: 'MULTIMAP', itemRef: 'Arbol',     license: 'BSD-3-Clause', normNote: 'Concreteness 6.86/7 (BCBL)' },
  umbrella: { src: './assets/stimuli/multimap/umbrella.png', source: 'MULTIMAP', itemRef: 'Paraguas',  license: 'BSD-3-Clause', normNote: 'Concreteness 6.68/7 (BCBL)' },
  pot:      { src: './assets/stimuli/multipic/pot.png',      source: 'MultiPic', itemRef: '#369',      license: 'CC BY 4.0',    normNote: '100% US modal agreement' },
  maize:    { src: './assets/stimuli/multipic/maize.png',    source: 'MultiPic', itemRef: '#587',      license: 'CC BY 4.0',    normNote: '93.7% US / 80.6% UK modal' },
  goat:     { src: './assets/stimuli/multipic/goat.png',     source: 'MultiPic', itemRef: '#354',      license: 'CC BY 4.0',    normNote: '100% US / 95.9% UK modal' },
  chicken:  { src: './assets/stimuli/multipic/chicken.png',  source: 'MultiPic', itemRef: '#454',      license: 'CC BY 4.0',    normNote: '70.7% UK / 90% ES modal' },
  bus:      { src: './assets/stimuli/multipic/bus.png',      source: 'MultiPic', itemRef: '#273',      license: 'CC BY 4.0',    normNote: '96.3% US / 97.0% UK modal' },
  broom:    { src: './assets/stimuli/multipic/broom.png',    source: 'MultiPic', itemRef: '#590',      license: 'CC BY 4.0',    normNote: '100% US / 93.8% UK modal' },
  spoon:    { src: './assets/stimuli/multipic/spoon.png',    source: 'MultiPic', itemRef: '#564',      license: 'CC BY 4.0',    normNote: '100% US / 100% UK modal' },
  shoe:     { src: './assets/stimuli/multipic/shoe.png',     source: 'MultiPic', itemRef: '#541',      license: 'CC BY 4.0',    normNote: '88.3% US / 94.0% UK modal' },
  drum:     { src: './assets/stimuli/multipic/drum.png',     source: 'MultiPic', itemRef: '#278',      license: 'CC BY 4.0',    normNote: '91.1% US / 100% UK modal' },
  book:     { src: './assets/stimuli/multipic/book.png',     source: 'MultiPic', itemRef: '#505',      license: 'CC BY 4.0',    normNote: '92.4% US / 100% UK modal' }
};

// Merge 26 standard global languages + standard_global pack membership + standardAsset into STIMULUS_ITEMS
const NON_STANDARD_GLOBAL_IDS = new Set(['jerrycan', 'lantern', 'mortar']);
for (const item of STIMULUS_ITEMS) {
  if (STANDARD_OBJECT_ASSETS[item.id]) {
    item.standardAsset = STANDARD_OBJECT_ASSETS[item.id];
  }
  if (!NON_STANDARD_GLOBAL_IDS.has(item.id) && !item.packs.includes('standard_global')) {
    item.packs.push('standard_global');
  }
  for (const [langCode, lex] of Object.entries(STANDARD_LEXICONS)) {
    if (lex.objects && lex.objects[item.id]) {
      item.labels[langCode] = lex.objects[item.id];
    }
  }
}

export function getStimulusById(id) {
  return STIMULUS_ITEMS.find((item) => item.id === id) || STIMULUS_ITEMS[0];
}

function escapeAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render either the verified standardized drawing (MULTIMAP / MultiPic PNG) or
 * the high-contrast inline SVG fallback. Never emits text or dataset provenance
 * so the patient stage stays strictly literacy-free.
 */
export function renderStimulusVisual(item, artworkMode = 'standardized', { alt = '', className = '' } = {}) {
  if (artworkMode === 'standardized' && item?.standardAsset?.src) {
    const cls = className ? `stim-raster ${escapeAttr(className)}` : 'stim-raster';
    return `<img class="${cls}" src="${escapeAttr(item.standardAsset.src)}" alt="${escapeAttr(alt)}" decoding="async" draggable="false" />`;
  }
  return item?.svg || '';
}

/**
 * Examiner-only provenance summary (shown in Examiner Answer Strip & baseline cards,
 * never on patient display).
 */
export function getStimulusProvenance(item, artworkMode = 'standardized') {
  if (artworkMode === 'standardized' && item?.standardAsset) {
    const a = item.standardAsset;
    const shortCode = a.source === 'MULTIMAP' ? 'MM' : 'MP';
    const refPart = a.source === 'MultiPic' ? ` ${a.itemRef}` : '';
    return {
      isStandardized: true,
      shortCode,
      badge: `${a.source}${refPart} • ${a.license}`,
      detail: `${a.source} (${a.itemRef}) — ${a.normNote}`
    };
  }
  const reason = item?.standardAsset ? 'Vector mode selected' : 'Regional / unmatched item';
  return {
    isStandardized: false,
    shortCode: 'VEC',
    badge: `Vector SVG • ${reason}`,
    detail: reason
  };
}

/**
 * Supports per-case native-speaker/dialect custom overrides (crucial for regional
 * Nepalese, Indian, Pakistani, and Sri Lankan dialects verified pre-operatively).
 */
export function getLabel(item, langCode, customLabels = {}) {
  const key = `${langCode}:${item.id}`;
  if (customLabels && customLabels[key] && customLabels[key].text) {
    return customLabels[key];
  }
  return item.labels[langCode] || item.labels.en;
}
