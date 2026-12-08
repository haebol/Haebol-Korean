import { SupportedLanguage } from '../types';
import { UiLanguage } from '../i18n/uiTranslations';
import type { BatchimRulePanelConfig } from '../components/PrintableBatchimSheet';

const VALID_UI_LANGS: readonly UiLanguage[] = ['ko', 'en', 'vi', 'bn', 'zh', 'ru', 'ja', 'mn'];

export function resolveHangeulUiLang(uiLang?: string): UiLanguage {
  return (VALID_UI_LANGS as readonly string[]).includes(uiLang || '')
    ? (uiLang as UiLanguage)
    : 'ko';
}

export interface HangeulSheetCommonCopy {
  gradeLabel: string;
  nameLabel: string;
  consonantCol: string;
  vowelCol: string;
  strokeColorRule: string;
  strokeColors: [string, string, string, string];
  listenAudio: string;
  listenWord: string;
  vowelWord: string;
  footer: string;
  silentTag: string;
  silentContractTag: string;
  aspirationFormulaTitle: string;
  batchimPrefixWord: string;
}

export const HANGEUL_SHEET_COMMON: Record<UiLanguage, HangeulSheetCommonCopy> = {
  ko: {
    gradeLabel: '학년',
    nameLabel: '이름',
    consonantCol: '자음',
    vowelCol: '모음',
    strokeColorRule: '획순 색깔 규칙:',
    strokeColors: ['파랑', '빨강', '검정', '초록'],
    listenAudio: '소리 듣기',
    listenWord: '단어 듣기',
    vowelWord: '모음',
    footer: '© 해볼한국어 (haebol.com) | 다국어로 배우는 쉬운 한국어',
    silentTag: '발음x',
    silentContractTag: '발음x/축약',
    aspirationFormulaTitle: '거센소리 되기 공식',
    batchimPrefixWord: '받침',
  },
  en: {
    gradeLabel: 'Grade',
    nameLabel: 'Name',
    consonantCol: 'Cons.',
    vowelCol: 'Vowel',
    strokeColorRule: 'Stroke Order Colors:',
    strokeColors: ['Blue', 'Red', 'Black', 'Green'],
    listenAudio: 'Listen',
    listenWord: 'Listen to word',
    vowelWord: 'Vowel',
    footer: '© Haebol Korean (haebol.com) | Easy Korean in Multiple Languages',
    silentTag: 'silent',
    silentContractTag: 'silent/asp.',
    aspirationFormulaTitle: 'Aspiration Formula',
    batchimPrefixWord: 'Final',
  },
  vi: {
    gradeLabel: 'Lớp',
    nameLabel: 'Tên',
    consonantCol: 'Phụ âm',
    vowelCol: 'Ng.âm',
    strokeColorRule: 'Quy tắc màu nét viết:',
    strokeColors: ['Xanh dương', 'Đỏ', 'Đen', 'Xanh lá'],
    listenAudio: 'Nghe âm',
    listenWord: 'Nghe từ',
    vowelWord: 'Nguyên âm',
    footer: '© Haebol Korean (haebol.com) | Học tiếng Hàn dễ dàng đa ngôn ngữ',
    silentTag: 'câm',
    silentContractTag: 'câm/bật hơi',
    aspirationFormulaTitle: 'Quy tắc âm bật hơi',
    batchimPrefixWord: 'Patchim',
  },
  bn: {
    gradeLabel: 'শ্রেণি',
    nameLabel: 'নাম',
    consonantCol: 'ব্যঞ্জন',
    vowelCol: 'স্বর',
    strokeColorRule: 'লেখার ক্রমের রঙ:',
    strokeColors: ['নীল', 'লাল', 'কালো', 'সবুজ'],
    listenAudio: 'শুনুন',
    listenWord: 'শব্দ শুনুন',
    vowelWord: 'স্বরবর্ণ',
    footer: '© Haebol Korean (haebol.com) | বহুভাষায় সহজ কোরিয়ান শিক্ষা',
    silentTag: 'নীরব',
    silentContractTag: 'নীরব/মহা.',
    aspirationFormulaTitle: 'মহাপ্রাণ ধ্বনির নিয়ম',
    batchimPrefixWord: 'বাচ্চিম',
  },
  zh: {
    gradeLabel: '年级',
    nameLabel: '姓名',
    consonantCol: '辅音',
    vowelCol: '元音',
    strokeColorRule: '笔画颜色顺序：',
    strokeColors: ['蓝色', '红色', '黑色', '绿色'],
    listenAudio: '听发音',
    listenWord: '听单词',
    vowelWord: '元音',
    footer: '© 海波韩国语 (haebol.com) | 多语种轻松学韩语',
    silentTag: '不发音',
    silentContractTag: '不发音/送气',
    aspirationFormulaTitle: '送气音化公式',
    batchimPrefixWord: '收音',
  },
  ru: {
    gradeLabel: 'Класс',
    nameLabel: 'Имя',
    consonantCol: 'Согл.',
    vowelCol: 'Гласн.',
    strokeColorRule: 'Цвета порядка черт:',
    strokeColors: ['Синий', 'Красный', 'Чёрный', 'Зелёный'],
    listenAudio: 'Слушать',
    listenWord: 'Слушать слово',
    vowelWord: 'Гласная',
    footer: '© Haebol Korean (haebol.com) | Лёгкий корейский на разных языках',
    silentTag: 'немой',
    silentContractTag: 'немой/прид.',
    aspirationFormulaTitle: 'Правило придыхания',
    batchimPrefixWord: 'Патчим',
  },
  ja: {
    gradeLabel: '学年',
    nameLabel: '名前',
    consonantCol: '子音',
    vowelCol: '母音',
    strokeColorRule: '書き順の色ルール：',
    strokeColors: ['青', '赤', '黒', '緑'],
    listenAudio: '発音を聞く',
    listenWord: '単語を聞く',
    vowelWord: '母音',
    footer: '© ヘボル韓国語 (haebol.com) | 多言語で学ぶやさしい韓国語',
    silentTag: '無音',
    silentContractTag: '無音/激音',
    aspirationFormulaTitle: '激音化の公式',
    batchimPrefixWord: 'パッチム',
  },
  mn: {
    gradeLabel: 'Анги',
    nameLabel: 'Нэр',
    consonantCol: 'Гийг.',
    vowelCol: 'Эгшиг',
    strokeColorRule: 'Зурлагын өнгөний дараалал:',
    strokeColors: ['Цэнхэр', 'Улаан', 'Хар', 'Ногоон'],
    listenAudio: 'Сонсох',
    listenWord: 'Үг сонсох',
    vowelWord: 'Эгшиг',
    footer: '© Haebol Korean (haebol.com) | Олон хэлээр хялбар солонгос хэл',
    silentTag: 'дуугүй',
    silentContractTag: 'дуугүй/нийл.',
    aspirationFormulaTitle: 'Амьсгалтай гийгүүлэгчийн дүрэм',
    batchimPrefixWord: 'Дэвсгэр',
  },
};

