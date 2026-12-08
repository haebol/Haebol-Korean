import { UiLanguage } from '../i18n/uiTranslations';
import { HANGEUL_SHEET_COMMON } from './hangeulWorksheetTranslations';

const VALID_UI_LANGS: readonly UiLanguage[] = ['ko', 'en', 'vi', 'bn', 'zh', 'ru', 'ja', 'mn'];

export function resolveExamUiLang(uiLang?: string): UiLanguage {
  return (VALID_UI_LANGS as readonly string[]).includes(uiLang || '')
    ? (uiLang as UiLanguage)
    : 'ko';
}

export interface ExamCommonCopy {
  gradeBtn: string;
  showAnswerBtn: string;
  hideAnswerBtn: string;
  resetTitle: string;
  gradeLabel: string;
  gradeClassLabel: string;
  nameLabel: string;
  scoreLabel: string;
  lessonUnit: (n: number) => string;
  colNo: string;
  colPicture: string;
  colMeaning: string;
  colBaseVerb: string;
  colNoun: string;
  meaningPrefix: string;
  answerKeyPrefix: string;
  goodJobText: string;
  listenAudio: string;
  listenSentence: string;
  classroomLeftCol: string;
  classroomRightCol: string;
  verbLeftColPresent: string;
  verbLeftColPast: string;
  verbLeftColGeneral: string;
  verbRightCol: string;
  particleLeftCol: string;
  particleRightCol: string;
  footer: string;
}

export const EXAM_COMMON_COPY: Record<UiLanguage, ExamCommonCopy> = {
  ko: {
    gradeBtn: '채점',
    showAnswerBtn: '정답',
    hideAnswerBtn: '숨김',
    resetTitle: '초기화',
    gradeLabel: '학년',
    gradeClassLabel: '학년·반',
    nameLabel: '이름',
    scoreLabel: '점수',
    lessonUnit: (n) => `${n}강`,
    colNo: '번호',
    colPicture: '그림',
    colMeaning: '뜻',
    colBaseVerb: '기본형',
    colNoun: '명사',
    meaningPrefix: '뜻',
    answerKeyPrefix: '정답',
    goodJobText: '참 잘했어요! ★ ★ ★',
    listenAudio: '발음 듣기',
    listenSentence: '문장 발음 듣기',
    classroomLeftCol: '[1~5] 그림·뜻 보고 알맞은 말에 ○ 표 하세요',
    classroomRightCol: '[6~10] 문장에 알맞은 말에 ○ 표 하세요',
    verbLeftColPresent: '[1~5] 기본형 → 알맞은 현재형에 ○ 표 하세요',
    verbLeftColPast: '[1~5] 기본형 → 알맞은 과거형에 ○ 표 하세요',
    verbLeftColGeneral: '[1~5] 기본형 → 알맞은 표현에 ○ 표 하세요',
    verbRightCol: '[6~10] 문장에 알맞은 말에 ○ 표 하세요',
    particleLeftCol: '[1~5] 명사 → 알맞은 조사에 ○ 표 하세요',
    particleRightCol: '[6~10] 문장에 알맞은 말에 ○ 표 하세요',
    footer: HANGEUL_SHEET_COMMON.ko.footer,
  },
  en: {
    gradeBtn: 'Grade',
    showAnswerBtn: 'Answers',
    hideAnswerBtn: 'Hide',
    resetTitle: 'Reset',
    gradeLabel: 'Grade',
    gradeClassLabel: 'Grade/Class',
    nameLabel: 'Name',
    scoreLabel: 'Score',
    lessonUnit: (n) => `L${n}`,
    colNo: 'No.',
    colPicture: 'Pic',
    colMeaning: 'Meaning',
    colBaseVerb: 'Base Form',
    colNoun: 'Noun',
    meaningPrefix: 'Meaning',
    answerKeyPrefix: 'Answers',
    goodJobText: 'Great job! ★ ★ ★',
    listenAudio: 'Listen',
    listenSentence: 'Listen to sentence',
    classroomLeftCol: '[1–5] Look at picture/meaning & circle the right word',
    classroomRightCol: '[6–10] Circle the right word for each sentence',
    verbLeftColPresent: '[1–5] Base form → Circle the right present form',
    verbLeftColPast: '[1–5] Base form → Circle the right past form',
    verbLeftColGeneral: '[1–5] Base form → Circle the right expression',
    verbRightCol: '[6–10] Circle the right word for each sentence',
    particleLeftCol: '[1–5] Noun → Circle the right particle',
    particleRightCol: '[6–10] Circle the right word for each sentence',
    footer: HANGEUL_SHEET_COMMON.en.footer,
  },
  vi: {
    gradeBtn: 'Chấm điểm',
    showAnswerBtn: 'Đáp án',
    hideAnswerBtn: 'Ẩn',
    resetTitle: 'Làm lại',
    gradeLabel: 'Lớp',
    gradeClassLabel: 'Khối·Lớp',
    nameLabel: 'Tên',
    scoreLabel: 'Điểm',
    lessonUnit: (n) => `Bài ${n}`,
    colNo: 'STT',
    colPicture: 'Hình',
    colMeaning: 'Nghĩa',
    colBaseVerb: 'Nguyên thể',
    colNoun: 'Danh từ',
    meaningPrefix: 'Nghĩa',
    answerKeyPrefix: 'Đáp án',
    goodJobText: 'Làm tốt lắm! ★ ★ ★',
    listenAudio: 'Nghe phát âm',
    listenSentence: 'Nghe cả câu',
    classroomLeftCol: '[1~5] Nhìn hình·nghĩa rồi khoanh ○ vào từ đúng',
    classroomRightCol: '[6~10] Khoanh ○ vào từ thích hợp trong câu',
    verbLeftColPresent: '[1~5] Nguyên thể → Khoanh ○ vào dạng hiện tại đúng',
    verbLeftColPast: '[1~5] Nguyên thể → Khoanh ○ vào dạng quá khứ đúng',
    verbLeftColGeneral: '[1~5] Nguyên thể → Khoanh ○ vào biểu hiện đúng',
    verbRightCol: '[6~10] Khoanh ○ vào từ thích hợp trong câu',
    particleLeftCol: '[1~5] Danh từ → Khoanh ○ vào tiểu từ đúng',
    particleRightCol: '[6~10] Khoanh ○ vào từ thích hợp trong câu',
    footer: HANGEUL_SHEET_COMMON.vi.footer,
  },
  bn: {
    gradeBtn: 'মূল্যায়ন',
    showAnswerBtn: 'উত্তর',
    hideAnswerBtn: 'লুকান',
    resetTitle: 'রিসেট',
    gradeLabel: 'শ্রেণি',
    gradeClassLabel: 'শ্রেণি·শাখা',
    nameLabel: 'নাম',
    scoreLabel: 'নম্বর',
    lessonUnit: (n) => `পাঠ ${n}`,
    colNo: 'নং',
    colPicture: 'ছবি',
    colMeaning: 'অর্থ',
    colBaseVerb: 'মূল রূপ',
    colNoun: 'বিশেষ্য',
    meaningPrefix: 'অর্থ',
    answerKeyPrefix: 'উত্তর',
    goodJobText: 'খুব ভালো করেছ! ★ ★ ★',
    listenAudio: 'উচ্চারণ শুনুন',
    listenSentence: 'বাক্যটি শুনুন',
    classroomLeftCol: '[১~৫] ছবি ও অর্থ দেখে সঠিক শব্দে ○ দাগ দাও',
    classroomRightCol: '[৬~১০] বাক্যের উপযুক্ত শব্দে ○ দাগ দাও',
    verbLeftColPresent: '[১~৫] মূল রূপ → সঠিক বর্তমান রূপে ○ দাগ দাও',
    verbLeftColPast: '[১~৫] মূল রূপ → সঠিক অতীত রূপে ○ দাগ দাও',
    verbLeftColGeneral: '[১~৫] মূল রূপ → সঠিক প্রকাশে ○ দাগ দাও',
    verbRightCol: '[৬~১০] বাক্যের উপযুক্ত শব্দে ○ দাগ দাও',
    particleLeftCol: '[১~৫] বিশেষ্য → সঠিক বিভক্তিতে ○ দাগ দাও',
    particleRightCol: '[৬~১০] বাক্যের উপযুক্ত শব্দে ○ দাগ দাও',
    footer: HANGEUL_SHEET_COMMON.bn.footer,
  },
  zh: {
    gradeBtn: '批改',
    showAnswerBtn: '答案',
    hideAnswerBtn: '隐藏',
    resetTitle: '重置',
    gradeLabel: '年级',
    gradeClassLabel: '年级·班',
    nameLabel: '姓名',
    scoreLabel: '分数',
    lessonUnit: (n) => `第${n}课`,
    colNo: '编号',
    colPicture: '图片',
    colMeaning: '意思',
    colBaseVerb: '原型',
    colNoun: '名词',
    meaningPrefix: '意思',
    answerKeyPrefix: '答案',
    goodJobText: '做得真棒！★ ★ ★',
    listenAudio: '听发音',
    listenSentence: '听句子发音',
    classroomLeftCol: '[1~5] 看图和词义，圈出 ○ 正确的词',
    classroomRightCol: '[6~10] 圈出 ○ 适合句子的词',
    verbLeftColPresent: '[1~5] 原型 → 圈出 ○ 正确的现在时',
    verbLeftColPast: '[1~5] 原型 → 圈出 ○ 正确的过去时',
    verbLeftColGeneral: '[1~5] 原型 → 圈出 ○ 正确的表达',
    verbRightCol: '[6~10] 圈出 ○ 适合句子的词',
    particleLeftCol: '[1~5] 名词 → 圈出 ○ 正确的助词',
    particleRightCol: '[6~10] 圈出 ○ 适合句子的词',
    footer: HANGEUL_SHEET_COMMON.zh.footer,
  },
  ru: {
    gradeBtn: 'Проверить',
    showAnswerBtn: 'Ответы',
    hideAnswerBtn: 'Скрыть',
    resetTitle: 'Сброс',
    gradeLabel: 'Класс',
    gradeClassLabel: 'Класс',
    nameLabel: 'Имя',
    scoreLabel: 'Балл',
    lessonUnit: (n) => `Урок ${n}`,
    colNo: '№',
    colPicture: 'Рис.',
    colMeaning: 'Значение',
    colBaseVerb: 'Инфинитив',
    colNoun: 'Сущ.',
    meaningPrefix: 'Перевод',
    answerKeyPrefix: 'Ответы',
    goodJobText: 'Отлично! ★ ★ ★',
    listenAudio: 'Слушать',
    listenSentence: 'Слушать предложение',
    classroomLeftCol: '[1–5] По рисунку и переводу обведите ○ нужное слово',
    classroomRightCol: '[6–10] Обведите ○ подходящее слово в предложении',
    verbLeftColPresent: '[1–5] Инфинитив → Обведите ○ форму настоящего времени',
    verbLeftColPast: '[1–5] Инфинитив → Обведите ○ форму прошедшего времени',
    verbLeftColGeneral: '[1–5] Инфинитив → Обведите ○ правильную форму',
    verbRightCol: '[6–10] Обведите ○ подходящее слово в предложении',
    particleLeftCol: '[1–5] Существительное → Обведите ○ правильную частицу',
    particleRightCol: '[6–10] Обведите ○ подходящее слово в предложении',
    footer: HANGEUL_SHEET_COMMON.ru.footer,
  },
  ja: {
    gradeBtn: '採点',
    showAnswerBtn: '答え',
    hideAnswerBtn: '隠す',
    resetTitle: 'リセット',
    gradeLabel: '学年',
    gradeClassLabel: '学年·組',
    nameLabel: '名前',
    scoreLabel: '点数',
    lessonUnit: (n) => `第${n}回`,
    colNo: '番号',
    colPicture: '絵',
    colMeaning: '意味',
    colBaseVerb: '基本形',
    colNoun: '名詞',
    meaningPrefix: '意味',
    answerKeyPrefix: '答え',
    goodJobText: 'よくできました！★ ★ ★',
    listenAudio: '発音を聞く',
    listenSentence: '文の発音を聞く',
    classroomLeftCol: '[1~5] 絵と意味を見て正しい言葉に ○ をつけましょう',
    classroomRightCol: '[6~10] 文に合う言葉に ○ をつけましょう',
    verbLeftColPresent: '[1~5] 基本形 → 正しい現在形に ○ をつけましょう',
    verbLeftColPast: '[1~5] 基本形 → 正しい過去形に ○ をつけましょう',
    verbLeftColGeneral: '[1~5] 基本形 → 正しい表現に ○ をつけましょう',
    verbRightCol: '[6~10] 文に合う言葉に ○ をつけましょう',
    particleLeftCol: '[1~5] 名詞 → 正しい助詞に ○ をつけましょう',
    particleRightCol: '[6~10] 文に合う言葉に ○ をつけましょう',
    footer: HANGEUL_SHEET_COMMON.ja.footer,
  },
  mn: {
    gradeBtn: 'Шалгах',
    showAnswerBtn: 'Хариу',
    hideAnswerBtn: 'Нуух',
    resetTitle: 'Шинэчлэх',
    gradeLabel: 'Анги',
    gradeClassLabel: 'Анги·Бүлэг',
    nameLabel: 'Нэр',
    scoreLabel: 'Оноо',
    lessonUnit: (n) => `${n}-р хичээл`,
    colNo: '№',
    colPicture: 'Зураг',
    colMeaning: 'Утга',
    colBaseVerb: 'Үндсэн хэлбэр',
    colNoun: 'Нэр үг',
    meaningPrefix: 'Утга',
    answerKeyPrefix: 'Хариу',
    goodJobText: 'Маш сайн байна! ★ ★ ★',
    listenAudio: 'Дуудлага сонсох',
    listenSentence: 'Өгүүлбэр сонсох',
    classroomLeftCol: '[1~5] Зураг·утгыг харж зөв үгэнд ○ дугуйлаарай',
    classroomRightCol: '[6~10] Өгүүлбэрт тохирох үгэнд ○ дугуйлаарай',
    verbLeftColPresent: '[1~5] Үндсэн хэлбэр → Зөв одоо цагт ○ дугуйлаарай',
    verbLeftColPast: '[1~5] Үндсэн хэлбэр → Зөв өнгөрсөн цагт ○ дугуйлаарай',
    verbLeftColGeneral: '[1~5] Үндсэн хэлбэр → Зөв хэлбэрт ○ дугуйлаарай',
    verbRightCol: '[6~10] Өгүүлбэрт тохирох үгэнд ○ дугуйлаарай',
    particleLeftCol: '[1~5] Нэр үг → Зөв нөхцөлд ○ дугуйлаарай',
    particleRightCol: '[6~10] Өгүүлбэрт тохирох үгэнд ○ дугуйлаарай',
    footer: HANGEUL_SHEET_COMMON.mn.footer,
  },
};

