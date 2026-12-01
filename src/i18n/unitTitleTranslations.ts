import type { UiLanguage } from './uiTranslations';
import type { SupportedLanguage } from '../types';
import { CHAPTER_THEME_TRANSLATIONS } from '../data/chapterMeta';

type LangMap = Record<UiLanguage, string>;

const VALID_UI_LANGS: readonly UiLanguage[] = ['ko', 'en', 'vi', 'bn', 'zh', 'ru', 'ja', 'mn'];
function toUiLang(lang?: string): UiLanguage {
  return (VALID_UI_LANGS as readonly string[]).includes(lang || '') ? (lang as UiLanguage) : 'ko';
}

const CIRCLED_NUMS = [
  '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩',
  '⑪', '⑫', '⑬', '⑭', '⑮', '⑯', '⑰', '⑱', '⑲', '⑳',
  '㉑', '㉒', '㉓', '㉔', '㉕', '㉖', '㉗', '㉘', '㉙', '㉚',
];

const HANGEUL_GROUP_TITLES: Record<string, LangMap> = {
  basic_consonants: {
    ko: '① 기본 자음 14자 (ㄱ~ㅎ)',
    en: '① Basic Consonants 14 (ㄱ~ㅎ)',
    vi: '① 14 phụ âm cơ bản (ㄱ~ㅎ)',
    bn: '① ১৪টি মৌলিক ব্যঞ্জনবর্ণ (ㄱ~ㅎ)',
    zh: '① 基础辅音14个 (ㄱ~ㅎ)',
    ru: '① 14 базовых согласных (ㄱ~ㅎ)',
    ja: '① 基本子音14字 (ㄱ~ㅎ)',
    mn: '① Үндсэн 14 гийгүүлэгч (ㄱ~ㅎ)',
  },
  double_consonants: {
    ko: '② 쌍자음 5자 (ㄲ~ㅉ)',
    en: '② Double Consonants 5 (ㄲ~ㅉ)',
    vi: '② 5 phụ âm đôi (ㄲ~ㅉ)',
    bn: '② ৫টি যুক্ত ব্যঞ্জনবর্ণ (ㄲ~ㅉ)',
    zh: '② 双辅音5个 (ㄲ~ㅉ)',
    ru: '② 5 двойных согласных (ㄲ~ㅉ)',
    ja: '② 濃音(双子音)5字 (ㄲ~ㅉ)',
    mn: '② Давхар 5 гийгүүлэгч (ㄲ~ㅉ)',
  },
  basic_vowels: {
    ko: '③ 기본 모음 10자 (ㅏ~ㅣ)',
    en: '③ Basic Vowels 10 (ㅏ~ㅣ)',
    vi: '③ 10 nguyên âm cơ bản (ㅏ~ㅣ)',
    bn: '③ ১০টি মৌলিক স্বরবর্ণ (ㅏ~ㅣ)',
    zh: '③ 基础元音10个 (ㅏ~ㅣ)',
    ru: '③ 10 базовых гласных (ㅏ~ㅣ)',
    ja: '③ 基本母音10字 (ㅏ~ㅣ)',
    mn: '③ Үндсэн 10 эгшиг (ㅏ~ㅣ)',
  },
  compound_vowels: {
    ko: '④ 복합 모음 11자 (ㅐ~ㅢ)',
    en: '④ Compound Vowels 11 (ㅐ~ㅢ)',
    vi: '④ 11 nguyên âm ghép (ㅐ~ㅢ)',
    bn: '④ ১১টি যৌগিক স্বরবর্ণ (ㅐ~ㅢ)',
    zh: '④ 复合元音11个 (ㅐ~ㅢ)',
    ru: '④ 11 сложных гласных (ㅐ~ㅢ)',
    ja: '④ 複合母音11字 (ㅐ~ㅢ)',
    mn: '④ Нийлмэл 11 эгшиг (ㅐ~ㅢ)',
  },
  basic_syllables_p1: {
    ko: '⑤ 기본글자 만들기 (ㅏㅓㅗㅜㅡㅣ)',
    en: '⑤ Basic Syllables (ㅏㅓㅗㅜㅡㅣ)',
    vi: '⑤ Ghép chữ cơ bản (ㅏㅓㅗㅜㅡㅣ)',
    bn: '⑤ মৌলিক অক্ষর গঠন (ㅏㅓㅗㅜㅡㅣ)',
    zh: '⑤ 基础音节拼读 (ㅏㅓㅗㅜㅡㅣ)',
    ru: '⑤ Базовые слоги (ㅏㅓㅗㅜㅡㅣ)',
    ja: '⑤ 基本文字づくり (ㅏㅓㅗㅜㅡㅣ)',
    mn: '⑤ Үндсэн үе бүтээх (ㅏㅓㅗㅜㅡㅣ)',
  },
  basic_syllables_p2: {
    ko: '⑥ 기본글자 만들기 (ㅑㅕㅛㅠ)',
    en: '⑥ Basic Syllables (ㅑㅕㅛㅠ)',
    vi: '⑥ Ghép chữ cơ bản (ㅑㅕㅛㅠ)',
    bn: '⑥ মৌলিক অক্ষর গঠন (ㅑㅕㅛㅠ)',
    zh: '⑥ 基础音节拼读 (ㅑㅕㅛㅠ)',
    ru: '⑥ Базовые слоги (ㅑㅕㅛㅠ)',
    ja: '⑥ 基本文字づくり (ㅑㅕㅛㅠ)',
    mn: '⑥ Үндсэн үе бүтээх (ㅑㅕㅛㅠ)',
  },
  basic_syllables_p3: {
    ko: '⑦ 기본글자 만들기 (ㅐㅔㅒㅖ)',
    en: '⑦ Basic Syllables (ㅐㅔㅒㅖ)',
    vi: '⑦ Ghép chữ cơ bản (ㅐㅔㅒㅖ)',
    bn: '⑦ মৌলিক অক্ষর গঠন (ㅐㅔㅒㅖ)',
    zh: '⑦ 基础音节拼读 (ㅐㅔㅒㅖ)',
    ru: '⑦ Базовые слоги (ㅐㅔㅒㅖ)',
    ja: '⑦ 基本文字づくり (ㅐㅔㅒㅖ)',
    mn: '⑦ Үндсэн үе бүтээх (ㅐㅔㅒㅖ)',
  },
  basic_syllables_p4: {
    ko: '⑧ 기본글자 만들기 (ㅘㅝㅚㅟ)',
    en: '⑧ Basic Syllables (ㅘㅝㅚㅟ)',
    vi: '⑧ Ghép chữ cơ bản (ㅘㅝㅚㅟ)',
    bn: '⑧ মৌলিক অক্ষর গঠন (ㅘㅝㅚㅟ)',
    zh: '⑧ 基础音节拼读 (ㅘㅝㅚㅟ)',
    ru: '⑧ Базовые слоги (ㅘㅝㅚㅟ)',
    ja: '⑧ 基本文字づくり (ㅘㅝㅚㅟ)',
    mn: '⑧ Үндсэн үе бүтээх (ㅘㅝㅚㅟ)',
  },
  basic_syllables_p5: {
    ko: '⑨ 기본글자 만들기 (ㅙㅞㅢ)',
    en: '⑨ Basic Syllables (ㅙㅞㅢ)',
    vi: '⑨ Ghép chữ cơ bản (ㅙㅞㅢ)',
    bn: '⑨ মৌলিক অক্ষর গঠন (ㅙㅞㅢ)',
    zh: '⑨ 基础音节拼读 (ㅙㅞㅢ)',
    ru: '⑨ Базовые слоги (ㅙㅞㅢ)',
    ja: '⑨ 基本文字づくり (ㅙㅞㅢ)',
    mn: '⑨ Үндсэн үе бүтээх (ㅙㅞㅢ)',
  },
  batchim_p1: {
    ko: '⑩ 받침글자 만들기 (ㅁㅂㅇㄱㄴㄹㄷ)',
    en: '⑩ Final Consonants (ㅁㅂㅇㄱㄴㄹㄷ)',
    vi: '⑩ Ghép phụ âm cuối (ㅁㅂㅇㄱㄴㄹㄷ)',
    bn: '⑩ বাচ্ছিম অক্ষর গঠন (ㅁㅂㅇㄱㄴㄹㄷ)',
    zh: '⑩ 收音拼读 (ㅁㅂㅇㄱㄴㄹㄷ)',
    ru: '⑩ Слоги с патчимом (ㅁㅂㅇㄱㄴㄹㄷ)',
    ja: '⑩ パッチム文字 (ㅁㅂㅇㄱㄴㄹㄷ)',
    mn: '⑩ Дэвсгэр үсэг (ㅁㅂㅇㄱㄴㄹㄷ)',
  },
  batchim_p2: {
    ko: '⑪ 받침글자 만들기 (받침 가족)',
    en: '⑪ Final Consonants (Sound Families)',
    vi: '⑪ Phụ âm cuối (Nhóm âm)',
    bn: '⑪ বাচ্ছিম অক্ষর (ধ্বনি পরিবার)',
    zh: '⑪ 收音拼读 (收音家族)',
    ru: '⑪ Патчим (группы звуков)',
    ja: '⑪ パッチム文字 (パッチム家族)',
    mn: '⑪ Дэвсгэр үсэг (дуудлагын бүлэг)',
  },
  batchim_p3: {
    ko: '⑫ 받침글자 만들기 (겹받침)',
    en: '⑫ Double Final Consonants',
    vi: '⑫ Phụ âm cuối kép',
    bn: '⑫ যুগ্ম বাচ্ছিম অক্ষর',
    zh: '⑫ 双收音拼读',
    ru: '⑫ Двойной патчим',
    ja: '⑫ 二重パッチム文字',
    mn: '⑫ Давхар дэвсгэр үсэг',
  },
};

