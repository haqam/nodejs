export type CardTheme = 'emerald' | 'midnight' | 'amber' | 'sapphire' | 'plum' | 'cedar' | 'teal';

export interface FeedItemSeed {
  itemKey: string;
  type: 'quran' | 'hadith';
  textIndopak: string;
  textUthmani?: string;
  transliteration?: string;
  translation: string;
  translationSource: string;
  reference: string;
  surahNumber?: number;
  ayahNumber?: number;
  globalAyahNumber?: number;
  surahName?: string;
  surahArabicName?: string;
  hadithCollection?: string;
  hadithNumber?: string;
  narrator?: string;
  grade?: string;
  audioUrl?: string;
  topic: string;
  tags: string[];
  contextNote?: string;
  theme: CardTheme;
  featured?: boolean;
  likesCount?: number;
  bookmarksCount?: number;
  sharesCount?: number;
}

export interface QuranManifestEntry {
  surah: number;
  ayah: number;
  topic: string;
  tags: string[];
  transliteration: string;
  contextNote: string;
  theme: CardTheme;
  featured?: boolean;
}

export interface HadithManifestEntry {
  collection: 'bukhari' | 'muslim' | 'tirmidhi' | 'abudawud' | 'nawawi';
  number: number;
  topic: string;
  tags: string[];
  contextNote: string;
  theme: CardTheme;
  featured?: boolean;
}

export const TOPICS = [
  { id: 'Peace', label: 'Peace', arabic: 'سَكِينَة', subtitle: 'Hearts at rest', theme: 'emerald' as CardTheme },
  { id: 'Patience', label: 'Patience', arabic: 'صَبْر', subtitle: 'Endurance & ease', theme: 'midnight' as CardTheme },
  { id: 'Mercy', label: 'Mercy', arabic: 'رَحْمَة', subtitle: 'Forgiveness & hope', theme: 'teal' as CardTheme },
  { id: 'Gratitude', label: 'Gratitude', arabic: 'شُكْر', subtitle: 'Abundance in thanks', theme: 'amber' as CardTheme },
  { id: 'Trust', label: 'Trust', arabic: 'تَوَكُّل', subtitle: 'Reliance upon Allah', theme: 'sapphire' as CardTheme },
  { id: 'Guidance', label: 'Guidance', arabic: 'هِدَايَة', subtitle: 'Light upon light', theme: 'plum' as CardTheme },
  { id: 'Prayer', label: 'Prayer', arabic: 'دُعَاء', subtitle: 'Call upon Me', theme: 'cedar' as CardTheme },
  { id: 'Character', label: 'Character', arabic: 'أَخْلَاق', subtitle: 'Kindness & integrity', theme: 'emerald' as CardTheme },
] as const;

