import React from 'react';
import { SupportedLanguage } from '../types';
import { UiLanguage } from '../i18n/uiTranslations';

const TOKEN_COLORS: Record<string, string> = {
  o: '#D97706', // orange condition highlight
  r: '#E03131', // red grammar ending / particle
  p: '#9333EA', // purple irregular / contraction / negative pairing
  g: '#16A34A', // green negation marker (안/못)
  k: '#1E293B', // dark slate stem bold
};

/**
 * Renders inline color-highlighted teacher tip text safely as React nodes.
 * Supported tokens: {o:...}, {r:...}, {p:...}, {g:...}, {k:...}
 */
export function renderColoredTipText(text: string): React.ReactNode {
  const regex = /\{([orpgk]):([^}]+)\}/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const color = TOKEN_COLORS[match[1]] || '#1E293B';
    parts.push(
      <span key={keyIdx++} style={{ color, fontWeight: 800 }}>
        {match[2]}
      </span>
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export const TEACHER_TIP_PREFIX: Record<UiLanguage, string> = {
  ko: '해볼쌤 팁',
  en: "Haebol Teacher's Tip",
  vi: 'Mẹo của thầy Haebol',
  bn: 'হেবল শিক্ষকের টিপস',
  zh: '海波老师小贴士',
  ru: 'Совет учителя Хэболя',
  ja: 'ヘボル先生のヒント',
  mn: 'Хэбол багшийн зөвлөгөө',
};

export type VerbExampleTagKey =
  | 'vowelContraction'
  | 'aDrop'
  | 'euDrop'
  | 'rieulDrop'
  | 'rieulKeep'
  | 'siotDrop'
  | 'digeutIrreg'
  | 'bieupIrreg'
  | 'reuIrreg'
  | 'hieutIrreg'
  | 'digeutSingleWord'
  | 'noBatchimN'
  | 'noChange'
  | 'will'
  | 'ability'
  | 'situation';

export const VERB_EXAMPLE_TAGS: Record<VerbExampleTagKey, Record<UiLanguage, string>> = {
  vowelContraction: {
    ko: '(모음 축약)',
    en: '(vowel contraction)',
    vi: '(rút gọn nguyên âm)',
    bn: '(স্বরসন্ধি)',
    zh: '（元音缩略）',
    ru: '(слияние гласных)',
    ja: '（母音縮約）',
    mn: '(эгшиг нийлэлт)',
  },
  aDrop: {
    ko: '(‘ㅏ’ 탈락)',
    en: '(‘ㅏ’ drop)',
    vi: '(lược ‘ㅏ’)',
    bn: '(‘ㅏ’ লোপ)',
    zh: '（‘ㅏ’脱落）',
    ru: '(выпадение ‘ㅏ’)',
    ja: '（「ㅏ」脱落）',
    mn: '(‘ㅏ’ гээгдэл)',
  },
  euDrop: {
    ko: '(‘ㅡ’ 탈락)',
    en: '(‘ㅡ’ drop)',
    vi: '(lược ‘ㅡ’)',
    bn: '(‘ㅡ’ লোপ)',
    zh: '（‘ㅡ’脱落）',
    ru: '(выпадение ‘ㅡ’)',
    ja: '（「ㅡ」脱落）',
    mn: '(‘ㅡ’ гээгдэл)',
  },
  rieulDrop: {
    ko: '(‘ㄹ’ 탈락)',
    en: '(‘ㄹ’ drop)',
    vi: '(lược ‘ㄹ’)',
    bn: '(‘ㄹ’ লোপ)',
    zh: '（‘ㄹ’脱落）',
    ru: '(выпадение ‘ㄹ’)',
    ja: '（「ㄹ」脱落）',
    mn: '(‘ㄹ’ гээгдэл)',
  },
  rieulKeep: {
    ko: '(‘ㄹ’ 유지)',
    en: '(keep ‘ㄹ’)',
    vi: '(giữ ‘ㄹ’)',
    bn: '(‘ㄹ’ অক্ষুণ্ণ)',
    zh: '（保留‘ㄹ’）',
    ru: '(‘ㄹ’ сохраняется)',
    ja: '（「ㄹ」維持）',
    mn: '(‘ㄹ’ хэвээр)',
  },
  siotDrop: {
    ko: '(‘ㅅ’ 탈락)',
    en: '(‘ㅅ’ drop)',
    vi: '(lược ‘ㅅ’)',
    bn: '(‘ㅅ’ লোপ)',
    zh: '（‘ㅅ’脱落）',
    ru: '(выпадение ‘ㅅ’)',
    ja: '（「ㅅ」脱落）',
    mn: '(‘ㅅ’ гээгдэл)',
  },
  digeutIrreg: {
    ko: '(ㄷ 불규칙)',
    en: '(ㄷ irregular)',
    vi: '(bất quy tắc ㄷ)',
    bn: '(ㄷ অনিয়মিত)',
    zh: '（ㄷ不规则）',
    ru: '(непр. ㄷ)',
    ja: '（ㄷ不規則）',
    mn: '(ㄷ дүрмийн бус)',
  },
  bieupIrreg: {
    ko: '(ㅂ 불규칙)',
    en: '(ㅂ irregular)',
    vi: '(bất quy tắc ㅂ)',
    bn: '(ㅂ অনিয়মিত)',
    zh: '（ㅂ不规则）',
    ru: '(непр. ㅂ)',
    ja: '（ㅂ不規則）',
    mn: '(ㅂ дүрмийн бус)',
  },
  reuIrreg: {
    ko: '(르 불규칙)',
    en: '(르 irregular)',
    vi: '(bất quy tắc 르)',
    bn: '(르 অনিয়মিত)',
    zh: '（르不规则）',
    ru: '(непр. 르)',
    ja: '（르不規則）',
    mn: '(르 дүрмийн бус)',
  },
  hieutIrreg: {
    ko: '(ㅎ 불규칙)',
    en: '(ㅎ irregular)',
    vi: '(bất quy tắc ㅎ)',
    bn: '(ㅎ অনিয়মিত)',
    zh: '（ㅎ不规则）',
    ru: '(непр. ㅎ)',
    ja: '（ㅎ不規則）',
    mn: '(ㅎ дүрмийн бус)',
  },
  digeutSingleWord: {
    ko: '(ㄷ 불규칙·한 단어)',
    en: '(ㄷ irreg. · 1 word)',
    vi: '(bất quy tắc ㄷ · 1 từ)',
    bn: '(ㄷ অনিয়মিত · ১ শব্দ)',
    zh: '（ㄷ不规则·连写词）',
    ru: '(непр. ㄷ · 1 слово)',
    ja: '（ㄷ不規則・1語）',
    mn: '(ㄷ дүрмийн бус · 1 үг)',
  },
  noBatchimN: {
    ko: '(받침 X → ‘-ㄴ’)',
    en: '(no batchim → ‘-ㄴ’)',
    vi: '(không phụ âm cuối → ‘-ㄴ’)',
    bn: '(বাচ্চিম X → ‘-ㄴ’)',
    zh: '（无收音 → ‘-ㄴ’）',
    ru: '(без патчима → ‘-ㄴ’)',
    ja: '（パッチム X → 「-ㄴ」）',
    mn: '(дэвсгэр X → ‘-ㄴ’)',
  },
  noChange: {
    ko: '(변화 없음)',
    en: '(no change)',
    vi: '(không đổi)',
    bn: '(অপরিবর্তিত)',
    zh: '（无变化）',
    ru: '(без изменений)',
    ja: '（変化なし）',
    mn: '(өөрчлөгдөхгүй)',
  },
  will: {
    ko: '(의지)',
    en: '(will)',
    vi: '(ý chí)',
    bn: '(ইচ্ছা)',
    zh: '（意愿）',
    ru: '(желание)',
    ja: '（意志）',
    mn: '(хүсэл)',
  },
  ability: {
    ko: '(능력)',
    en: '(ability)',
    vi: '(năng lực)',
    bn: '(সামর্থ্য)',
    zh: '（能力）',
    ru: '(умение)',
    ja: '（能力）',
    mn: '(чадвар)',
  },
  situation: {
    ko: '(상황)',
    en: '(situation)',
    vi: '(hoàn cảnh)',
    bn: '(পরিস্থিতি)',
    zh: '（情况）',
    ru: '(ситуация)',
    ja: '（状況）',
    mn: '(нөхцөл)',
  },
};

export type ParticleExampleLabelKey =
  | 'batchimO'
  | 'batchimX'
  | 'batchimAny'
  | 'batchimXOrRieul'
  | 'placeQuestion'
  | 'time'
  | 'writingSpeaking'
  | 'speaking'
  | 'start'
  | 'endRange'
  | 'particleMada'
  | 'suffixSsik'
  | 'elderSubject'
  | 'elderRecipient'
  | 'everydayEq';

export const PARTICLE_EXAMPLE_LABELS: Record<ParticleExampleLabelKey, Record<UiLanguage, string>> = {
  batchimO: {
    ko: '받침 O',
    en: 'Batchim O',
    vi: 'Phụ âm cuối O',
    bn: 'বাচ্চিম O',
    zh: '有收音',
    ru: 'Патчим O',
    ja: 'パッチム O',
    mn: 'Дэвсгэр O',
  },
  batchimX: {
    ko: '받침 X',
    en: 'Batchim X',
    vi: 'Phụ âm cuối X',
    bn: 'বাচ্চিম X',
    zh: '无收音',
    ru: 'Патчим X',
    ja: 'パッチム X',
    mn: 'Дэвсгэр X',
  },
  batchimAny: {
    ko: '받침 무관',
    en: 'Any noun',
    vi: 'Không phân biệt',
    bn: 'বাচ্চিম নির্বিশেষে',
    zh: '有无收音均可',
    ru: 'Любое слово',
    ja: 'パッチム不問',
    mn: 'Дэвсгэр харгалзахгүй',
  },
  batchimXOrRieul: {
    ko: '받침 X·ㄹ 받침',
    en: 'No batchim / ‘ㄹ’',
    vi: 'Không cuối / ‘ㄹ’',
    bn: 'বাচ্চিম X / ‘ㄹ’',
    zh: '无收音 / ‘ㄹ’收音',
    ru: 'Без патчима / ‘ㄹ’',
    ja: 'パッチム X・‘ㄹ’',
    mn: 'Дэвсгэр X / ‘ㄹ’',
  },
  placeQuestion: {
    ko: '장소·질문',
    en: 'Place / Question',
    vi: 'Nơi chốn·Hỏi',
    bn: 'স্থান·প্রশ্ন',
    zh: '场所·疑问',
    ru: 'Место / Вопрос',
    ja: '場所・質問',
    mn: 'Газар·Асуулт',
  },
  time: {
    ko: '시간',
    en: 'Time',
    vi: 'Thời gian',
    bn: 'সময়',
    zh: '时间',
    ru: 'Время',
    ja: '時間',
    mn: 'Цаг хугацаа',
  },
  writingSpeaking: {
    ko: '글·말',
    en: 'Writing & Speech',
    vi: 'Viết & Nói',
    bn: 'লেখা ও বলা',
    zh: '书面·口语',
    ru: 'Письмо и речь',
    ja: '書き・話し言葉',
    mn: 'Бичиг·Яриа',
  },
  speaking: {
    ko: '말할 때',
    en: 'Speaking',
    vi: 'Khi nói',
    bn: 'কথা বলার সময়',
    zh: '口语常用',
    ru: 'В речи',
    ja: '話し言葉',
    mn: 'Ярианд',
  },
  start: {
    ko: '시작',
    en: 'Start',
    vi: 'Bắt đầu',
    bn: 'শুরু',
    zh: '起点',
    ru: 'Начало',
    ja: '始まり',
    mn: 'Эхлэл',
  },
  endRange: {
    ko: '끝·범위',
    en: 'End / Limit',
    vi: 'Kết thúc·Phạm vi',
    bn: 'শেষ·সীমা',
    zh: '终点·范围',
    ru: 'Конец / Предел',
    ja: '終わり・範囲',
    mn: 'Төгсгөл·Хязгаар',
  },
  particleMada: {
    ko: '조사 -마다',
    en: 'Particle -마다',
    vi: 'Trợ từ -마다',
    bn: 'বিভক্তি -마다',
    zh: '助词 -마다',
    ru: 'Частица -마다',
    ja: '助詞 -마다',
    mn: 'Нөхцөл -마다',
  },
  suffixSsik: {
    ko: '접미사 -씩',
    en: 'Suffix -씩',
    vi: 'Hậu tố -씩',
    bn: 'প্রত্যয় -씩',
    zh: '后缀 -씩',
    ru: 'Суффикс -씩',
    ja: '接尾辞 -씩',
    mn: 'Дагавар -씩',
  },
  elderSubject: {
    ko: '어른 주어',
    en: 'Elder (subject)',
    vi: 'Người lớn (chủ ngữ)',
    bn: 'বড়রা (কর্তা)',
    zh: '长辈主语',
    ru: 'Старший (субъект)',
    ja: '目上（主語）',
    mn: 'Ахмад (өгүүлэгдэхүүн)',
  },
  elderRecipient: {
    ko: '어른 대상',
    en: 'Elder (recipient)',
    vi: 'Người lớn (đối tượng)',
    bn: 'বড়রা (প্রাপক)',
    zh: '长辈对象',
    ru: 'Старший (адресат)',
    ja: '目上（対象）',
    mn: 'Ахмад (хандах эзэн)',
  },
  everydayEq: {
    ko: '(=매일)',
    en: '(=every day)',
    vi: '(=mỗi ngày)',
    bn: '(=প্রতিদিন)',
    zh: '（=每天）',
    ru: '(=каждый день)',
    ja: '（=毎日）',
    mn: '(=өдөр бүр)',
  },
};

export interface LocalizedTipLines {
  rule: string;
  note: string;
  note2?: string;
}

export type LocalizedTipTable<UnitId extends string> = Record<
  UnitId,
  Record<SupportedLanguage, LocalizedTipLines>
>;