export function getHangeulGroupTitle(groupId: string, uiLang?: UiLanguage | string, fallbackKo = ''): string {
  const lang = toUiLang(uiLang);
  const entry = HANGEUL_GROUP_TITLES[groupId];
  if (!entry) return fallbackKo;
  return entry[lang] || entry.en || entry.ko;
}

const CHAR_COUNT_FMT: Record<UiLanguage, (n: number) => string> = {
  ko: (n) => `${n}자`,
  en: (n) => `${n}`,
  vi: (n) => `${n} chữ`,
  bn: (n) => `${n}টি`,
  zh: (n) => `${n}字`,
  ru: (n) => `${n}`,
  ja: (n) => `${n}字`,
  mn: (n) => `${n} үсэг`,
};

export function formatHangeulCardCount(count: number, uiLang?: UiLanguage | string): string {
  const lang = toUiLang(uiLang);
  return (CHAR_COUNT_FMT[lang] || CHAR_COUNT_FMT.en)(count);
}

// Verb 30 units: preserve Korean ending pattern, localize grammar category name
interface VerbUnitSpec {
  circled: string;
  pattern: string;
  cat: LangMap;
}

const VERB_CAT = {
  present: {
    ko: '현재형', en: 'Present', vi: 'Hiện tại', bn: 'বর্তমান কাল',
    zh: '现在时', ru: 'Настоящее', ja: '現在形', mn: 'Одоо цаг',
  },
  past: {
    ko: '과거형', en: 'Past', vi: 'Quá khứ', bn: 'অতীত কাল',
    zh: '过去时', ru: 'Прошедшее', ja: '過去形', mn: 'Өнгөрсөн цаг',
  },
  neg1: {
    ko: '부정1', en: 'Negative 1', vi: 'Phủ định 1', bn: 'না-বোধক ১',
    zh: '否定1', ru: 'Отрицание 1', ja: '否定1', mn: 'Үгүйсгэл 1',
  },
  neg2: {
    ko: '부정2', en: 'Negative 2', vi: 'Phủ định 2', bn: 'না-বোধক ২',
    zh: '否定2', ru: 'Отрицание 2', ja: '否定2', mn: 'Үгүйсгэл 2',
  },
  wish: {
    ko: '희망', en: 'Wish', vi: 'Mong muốn', bn: 'ইচ্ছা',
    zh: '愿望', ru: 'Желание', ja: '希望', mn: 'Хүсэл',
  },
  prog: {
    ko: '진행', en: 'Progressive', vi: 'Đang diễn ra', bn: 'চলমান',
    zh: '进行', ru: 'Процесс', ja: '進行', mn: 'Үргэлжилж буй',
  },
  request: {
    ko: '요청', en: 'Request', vi: 'Yêu cầu', bn: 'অনুরোধ',
    zh: '请求', ru: 'Просьба', ja: '要請', mn: 'Хүсэлт',
  },
  prohibit: {
    ko: '금지', en: 'Prohibition', vi: 'Cấm đoán', bn: 'নিষেধ',
    zh: '禁止', ru: 'Запрет', ja: '禁止', mn: 'Хориглох',
  },
  future: {
    ko: '미래', en: 'Future', vi: 'Tương lai', bn: 'ভবিষ্যৎ',
    zh: '将来', ru: 'Будущее', ja: '未来', mn: 'Ирээдүй цаг',
  },
  favor: {
    ko: '부탁', en: 'Favor', vi: 'Nhờ vả', bn: 'অনুরোধ করা',
    zh: '拜托', ru: 'Просьба', ja: '依頼', mn: 'Гуйх',
  },
  permission: {
    ko: '허락', en: 'Permission', vi: 'Xin phép', bn: 'অনুমতি',
    zh: '许可', ru: 'Разрешение', ja: '許可', mn: 'Зөвшөөрөл',
  },
  obligation: {
    ko: '의무', en: 'Must / Have to', vi: 'Bắt buộc', bn: 'বাধ্যবাধকতা',
    zh: '必须', ru: 'Обязанность', ja: '義務', mn: 'Ёстой',
  },
  ability: {
    ko: '능력', en: 'Can / Cannot', vi: 'Khả năng', bn: 'সক্ষমতা',
    zh: '能力', ru: 'Возможность', ja: '可能・不可能', mn: 'Чадвар',
  },
  suggestion: {
    ko: '제안', en: 'Suggestion', vi: 'Đề nghị', bn: 'প্রস্তাব',
    zh: '提议', ru: 'Предложение', ja: '提案', mn: 'Санал',
  },
  listing: {
    ko: '나열', en: 'Listing', vi: 'Liệt kê', bn: 'তালিকা',
    zh: '并列', ru: 'Перечисление', ja: '並列', mn: 'Жагсаах',
  },
  contrast: {
    ko: '대조', en: 'Contrast', vi: 'Tương phản', bn: 'বৈপরীত্য',
    zh: '转折', ru: 'Противопоставление', ja: '対比', mn: 'Эсрэгцэл',
  },
  reason: {
    ko: '이유', en: 'Reason', vi: 'Lý do', bn: 'কারণ',
    zh: '原因', ru: 'Причина', ja: '理由', mn: 'Шалтгаан',
  },
  condition: {
    ko: '조건', en: 'Condition', vi: 'Điều kiện', bn: 'শর্ত',
    zh: '条件', ru: 'Условие', ja: '条件', mn: 'Нөхцөл',
  },
  time: {
    ko: '시간', en: 'Time / When', vi: 'Thời gian', bn: 'সময়',
    zh: '时间', ru: 'Время', ja: '時間', mn: 'Цаг хугацаа',
  },
  purpose: {
    ko: '목적', en: 'Purpose', vi: 'Mục đích', bn: 'উদ্দেশ্য',
    zh: '目的', ru: 'Цель', ja: '目的', mn: 'Зорилго',
  },
  sequence: {
    ko: '순서', en: 'Order / Sequence', vi: 'Thứ tự', bn: 'ক্রম',
    zh: '顺序', ru: 'Порядок', ja: '順序', mn: 'Дараалал',
  },
  experience: {
    ko: '경험', en: 'Experience', vi: 'Kinh nghiệm', bn: 'অভিজ্ঞতা',
    zh: '经验', ru: 'Опыт', ja: '経験', mn: 'Туршлага',
  },
} satisfies Record<string, LangMap>;

