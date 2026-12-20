/**
 * DuLIP (Dutch Linguistic Intraoperative Protocol — De Witte et al., 2015, PMID 25526520)
 * & Non-Language Awake Craniotomy Cognitive Assessment Modules:
 *   1. DuLIP Action/Verb Naming & Syntactic Sentence Completion (IFG / Fronto-Striatal / AF)
 *   2. DuLIP Phonological Repetition & Auditory Articulatory Loop (STG / SMG / AF / SLF III)
 *   3. Visuospatial Line Bisection (Right Parietal / SLF II — Thiebaut de Schotten et al., 2005)
 *   4. Social Cognition: Facial Emotion Recognition (Right AF / IFOF / Insula — Herbet et al., 2018)
 *   5. Executive Control: Literacy-Free Arrow Flanker & Go/No-Go (DLPFC / ACC / FAT — Ruis, 2018)
 *   6. Working Memory & Calculation (Parietal / Angular Gyrus — de Zwart et al., 2024)
 */

import { STANDARD_LEXICONS, SUPPLEMENTAL_EMOTIONS } from './languages-standard.js';

/* ==================== 1. DuLIP ACTION / VERB NAMING & SYNTAX ==================== */
export const ACTION_ITEMS = [
  {
    id: 'act_drink',
    verbEn: 'Drinking',
    syntaxFrameEn: 'Every day, the person ___ water.',
    tract: 'Left IFG / Broca / Fronto-striatal',
    labels: {
      en: { text: 'Drinking', phonetic: 'DRING-king' },
      ne: { text: 'पिउँदैछ / खानु', phonetic: 'pee-UN-dai-chha' },
      hi: { text: 'पी रहा है / पीना', phonetic: 'PEE ra-haa hai' },
      pa: { text: 'ਪੀ ਰਿਹਾ ਹੈ', phonetic: 'PEE ra-haa hai' },
      bn: { text: 'পান করছে / খাচ্ছে', phonetic: 'PAAN kor-chhe' },
      ur: { text: 'پی رہا ہے', phonetic: 'PEE ra-haa hai' },
      si: { text: 'බොනවා', phonetic: 'bo-na-WAA' },
      ta: { text: 'குடிக்கிறார்', phonetic: 'ku-dik-ki-RAAR' },
      te: { text: 'తాగుతున్నారు', phonetic: 'taa-gu-tun-NAA-ru' },
      mr: { text: 'पीत आहे', phonetic: 'PEET aa-he' },
      gu: { text: 'પીએ છે', phonetic: 'PEE-e chhe' },
      kn: { text: 'ಕುಡಿಯುತ್ತಿದ್ದಾರೆ', phonetic: 'ku-di-yut-tid-DAA-re' },
      ml: { text: 'കുടിക്കുന്നു', phonetic: 'ku-dik-kun-NU' },
      ps: { text: 'څښي', phonetic: 'tsak-SHEE' },
      sd: { text: 'پيئي ٿو', phonetic: 'pee-YE tho' },
      new: { text: 'त्वनेगु (त्वनाच्वंगु)', phonetic: 'twa-NE-gu' },
      gvr: { text: 'थुँबा / क्यु थुँबा', phonetic: 'THUN-baa' },
      xsr: { text: 'थुङ्गी / छु थुङ्गी', phonetic: 'THUNG-gee' },
      lif: { text: 'थुङ्मा', phonetic: 'THUNG-maa' },
      bap: { text: 'दुङ्मा', phonetic: 'DUNG-maa' },
      sw: { text: 'Anakunywa', phonetic: 'ah-nah-KOON-ywah' },
      yo: { text: 'Ń mu omi', phonetic: 'n moo oh-mee' },
      fr: { text: 'Boire (Il boit)', phonetic: 'bwahr' },
      es: { text: 'Bebiendo / Tomando', phonetic: 'beh-BYEN-doh' },
      pt: { text: 'Bebendo', phonetic: 'beh-BEN-doo' },
      ar: { text: 'يشرب', phonetic: 'YASH-rab' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="96" cy="76" r="34" fill="#fde68a" stroke="#111827" stroke-width="7"/>
      <circle cx="108" cy="70" r="4.5" fill="#111827"/>
      <path d="M54 198c4-48 22-72 52-72s48 24 52 72" fill="#38bdf8" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <g transform="rotate(-24 156 106)">
        <polygon points="134,82 178,82 170,136 142,136" fill="#0ea5e9" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
        <path d="M138 96h36" stroke="#bae6fd" stroke-width="6"/>
      </g>
      <path d="M118 92c10-2 18-2 24 4" fill="none" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'act_eat',
    verbEn: 'Eating',
    syntaxFrameEn: 'At noon, the person ___ food.',
    tract: 'Left IFG / Broca / Fronto-striatal',
    labels: {
      en: { text: 'Eating', phonetic: 'EE-ting' },
      ne: { text: 'खाँदैछ / खानु', phonetic: 'KHAAN-dai-chha' },
      hi: { text: 'खा रहा है / खाना', phonetic: 'KHAA ra-haa hai' },
      pa: { text: 'ਖਾ ਰਿਹਾ ਹੈ', phonetic: 'KHAA ra-haa hai' },
      bn: { text: 'খাচ্ছে', phonetic: 'KHAACH-chhe' },
      ur: { text: 'کھا رہا ہے', phonetic: 'KHAA ra-haa hai' },
      si: { text: 'කනවා', phonetic: 'ka-na-WAA' },
      ta: { text: 'சாப்பிடுகிறார்', phonetic: 'saap-pi-du-gi-RAAR' },
      te: { text: 'తింటున్నారు', phonetic: 'tin-tun-NAA-ru' },
      mr: { text: 'खात आहे', phonetic: 'KHAAT aa-he' },
      gu: { text: 'ખાય છે', phonetic: 'KHAAY chhe' },
      kn: { text: 'ತಿನ್ನುತ್ತಿದ್ದಾರೆ', phonetic: 'tin-nut-tid-DAA-re' },
      ml: { text: 'കഴിക്കുന്നു', phonetic: 'ka-zhik-kun-NU' },
      ps: { text: 'خوري', phonetic: 'KHO-ree' },
      sd: { text: 'کائي ٿو', phonetic: 'KHAA-ye tho' },
      new: { text: 'नयेगु / नयेच्वंगु', phonetic: 'na-YE-gu' },
      gvr: { text: 'चबा / चईमु', phonetic: 'CHA-baa' },
      xsr: { text: 'सागी / सेगी', phonetic: 'SAA-gee' },
      lif: { text: 'चमा', phonetic: 'CHA-maa' },
      bap: { text: 'चमा / चामा', phonetic: 'CHAA-maa' },
      sw: { text: 'Anakula', phonetic: 'ah-nah-KOO-lah' },
      yo: { text: 'Ń jẹun', phonetic: 'n jeh-oon' },
      fr: { text: 'Manger (Il mange)', phonetic: 'mahn-ZHAY' },
      es: { text: 'Comiendo', phonetic: 'ko-MYEN-doh' },
      pt: { text: 'Comendo', phonetic: 'ko-MEN-doo' },
      ar: { text: 'يأكل', phonetic: 'YA-kul' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="102" cy="70" r="32" fill="#fde68a" stroke="#111827" stroke-width="7"/>
      <circle cx="114" cy="66" r="4" fill="#111827"/>
      <path d="M52 162h136c-4 32-30 50-68 50s-64-18-68-50z" fill="#ef4444" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M68 162c12-18 32-24 52-24s40 6 52 24z" fill="#f8fafc" stroke="#111827" stroke-width="5"/>
      <line x1="176" y1="98" x2="128" y2="120" stroke="#475569" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="122" cy="122" rx="16" ry="10" fill="#cbd5e1" stroke="#111827" stroke-width="5"/>
    </svg>`
  },
  {
    id: 'act_sleep',
    verbEn: 'Sleeping',
    syntaxFrameEn: 'At night, the person ___.',
    tract: 'Left IFG / Temporal-Frontal',
    labels: {
      en: { text: 'Sleeping', phonetic: 'SLEE-ping' },
      ne: { text: 'सुतिरहेको / सुत्नु', phonetic: 'SOO-ti-ra-he-ko' },
      hi: { text: 'सो रहा है / सोना', phonetic: 'SO ra-haa hai' },
      pa: { text: 'ਸੌਂ ਰਿਹਾ ਹੈ', phonetic: 'SAUN ra-haa hai' },
      bn: { text: 'ঘুমাচ্ছে', phonetic: 'ghoo-MAACH-chhe' },
      ur: { text: 'سو رہا ہے', phonetic: 'SO ra-haa hai' },
      si: { text: 'නිදාගන්නවා', phonetic: 'ni-daa-gan-na-WAA' },
      ta: { text: 'தூங்குகிறார்', phonetic: 'thoon-gu-gi-RAAR' },
      te: { text: 'నిద్రపోతున్నారు', phonetic: 'ni-dra-po-tun-NAA-ru' },
      mr: { text: 'झोपला आहे', phonetic: 'JHO-plaa aa-he' },
      gu: { text: 'સૂવે છે', phonetic: 'SOO-ve chhe' },
      kn: { text: 'ಮಲಗಿದ್ದಾರೆ', phonetic: 'ma-la-gid-DAA-re' },
      ml: { text: 'ഉറങ്ങുന്നു', phonetic: 'u-ran-gun-NU' },
      ps: { text: 'ویده دی', phonetic: 'wee-DA day' },
      sd: { text: 'سمهي پيو', phonetic: 'sum-HEE pyo' },
      new: { text: 'द्यनेगु / द्यनाच्वंगु', phonetic: 'dya-NE-gu' },
      gvr: { text: 'रोबा / रोईमु', phonetic: 'RO-baa' },
      xsr: { text: 'ञाल्गी / ञाल्लु', phonetic: 'NYAAL-gee' },
      lif: { text: 'इम्मा', phonetic: 'IM-maa' },
      bap: { text: 'इम्मा', phonetic: 'IM-maa' },
      sw: { text: 'Analala', phonetic: 'ah-nah-LAH-lah' },
      yo: { text: 'Ń sùn', phonetic: 'n soon' },
      fr: { text: 'Dormir (Il dort)', phonetic: 'dor-MEER' },
      es: { text: 'Durmiendo', phonetic: 'door-MYEN-doh' },
      pt: { text: 'Dormindo', phonetic: 'dor-MEEN-doo' },
      ar: { text: 'ينام', phonetic: 'ya-NAAM' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <rect x="26" y="144" width="188" height="28" rx="8" fill="#78350f" stroke="#111827" stroke-width="7"/>
      <line x1="38" y1="172" x2="38" y2="200" stroke="#111827" stroke-width="10" stroke-linecap="round"/>
      <line x1="202" y1="172" x2="202" y2="200" stroke="#111827" stroke-width="10" stroke-linecap="round"/>
      <rect x="34" y="114" width="44" height="30" rx="12" fill="#f8fafc" stroke="#111827" stroke-width="6"/>
      <circle cx="62" cy="112" r="22" fill="#fde68a" stroke="#111827" stroke-width="6"/>
      <path d="M56 112c4 4 10 4 14 0" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round"/>
      <path d="M84 108c46-12 96-6 124 14v22H84z" fill="#3b82f6" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M164 40c-16 6-24 22-18 38 6 14 22 22 36 16-14-4-22-16-20-30 2-10 6-18 2-24z" fill="#facc15" stroke="#111827" stroke-width="5"/>
    </svg>`
  },
  {
    id: 'act_walk',
    verbEn: 'Walking',
    syntaxFrameEn: 'On the road, the person ___.',
    tract: 'Left IFG / SMA / Dorsal Stream',
    labels: {
      en: { text: 'Walking', phonetic: 'WAW-king' },
      ne: { text: 'हिँड्दैछ / हिँड्नु', phonetic: 'HEEN-dai-chha' },
      hi: { text: 'चल रहा है / चलना', phonetic: 'CHAL ra-haa hai' },
      pa: { text: 'ਤੁਰ ਰਿਹਾ ਹੈ', phonetic: 'TUR ra-haa hai' },
      bn: { text: 'হাঁটছে', phonetic: 'HAANT-chhe' },
      ur: { text: 'چل رہا ہے', phonetic: 'CHAL ra-haa hai' },
      si: { text: 'ඇවිදිනවා', phonetic: 'ae-vi-di-na-WAA' },
      ta: { text: 'நடக்கிறார்', phonetic: 'na-dak-ki-RAAR' },
      te: { text: 'నడుస్తున్నారు', phonetic: 'na-dus-tun-NAA-ru' },
      mr: { text: 'चालत आहे', phonetic: 'CHAA-lat aa-he' },
      gu: { text: 'ચાલે છે', phonetic: 'CHAA-le chhe' },
      kn: { text: 'ನಡೆಯುತ್ತಿದ್ದಾರೆ', phonetic: 'na-de-yut-tid-DAA-re' },
      ml: { text: 'നടക്കുന്നു', phonetic: 'na-dak-kun-NU' },
      ps: { text: 'روان دی / ګرځي', phonetic: 'gar-DZEE' },
      sd: { text: 'هلي ٿو', phonetic: 'ha-LEE tho' },
      new: { text: 'न्यासि वनेगु', phonetic: 'NYAA-si wa-ne-gu' },
      gvr: { text: 'प्रबा / ह्याबा', phonetic: 'PRA-baa' },
      xsr: { text: 'डोवा / दोवा', phonetic: 'DO-waa' },
      lif: { text: 'लाङ्खेक्मा / पेक्मा', phonetic: 'PEK-maa' },
      bap: { text: 'खारा / खाम्मा', phonetic: 'KHAAM-maa' },
      sw: { text: 'Anatembea', phonetic: 'ah-nah-tem-BEH-ah' },
      yo: { text: 'Ń rìn', phonetic: 'n reen' },
      fr: { text: 'Marcher (Il marche)', phonetic: 'mar-SHAY' },
      es: { text: 'Caminando', phonetic: 'kah-mee-NAHN-doh' },
      pt: { text: 'Andando / Caminhando', phonetic: 'ahn-DAHN-doo' },
      ar: { text: 'يمشي', phonetic: 'YAM-shee' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="122" cy="54" r="24" fill="#fde68a" stroke="#111827" stroke-width="7"/>
      <path d="M118 78l-8 56M116 92l-34 26M118 94l34 20M110 134l-32 62M110 134l34 28 14 34" fill="none" stroke="#111827" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="40" y1="204" x2="200" y2="204" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'act_cut',
    verbEn: 'Cutting',
    syntaxFrameEn: 'With a knife, the person ___.',
    tract: 'Left IFG / Parietal Tool Praxis',
    labels: {
      en: { text: 'Cutting', phonetic: 'KUT-ing' },
      ne: { text: 'काट्दैछ / काट्नु', phonetic: 'KAAT-dai-chha' },
      hi: { text: 'काट रहा है / काटना', phonetic: 'KAAT ra-haa hai' },
      pa: { text: 'ਕੱਟ ਰਿਹਾ ਹੈ', phonetic: 'KAT ra-haa hai' },
      bn: { text: 'কাটছে', phonetic: 'KAAT-chhe' },
      ur: { text: 'کاٹ رہا ہے', phonetic: 'KAAT ra-haa hai' },
      si: { text: 'කපනවා', phonetic: 'ka-pa-na-WAA' },
      ta: { text: 'வெட்டுகிறார்', phonetic: 'vet-tu-gi-RAAR' },
      te: { text: 'కోస్తున్నారు', phonetic: 'kos-tun-NAA-ru' },
      mr: { text: 'कापत आहे', phonetic: 'KAA-pat aa-he' },
      gu: { text: 'કાપે છે', phonetic: 'KAA-pe chhe' },
      kn: { text: 'ಕತ್ತರಿಸುತ್ತಿದ್ದಾರೆ', phonetic: 'kat-ta-ri-sut-tid-DAA-re' },
      ml: { text: 'മുറിക്കുന്നു', phonetic: 'mu-rik-kun-NU' },
      ps: { text: 'پرې کوي', phonetic: 'prey ka-WEE' },
      sd: { text: 'وڍي ٿو', phonetic: 'wa-DHEE tho' },
      new: { text: 'तायेगु / ध्यनेगु', phonetic: 'TAA-ye-gu' },
      gvr: { text: 'थाबा', phonetic: 'THAA-baa' },
      xsr: { text: 'चोकु / चेगी', phonetic: 'CHE-gee' },
      lif: { text: 'चेक्मा', phonetic: 'CHEK-maa' },
      bap: { text: 'चेक्मा / खात्मा', phonetic: 'CHEK-maa' },
      sw: { text: 'Anakata', phonetic: 'ah-nah-KAH-tah' },
      yo: { text: 'Ń gé', phonetic: 'n geh' },
      fr: { text: 'Couper (Il coupe)', phonetic: 'koo-PAY' },
      es: { text: 'Cortando', phonetic: 'kor-TAHN-doh' },
      pt: { text: 'Cortando', phonetic: 'kor-TAHN-doo' },
      ar: { text: 'يقطع', phonetic: 'YAQ-ta' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <rect x="28" y="162" width="184" height="24" rx="8" fill="#d97706" stroke="#111827" stroke-width="7"/>
      <ellipse cx="86" cy="144" rx="34" ry="22" fill="#22c55e" stroke="#111827" stroke-width="7"/>
      <ellipse cx="150" cy="144" rx="22" ry="22" fill="#4ade80" stroke="#111827" stroke-width="7"/>
      <g transform="rotate(-20 134 94)">
        <path d="M84 94h82v24H98c-10 0-14-8-14-24z" fill="#cbd5e1" stroke="#111827" stroke-width="7"/>
        <rect x="166" y="92" width="44" height="22" rx="8" fill="#78350f" stroke="#111827" stroke-width="7"/>
      </g>
    </svg>`
  },
  {
    id: 'act_cook',
    verbEn: 'Cooking',
    syntaxFrameEn: 'Over the fire, the person ___.',
    tract: 'Left IFG / Semantic-Action Network',
    labels: {
      en: { text: 'Cooking', phonetic: 'KOOK-ing' },
      ne: { text: 'पकाउँदैछ / पकाउनु', phonetic: 'pa-KAA-un-dai-chha' },
      hi: { text: 'पका रहा है / पकाना', phonetic: 'pa-KAA ra-haa hai' },
      pa: { text: 'ਪਕਾ ਰਿਹਾ ਹੈ', phonetic: 'pa-KAA ra-haa hai' },
      bn: { text: 'রান্না করছে', phonetic: 'RAAN-naa kor-chhe' },
      ur: { text: 'پکا رہا ہے', phonetic: 'pa-KAA ra-haa hai' },
      si: { text: 'උයනවා', phonetic: 'u-ya-na-WAA' },
      ta: { text: 'சமைக்கிறார்', phonetic: 'sa-maik-ki-RAAR' },
      te: { text: 'వండుతున్నారు', phonetic: 'van-du-tun-NAA-ru' },
      mr: { text: 'शिजवत आहे', phonetic: 'shi-ja-vat aa-he' },
      gu: { text: 'રાંધે છે', phonetic: 'RAAN-dhe chhe' },
      kn: { text: 'ಅಡುಗೆ ಮಾಡುತ್ತಿದ್ದಾರೆ', phonetic: 'a-du-ge maa-dut-tid-DAA-re' },
      ml: { text: 'പാചകം ചെയ്യുന്നു', phonetic: 'paa-cha-kam chey-yun-NU' },
      ps: { text: 'پخوي', phonetic: 'pa-kha-WEE' },
      sd: { text: 'رڌي ٿو', phonetic: 'ra-DHEE tho' },
      new: { text: 'थुयेगु / जा थुयेगु', phonetic: 'THU-ye-gu' },
      gvr: { text: 'स्योबा / कै स्योबा', phonetic: 'SYO-baa' },
      xsr: { text: 'चोकी / से चोकी', phonetic: 'CHO-kee' },
      lif: { text: 'थुक्मा', phonetic: 'THUK-maa' },
      bap: { text: 'खोमा / पकामा', phonetic: 'KHO-maa' },
      sw: { text: 'Anapika', phonetic: 'ah-nah-PEE-kah' },
      yo: { text: 'Ń se oúnjẹ', phonetic: 'n seh oh-oon-jeh' },
      fr: { text: 'Cuisiner', phonetic: 'kwee-zee-NAY' },
      es: { text: 'Cocinando', phonetic: 'ko-see-NAHN-doh' },
      pt: { text: 'Cozinhando', phonetic: 'ko-zee-NYAHN-doo' },
      ar: { text: 'يطبخ', phonetic: 'YAT-bukh' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M90 50c0-10 8-14 14-18m22 18c0-10 8-14 14-18" fill="none" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>
      <line x1="158" y1="36" x2="122" y2="92" stroke="#78350f" stroke-width="11" stroke-linecap="round"/>
      <path d="M56 84h128v54c0 22-26 36-64 36s-64-14-64-36V84z" fill="#475569" stroke="#111827" stroke-width="7"/>
      <ellipse cx="120" cy="84" rx="64" ry="13" fill="#cbd5e1" stroke="#111827" stroke-width="6"/>
      <path d="M84 206c-6-16 6-30 14-36 2 14 10 20 16 14 4-14 16-24 22-18 8 8 18 22 10 40z" fill="#f97316" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/>
    </svg>`
  },
  {
    id: 'act_sweep',
    verbEn: 'Sweeping',
    syntaxFrameEn: 'With a broom, the person ___.',
    tract: 'Left IFG / Parietal Praxis',
    labels: {
      en: { text: 'Sweeping', phonetic: 'SWEE-ping' },
      ne: { text: 'बढार्दैछ / बढार्नु', phonetic: 'ba-DHAAR-dai-chha' },
      hi: { text: 'झाड़ू लगा रहा है', phonetic: 'JHAA-roo la-gaa ra-haa hai' },
      pa: { text: 'ਝਾੜੂ ਲਾ ਰਿਹਾ ਹੈ', phonetic: 'JHAA-roo laa ra-haa hai' },
      bn: { text: 'ঝাঁট দিচ্ছে', phonetic: 'JHAANT dich-chhe' },
      ur: { text: 'جھاڑو دے رہا ہے', phonetic: 'JHAA-roo de ra-haa hai' },
      si: { text: 'අතුගානවා', phonetic: 'a-tu-gaa-na-WAA' },
      ta: { text: 'பெருக்குகிறார்', phonetic: 'pe-ruk-ku-gi-RAAR' },
      te: { text: 'ఊడుస్తున్నారు', phonetic: 'oo-dus-tun-NAA-ru' },
      mr: { text: 'झाडत आहे', phonetic: 'JHAA-dat aa-he' },
      gu: { text: 'વાળે છે', phonetic: 'VAA-le chhe' },
      kn: { text: 'ಗುಡಿಸುತ್ತಿದ್ದಾರೆ', phonetic: 'gu-di-sut-tid-DAA-re' },
      ml: { text: 'തൂക്കുന്നു', phonetic: 'thook-kun-NU' },
      ps: { text: 'جارو کوي', phonetic: 'jaa-ROO ka-WEE' },
      sd: { text: 'ٻهاري ڏي ٿو', phonetic: 'bu-HAA-ree de tho' },
      new: { text: 'बँ पुयेगु', phonetic: 'ban PU-ye-gu' },
      gvr: { text: 'फ्याबा / क्युँ फ्याबा', phonetic: 'PHYAA-baa' },
      xsr: { text: 'ख्यो घ्यागी', phonetic: 'KHYO ghyaa-gee' },
      lif: { text: 'सिम्मा / सफेन', phonetic: 'SIM-maa' },
      bap: { text: 'चिममा / चेम्सु', phonetic: 'CHIM-maa' },
      sw: { text: 'Anafagia', phonetic: 'ah-nah-fah-GEE-ah' },
      yo: { text: 'Ń gbálẹ̀', phonetic: 'n gbah-leh' },
      fr: { text: 'Balayer', phonetic: 'bah-leh-YAY' },
      es: { text: 'Barriendo', phonetic: 'bah-RYEN-doh' },
      pt: { text: 'Varrendo', phonetic: 'vah-HEN-doo' },
      ar: { text: 'يكنس', phonetic: 'YAK-nus' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <line x1="176" y1="36" x2="106" y2="146" stroke="#92400e" stroke-width="13" stroke-linecap="round"/>
      <path d="M92 138l28 16-24 54-52-24z" fill="#eab308" stroke="#111827" stroke-width="7" stroke-linejoin="round"/>
      <path d="M40 202h164" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
      <circle cx="136" cy="192" r="5" fill="#94a3b8"/>
      <circle cx="154" cy="184" r="6" fill="#94a3b8"/>
      <circle cx="172" cy="194" r="4.5" fill="#94a3b8"/>
    </svg>`
  },
  {
    id: 'act_clap',
    verbEn: 'Clapping',
    syntaxFrameEn: 'With both hands, the person ___.',
    tract: 'Left IFG / Bilateral SMA / Motor Praxis',
    labels: {
      en: { text: 'Clapping', phonetic: 'KLAP-ing' },
      ne: { text: 'ताली बजाउँदैछ', phonetic: 'TAA-lee ba-jaa-un-dai-chha' },
      hi: { text: 'ताली बजा रहा है', phonetic: 'TAA-lee ba-jaa ra-haa hai' },
      pa: { text: 'ਤਾੜੀ ਵਜਾ ਰਿਹਾ ਹੈ', phonetic: 'TAA-ree va-jaa ra-haa hai' },
      bn: { text: 'হাততালি দিচ্ছে', phonetic: 'HAAT-taa-lee dich-chhe' },
      ur: { text: 'تالی بجا رہا ہے', phonetic: 'TAA-lee ba-jaa ra-haa hai' },
      si: { text: 'අත්පුඩි ගහනවා', phonetic: 'at-pu-di ga-ha-na-WAA' },
      ta: { text: 'கை தட்டுகிறார்', phonetic: 'kai that-tu-gi-RAAR' },
      te: { text: 'చప్పట్లు కొడుతున్నారు', phonetic: 'chap-pat-lu ko-du-tun-NAA-ru' },
      mr: { text: 'टाळ्या वाजवत आहे', phonetic: 'TAA-lyaa vaa-ja-vat aa-he' },
      gu: { text: 'તાળી પાડે છે', phonetic: 'TAA-lee paa-de chhe' },
      kn: { text: 'ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತಿದ್ದಾರೆ', phonetic: 'chap-paa-le tat-tut-tid-DAA-re' },
      ml: { text: 'കൈയ്യടിക്കുന്നു', phonetic: 'kai-ya-dik-kun-NU' },
      ps: { text: 'چکچکې وهي', phonetic: 'chak-cha-KEY wa-hee' },
      sd: { text: 'تاڙي وڄائي ٿو', phonetic: 'TAA-ree wa-jaa-ye tho' },
      new: { text: 'ल्हाः थायेगु', phonetic: 'LHAA thaa-ye-gu' },
      gvr: { text: 'यो ठोबा / ताली', phonetic: 'YO tho-baa' },
      xsr: { text: 'लाक्पा ग्यागी', phonetic: 'LAAK-paa gyaa-gee' },
      lif: { text: 'हुक थिप्मा / ताली', phonetic: 'HUK thip-maa' },
      bap: { text: 'चुक थिप्मा / ताली', phonetic: 'CHUK thip-maa' },
      sw: { text: 'Anapiga makofi', phonetic: 'ah-nah-PEE-gah mah-KOH-fee' },
      yo: { text: 'Ń pàtẹ́wọ́', phonetic: 'n pah-teh-woh' },
      fr: { text: 'Applaudir', phonetic: 'ah-ploh-DEER' },
      es: { text: 'Aplaudiendo', phonetic: 'ah-plow-DYEN-doh' },
      pt: { text: 'Batendo palmas', phonetic: 'bah-TEN-doo PAHL-mahs' },
      ar: { text: 'يصفق', phonetic: 'yu-SAF-fiq' }
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <path d="M104 42l-6-18M126 38l8-18M146 52l16-12" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>
      <path d="M74 176l-22-56c-4-10 8-16 14-8l16 26-4-54c0-10 14-12 16-2l8 46 6-48c2-10 16-8 14 2l-4 50 10-34c4-8 16-4 12 6l-16 74z" fill="#fde68a" stroke="#111827" stroke-width="6" stroke-linejoin="round"/>
      <path d="M168 184l24-50c4-10-8-16-14-8l-18 24 8-54c2-10-12-12-16-2l-10 46-4-48c0-10-14-10-14 0l2 52-10-34c-4-8-16-4-12 6l16 70z" fill="#fbbf24" stroke="#111827" stroke-width="6" stroke-linejoin="round"/>
    </svg>`
  }
];

/* ==================== 2. DuLIP PHONOLOGICAL REPETITION (LITERACY-FREE) ==================== */
export const PHONOLOGY_ITEMS = [
  { id: 'pho-1', type: 'Diadochokinetic (Articulatory)', prompt: 'PA — TA — KA', syllables: 3, note: 'Tests motor speech programming & articulatory loop (Left vPMC / SLF III)' },
  { id: 'pho-2', type: 'Pseudoword Repetition (Simple)', prompt: 'MA — LA — NA', syllables: 3, note: 'Tests phonological assembly without semantic support (Left STG / Arcuate)' },
  { id: 'pho-3', type: 'Pseudoword Repetition (Plosive)', prompt: 'BA — DA — GA', syllables: 3, note: 'Probes voiced stop articulation & phonemic sequencing' },
  { id: 'pho-4', type: 'Pseudoword Repetition (Complex)', prompt: 'SA — RA — KA — TA', syllables: 4, note: 'High-load phonological buffer test (Left SMG / Arcuate Fasciculus)' },
  { id: 'pho-5', type: 'Pseudoword Repetition (Complex)', prompt: 'PA — NI — KA — LO', syllables: 4, note: 'Sensitive to phonemic paraphasia & conduction-type repetition arrest' },
  { id: 'pho-6', type: 'Minimal-Pair Auditory Discrimination', prompt: 'PA vs. BA   (Same or Different?)', syllables: 2, note: 'Examiner reads aloud; patient answers Same/Different (Auditory STG)' },
  { id: 'pho-7', type: 'Minimal-Pair Auditory Discrimination', prompt: 'TA vs. DA   (Same or Different?)', syllables: 2, note: 'Tests voicing discrimination without literacy requirement' },
  { id: 'pho-8', type: 'Rapid Alternating Syllables', prompt: 'KA — LA — PA — TA', syllables: 4, note: 'Detects subtle phonemic sequencing errors in posterior perisylvian cortex' }
];

/* ==================== 3. COGNITIVE: VISUOSPATIAL LINE BISECTION (SLF II) ==================== */
export const LINE_BISECTION_TRIALS = [
  { id: 'lb-1', widthPct: 76, offsetPct: 0, label: 'Standard Center Line (76%)' },
  { id: 'lb-2', widthPct: 68, offsetPct: -8, label: 'Left-Shifted Line (68%)' },
  { id: 'lb-3', widthPct: 68, offsetPct: 8, label: 'Right-Shifted Line (68%)' },
  { id: 'lb-4', widthPct: 82, offsetPct: -5, label: 'Wide Line, Left Shift (82%)' },
  { id: 'lb-5', widthPct: 60, offsetPct: 6, label: 'Medium Line, Right Shift (60%)' },
  { id: 'lb-6', widthPct: 74, offsetPct: -6, label: 'Standard Left-Shifted (74%)' }
];

/* ==================== 4. COGNITIVE: SOCIAL COGNITION / FACIAL EMOTION (RIGHT AF/IFOF) ==================== */
export const EMOTION_ITEMS = [
  {
    id: 'emo_happy',
    kdefCode: 'HA',
    tract: 'Right IFOF / Right AF / Insula',
    labels: {
      en: 'Happy / Joy',
      ne: 'खुसी (Khushi)',
      hi: 'खुश (Khush)',
      pa: 'ਖੁਸ਼ (Khush)',
      bn: 'খুশি (Khushi)',
      ur: 'خوش (Khush)',
      si: 'සතුටු (Satutu)',
      ta: 'மகிழ்ச்சி (Magizhchi)',
      es: 'Feliz / Alegre',
      fr: 'Heureux / Content',
      sw: 'Furaha',
      ar: 'سعيد (Saeed)'
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="88" fill="#fef08a" stroke="#111827" stroke-width="8"/>
      <path d="M74 96c8-12 20-12 28 0M138 96c8-12 20-12 28 0" fill="none" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
      <path d="M76 142c16 32 72 32 88 0" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'emo_sad',
    kdefCode: 'SA',
    tract: 'Right IFOF / Right AF / Amygdala',
    labels: {
      en: 'Sad / Crying',
      ne: 'दुःखी / उदास (Dukhi)',
      hi: 'उदास / दुःखी (Udaas)',
      pa: 'ਉਦਾਸ (Udaas)',
      bn: 'দুঃখী (Dukhi)',
      ur: 'اداس (Udaas)',
      si: 'දුක (Duka)',
      ta: 'சோகம் (Sogam)',
      es: 'Triste',
      fr: 'Triste',
      sw: 'Huzuni',
      ar: 'حزين (Hazeen)'
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="88" fill="#bae6fd" stroke="#111827" stroke-width="8"/>
      <path d="M72 84l28-10M168 84l-28-10" stroke="#111827" stroke-width="7" stroke-linecap="round"/>
      <circle cx="88" cy="102" r="8" fill="#111827"/>
      <circle cx="152" cy="102" r="8" fill="#111827"/>
      <path d="M158 118c8 12 8 24 0 26-8-2-8-14 0-26z" fill="#0284c7" stroke="#111827" stroke-width="4"/>
      <path d="M80 168c16-24 64-24 80 0" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'emo_angry',
    kdefCode: 'AN',
    tract: 'Right IFOF / Insula / Orbitofrontal',
    labels: {
      en: 'Angry / Mad',
      ne: 'रिसाएको (Risaa-eko)',
      hi: 'गुस्सा (Gussaa)',
      pa: 'ਗੁੱਸਾ (Gussaa)',
      bn: 'রাগান্বিত (Raag)',
      ur: 'غصہ (Ghussa)',
      si: 'තරහ (Taraha)',
      ta: 'கோபம் (Kobam)',
      es: 'Enojado',
      fr: 'En colère',
      sw: 'Hasira',
      ar: 'غاضب (Ghaadib)'
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="88" fill="#fca5a5" stroke="#111827" stroke-width="8"/>
      <path d="M70 78l34 18M170 78l-34 18" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
      <circle cx="90" cy="108" r="8" fill="#111827"/>
      <circle cx="150" cy="108" r="8" fill="#111827"/>
      <path d="M84 164c16-14 56-14 72 0" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'emo_fear',
    kdefCode: 'AF',
    tract: 'Amygdala / Uncinate / Right IFOF',
    labels: {
      en: 'Afraid / Scared',
      ne: 'डराएको (Daraa-eko)',
      hi: 'डरा हुआ (Daraa huaa)',
      pa: 'ਡਰਿਆ ਹੋਇਆ (Daryaa)',
      bn: 'ভয় পাওয়া (Bhoy)',
      ur: 'خوفزدہ / ڈرا ہوا (Daraa)',
      si: 'බය (Baya)',
      ta: 'பயம் (Bayam)',
      es: 'Asustado / Miedo',
      fr: 'Peur / Effrayé',
      sw: 'Hofu / Woga',
      ar: 'خائف (Khaa-if)'
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="88" fill="#ddd6fe" stroke="#111827" stroke-width="8"/>
      <path d="M72 78c10-12 24-12 32-4M168 78c-10-12-24-12-32-4" fill="none" stroke="#111827" stroke-width="7" stroke-linecap="round"/>
      <circle cx="88" cy="106" r="14" fill="#ffffff" stroke="#111827" stroke-width="6"/>
      <circle cx="88" cy="106" r="5" fill="#111827"/>
      <circle cx="152" cy="106" r="14" fill="#ffffff" stroke="#111827" stroke-width="6"/>
      <circle cx="152" cy="106" r="5" fill="#111827"/>
      <path d="M86 158c10-12 22-8 34-8s24-4 34 8c-12 14-56 14-68 0z" fill="#111827"/>
    </svg>`
  },
  {
    id: 'emo_surprised',
    kdefCode: 'SU',
    tract: 'Right AF / Temporal-Parietal Mentalizing',
    labels: {
      en: 'Surprised / Shocked',
      ne: 'अचम्म परेको (Achamma)',
      hi: 'हैरान (Hairaan)',
      pa: 'ਹੈਰਾਨ (Hairaan)',
      bn: 'অবাক (Obaak)',
      ur: 'حیران (Hairaan)',
      si: 'පුදුම (Puduma)',
      ta: 'ஆச்சரியம் (Aachariyam)',
      es: 'Sorprendido',
      fr: 'Surpris',
      sw: 'Mshangao',
      ar: 'مندهش (Mundahish)'
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="88" fill="#fed7aa" stroke="#111827" stroke-width="8"/>
      <path d="M74 72c10-14 24-14 32 0M134 72c10-14 24-14 32 0" fill="none" stroke="#111827" stroke-width="7" stroke-linecap="round"/>
      <circle cx="90" cy="104" r="11" fill="#111827"/>
      <circle cx="150" cy="104" r="11" fill="#111827"/>
      <ellipse cx="120" cy="158" rx="18" ry="24" fill="#111827"/>
    </svg>`
  },
  {
    id: 'emo_disgust',
    kdefCode: 'DI',
    tract: 'Anterior Insula / Right IFOF / Basal Ganglia',
    labels: {
      en: 'Disgusted / Repulsed',
      ne: 'घिन लागेको (Ghin laageko)',
      hi: 'घृणा / घिन (Ghrinaa / Ghin)',
      pa: 'ਘਿਣ (Ghin)',
      bn: 'ঘৃণা / বিরক্ত (Ghrinaa)',
      ur: 'گھن / کراہت (Ghin / Karaahat)',
      si: 'පිළිකුල (Pilikula)',
      ta: 'அருவருப்பு (Aruvaruppu)',
      es: 'Asco / Disgustado',
      fr: 'Dégoûté',
      sw: 'Kinyaa / Karaha',
      ar: 'مشمئز (Mushma-izz)'
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="88" fill="#bef264" stroke="#111827" stroke-width="8"/>
      <path d="M70 92l28 10-24 10M170 92l-28 10 24 10" fill="none" stroke="#111827" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M108 122c6-6 18-6 24 0" fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round"/>
      <path d="M78 164c12-14 26-6 42-14 16 8 30 0 42 14" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  },
  {
    id: 'emo_calm',
    kdefCode: 'NE',
    tract: 'Baseline / Neutral Affect Control',
    labels: {
      en: 'Neutral / Calm',
      ne: 'शान्त / सामान्य (Shaanta)',
      hi: 'शांत / सामान्य (Shaant)',
      pa: 'ਸ਼ਾਂਤ (Shaant)',
      bn: 'শান্ত / স্বাভাবিক (Shaanto)',
      ur: 'پرسکون / عام (Shaant)',
      si: 'සාමාන්‍ය (Saamaanya)',
      ta: 'சாதாரணம் (Saadhaaranam)',
      es: 'Tranquilo / Neutral',
      fr: 'Neutre / Calme',
      sw: 'Utulivu',
      ar: 'هادئ (Haadi)'
    },
    svg: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="88" fill="#e2e8f0" stroke="#111827" stroke-width="8"/>
      <circle cx="88" cy="104" r="9" fill="#111827"/>
      <circle cx="152" cy="104" r="9" fill="#111827"/>
      <line x1="86" y1="156" x2="154" y2="156" stroke="#111827" stroke-width="9" stroke-linecap="round"/>
    </svg>`
  }
];

/* ==================== 5. COGNITIVE: EXECUTIVE FLANKER & GO/NO-GO (DLPFC / ACC / FAT) ==================== */
export const EXECUTIVE_TRIALS = [
  { id: 'exe-1', kind: 'flanker', arrows: ['→', '→', '←', '→', '→'], answer: 'LEFT (Incongruent — inhibit flankers)', congruent: false },
  { id: 'exe-2', kind: 'flanker', arrows: ['←', '←', '→', '←', '←'], answer: 'RIGHT (Incongruent — inhibit flankers)', congruent: false },
  { id: 'exe-3', kind: 'nogo', answer: 'STOP / DO NOT RESPOND (No-Go Inhibition)', congruent: false },
  { id: 'exe-4', kind: 'flanker', arrows: ['→', '→', '→', '→', '→'], answer: 'RIGHT (Congruent baseline)', congruent: true },
  { id: 'exe-5', kind: 'flanker', arrows: ['↑', '↑', '↓', '↑', '↑'], answer: 'DOWN (Incongruent vertical)', congruent: false },
  { id: 'exe-6', kind: 'go', answer: 'TAP / SAY "GO" IMMEDIATELY', congruent: true },
  { id: 'exe-7', kind: 'flanker', arrows: ['↓', '↓', '↑', '↓', '↓'], answer: 'UP (Incongruent vertical)', congruent: false },
  { id: 'exe-8', kind: 'nogo', answer: 'STOP / DO NOT RESPOND (No-Go Inhibition)', congruent: false }
];

/* ==================== 6. COGNITIVE: WORKING MEMORY & CALCULATION (PARIETAL / AG) ==================== */
export const CALCULATION_TRIALS = [
  { id: 'calc-1', prompt: '7 + 5 = ?', answer: '12', dotsA: 7, dotsB: 5, op: '+', note: 'Simple addition (Left Angular Gyrus / IPS)' },
  { id: 'calc-2', prompt: '15 − 6 = ?', answer: '9', dotsA: 0, dotsB: 0, op: '−', note: 'Subtraction across decade boundary' },
  { id: 'calc-3', prompt: '8 + 6 = ?', answer: '14', dotsA: 8, dotsB: 6, op: '+', note: 'Addition with carry' },
  { id: 'calc-4', prompt: '4 × 3 = ?', answer: '12', dotsA: 0, dotsB: 0, op: '×', note: 'Arithmetic fact retrieval (Angular Gyrus)' },
  { id: 'calc-5', prompt: '20 − 7 = ?', answer: '13', dotsA: 0, dotsB: 0, op: '−', note: 'Working memory subtraction' },
  { id: 'calc-6', prompt: 'Reverse:  4 — 7 — 2', answer: '2 — 7 — 4', dotsA: 0, dotsB: 0, op: 'rev', note: 'Backward Digit Span (Working Memory / DLPFC-Parietal)' },
  { id: 'calc-7', prompt: 'Reverse:  9 — 3 — 6', answer: '6 — 3 — 9', dotsA: 0, dotsB: 0, op: 'rev', note: 'Backward Digit Span (3 digits)' },
  { id: 'calc-8', prompt: 'Reverse:  5 — 1 — 8 — 3', answer: '3 — 8 — 1 — 5', dotsA: 0, dotsB: 0, op: 'rev', note: 'High-load Backward Span (4 digits)' }
];

// Verified MULTIMAP open-access standardized action drawings (BSD-3-Clause, BCBL)
const STANDARD_ACTION_ASSETS = {
  act_drink: { src: './assets/stimuli/multimap/act_drink.png', source: 'MULTIMAP', itemRef: 'beber',  license: 'BSD-3-Clause', normNote: 'Verified awake verb (BCBL)' },
  act_eat:   { src: './assets/stimuli/multimap/act_eat.png',   source: 'MULTIMAP', itemRef: 'comer',  license: 'BSD-3-Clause', normNote: 'Concreteness 5.80/7 (BCBL)' },
  act_cut:   { src: './assets/stimuli/multimap/act_cut.png',   source: 'MULTIMAP', itemRef: 'cortar', license: 'BSD-3-Clause', normNote: 'Concreteness 5.97/7 (BCBL)' }
};

// Merge all 26 standard global languages + supplemental South Asian/Himalayan emotion labels
for (const act of ACTION_ITEMS) {
  if (STANDARD_ACTION_ASSETS[act.id]) {
    act.standardAsset = STANDARD_ACTION_ASSETS[act.id];
  }
  for (const [langCode, lex] of Object.entries(STANDARD_LEXICONS)) {
    if (lex.actions && lex.actions[act.id]) {
      act.labels[langCode] = lex.actions[act.id];
    }
  }
}

for (const emo of EMOTION_ITEMS) {
  for (const [langCode, lex] of Object.entries(STANDARD_LEXICONS)) {
    if (lex.emotions && lex.emotions[emo.id]) {
      emo.labels[langCode] = lex.emotions[emo.id];
    }
  }
  for (const [langCode, map] of Object.entries(SUPPLEMENTAL_EMOTIONS)) {
    if (map[emo.id]) {
      emo.labels[langCode] = map[emo.id];
    }
  }
}

export function getActionLabel(item, langCode) {
  return item.labels[langCode] || item.labels.en;
}

export function getEmotionLabel(item, langCode) {
  return item.labels[langCode] || item.labels.en;
}