export interface HangeulExamLessonI18n {
  title: string;
  subtitle: string;
  sectionLabels: [string, string];
}

export const HANGEUL_EXAM_LESSONS_I18N: Record<string, Record<UiLanguage, HangeulExamLessonI18n>> = {
  exam_jamo_1: {
    ko: {
      title: '자음·모음 1강 · 기본자음 ① (ㄱ~ㅅ)',
      subtitle: '기본자음 ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ의 이름과 순서, 소리에 ○ 표 하세요.',
      sectionLabels: ['1~5번 · 자음 이름과 모양 고르기', '6~10번 · 자음 순서와 ㅏ 합체 고르기'],
    },
    en: {
      title: 'Consonants & Vowels L1 · Basic Consonants ① (ㄱ~ㅅ)',
      subtitle: 'Circle the correct name, order, and sound for basic consonants ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ.',
      sectionLabels: ['1–5 · Choose Consonant Names & Shapes', '6–10 · Consonant Order & Combining with ㅏ'],
    },
    vi: {
      title: 'Phụ âm·Nguyên âm Bài 1 · Phụ âm cơ bản ① (ㄱ~ㅅ)',
      subtitle: 'Khoanh ○ vào tên gọi, thứ tự và âm đúng của các phụ âm cơ bản ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ.',
      sectionLabels: ['Câu 1~5 · Chọn tên và hình dạng phụ âm', 'Câu 6~10 · Thứ tự phụ âm và ghép với ㅏ'],
    },
    bn: {
      title: 'ব্যঞ্জন·স্বর পাঠ ১ · মৌলিক ব্যঞ্জন ① (ㄱ~ㅅ)',
      subtitle: 'মৌলিক ব্যঞ্জনবর্ণ ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ-এর সঠিক নাম, ক্রম ও ধ্বনিতে ○ দাগ দাও।',
      sectionLabels: ['১~৫ · ব্যঞ্জনবর্ণের নাম ও আকার বাছাই', '৬~১০ · ব্যঞ্জনের ক্রম ও ㅏ যুক্ত করা'],
    },
    zh: {
      title: '辅音·元音 第1课 · 基本辅音 ① (ㄱ~ㅅ)',
      subtitle: '圈出基本辅音 ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ 正确的名称、顺序和拼读音节。',
      sectionLabels: ['1~5题 · 选择辅音名称与字形', '6~10题 · 辅音顺序与和 ㅏ 拼读'],
    },
    ru: {
      title: 'Согласные и гласные Урок 1 · Базовые согласные ① (ㄱ~ㅅ)',
      subtitle: 'Обведите ○ правильное название, порядок и слог для согласных ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ.',
      sectionLabels: ['1–5 · Название и форма согласных', '6–10 · Порядок согласных и слоги с ㅏ'],
    },
    ja: {
      title: '子音·母音 第1回 · 基本子音 ① (ㄱ~ㅅ)',
      subtitle: '基本子音 ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ の名前・順番・音に ○ をつけましょう。',
      sectionLabels: ['1~5番 · 子音の名前と形を選ぶ', '6~10番 · 子音の順番と ㅏ の組み合わせ'],
    },
    mn: {
      title: 'Гийгүүлэгч·Эгшиг 1 · Үндсэн гийгүүлэгч ① (ㄱ~ㅅ)',
      subtitle: 'Үндсэн гийгүүлэгч ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ-ийн зөв нэр, дараалал, авиаг ○ дугуйлаарай.',
      sectionLabels: ['1~5 · Гийгүүлэгчийн нэр ба дүрс сонгох', '6~10 · Гийгүүлэгчийн дараалал ба ㅏ нийлүүлэх'],
    },
  },
  exam_jamo_5: {
    ko: {
      title: '자음·모음 5강 · 복합모음 11자 (ㅐ~ㅢ)',
      subtitle: '두 모음이 만나 만들어진 복합모음 11자에 알맞게 ○ 표 하세요.',
      sectionLabels: ['1~5번 · ㅣ 결합 복합모음 (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', '6~10번 · ㅗ/ㅜ 결합 복합모음 (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
    en: {
      title: 'Consonants & Vowels L5 · 11 Compound Vowels (ㅐ~ㅢ)',
      subtitle: 'Circle the correct compound vowel formed by combining two vowels.',
      sectionLabels: ['1–5 · Compound Vowels with ㅣ (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', '6–10 · Compound Vowels with ㅗ/ㅜ (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
    vi: {
      title: 'Phụ âm·Nguyên âm Bài 5 · 11 nguyên âm ghép (ㅐ~ㅢ)',
      subtitle: 'Khoanh ○ vào nguyên âm ghép đúng được tạo từ hai nguyên âm.',
      sectionLabels: ['Câu 1~5 · Nguyên âm ghép với ㅣ (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', 'Câu 6~10 · Nguyên âm ghép với ㅗ/ㅜ (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
    bn: {
      title: 'ব্যঞ্জন·স্বর পাঠ ৫ · ১১টি যৌগিক স্বরবর্ণ (ㅐ~ㅢ)',
      subtitle: 'দুটি স্বরবর্ণ মিলে তৈরি সঠিক যৌগিক স্বরবর্ণে ○ দাগ দাও।',
      sectionLabels: ['১~৫ · ㅣ যুক্ত যৌগিক স্বরবর্ণ (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', '৬~১০ · ㅗ/ㅜ যুক্ত যৌগিক স্বরবর্ণ (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
    zh: {
      title: '辅音·元音 第5课 · 11个复合元音 (ㅐ~ㅢ)',
      subtitle: '圈出由两个元音组合而成的正确复合元音。',
      sectionLabels: ['1~5题 · 与 ㅣ 结合的复合元音 (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', '6~10题 · 与 ㅗ/ㅜ 结合的复合元音 (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
    ru: {
      title: 'Согласные и гласные Урок 5 · 11 сложных гласных (ㅐ~ㅢ)',
      subtitle: 'Обведите ○ правильную сложную гласную, образованную из двух гласных.',
      sectionLabels: ['1–5 · Сложные гласные с ㅣ (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', '6–10 · Сложные гласные с ㅗ/ㅜ (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
    ja: {
      title: '子音·母音 第5回 · 複合母音11字 (ㅐ~ㅢ)',
      subtitle: '2つの母音が合わさってできる正しい複合母音に ○ をつけましょう。',
      sectionLabels: ['1~5番 · ㅣ がつく複合母音 (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', '6~10番 · ㅗ/ㅜ がつく複合母音 (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
    mn: {
      title: 'Гийгүүлэгч·Эгшиг 5 · 11 нийлмэл эгшиг (ㅐ~ㅢ)',
      subtitle: 'Хоёр эгшиг нийлж бүтсэн зөв нийлмэл эгшгийг ○ дугуйлаарай.',
      sectionLabels: ['1~5 · ㅣ орсон нийлмэл эгшиг (ㅐ, ㅒ, ㅔ, ㅖ, ㅢ)', '6~10 · ㅗ/ㅜ орсон нийлмэл эгшиг (ㅘ, ㅝ, ㅚ, ㅟ, ㅙ, ㅞ)'],
    },
  },
  exam_basic_1: {
    ko: {
      title: '기본글자 1강 · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (1~6쪽)',
      subtitle: '그림과 글자 합체를 보고 알맞은 글자·낱말에 ○ 표 하세요.',
      sectionLabels: ['1~5번 · 그림 보고 낱말 고르기', '6~10번 · 기본글자 합체 & 낱말 확인'],
    },
    en: {
      title: 'Basic Syllables L1 · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (p.1–6)',
      subtitle: 'Look at the picture or letter equation and circle the right syllable or word.',
      sectionLabels: ['1–5 · Look at the Picture & Choose the Word', '6–10 · Basic Syllable Combination & Words'],
    },
    vi: {
      title: 'Chữ cơ bản Bài 1 · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (Tr.1~6)',
      subtitle: 'Nhìn hình ảnh hoặc phép ghép chữ rồi khoanh ○ vào chữ·từ đúng.',
      sectionLabels: ['Câu 1~5 · Nhìn hình chọn từ đúng', 'Câu 6~10 · Ghép chữ cơ bản & kiểm tra từ'],
    },
    bn: {
      title: 'মৌলিক অক্ষর পাঠ ১ · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (পৃ.১~৬)',
      subtitle: 'ছবি ও অক্ষর সংযোগ দেখে সঠিক অক্ষর বা শব্দে ○ দাগ দাও।',
      sectionLabels: ['১~৫ · ছবি দেখে সঠিক শব্দ বাছাই', '৬~১০ · মৌলিক অক্ষর সংযোগ ও শব্দ যাচাই'],
    },
    zh: {
      title: '基本音节 第1课 · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (1~6页)',
      subtitle: '看图或拼读公式，圈出 ○ 正确的音节或词语。',
      sectionLabels: ['1~5题 · 看图选词', '6~10题 · 基本音节拼合与词语确认'],
    },
    ru: {
      title: 'Базовые слоги Урок 1 · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (с.1–6)',
      subtitle: 'Посмотрите на картинку или формулу и обведите ○ правильный слог или слово.',
      sectionLabels: ['1–5 · Выбор слова по картинке', '6–10 · Сложение базовых слогов и слов'],
    },
    ja: {
      title: '基本文字 第1回 · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (1~6ページ)',
      subtitle: '絵や文字の組み合わせを見て正しい文字・単語に ○ をつけましょう。',
      sectionLabels: ['1~5番 · 絵を見て単語を選ぶ', '6~10番 · 基本文字の組み合わせと単語確認'],
    },
    mn: {
      title: 'Үндсэн үе 1 · ㅏ·ㅓ·ㅗ·ㅜ·ㅡ·ㅣ (1~6 х.)',
      subtitle: 'Зураг болон үсэг нийлүүлэлтийг харж зөв үсэг·үгэнд ○ дугуйлаарай.',
      sectionLabels: ['1~5 · Зураг харж үг сонгох', '6~10 · Үндсэн үе бүтээх ба үг шалгах'],
    },
  },
};

const HANGEUL_TAG_HINT_MAP: Record<string, Record<Exclude<UiLanguage, 'ko'>, string>> = {
  '자음 이름': { en: 'Name', vi: 'Tên phụ âm', bn: 'নাম', zh: '辅音名', ru: 'Название', ja: '子音名', mn: 'Нэр' },
  '자음 순서': { en: 'Order', vi: 'Thứ tự', bn: 'ক্রম', zh: '顺序', ru: 'Порядок', ja: '順番', mn: 'Дараалал' },
  'ㅏ 합체': { en: 'With ㅏ', vi: 'Ghép ㅏ', bn: 'ㅏ যোগ', zh: 'ㅏ拼合', ru: 'Слог с ㅏ', ja: 'ㅏ結合', mn: 'ㅏ нийлэх' },
  'ㅣ 결합': { en: '+ ㅣ', vi: 'Ghép ㅣ', bn: '+ ㅣ', zh: '+ ㅣ', ru: '+ ㅣ', ja: '+ ㅣ', mn: '+ ㅣ' },
  'ㅗ 결합': { en: '+ ㅗ', vi: 'Ghép ㅗ', bn: '+ ㅗ', zh: '+ ㅗ', ru: '+ ㅗ', ja: '+ ㅗ', mn: '+ ㅗ' },
  'ㅜ 결합': { en: '+ ㅜ', vi: 'Ghép ㅜ', bn: '+ ㅜ', zh: '+ ㅜ', ru: '+ ㅜ', ja: '+ ㅜ', mn: '+ ㅜ' },
  '삼총사': { en: '3-Vowel', vi: 'Bộ 3', bn: '৩-স্বর', zh: '三合元音', ru: 'Тройка', ja: '3文字組', mn: '3 эгшиг' },
  '① ㅏ 합체': { en: '① + ㅏ', vi: '① Ghép ㅏ', bn: '① + ㅏ', zh: '① ㅏ拼合', ru: '① + ㅏ', ja: '① ㅏ結合', mn: '① + ㅏ' },
  '② ㅓ 합체': { en: '② + ㅓ', vi: '② Ghép ㅓ', bn: '② + ㅓ', zh: '② ㅓ拼合', ru: '② + ㅓ', ja: '② ㅓ結合', mn: '② + ㅓ' },
  '③ ㅗ 합체': { en: '③ + ㅗ', vi: '③ Ghép ㅗ', bn: '③ + ㅗ', zh: '③ ㅗ拼合', ru: '③ + ㅗ', ja: '③ ㅗ結合', mn: '③ + ㅗ' },
  '⑤ ㅡ 합체': { en: '⑤ + ㅡ', vi: '⑤ Ghép ㅡ', bn: '⑤ + ㅡ', zh: '⑤ ㅡ拼合', ru: '⑤ + ㅡ', ja: '⑤ ㅡ結合', mn: '⑤ + ㅡ' },
  '순서 찾기': { en: 'Find order', vi: 'Tìm thứ tự', bn: 'ক্রম খুঁজুন', zh: '找顺序', ru: 'Порядок', ja: '順番探し', mn: 'Дараалал' },
  '자모표': { en: 'Chart', vi: 'Bảng ghép', bn: 'বর্ণছক', zh: '拼读表', ru: 'Таблица', ja: '反切表', mn: 'Хүснэгт' },
  '좌우조합': { en: 'Left–Right', vi: 'Trái–Phải', bn: 'বাম–ডান', zh: '左右结构', ru: 'Слева–направо', ja: '左右組合', mn: 'Зүүн–баруун' },
  '상하조합': { en: 'Top–Bottom', vi: 'Trên–Dưới', bn: 'উপর–নিচ', zh: '上下结构', ru: 'Сверху–вниз', ja: '上下組合', mn: 'Дээр–доор' },
};

const HANGEUL_NAME_PROMPT_FORMAT: Record<Exclude<UiLanguage, 'ko'>, (letter: string) => string> = {
  en: (l) => `Name of ${l}?`,
  vi: (l) => `Tên của ${l}?`,
  bn: (l) => `${l}-এর নাম?`,
  zh: (l) => `${l} 的名字是？`,
  ru: (l) => `Название ${l}?`,
  ja: (l) => `${l} の名前は？`,
  mn: (l) => `${l}-ийн нэр?`,
};

export function localizeHangeulExamTagOrHint(text: string | undefined, uiLang: UiLanguage): string {
  if (!text || uiLang === 'ko') return text || '';
  return HANGEUL_TAG_HINT_MAP[text]?.[uiLang] || text;
}

export function localizeHangeulExamPrefix(prefix: string | undefined, uiLang: UiLanguage): string {
  if (!prefix || uiLang === 'ko') return prefix || '';
  const nameMatch = prefix.match(/^([ㄱ-ㅎㅏ-ㅣ])\s*의 이름은\?$/);
  if (nameMatch) {
    return HANGEUL_NAME_PROMPT_FORMAT[uiLang](nameMatch[1]);
  }
  return prefix;
}

export interface ExamLessonTitleI18n {
  headerTitle: string;
  subtitle: string;
}

export const CLASSROOM_EXAM_LESSONS_I18N: Record<string, Record<UiLanguage, ExamLessonTitleI18n>> = {
  classroom_exam_1: {
    ko: {
      headerTitle: '해볼한국어 [교실 한국어 시험] ① 1~5단원 종합 (기본·생존·건강·교실·학습)',
      subtitle: '1~5단원 필수 어휘 50개 중 핵심 낱말·예문 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Classroom Test] ① Units 1–5 Review (Basics·Survival·Health·Class·Study)',
      subtitle: 'Mixed vocabulary & sentence quiz covering 50 key words from Units 1–5',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra lớp học] ① Tổng hợp Bài 1~5 (Cơ bản·Thiết yếu·Sức khỏe·Lớp·Học)',
      subtitle: 'Kiểm tra tổng hợp từ vựng & câu mẫu trọng tâm của Bài 1~5 (50 từ)',
    },
    bn: {
      headerTitle: 'Haebol Korean [শ্রেণিকক্ষ পরীক্ষা] ① অধ্যায় ১~৫ (মৌলিক·জরুরি·স্বাস্থ্য·শ্রেণি·পড়া)',
      subtitle: 'অধ্যায় ১~৫-এর ৫০টি জরুরি শব্দের মিশ্র শব্দ ও বাক্য মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [教室韩国语测验] ① 第1~5单元综合 (基础·必需·健康·教室·学习)',
      subtitle: '第1~5单元50个必备词汇核心词语与例句综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Класс] ① Уроки 1–5 (База·Нужды·Здоровье·Класс·Учёба)',
      subtitle: 'Итоговый тест по 50 ключевым словам и фразам уроков 1–5',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [教室韓国語テスト] ① 1~5単元まとめ (基本·生活·健康·教室·学習)',
      subtitle: '1~5単元の必須50語から重要単語・例文をミックス出題',
    },
    mn: {
      headerTitle: 'Haebol Korean [Ангийн шалгалт] ① 1~5-р бүлэг (Энгийн·Чухал·Эрүүл мэнд·Анги·Хичээл)',
      subtitle: '1~5-р бүлгийн чухал 50 үг, өгүүлбэрийн нэгдсэн шалгалт',
    },
  },
  classroom_exam_2: {
    ko: {
      headerTitle: '해볼한국어 [교실 한국어 시험] ② 6~10단원 종합 (규칙·급식·맛·친구·방과후)',
      subtitle: '6~10단원 필수 어휘 50개 중 핵심 낱말·예문 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Classroom Test] ② Units 6–10 Review (Rules·Lunch·Taste·Friends·After School)',
      subtitle: 'Mixed vocabulary & sentence quiz covering 50 key words from Units 6–10',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra lớp học] ② Tổng hợp Bài 6~10 (Nội quy·Bữa trưa·Vị·Bạn·Sau giờ học)',
      subtitle: 'Kiểm tra tổng hợp từ vựng & câu mẫu trọng tâm của Bài 6~10 (50 từ)',
    },
    bn: {
      headerTitle: 'Haebol Korean [শ্রেণিকক্ষ পরীক্ষা] ② অধ্যায় ৬~১০ (নিয়ম·খাবার·স্বাদ·বন্ধু·স্কুলের পর)',
      subtitle: 'অধ্যায় ৬~১০-এর ৫০টি জরুরি শব্দের মিশ্র শব্দ ও বাক্য মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [教室韩国语测验] ② 第6~10单元综合 (规则·供餐·味道·朋友·课后)',
      subtitle: '第6~10单元50个必备词汇核心词语与例句综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Класс] ② Уроки 6–10 (Правила·Обед·Вкус·Друзья·После уроков)',
      subtitle: 'Итоговый тест по 50 ключевым словам и фразам уроков 6–10',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [教室韓国語テスト] ② 6~10単元まとめ (ルール·給食·味·友達·放課後)',
      subtitle: '6~10単元の必須50語から重要単語・例文をミックス出題',
    },
    mn: {
      headerTitle: 'Haebol Korean [Ангийн шалгалт] ② 6~10-р бүлэг (Дүрэм·Хоол·Амт·Найз·Хичээлийн дараа)',
      subtitle: '6~10-р бүлгийн чухал 50 үг, өгүүлбэрийн нэгдсэн шалгалт',
    },
  },
  classroom_exam_3: {
    ko: {
      headerTitle: '해볼한국어 [교실 한국어 시험] ③ 11~15단원 종합 (국어·수학·미술·체육·음악)',
      subtitle: '11~15단원 교과 필수 어휘 50개 중 핵심 낱말·예문 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Classroom Test] ③ Units 11–15 Review (Korean·Math·Art·PE·Music)',
      subtitle: 'Mixed subject vocabulary & sentence quiz from Units 11–15 (50 words)',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra lớp học] ③ Tổng hợp Bài 11~15 (Tiếng Hàn·Toán·Mỹ thuật·Thể dục·Âm nhạc)',
      subtitle: 'Kiểm tra tổng hợp từ vựng môn học & câu mẫu Bài 11~15 (50 từ)',
    },
    bn: {
      headerTitle: 'Haebol Korean [শ্রেণিকক্ষ পরীক্ষা] ③ অধ্যায় ১১~১৫ (কোরিয়ান·গণিত·চারুকলা·খেলা·সঙ্গীত)',
      subtitle: 'অধ্যায় ১১~১৫-এর ৫০টি পাঠ্যবিষয়ের শব্দের মিশ্র মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [教室韩国语测验] ③ 第11~15单元综合 (语文·数学·美术·体育·音乐)',
      subtitle: '第11~15单元50个学科必备词汇核心词语与例句综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Класс] ③ Уроки 11–15 (Корейский·Матем.·ИЗО·Физ-ра·Музыка)',
      subtitle: 'Итоговый тест по 50 школьным предметным словам уроков 11–15',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [教室韓国語テスト] ③ 11~15単元まとめ (国語·算数·図工·体育·音楽)',
      subtitle: '11~15単元の教科必須50語から重要単語・例文をミックス出題',
    },
    mn: {
      headerTitle: 'Haebol Korean [Ангийн шалгалт] ③ 11~15-р бүлэг (Хэл·Математик·Урлаг·Тамир·Хөгжим)',
      subtitle: '11~15-р бүлгийн хичээлийн 50 үг, өгүүлбэрийн нэгдсэн шалгалт',
    },
  },
  classroom_exam_4: {
    ko: {
      headerTitle: '해볼한국어 [교실 한국어 시험] ④ 16~20단원 종합 (안전·일상·공간·시간·요일)',
      subtitle: '16~20단원 학교 안전·시간·요일 어휘 50개 중 핵심 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Classroom Test] ④ Units 16–20 Review (Safety·Daily·Space·Time·Days)',
      subtitle: 'Mixed vocabulary & sentence quiz for safety, space, time & days (Units 16–20)',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra lớp học] ④ Tổng hợp Bài 16~20 (An toàn·Hàng ngày·Vị trí·Thời gian·Thứ)',
      subtitle: 'Kiểm tra tổng hợp từ vựng an toàn·thời gian·các thứ Bài 16~20 (50 từ)',
    },
    bn: {
      headerTitle: 'Haebol Korean [শ্রেণিকক্ষ পরীক্ষা] ④ অধ্যায় ১৬~২০ (নিরাপত্তা·দৈনন্দিন·স্থান·সময়·বার)',
      subtitle: 'অধ্যায় ১৬~২০-এর নিরাপত্তা, সময় ও সপ্তাহের দিনের ৫০ শব্দের মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [教室韩国语测验] ④ 第16~20单元综合 (安全·日常·空间·时间·星期)',
      subtitle: '第16~20单元校园安全·时间·星期50词核心综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Класс] ④ Уроки 16–20 (Безопасность·Быт·Место·Время·Дни)',
      subtitle: 'Итоговый тест по 50 словам безопасности, времени и дней недели (уроки 16–20)',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [教室韓国語テスト] ④ 16~20単元まとめ (安全·日常·空間·時間·曜日)',
      subtitle: '16~20単元の安全・時間・曜日50語から重要単語・例文をミックス出題',
    },
    mn: {
      headerTitle: 'Haebol Korean [Ангийн шалгалт] ④ 16~20-р бүлэг (Аюулгүй·Өдөр тутам·Зай·Цаг·Гараг)',
      subtitle: '16~20-р бүлгийн аюулгүй байдал·цаг·гарагийн 50 үгийн нэгдсэн шалгалт',
    },
  },
  classroom_exam_5: {
    ko: {
      headerTitle: '해볼한국어 [교실 한국어 시험] ⑤ 21~25단원 종합 (숫자·협동·감정·색깔·가족)',
      subtitle: '21~25단원 숫자·감정·색깔·가족 어휘 50개 중 핵심 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Classroom Test] ⑤ Units 21–25 Review (Numbers·Teamwork·Feelings·Colors·Family)',
      subtitle: 'Mixed vocabulary & sentence quiz for numbers, feelings, colors & family (Units 21–25)',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra lớp học] ⑤ Tổng hợp Bài 21~25 (Số·Hợp tác·Cảm xúc·Màu·Gia đình)',
      subtitle: 'Kiểm tra tổng hợp từ vựng số đếm·cảm xúc·màu sắc·gia đình Bài 21~25',
    },
    bn: {
      headerTitle: 'Haebol Korean [শ্রেণিকক্ষ পরীক্ষা] ⑤ অধ্যায় ২১~২৫ (সংখ্যা·সহযোগিতা·অনুভূতি·রং·পরিবার)',
      subtitle: 'অধ্যায় ২১~২৫-এর সংখ্যা, অনুভূতি, রং ও পরিবারের ৫০ শব্দের মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [教室韩国语测验] ⑤ 第21~25单元综合 (数字·合作·情绪·颜色·家庭)',
      subtitle: '第21~25单元数字·情绪·颜色·家庭50词核心综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Класс] ⑤ Уроки 21–25 (Числа·Дружба·Эмоции·Цвета·Семья)',
      subtitle: 'Итоговый тест по 50 словам чисел, эмоций, цветов и семьи (уроки 21–25)',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [教室韓国語テスト] ⑤ 21~25単元まとめ (数字·協力·気持ち·色·家族)',
      subtitle: '21~25単元の数字・気持ち・色・家族50語から重要単語・例文をミックス出題',
    },
    mn: {
      headerTitle: 'Haebol Korean [Ангийн шалгалт] ⑤ 21~25-р бүлэг (Тоо·Хамтрал·Сэтгэл·Өнгө·Гэр бүл)',
      subtitle: '21~25-р бүлгийн тоо·сэтгэл·өнгө·гэр бүлийн 50 үгийн нэгдсэн шалгалт',
    },
  },
  classroom_exam_6: {
    ko: {
      headerTitle: '해볼한국어 [교실 한국어 시험] ⑥ 26~30단원 종합 (학교·교통·의문사·부사)',
      subtitle: '26~30단원 사람·교통·의문사·지시·접속 어휘 50개 중 핵심 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Classroom Test] ⑥ Units 26–30 Review (School·Transport·Questions·Adverbs)',
      subtitle: 'Mixed vocabulary & sentence quiz for people, transport, questions & connectors (Units 26–30)',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra lớp học] ⑥ Tổng hợp Bài 26~30 (Trường·Giao thông·Từ hỏi·Trạng từ)',
      subtitle: 'Kiểm tra tổng hợp từ vựng con người·giao thông·từ hỏi·từ nối Bài 26~30',
    },
    bn: {
      headerTitle: 'Haebol Korean [শ্রেণিকক্ষ পরীক্ষা] ⑥ অধ্যায় ২৬~৩০ (স্কুল·যানবাহন·প্রশ্নবোধক·অব্যয়)',
      subtitle: 'অধ্যায় ২৬~৩০-এর মানুষ, যানবাহন, প্রশ্নবোধক ও সংযোজক ৫০ শব্দের মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [教室韩国语测验] ⑥ 第26~30单元综合 (学校·交通·疑问词·副词)',
      subtitle: '第26~30单元人物·交通·疑问词·指示·连词50词核心综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Класс] ⑥ Уроки 26–30 (Школа·Транспорт·Вопросы·Наречия)',
      subtitle: 'Итоговый тест по 50 словам людей, транспорта, вопросов и союзов (уроки 26–30)',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [教室韓国語テスト] ⑥ 26~30単元まとめ (学校·交通·疑問詞·副詞)',
      subtitle: '26~30単元の人・交通・疑問詞・指示・接続50語から重要単語・例文をミックス出題',
    },
    mn: {
      headerTitle: 'Haebol Korean [Ангийн шалгалт] ⑥ 26~30-р бүлэг (Сургууль·Тээвэр·Асуух·Дайвар)',
      subtitle: '26~30-р бүлгийн хүн·тээвэр·асуух үг·холбоосын 50 үгийн нэгдсэн шалгалт',
    },
  },
};

export const VERB_EXAM_LESSONS_I18N: Record<string, Record<UiLanguage, ExamLessonTitleI18n>> = {
  verb_exam_1: {
    ko: {
      headerTitle: '해볼한국어 [용언 시험] ① 1~5단원 종합 (현재형)',
      subtitle: '현재형 -아요 · -어요 · -해요 · 불규칙/축약(★) 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Verb Test] ① Units 1–5 Review (Present Tense)',
      subtitle: 'Present tense -아요 · -어요 · -해요 & irregular/contraction (★) mixed quiz',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra động·tính từ] ① Tổng hợp Bài 1~5 (Thì hiện tại)',
      subtitle: 'Đánh giá tổng hợp thì hiện tại -아요 · -어요 · -해요 và bất quy tắc/rút gọn (★)',
    },
    bn: {
      headerTitle: 'Haebol Korean [ক্রিয়া পরীক্ষা] ① অধ্যায় ১~৫ (বর্তমান কাল)',
      subtitle: 'বর্তমান কাল -아요 · -어요 · -해요 ও ব্যতিক্রম/সংক্ষেপণ (★) মিশ্র মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [谓词测验] ① 第1~5单元综合 (现在时)',
      subtitle: '现在时 -아요 · -어요 · -해요 及不规则/缩约(★) 综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Глаголы] ① Уроки 1–5 (Настоящее время)',
      subtitle: 'Смешанный тест: -아요 · -어요 · -해요 и исключения/стяжения (★)',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [用言テスト] ① 1~5単元まとめ (現在形)',
      subtitle: '現在形 -아요 · -어요 · -해요・不規則/縮約(★) ミックス評価',
    },
    mn: {
      headerTitle: 'Haebol Korean [Үйл үгийн шалгалт] ① 1~5-р бүлэг (Одоо цаг)',
      subtitle: 'Одоо цаг -아요 · -어요 · -해요 болон дүрэм бус/товчлол (★) холимог шалгалт',
    },
  },
  verb_exam_2: {
    ko: {
      headerTitle: '해볼한국어 [용언 시험] ② 6~10단원 종합 (과거형)',
      subtitle: '과거형 -았어요 · -었어요 · -했어요 · 불규칙/축약(★) 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Verb Test] ② Units 6–10 Review (Past Tense)',
      subtitle: 'Past tense -았어요 · -었어요 · -했어요 & irregular/contraction (★) mixed quiz',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra động·tính từ] ② Tổng hợp Bài 6~10 (Thì quá khứ)',
      subtitle: 'Đánh giá tổng hợp thì quá khứ -았어요 · -었어요 · -했어요 và bất quy tắc (★)',
    },
    bn: {
      headerTitle: 'Haebol Korean [ক্রিয়া পরীক্ষা] ② অধ্যায় ৬~১০ (অতীত কাল)',
      subtitle: 'অতীত কাল -았어요 · -었어요 · -했어요 ও ব্যতিক্রম/সংক্ষেপণ (★) মিশ্র মূল্যায়ন',
    },
    zh: {
      headerTitle: '海波韩国语 [谓词测验] ② 第6~10单元综合 (过去时)',
      subtitle: '过去时 -았어요 · -었어요 · -했어요 及不规则/缩约(★) 综合测验',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Глаголы] ② Уроки 6–10 (Прошедшее время)',
      subtitle: 'Смешанный тест: -았어요 · -었어요 · -했어요 и исключения/стяжения (★)',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [用言テスト] ② 6~10単元まとめ (過去形)',
      subtitle: '過去形 -았어요 · -었어요 · -했어요・不規則/縮約(★) ミックス評価',
    },
    mn: {
      headerTitle: 'Haebol Korean [Үйл үгийн шалгалт] ② 6~10-р бүлэг (Өнгөрсөн цаг)',
      subtitle: 'Өнгөрсөн цаг -았어요 · -었어요 · -했어요 болон дүрэм бус/товчлол (★) шалгалт',
    },
  },
  verb_exam_3: {
    ko: {
      headerTitle: '해볼한국어 [용언 시험] ③ 11~15단원 종합 (부정·희망·진행·요청)',
      subtitle: '안/못 · -고 싶어요 · -고 있어요 · -(으)세요 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Verb Test] ③ Units 11–15 Review (Negation·Wish·Progressive·Request)',
      subtitle: 'Mixed quiz: 안/못 · -고 싶어요 · -고 있어요 · -(으)세요',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra động·tính từ] ③ Tổng hợp Bài 11~15 (Phủ định·Mong muốn·Tiếp diễn·Yêu cầu)',
      subtitle: 'Kiểm tra tổng hợp: 안/못 · -고 싶어요 · -고 있어요 · -(으)세요',
    },
    bn: {
      headerTitle: 'Haebol Korean [ক্রিয়া পরীক্ষা] ③ অধ্যায় ১১~১৫ (না-বোধক·ইচ্ছা·চলমান·অনুরোধ)',
      subtitle: 'মিশ্র মূল্যায়ন: 안/못 · -고 싶어요 · -고 있어요 · -(으)세요',
    },
    zh: {
      headerTitle: '海波韩国语 [谓词测验] ③ 第11~15单元综合 (否定·愿望·进行·请求)',
      subtitle: '综合测验: 안/못 · -고 싶어요 · -고 있어요 · -(으)세요',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Глаголы] ③ Уроки 11–15 (Отрицание·Желание·Процесс·Просьба)',
      subtitle: 'Смешанный тест: 안/못 · -고 싶어요 · -고 있어요 · -(으)세요',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [用言テスト] ③ 11~15単元まとめ (否定·希望·進行·要請)',
      subtitle: 'ミックス評価: 안/못 · -고 싶어요 · -고 있어요 · -(으)세요',
    },
    mn: {
      headerTitle: 'Haebol Korean [Үйл үгийн шалгалт] ③ 11~15-р бүлэг (Үгүйсгэл·Хүсэл·Үргэлжлэх·Хүсэлт)',
      subtitle: 'Холимог шалгалт: 안/못 · -고 싶어요 · -고 있어요 · -(으)세요',
    },
  },
  verb_exam_4: {
    ko: {
      headerTitle: '해볼한국어 [용언 시험] ④ 16~20단원 종합 (금지·미래·부탁·허락·의무)',
      subtitle: '-지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Verb Test] ④ Units 16–20 Review (Prohibition·Future·Favor·Permission·Duty)',
      subtitle: 'Mixed quiz: -지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra động·tính từ] ④ Tổng hợp Bài 16~20 (Cấm·Tương lai·Nhờ vả·Cho phép·Nghĩa vụ)',
      subtitle: 'Kiểm tra tổng hợp: -지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요',
    },
    bn: {
      headerTitle: 'Haebol Korean [ক্রিয়া পরীক্ষা] ④ অধ্যায় ১৬~২০ (নিষেধ·ভবিষ্যৎ·অনুরোধ·অনুমতি·বাধ্যবাধকতা)',
      subtitle: 'মিশ্র মূল্যায়ন: -지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요',
    },
    zh: {
      headerTitle: '海波韩国语 [谓词测验] ④ 第16~20单元综合 (禁止·将来·请求·许可·义务)',
      subtitle: '综合测验: -지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Глаголы] ④ Уроки 16–20 (Запрет·Будущее·Просьба·Разрешение·Долг)',
      subtitle: 'Смешанный тест: -지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [用言テスト] ④ 16~20単元まとめ (禁止·未来·依頼·許可·義務)',
      subtitle: 'ミックス評価: -지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요',
    },
    mn: {
      headerTitle: 'Haebol Korean [Үйл үгийн шалгалт] ④ 16~20-р бүлэг (Хориг·Ирээдүй·Гуйлт·Зөвшөөрөл·Үүрэг)',
      subtitle: 'Холимог шалгалт: -지 마세요 · -(으)ㄹ 거예요 · -아/어/해 주세요 · 돼요',
    },
  },
  verb_exam_5: {
    ko: {
      headerTitle: '해볼한국어 [용언 시험] ⑤ 21~25단원 종합 (능력·제안·나열·대조·이유)',
      subtitle: '-(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Verb Test] ⑤ Units 21–25 Review (Ability·Suggestion·Listing·Contrast·Reason)',
      subtitle: 'Mixed quiz: -(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra động·tính từ] ⑤ Tổng hợp Bài 21~25 (Khả năng·Đề nghị·Liệt kê·Đối lập·Lý do)',
      subtitle: 'Kiểm tra tổng hợp: -(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서',
    },
    bn: {
      headerTitle: 'Haebol Korean [ক্রিয়া পরীক্ষা] ⑤ অধ্যায় ২১~২৫ (সক্ষমতা·প্রস্তাব·তালিকা·বৈপরীত্য·কারণ)',
      subtitle: 'মিশ্র মূল্যায়ন: -(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서',
    },
    zh: {
      headerTitle: '海波韩国语 [谓词测验] ⑤ 第21~25单元综合 (能力·提议·并列·转折·原因)',
      subtitle: '综合测验: -(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Глаголы] ⑤ Уроки 21–25 (Умение·Предложение·Перечисление·Контраст·Причина)',
      subtitle: 'Смешанный тест: -(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [用言テスト] ⑤ 21~25単元まとめ (可能·提案·並列·逆接·理由)',
      subtitle: 'ミックス評価: -(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서',
    },
    mn: {
      headerTitle: 'Haebol Korean [Үйл үгийн шалгалт] ⑤ 21~25-р бүлэг (Чадвар·Санал·Жагсаах·Эсрэгцэл·Шалтгаан)',
      subtitle: 'Холимог шалгалт: -(으)ㄹ 수 있어요 · -(으)ㄹ까요? · -고 · -지만 · -아/어/해서',
    },
  },
  verb_exam_6: {
    ko: {
      headerTitle: '해볼한국어 [용언 시험] ⑥ 26~30단원 종합 (조건·시간·목적·순서·경험)',
      subtitle: '-(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
    en: {
      headerTitle: 'Haebol Korean [Verb Test] ⑥ Units 26–30 Review (Condition·Time·Purpose·Order·Experience)',
      subtitle: 'Mixed quiz: -(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra động·tính từ] ⑥ Tổng hợp Bài 26~30 (Điều kiện·Thời gian·Mục đích·Trình tự·Kinh nghiệm)',
      subtitle: 'Kiểm tra tổng hợp: -(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
    bn: {
      headerTitle: 'Haebol Korean [ক্রিয়া পরীক্ষা] ⑥ অধ্যায় ২৬~৩০ (শর্ত·সময়·উদ্দেশ্য·ক্রম·অভিজ্ঞতা)',
      subtitle: 'মিশ্র মূল্যায়ন: -(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
    zh: {
      headerTitle: '海波韩国语 [谓词测验] ⑥ 第26~30单元综合 (条件·时间·目的·顺序·经验)',
      subtitle: '综合测验: -(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Глаголы] ⑥ Уроки 26–30 (Условие·Время·Цель·Порядок·Опыт)',
      subtitle: 'Смешанный тест: -(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [用言テスト] ⑥ 26~30単元まとめ (条件·時間·目的·順序·経験)',
      subtitle: 'ミックス評価: -(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
    mn: {
      headerTitle: 'Haebol Korean [Үйл үгийн шалгалт] ⑥ 26~30-р бүлэг (Нөхцөл·Цаг·Зорилго·Дараалал·Туршлага)',
      subtitle: 'Холимог шалгалт: -(으)면 · -(으)ㄹ 때 · -(으)러 가요 · -기 전에/-(으)ㄴ 후에 · -아/어/해 봤어요',
    },
  },
};

const VERB_GRAMMAR_LABEL_MAP: Record<string, Record<Exclude<UiLanguage, 'ko'>, string>> = {
  '부정': { en: 'Neg.', vi: 'Phủ định', bn: 'না-বোধক', zh: '否定', ru: 'Отриц.', ja: '否定', mn: 'Үгүйсгэл' },
  '희망': { en: 'Wish', vi: 'Mong muốn', bn: 'ইচ্ছা', zh: '愿望', ru: 'Желание', ja: '希望', mn: 'Хүсэл' },
  '요청': { en: 'Request', vi: 'Yêu cầu', bn: 'অনুরোধ', zh: '请求', ru: 'Просьба', ja: '要請', mn: 'Хүсэлт' },
  '진행': { en: 'Prog.', vi: 'Tiếp diễn', bn: 'চলমান', zh: '进行', ru: 'Процесс', ja: '進行', mn: 'Үргэлжлэх' },
  '미래': { en: 'Future', vi: 'Tương lai', bn: 'ভবিষ্যৎ', zh: '将来', ru: 'Будущее', ja: '未来', mn: 'Ирээдүй' },
  '금지': { en: 'Prohib.', vi: 'Cấm đoán', bn: 'নিষেধ', zh: '禁止', ru: 'Запрет', ja: '禁止', mn: 'Хориг' },
  '허락': { en: 'Permit', vi: 'Cho phép', bn: 'অনুমতি', zh: '许可', ru: 'Разреш.', ja: '許可', mn: 'Зөвшөөрөл' },
  '부탁': { en: 'Favor', vi: 'Nhờ vả', bn: 'অনুরোধ', zh: '拜托', ru: 'Просьба', ja: '依頼', mn: 'Гуйлт' },
  '의무': { en: 'Duty', vi: 'Nghĩa vụ', bn: 'কর্তব্য', zh: '义务', ru: 'Долг', ja: '義務', mn: 'Үүрэг' },
  '능력': { en: 'Can', vi: 'Khả năng', bn: 'সক্ষমতা', zh: '能力', ru: 'Умение', ja: '可能', mn: 'Чадвар' },
  '이유': { en: 'Reason', vi: 'Lý do', bn: 'কারণ', zh: '原因', ru: 'Причина', ja: '理由', mn: 'Шалтгаан' },
  '제안': { en: 'Suggest', vi: 'Đề nghị', bn: 'প্রস্তাব', zh: '提议', ru: 'Предлож.', ja: '提案', mn: 'Санал' },
  '대조': { en: 'But', vi: 'Đối lập', bn: 'বৈপরীত্য', zh: '转折', ru: 'Контраст', ja: '逆接', mn: 'Эсрэгцэл' },
  '나열': { en: 'And', vi: 'Liệt kê', bn: 'তালিকা', zh: '并列', ru: 'Перечисл.', ja: '並列', mn: 'Жагсаах' },
  '조건': { en: 'If', vi: 'Điều kiện', bn: 'শর্ত', zh: '条件', ru: 'Условие', ja: '条件', mn: 'Нөхцөл' },
  '목적': { en: 'Purpose', vi: 'Mục đích', bn: 'উদ্দেশ্য', zh: '目的', ru: 'Цель', ja: '目的', mn: 'Зорилго' },
  '경험': { en: 'Exp.', vi: 'Kinh nghiệm', bn: 'অভিজ্ঞতা', zh: '经验', ru: 'Опыт', ja: '経験', mn: 'Туршлага' },
  '시간': { en: 'When', vi: 'Thời gian', bn: 'সময়', zh: '时间', ru: 'Время', ja: '時間', mn: 'Цаг' },
  '순서': { en: 'Order', vi: 'Trình tự', bn: 'ক্রম', zh: '顺序', ru: 'Порядок', ja: '順序', mn: 'Дараалал' },
};

export function localizeVerbGrammarLabel(label: string | undefined, uiLang: UiLanguage): string {
  if (!label || uiLang === 'ko') return label || '';
  return VERB_GRAMMAR_LABEL_MAP[label]?.[uiLang] || label;
}

export const PARTICLE_EXAM_LESSONS_I18N: Record<string, Record<UiLanguage, ExamLessonTitleI18n>> = {
  particle_exam_1: {
    ko: {
      headerTitle: '해볼한국어 [조사 시험] ① 1~5단원 종합 (은/는 · 이에요/예요 · 이/가)',
      subtitle: '은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Particle Test] ① Units 1–5 Review (은/는 · 이에요/예요 · 이/가)',
      subtitle: 'Mixed quiz: 은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra tiểu từ] ① Tổng hợp Bài 1~5 (은/는 · 이에요/예요 · 이/가)',
      subtitle: 'Kiểm tra tổng hợp: 은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가',
    },
    bn: {
      headerTitle: 'Haebol Korean [বিভক্তি পরীক্ষা] ① অধ্যায় ১~৫ (은/는 · 이에요/예요 · 이/가)',
      subtitle: 'মিশ্র মূল্যায়ন: 은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가',
    },
    zh: {
      headerTitle: '海波韩国语 [助词测验] ① 第1~5单元综合 (은/는 · 이에요/예요 · 이/가)',
      subtitle: '综合测验: 은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Частицы] ① Уроки 1–5 (은/는 · 이에요/예요 · 이/가)',
      subtitle: 'Смешанный тест: 은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [助詞テスト] ① 1~5単元まとめ (은/는 · 이에요/예요 · 이/가)',
      subtitle: 'ミックス評価: 은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가',
    },
    mn: {
      headerTitle: 'Haebol Korean [Нөхцөлийн шалгалт] ① 1~5-р бүлэг (은/는 · 이에요/예요 · 이/가)',
      subtitle: 'Холимог шалгалт: 은/는 · 이에요/예요 · 이/가 · 내가/네가/제가/누가',
    },
  },
  particle_exam_2: {
    ko: {
      headerTitle: '해볼한국어 [조사 시험] ② 6~10단원 종합 (을/를 · 에 · 에서 · 도)',
      subtitle: '목적격 을/를 · 장소·시간 에 · 동작 장소 에서 · 추가 도 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Particle Test] ② Units 6–10 Review (을/를 · 에 · 에서 · 도)',
      subtitle: 'Mixed quiz: object 을/를 · place/time 에 · action place 에서 · also 도',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra tiểu từ] ② Tổng hợp Bài 6~10 (을/를 · 에 · 에서 · 도)',
      subtitle: 'Kiểm tra tổng hợp: tân ngữ 을/를 · nơi/giờ 에 · nơi hành động 에서 · cũng 도',
    },
    bn: {
      headerTitle: 'Haebol Korean [বিভক্তি পরীক্ষা] ② অধ্যায় ৬~১০ (을/를 · 에 · 에서 · 도)',
      subtitle: 'মিশ্র মূল্যায়ন: কর্ম 을/를 · স্থান/সময় 에 · কাজের স্থান 에서 · ও 도',
    },
    zh: {
      headerTitle: '海波韩国语 [助词测验] ② 第6~10单元综合 (을/를 · 에 · 에서 · 도)',
      subtitle: '综合测验: 宾格 을/를 · 地点/时间 에 · 动作地点 에서 · 也 도',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Частицы] ② Уроки 6–10 (을/를 · 에 · 에서 · 도)',
      subtitle: 'Смешанный тест: объект 을/를 · место/время 에 · место действия 에서 · также 도',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [助詞テスト] ② 6~10単元まとめ (을/를 · 에 · 에서 · 도)',
      subtitle: 'ミックス評価: 目的語 을/를 · 場所/時間 에 · 動作場所 에서 · も 도',
    },
    mn: {
      headerTitle: 'Haebol Korean [Нөхцөлийн шалгалт] ② 6~10-р бүлэг (을/를 · 에 · 에서 · 도)',
      subtitle: 'Холимог шалгалт: заах 을/를 · газар/цаг 에 · үйлийн газар 에서 · ч 도',
    },
  },
  particle_exam_3: {
    ko: {
      headerTitle: '해볼한국어 [조사 시험] ③ 11~15단원 종합 (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: '나열·동반 와/과·(이)랑 · 방향·수단 (으)로 · 행동 대상 에게/한테 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Particle Test] ③ Units 11–15 Review (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: 'Mixed quiz: and/with 와/과·(이)랑 · direction/tool (으)로 · to person 에게/한테',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra tiểu từ] ③ Tổng hợp Bài 11~15 (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: 'Kiểm tra tổng hợp: và/cùng 와/과·(이)랑 · hướng/phương tiện (으)로 · cho ai 에게/한테',
    },
    bn: {
      headerTitle: 'Haebol Korean [বিভক্তি পরীক্ষা] ③ অধ্যায় ১১~১৫ (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: 'মিশ্র মূল্যায়ন: ও/সাথে 와/과·(이)랑 · দিক/মাধ্যম (으)로 · প্রতি 에게/한테',
    },
    zh: {
      headerTitle: '海波韩国语 [助词测验] ③ 第11~15单元综合 (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: '综合测验: 并列/伴随 와/과·(이)랑 · 方向/手段 (으)로 · 对象 에게/한테',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Частицы] ③ Уроки 11–15 (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: 'Смешанный тест: и/с 와/과·(이)랑 · направление/средство (으)로 · адресат 에게/한테',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [助詞テスト] ③ 11~15単元まとめ (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: 'ミックス評価: 並列/同伴 와/과·(이)랑 · 方向/手段 (으)로 · 対象 에게/한테',
    },
    mn: {
      headerTitle: 'Haebol Korean [Нөхцөлийн шалгалт] ③ 11~15-р бүлэг (와/과 · (이)랑 · (으)로 · 에게)',
      subtitle: 'Холимог шалгалт: ба/хамт 와/과·(이)랑 · чиглэл/хэрэгсэл (으)로 · хэн рүү 에게/한테',
    },
  },
  particle_exam_4: {
    ko: {
      headerTitle: '해볼한국어 [조사 시험] ④ 16~20단원 종합 (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: '시작·끝 부터/까지 · 선택 (이)나 · 반복 마다 · 한정 만 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Particle Test] ④ Units 16–20 Review (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: 'Mixed quiz: from/to 부터/까지 · or (이)나 · every 마다 · only 만',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra tiểu từ] ④ Tổng hợp Bài 16~20 (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: 'Kiểm tra tổng hợp: từ~đến 부터/까지 · hoặc (이)나 · mỗi 마다 · chỉ 만',
    },
    bn: {
      headerTitle: 'Haebol Korean [বিভক্তি পরীক্ষা] ④ অধ্যায় ১৬~২০ (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: 'মিশ্র মূল্যায়ন: থেকে~পর্যন্ত 부터/까지 · বা (이)나 · প্রতি 마다 · শুধু 만',
    },
    zh: {
      headerTitle: '海波韩国语 [助词测验] ④ 第16~20单元综合 (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: '综合测验: 从~到 부터/까지 · 选择 (이)나 · 每 마다 · 只 만',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Частицы] ④ Уроки 16–20 (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: 'Смешанный тест: от/до 부터/까지 · или (이)나 · каждый 마다 · только 만',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [助詞テスト] ④ 16~20単元まとめ (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: 'ミックス評価: から/まで 부터/까지 · 選択 (이)나 · 毎 마다 · だけ 만',
    },
    mn: {
      headerTitle: 'Haebol Korean [Нөхцөлийн шалгалт] ④ 16~20-р бүлэг (부터/까지 · (이)나 · 마다 · 만)',
      subtitle: 'Холимог шалгалт: -аас/-хүртэл 부터/까지 · эсвэл (이)나 · бүр 마다 · зөвхөн 만',
    },
  },
  particle_exam_5: {
    ko: {
      headerTitle: '해볼한국어 [조사 시험] ⑤ 21~25단원 종합 (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: '부정 한정 밖에 · 비교 보다 · 비유 처럼/같이 · 소유 의/내/네/제 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Particle Test] ⑤ Units 21–25 Review (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: 'Mixed quiz: nothing but 밖에 · than 보다 · like 처럼/같이 · possessive 의/내/네/제',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra tiểu từ] ⑤ Tổng hợp Bài 21~25 (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: 'Kiểm tra tổng hợp: chỉ/ngoài 밖에 · hơn 보다 · như 처럼/같이 · sở hữu 의/내/네/제',
    },
    bn: {
      headerTitle: 'Haebol Korean [বিভক্তি পরীক্ষা] ⑤ অধ্যায় ২১~২৫ (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: 'মিশ্র মূল্যায়ন: ছাড়া আর না 밖에 · চেয়ে 보다 · মতো 처럼/같이 · অধিকার 의/내/네/제',
    },
    zh: {
      headerTitle: '海波韩国语 [助词测验] ⑤ 第21~25单元综合 (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: '综合测验: 只有 밖에 · 比较 보다 · 像 처럼/같이 · 所属 의/내/네/제',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Частицы] ⑤ Уроки 21–25 (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: 'Смешанный тест: кроме 밖에 · чем 보다 · как 처럼/같이 · притяжательные 의/내/네/제',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [助詞テスト] ⑤ 21~25単元まとめ (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: 'ミックス評価: しか 밖에 · より 보다 · のように 처럼/같이 · 所有 의/내/네/제',
    },
    mn: {
      headerTitle: 'Haebol Korean [Нөхцөлийн шалгалт] ⑤ 21~25-р бүлэг (밖에 · 보다 · 처럼 · 의/내/제)',
      subtitle: 'Холимог шалгалт: -аас өөр 밖에 · -аас илүү 보다 · шиг 처럼/같이 · хамаатуулах 의/내/네/제',
    },
  },
  particle_exam_6: {
    ko: {
      headerTitle: '해볼한국어 [조사 시험] ⑥ 26~30단원 종합 (끼리 · 께서/께 · 아/야)',
      subtitle: '무리 끼리 · 높임 께서/께 · 부름 아/야 혼합 평가',
    },
    en: {
      headerTitle: 'Haebol Korean [Particle Test] ⑥ Units 26–30 Review (끼리 · 께서/께 · 아/야)',
      subtitle: 'Mixed quiz: among 끼리 · honorific 께서/께 · calling names 아/야',
    },
    vi: {
      headerTitle: 'Tiếng Hàn Haebol [Kiểm tra tiểu từ] ⑥ Tổng hợp Bài 26~30 (끼리 · 께서/께 · 아/야)',
      subtitle: 'Kiểm tra tổng hợp: cùng nhóm 끼리 · kính ngữ 께서/께 · gọi tên 아/야',
    },
    bn: {
      headerTitle: 'Haebol Korean [বিভক্তি পরীক্ষা] ⑥ অধ্যায় ২৬~৩০ (끼리 · 께서/께 · 아/야)',
      subtitle: 'মিশ্র মূল্যায়ন: দল 끼리 · সম্মানসূচক 께서/께 · সম্বোধন 아/야',
    },
    zh: {
      headerTitle: '海波韩国语 [助词测验] ⑥ 第26~30单元综合 (끼리 · 께서/께 · 아/야)',
      subtitle: '综合测验: 同类 끼리 · 敬语 께서/께 · 呼唤 아/야',
    },
    ru: {
      headerTitle: 'Haebol Korean [Тест: Частицы] ⑥ Уроки 26–30 (끼리 · 께서/께 · 아/야)',
      subtitle: 'Смешанный тест: среди своих 끼리 · вежливые 께서/께 · обращение 아/야',
    },
    ja: {
      headerTitle: 'ヘボル韓国語 [助詞テスト] ⑥ 26~30単元まとめ (끼리 · 께서/께 · 아/야)',
      subtitle: 'ミックス評価: 同士 끼리 · 敬語 께서/께 · 呼びかけ 아/야',
    },
    mn: {
      headerTitle: 'Haebol Korean [Нөхцөлийн шалгалт] ⑥ 26~30-р бүлэг (끼리 · 께서/께 · 아/야)',
      subtitle: 'Холимог шалгалт: дотроо 끼리 · хүндэтгэл 께서/께 · дуудах 아/야',
    },
  },
};

const PARTICLE_GRAMMAR_LABEL_MAP: Record<string, Record<Exclude<UiLanguage, 'ko'>, string>> = {
  '장소 에': { en: 'Place 에', vi: 'Nơi 에', bn: 'স্থান 에', zh: '地点 에', ru: 'Место 에', ja: '場所 에', mn: 'Газар 에' },
  '시간 에': { en: 'Time 에', vi: 'Giờ 에', bn: 'সময় 에', zh: '时间 에', ru: 'Время 에', ja: '時間 에', mn: 'Цаг 에' },
  '동작 에서': { en: 'Action 에서', vi: 'Hành động 에서', bn: 'কাজ 에서', zh: '动作 에서', ru: 'Действ. 에서', ja: '動作 에서', mn: 'Үйл 에서' },
  '추가 도': { en: 'Also 도', vi: 'Cũng 도', bn: 'ও 도', zh: '也 도', ru: 'Также 도', ja: 'も 도', mn: 'Ч 도' },
  'ㄹ 받침 → 로': { en: 'ㄹ final → 로', vi: 'Patchim ㄹ → 로', bn: 'ㄹ বাচ্ছিম → 로', zh: 'ㄹ收音→로', ru: 'Патчим ㄹ → 로', ja: 'ㄹパッチム→로', mn: 'ㄹ дэвсгэр → 로' },
  '대상 에게': { en: 'To 에게', vi: 'Cho 에게', bn: 'কে 에게', zh: '对象 에게', ru: 'Кому 에게', ja: '対象 에게', mn: 'Хэнд 에게' },
  '대상 한테': { en: 'To 한테', vi: 'Cho 한테', bn: 'কে 한테', zh: '对象 한테', ru: 'Кому 한테', ja: '対象 한테', mn: 'Хэнд 한테' },
  '시작 부터': { en: 'From 부터', vi: 'Từ 부터', bn: 'থেকে 부터', zh: '开始 부터', ru: 'От 부터', ja: '開始 부터', mn: 'Эхлэл 부터' },
  '끝 까지': { en: 'Until 까지', vi: 'Đến 까지', bn: 'পর্যন্ত 까지', zh: '终点 까지', ru: 'До 까지', ja: '終了 까지', mn: 'Төгсгөл 까지' },
  '선택 (이)나': { en: 'Or (이)나', vi: 'Hoặc (이)나', bn: 'বা (이)나', zh: '选择 (이)나', ru: 'Или (이)나', ja: '選択 (이)나', mn: 'Эсвэл (이)나' },
  '반복 마다': { en: 'Every 마다', vi: 'Mỗi 마다', bn: 'প্রতি 마다', zh: '每 마다', ru: 'Каждый 마다', ja: '毎 마다', mn: 'Бүр 마다' },
  '한정 만': { en: 'Only 만', vi: 'Chỉ 만', bn: 'শুধু 만', zh: '只 만', ru: 'Только 만', ja: 'だけ 만', mn: 'Зөвхөн 만' },
  '부정 밖에': { en: 'Only 밖에', vi: 'Chỉ 밖에', bn: 'ছাড়া না 밖에', zh: '只有 밖에', ru: 'Кроме 밖에', ja: 'しか 밖에', mn: 'Өөргүй 밖에' },
  '비교 보다': { en: 'Than 보다', vi: 'Hơn 보다', bn: 'চেয়ে 보다', zh: '比较 보다', ru: 'Чем 보다', ja: '比較 보다', mn: 'Илүү 보다' },
  '비유 처럼': { en: 'Like 처럼', vi: 'Như 처럼', bn: 'মতো 처럼', zh: '像 처럼', ru: 'Как 처럼', ja: '比喩 처럼', mn: 'Шиг 처럼' },
  '소유 ★': { en: 'Poss. ★', vi: 'Sở hữu ★', bn: 'অধিকার ★', zh: '所属 ★', ru: 'Притяж. ★', ja: '所有 ★', mn: 'Хамаатуулах ★' },
  '소유 의': { en: 'Poss. 의', vi: 'Sở hữu 의', bn: 'অধিকার 의', zh: '所属 의', ru: 'Притяж. 의', ja: '所有 의', mn: 'Хамаатуулах 의' },
  '무리 끼리': { en: 'Group 끼리', vi: 'Nhóm 끼리', bn: 'দল 끼리', zh: '同类 끼리', ru: 'Среди 끼리', ja: '同士 끼리', mn: 'Дотроо 끼리' },
  '높임 주어': { en: 'Hon. subj.', vi: 'Kính chủ ngữ', bn: 'সম্মান কর্তা', zh: '敬语主语', ru: 'Вежл. подл.', ja: '敬語主語', mn: 'Хүнд. эзэн' },
  '높임 대상': { en: 'Hon. obj.', vi: 'Kính đối tượng', bn: 'সম্মান কর্ম', zh: '敬语对象', ru: 'Вежл. адр.', ja: '敬語対象', mn: 'Хүнд. тус.' },
  '부름 아/야': { en: 'Call 아/야', vi: 'Gọi 아/야', bn: 'সম্বোধন 아/야', zh: '呼唤 아/야', ru: 'Обращ. 아/야', ja: '呼びかけ 아/야', mn: 'Дуудах 아/야' },
};

export function localizeParticleGrammarLabel(label: string | undefined, uiLang: UiLanguage): string {
  if (!label || uiLang === 'ko') return label || '';
  return PARTICLE_GRAMMAR_LABEL_MAP[label]?.[uiLang] || label;
}