export const QURAN_MANIFEST: QuranManifestEntry[] = [
  {
    surah: 94,
    ayah: 5,
    topic: 'Patience',
    tags: ['ease', 'hardship', 'hope', 'ash-sharh'],
    transliteration: "Fa inna ma'al-'usri yusra",
    contextNote: 'Revealed to comfort the Prophet ﷺ during a demanding season in Makkah. Notice the definite "the hardship" paired with an indefinite, expansive "ease".',
    theme: 'midnight',
    featured: true,
  },
  {
    surah: 94,
    ayah: 6,
    topic: 'Patience',
    tags: ['ease', 'relief', 'ash-sharh'],
    transliteration: "Inna ma'al-'usri yusra",
    contextNote: 'Repeated for certainty — hardship never arrives alone; relief accompanies it.',
    theme: 'sapphire',
  },
  {
    surah: 13,
    ayah: 28,
    topic: 'Peace',
    tags: ['hearts', 'dhikr', 'remembrance', 'sakina'],
    transliteration: "Allazeena aamanoo wa tatma'innu quloobuhum bizikril laah; alaa bizikril laahi tatma'innul quloob",
    contextNote: 'True stillness is not the absence of noise, but anchoring the heart in remembrance of Allah.',
    theme: 'emerald',
    featured: true,
  },
  {
    surah: 2,
    ayah: 286,
    topic: 'Patience',
    tags: ['capacity', 'strength', 'dua', 'baqarah'],
    transliteration: "Laa yukalliful laahu nafsan illaa wus'ahaa",
    contextNote: 'The closing verse of Surah Al-Baqarah — a reminder that no soul is burdened beyond what it can carry.',
    theme: 'teal',
    featured: true,
  },
  {
    surah: 39,
    ayah: 53,
    topic: 'Mercy',
    tags: ['forgiveness', 'hope', 'tawbah', 'mercy'],
    transliteration: "Qul yaa 'ibaadiyal lazeena asrafoo 'alaa anfusihim laa taqnatoo mir rahmatil laah",
    contextNote: 'Widely called one of the most hopeful verses in the Quran — an open invitation back, no matter the distance.',
    theme: 'plum',
    featured: true,
  },
  {
    surah: 65,
    ayah: 3,
    topic: 'Trust',
    tags: ['tawakkul', 'provision', 'reliance'],
    transliteration: "Wa may yatawakkal 'alal laahi fahuwa hasbuh",
    contextNote: 'When reliance on Allah is sincere, He Himself is sufficient — creating doors where none seemed possible.',
    theme: 'sapphire',
    featured: true,
  },
  {
    surah: 14,
    ayah: 7,
    topic: 'Gratitude',
    tags: ['shukr', 'increase', 'blessings'],
    transliteration: "La'in shakartum la azeedannakum",
    contextNote: 'Gratitude turns what we already hold into abundance — spiritually, emotionally, and in provision.',
    theme: 'amber',
    featured: true,
  },
  {
    surah: 2,
    ayah: 186,
    topic: 'Prayer',
    tags: ['dua', 'nearness', 'response'],
    transliteration: "Wa izaa sa alaka 'ibaadee 'annee fa innee qareeb; ujeebu da'watad daa'i izaa da'aan",
    contextNote: 'Notice Allah drops the intermediary phrase "Say" here — answering the servant directly: "I am near."',
    theme: 'cedar',
    featured: true,
  },
  {
    surah: 2,
    ayah: 152,
    topic: 'Gratitude',
    tags: ['remembrance', 'dhikr', 'thanks'],
    transliteration: "Fazkuroonee azkurkum washkuroo lee wa laa takfuroon",
    contextNote: 'To remember the Divine is to be remembered by the Divine.',
    theme: 'amber',
  },
  {
    surah: 2,
    ayah: 153,
    topic: 'Patience',
    tags: ['sabr', 'salah', 'support'],
    transliteration: "Yaa ayyuhal lazeena aamanus ta'eenoo bissabri wassalaah; innal laaha ma'as saabireen",
    contextNote: 'Two timeless anchors for turbulent seasons: steadfast patience and grounding prayer.',
    theme: 'emerald',
  },
  {
    surah: 93,
    ayah: 3,
    topic: 'Mercy',
    tags: ['comfort', 'duha', 'hope'],
    transliteration: "Maa wadda'aka rabbuka wa maa qalaa",
    contextNote: 'Revealed after a pause in revelation to reassure the Prophet ﷺ — silence is not abandonment.',
    theme: 'teal',
  },
  {
    surah: 93,
    ayah: 5,
    topic: 'Trust',
    tags: ['duha', 'contentment', 'promise'],
    transliteration: "Wa lasawfa yu'teeka rabbuka fatardaa",
    contextNote: 'A tender promise: your Lord will give you until your heart is truly content.',
    theme: 'plum',
  },
  {
    surah: 24,
    ayah: 35,
    topic: 'Guidance',
    tags: ['light', 'noor', 'guidance'],
    transliteration: "Allaahu noorus samaawaati wal ard",
    contextNote: 'The Light Verse — classical scholars reflected on how Divine guidance illuminates the seeking heart layer by layer.',
    theme: 'amber',
  },
  {
    surah: 3,
    ayah: 139,
    topic: 'Trust',
    tags: ['courage', 'hope', 'strength'],
    transliteration: "Wa laa tahinoo wa laa tahzanoo wa antumul a'lawna in kuntum mu'mineen",
    contextNote: 'An uplifting call to resilience after setback: do not lose heart, and do not grieve.',
    theme: 'midnight',
  },
  {
    surah: 40,
    ayah: 60,
    topic: 'Prayer',
    tags: ['dua', 'supplication', 'humility'],
    transliteration: "Ud'oonee astajib lakum",
    contextNote: 'Prayer itself is described as an act of closeness — simply asking is already heard.',
    theme: 'cedar',
  },
  {
    surah: 29,
    ayah: 69,
    topic: 'Guidance',
    tags: ['striving', 'paths', 'ihsan'],
    transliteration: "Wallazeena jaahadoo feenaa lanahdi yannahum subulanaa",
    contextNote: 'Sincere effort toward goodness opens multiple paths — plural "Our ways".',
    theme: 'emerald',
  },
  {
    surah: 3,
    ayah: 159,
    topic: 'Character',
    tags: ['gentleness', 'mercy', 'leadership', 'tawakkul'],
    transliteration: "Fa izaa 'azamta fatawakkal 'alal laah; innal laaha yuhibbul mutawakkileen",
    contextNote: 'Balances gentle mercy, consultation, decisive resolve, and trust in God.',
    theme: 'sapphire',
  },
  {
    surah: 16,
    ayah: 90,
    topic: 'Character',
    tags: ['justice', 'kindness', 'ihsan'],
    transliteration: "Innal laaha ya'muru bil'adli wal ihsaani wa eetaa'i zil qurbaa",
    contextNote: 'Often recited at the close of Friday sermons as the ethical blueprint of Islam: justice, excellence, and generosity.',
    theme: 'teal',
  },
  {
    surah: 55,
    ayah: 13,
    topic: 'Gratitude',
    tags: ['ar-rahman', 'favors', 'reflection'],
    transliteration: "Fabi ayyi aalaaa'i rabbikumaa tukazzibaan",
    contextNote: 'The poetic refrain of Surah Ar-Rahman — pausing to count blessings seen and unseen.',
    theme: 'plum',
  },
  {
    surah: 1,
    ayah: 6,
    topic: 'Guidance',
    tags: ['fatihah', 'straight-path', 'dua'],
    transliteration: "Ihdinas siraatal mustaqeem",
    contextNote: 'Recited seventeen times daily by practicing Muslims — even the guided continually ask for guidance.',
    theme: 'emerald',
  },
];