const JAMO_SHEET_HEADERS: Record<number, Record<UiLanguage, string>> = {
  1: {
    ko: '해볼한국어 [한글] ① 자음 쓰기 | Korean Consonant Writing',
    en: 'Haebol Korean [Hangeul] ① Consonant Writing Practice',
    vi: 'Tiếng Hàn Haebol [Hangeul] ① Luyện viết phụ âm',
    bn: 'Haebol Korean [হাঙ্গুল] ① ব্যঞ্জনবর্ণ লেখার অনুশীলন',
    zh: '海波韩国语 [韩文] ① 辅音书写练习',
    ru: 'Haebol Korean [Хангыль] ① Прописи согласных',
    ja: 'ヘボル韓国語 [ハングル] ① 子音書き取り練習',
    mn: 'Haebol Korean [Хангыл] ① Гийгүүлэгч бичих дасгал',
  },
  2: {
    ko: '해볼한국어 [한글] ② 모음 쓰기 | Korean Vowel Writing',
    en: 'Haebol Korean [Hangeul] ② Vowel Writing Practice',
    vi: 'Tiếng Hàn Haebol [Hangeul] ② Luyện viết nguyên âm',
    bn: 'Haebol Korean [হাঙ্গুল] ② স্বরবর্ণ লেখার অনুশীলন',
    zh: '海波韩国语 [韩文] ② 元音书写练习',
    ru: 'Haebol Korean [Хангыль] ② Прописи гласных',
    ja: 'ヘボル韓国語 [ハングル] ② 母音書き取り練習',
    mn: 'Haebol Korean [Хангыл] ② Эгшиг бичих дасгал',
  },
  3: {
    ko: '해볼한국어 [한글] ③ 자음·모음표 따라 쓰기 | Korean Complete the Chart',
    en: 'Haebol Korean [Hangeul] ③ Trace the Syllable Chart',
    vi: 'Tiếng Hàn Haebol [Hangeul] ③ Tô theo bảng ghép phụ âm · nguyên âm',
    bn: 'Haebol Korean [হাঙ্গুল] ③ ব্যঞ্জন ও স্বরবর্ণ ছক দেখে লেখা',
    zh: '海波韩国语 [韩文] ③ 辅音·元音拼读表描红',
    ru: 'Haebol Korean [Хангыль] ③ Обводка таблицы слогов',
    ja: 'ヘボル韓国語 [ハングル] ③ 反切表（子音・母音表）なぞり書き',
    mn: 'Haebol Korean [Хангыл] ③ Гийгүүлэгч·эгшгийн хүснэгт дагаж бичих',
  },
  4: {
    ko: '해볼한국어 [한글] ④ 자음·모음표 스스로 쓰기 | Korean Consonant Stroke Order',
    en: 'Haebol Korean [Hangeul] ④ Complete the Syllable Chart Yourself',
    vi: 'Tiếng Hàn Haebol [Hangeul] ④ Tự viết bảng ghép phụ âm · nguyên âm',
    bn: 'Haebol Korean [হাঙ্গুল] ④ নিজে ব্যঞ্জন ও স্বরবর্ণ ছক পূরণ',
    zh: '海波韩国语 [韩文] ④ 辅音·元音拼读表独立书写',
    ru: 'Haebol Korean [Хангыль] ④ Самостоятельное заполнение таблицы слогов',
    ja: 'ヘボル韓国語 [ハングル] ④ 反切表（子音・母音表）自力書き',
    mn: 'Haebol Korean [Хангыл] ④ Гийгүүлэгч·эгшгийн хүснэгт бие даан бичих',
  },
  5: {
    ko: '해볼한국어 [한글] ⑤ 자음 획순 따라 쓰기 ㄱ~ㄹ | Korean Consonant Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑤ Consonant Stroke Order (ㄱ~ㄹ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑤ Thứ tự nét phụ âm (ㄱ~ㄹ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑤ ব্যঞ্জনবর্ণের লেখার ক্রম (ㄱ~ㄹ)',
    zh: '海波韩国语 [韩文] ⑤ 辅音笔顺描红 (ㄱ~ㄹ)',
    ru: 'Haebol Korean [Хангыль] ⑤ Порядок черт согласных (ㄱ~ㄹ)',
    ja: 'ヘボル韓国語 [ハングル] ⑤ 子音の書き順なぞり書き (ㄱ~ㄹ)',
    mn: 'Haebol Korean [Хангыл] ⑤ Гийгүүлэгчийн зурлагын дараалал (ㄱ~ㄹ)',
  },
  6: {
    ko: '해볼한국어 [한글] ⑥ 자음 획순 따라 쓰기 ㅁ~ㅇ | Korean Consonant Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑥ Consonant Stroke Order (ㅁ~ㅇ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑥ Thứ tự nét phụ âm (ㅁ~ㅇ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑥ ব্যঞ্জনবর্ণের লেখার ক্রম (ㅁ~ㅇ)',
    zh: '海波韩国语 [韩文] ⑥ 辅音笔顺描红 (ㅁ~ㅇ)',
    ru: 'Haebol Korean [Хангыль] ⑥ Порядок черт согласных (ㅁ~ㅇ)',
    ja: 'ヘボル韓国語 [ハングル] ⑥ 子音の書き順なぞり書き (ㅁ~ㅇ)',
    mn: 'Haebol Korean [Хангыл] ⑥ Гийгүүлэгчийн зурлагын дараалал (ㅁ~ㅇ)',
  },
  7: {
    ko: '해볼한국어 [한글] ⑦ 자음 획순 따라 쓰기 ㅈ~ㅋ | Korean Consonant Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑦ Consonant Stroke Order (ㅈ~ㅋ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑦ Thứ tự nét phụ âm (ㅈ~ㅋ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑦ ব্যঞ্জনবর্ণের লেখার ক্রম (ㅈ~ㅋ)',
    zh: '海波韩国语 [韩文] ⑦ 辅音笔顺描红 (ㅈ~ㅋ)',
    ru: 'Haebol Korean [Хангыль] ⑦ Порядок черт согласных (ㅈ~ㅋ)',
    ja: 'ヘボル韓国語 [ハングル] ⑦ 子音の書き順なぞり書き (ㅈ~ㅋ)',
    mn: 'Haebol Korean [Хангыл] ⑦ Гийгүүлэгчийн зурлагын дараалал (ㅈ~ㅋ)',
  },
  8: {
    ko: '해볼한국어 [한글] ⑧ 자음 획순 따라 쓰기 ㅌ~ㅎ | Korean Consonant Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑧ Consonant Stroke Order (ㅌ~ㅎ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑧ Thứ tự nét phụ âm (ㅌ~ㅎ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑧ ব্যঞ্জনবর্ণের লেখার ক্রম (ㅌ~ㅎ)',
    zh: '海波韩国语 [韩文] ⑧ 辅音笔顺描红 (ㅌ~ㅎ)',
    ru: 'Haebol Korean [Хангыль] ⑧ Порядок черт согласных (ㅌ~ㅎ)',
    ja: 'ヘボル韓国語 [ハングル] ⑧ 子音の書き順なぞり書き (ㅌ~ㅎ)',
    mn: 'Haebol Korean [Хангыл] ⑧ Гийгүүлэгчийн зурлагын дараалал (ㅌ~ㅎ)',
  },
  9: {
    ko: '해볼한국어 [한글] ⑨ 쌍자음 획순 따라 쓰기 ㄲ~ㅉ | Korean Double Consonant Stroke',
    en: 'Haebol Korean [Hangeul] ⑨ Double Consonant Stroke Order (ㄲ~ㅉ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑨ Thứ tự nét phụ âm đôi (ㄲ~ㅉ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑨ যুক্ত ব্যঞ্জনবর্ণের লেখার ক্রম (ㄲ~ㅉ)',
    zh: '海波韩国语 [韩文] ⑨ 双辅音笔顺描红 (ㄲ~ㅉ)',
    ru: 'Haebol Korean [Хангыль] ⑨ Порядок черт двойных согласных (ㄲ~ㅉ)',
    ja: 'ヘボル韓国語 [ハングル] ⑨ 濃音（双子音）の書き順 (ㄲ~ㅉ)',
    mn: 'Haebol Korean [Хангыл] ⑨ Давхар гийгүүлэгчийн зурлага (ㄲ~ㅉ)',
  },
  10: {
    ko: '해볼한국어 [한글] ⑩ 모음 획순 따라 쓰기 ㅏ·ㅑ·ㅓ·ㅕ | Korean Vowel Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑩ Vowel Stroke Order (ㅏ·ㅑ·ㅓ·ㅕ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑩ Thứ tự nét nguyên âm (ㅏ·ㅑ·ㅓ·ㅕ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑩ স্বরবর্ণের লেখার ক্রম (ㅏ·ㅑ·ㅓ·ㅕ)',
    zh: '海波韩国语 [韩文] ⑩ 元音笔顺描红 (ㅏ·ㅑ·ㅓ·ㅕ)',
    ru: 'Haebol Korean [Хангыль] ⑩ Порядок черт гласных (ㅏ·ㅑ·ㅓ·ㅕ)',
    ja: 'ヘボル韓国語 [ハングル] ⑩ 母音の書き順なぞり書き (ㅏ·ㅑ·ㅓ·ㅕ)',
    mn: 'Haebol Korean [Хангыл] ⑩ Эгшгийн зурлагын дараалал (ㅏ·ㅑ·ㅓ·ㅕ)',
  },
  11: {
    ko: '해볼한국어 [한글] ⑪ 모음 획순 따라 쓰기 ㅗ·ㅛ·ㅜ·ㅠ | Korean Vowel Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑪ Vowel Stroke Order (ㅗ·ㅛ·ㅜ·ㅠ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑪ Thứ tự nét nguyên âm (ㅗ·ㅛ·ㅜ·ㅠ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑪ স্বরবর্ণের লেখার ক্রম (ㅗ·ㅛ·ㅜ·ㅠ)',
    zh: '海波韩国语 [韩文] ⑪ 元音笔顺描红 (ㅗ·ㅛ·ㅜ·ㅠ)',
    ru: 'Haebol Korean [Хангыль] ⑪ Порядок черт гласных (ㅗ·ㅛ·ㅜ·ㅠ)',
    ja: 'ヘボル韓国語 [ハングル] ⑪ 母音の書き順なぞり書き (ㅗ·ㅛ·ㅜ·ㅠ)',
    mn: 'Haebol Korean [Хангыл] ⑪ Эгшгийн зурлагын дараалал (ㅗ·ㅛ·ㅜ·ㅠ)',
  },
  12: {
    ko: '해볼한국어 [한글] ⑫ 모음 획순 따라 쓰기 ㅡ·ㅣ·ㅢ | Korean Vowel Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑫ Vowel Stroke Order (ㅡ·ㅣ·ㅢ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑫ Thứ tự nét nguyên âm (ㅡ·ㅣ·ㅢ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑫ স্বরবর্ণের লেখার ক্রম (ㅡ·ㅣ·ㅢ)',
    zh: '海波韩国语 [韩文] ⑫ 元音笔顺描红 (ㅡ·ㅣ·ㅢ)',
    ru: 'Haebol Korean [Хангыль] ⑫ Порядок черт гласных (ㅡ·ㅣ·ㅢ)',
    ja: 'ヘボル韓国語 [ハングル] ⑫ 母音の書き順なぞり書き (ㅡ·ㅣ·ㅢ)',
    mn: 'Haebol Korean [Хангыл] ⑫ Эгшгийн зурлагын дараалал (ㅡ·ㅣ·ㅢ)',
  },
  13: {
    ko: '해볼한국어 [한글] ⑬ 모음 획순 따라 쓰기 ㅐ·ㅒ·ㅔ·ㅖ | Korean Vowel Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑬ Vowel Stroke Order (ㅐ·ㅒ·ㅔ·ㅖ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑬ Thứ tự nét nguyên âm (ㅐ·ㅒ·ㅔ·ㅖ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑬ স্বরবর্ণের লেখার ক্রম (ㅐ·ㅒ·ㅔ·ㅖ)',
    zh: '海波韩国语 [韩文] ⑬ 元音笔顺描红 (ㅐ·ㅒ·ㅔ·ㅖ)',
    ru: 'Haebol Korean [Хангыль] ⑬ Порядок черт гласных (ㅐ·ㅒ·ㅔ·ㅖ)',
    ja: 'ヘボル韓国語 [ハングル] ⑬ 母音の書き順なぞり書き (ㅐ·ㅒ·ㅔ·ㅖ)',
    mn: 'Haebol Korean [Хангыл] ⑬ Эгшгийн зурлагын дараалал (ㅐ·ㅒ·ㅔ·ㅖ)',
  },
  14: {
    ko: '해볼한국어 [한글] ⑭ 모음 획순 따라 쓰기 ㅘ·ㅝ·ㅟ | Korean Vowel Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑭ Vowel Stroke Order (ㅘ·ㅝ·ㅟ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑭ Thứ tự nét nguyên âm (ㅘ·ㅝ·ㅟ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑭ স্বরবর্ণের লেখার ক্রম (ㅘ·ㅝ·ㅟ)',
    zh: '海波韩国语 [韩文] ⑭ 元音笔顺描红 (ㅘ·ㅝ·ㅟ)',
    ru: 'Haebol Korean [Хангыль] ⑭ Порядок черт гласных (ㅘ·ㅝ·ㅟ)',
    ja: 'ヘボル韓国語 [ハングル] ⑭ 母音の書き順なぞり書き (ㅘ·ㅝ·ㅟ)',
    mn: 'Haebol Korean [Хангыл] ⑭ Эгшгийн зурлагын дараалал (ㅘ·ㅝ·ㅟ)',
  },
  15: {
    ko: '해볼한국어 [한글] ⑮ 모음 획순 따라 쓰기 ㅚ·ㅙ·ㅞ | Korean Vowel Stroke Order',
    en: 'Haebol Korean [Hangeul] ⑮ Vowel Stroke Order (ㅚ·ㅙ·ㅞ)',
    vi: 'Tiếng Hàn Haebol [Hangeul] ⑮ Thứ tự nét nguyên âm (ㅚ·ㅙ·ㅞ)',
    bn: 'Haebol Korean [হাঙ্গুল] ⑮ স্বরবর্ণের লেখার ক্রম (ㅚ·ㅙ·ㅞ)',
    zh: '海波韩国语 [韩文] ⑮ 元音笔顺描红 (ㅚ·ㅙ·ㅞ)',
    ru: 'Haebol Korean [Хангыль] ⑮ Порядок черт гласных (ㅚ·ㅙ·ㅞ)',
    ja: 'ヘボル韓国語 [ハングル] ⑮ 母音の書き順なぞり書き (ㅚ·ㅙ·ㅞ)',
    mn: 'Haebol Korean [Хангыл] ⑮ Эгшгийн зурлагын дараалал (ㅚ·ㅙ·ㅞ)',
  },
};