const VERB_UNIT_SPECS: Record<string, VerbUnitSpec> = {
  unit1: { circled: '①', cat: VERB_CAT.present, pattern: '(-아요)' },
  unit2: { circled: '②', cat: VERB_CAT.present, pattern: '(-어요)' },
  unit3: { circled: '③', cat: VERB_CAT.present, pattern: '(-해요)' },
  unit4: { circled: '④', cat: VERB_CAT.present, pattern: '(-아요 ★)' },
  unit5: { circled: '⑤', cat: VERB_CAT.present, pattern: '(-어요 ★)' },
  unit6: { circled: '⑥', cat: VERB_CAT.past, pattern: '(-았어요)' },
  unit7: { circled: '⑦', cat: VERB_CAT.past, pattern: '(-었어요)' },
  unit8: { circled: '⑧', cat: VERB_CAT.past, pattern: '(-했어요)' },
  unit9: { circled: '⑨', cat: VERB_CAT.past, pattern: '(-았어요 ★)' },
  unit10: { circled: '⑩', cat: VERB_CAT.past, pattern: '(-었어요 ★)' },
  unit11: { circled: '⑪', cat: VERB_CAT.neg1, pattern: '(안 ~, 못 ~)' },
  unit12: { circled: '⑫', cat: VERB_CAT.neg2, pattern: '(~ 안 해요, ~ 못 해요)' },
  unit13: { circled: '⑬', cat: VERB_CAT.wish, pattern: '(-고 싶어요)' },
  unit14: { circled: '⑭', cat: VERB_CAT.prog, pattern: '(-고 있어요)' },
  unit15: { circled: '⑮', cat: VERB_CAT.request, pattern: '(-세요, -으세요)' },
  unit16: { circled: '⑯', cat: VERB_CAT.prohibit, pattern: '(-지 마세요)' },
  unit17: { circled: '⑰', cat: VERB_CAT.future, pattern: '(-ㄹ 거예요, -을 거예요)' },
  unit18: { circled: '⑱', cat: VERB_CAT.favor, pattern: '(-아/어/해 주세요)' },
  unit19: { circled: '⑲', cat: VERB_CAT.permission, pattern: '(-아도/어도/해도 돼요?)' },
  unit20: { circled: '⑳', cat: VERB_CAT.obligation, pattern: '(-아야/어야/해야 돼요)' },
  unit21: { circled: '㉑', cat: VERB_CAT.ability, pattern: '(-ㄹ/을 수 있어요, 없어요)' },
  unit22: { circled: '㉒', cat: VERB_CAT.suggestion, pattern: '(-ㄹ까요?, -을까요?)' },
  unit23: { circled: '㉓', cat: VERB_CAT.listing, pattern: '(-고)' },
  unit24: { circled: '㉔', cat: VERB_CAT.contrast, pattern: '(-지만)' },
  unit25: { circled: '㉕', cat: VERB_CAT.reason, pattern: '(-아서, -어서, -해서)' },
  unit26: { circled: '㉖', cat: VERB_CAT.condition, pattern: '(-면, -으면)' },
  unit27: { circled: '㉗', cat: VERB_CAT.time, pattern: '(-ㄹ 때, -을 때)' },
  unit28: { circled: '㉘', cat: VERB_CAT.purpose, pattern: '(-러/으러 가요, 와요)' },
  unit29: { circled: '㉙', cat: VERB_CAT.sequence, pattern: '(-기 전에, -ㄴ/은 후에)' },
  unit30: { circled: '㉚', cat: VERB_CAT.experience, pattern: '(-아/어/해 봤어요)' },
};

export function getVerbUnitLabel(unitId: string, uiLang?: UiLanguage | string, fallbackKo = ''): string {
  const lang = toUiLang(uiLang);
  const cleanId = unitId.replace(/^words_/, '');
  const spec = VERB_UNIT_SPECS[cleanId];
  if (!spec) return fallbackKo;
  if (lang === 'ko' && fallbackKo) return fallbackKo;
  const catText = spec.cat[lang] || spec.cat.en;
  return `${spec.circled} ${catText} ${spec.pattern}`;
}

export function getVerbUnitShortLabel(unitIdx: number, uiLang?: UiLanguage | string): string {
  const lang = toUiLang(uiLang);
  const unitId = `unit${unitIdx + 1}`;
  const spec = VERB_UNIT_SPECS[unitId];
  const numStr = String(unitIdx + 1).padStart(2, '0');
  if (!spec) return numStr;
  if (lang === 'ko') {
    const koShorts: Record<number, string> = {
      0: '01 현재아요', 1: '02 현재어요', 2: '03 현재해요', 3: '04 현재아★', 4: '05 현재어★',
      5: '06 과거았', 6: '07 과거었', 7: '08 과거했', 8: '09 과거았★', 9: '10 과거었★',
    };
    return koShorts[unitIdx] || `${numStr} ${spec.cat.ko}`;
  }
  const catText = spec.cat[lang] || spec.cat.en;
  return `${numStr} ${catText}`;
}