export const HADITH_MANIFEST: HadithManifestEntry[] = [
  {
    collection: 'nawawi',
    number: 1,
    topic: 'Character',
    tags: ['intentions', 'sincerity', 'ikhlas', 'niyyah'],
    contextNote: 'The foundational opening hadith of Sahih al-Bukhari and Forty Hadith an-Nawawi: every action is weighed by its inner intention.',
    theme: 'emerald',
    featured: true,
  },
  {
    collection: 'nawawi',
    number: 15,
    topic: 'Character',
    tags: ['speech', 'kindness', 'hospitality', 'manners'],
    contextNote: 'A complete social ethic in one sentence: speak goodness or preserve thoughtful silence.',
    theme: 'cedar',
    featured: true,
  },
  {
    collection: 'nawawi',
    number: 16,
    topic: 'Peace',
    tags: ['anger', 'self-control', 'calm'],
    contextNote: 'When a man asked repeatedly for life advice, the Prophet ﷺ distilled it down to mastering anger.',
    theme: 'sapphire',
  },
  {
    collection: 'nawawi',
    number: 13,
    topic: 'Character',
    tags: ['love', 'brotherhood', 'empathy'],
    contextNote: 'The golden standard of empathy within Islamic ethics.',
    theme: 'teal',
  },
  {
    collection: 'nawawi',
    number: 12,
    topic: 'Peace',
    tags: ['mindfulness', 'excellence', 'focus'],
    contextNote: 'Scholars note this single hadith encapsulates a third of spiritual wisdom and inner peace.',
    theme: 'midnight',
  },
  {
    collection: 'nawawi',
    number: 18,
    topic: 'Character',
    tags: ['taqwa', 'good-deeds', 'manners'],
    contextNote: 'God-consciousness paired with kindness toward people.',
    theme: 'amber',
  },
  {
    collection: 'nawawi',
    number: 19,
    topic: 'Trust',
    tags: ['youth', 'tawakkul', 'protection', 'ease'],
    contextNote: 'Profound counsel given to young Ibn Abbas on reliance, courage, and Divine care.',
    theme: 'plum',
    featured: true,
  },
  {
    collection: 'nawawi',
    number: 25,
    topic: 'Gratitude',
    tags: ['charity', 'sadaqah', 'dhikr'],
    contextNote: 'Generosity is not reserved for the wealthy — remembrance, smiles, and helping others are all charity.',
    theme: 'amber',
  },
  {
    collection: 'bukhari',
    number: 52,
    topic: 'Peace',
    tags: ['heart', 'purity', 'integrity'],
    contextNote: 'When the heart is sound, every limb and action naturally aligns with goodness.',
    theme: 'emerald',
  },
  {
    collection: 'muslim',
    number: 2999,
    topic: 'Gratitude',
    tags: ['patience', 'gratitude', 'believer'],
    contextNote: 'Every condition holds goodness — gratitude in blessing, patience in trial.',
    theme: 'teal',
  },
];