export function getLocalizedJamoSheetHeader(sheetNum: number, uiLang?: string): string {
  const lang = resolveHangeulUiLang(uiLang);
  return JAMO_SHEET_HEADERS[sheetNum]?.[lang] || JAMO_SHEET_HEADERS[sheetNum]?.ko || '';
}

export function getLocalizedBasicLetterHeader(
  circledNumber: string,
  vowel: string,
  uiLang?: string
): string {
  const lang = resolveHangeulUiLang(uiLang);
  switch (lang) {
    case 'ko':
      return `해볼한국어 [기본글자] ${circledNumber} ${vowel}와 만나요 | Build Syllables with ${vowel}`;
    case 'en':
      return `Haebol Korean [Basic Syllables] ${circledNumber} Build Syllables with ${vowel}`;
    case 'vi':
      return `Tiếng Hàn Haebol [Chữ cơ bản] ${circledNumber} Ghép chữ với nguyên âm ${vowel}`;
    case 'bn':
      return `Haebol Korean [মৌলিক অক্ষর] ${circledNumber} ${vowel} দিয়ে অক্ষর গঠন`;
    case 'zh':
      return `海波韩国语 [基础音节] ${circledNumber} 用元音 ${vowel} 拼字`;
    case 'ru':
      return `Haebol Korean [Базовые слоги] ${circledNumber} Слоги с гласной ${vowel}`;
    case 'ja':
      return `ヘボル韓国語 [基本文字] ${circledNumber} 母音「${vowel}」と出会おう`;
    case 'mn':
      return `Haebol Korean [Үндсэн үе] ${circledNumber} ${vowel} эгшигтэй үе бүтээх`;
  }
}