// Particle 30 units (used by PARTICLE_UNIT_META unit1..unit30 AND ParticleGameUnitId)
const PARTICLE_CAT = {
  topic: {
    ko: '주제', en: 'Topic', vi: 'Chủ đề', bn: 'বিষয়',
    zh: '主题', ru: 'Тема', ja: '主題', mn: 'Сэдэв',
  },
  intro: {
    ko: '소개', en: 'Identity', vi: 'Giới thiệu', bn: 'পরিচয়',
    zh: '介绍', ru: 'Представление', ja: '紹介', mn: 'Танилцуулга',
  },
  sentence: {
    ko: '문장 만들기', en: 'Sentences', vi: 'Tạo câu', bn: 'বাক্য গঠন',
    zh: '造句', ru: 'Предложения', ja: '文づくり', mn: 'Өгүүлбэр',
  },
  subject: {
    ko: '주격', en: 'Subject', vi: 'Chủ ngữ', bn: 'কর্তা',
    zh: '主格', ru: 'Подлежащее', ja: '主格', mn: 'Эзэн бие',
  },
  subjectStar: {
    ko: '주격 ★', en: 'Subject ★', vi: 'Chủ ngữ ★', bn: 'কর্তা ★',
    zh: '主格 ★', ru: 'Подлежащее ★', ja: '主格 ★', mn: 'Эзэн бие ★',
  },
  object: {
    ko: '목적격', en: 'Object', vi: 'Tân ngữ', bn: 'কর্ম',
    zh: '宾格', ru: 'Дополнение', ja: '目的格', mn: 'Тусагдахуун',
  },
  placeTime: {
    ko: '장소·시간', en: 'Place & Time', vi: 'Nơi chốn·Thời gian', bn: 'স্থান ও সময়',
    zh: '地点·时间', ru: 'Место и время', ja: '場所・時間', mn: 'Газар·Цаг',
  },
  actionPlace: {
    ko: '동작 장소', en: 'Action Place', vi: 'Nơi hành động', bn: 'কাজের স্থান',
    zh: '动作地点', ru: 'Место действия', ja: '動作の場所', mn: 'Үйлийн газар',
  },
  placeAction: {
    ko: '장소·동작', en: 'Place & Action', vi: 'Nơi chốn·Hành động', bn: 'স্থান ও কাজ',
    zh: '地点·动作', ru: 'Место и действие', ja: '場所・動作', mn: 'Газар·Үйл',
  },
  addition: {
    ko: '추가', en: 'Also / Too', vi: 'Cũng', bn: 'ও / এছাড়াও',
    zh: '也 / 追加', ru: 'Также', ja: '追加', mn: 'Мөн / Бас',
  },
  listing: {
    ko: '나열·동반', en: 'And / With', vi: 'Và / Cùng với', bn: 'এবং / সাথে',
    zh: '并列·陪伴', ru: 'И / С', ja: '並列・同伴', mn: 'Ба / Хамт',
  },
  direction: {
    ko: '방향·수단', en: 'Toward / By', vi: 'Hướng·Phương tiện', bn: 'দিক ও মাধ্যম',
    zh: '方向·手段', ru: 'Направление·Способ', ja: '方向・手段', mn: 'Чиглэл·Арга',
  },
  recipient: {
    ko: '행동 대상', en: 'To (Person)', vi: 'Cho / Đến', bn: 'কাছে / কে',
    zh: '对象 (给)', ru: 'Кому', ja: '対象', mn: 'Хүнд / Руу',
  },
  range: {
    ko: '시작과 끝', en: 'From ~ To', vi: 'Từ ~ Đến', bn: 'থেকে ~ পর্যন্ত',
    zh: '从 ~ 到', ru: 'От ~ До', ja: '始まりと終わり', mn: 'Эхлэл ба төгсгөл',
  },
  choice: {
    ko: '선택', en: 'Or / Choice', vi: 'Lựa chọn', bn: 'পছন্দ / অথবা',
    zh: '选择', ru: 'Выбор', ja: '選択', mn: 'Сонголт',
  },
  repeat: {
    ko: '반복', en: 'Every / Each', vi: 'Mỗi', bn: 'প্রতি / প্রতিবার',
    zh: '每 / 重复', ru: 'Каждый', ja: '反復', mn: 'Бүр / Давталт',
  },
  only: {
    ko: '한정', en: 'Only', vi: 'Chỉ', bn: 'শুধু',
    zh: '只 / 限定', ru: 'Только', ja: '限定', mn: 'Зөвхөн',
  },
  onlyNeg: {
    ko: '부정 한정 ★', en: 'Only (+Neg) ★', vi: 'Chỉ (+Phủ định) ★', bn: 'শুধু (+না) ★',
    zh: '否定限定 ★', ru: 'Только (+отр.) ★', ja: '否定限定 ★', mn: 'Зөвхөн (+үгүй) ★',
  },
  compare: {
    ko: '비교', en: 'Than (Compare)', vi: 'So sánh', bn: 'তুলনা',
    zh: '比较', ru: 'Сравнение', ja: '比較', mn: 'Харьцуулалт',
  },
  simile: {
    ko: '비유', en: 'Like / As', vi: 'Như là', bn: 'মতো',
    zh: '比喻', ru: 'Как / Словно', ja: '比喩', mn: 'Зүйрлэл',
  },
  possessive: {
    ko: '소유 ★', en: 'Possessive ★', vi: 'Sở hữu ★', bn: 'মালিকানা ★',
    zh: '所有格 ★', ru: 'Притяжательный ★', ja: '所有 ★', mn: 'Хамаатуулах ★',
  },
  group: {
    ko: '무리·함께', en: 'Among / Together', vi: 'Cùng nhóm', bn: 'মিলে / দলবদ্ধ',
    zh: '群体·一起', ru: 'Среди / Вместе', ja: '仲間・一緒に', mn: 'Хоорондоо / Хамт',
  },
  honorific: {
    ko: '높임', en: 'Honorific', vi: 'Kính ngữ', bn: 'সম্মানসূচক',
    zh: '敬语', ru: 'Вежливая форма', ja: '尊敬', mn: 'Хүндэтгэл',
  },
  calling: {
    ko: '부름', en: 'Calling', vi: 'Gọi tên', bn: 'ডাকা',
    zh: '呼唤', ru: 'Обращение', ja: '呼びかけ', mn: 'Дуудах',
  },
} satisfies Record<string, LangMap>;

interface ParticleSpec {
  circled: string;
  cat: LangMap;
  sentenceNum?: number;
  pattern: string;
}

// Meta IDs: unit1..unit30 (used in PARTICLE_UNIT_META & StudySection & StudyTabSection)
const PARTICLE_META_SPECS: Record<string, ParticleSpec> = {
  unit1: { circled: '①', cat: PARTICLE_CAT.topic, pattern: '(은, 는)' },
  unit2: { circled: '②', cat: PARTICLE_CAT.intro, pattern: '(이에요, 예요)' },
  unit3: { circled: '③', cat: PARTICLE_CAT.sentence, sentenceNum: 1, pattern: '(은, 는, 이에요, 예요)' },
  unit4: { circled: '④', cat: PARTICLE_CAT.subject, pattern: '(이, 가)' },
  unit5: { circled: '⑤', cat: PARTICLE_CAT.subjectStar, pattern: '(내가, 네가, 제가, 누가, 이게)' },
  unit6: { circled: '⑥', cat: PARTICLE_CAT.object, pattern: '(을, 를)' },
  unit7: { circled: '⑦', cat: PARTICLE_CAT.sentence, sentenceNum: 2, pattern: '(이, 가, 을, 를)' },
  unit8: { circled: '⑧', cat: PARTICLE_CAT.placeTime, pattern: '(에)' },
  unit9: { circled: '⑨', cat: PARTICLE_CAT.actionPlace, pattern: '(에서)' },
  unit10: { circled: '⑩', cat: PARTICLE_CAT.addition, pattern: '(도)' },
  unit11: { circled: '⑪', cat: PARTICLE_CAT.sentence, sentenceNum: 3, pattern: '(에, 에서, 도)' },
  unit12: { circled: '⑫', cat: PARTICLE_CAT.listing, pattern: '(와, 과, 하고, 이랑, 랑)' },
  unit13: { circled: '⑬', cat: PARTICLE_CAT.direction, pattern: '(으로, 로)' },
  unit14: { circled: '⑭', cat: PARTICLE_CAT.recipient, pattern: '(에게, 한테)' },
  unit15: { circled: '⑮', cat: PARTICLE_CAT.sentence, sentenceNum: 4, pattern: '(와, 과, 하고, 이랑, 랑, 으로, 로, 에게, 한테)' },
  unit16: { circled: '⑯', cat: PARTICLE_CAT.range, pattern: '(부터, 까지)' },
  unit17: { circled: '⑰', cat: PARTICLE_CAT.choice, pattern: '(이나, 나)' },
  unit18: { circled: '⑱', cat: PARTICLE_CAT.repeat, pattern: '(마다 · -씩)' },
  unit19: { circled: '⑲', cat: PARTICLE_CAT.sentence, sentenceNum: 5, pattern: '(부터, 까지, 이나, 나, 마다)' },
  unit20: { circled: '⑳', cat: PARTICLE_CAT.only, pattern: '(만)' },
  unit21: { circled: '㉑', cat: PARTICLE_CAT.onlyNeg, pattern: '(밖에)' },
  unit22: { circled: '㉒', cat: PARTICLE_CAT.compare, pattern: '(보다)' },
  unit23: { circled: '㉓', cat: PARTICLE_CAT.sentence, sentenceNum: 6, pattern: '(만, 밖에, 보다)' },
  unit24: { circled: '㉔', cat: PARTICLE_CAT.simile, pattern: '(처럼, 같이)' },
  unit25: { circled: '㉕', cat: PARTICLE_CAT.possessive, pattern: '(의, 내, 네, 제)' },
  unit26: { circled: '㉖', cat: PARTICLE_CAT.group, pattern: '(끼리)' },
  unit27: { circled: '㉗', cat: PARTICLE_CAT.sentence, sentenceNum: 7, pattern: '(처럼, 같이, 의, 내, 네, 제, 끼리)' },
  unit28: { circled: '㉘', cat: PARTICLE_CAT.honorific, pattern: '(께서, 께)' },
  unit29: { circled: '㉙', cat: PARTICLE_CAT.calling, pattern: '(아, 야)' },
  unit30: { circled: '㉚', cat: PARTICLE_CAT.sentence, sentenceNum: 8, pattern: '(께서, 께, 아, 야)' },
};

// Map ParticleGameUnitId -> PARTICLE_META_SPECS key
const PARTICLE_GAME_TO_META_KEY: Record<string, string> = {
  unit1: 'unit1',
  unit2: 'unit2',
  sentence1: 'unit3',
  unit3: 'unit4',
  unit4: 'unit5',
  unit5: 'unit6',
  sentence2: 'unit7',
  unit6: 'unit8',
  unit6_2: 'unit9',
  unit7: 'unit10',
  sentence3: 'unit11',
  unit8: 'unit12',
  unit9: 'unit13',
  unit10: 'unit14',
  sentence4: 'unit15',
  unit11: 'unit16',
  unit12: 'unit17',
  unit13: 'unit18',
  sentence5: 'unit19',
  unit14: 'unit20',
  unit15: 'unit21',
  unit16: 'unit22',
  sentence6: 'unit23',
  unit17: 'unit24',
  unit18: 'unit25',
  unit19: 'unit26',
  sentence7: 'unit27',
  unit20: 'unit28',
  unit21: 'unit29',
  sentence8: 'unit30',
};

function formatParticleSpec(spec: ParticleSpec, uiLang: UiLanguage, includePattern = true): string {
  const base = spec.cat[uiLang] || spec.cat.en;
  const titlePart = spec.sentenceNum ? `${base} ${spec.sentenceNum}` : base;
  return includePattern ? `${spec.circled} ${titlePart} ${spec.pattern}` : `${spec.circled} ${titlePart}`;
}

export function getParticleUnitLabel(metaId: string, uiLang?: UiLanguage | string, fallbackKo = ''): string {
  const lang = toUiLang(uiLang);
  const cleanId = metaId.replace(/^particle_/, '');
  const spec = PARTICLE_META_SPECS[cleanId];
  if (!spec) return fallbackKo;
  if (lang === 'ko' && fallbackKo) return fallbackKo;
  return formatParticleSpec(spec, lang, true);
}

export function getParticleUnitShortLabel(metaId: string, idx: number, uiLang?: UiLanguage | string): string {
  const lang = toUiLang(uiLang);
  const cleanId = metaId.replace(/^particle_/, '');
  const spec = PARTICLE_META_SPECS[cleanId];
  const numStr = String(idx + 1).padStart(2, '0');
  if (!spec) return numStr;
  const base = spec.cat[lang] || spec.cat.en;
  if (spec.sentenceNum) {
    return lang === 'ko' ? `${numStr} 문장${spec.sentenceNum}` : `${numStr} ${base} ${spec.sentenceNum}`;
  }
  return `${numStr} ${base}`;
}

export function getParticleGameUnitLabel(gameUnitId: string, uiLang?: UiLanguage | string, fallbackKo = ''): string {
  const lang = toUiLang(uiLang);
  if (lang === 'ko' && fallbackKo) return fallbackKo;
  const metaKey = PARTICLE_GAME_TO_META_KEY[gameUnitId];
  const spec = metaKey ? PARTICLE_META_SPECS[metaKey] : undefined;
  if (!spec) return fallbackKo;
  return formatParticleSpec(spec, lang, true);
}

export function getParticleGameShortLabel(gameUnitId: string, uiLang?: UiLanguage | string): string {
  const lang = toUiLang(uiLang);
  const metaKey = PARTICLE_GAME_TO_META_KEY[gameUnitId];
  const spec = metaKey ? PARTICLE_META_SPECS[metaKey] : undefined;
  if (!spec) return gameUnitId;
  return formatParticleSpec(spec, lang, false);
}