const BATCHIM_HEADER_BY_PAGE: Record<number, Record<SupportedLanguage, string>> = {
  1: {
    en: 'Haebol Korean [Batchim] ① Final Consonant ㅁ',
    vi: 'Tiếng Hàn Haebol [Patchim] ① Làm quen phụ âm cuối ㅁ',
    bn: 'Haebol Korean [বাচ্চিম] ① শেষ ব্যঞ্জনবর্ণ ㅁ',
    zh: '海波韩国语 [收音] ① 认识收音 ㅁ',
    ru: 'Haebol Korean [Патчим] ① Конечная согласная ㅁ',
    ja: 'ヘボル韓国語 [パッチム] ① パッチム「ㅁ」を学ぼう',
    mn: 'Haebol Korean [Дэвсгэр] ① ㅁ дэвсгэр үсэгтэй танилцъя',
  },
  2: {
    en: 'Haebol Korean [Batchim] ② Final Consonant ㅂ',
    vi: 'Tiếng Hàn Haebol [Patchim] ② Làm quen phụ âm cuối ㅂ',
    bn: 'Haebol Korean [বাচ্চিম] ② শেষ ব্যঞ্জনবর্ণ ㅂ',
    zh: '海波韩国语 [收音] ② 认识收音 ㅂ',
    ru: 'Haebol Korean [Патчим] ② Конечная согласная ㅂ',
    ja: 'ヘボル韓国語 [パッチム] ② パッチム「ㅂ」を学ぼう',
    mn: 'Haebol Korean [Дэвсгэр] ② ㅂ дэвсгэр үсэгтэй танилцъя',
  },
  3: {
    en: 'Haebol Korean [Batchim] ③ Final Consonant ㅇ',
    vi: 'Tiếng Hàn Haebol [Patchim] ③ Làm quen phụ âm cuối ㅇ',
    bn: 'Haebol Korean [বাচ্চিম] ③ শেষ ব্যঞ্জনবর্ণ ㅇ',
    zh: '海波韩国语 [收音] ③ 认识收音 ㅇ',
    ru: 'Haebol Korean [Патчим] ③ Конечная согласная ㅇ',
    ja: 'ヘボル韓国語 [パッチム] ③ パッチム「ㅇ」を学ぼう',
    mn: 'Haebol Korean [Дэвсгэр] ③ ㅇ дэвсгэр үсэгтэй танилцъя',
  },
  4: {
    en: 'Haebol Korean [Batchim] ④ Final Consonant ㄱ',
    vi: 'Tiếng Hàn Haebol [Patchim] ④ Làm quen phụ âm cuối ㄱ',
    bn: 'Haebol Korean [বাচ্চিম] ④ শেষ ব্যঞ্জনবর্ণ ㄱ',
    zh: '海波韩国语 [收音] ④ 认识收音 ㄱ',
    ru: 'Haebol Korean [Патчим] ④ Конечная согласная ㄱ',
    ja: 'ヘボル韓国語 [パッチム] ④ パッチム「ㄱ」を学ぼう',
    mn: 'Haebol Korean [Дэвсгэр] ④ ㄱ дэвсгэр үсэгтэй танилцъя',
  },
  5: {
    en: 'Haebol Korean [Batchim] ⑤ Final Consonant ㄴ',
    vi: 'Tiếng Hàn Haebol [Patchim] ⑤ Làm quen phụ âm cuối ㄴ',
    bn: 'Haebol Korean [বাচ্চিম] ⑤ শেষ ব্যঞ্জনবর্ণ ㄴ',
    zh: '海波韩国语 [收音] ⑤ 认识收音 ㄴ',
    ru: 'Haebol Korean [Патчим] ⑤ Конечная согласная ㄴ',
    ja: 'ヘボル韓国語 [パッチム] ⑤ パッチム「ㄴ」を学ぼう',
    mn: 'Haebol Korean [Дэвсгэр] ⑤ ㄴ дэвсгэр үсэгтэй танилцъя',
  },
  6: {
    en: 'Haebol Korean [Batchim] ⑥ Final Consonant ㄹ',
    vi: 'Tiếng Hàn Haebol [Patchim] ⑥ Làm quen phụ âm cuối ㄹ',
    bn: 'Haebol Korean [বাচ্চিম] ⑥ শেষ ব্যঞ্জনবর্ণ ㄹ',
    zh: '海波韩国语 [收音] ⑥ 认识收音 ㄹ',
    ru: 'Haebol Korean [Патчим] ⑥ Конечная согласная ㄹ',
    ja: 'ヘボル韓国語 [パッチム] ⑥ パッチム「ㄹ」を学ぼう',
    mn: 'Haebol Korean [Дэвсгэр] ⑥ ㄹ дэвсгэр үсэгтэй танилцъя',
  },
  7: {
    en: 'Haebol Korean [Batchim] ⑦ Final Consonant ㄷ',
    vi: 'Tiếng Hàn Haebol [Patchim] ⑦ Làm quen phụ âm cuối ㄷ',
    bn: 'Haebol Korean [বাচ্চিম] ⑦ শেষ ব্যঞ্জনবর্ণ ㄷ',
    zh: '海波韩国语 [收音] ⑦ 认识收音 ㄷ',
    ru: 'Haebol Korean [Патчим] ⑦ Конечная согласная ㄷ',
    ja: 'ヘボル韓国語 [パッチム] ⑦ パッチム「ㄷ」を学ぼう',
    mn: 'Haebol Korean [Дэвсгэр] ⑦ ㄷ дэвсгэр үсэгтэй танилцъя',
  },
  8: {
    en: 'Haebol Korean [Batchim] ⑧ Sound Family [ㅂ]: ㅍ',
    vi: 'Tiếng Hàn Haebol [Patchim] ⑧ Nhóm âm [ㅂ] (ㅍ)',
    bn: 'Haebol Korean [বাচ্চিম] ⑧ [ㅂ] ধ্বনি পরিবার (ㅍ)',
    zh: '海波韩国语 [收音] ⑧ [ㅂ]音家族 (ㅍ)',
    ru: 'Haebol Korean [Патчим] ⑧ Группа звука [ㅂ] (ㅍ)',
    ja: 'ヘボル韓国語 [パッチム] ⑧ [ㅂ]の音グループ (ㅍ)',
    mn: 'Haebol Korean [Дэвсгэр] ⑧ [ㅂ] авианы бүлэг (ㅍ)',
  },
  9: {
    en: 'Haebol Korean [Batchim] ⑨ Sound Family [ㄱ]: ㅋ, ㄲ',
    vi: 'Tiếng Hàn Haebol [Patchim] ⑨ Nhóm âm [ㄱ] (ㅋ, ㄲ)',
    bn: 'Haebol Korean [বাচ্চিম] ⑨ [ㄱ] ধ্বনি পরিবার (ㅋ, ㄲ)',
    zh: '海波韩国语 [收音] ⑨ [ㄱ]音家族 (ㅋ, ㄲ)',
    ru: 'Haebol Korean [Патчим] ⑨ Группа звука [ㄱ] (ㅋ, ㄲ)',
    ja: 'ヘボル韓国語 [パッチム] ⑨ [ㄱ]の音グループ (ㅋ, ㄲ)',
    mn: 'Haebol Korean [Дэвсгэр] ⑨ [ㄱ] авианы бүлэг (ㅋ, ㄲ)',
  },
  10: {
    en: 'Haebol Korean [Batchim] ⑩ Sound Family [ㄷ]: ㅅ, ㅆ, ㅈ',
    vi: 'Tiếng Hàn Haebol [Patchim] ⑩ Nhóm âm [ㄷ] (ㅅ, ㅆ, ㅈ)',
    bn: 'Haebol Korean [বাচ্চিম] ⑩ [ㄷ] ধ্বনি পরিবার (ㅅ, ㅆ, ㅈ)',
    zh: '海波韩国语 [收音] ⑩ [ㄷ]音家族 (ㅅ, ㅆ, ㅈ)',
    ru: 'Haebol Korean [Патчим] ⑩ Группа звука [ㄷ] (ㅅ, ㅆ, ㅈ)',
    ja: 'ヘボル韓国語 [パッチム] ⑩ [ㄷ]の音グループ (ㅅ, ㅆ, ㅈ)',
    mn: 'Haebol Korean [Дэвсгэр] ⑩ [ㄷ] авианы бүлэг (ㅅ, ㅆ, ㅈ)',
  },
  11: {
    en: 'Haebol Korean [Batchim] ⑪ Sound Family [ㄷ]: ㅊ, ㅌ, ㅎ',
    vi: 'Tiếng Hàn Haebol [Patchim] ⑪ Nhóm âm [ㄷ] (ㅊ, ㅌ, ㅎ)',
    bn: 'Haebol Korean [বাচ্চিম] ⑪ [ㄷ] ধ্বনি পরিবার (ㅊ, ㅌ, ㅎ)',
    zh: '海波韩国语 [收音] ⑪ [ㄷ]音家族 (ㅊ, ㅌ, ㅎ)',
    ru: 'Haebol Korean [Патчим] ⑪ Группа звука [ㄷ] (ㅊ, ㅌ, ㅎ)',
    ja: 'ヘボル韓国語 [パッチム] ⑪ [ㄷ]の音グループ (ㅊ, ㅌ, ㅎ)',
    mn: 'Haebol Korean [Дэвсгэр] ⑪ [ㄷ] авианы бүлэг (ㅊ, ㅌ, ㅎ)',
  },
  12: {
    en: 'Haebol Korean [Double Batchim] ① Pronounce First Consonant 1 (ㄳ, ㄵ, ㄼ)',
    vi: 'Tiếng Hàn Haebol [Patchim kép] ① Đọc phụ âm trước 1 (ㄳ, ㄵ, ㄼ)',
    bn: 'Haebol Korean [যুগ্ম বাচ্চিম] ① প্রথম ব্যঞ্জন উচ্চারণ ১ (ㄳ, ㄵ, ㄼ)',
    zh: '海波韩国语 [双收音] ① 发前辅音 1 (ㄳ, ㄵ, ㄼ)',
    ru: 'Haebol Korean [Двойной патчим] ① Читается первая согласная 1 (ㄳ, ㄵ, ㄼ)',
    ja: 'ヘボル韓国語 [二重パッチム] ① 前の子音を読む 1 (ㄳ, ㄵ, ㄼ)',
    mn: 'Haebol Korean [Давхар дэвсгэр] ① Эхний гийгүүлэгч унших 1 (ㄳ, ㄵ, ㄼ)',
  },
  13: {
    en: 'Haebol Korean [Double Batchim] ② Pronounce First Consonant 2 (ㄽ, ㄾ, ㅄ)',
    vi: 'Tiếng Hàn Haebol [Patchim kép] ② Đọc phụ âm trước 2 (ㄽ, ㄾ, ㅄ)',
    bn: 'Haebol Korean [যুগ্ম বাচ্চিম] ② প্রথম ব্যঞ্জন উচ্চারণ ২ (ㄽ, ㄾ, ㅄ)',
    zh: '海波韩国语 [双收音] ② 发前辅音 2 (ㄽ, ㄾ, ㅄ)',
    ru: 'Haebol Korean [Двойной патчим] ② Читается первая согласная 2 (ㄽ, ㄾ, ㅄ)',
    ja: 'ヘボル韓国語 [二重パッチム] ② 前の子音を読む 2 (ㄽ, ㄾ, ㅄ)',
    mn: 'Haebol Korean [Давхар дэвсгэр] ② Эхний гийгүүлэгч унших 2 (ㄽ, ㄾ, ㅄ)',
  },
  14: {
    en: 'Haebol Korean [Double Batchim] ③ Pronounce Second Consonant (ㄺ, ㄻ, ㄿ)',
    vi: 'Tiếng Hàn Haebol [Patchim kép] ③ Đọc phụ âm sau (ㄺ, ㄻ, ㄿ)',
    bn: 'Haebol Korean [যুগ্ম বাচ্চিম] ③ দ্বিতীয় ব্যঞ্জন উচ্চারণ (ㄺ, ㄻ, ㄿ)',
    zh: '海波韩国语 [双收音] ③ 发后辅音 (ㄺ, ㄻ, ㄿ)',
    ru: 'Haebol Korean [Двойной патчим] ③ Читается вторая согласная (ㄺ, ㄻ, ㄿ)',
    ja: 'ヘボル韓国語 [二重パッチム] ③ 後ろの子音を読む (ㄺ, ㄻ, ㄿ)',
    mn: 'Haebol Korean [Давхар дэвсгэр] ③ Хоёр дахь гийгүүлэгч унших (ㄺ, ㄻ, ㄿ)',
  },
  15: {
    en: 'Haebol Korean [Double Batchim] ④ Final Consonants with ㅎ (ㄶ, ㅀ)',
    vi: 'Tiếng Hàn Haebol [Patchim kép] ④ Patchim có ㅎ (ㄶ, ㅀ)',
    bn: 'Haebol Korean [যুগ্ম বাচ্চিম] ④ ㅎ যুক্ত বাচ্চিম (ㄶ, ㅀ)',
    zh: '海波韩国语 [双收音] ④ 含 ㅎ 的收音 (ㄶ, ㅀ)',
    ru: 'Haebol Korean [Двойной патчим] ④ Патчим с ㅎ (ㄶ, ㅀ)',
    ja: 'ヘボル韓国語 [二重パッチム] ④ ㅎを含むパッチム (ㄶ, ㅀ)',
    mn: 'Haebol Korean [Давхар дэвсгэр] ④ ㅎ орсон дэвсгэр (ㄶ, ㅀ)',
  },
};

export function getLocalizedBatchimHeader(
  pageNumber: number,
  fallbackKoTitle: string,
  uiLang?: string
): string {
  const lang = resolveHangeulUiLang(uiLang);
  if (lang === 'ko') return fallbackKoTitle.replace('✏️ ', '');
  return BATCHIM_HEADER_BY_PAGE[pageNumber]?.[lang] || fallbackKoTitle.replace('✏️ ', '');
}

export function localizeBatchimRomajaNote(romaja: string, uiLang?: string): string {
  const lang = resolveHangeulUiLang(uiLang);
  if (lang === 'ko') return romaja;
  const copy = HANGEUL_SHEET_COMMON[lang];
  if (romaja.includes('발음x/축약')) {
    return romaja.replace('발음x/축약', copy.silentContractTag);
  }
  if (romaja.includes('발음x')) {
    return romaja.replace('발음x', copy.silentTag);
  }
  return romaja;
}

export const BATCHIM_RULE_PANEL_TRANSLATIONS: Record<
  12 | 13 | 14 | 15,
  Record<SupportedLanguage, BatchimRulePanelConfig>
> = {
  12: {
    en: {
      title: 'Double Batchim: First Consonant 1',
      sections: [
        {
          text: "Double batchim 'ㄳ, ㄵ, ㄼ' are pronounced as the first consonant at the end of a word or before another consonant.",
          bullets: [
            '• ㄳ ➔ [ㄱ] (몫 ➔ [목])',
            '• ㄵ ➔ [ㄴ] (앉다 ➔ [안])',
            '• ㄼ ➔ [ㄹ] (여덟 ➔ [덜])',
          ],
          noteBox: {
            title: "※ [Note]: Exceptions for 'ㄼ'",
            items: [
              "• 밟다 ➔ [밥따] (pronounced as 'ㅂ' before a consonant!)",
              '• 넓죽하다 ➔ [넙쭈카다]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    vi: {
      title: 'Patchim kép đọc phụ âm trước 1',
      sections: [
        {
          text: "Patchim kép 'ㄳ, ㄵ, ㄼ' khi đứng cuối từ hoặc trước phụ âm sẽ phát âm theo phụ âm đứng trước.",
          bullets: [
            '• ㄳ ➔ [ㄱ] (몫 ➔ [목])',
            '• ㄵ ➔ [ㄴ] (앉다 ➔ [안])',
            '• ㄼ ➔ [ㄹ] (여덟 ➔ [덜])',
          ],
          noteBox: {
            title: "※ [Lưu ý]: Ngoại lệ của patchim 'ㄼ'",
            items: [
              "• 밟다 ➔ [밥따] (đọc là 'ㅂ' trước phụ âm!)",
              '• 넓죽하다 ➔ [넙쭈카다]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    bn: {
      title: 'প্রথম ব্যঞ্জন উচ্চারণের যুগ্ম বাচ্চিম ১',
      sections: [
        {
          text: "শব্দের শেষে বা ব্যঞ্জনবর্ণের আগে 'ㄳ, ㄵ, ㄼ' যুগ্ম বাচ্চিমের প্রথম ব্যঞ্জনবর্ণটি উচ্চারিত হয়।",
          bullets: [
            '• ㄳ ➔ [ㄱ] (몫 ➔ [목])',
            '• ㄵ ➔ [ㄴ] (앉다 ➔ [안])',
            '• ㄼ ➔ [ㄹ] (여덟 ➔ [덜])',
          ],
          noteBox: {
            title: "※ [সতর্কতা]: 'ㄼ' বাচ্চিমের ব্যতিক্রম",
            items: [
              "• 밟다 ➔ [밥따] (ব্যঞ্জনের আগে 'ㅂ' উচ্চারিত হয়!)",
              '• 넓죽하다 ➔ [넙쭈카다]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    zh: {
      title: '发前辅音的双收音 1',
      sections: [
        {
          text: '双收音“ㄳ、ㄵ、ㄼ”在词尾或辅音前时，只发前面那个辅音的音。',
          bullets: [
            '• ㄳ ➔ [ㄱ] (몫 ➔ [목])',
            '• ㄵ ➔ [ㄴ] (앉다 ➔ [안])',
            '• ㄼ ➔ [ㄹ] (여덟 ➔ [덜])',
          ],
          noteBox: {
            title: '※ [注意]：收音“ㄼ”的例外',
            items: [
              '• 밟다 ➔ [밥따]（在辅音前发“ㅂ”音！）',
              '• 넓죽하다 ➔ [넙쭈카다]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    ru: {
      title: 'Двойной патчим: 1-я согласная (1)',
      sections: [
        {
          text: 'В конце слова или перед согласной в «ㄳ, ㄵ, ㄼ» читается первая согласная.',
          bullets: [
            '• ㄳ ➔ [ㄱ] (몫 ➔ [목])',
            '• ㄵ ➔ [ㄴ] (앉다 ➔ [안])',
            '• ㄼ ➔ [ㄹ] (여덟 ➔ [덜])',
          ],
          noteBox: {
            title: '※ [Важно]: Исключения для «ㄼ»',
            items: [
              '• 밟다 ➔ [밥따] (перед согласной читается «ㅂ»!)',
              '• 넓죽하다 ➔ [넙쭈카다]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    ja: {
      title: '前の子音を読む二重パッチム 1',
      sections: [
        {
          text: '二重パッチム「ㄳ・ㄵ・ㄼ」は語末や子音の前で前の子音を発音します。',
          bullets: [
            '• ㄳ ➔ [ㄱ] (몫 ➔ [목])',
            '• ㄵ ➔ [ㄴ] (앉다 ➔ [안])',
            '• ㄼ ➔ [ㄹ] (여덟 ➔ [덜])',
          ],
          noteBox: {
            title: '※ [注意]：「ㄼ」パッチムの例外',
            items: [
              '• 밟다 ➔ [밥따]（子音の前では「ㅂ」と発音！）',
              '• 넓죽하다 ➔ [넙쭈카다]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    mn: {
      title: 'Эхний гийгүүлэгч унших давхар дэвсгэр 1',
      sections: [
        {
          text: '‘ㄳ, ㄵ, ㄼ’ давхар дэвсгэр нь үгийн төгсгөл эсвэл гийгүүлэгчийн өмнө эхний гийгүүлэгчээрээ уншигдана.',
          bullets: [
            '• ㄳ ➔ [ㄱ] (몫 ➔ [목])',
            '• ㄵ ➔ [ㄴ] (앉다 ➔ [안])',
            '• ㄼ ➔ [ㄹ] (여덟 ➔ [덜])',
          ],
          noteBox: {
            title: '※ [Анхаар]: ‘ㄼ’ дэвсгэрийн онцгой тохиолдол',
            items: [
              '• 밟다 ➔ [밥따] (гийгүүлэгчийн өмнө ‘ㅂ’ гэж уншина!)',
              '• 넓죽하다 ➔ [넙쭈카다]',
            ],
            isWarning: true,
          },
        },
      ],
    },
  },
  13: {
    en: {
      title: 'Double Batchim: First Consonant 2',
      sections: [
        {
          text: "Double batchim 'ㄽ, ㄾ, ㅄ' are pronounced as the first consonant at the end of a word or before another consonant.",
          bullets: [
            '• ㄽ ➔ [ㄹ] (곬 ➔ [골])',
            '• ㄾ ➔ [ㄹ] (핥다 ➔ [할])',
            '• ㅄ ➔ [ㅂ] (없다 ➔ [업])',
          ],
          noteBox: {
            title: '※ [Info]: All 11 Korean double batchim',
            items: ['• ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ, ㄺ, ㄻ, ㄿ, ㄶ, ㅀ'],
            isWarning: false,
          },
        },
      ],
    },
    vi: {
      title: 'Patchim kép đọc phụ âm trước 2',
      sections: [
        {
          text: "Patchim kép 'ㄽ, ㄾ, ㅄ' khi đứng cuối từ hoặc trước phụ âm sẽ phát âm theo phụ âm đứng trước.",
          bullets: [
            '• ㄽ ➔ [ㄹ] (곬 ➔ [골])',
            '• ㄾ ➔ [ㄹ] (핥다 ➔ [할])',
            '• ㅄ ➔ [ㅂ] (없다 ➔ [업])',
          ],
          noteBox: {
            title: '※ [Thông tin]: Tiếng Hàn có tổng cộng 11 patchim kép',
            items: ['• ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ, ㄺ, ㄻ, ㄿ, ㄶ, ㅀ'],
            isWarning: false,
          },
        },
      ],
    },
    bn: {
      title: 'প্রথম ব্যঞ্জন উচ্চারণের যুগ্ম বাচ্চিম ২',
      sections: [
        {
          text: "শব্দের শেষে বা ব্যঞ্জনবর্ণের আগে 'ㄽ, ㄾ, ㅄ' যুগ্ম বাচ্চিমের প্রথম ব্যঞ্জনবর্ণটি উচ্চারিত হয়।",
          bullets: [
            '• ㄽ ➔ [ㄹ] (곬 ➔ [골])',
            '• ㄾ ➔ [ㄹ] (핥다 ➔ [할])',
            '• ㅄ ➔ [ㅂ] (없다 ➔ [업])',
          ],
          noteBox: {
            title: '※ [তথ্য]: হাঙ্গুলে মোট ১১টি যুগ্ম বাচ্চিম আছে',
            items: ['• ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ, ㄺ, ㄻ, ㄿ, ㄶ, ㅀ'],
            isWarning: false,
          },
        },
      ],
    },
    zh: {
      title: '发前辅音的双收音 2',
      sections: [
        {
          text: '双收音“ㄽ、ㄾ、ㅄ”在词尾或辅音前时，只发前面那个辅音的音。',
          bullets: [
            '• ㄽ ➔ [ㄹ] (곬 ➔ [골])',
            '• ㄾ ➔ [ㄹ] (핥다 ➔ [할])',
            '• ㅄ ➔ [ㅂ] (없다 ➔ [업])',
          ],
          noteBox: {
            title: '※ [小知识]：韩语双收音共有11个',
            items: ['• ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ, ㄺ, ㄻ, ㄿ, ㄶ, ㅀ'],
            isWarning: false,
          },
        },
      ],
    },
    ru: {
      title: 'Двойной патчим: 1-я согласная (2)',
      sections: [
        {
          text: 'В конце слова или перед согласной в «ㄽ, ㄾ, ㅄ» читается первая согласная.',
          bullets: [
            '• ㄽ ➔ [ㄹ] (곬 ➔ [골])',
            '• ㄾ ➔ [ㄹ] (핥다 ➔ [할])',
            '• ㅄ ➔ [ㅂ] (없다 ➔ [업])',
          ],
          noteBox: {
            title: '※ [Справка]: Всего в хангыле 11 двойных патчимов',
            items: ['• ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ, ㄺ, ㄻ, ㄿ, ㄶ, ㅀ'],
            isWarning: false,
          },
        },
      ],
    },
    ja: {
      title: '前の子音を読む二重パッチム 2',
      sections: [
        {
          text: '二重パッチム「ㄽ・ㄾ・ㅄ」は語末や子音の前で前の子音を発音します。',
          bullets: [
            '• ㄽ ➔ [ㄹ] (곬 ➔ [골])',
            '• ㄾ ➔ [ㄹ] (핥다 ➔ [할])',
            '• ㅄ ➔ [ㅂ] (없다 ➔ [업])',
          ],
          noteBox: {
            title: '※ [豆知識]：ハングルの二重パッチムは全部で11個',
            items: ['• ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ, ㄺ, ㄻ, ㄿ, ㄶ, ㅀ'],
            isWarning: false,
          },
        },
      ],
    },
    mn: {
      title: 'Эхний гийгүүлэгч унших давхар дэвсгэр 2',
      sections: [
        {
          text: '‘ㄽ, ㄾ, ㅄ’ давхар дэвсгэр нь үгийн төгсгөл эсвэл гийгүүлэгчийн өмнө эхний гийгүүлэгчээрээ уншигдана.',
          bullets: [
            '• ㄽ ➔ [ㄹ] (곬 ➔ [골])',
            '• ㄾ ➔ [ㄹ] (핥다 ➔ [할])',
            '• ㅄ ➔ [ㅂ] (없다 ➔ [업])',
          ],
          noteBox: {
            title: '※ [Мэдээлэл]: Солонгос хэлэнд нийт 11 давхар дэвсгэр бий',
            items: ['• ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ, ㄺ, ㄻ, ㄿ, ㄶ, ㅀ'],
            isWarning: false,
          },
        },
      ],
    },
  },
  14: {
    en: {
      title: 'Double Batchim: Second Consonant',
      sections: [
        {
          text: "Double batchim 'ㄺ, ㄻ, ㄿ' are pronounced as the second consonant at the end of a word or before another consonant.",
          bullets: [
            '• ㄺ ➔ [ㄱ] (닭 ➔ [닥])',
            '• ㄻ ➔ [ㅁ] (삶 ➔ [삼])',
            '• ㄿ ➔ [ㅂ] (읊다 ➔ [읍])',
          ],
          noteBox: {
            title: "※ [Note]: Exception for 'ㄺ'",
            items: [
              '• Verb/adj. stem ㄺ + ㄱ ➔ pronounced as [ㄹ]!',
              '• 읽고 ➔ [일꼬], 맑게 ➔ [말께]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    vi: {
      title: 'Patchim kép đọc phụ âm sau',
      sections: [
        {
          text: "Patchim kép 'ㄺ, ㄻ, ㄿ' khi đứng cuối từ hoặc trước phụ âm sẽ phát âm theo phụ âm đứng sau.",
          bullets: [
            '• ㄺ ➔ [ㄱ] (닭 ➔ [닥])',
            '• ㄻ ➔ [ㅁ] (삶 ➔ [삼])',
            '• ㄿ ➔ [ㅂ] (읊다 ➔ [읍])',
          ],
          noteBox: {
            title: "※ [Lưu ý]: Ngoại lệ của patchim 'ㄺ'",
            items: [
              '• Gốc động/tính từ ㄺ + ㄱ ➔ đọc là [ㄹ]!',
              '• 읽고 ➔ [일꼬], 맑게 ➔ [말께]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    bn: {
      title: 'দ্বিতীয় ব্যঞ্জন উচ্চারণের যুগ্ম বাচ্চিম',
      sections: [
        {
          text: "শব্দের শেষে বা ব্যঞ্জনবর্ণের আগে 'ㄺ, ㄻ, ㄿ' যুগ্ম বাচ্চিমের দ্বিতীয় ব্যঞ্জনবর্ণটি উচ্চারিত হয়।",
          bullets: [
            '• ㄺ ➔ [ㄱ] (닭 ➔ [닥])',
            '• ㄻ ➔ [ㅁ] (삶 ➔ [삼])',
            '• ㄿ ➔ [ㅂ] (읊다 ➔ [읍])',
          ],
          noteBox: {
            title: "※ [সতর্কতা]: 'ㄺ' বাচ্চিমের ব্যতিক্রম",
            items: [
              '• ক্রিয়ার মূল ㄺ + ㄱ ➔ [ㄹ] হিসেবে উচ্চারিত হয়!',
              '• 읽고 ➔ [일꼬], 맑게 ➔ [말께]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    zh: {
      title: '发后辅音的双收音',
      sections: [
        {
          text: '双收音“ㄺ、ㄻ、ㄿ”在词尾或辅音前时，只发后面那个辅音的音。',
          bullets: [
            '• ㄺ ➔ [ㄱ] (닭 ➔ [닥])',
            '• ㄻ ➔ [ㅁ] (삶 ➔ [삼])',
            '• ㄿ ➔ [ㅂ] (읊다 ➔ [읍])',
          ],
          noteBox: {
            title: '※ [注意]：收音“ㄺ”的例外',
            items: [
              '• 谓词词干 ㄺ + ㄱ ➔ 发 [ㄹ] 音！',
              '• 읽고 ➔ [일꼬], 맑게 ➔ [말께]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    ru: {
      title: 'Двойной патчим: 2-я согласная',
      sections: [
        {
          text: 'В конце слова или перед согласной в «ㄺ, ㄻ, ㄿ» читается вторая согласная.',
          bullets: [
            '• ㄺ ➔ [ㄱ] (닭 ➔ [닥])',
            '• ㄻ ➔ [ㅁ] (삶 ➔ [삼])',
            '• ㄿ ➔ [ㅂ] (읊다 ➔ [읍])',
          ],
          noteBox: {
            title: '※ [Важно]: Исключение для «ㄺ»',
            items: [
              '• Основа глаг./прил. ㄺ + ㄱ ➔ читается [ㄹ]!',
              '• 읽고 ➔ [일꼬], 맑게 ➔ [말께]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    ja: {
      title: '後ろの子音を読む二重パッチム',
      sections: [
        {
          text: '二重パッチム「ㄺ・ㄻ・ㄿ」は語末や子音の前で後ろの子音を発音します。',
          bullets: [
            '• ㄺ ➔ [ㄱ] (닭 ➔ [닥])',
            '• ㄻ ➔ [ㅁ] (삶 ➔ [삼])',
            '• ㄿ ➔ [ㅂ] (읊다 ➔ [읍])',
          ],
          noteBox: {
            title: '※ [注意]：「ㄺ」パッチムの例外',
            items: [
              '• 用言語幹 ㄺ + ㄱ ➔ [ㄹ] と発音！',
              '• 읽고 ➔ [일꼬], 맑게 ➔ [말께]',
            ],
            isWarning: true,
          },
        },
      ],
    },
    mn: {
      title: 'Хоёр дахь гийгүүлэгч унших давхар дэвсгэр',
      sections: [
        {
          text: '‘ㄺ, ㄻ, ㄿ’ давхар дэвсгэр нь үгийн төгсгөл эсвэл гийгүүлэгчийн өмнө хоёр дахь гийгүүлэгчээрээ уншигдана.',
          bullets: [
            '• ㄺ ➔ [ㄱ] (닭 ➔ [닥])',
            '• ㄻ ➔ [ㅁ] (삶 ➔ [삼])',
            '• ㄿ ➔ [ㅂ] (읊다 ➔ [읍])',
          ],
          noteBox: {
            title: '※ [Анхаар]: ‘ㄺ’ дэвсгэрийн онцгой тохиолдол',
            items: [
              '• Үйл/тэмдэг үгийн үндэс ㄺ + ㄱ ➔ [ㄹ] гэж уншина!',
              '• 읽고 ➔ [일꼬], 맑게 ➔ [말께]',
            ],
            isWarning: true,
          },
        },
      ],
    },
  },
  15: {
    en: {
      title: "Pronunciation of Final 'ㅎ'",
      sections: [
        {
          text: "1. When 'ㄱ, ㄷ, ㅈ' follows 'ㅎ', they merge into aspirated [ㅋ, ㅌ, ㅊ].",
          bullets: [
            '• 많고 ➔ [만코] (ㅎ+ㄱ=ㅋ)',
            '• 많다 ➔ [만타] (ㅎ+ㄷ=ㅌ)',
            '• 싫지 ➔ [실치] (ㅎ+ㅈ=ㅊ)',
          ],
        },
        {
          noteBox: {
            title: "2. Before a vowel-initial ending or suffix, 'ㅎ' becomes silent!",
            items: ['• 많아 ➔ [마나]', '• 싫어 ➔ [시러]'],
            isWarning: false,
          },
        },
      ],
    },
    vi: {
      title: "Cách phát âm patchim 'ㅎ'",
      sections: [
        {
          text: "1. Khi 'ㄱ, ㄷ, ㅈ' đứng sau 'ㅎ', chúng bật hơi thành [ㅋ, ㅌ, ㅊ].",
          bullets: [
            '• 많고 ➔ [만코] (ㅎ+ㄱ=ㅋ)',
            '• 많다 ➔ [만타] (ㅎ+ㄷ=ㅌ)',
            '• 싫지 ➔ [실치] (ㅎ+ㅈ=ㅊ)',
          ],
        },
        {
          noteBox: {
            title: "2. Trước đuôi hoặc hậu tố bắt đầu bằng nguyên âm, 'ㅎ' bị lược (không đọc)!",
            items: ['• 많아 ➔ [마나]', '• 싫어 ➔ [시러]'],
            isWarning: false,
          },
        },
      ],
    },
    bn: {
      title: "'ㅎ' বাচ্চিমের উচ্চারণ",
      sections: [
        {
          text: "১. 'ㅎ'-এর পরে 'ㄱ, ㄷ, ㅈ' এলে তা মহাপ্রাণ [ㅋ, ㅌ, ㅊ] হিসেবে উচ্চারিত হয়।",
          bullets: [
            '• 많고 ➔ [만코] (ㅎ+ㄱ=ㅋ)',
            '• 많다 ➔ [만타] (ㅎ+ㄷ=ㅌ)',
            '• 싫지 ➔ [실치] (ㅎ+ㅈ=ㅊ)',
          ],
        },
        {
          noteBox: {
            title: "২. 'ㅎ'-এর পরে স্বরবর্ণযুক্ত প্রত্যয় এলে 'ㅎ' উচ্চারিত হয় না!",
            items: ['• 많아 ➔ [마나]', '• 싫어 ➔ [시러]'],
            isWarning: false,
          },
        },
      ],
    },
    zh: {
      title: '收音“ㅎ”的发音',
      sections: [
        {
          text: '1. “ㅎ”后面接“ㄱ、ㄷ、ㅈ”时，合读为送气音 [ㅋ、ㅌ、ㅊ]。',
          bullets: [
            '• 많고 ➔ [만코] (ㅎ+ㄱ=ㅋ)',
            '• 많다 ➔ [만타] (ㅎ+ㄷ=ㅌ)',
            '• 싫지 ➔ [실치] (ㅎ+ㅈ=ㅊ)',
          ],
        },
        {
          noteBox: {
            title: '2. “ㅎ”后面接以元音开头的词尾或后缀时，“ㅎ”不发音！',
            items: ['• 많아 ➔ [마나]', '• 싫어 ➔ [시러]'],
            isWarning: false,
          },
        },
      ],
    },
    ru: {
      title: 'Произношение патчима «ㅎ»',
      sections: [
        {
          text: '1. Перед «ㄱ, ㄷ, ㅈ» патчим «ㅎ» сливается в придыхательные [ㅋ, ㅌ, ㅊ].',
          bullets: [
            '• 많고 ➔ [만코] (ㅎ+ㄱ=ㅋ)',
            '• 많다 ➔ [만타] (ㅎ+ㄷ=ㅌ)',
            '• 싫지 ➔ [실치] (ㅎ+ㅈ=ㅊ)',
          ],
        },
        {
          noteBox: {
            title: '2. Перед окончанием на гласную «ㅎ» не произносится!',
            items: ['• 많아 ➔ [마나]', '• 싫어 ➔ [시러]'],
            isWarning: false,
          },
        },
      ],
    },
    ja: {
      title: 'パッチム「ㅎ」の発音',
      sections: [
        {
          text: '1. 「ㅎ」の後ろに「ㄱ・ㄷ・ㅈ」が来ると激音 [ㅋ・ㅌ・ㅊ] になります。',
          bullets: [
            '• 많고 ➔ [만코] (ㅎ+ㄱ=ㅋ)',
            '• 많다 ➔ [만타] (ㅎ+ㄷ=ㅌ)',
            '• 싫지 ➔ [실치] (ㅎ+ㅈ=ㅊ)',
          ],
        },
        {
          noteBox: {
            title: '2. 「ㅎ」の後ろに母音で始まる語尾・接尾辞が来ると「ㅎ」は発音しません！',
            items: ['• 많아 ➔ [마나]', '• 싫어 ➔ [시러]'],
            isWarning: false,
          },
        },
      ],
    },
    mn: {
      title: '‘ㅎ’ дэвсгэрийн дуудлага',
      sections: [
        {
          text: '1. ‘ㅎ’-ийн ард ‘ㄱ, ㄷ, ㅈ’ орвол амьсгалтай [ㅋ, ㅌ, ㅊ] болж дуудагдана.',
          bullets: [
            '• 많고 ➔ [만코] (ㅎ+ㄱ=ㅋ)',
            '• 많다 ➔ [만타] (ㅎ+ㄷ=ㅌ)',
            '• 싫지 ➔ [실치] (ㅎ+ㅈ=ㅊ)',
          ],
        },
        {
          noteBox: {
            title: '2. ‘ㅎ’-ийн ард эгшгээр эхэлсэн нөхцөл орвол ‘ㅎ’ дуудагдахгүй!',
            items: ['• 많아 ➔ [마나]', '• 싫어 ➔ [시러]'],
            isWarning: false,
          },
        },
      ],
    },
  },
};

export function getLocalizedBatchimRulePanel(
  pageNumber: number,
  fallbackPanel: BatchimRulePanelConfig | undefined,
  uiLang?: string
): BatchimRulePanelConfig | undefined {
  if (!fallbackPanel) return undefined;
  const lang = resolveHangeulUiLang(uiLang);
  if (lang === 'ko') return fallbackPanel;
  const translated =
    BATCHIM_RULE_PANEL_TRANSLATIONS[pageNumber as 12 | 13 | 14 | 15]?.[lang];
  return translated || fallbackPanel;
}