// Hangeul Worksheet Dropdown Labels (Jamo 15, Basic 21, Batchim 15)
const JAMO_SHEET_TITLES: Record<number, LangMap> = {
  0: {
    ko: '① 자음 쓰기', en: '① Write Consonants', vi: '① Viết phụ âm', bn: '① ব্যঞ্জনবর্ণ লেখা',
    zh: '① 辅音书写', ru: '① Письмо согласных', ja: '① 子音を書く', mn: '① Гийгүүлэгч бичих',
  },
  1: {
    ko: '② 모음 쓰기', en: '② Write Vowels', vi: '② Viết nguyên âm', bn: '② স্বরবর্ণ লেখা',
    zh: '② 元音书写', ru: '② Письмо гласных', ja: '② 母音を書く', mn: '② Эгшиг бичих',
  },
  2: {
    ko: '③ 자음·모음표 따라 쓰기', en: '③ Syllable Chart (Tracing)', vi: '③ Bảng ghép chữ (Tô theo)', bn: '③ অক্ষর ছক (দেখে লেখা)',
    zh: '③ 音节表描红', ru: '③ Таблица слогов (обводка)', ja: '③ 音節表なぞり書き', mn: '③ Үеийн хүснэгт (дагах)',
  },
  3: {
    ko: '④ 자음·모음표 스스로 쓰기', en: '④ Syllable Chart (Practice)', vi: '④ Bảng ghép chữ (Tự viết)', bn: '④ অক্ষর ছক (নিজে লেখা)',
    zh: '④ 音节表自写练习', ru: '④ Таблица слогов (самостоятельно)', ja: '④ 音節表じぶんで書く', mn: '④ Үеийн хүснэгт (бие даах)',
  },
  4: {
    ko: '⑤ 자음 획순 따라 쓰기 ㄱ~ㄹ', en: '⑤ Consonant Strokes ㄱ~ㄹ', vi: '⑤ Nét viết phụ âm ㄱ~ㄹ', bn: '⑤ ব্যঞ্জনবর্ণ স্ট্রোক ㄱ~ㄹ',
    zh: '⑤ 辅音笔顺 ㄱ~ㄹ', ru: '⑤ Порядок черт ㄱ~ㄹ', ja: '⑤ 子音書き順 ㄱ~ㄹ', mn: '⑤ Гийгүүлэгчийн зурлага ㄱ~ㄹ',
  },
  5: {
    ko: '⑥ 자음 획순 따라 쓰기 ㅁ~ㅇ', en: '⑥ Consonant Strokes ㅁ~ㅇ', vi: '⑥ Nét viết phụ âm ㅁ~ㅇ', bn: '⑥ ব্যঞ্জনবর্ণ স্ট্রোক ㅁ~ㅇ',
    zh: '⑥ 辅音笔顺 ㅁ~ㅇ', ru: '⑥ Порядок черт ㅁ~ㅇ', ja: '⑥ 子音書き順 ㅁ~ㅇ', mn: '⑥ Гийгүүлэгчийн зурлага ㅁ~ㅇ',
  },
  6: {
    ko: '⑦ 자음 획순 따라 쓰기 ㅈ~ㅋ', en: '⑦ Consonant Strokes ㅈ~ㅋ', vi: '⑦ Nét viết phụ âm ㅈ~ㅋ', bn: '⑦ ব্যঞ্জনবর্ণ স্ট্রোক ㅈ~ㅋ',
    zh: '⑦ 辅音笔顺 ㅈ~ㅋ', ru: '⑦ Порядок черт ㅈ~ㅋ', ja: '⑦ 子音書き順 ㅈ~ㅋ', mn: '⑦ Гийгүүлэгчийн зурлага ㅈ~ㅋ',
  },
  7: {
    ko: '⑧ 자음 획순 따라 쓰기 ㅌ~ㅎ', en: '⑧ Consonant Strokes ㅌ~ㅎ', vi: '⑧ Nét viết phụ âm ㅌ~ㅎ', bn: '⑧ ব্যঞ্জনবর্ণ স্ট্রোক ㅌ~ㅎ',
    zh: '⑧ 辅音笔顺 ㅌ~ㅎ', ru: '⑧ Порядок черт ㅌ~ㅎ', ja: '⑧ 子音書き順 ㅌ~ㅎ', mn: '⑧ Гийгүүлэгчийн зурлага ㅌ~ㅎ',
  },
  8: {
    ko: '⑨ 쌍자음 획순 따라 쓰기 ㄲ~ㅉ', en: '⑨ Double Consonants ㄲ~ㅉ', vi: '⑨ Nét viết phụ âm đôi ㄲ~ㅉ', bn: '⑨ যুক্ত ব্যঞ্জনবর্ণ ㄲ~ㅉ',
    zh: '⑨ 双辅音笔顺 ㄲ~ㅉ', ru: '⑨ Двойные согласные ㄲ~ㅉ', ja: '⑨ 濃音書き順 ㄲ~ㅉ', mn: '⑨ Давхар гийгүүлэгч ㄲ~ㅉ',
  },
  9: {
    ko: '⑩ 모음 획순 따라 쓰기 ㅏ·ㅑ·ㅓ·ㅕ', en: '⑩ Vowel Strokes ㅏ·ㅑ·ㅓ·ㅕ', vi: '⑩ Nét viết nguyên âm ㅏ·ㅑ·ㅓ·ㅕ', bn: '⑩ স্বরবর্ণ স্ট্রোক ㅏ·ㅑ·ㅓ·ㅕ',
    zh: '⑩ 元音笔顺 ㅏ·ㅑ·ㅓ·ㅕ', ru: '⑩ Гласные ㅏ·ㅑ·ㅓ·ㅕ', ja: '⑩ 母音書き順 ㅏ·ㅑ·ㅓ·ㅕ', mn: '⑩ Эгшгийн зурлага ㅏ·ㅑ·ㅓ·ㅕ',
  },
  10: {
    ko: '⑪ 모음 획순 따라 쓰기 ㅗ·ㅛ·ㅜ·ㅠ', en: '⑪ Vowel Strokes ㅗ·ㅛ·ㅜ·ㅠ', vi: '⑪ Nét viết nguyên âm ㅗ·ㅛ·ㅜ·ㅠ', bn: '⑪ স্বরবর্ণ স্ট্রোক ㅗ·ㅛ·ㅜ·ㅠ',
    zh: '⑪ 元音笔顺 ㅗ·ㅛ·ㅜ·ㅠ', ru: '⑪ Гласные ㅗ·ㅛ·ㅜ·ㅠ', ja: '⑪ 母音書き順 ㅗ·ㅛ·ㅜ·ㅠ', mn: '⑪ Эгшгийн зурлага ㅗ·ㅛ·ㅜ·ㅠ',
  },
  11: {
    ko: '⑫ 모음 획순 따라 쓰기 ㅡ·ㅣ·ㅢ', en: '⑫ Vowel Strokes ㅡ·ㅣ·ㅢ', vi: '⑫ Nét viết nguyên âm ㅡ·ㅣ·ㅢ', bn: '⑫ স্বরবর্ণ স্ট্রোক ㅡ·ㅣ·ㅢ',
    zh: '⑫ 元音笔顺 ㅡ·ㅣ·ㅢ', ru: '⑫ Гласные ㅡ·ㅣ·ㅢ', ja: '⑫ 母音書き順 ㅡ·ㅣ·ㅢ', mn: '⑫ Эгшгийн зурлага ㅡ·ㅣ·ㅢ',
  },
  12: {
    ko: '⑬ 모음 획순 따라 쓰기 ㅐ·ㅒ·ㅔ·ㅖ', en: '⑬ Vowel Strokes ㅐ·ㅒ·ㅔ·ㅖ', vi: '⑬ Nét viết nguyên âm ㅐ·ㅒ·ㅔ·ㅖ', bn: '⑬ স্বরবর্ণ স্ট্রোক ㅐ·ㅒ·ㅔ·ㅖ',
    zh: '⑬ 元音笔顺 ㅐ·ㅒ·ㅔ·ㅖ', ru: '⑬ Гласные ㅐ·ㅒ·ㅔ·ㅖ', ja: '⑬ 母音書き順 ㅐ·ㅒ·ㅔ·ㅖ', mn: '⑬ Эгшгийн зурлага ㅐ·ㅒ·ㅔ·ㅖ',
  },
  13: {
    ko: '⑭ 모음 획순 따라 쓰기 ㅘ·ㅝ·ㅟ', en: '⑭ Vowel Strokes ㅘ·ㅝ·ㅟ', vi: '⑭ Nét viết nguyên âm ㅘ·ㅝ·ㅟ', bn: '⑭ স্বরবর্ণ স্ট্রোক ㅘ·ㅝ·ㅟ',
    zh: '⑭ 元音笔顺 ㅘ·ㅝ·ㅟ', ru: '⑭ Гласные ㅘ·ㅝ·ㅟ', ja: '⑭ 母音書き順 ㅘ·ㅝ·ㅟ', mn: '⑭ Эгшгийн зурлага ㅘ·ㅝ·ㅟ',
  },
  14: {
    ko: '⑮ 모음 획순 따라 쓰기 ㅚ·ㅙ·ㅞ', en: '⑮ Vowel Strokes ㅚ·ㅙ·ㅞ', vi: '⑮ Nét viết nguyên âm ㅚ·ㅙ·ㅞ', bn: '⑮ স্বরবর্ণ স্ট্রোক ㅚ·ㅙ·ㅞ',
    zh: '⑮ 元音笔顺 ㅚ·ㅙ·ㅞ', ru: '⑮ Гласные ㅚ·ㅙ·ㅞ', ja: '⑮ 母音書き順 ㅚ·ㅙ·ㅞ', mn: '⑮ Эгшгийн зурлага ㅚ·ㅙ·ㅞ',
  },
};

export function getJamoSheetTitle(idx: number, uiLang?: UiLanguage | string, fallbackKo = ''): string {
  const lang = toUiLang(uiLang);
  const entry = JAMO_SHEET_TITLES[idx];
  if (!entry) return fallbackKo;
  return entry[lang] || entry.en;
}

const MEET_VOWEL_FMT: Record<UiLanguage, (circled: string, vowel: string) => string> = {
  ko: (c, v) => `${c} ${v}와 만나요`,
  en: (c, v) => `${c} Meet Vowel ${v}`,
  vi: (c, v) => `${c} Ghép với ${v}`,
  bn: (c, v) => `${c} স্বরবর্ণ ${v} যুক্ত`,
  zh: (c, v) => `${c} 认识元音 ${v}`,
  ru: (c, v) => `${c} Слоги с ${v}`,
  ja: (c, v) => `${c} 母音 ${v} と組み合わせ`,
  mn: (c, v) => `${c} ${v} эгшигтэй холбох`,
};

export function getBasicLetterLabel(circled: string, vowel: string, uiLang?: UiLanguage | string): string {
  const lang = toUiLang(uiLang);
  return (MEET_VOWEL_FMT[lang] || MEET_VOWEL_FMT.en)(circled, vowel);
}

const BATCHIM_SHEET_TITLES: Record<number, LangMap> = {
  0: { ko: '① ㅁ 받침', en: '① Final Consonant ㅁ', vi: '① Phụ âm cuối ㅁ', bn: '① বাচ্ছিম ㅁ', zh: '① 收音 ㅁ', ru: '① Патчим ㅁ', ja: '① パッチム ㅁ', mn: '① Дэвсгэр ㅁ' },
  1: { ko: '② ㅂ 받침', en: '② Final Consonant ㅂ', vi: '② Phụ âm cuối ㅂ', bn: '② বাচ্ছিম ㅂ', zh: '② 收音 ㅂ', ru: '② Патчим ㅂ', ja: '② パッチム ㅂ', mn: '② Дэвсгэр ㅂ' },
  2: { ko: '③ ㅇ 받침', en: '③ Final Consonant ㅇ', vi: '③ Phụ âm cuối ㅇ', bn: '③ বাচ্ছিম ㅇ', zh: '③ 收音 ㅇ', ru: '③ Патчим ㅇ', ja: '③ パッチム ㅇ', mn: '③ Дэвсгэр ㅇ' },
  3: { ko: '④ ㄱ 받침', en: '④ Final Consonant ㄱ', vi: '④ Phụ âm cuối ㄱ', bn: '④ বাচ্ছিম ㄱ', zh: '④ 收音 ㄱ', ru: '④ Патчим ㄱ', ja: '④ パッチム ㄱ', mn: '④ Дэвсгэр ㄱ' },
  4: { ko: '⑤ ㄴ 받침', en: '⑤ Final Consonant ㄴ', vi: '⑤ Phụ âm cuối ㄴ', bn: '⑤ বাচ্ছিম ㄴ', zh: '⑤ 收音 ㄴ', ru: '⑤ Патчим ㄴ', ja: '⑤ パッチム ㄴ', mn: '⑤ Дэвсгэр ㄴ' },
  5: { ko: '⑥ ㄹ 받침', en: '⑥ Final Consonant ㄹ', vi: '⑥ Phụ âm cuối ㄹ', bn: '⑥ বাচ্ছিম ㄹ', zh: '⑥ 收音 ㄹ', ru: '⑥ Патчим ㄹ', ja: '⑥ パッチム ㄹ', mn: '⑥ Дэвсгэр ㄹ' },
  6: { ko: '⑦ ㄷ 받침', en: '⑦ Final Consonant ㄷ', vi: '⑦ Phụ âm cuối ㄷ', bn: '⑦ বাচ্ছিম ㄷ', zh: '⑦ 收音 ㄷ', ru: '⑦ Патчим ㄷ', ja: '⑦ パッチム ㄷ', mn: '⑦ Дэвсгэр ㄷ' },
  7: { ko: '⑧ ㅂ 가족 (ㅍ)', en: '⑧ [ㅂ] Sound Family (ㅍ)', vi: '⑧ Nhóm âm [ㅂ] (ㅍ)', bn: '⑧ [ㅂ] ধ্বনি পরিবার (ㅍ)', zh: '⑧ [ㅂ] 收音家族 (ㅍ)', ru: '⑧ Группа [ㅂ] (ㅍ)', ja: '⑧ [ㅂ] 家族 (ㅍ)', mn: '⑧ [ㅂ] бүлэг (ㅍ)' },
  8: { ko: '⑨ ㄱ 가족 (ㅋ, ㄲ)', en: '⑨ [ㄱ] Sound Family (ㅋ, ㄲ)', vi: '⑨ Nhóm âm [ㄱ] (ㅋ, ㄲ)', bn: '⑨ [ㄱ] ধ্বনি পরিবার (ㅋ, ㄲ)', zh: '⑨ [ㄱ] 收音家族 (ㅋ, ㄲ)', ru: '⑨ Группа [ㄱ] (ㅋ, ㄲ)', ja: '⑨ [ㄱ] 家族 (ㅋ, ㄲ)', mn: '⑨ [ㄱ] бүлэг (ㅋ, ㄲ)' },
  9: { ko: '⑩ ㄷ 가족 ① (ㅅ, ㅆ, ㅈ)', en: '⑩ [ㄷ] Sound Family 1 (ㅅ, ㅆ, ㅈ)', vi: '⑩ Nhóm âm [ㄷ] 1 (ㅅ, ㅆ, ㅈ)', bn: '⑩ [ㄷ] ধ্বনি পরিবার ১ (ㅅ, ㅆ, ㅈ)', zh: '⑩ [ㄷ] 收音家族 1 (ㅅ, ㅆ, ㅈ)', ru: '⑩ Группа [ㄷ] 1 (ㅅ, ㅆ, ㅈ)', ja: '⑩ [ㄷ] 家族 1 (ㅅ, ㅆ, ㅈ)', mn: '⑩ [ㄷ] бүлэг 1 (ㅅ, ㅆ, ㅈ)' },
  10: { ko: '⑪ ㄷ 가족 ② (ㅊ, ㅌ, ㅎ)', en: '⑪ [ㄷ] Sound Family 2 (ㅊ, ㅌ, ㅎ)', vi: '⑪ Nhóm âm [ㄷ] 2 (ㅊ, ㅌ, ㅎ)', bn: '⑪ [ㄷ] ধ্বনি পরিবার ২ (ㅊ, ㅌ, ㅎ)', zh: '⑪ [ㄷ] 收音家族 2 (ㅊ, ㅌ, ㅎ)', ru: '⑪ Группа [ㄷ] 2 (ㅊ, ㅌ, ㅎ)', ja: '⑪ [ㄷ] 家族 2 (ㅊ, ㅌ, ㅎ)', mn: '⑪ [ㄷ] бүлэг 2 (ㅊ, ㅌ, ㅎ)' },
  11: { ko: '⑫ 겹받침 ① 앞 자음 1 (ㄳ, ㄵ, ㄼ)', en: '⑫ Double Final 1 (ㄳ, ㄵ, ㄼ)', vi: '⑫ Phụ âm cuối kép 1 (ㄳ, ㄵ, ㄼ)', bn: '⑫ যুগ্ম বাচ্ছিম ১ (ㄳ, ㄵ, ㄼ)', zh: '⑫ 双收音 1 (ㄳ, ㄵ, ㄼ)', ru: '⑫ Двойной патчим 1 (ㄳ, ㄵ, ㄼ)', ja: '⑫ 二重パッチム 1 (ㄳ, ㄵ, ㄼ)', mn: '⑫ Давхар дэвсгэр 1 (ㄳ, ㄵ, ㄼ)' },
  12: { ko: '⑬ 겹받침 ② 앞 자음 2 (ㄽ, ㄾ, ㅄ)', en: '⑬ Double Final 2 (ㄽ, ㄾ, ㅄ)', vi: '⑬ Phụ âm cuối kép 2 (ㄽ, ㄾ, ㅄ)', bn: '⑬ যুগ্ম বাচ্ছিম ২ (ㄽ, ㄾ, ㅄ)', zh: '⑬ 双收音 2 (ㄽ, ㄾ, ㅄ)', ru: '⑬ Двойной патчим 2 (ㄽ, ㄾ, ㅄ)', ja: '⑬ 二重パッチム 2 (ㄽ, ㄾ, ㅄ)', mn: '⑬ Давхар дэвсгэр 2 (ㄽ, ㄾ, ㅄ)' },
  13: { ko: '⑭ 겹받침 ③ 뒤 자음 (ㄺ, ㄻ, ㄿ)', en: '⑭ Double Final 3 (ㄺ, ㄻ, ㄿ)', vi: '⑭ Phụ âm cuối kép 3 (ㄺ, ㄻ, ㄿ)', bn: '⑭ যুগ্ম বাচ্ছিম ৩ (ㄺ, ㄻ, ㄿ)', zh: '⑭ 双收音 3 (ㄺ, ㄻ, ㄿ)', ru: '⑭ Двойной патчим 3 (ㄺ, ㄻ, ㄿ)', ja: '⑭ 二重パッチム 3 (ㄺ, ㄻ, ㄿ)', mn: '⑭ Давхар дэвсгэр 3 (ㄺ, ㄻ, ㄿ)' },
  14: { ko: '⑮ 겹받침 ④ ㅎ 받침 (ㄶ, ㅀ)', en: '⑮ Double Final 4 (ㄶ, ㅀ)', vi: '⑮ Phụ âm cuối kép 4 (ㄶ, ㅀ)', bn: '⑮ যুগ্ম বাচ্ছিম ৪ (ㄶ, ㅀ)', zh: '⑮ 双收音 4 (ㄶ, ㅀ)', ru: '⑮ Двойной патчим 4 (ㄶ, ㅀ)', ja: '⑮ 二重パッチム 4 (ㄶ, ㅀ)', mn: '⑮ Давхар дэвсгэр 4 (ㄶ, ㅀ)' },
};

export function getBatchimSheetLabel(idx: number, uiLang?: UiLanguage | string, fallbackKo = ''): string {
  const lang = toUiLang(uiLang);
  if (lang === 'ko' && fallbackKo) return fallbackKo;
  const entry = BATCHIM_SHEET_TITLES[idx];
  if (!entry) return fallbackKo;
  return entry[lang] || entry.en;
}

export function getClassroomChapterShort(ch: number, uiLang?: UiLanguage | string): string {
  const lang = toUiLang(uiLang);
  const numStr = String(ch).padStart(2, '0');
  const entry = CHAPTER_THEME_TRANSLATIONS[ch];
  if (!entry) return numStr;
  if (lang === 'ko') return `${numStr} ${entry.ko}`;
  const localized = entry.trans[lang as SupportedLanguage] || entry.trans.en;
  return `${numStr} ${localized}`;
}

export function getClassroomChapterFull(ch: number, uiLang?: UiLanguage | string, fallback = ''): string {
  const lang = toUiLang(uiLang);
  const circled = CIRCLED_NUMS[ch - 1] || `${ch}.`;
  const entry = CHAPTER_THEME_TRANSLATIONS[ch];
  if (!entry) return fallback;
  if (lang === 'ko') return `${circled} ${entry.ko}`;
  const localized = entry.trans[lang as SupportedLanguage] || entry.trans.en;
  return `${circled} ${localized} (${entry.ko})`;
}
