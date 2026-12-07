import {
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
  getLanguageMeta,
} from '../types';
import {
  VOCABULARY_DATA,
  CHAPTER_LIST,
  getChapterCircledTitle,
} from '../data/vocabulary';
import { CLASSROOM_PHRASES } from '../data/sentences';
import { EMERGENCY_CARDS } from '../data/emergency';
import { BASIC_LETTERS_DATA } from '../data/basicLettersData';
import { HANGEUL_GROUPS } from '../components/HangeulStrokeFlashcardSection';
import {
  CONSONANTS_DATA,
  VOWELS_DATA,
  CONSONANT_ROMAJA_MAP,
  VOWEL_ROMAJA_MAP,
} from '../components/PrintableJamoSheets';
import { BATCHIM_PAGES_DATA } from '../components/PrintableBatchimSheet';
import {
  VERB_UNIT_META,
  VERB_CARDS_BY_UNIT,
  VerbUnitType,
} from '../components/VerbConjugationSection';
import {
  PARTICLE_UNIT_META,
  PARTICLE_COLS_BY_UNIT,
  PARTICLE_ROWS_BY_UNIT,
  ParticleUnitId,
} from '../data/particleWorksheetData';
import { getVerbConjugatedMeaning } from '../data/verbConjugatedMeanings';
import {
  getParticleBaseMeaning,
  getParticleCombinedMeaning,
} from '../data/particleCombinedMeanings';

export type BackupScope = 'all' | 'hangeul' | 'classroom' | 'verb' | 'particle';
export type BlogSeriesType = 'classroom' | 'verb' | 'particle';

export interface UnitGrammarTextGuide {
  tipTitle: string;
  detectiveLines: string[];
  tipRule: string;
  tipExamples: string;
  tipNote: string;
  conjugationType?: string;
}

/**
 * 교실한국어 단원별 7개 언어 자동 로테이션 순서:
 * 1단원(영) → 2단원(베) → 3단원(벵) → 4단원(중) → 5단원(러) → 6단원(일) → 7단원(몽) ...
 */
export const CLASSROOM_LANG_ROTATION: SupportedLanguage[] = [
  'en',
  'vi',
  'bn',
  'zh',
  'ru',
  'ja',
  'mn',
];

export const getClassroomRotatedLang = (chapterNum: number): SupportedLanguage => {
  const idx = (((chapterNum - 1) % CLASSROOM_LANG_ROTATION.length) + CLASSROOM_LANG_ROTATION.length) % CLASSROOM_LANG_ROTATION.length;
  return CLASSROOM_LANG_ROTATION[idx];
};

export const VERB_UNIT_TEXT_GUIDES: Record<VerbUnitType, UnitGrammarTextGuide> = {
  unit1: {
    tipTitle: '해볼쌤 팁 | -아요',
    detectiveLines: [
      '‘다’ 앞 글자를 봐!',
      'ㅏ 있어?',
      'ㅗ 있어?',
      '그럼 [아요]를 가져와!!',
    ],
    tipRule: '동사나 형용사의 어간 끝음절 모음이 ㅏ, ㅗ이면 ‘-아요’를 붙여요.',
    tipExamples: '받다 → 받아요 / 찾다 → 찾아요 / 놀다 → 놀아요',
    tipNote:
      '‘-어1’는 동사나 형용사, ‘이다, 아니다′ 뒤에 붙어 생각을 말하거나 설명할 때 사용하는 종결어미이다. 높임 표현으로는 ‘-요’가 결합한 ‘-어요’의 형태로 사용한다. -국립국어원',
    conjugationType: '현재형 기본 (-아요)',
  },
  unit2: {
    tipTitle: '해볼쌤 팁 | -어요',
    detectiveLines: [
      '‘다’ 앞 글자를 봐!',
      'ㅏ 없어?',
      'ㅗ 없어?',
      '그럼 [어요]를 가져와!!',
    ],
    tipRule: '동사나 형용사의 어간 끝음절 모음이 ㅏ, ㅗ가 아니면 ‘-어요’를 붙여요.',
    tipExamples: '먹다 → 먹어요 / 씻다 → 씻어요 / 열다 → 열어요',
    tipNote: '‘다’를 빼고 ‘-어요’를 붙이는 기본 형태를 익혀 보세요.',
    conjugationType: '현재형 기본 (-어요)',
  },
  unit3: {
    tipTitle: '해볼쌤 팁 | -해요',
    detectiveLines: [
      '단어 끝을 봐!',
      '‘하다’가 있어?',
      '그럼 ‘하다’를 쏙 빼고,',
      '[해요]를 가져와!!',
    ],
    tipRule: '‘-하다’가 붙은 동사와 형용사는 ‘-여요’를 붙이며, 일상에서는 줄여서 ‘-해요’라고 써요.',
    tipExamples: '공부하다 → 공부해요 / 청소하다 → 청소해요 / 숙제하다 → 숙제해요',
    tipNote: '‘하여요’보다 ‘해요’ 형태를 일상생활에서 흔히 사용해요. ‘하다’ 자리에 ‘해요’를 쏙 바꿔 넣어 보세요.',
    conjugationType: '현재형 하다 (-해요)',
  },
  unit4: {
    tipTitle: '해볼쌤 팁 | -아요 ★',
    detectiveLines: [
      '‘다’ 앞 글자를 봐!',
      'ㅏ, ㅗ 있어? 그럼 [아요]!',
      '‘ㅡ’가 빠질 땐 앞 글자 모음을 확인해!',
      '모음이 합쳐지거나 받침이 바뀌기도 해! ★',
    ],
    tipRule: '‘-아요’를 붙일 때 모음 축약(‘오+아→와’)·‘ㅏ/ㅡ’ 탈락·ㅂ 불규칙(‘ㅂ→오’)이 일어나요.',
    tipExamples: '오다 → 와요 (모음 축약) / 가다 → 가요 (‘ㅏ’ 탈락) / 아프다 → 아파요 (‘ㅡ’ 탈락) / 돕다 → 도와요 (ㅂ 불규칙)',
    tipNote: '소리 내어 빠르게 읽으면 자연스럽게 줄어드는 모습을 보라색과 함께 익혀 보세요.',
    conjugationType: '축약·탈락·ㅂ불규칙 (-아요 ★)',
  },
  unit5: {
    tipTitle: '해볼쌤 팁 | -어요 ★',
    detectiveLines: [
      '‘다’ 앞 글자를 봐!',
      'ㅏ, ㅗ 없어? 그럼 [어요]!',
      '근데 ‘ㅡ’가 빠지거나 모음이 줄고,',
      '받침·‘르’가 살짝 바뀌기도 해! ★',
    ],
    tipRule: '‘-어요’를 붙일 때 모음 축약(‘우+어→워’)·‘ㅡ’ 탈락·ㄷ·르 불규칙이 일어나요.',
    tipExamples: '주다 → 줘요 (모음 축약) / 쓰다 → 써요 (‘ㅡ’ 탈락) / 듣다 → 들어요 (ㄷ 불규칙) / 부르다 → 불러요 (르 불규칙)',
    tipNote: '보라색으로 바뀐 글자를 눈으로 짚어 보며 소리 내어 익혀 보세요.',
    conjugationType: '축약·ㅡ탈락·ㄷ불규칙·르불규칙 (-어요 ★)',
  },
  unit6: {
    tipTitle: '해볼쌤 팁 | -았어요',
    detectiveLines: [
      '과거 일! ‘다’ 앞 글자를 봐!',
      'ㅏ 있어?',
      'ㅗ 있어?',
      '그럼 쌍시옷(ㅆ) 챙겨 [았어요]!!',
    ],
    tipRule: '이미 지나간 일(과거)이고 어간 끝음절 모음이 ㅏ, ㅗ이면 ‘-았어요’를 써요.',
    tipExamples: '닦다 → 닦았어요 / 앉다 → 앉았어요 / 좋다 → 좋았어요',
    tipNote: '과거를 나타내는 쌍시옷(ㅆ) 받침에 주의하며 ‘-았어요’ 형태를 익혀 보세요.',
    conjugationType: '과거형 기본 (-았어요)',
  },
  unit7: {
    tipTitle: '해볼쌤 팁 | -었어요',
    detectiveLines: [
      '과거 일! ‘다’ 앞 글자를 봐!',
      'ㅏ 없어?',
      'ㅗ 없어?',
      '그럼 쌍시옷(ㅆ) 챙겨 [었어요]!!',
    ],
    tipRule: '이미 지나간 일(과거)이고 어간 끝음절 모음이 ㅏ, ㅗ가 아니면 ‘-었어요’를 써요.',
    tipExamples: '신다 → 신었어요 / 웃다 → 웃었어요 / 만들다 → 만들었어요',
    tipNote: '‘-어요’ 자리에 과거를 나타내는 쌍시옷(ㅆ) 받침을 넣어 ‘-었어요’로 말해 보세요.',
    conjugationType: '과거형 기본 (-었어요)',
  },
  unit8: {
    tipTitle: '해볼쌤 팁 | -했어요',
    detectiveLines: [
      '과거 일! 단어 끝을 봐!',
      '‘하다’가 있어?',
      '‘하였어요’가 짧아져서,',
      '‘하다’ 빼고 [했어요]를 가져와!!',
    ],
    tipRule: '‘-하다’가 붙은 단어가 이미 끝난 일을 나타낼 때는 ‘-했어요’를 써요.',
    tipExamples: '시작하다 → 시작했어요 / 대답하다 → 대답했어요 / 양보하다 → 양보했어요',
    tipNote: '원래 ‘-하였어요’ 형태이지만 줄여서 ‘-했어요’로 써요. ‘하다’ 자리에 ‘했어요’를 쏙 바꿔 넣어 보세요.',
    conjugationType: '과거형 하다 (-했어요)',
  },
  unit9: {
    tipTitle: '해볼쌤 팁 | -았어요 ★',
    detectiveLines: [
      '과거 일! ‘다’ 앞 글자를 봐!',
      'ㅏ, ㅗ 있어? 그럼 [았어요]!',
      '‘르’는 앞 글자 모음을 보고 변신해!',
      '같은 모음이 합쳐지거나 받침이 빠지기도 해! ★',
    ],
    tipRule: '과거형 ‘-았어요’를 만날 때 같은 모음 ‘ㅏ’ 탈락·르 불규칙·받침 ‘ㅅ’ 탈락이 일어나요.',
    tipExamples: '타다 → 탔어요 (‘ㅏ’ 탈락) / 모르다 → 몰랐어요 (르 불규칙) / 낫다 → 나았어요 (‘ㅅ’ 탈락)',
    tipNote: '보라색 글자처럼 모음이 합쳐지거나 ‘르·ㅅ’이 바뀌는 특별한 과거 변화를 눈여겨보세요.',
    conjugationType: '과거 축약·르불규칙·ㅅ불규칙 (-았어요 ★)',
  },
  unit10: {
    tipTitle: '해볼쌤 팁 | -었어요 ★',
    detectiveLines: [
      '과거 일! ‘다’ 앞 글자를 봐!',
      'ㅏ, ㅗ 없어? 그럼 [었어요]!',
      '모음이 합쳐지거나 ‘ㅡ’·받침이 변신해!',
      '‘까맣다→까맸어요’처럼 ‘ㅎ’은 특별 변신! ★',
    ],
    tipRule: '과거형 ‘-았/었어요’를 만날 때 모음 축약·‘ㅡ’ 탈락·받침 ‘ㅎ·ㅂ’ 변신이 일어나요.',
    tipExamples: '그리다 → 그렸어요 (모음 축약) / 까맣다 → 까맸어요 (ㅎ 불규칙) / 춥다 → 추웠어요 (ㅂ 불규칙)',
    tipNote: '줄어들거나 모양이 바뀐 보라색 부분을 입으로 소리 내어 익혀 보세요.',
    conjugationType: '과거 축약·ㅎ불규칙·ㅡ탈락·ㅂ불규칙 (-었어요 ★)',
  },
  unit11: {
    tipTitle: '해볼쌤 팁 | 안 [용언], 못 [용언]',
    detectiveLines: [
      '하기 싫은 거니? [안]을 앞에 놔!',
      '어쩔 수 없는 거니? [못]을 앞에 놔!!',
    ],
    tipRule: '내 의지로 하지 않을 때는 ‘안 + [용언]’, 능력·상황상 못 할 때는 ‘못 + [용언]’을 써요.',
    tipExamples: '남기다 → 안 남겨요(의지) / 던지다 → 못 던져요(능력) / 참다 → 못 참아요(상황)',
    tipNote: '단순 부정(안)과 상황·능력 부정(못)의 차이를 구별하여 표현해요.',
    conjugationType: '부정1 (안/못 + 용언)',
  },
  unit12: {
    tipTitle: '해볼쌤 팁 | [명사] 안 해요, [명사] 못 해요',
    detectiveLines: [
      '하기 싫은 거니? OO [안] [해요]',
      '어쩔 수 없는 거니? OO [못] [해요]',
    ],
    tipRule: '‘[명사] + 하다’ 동사는 ‘안/못’이 명사와 ‘해요’ 사이에 들어가요.',
    tipExamples: '게임하다 → 게임 안 해요(의지) / 줄넘기하다 → 줄넘기 못 해요(능력) / 운전하다 → 운전 못 해요(상황)',
    tipNote: '의지 부정은 ‘명사 안 해요’, 능력·상황 부정은 ‘명사 못 해요’로 구분해 말해요.',
    conjugationType: '부정2 ([명사] 안/못 해요)',
  },
  unit13: {
    tipTitle: '해볼쌤 팁 | -고 싶어요',
    detectiveLines: [
      '‘다’의 앞 글자? 안 봐도 돼!',
      '‘하고 싶은 마음’이야?',
      '‘다’ 빼고 모양 그대로,',
      '그럼 [-고 싶어요]를 가져와!!',
    ],
    tipRule: '동사 어간 뒤에 받침 유무에 상관없이 ‘-고 싶어요’를 붙여 바라는 마음을 말해요.',
    tipExamples: '배우다 → 배우고 싶어요 / 만나다 → 만나고 싶어요 / 잘하다 → 잘하고 싶어요',
    tipNote: '내가 하고 싶은 희망이나 소망을 나타낼 때 자주 쓰는 표현이에요.',
    conjugationType: '희망 (-고 싶어요)',
  },
  unit14: {
    tipTitle: '해볼쌤 팁 | -고 있어요',
    detectiveLines: [
      '‘다’의 앞 글자? 안 봐도 돼!',
      '‘지금 하고 있는 중’이야?',
      '‘다’ 빼고 모양 그대로,',
      '그럼 [-고 있어요]를 가져와!!',
    ],
    tipRule: '동사 어간 뒤에 받침 유무에 상관없이 ‘-고 있어요’를 붙여 지금 하는 중임을 말해요.',
    tipExamples: '일하다 → 일하고 있어요 / 짓다 → 짓고 있어요 / 물어보다 → 물어보고 있어요',
    tipNote: '어떤 동작이 바로 지금 진행되고 있을 때 사용해요.',
    conjugationType: '진행 (-고 있어요)',
  },
  unit15: {
    tipTitle: '해볼쌤 팁 | -세요, -으세요',
    detectiveLines: [
      '‘다’ 앞 글자의 받침을 봐!',
      '받침 없으면 [세요]! ‘ㄹ’은 빼고 [세요]!',
      '다른 받침이 있으면 [으세요]를 가져와!!',
      '‘걷다→걸으세요’처럼 받침 변신도 주의해! ★',
    ],
    tipRule: '받침이 없거나 ‘ㄹ’ 받침 탈락이면 ‘-세요’, ‘ㄹ’ 제외 받침이 있으면 ‘-으세요’를 써요.',
    tipExamples: '서다 → 서세요 / 걷다 → 걸으세요 (ㄷ 불규칙) / 풀다 → 푸세요 (‘ㄹ’ 탈락)',
    tipNote: '상대방에게 어떤 행동을 정중하게 요청하거나 안내할 때 써요.',
    conjugationType: '요청·높임 (-(으)세요 · ㄷ불규칙/ㄹ탈락)',
  },
  unit16: {
    tipTitle: '해볼쌤 팁 | -지 마세요',
    detectiveLines: [
      '‘다’의 앞 글자? 안 봐도 돼!',
      '‘하지 말라고 약속’할 땐?',
      '‘다’ 빼고 모양 그대로,',
      '그럼 [-지 마세요]를 가져와!!',
    ],
    tipRule: '동사 어간 뒤에 받침 유무에 상관없이 그대로 ‘-지 마세요’를 붙여요.',
    tipExamples: '뛰다 → 뛰지 마세요 / 떠들다 → 떠들지 마세요 / 버리다 → 버리지 마세요',
    tipNote: '공공장소나 학교에서 위험하거나 하면 안 되는 행동을 정중하게 금지할 때 써요.',
    conjugationType: '금지 (-지 마세요)',
  },
  unit17: {
    tipTitle: '해볼쌤 팁 | -ㄹ 거예요, -을 거예요',
    detectiveLines: [
      '앞으로 할 일! ‘다’ 앞 받침을 봐!',
      '받침 없으면 [ㄹ 거예요]!',
      '‘ㄹ’ 받침은 그대로 두고 [거예요]!',
      '다른 받침 있으면 [을 거예요]를 가져와!!',
    ],
    tipRule: '받침이 없으면 ‘-ㄹ 거예요’, ‘ㄹ’ 받침은 그대로 ‘거예요’, 그 외 받침이면 ‘-을 거예요’를 써요.',
    tipExamples: '가져오다 → 가져올 거예요 / 살다 → 살 거예요 (‘ㄹ’ 유지) / 놓다 → 놓을 거예요',
    tipNote: '앞으로 할 계획이나 미래에 일어날 일을 말할 때 사용해요.',
    conjugationType: '미래·계획 (-(으)ㄹ 거예요 · ㄹ유지)',
  },
  unit18: {
    tipTitle: '해볼쌤 팁 | -아 주세요, -어 주세요, -해 주세요',
    detectiveLines: [
      '‘다’ 앞 글자를 봐! (부탁할 때)',
      'ㅏ, ㅗ 있어? [아 주세요]! 없어? [어 주세요]!',
      '‘하다’는 [해 주세요]를 가져와!!',
      '모음이 줄거나 ‘ㅡ’가 빠지기도 해! ★',
    ],
    tipRule: '어간 끝 모음이 ‘ㅏ, ㅗ’면 ‘-아 주세요’, 아니면 ‘-어 주세요’, ‘하다’는 ‘-해 주세요’를 써요.',
    tipExamples: '기다리다 → 기다려 주세요 (모음 축약) / 깎다 → 깎아 주세요 / 끄다 → 꺼 주세요 (‘ㅡ’ 탈락)',
    tipNote: '다른 사람에게 어떤 행동을 해 달라고 공손하게 부탁하거나 도움을 요청할 때 써요.',
    conjugationType: '부탁 (-아/어/해 주세요 · ㅡ탈락/축약)',
  },
  unit19: {
    tipTitle: '해볼쌤 팁 | -아도 돼요?, -어도 돼요?, -해도 돼요?',
    detectiveLines: [
      '‘다’ 앞 글자를 봐! (허락을 물을 때)',
      'ㅏ, ㅗ 있어? [아도 돼요?] 없어? [어도 돼요?]',
      '‘하다’는 [해도 돼요?]를 가져와!!',
      '같은 ‘ㅏ’가 겹치거나 모음이 줄기도 해! ★',
    ],
    tipRule: '어간 끝 모음이 ‘ㅏ, ㅗ’면 ‘-아도 돼요?’, 아니면 ‘-어도 돼요?’, ‘하다’는 ‘-해도 돼요?’로 허락을 구해요.',
    tipExamples: '들어가다 → 들어가도 돼요? / 빌리다 → 빌려도 돼요? (모음 축약) / 움직이다 → 움직여도 돼요? (모음 축약)',
    tipNote: '어떤 행동을 해도 괜찮은지 상대방에게 공손하게 허락을 물어볼 때 사용해요.',
    conjugationType: '허락 (-아/어/해도 돼요? · 모음축약)',
  },
  unit20: {
    tipTitle: '해볼쌤 팁 | -아야 돼요, -어야 돼요, -해야 돼요',
    detectiveLines: [
      '‘다’ 앞 글자를 봐! (꼭 해야 할 때)',
      'ㅏ, ㅗ 있어? [아야 돼요]! 없어? [어야 돼요]!',
      '‘하다’는 [해야 돼요]를 가져와!!',
      '‘르’는 앞 모음 확인! 모음 변신도 주의해! ★',
    ],
    tipRule: '어간 끝 모음이 ‘ㅏ, ㅗ’면 ‘-아야 돼요’, 아니면 ‘-어야 돼요’, ‘하다’는 ‘-해야 돼요’를 써요.',
    tipExamples: '조심하다 → 조심해야 돼요 / 지키다 → 지켜야 돼요 (모음 축약) / 바르다 → 발라야 돼요 (르 불규칙)',
    tipNote: '학교와 생활에서 꼭 해야 하는 일이나 지켜야 할 규칙·의무를 말할 때 써요.',
    conjugationType: '의무 (-아야/어야/해야 돼요 · 르불규칙/모음축약)',
  },
  unit21: {
    tipTitle: '해볼쌤 팁 | -ㄹ(을) 수 있어요, -ㄹ(을) 수 없어요',
    detectiveLines: [
      '‘다’ 앞 받침을 봐! (할 수 있니?)',
      '받침 없으면 [ㄹ 수 있어요]! (‘ㄹ’은 그대로!)',
      '다른 받침 있으면 [을 수 있어요]를 가져와!!',
      '못 할 땐 [없어요]로 바꿔!!',
    ],
    tipRule: '받침이 없으면 ‘-ㄹ 수 있어요’, ‘ㄹ’ 받침은 그대로 ‘수 있어요’, 그 외 받침이면 ‘-을 수 있어요’를 써요.',
    tipExamples: '건너다 → 건널 수 있어요 / 날다 → 날 수 있어요 (‘ㄹ’ 유지) / 밟다 → 밟을 수 없어요',
    tipNote: '어떤 일을 할 수 있는 능력·가능성은 ‘있어요’, 할 수 없을 때는 ‘없어요’를 써요.',
    conjugationType: '능력·가능 (-(으)ㄹ 수 있어요/없어요)',
  },
  unit22: {
    tipTitle: '해볼쌤 팁 | -ㄹ까요?, -을까요?',
    detectiveLines: [
      '함께 하자고 물을 때! ‘다’ 앞 받침을 봐!',
      '받침 없으면 [ㄹ까요?]!',
      '‘ㄹ’ 받침은 그대로 두고 [까요?]!',
      '다른 받침 있으면 [을까요?]를 가져와!!',
    ],
    tipRule: '받침이 없으면 ‘-ㄹ까요?’, ‘ㄹ’ 받침은 그대로 ‘까요?’, 그 외 받침이면 ‘-을까요?’를 써요.',
    tipExamples: '나누다 → 나눌까요? / 더하다 → 더할까요? / 빼다 → 뺄까요?',
    tipNote: '상대방에게 함께 하자고 제안하거나 의견을 정중하게 물어볼 때 사용해요.',
    conjugationType: '제안·의문 (-(으)ㄹ까요?)',
  },
  unit23: {
    tipTitle: '해볼쌤 팁 | -고',
    detectiveLines: [
      '‘다’ 앞의 받침? 안 봐도 돼!',
      '두 행동을 차례로 잇거나 나열할 땐?',
      '‘다’ 빼고 모양 그대로,',
      '뒤에 [-고]를 붙여!!',
    ],
    tipRule: '받침이나 모음에 상관없이 어간 뒤에 그대로 ‘-고’를 붙여 연결해요.',
    tipExamples: '세수하다 → 세수하고 / 펴다 → 펴고 / 챙기다 → 챙기고',
    tipNote: '앞 행동을 한 뒤 다음 행동을 이어서 하거나, 여러 가지를 나열할 때 써요.',
    conjugationType: '연결·나열 (-고)',
  },
  unit24: {
    tipTitle: '해볼쌤 팁 | -지만',
    detectiveLines: [
      '‘다’ 앞의 받침? 안 봐도 돼!',
      '앞뒤 내용이 서로 반대될 땐?',
      '‘ㅂ’·‘ㄹ’ 받침도 변신 없이 ‘다’만 빼고,',
      '모양 그대로 [-지만]을 붙여!!',
    ],
    tipRule: '받침이나 모음 종류에 관계없이 어간 모양 그대로 ‘-지만’을 붙여요.',
    tipExamples: '어렵다 → 어렵지만 / 무겁다 → 무겁지만 / 멀다 → 멀지만 (변화 없음)',
    tipNote: '앞의 내용과 반대되거나 다른 사실을 서로 대조하여 연결할 때 사용해요.',
    conjugationType: '연결·대조 (-지만)',
  },
  unit25: {
    tipTitle: '해볼쌤 팁 | -아서, -어서, -해서',
    detectiveLines: [
      '이유를 말할 때! ‘다’ 앞 글자를 봐!',
      'ㅏ, ㅗ 있어? [아서]! 없어? [어서]! (‘하다’→[해서])',
      '‘ㅡ’ 탈락·‘르’는 앞 글자 모음을 확인해!',
      '받침이나 모음이 살짝 변신하기도 해! ★',
    ],
    tipRule: '어간 끝 모음이 ‘ㅏ, ㅗ’면 ‘-아서’, 아니면 ‘-어서’, ‘하다’는 ‘-해서’로 이유를 말해요.',
    tipExamples: '배고프다 → 배고파서 (‘ㅡ’ 탈락) / 덥다 → 더워서 (ㅂ 불규칙) / 빠르다 → 빨라서 (르 불규칙)',
    tipNote: '앞의 내용이 뒤의 일에 대한 이유나 원인일 때 자연스럽게 이어 주는 표현이에요.',
    conjugationType: '이유 (-아서/어서/해서 · ㅡ탈락/ㅂ불규칙/르불규칙)',
  },
  unit26: {
    tipTitle: '해볼쌤 팁 | -면, -으면',
    detectiveLines: [
      '조건을 말할 때! ‘다’ 앞 받침을 봐!',
      '받침 없거나 ‘ㄹ’ 받침이면 [면]!',
      '다른 받침 있으면 [으면]을 가져와!!',
      '‘그렇다→그러면’처럼 ‘ㅎ’은 빠지기도 해! ★',
    ],
    tipRule: '받침이 없거나 ‘ㄹ’ 받침이면 ‘-면’, 그 외 받침이면 ‘-으면’을 써요. (‘그렇다’는 ㅎ·으 탈락!)',
    tipExamples: '그렇다 → 그러면 (ㅎ 불규칙) / 힘들다 → 힘들면 (‘ㄹ’ 유지) / 작다 → 작으면',
    tipNote: '어떤 조건이나 상황이 되었을 때 뒤의 일이나 행동이 이어짐을 말할 때 써요.',
    conjugationType: '조건 (-(으)면 · ㅎ불규칙)',
  },
  unit27: {
    tipTitle: '해볼쌤 팁 | -ㄹ 때, -을 때',
    detectiveLines: [
      '때나 순간을 말할 때! ‘다’ 앞 받침을 봐!',
      '받침 없으면 [ㄹ 때]!',
      '‘ㄹ’ 받침은 그대로 두고 [때]!',
      '다른 받침 있으면 [을 때]를 가져와!!',
    ],
    tipRule: '받침이 없으면 ‘-ㄹ 때’, ‘ㄹ’ 받침은 그대로 ‘때’, 그 외 받침이면 ‘-을 때’를 써요.',
    tipExamples: '발표하다 → 발표할 때 / 졸리다 → 졸릴 때 / 벗다 → 벗을 때',
    tipNote: '어떤 행동이나 상태가 일어나는 특정 시간이나 순간을 나타낼 때 사용해요.',
    conjugationType: '시간 (-(으)ㄹ 때)',
  },
  unit28: {
    tipTitle: '해볼쌤 팁 | -러(으러) 가요, -러(으러) 와요',
    detectiveLines: [
      '어떤 일을 하러 가거나 올 때!',
      '받침 없거나 ‘ㄹ’? [러 가요/와요]!',
      '‘ㄹ’ 제외 받침이 있으면?',
      '[으러 가요/와요]를 가져와!!',
    ],
    tipRule: '받침이 없거나 ‘ㄹ’ 받침이면 ‘-러 가요/와요’, ‘ㄹ’ 제외 받침이면 ‘-으러 가요/와요’를 써요.',
    tipExamples: '구경하다 → 구경하러 가요 / 반납하다 → 반납하러 와요 / 심다 → 심으러 가요',
    tipNote: '어떤 행동을 하려는 목적을 가지고 다른 장소로 가거나 올 때 사용해요.',
    conjugationType: '목적 (-(으)러 가요/와요)',
  },
  unit29: {
    tipTitle: '해볼쌤 팁 | -기 전에, -ㄴ 후에, -은 후에',
    detectiveLines: [
      '행동의 순서를 말할 때!',
      '하기 앞서서는 ‘다’ 빼고 [-기 전에]!',
      '마치고 나선 받침 X·‘ㄹ’ 탈락 → [-ㄴ 후에]!',
      '다른 받침 있으면 [-은 후에]를 가져와!!',
    ],
    tipRule: '먼저 하는 일 앞에는 ‘-기 전에’, 마친 뒤에는 받침 없거나 ‘ㄹ’ 탈락이면 ‘-ㄴ 후에’, 그 외 받침이면 ‘-은 후에’를 써요.',
    tipExamples: '양치하다 → 양치하기 전에 / 모으다 → 모은 후에 (받침 X → ‘-ㄴ’) / 섞다 → 섞은 후에',
    tipNote: '두 가지 이상의 행동이 일어나는 앞뒤 시간 순서를 분명하게 연결해 말할 때 써요.',
    conjugationType: '순서 (-기 전에 / -(으)ㄴ 후에)',
  },
  unit30: {
    tipTitle: '해볼쌤 팁 | -아 봤어요, -어 봤어요, -해 봤어요',
    detectiveLines: [
      '해 본 경험! ‘다’ 앞 글자를 봐!',
      'ㅏ, ㅗ 있어? [아 봤어요]! 없어? [어 봤어요]!',
      '‘하다’는 [해 봤어요]를 가져와!!',
      '모음 축약·‘묻다→물어’ 변신도 주의해! ★',
    ],
    tipRule: '어간 끝 모음이 ‘ㅏ, ㅗ’면 ‘-아 봤어요’, 아니면 ‘-어 봤어요’, ‘하다’는 ‘-해 봤어요’를 써요.',
    tipExamples: '안다 → 안아 봤어요 / 춤추다 → 춤춰 봤어요 (모음 축약) / 묻다 → 물어봤어요 (ㄷ 불규칙·한 단어)',
    tipNote: '과거에 어떤 일을 직접 시도하거나 경험해 본 적이 있음을 말할 때 써요.',
    conjugationType: '경험 (-아/어/해 봤어요 · 모음축약/ㄷ불규칙)',
  },
};

export const PARTICLE_UNIT_TEXT_GUIDES: Partial<Record<ParticleUnitId, UnitGrammarTextGuide>> = {
  unit1: {
    tipTitle: '해볼쌤 팁 | -은, -는',
    detectiveLines: [
      '끝 글자를 봐!',
      '받침 있어? 그럼 [은]을 가져와!',
      '받침 없어? 그럼 [는]을 가져와!',
      '※ 주제·대조·강조의 뜻이 있어.',
    ],
    tipRule: '명사의 끝음절에 받침이 있으면 ‘-은’을, 없으면 ‘-는’을 붙여요.',
    tipExamples: '받침 O → 동생은, 받침 X → 나는',
    tipNote: '‘은1’은 주제를 나타내거나 대조 및 강조의 뜻을 나타내는 보조사이다. 주격조사 ‘이’와 보조사 ‘은’을 헷갈리는 것은 ‘은’이 주어 자리에 자주 나타나기 때문이다. 그러나 ‘은’은 목적어, 부사어 자리에도 온다. -국립국어원 / 4단원에서 주격조사 ‘이’를 더 자세히 배워요.',
  },
  unit2: {
    tipTitle: '해볼쌤 팁 | -이에요, -예요',
    detectiveLines: [
      '명사 마지막 글자의 끝을 봐!',
      '받침이 있어? 그럼 [이에요]를 가져와!',
      '받침이 없어? 그럼 [예요]를 가져와!',
      '※ (의자예요 ○ / 의자에요 ×)',
    ],
    tipRule: '사람이나 사물이 무엇인지 나타낼 때, 명사 끝 받침이 있으면 ‘-이에요’, 없으면 ‘-예요’를 붙여요.',
    tipExamples: '받침 O → 학생이에요, 연필이에요 / 받침 X → 의자예요, 지우개예요 (의자예요 ○ / 의자에요 ×)',
    tipNote: '기본형은 ‘-이다’가 변신한 것이며(학생이다 → 학생이에요), 받침이 없는 말 뒤에 ‘예요’ 대신 ‘에요’로 쓰지 않게 주의하세요.',
  },
  unit4: {
    tipTitle: '해볼쌤 팁 | -이, -가',
    detectiveLines: [
      '명사 마지막 글자의 끝을 봐!',
      '받침이 있어? 그럼 [이]를 가져와!',
      '받침이 없어? 그럼 [가]를 가져와!',
      '※ 누가·무엇이 그러는지 알려 줘!',
    ],
    tipRule: '어떤 일의 주인공이나 대상이 있음을 말할 때, 받침이 있으면 ‘-이’, 받침이 없으면 ‘-가’를 붙여요.',
    tipExamples: '받침 O → 물이, 책이, 약이 / 받침 X → 배가, 비누가',
    tipNote: '‘물이 있어요’, ‘배가 아파요’처럼 학교와 생활 속에서 필요한 물건이나 상태를 말할 때 자주 써요.',
  },
  unit5: {
    tipTitle: '해볼쌤 팁 | 이/가 ★ 변화형 (내가·네가·제가·누가·이게)',
    detectiveLines: [
      '‘나·너·저·누구·이것’ 뒤에 [이/가]가 올 때를 봐!',
      '‘나·너·저·누구+가’ → [내가·네가·제가·누가]로 변신해!',
      '‘이것+이’는 말할 때 줄여서 [이게]를 가져와!',
      '※ ★ ‘나가·너가·저가·누구가’는 안 돼!',
    ],
    tipRule: '‘나, 너, 저, 누구’ 뒤에 주격 조사 ‘-가’가 오면 앞말이 바뀌고, ‘이것+이’는 줄어서 ‘이게’가 돼요.',
    tipExamples: '나+가 → 내가 / 너+가 → 네가 / 저+가 → 제가 / 누구+가 → 누가 / 이것+이 → 이게',
    tipNote: '‘나가, 너가, 저가, 누구가’가 되지 않도록 변화형 5가지를 소리 내어 입에 붙여 익혀 보세요.',
  },
  unit6: {
    tipTitle: '해볼쌤 팁 | -을, -를',
    detectiveLines: [
      '명사 마지막 글자의 끝을 봐!',
      '받침이 있어? 그럼 [을]을 가져와!',
      '받침이 없어? 그럼 [를]을 가져와!',
      '※ 말할 땐 ‘무엇을 → 뭐를·뭘’로 줄여 써!',
    ],
    tipRule: '어떤 행동의 대상(목적어)을 나타낼 때, 받침이 있으면 ‘-을’, 없으면 ‘-를’을 붙여요.',
    tipExamples: '받침 O → 밥을, 손을, 무엇을 / 받침 X → 우유를, 사과를',
    tipNote: '‘무엇을’은 말할 때 줄여서 ‘뭐를’이나 ‘뭘’로도 자주 써요. (예: 무엇을 먹어요? → 뭐를 먹어요?)',
  },
  unit8: {
    tipTitle: '해볼쌤 팁 | -에',
    detectiveLines: [
      '어디에 있거나 가는지, 언제인지 봐!',
      '받침이 있어도 [에]를 가져와!',
      '받침이 없어도 [에]를 가져와!',
      '※ 있는 곳·가는 곳·때(아침·점심)에 써! (오늘·내일·어제엔 ×)',
    ],
    tipRule: '사람이나 물건이 있는 곳, 가는 곳, 또는 시간을 말할 때 받침과 상관없이 명사 뒤에 ‘-에’를 붙여요. (단, 오늘·내일·어제·지금 뒤에는 쓰지 않아요)',
    tipExamples: '장소·질문 → 여기에, 집에, 어디에 / 시간 → 아침에, 점심에',
    tipNote: '‘여기에 있어요’, ‘집에 가요’, ‘어디에 가요?’처럼 어디에 있는지, 어디로 가는지, 언제인지 함께 말해 보세요.',
  },
  unit9: {
    tipTitle: '해볼쌤 팁 | -에서',
    detectiveLines: [
      '어디에서 행동하는지, 어디에서 왔는지 봐!',
      '받침이 있어도 [에서]를 가져와!',
      '받침이 없어도 [에서]를 가져와!',
      '※ 행동 장소와 ‘어느 나라에서 왔어요?’(출신)에 써!',
    ],
    tipRule: '어떤 행동이 일어나는 장소나 출발점·출신을 나타낼 때 받침과 상관없이 명사 뒤에 ‘-에서’를 붙여요.',
    tipExamples: '교실에서 공부해요 / 운동장에서 놀아요 / 어느 나라에서 왔어요?',
    tipNote: '‘어디에 있어요(위치)’는 ‘-에’, ‘어디에서 공부해요·어느 나라에서 왔어요(행동·출신)’는 ‘-에서’를 써요.',
  },
  unit10: {
    tipTitle: '해볼쌤 팁 | -도',
    detectiveLines: [
      '앞에 말한 것에 “역시·같이”를 더해 봐!',
      '받침이 있어도 [도]를 가져와!',
      '받침이 없어도 [도]를 가져와!',
      '※ ‘은/는, 이/가, 을/를’ 자리에 [도]가 쏙 들어가!',
    ],
    tipRule: '이미 이야기한 것에 다른 대상을 똑같이 더하거나 보탤 때 받침과 상관없이 ‘-도’를 붙여요.',
    tipExamples: '친구도 같이 가요 / 물도 주세요 / 우산도 있어요 (친구는도 × → 친구도 ○)',
    tipNote: '‘은/는, 이/가, 을/를’ 뒤에 붙이지 않고 그 자리에 바로 ‘-도’를 바꿔 넣어요.',
  },
  unit12: {
    tipTitle: '해볼쌤 팁 | -와, -과, -하고, -이랑, -랑',
    detectiveLines: [
      '명사 마지막 글자의 끝을 봐!',
      '받침 있어? [과 · 이랑] / 없어? [와 · 랑]',
      '받침 상관없이 두루 붙이려면 [하고]를 가져와!',
      '※ 둘 이상을 나열하거나 함께할 때 써!',
    ],
    tipRule: '둘 이상의 명사를 나열하거나 함께 행동하는 사람을 나타낼 때 ‘-와/-과’, ‘-하고’, ‘-이랑/-랑’을 써요.',
    tipExamples: '받침 O → 책과, 연필이랑 / 받침 X → 우유와, 친구랑 / 받침 무관 → 엄마하고',
    tipNote: '‘-와/-과’는 글과 말에서 두루 쓰고, 대화에서는 ‘-하고’, ‘-이랑/-랑’을 더 자주 써요.',
  },
  unit13: {
    tipTitle: '해볼쌤 팁 | -으로, -로',
    detectiveLines: [
      '명사 마지막 글자의 끝을 봐!',
      '‘ㄹ’ 빼고 받침이 있어? 그럼 [으로]를 가져와!',
      '받침이 없거나 ‘ㄹ’ 받침? 그럼 [로]를 가져와!',
      '※ ‘연필로’처럼 ‘ㄹ’ 받침 뒤엔 꼭 [로]야!',
    ],
    tipRule: '가는 방향이나 수단·도구를 나타낼 때, ‘ㄹ’ 제외 받침이 있으면 ‘-으로’, 받침이 없거나 ‘ㄹ’ 받침이면 ‘-로’를 써요.',
    tipExamples: '받침 O → 운동장으로, 숟가락으로 / 받침 X·ㄹ 받침 → 학교로, 버스로, 연필로',
    tipNote: '‘연필로 써요’, ‘학교로 가요’처럼 끝 받침이 ‘ㄹ’일 때는 ‘으로’가 아니라 ‘-로’를 붙이는 점에 주의하세요.',
  },
  unit14: {
    tipTitle: '해볼쌤 팁 | -에게, -한테',
    detectiveLines: [
      '사람이나 동물에게 말하거나 줄 때를 봐!',
      '받침이 있어도 [에게 / 한테]를 가져와!',
      '받침이 없어도 [에게 / 한테]를 가져와!',
      '※ ‘에게’는 글·말, ‘한테’는 말할 때! 어른껜 ‘께’를 써!',
    ],
    tipRule: '말하거나 물건을 주는 행동의 대상(사람·동물)을 나타낼 때 받침과 상관없이 ‘-에게’나 ‘-한테’를 써요.',
    tipExamples: '글·말 → 짝꿍에게, 친구에게 / 말할 때 → 동생한테, 우리한테, 누구한테',
    tipNote: '선생님이나 부모님처럼 높여야 하는 어른께 말씀드릴 때는 ‘선생님께 드려요’처럼 ‘-께’를 써요.',
  },
  unit16: {
    tipTitle: '해볼쌤 팁 | -부터, -까지',
    detectiveLines: [
      '시간이나 순서의 시작과 끝을 봐!',
      '시작할 땐 받침 상관없이 [부터]를 가져와!',
      '끝나는 시간·도착점·순서엔 [까지]를 가져와!',
      '※ ‘아침부터 저녁까지’처럼 짝꿍으로 잘 써!',
    ],
    tipRule: '시간이나 순서가 시작되는 지점에는 ‘-부터’, 끝이나 도착점에는 ‘-까지’를 받침과 상관없이 붙여요.',
    tipExamples: '시작 → 아침부터, 언제부터 / 끝·범위 → 저녁까지, 몇 시까지, 몇 쪽까지',
    tipNote: '시간은 ‘아침부터 저녁까지’, 장소 출발점은 ‘집에서 학교까지’처럼 시작과 끝을 짝지어 쓰면 아주 자연스러워요.',
  },
  unit17: {
    tipTitle: '해볼쌤 팁 | -이나, -나',
    detectiveLines: [
      '명사 마지막 글자의 끝을 봐!',
      '받침이 있어? 그럼 [이나]를 가져와!',
      '받침이 없어? 그럼 [나]를 가져와!',
      '※ 여러 개 중에서 하나를 고를 때(선택) 써!',
    ],
    tipRule: '둘 이상의 대상 중 하나를 선택할 때, 명사 끝 받침이 있으면 ‘-이나’, 없으면 ‘-나’를 붙여요.',
    tipExamples: '받침 O → 빵이나, 물이나, 책이나 / 받침 X → 사과나, 버스나',
    tipNote: '‘빵이나 밥을 먹어요’처럼 여러 가지 중에서 하나를 고르거나 가볍게 권유할 때 자주 써요.',
  },
  unit18: {
    tipTitle: '해볼쌤 팁 | -마다 (접미사 -씩)',
    detectiveLines: [
      '빠짐없이 반복되거나 나누는 말을 봐!',
      '매번 반복될 땐 받침 상관없이 [마다]를 가져와!',
      '수량을 나누어 말할 땐 [-씩]을 붙여 봐!',
      '※ ‘날마다(=매일)’, ‘하나씩·조금씩’처럼 써!',
    ],
    tipRule: '일정한 시간·대상이 빠짐없이 반복됨은 ‘-마다’, 수량을 나누어 거듭함은 접미사 ‘-씩’으로 나타내요.',
    tipExamples: '조사 -마다 → 날마다(=매일), 아침마다, 사람마다 / 접미사 -씩 → 하나씩, 두 개씩, 하루씩, 조금씩',
    tipNote: '접미사 ‘-씩’은 명사·수사·부사 뒤에 붙어 ‘하루마다 한 번씩’처럼 같은 분량이 반복·분배됨을 뜻해요.',
  },
  unit20: {
    tipTitle: '해볼쌤 팁 | -만',
    detectiveLines: [
      '다른 것은 빼고 딱 하나만 고를 때를 봐!',
      '받침이 있어도 [만]을 가져와!',
      '받침이 없어도 [만]을 가져와!',
      '※ ‘은/는, 이/가, 을/를’ 자리에 [만]을 바로 써!',
    ],
    tipRule: '다른 것은 제외하고 그것 하나뿐임을 나타낼 때 받침과 상관없이 ‘-만’을 붙여요.',
    tipExamples: '물만 마셔요 / 나만 알아요 / 사탕을 하나만 먹어요',
    tipNote: '‘은/는, 이/가, 을/를’ 자리에 ‘-만’을 바로 넣어 말하면 뜻이 또렷해져요.',
  },
  unit21: {
    tipTitle: '해볼쌤 팁 | -밖에 ★ (밖에 + 없어요/안~)',
    detectiveLines: [
      '뒤에 ‘없어요·안~’ 부정 말이 오는지 봐!',
      '받침 있든 없든 [밖에]를 가져와!',
      '뒤 문장 끝엔 꼭 [없어요 / 안 ~]가 와!',
      '※ ★ (하나밖에 있어요 × / 하나밖에 없어요 ○)',
    ],
    tipRule: '‘그것뿐이고 더 이상 없다’는 뜻으로, ‘-밖에’ 뒤에는 반드시 부정 표현(없어요·안 ~)이 와요.',
    tipExamples: '하나밖에 없어요 ○ / 빵밖에 안 먹어요 ○ / (주스밖에 있어요 × → 주스만 있어요 ○)',
    tipNote: '긍정 문장에는 ‘-만’, 부정 문장에는 ‘-밖에’가 짝꿍이며, 조사 ‘-밖에’는 앞말에 꼭 붙여 써요. (비교: 집 밖에)',
  },
  unit22: {
    tipTitle: '해볼쌤 팁 | -보다',
    detectiveLines: [
      '두 대상을 나란히 비교하는 기준을 봐!',
      '받침이 있어도 [보다]를 가져와!',
      '받침이 없어도 [보다]를 가져와!',
      '※ 비교하는 기준 명사 바로 뒤에 [보다]를 붙여!',
    ],
    tipRule: '두 대상의 크기·속도·날씨 등을 견줄 때 비교의 기준이 되는 명사 뒤에 ‘-보다’를 붙여요.',
    tipExamples: '동생이 형보다 빨라요 / 오늘이 어제보다 따뜻해요 / 누구보다 빨라요',
    tipNote: '‘수박이 사과보다 커요’처럼 먼저 말한 주어와 ‘명사+보다’가 서로 비교돼요.',
  },
  unit24: {
    tipTitle: '해볼쌤 팁 | -처럼, -같이',
    detectiveLines: [
      '무엇과 모양·모습이 비슷한지 봐!',
      '받침이 있어도 [처럼 / 같이]를 가져와!',
      '받침이 없어도 [처럼 / 같이]를 가져와!',
      '※ ‘토끼같이, 구름같이, 별처럼’ 비유 조사일 땐 꼭 붙여 써!',
    ],
    tipRule: '어떤 대상과 모양·성질·행동이 닮았음을 비유할 때 받침과 상관없이 ‘-처럼, -같이’를 붙여요.',
    tipExamples: '토끼같이 껑충 뛰어요 / 구름같이 하얘요 / 별처럼 반짝여요',
    tipNote: '비유의 뜻을 나타내는 조사 ‘-처럼, -같이’는 앞 명사에 꼭 붙여 쓰며, ‘같이 가다(함께)’일 때는 띄어 써요.',
  },
  unit25: {
    tipTitle: '해볼쌤 팁 | -의 ★ (내·네·제)',
    detectiveLines: [
      '누구의 물건인지 앞말의 끝을 봐!',
      '일반 명사엔 [의] (발음은 [에]로도 해)!',
      '‘나·너·저+의’는 줄여서 [내·네·제]로 변신해!',
      '※ ★ ‘나의 연필 → 내 연필’, ‘저의 우산 → 제 우산’!',
    ],
    tipRule: '앞 명사가 뒤 명사의 주인·소속임을 나타낼 때 ‘-의’를 쓰고, ‘나·너·저’는 ‘내·네·제’로 줄어들어요.',
    tipExamples: '친구의 가방 / 나+의 → 내 / 너+의 → 네 / 저+의 → 제',
    tipNote: '조사 ‘-의’는 말할 때 [에]로 발음되기도 해요. (예: 친구의 [친구의 / 친구에])',
  },
  unit26: {
    tipTitle: '해볼쌤 팁 | -끼리',
    detectiveLines: [
      '같은 무리의 사람들이 함께 모였는지 봐!',
      '받침이 있어도 [끼리]를 가져와!',
      '받침이 없어도 [끼리]를 가져와!',
      '※ ‘친구끼리, 우리끼리’처럼 무리·함께의 뜻이야!',
    ],
    tipRule: '같은 무리나 비슷한 대상끼리 여럿이 함께 어울림을 나타낼 때 받침과 상관없이 ‘-끼리’를 붙여요.',
    tipExamples: '친구끼리 놀아요 / 우리끼리 이야기해요 / 남자끼리 · 여자끼리 · 학생끼리',
    tipNote: '혼자 쓰는 것이 아니라 ‘우리·친구·학생’처럼 여럿을 뜻하는 말 뒤에 붙어 ‘그들만의 모임’을 나타내요.',
  },
  unit28: {
    tipTitle: '해볼쌤 팁 | -께서, -께',
    detectiveLines: [
      '높여야 할 어른이 주어인지 대상인지 봐!',
      '어른이 행동할 땐(주어) [께서]를 가져와!',
      '어른에게 말하거나 드릴 땐(대상) [께]를 가져와!',
      '※ 어른 뒤엔 ‘이/가 → 께서’, ‘에게/한테 → 께’야!',
    ],
    tipRule: '어른을 높여 말할 때 주어 ‘이/가’ 대신 ‘-께서’, 행동 대상 ‘에게/한테’ 대신 ‘-께’를 써요.',
    tipExamples: '어른 주어 → 할머니께서 웃으세요 / 어른 대상 → 부모님께 인사해요',
    tipNote: '‘께서’가 올 때는 뒤의 동사도 ‘웃으세요, 말씀하세요’처럼 높임말로 짝을 맞춰요.',
  },
  unit29: {
    tipTitle: '해볼쌤 팁 | -아, -야',
    detectiveLines: [
      '부르는 이름 마지막 글자의 끝을 봐!',
      '받침이 있어? 그럼 [아]를 가져와!',
      '받침이 없어? 그럼 [야]를 가져와!',
      '※ 친구·동생·동물을 부를 때 써! (어른껜 쓰지 않아!)',
    ],
    tipRule: '친구나 동생, 동물 등을 다정하게 부를 때 이름 끝 받침이 있으면 ‘-아’, 없으면 ‘-야’를 붙여요.',
    tipExamples: '받침 O → 수진아, 동생아 / 받침 X → 민수야, 강아지야, 친구야',
    tipNote: '이름 뒤에는 쉼표(,)를 찍고, 선생님이나 어른을 부를 때는 ‘선생님!’처럼 ‘아/야’를 붙이지 않아요.',
  },
};

export interface CurriculumCsvRow {
  area: string;
  unit: string;
  subType: string;
  indexNo: string;
  korean: string;
  formOrRomaja: string;
  ruleOrHint: string;
  exampleOrSituation: string;
  tipOrDetective: string;
  en: string;
  vi: string;
  bn: string;
  zh: string;
  ru: string;
  ja: string;
  mn: string;
}

const escapeCsvCell = (value: string | undefined | null): string => {
  const safe = (value ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (/[",\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
};

const getVerbItemsSummary = (unit: VerbUnitType) => {
  return VERB_CARDS_BY_UNIT[unit] || [];
};

const getParticleRowSummary = (row: (typeof PARTICLE_ROWS_BY_UNIT)[ParticleUnitId][number]) => {
  return row.blocks
    .map((b) => b.segments.map((s) => s.text).join(''))
    .join(' + ');
};

export function extractAllCurriculumRows(scope: BackupScope = 'all'): CurriculumCsvRow[] {
  const rows: CurriculumCsvRow[] = [];

  // 1. 한글 영역
  if (scope === 'all' || scope === 'hangeul') {
    // 1-1. 자음 14자 / 모음 22자 표
    CONSONANTS_DATA.forEach((pair, idx) => {
      [pair.left, pair.right].forEach((c, sideIdx) => {
        rows.push({
          area: '한글',
          unit: '자음 일람표 (14자)',
          subType: '기본 자음',
          indexNo: `${idx * 2 + sideIdx + 1}`,
          korean: `${c.char} (${c.name})`,
          formOrRomaja: CONSONANT_ROMAJA_MAP[c.char] || '',
          ruleOrHint: '기본 자음 음가·이름',
          exampleOrSituation: '',
          tipOrDetective: '',
          en: '',
          vi: '',
          bn: '',
          zh: '',
          ru: '',
          ja: '',
          mn: '',
        });
      });
    });

    VOWELS_DATA.forEach((pair, idx) => {
      [pair.left, pair.right]
        .filter((v) => v && v !== '♡')
        .forEach((v, sideIdx) => {
          rows.push({
            area: '한글',
            unit: '모음 일람표 (21자)',
            subType: sideIdx === 0 ? '기본 모음' : '복합 모음',
            indexNo: `${idx * 2 + sideIdx + 1}`,
            korean: v,
            formOrRomaja: VOWEL_ROMAJA_MAP[v] || '',
            ruleOrHint: '모음 음가 표기',
            exampleOrSituation: '',
            tipOrDetective: '',
            en: '',
            vi: '',
            bn: '',
            zh: '',
            ru: '',
            ja: '',
            mn: '',
          });
        });
    });

    // 1-2. HANGEUL_GROUPS (1~12단원 플래시카드 전체)
    HANGEUL_GROUPS.forEach((group) => {
      group.cards.forEach((card, idx) => {
        rows.push({
          area: '한글',
          unit: group.titleKo,
          subType: `${group.badge} (${group.titleEn})`,
          indexNo: `${idx + 1}`,
          korean: card.char,
          formOrRomaja: `${card.name} ${card.romaja}`,
          ruleOrHint: card.combination?.pronunciationNote || '',
          exampleOrSituation: `${card.sampleWord} [${card.sampleWordRomaja}]`,
          tipOrDetective: card.tips?.en || '',
          en: card.meanings?.en || '',
          vi: card.meanings?.vi || '',
          bn: card.meanings?.bn || '',
          zh: card.meanings?.zh || '',
          ru: card.meanings?.ru || '',
          ja: card.meanings?.ja || '',
          mn: card.meanings?.mn || '',
        });
      });
    });

    // 1-3. BASIC_LETTERS_DATA (기본글자 21쪽)
    BASIC_LETTERS_DATA.forEach((page) => {
      const combos = page.cards.map((c) => `${c.consonant}(${c.consonantName})+${c.vowel}=${c.syllable}`).join(' / ');
      rows.push({
        area: '한글',
        unit: `기본글자 ${page.circledNumber} [${page.vowel}]`,
        subType: `모음 결합 (${page.combinationType})`,
        indexNo: `${page.pageNumber}`,
        korean: page.wordCard.word,
        formOrRomaja: `${page.wordCard.syllables.join('-')} (${page.vowelComponents ? page.vowelComponents.join('+') : page.vowel})`,
        ruleOrHint: combos,
        exampleOrSituation: page.wordCard.description,
        tipOrDetective: '',
        en: page.wordCard.englishMeaning,
        vi: '',
        bn: '',
        zh: '',
        ru: '',
        ja: '',
        mn: '',
      });
    });

    // 1-4. BATCHIM_PAGES_DATA (받침 15쪽)
    BATCHIM_PAGES_DATA.forEach((page) => {
      const ruleSummary = page.rulePanel
        ? [
            page.rulePanel.title,
            ...page.rulePanel.sections.flatMap((sec) => [
              sec.text || '',
              ...(sec.bullets || []),
              ...(sec.noteBox?.items || []),
            ]),
          ]
            .filter(Boolean)
            .join(' | ')
        : '';

      page.cards.forEach((c, idx) => {
        rows.push({
          area: '한글',
          unit: `받침 ${page.circledNumber} ${page.title}`,
          subType: page.subTitle,
          indexNo: `${page.pageNumber}-${idx + 1}`,
          korean: c.syllable,
          formOrRomaja: `${c.baseSyllable}(${c.baseRomaja}) + ${c.batchim}(${c.batchimName} ${c.batchimRomaja}) = ${c.syllable} ${c.romaja}`,
          ruleOrHint: c.pronunciationNote || '',
          exampleOrSituation: `${page.wordCard.wordLabel} (${page.wordCard.audioWord})${c.writeWords ? ` | 쓰기: ${c.writeWords.join(', ')}` : ''}`,
          tipOrDetective: idx === 0 ? ruleSummary : '',
          en: '',
          vi: '',
          bn: '',
          zh: '',
          ru: '',
          ja: '',
          mn: '',
        });
      });
    });
  }

  // 2. 교실한국어 영역
  if (scope === 'all' || scope === 'classroom') {
    CHAPTER_LIST.forEach((chMeta) => {
      const items = VOCABULARY_DATA.filter((v) => v.ch === chMeta.ch);
      items.forEach((item, idx) => {
        rows.push({
          area: '교실한국어',
          unit: getChapterCircledTitle(chMeta.ch, 'en'),
          subType: `어휘 (${chMeta.theme})`,
          indexNo: `${chMeta.ch}-${idx + 1}`,
          korean: item.ko,
          formOrRomaja: `[${item.romaja}]`,
          ruleOrHint: item.pronunciation || '',
          exampleOrSituation: item.samplePhrase || '',
          tipOrDetective: '',
          en: item.en,
          vi: item.vi,
          bn: item.bn,
          zh: item.zh,
          ru: item.ru,
          ja: item.ja,
          mn: item.mn,
        });
      });
    });

    // 교실 생활 문장 표현
    CLASSROOM_PHRASES.forEach((phrase, idx) => {
      rows.push({
        area: '교실한국어',
        unit: phrase.category === 'student_talk' ? '교실 회화 (학생 표현)' : '교실 회화 (선생님 안내)',
        subType: '생활 문장',
        indexNo: `${idx + 1}`,
        korean: phrase.ko,
        formOrRomaja: phrase.pronounceKo || '',
        ruleOrHint: '',
        exampleOrSituation: phrase.situation,
        tipOrDetective: '',
        en: phrase.en,
        vi: phrase.vi,
        bn: phrase.bn,
        zh: '',
        ru: '',
        ja: '',
        mn: '',
      });
    });

    // 상단 비상 소통 카드
    EMERGENCY_CARDS.forEach((card, idx) => {
      const subTxt = (card.subOptions || [])
        .map((sub) => `${sub.ko} (en:${sub.translations.en} / vi:${sub.translations.vi})`)
        .join(' | ');
      const respTxt = (card.teacherResponses || [])
        .map((r) => `${r.ko} (en:${r.translations.en})`)
        .join(' | ');
      rows.push({
        area: '교실한국어',
        unit: `비상 소통 카드 (${card.titleKo})`,
        subType: '상단 긴급 소통',
        indexNo: `${idx + 1}`,
        korean: card.mainSentenceKo,
        formOrRomaja: card.titleKo,
        ruleOrHint: subTxt,
        exampleOrSituation: respTxt,
        tipOrDetective: '',
        en: card.translations.en,
        vi: card.translations.vi,
        bn: card.translations.bn,
        zh: card.translations.zh,
        ru: card.translations.ru,
        ja: card.translations.ja,
        mn: card.translations.mn,
      });
    });
  }

  // 3. 용언 영역 (1~30단원 전체)
  if (scope === 'all' || scope === 'verb') {
    VERB_UNIT_META.forEach((uMeta) => {
      const guide = VERB_UNIT_TEXT_GUIDES[uMeta.id];
      const cards = getVerbItemsSummary(uMeta.id);
      const detectiveAndTip = `[탐정찬스] ${guide.detectiveLines.join(' ')} | [${guide.tipTitle}] ${guide.tipRule} (예: ${guide.tipExamples}) ${guide.tipNote}`;

      cards.forEach((card, idx) => {
        const formatVerbLang = (l: SupportedLanguage) => {
          const baseM = card.meanings[l] || '';
          const conjM = getVerbConjugatedMeaning(card.id, l) || baseM;
          return conjM && conjM !== baseM ? `${baseM} → ${conjM}` : baseM;
        };
        rows.push({
          area: '용언 활용',
          unit: uMeta.label,
          subType: guide.conjugationType || uMeta.grammar,
          indexNo: `${uMeta.num}-${idx + 1}`,
          korean: card.baseWord,
          formOrRomaja: `${card.stem} + ${card.ending} → ${card.conjugatedWord}`,
          ruleOrHint: '',
          exampleOrSituation: card.sampleSentence,
          tipOrDetective: idx === 0 ? detectiveAndTip : '',
          en: formatVerbLang('en'),
          vi: formatVerbLang('vi'),
          bn: formatVerbLang('bn'),
          zh: formatVerbLang('zh'),
          ru: formatVerbLang('ru'),
          ja: formatVerbLang('ja'),
          mn: formatVerbLang('mn'),
        });
      });
    });
  }

  // 4. 조사 영역 (1~30단원 전체)
  if (scope === 'all' || scope === 'particle') {
    PARTICLE_UNIT_META.forEach((uMeta, uIdx) => {
      const guide = PARTICLE_UNIT_TEXT_GUIDES[uMeta.id];
      const detectiveAndTip = guide
        ? `[탐정찬스] ${guide.detectiveLines.join(' ')} | [${guide.tipTitle}] ${guide.tipRule} (예: ${guide.tipExamples}) ${guide.tipNote}`
        : '';

      if (uMeta.layoutType === 'cols5') {
        const items = PARTICLE_COLS_BY_UNIT[uMeta.id] || [];
        items.forEach((item, idx) => {
          const formatParticleLang = (l: SupportedLanguage) => {
            const baseM = getParticleBaseMeaning(item, l);
            const combM = getParticleCombinedMeaning(item, l);
            return combM && combM !== baseM ? `${baseM} → ${combM}` : baseM;
          };
          rows.push({
            area: '조사 결합',
            unit: `${uMeta.circled} ${uMeta.title}`,
            subType: uMeta.grammar,
            indexNo: `${uIdx + 1}-${idx + 1}`,
            korean: item.baseNoun,
            formOrRomaja: `${item.baseNoun} → ${item.combinedWord}`,
            ruleOrHint: '',
            exampleOrSituation: `${item.sentencePrefix}${item.sentenceHighlight}${item.sentenceSuffix}`,
            tipOrDetective: idx === 0 ? detectiveAndTip : '',
            en: formatParticleLang('en'),
            vi: formatParticleLang('vi'),
            bn: formatParticleLang('bn'),
            zh: formatParticleLang('zh'),
            ru: formatParticleLang('ru'),
            ja: formatParticleLang('ja'),
            mn: formatParticleLang('mn'),
          });
        });
      } else {
        const rowItems = PARTICLE_ROWS_BY_UNIT[uMeta.id] || [];
        rowItems.forEach((rItem, idx) => {
          rows.push({
            area: '조사 결합',
            unit: `${uMeta.circled} ${uMeta.title}`,
            subType: `문장 조합 (${uMeta.grammar})`,
            indexNo: `${uIdx + 1}-${idx + 1}`,
            korean: rItem.fullSentence,
            formOrRomaja: getParticleRowSummary(rItem),
            ruleOrHint: '',
            exampleOrSituation: rItem.fullSentence,
            tipOrDetective: idx === 0 ? detectiveAndTip : '',
            en: rItem.meanings.en || '',
            vi: rItem.meanings.vi || '',
            bn: rItem.meanings.bn || '',
            zh: rItem.meanings.zh || '',
            ru: rItem.meanings.ru || '',
            ja: rItem.meanings.ja || '',
            mn: rItem.meanings.mn || '',
          });
        });
      }
    });
  }

  return rows;
}

/**
 * [도구 1-1] 블로그용 순수 텍스트(.txt) 백업 문자열 생성
 * 마크다운 기호(#, **, ``` 등)를 일절 사용하지 않고 깔끔한 기호(■, ▶, •)와 줄바꿈만 사용
 */
export function buildBackupPlainText(scope: BackupScope = 'all'): string {
  const lines: string[] = [];
  const scopeLabelMap: Record<BackupScope, string> = {
    all: '전체 학습 데이터 (한글 · 교실한국어 · 용언 · 조사)',
    hangeul: '한글 기초 데이터',
    classroom: '교실한국어 데이터',
    verb: '용언 활용 30단원 데이터',
    particle: '조사 결합 30단원 데이터',
  };

  lines.push('============================================================');
  lines.push(`해볼 한국어 학습 데이터 백업 | ${scopeLabelMap[scope]}`);
  lines.push('============================================================');
  lines.push('');

  if (scope === 'all' || scope === 'hangeul') {
    lines.push('■ 1. 한글 기초 (자모 · 기본글자 · 받침)');
    lines.push('');
    lines.push('▶ 기본 자음 14자');
    lines.push(
      `• ${CONSONANTS_DATA.flatMap((p) => [p.left, p.right])
        .map((c) => `${c.char}(${c.name})${CONSONANT_ROMAJA_MAP[c.char] || ''}`)
        .join(', ')}`
    );
    lines.push('▶ 모음 21자');
    lines.push(
      `• ${VOWELS_DATA.flatMap((p) => [p.left, p.right])
        .filter((v) => v && v !== '♡')
        .map((v) => `${v}${VOWEL_ROMAJA_MAP[v] || ''}`)
        .join(', ')}`
    );
    lines.push('');

    HANGEUL_GROUPS.forEach((group) => {
      lines.push(`▶ ${group.titleKo} (${group.titleEn})`);
      group.cards.forEach((card) => {
        const langMeanings = SUPPORTED_LANGUAGES.map((l) => `${l.code}:${card.meanings?.[l.code] || ''}`).join(' | ');
        lines.push(`• ${card.char} (${card.name}) ${card.romaja} | 대표어휘: ${card.sampleWord} [${card.sampleWordRomaja}]`);
        if (card.combination?.pronunciationNote) {
          lines.push(`  발음 팁: ${card.combination.pronunciationNote}`);
        }
        lines.push(`  뜻: ${langMeanings}`);
      });
      lines.push('');
    });

    lines.push('▶ 기본글자 만들기 (21쪽)');
    BASIC_LETTERS_DATA.forEach((page) => {
      const sylls = page.cards.map((c) => `${c.consonant}+${c.vowel}=${c.syllable}`).join(' / ');
      lines.push(`• ${page.circledNumber} 모음 [${page.vowel}] : ${sylls} → 단어: ${page.wordCard.word} (${page.wordCard.englishMeaning}) - ${page.wordCard.description}`);
    });
    lines.push('');

    lines.push('▶ 받침 학습 (15쪽)');
    BATCHIM_PAGES_DATA.forEach((page) => {
      lines.push(`• ${page.circledNumber} ${page.title} (${page.subTitle})`);
      lines.push(`  대표 글자: ${page.cards.map((c) => `${c.syllable}${c.romaja}`).join(', ')} | 대표 단어: ${page.wordCard.audioWord}`);
      if (page.rulePanel) {
        lines.push(`  규칙 요약: ${page.rulePanel.title}`);
        page.rulePanel.sections.forEach((sec) => {
          if (sec.text) lines.push(`   - ${sec.text}`);
          sec.bullets?.forEach((b) => lines.push(`   - ${b}`));
          sec.noteBox?.items.forEach((n) => lines.push(`   ※ ${n}`));
        });
      }
    });
    lines.push('');
  }

  if (scope === 'all' || scope === 'classroom') {
    lines.push('■ 2. 교실한국어 (25단원 어휘 · 교실 문장 · 비상 소통 카드)');
    lines.push('');
    CHAPTER_LIST.forEach((chMeta) => {
      const items = VOCABULARY_DATA.filter((v) => v.ch === chMeta.ch);
      lines.push(`▶ ${getChapterCircledTitle(chMeta.ch, 'en')} (${chMeta.theme})`);
      items.forEach((item, idx) => {
        const meaningsAll = SUPPORTED_LANGUAGES.map((l) => `${l.shortName}:${(item as unknown as Record<string, string>)[l.code] || ''}`).join(' / ');
        lines.push(`• ${idx + 1}. ${item.ko} [${item.romaja}]`);
        lines.push(`  뜻: ${meaningsAll}`);
        if (item.samplePhrase) {
          lines.push(`  예문: ${item.samplePhrase}`);
        }
      });
      lines.push('');
    });

    lines.push('▶ 교실 생활 문장 표현');
    CLASSROOM_PHRASES.forEach((p, idx) => {
      lines.push(`• ${idx + 1}. ${p.ko} (${p.situation}) | en: ${p.en} / vi: ${p.vi} / bn: ${p.bn}`);
    });
    lines.push('');

    lines.push('▶ 비상 소통 카드 4종');
    EMERGENCY_CARDS.forEach((c) => {
      lines.push(`• [${c.titleKo}] ${c.mainSentenceKo}`);
      lines.push(`  다국어: ${SUPPORTED_LANGUAGES.map((l) => `${l.code}:${c.translations[l.code]}`).join(' | ')}`);
      if (c.subOptions?.length) {
        lines.push(`  세부 표현: ${c.subOptions.map((s) => `${s.ko}(${s.translations.en})`).join(' / ')}`);
      }
      if (c.teacherResponses?.length) {
        lines.push(`  선생님 답장: ${c.teacherResponses.map((r) => `${r.ko}(${r.translations.en})`).join(' / ')}`);
      }
    });
    lines.push('');
  }

  if (scope === 'all' || scope === 'verb') {
    lines.push('■ 3. 용언 활용 30단원 (표제어 150개 · 활용형 · 예문 · 탐정찬스 · 해볼쌤 팁)');
    lines.push('');
    VERB_UNIT_META.forEach((uMeta) => {
      const guide = VERB_UNIT_TEXT_GUIDES[uMeta.id];
      const cards = VERB_CARDS_BY_UNIT[uMeta.id] || [];
      lines.push(`▶ ${uMeta.label} [${guide.conjugationType || uMeta.grammar}]`);
      lines.push(`  탐정 찬스: ${guide.detectiveLines.join(' / ')}`);
      lines.push(`  ${guide.tipTitle}: ${guide.tipRule}`);
      lines.push(`  대표 변화: ${guide.tipExamples}`);
      lines.push(`  지도 포인트: ${guide.tipNote}`);
      cards.forEach((c, idx) => {
        const meaningsAll = SUPPORTED_LANGUAGES.map((l) => {
          const baseM = c.meanings[l.code] || '';
          const conjM = getVerbConjugatedMeaning(c.id, l.code) || baseM;
          return `${l.code}:${conjM && conjM !== baseM ? `${baseM} → ${conjM}` : baseM}`;
        }).join(' / ');
        lines.push(`• ${idx + 1}. ${c.baseWord} → ${c.conjugatedWord}`);
        lines.push(`  예문: ${c.sampleSentence}`);
        lines.push(`  다국어: ${meaningsAll}`);
      });
      lines.push('');
    });
  }

  if (scope === 'all' || scope === 'particle') {
    lines.push('■ 4. 조사 결합 30단원 (표제어/문장 · 결합 규칙 · 예문 · 탐정찬스 · 해볼쌤 팁)');
    lines.push('');
    PARTICLE_UNIT_META.forEach((uMeta) => {
      const guide = PARTICLE_UNIT_TEXT_GUIDES[uMeta.id];
      lines.push(`▶ ${uMeta.circled} ${uMeta.title}`);
      if (guide) {
        lines.push(`  탐정 찬스: ${guide.detectiveLines.join(' / ')}`);
        lines.push(`  ${guide.tipTitle}: ${guide.tipRule}`);
        lines.push(`  대표 예시: ${guide.tipExamples}`);
        lines.push(`  지도 포인트: ${guide.tipNote}`);
      }

      if (uMeta.layoutType === 'cols5') {
        const items = PARTICLE_COLS_BY_UNIT[uMeta.id] || [];
        items.forEach((item, idx) => {
          const meaningsAll = SUPPORTED_LANGUAGES.map((l) => {
            const baseM = getParticleBaseMeaning(item, l.code);
            const combM = getParticleCombinedMeaning(item, l.code);
            return `${l.code}:${combM && combM !== baseM ? `${baseM} → ${combM}` : baseM}`;
          }).join(' / ');
          lines.push(`• ${idx + 1}. ${item.baseNoun} → ${item.combinedWord}`);
          lines.push(`  예문: ${item.sentencePrefix}${item.sentenceHighlight}${item.sentenceSuffix}`);
          lines.push(`  다국어: ${meaningsAll}`);
        });
      } else {
        const rowItems = PARTICLE_ROWS_BY_UNIT[uMeta.id] || [];
        rowItems.forEach((row, idx) => {
          const meaningsAll = SUPPORTED_LANGUAGES.map((l) => `${l.code}:${row.meanings[l.code] || ''}`).join(' / ');
          lines.push(`• ${idx + 1}. ${row.fullSentence} (${getParticleRowSummary(row)})`);
          lines.push(`  다국어: ${meaningsAll}`);
        });
      }
      lines.push('');
    });
  }

  return lines.join('\n').trim();
}

/**
 * [도구 1-2] 한글이 깨지지 않는 UTF-8 (BOM 포함) 엑셀 CSV 생성
 */
export function buildBackupCsv(scope: BackupScope = 'all'): string {
  const rows = extractAllCurriculumRows(scope);
  const header = [
    '영역',
    '단원/그룹',
    '세부유형',
    '번호',
    '한국어(표제어/기본형)',
    '활용/결합/발음',
    '규칙/힌트',
    '예문/상황',
    '탐정찬스/해볼쌤팁',
    '영어(en)',
    '베트남어(vi)',
    '벵골어(bn)',
    '중국어(zh)',
    '러시아어(ru)',
    '일본어(ja)',
    '몽골어(mn)',
  ];

  const csvLines = [
    header.map(escapeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.area,
        r.unit,
        r.subType,
        r.indexNo,
        r.korean,
        r.formOrRomaja,
        r.ruleOrHint,
        r.exampleOrSituation,
        r.tipOrDetective,
        r.en,
        r.vi,
        r.bn,
        r.zh,
        r.ru,
        r.ja,
        r.mn,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  // UTF-8 BOM 포함하여 엑셀에서 한글 및 7개 언어가 깨지지 않게 보장
  return '\uFEFF' + csvLines.join('\r\n');
}

export interface BlogTemplateConfig {
  titleTemplate: string;
  bodyTemplate: string;
}

export const BLOG_TEMPLATE_STORAGE_KEY = 'haebol_teacher_blog_template_v4';

export const DEFAULT_BLOG_TEMPLATE: BlogTemplateConfig = {
  titleTemplate: '[한국어 학습지] {{시리즈명}} {{단원번호}} - {{단원명}} 무료 학습지 PDF & 음성 카드',
  bodyTemplate: `안녕하세요, 한국어강사 해볼입니다.

오늘도 교실에서 아이들과 함께 부딪히며 조금씩 필요한 자료를 정리해 보고 있어요.
부족한 부분도 많겠지만, 오늘은 **{{시리즈명}} {{단원번호}} ({{단원명}})** 학습지와 원어민 음성 구성을 조심스럽게 나누어 보려고 해요.

[1×1 대표 이미지]

🌙 {{단원명}} 학습지

{{단원소개}}

### 학습지 구성 ({{어휘수}} · {{대상언어}} 뜻풀이)
{{어휘목록}}

[인쇄용 학습지 미리보기 이미지]

🌙 {{핵심원리제목}}

{{핵심규칙}}

### 수업 중에 아이와 같이 확인해 보는 질문 (탐정 찬스)
{{탐정찬스}}

[핵심 문법 설명 카드 이미지]

🌙 소리 내어 따라 읽어 보는 실전 예문

규칙만 따로 설명해 주면 금방 잊어버리기 쉬워서, 짧은 문장 속에 넣어 천천히 여러 번 입으로 따라 읽어 보는 편이 훨씬 도움이 되는 것 같더라고요.
{{예문}}

[플래시카드 미리보기 이미지]

🌙 PDF 자료 다운로드

필요하신 분들은 아래 PDF 파일을 편하게 내려받아 출력해서 활용해 보셔도 좋을 것 같아요.
자료명: [해볼 한국어] {{시리즈명}} {{단원번호}} ({{단원명}}).pdf
구성: {{학습지구성요약}}
학습 내용: {{단원명}}
활용 대상: 초등·다문화 한국어 학습자, 한국어 기초 문법을 처음 접하는 학습자 등

개인 학습이나 교실 수업 활동에는 편하게 써 주셔도 괜찮아요. 다만 자료의 무단 재배포나 상업적 판매만 조심스럽게 삼가 주시면 정말 감사하겠어요.

🌙 해볼 한국어 사이트에서 소리 듣기

해볼한국어 사이트의 **[{{앱메뉴명}}]** 메뉴에 들어가시면 각 표현의 원어민 소리를 직접 들어 보며 같이 연습해 보실 수 있어요.
해볼 한국어
haebol.com

🌙 함께 보면 좋은 한국어 학습자료

[관련 글] {{관련글추천}}

{{추천태그}}`,
};

export function loadBlogTemplate(): BlogTemplateConfig {
  try {
    const raw = localStorage.getItem(BLOG_TEMPLATE_STORAGE_KEY);
    if (!raw) return DEFAULT_BLOG_TEMPLATE;
    const parsed = JSON.parse(raw) as Partial<BlogTemplateConfig>;
    return {
      titleTemplate:
        typeof parsed.titleTemplate === 'string' && parsed.titleTemplate.trim()
          ? parsed.titleTemplate
          : DEFAULT_BLOG_TEMPLATE.titleTemplate,
      bodyTemplate:
        typeof parsed.bodyTemplate === 'string' && parsed.bodyTemplate.trim()
          ? parsed.bodyTemplate
          : DEFAULT_BLOG_TEMPLATE.bodyTemplate,
    };
  } catch {
    return DEFAULT_BLOG_TEMPLATE;
  }
}

export function saveBlogTemplate(config: BlogTemplateConfig): void {
  try {
    localStorage.setItem(BLOG_TEMPLATE_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore localStorage quota error
  }
}

export interface AssembledBlogContext {
  seriesName: string;
  seriesCategoryLabel: string;
  unitNumberLabel: string;
  unitTitle: string;
  targetLangLabel: string;
  unitIntroText: string;
  vocabCountLabel: string;
  vocabListText: string;
  coreRuleHeading: string;
  coreRuleText: string;
  examplesText: string;
  detectiveText: string;
  worksheetSummary: string;
  appMenuName: string;
  relatedPostHint: string;
  hashtagsText: string;
  learnerDifficulty: string;
  classroomKeyQuestion: string;
}

export function buildBlogContextForSelection(
  series: BlogSeriesType,
  unitKey: string | number,
  targetLang: SupportedLanguage
): AssembledBlogContext {
  const langMeta = getLanguageMeta(targetLang);
  const targetLangLabel = `${langMeta.labelKo} (${langMeta.nativeName})`;

  if (series === 'classroom') {
    const chNum = typeof unitKey === 'number' ? unitKey : Number(unitKey) || 1;
    const chMeta = CHAPTER_LIST.find((c) => c.ch === chNum) || CHAPTER_LIST[0];
    const items = VOCABULARY_DATA.filter((v) => v.ch === chMeta.ch);
    const cleanTitle = getChapterCircledTitle(chMeta.ch, targetLang);
    const unitTitle = `${chMeta.icon} ${cleanTitle}`;
    const prevCh = CHAPTER_LIST.find((c) => c.ch === chMeta.ch - 1);
    const nextCh = CHAPTER_LIST.find((c) => c.ch === chMeta.ch + 1);

    const vocabListText = items
      .map((item, idx) => {
        const meaning = (item as unknown as Record<string, string>)[targetLang] || item.en;
        return `${idx + 1}. **${item.ko}** [${item.romaja}] — ${meaning}`;
      })
      .join('\n');

    const unitIntroText = `학교와 교실에서 자주 마주치는 **${chMeta.theme}** 관련 필수 낱말 ${items.length}개를 모아 보았어요.\n한국어가 아직 낯선 외국인·다문화 학습자도 그림과 ${langMeta.labelKo} 뜻풀이, 로마자 발음을 보며 조금이나마 부담 없이 다가갈 수 있으면 좋겠다는 마음으로 정리해 두었어요.`;

    const coreRuleHeading = '그림과 모국어 뜻으로 교실 어휘 익히기';
    const coreRuleText = `교실 어휘를 함께 공부할 때는 뜻을 무작정 외우기보다 **그림 보기 → 모국어 뜻 확인 → 한국어 소리 따라 읽기** 순서로 천천히 연결해 주는 편이 아이들도 덜 힘들어하는 것 같아요.\n이번 ${chMeta.ch}단원도 그림카드 학습지부터 따라쓰기, 받아쓰기까지 자연스럽게 이어지도록 묶어 보았어요.`;

    const examplesText = items
      .filter((item) => Boolean(item.samplePhrase))
      .slice(0, 6)
      .map((item) => {
        const meaning = (item as unknown as Record<string, string>)[targetLang] || item.en;
        return `• **${item.ko}** → "${item.samplePhrase}" (${meaning})`;
      })
      .join('\n');

    const detectiveText = [
      '• 그림만 보며 모국어로 먼저 뜻을 떠올려 보고, 한국어 발음을 천천히 따라 읽어 보면 좋을 것 같아요.',
      '• 따라쓰기 학습지로 글자 모양을 익힌 뒤, 받아쓰기 카드로 가볍게 확인해 보시면 어떨까요?',
    ].join('\n');

    const relatedPostHint = prevCh
      ? `교실한국어 ${prevCh.ch}단원 (${prevCh.theme}) 무료 학습지 PDF`
      : nextCh
      ? `교실한국어 ${nextCh.ch}단원 (${nextCh.theme}) 무료 학습지 PDF`
      : '한글 자음·모음 합치기 & 받침 무료 학습지 PDF';

    const cleanTopic = chMeta.theme.replace(/[^가-힣a-zA-Z0-9]/g, '');
    const hashtagsText = [
      '#해볼한국어',
      '#교실한국어',
      '#다문화한국어',
      '#초등한국어',
      '#한국어학습지',
      '#한국어플래시카드',
      `#${langMeta.labelKo}한국어`,
      cleanTopic ? `#${cleanTopic}` : '',
      '#무료학습지',
      '#한국어교육',
    ]
      .filter(Boolean)
      .join(' ');

    return {
      seriesName: '교실한국어',
      seriesCategoryLabel: '교실 필수 어휘',
      unitNumberLabel: `${chMeta.ch}단원`,
      unitTitle,
      targetLangLabel,
      unitIntroText,
      vocabCountLabel: `교실 필수 어휘 ${items.length}개`,
      vocabListText,
      coreRuleHeading,
      coreRuleText,
      examplesText,
      detectiveText,
      worksheetSummary: '그림카드 · 따라쓰기 · 받아쓰기 학습지 (다국어 지원)',
      appMenuName: '교실한국어',
      relatedPostHint,
      hashtagsText,
      learnerDifficulty: `외국인·다문화 학생은 교실에서 자주 듣는 '${items[0]?.ko || '단어'}', '${items[1]?.ko || '표현'}' 같은 필수 낱말도 그림과 모국어 뜻이 함께 없으면 수업 안내를 이해하기 어려워하는 편이에요.`,
      classroomKeyQuestion: `그림카드를 보며 모국어로 먼저 뜻을 확인한 뒤, "이 그림을 한국어로 어떻게 말해 볼까?" 하고 천천히 물으며 원어민 소리를 함께 따라 읽어 보시면 좋아요.`,
    };
  }

  if (series === 'verb') {
    const unitId = (typeof unitKey === 'string' && unitKey.startsWith('unit') ? unitKey : 'unit1') as VerbUnitType;
    const uMeta = VERB_UNIT_META.find((u) => u.id === unitId) || VERB_UNIT_META[0];
    const cards = VERB_CARDS_BY_UNIT[uMeta.id] || [];
    const guide = VERB_UNIT_TEXT_GUIDES[uMeta.id];
    const seriesName = '용언 활용';
    const seriesCategoryLabel = '용언 활용 30단원';
    const prevUnit = VERB_UNIT_META.find((u) => u.num === uMeta.num - 1);
    const nextUnit = VERB_UNIT_META.find((u) => u.num === uMeta.num + 1);
    const cleanLabel = uMeta.label.replace(/^[①-㉚]\s*/, '');

    const vocabListText = cards
      .map((c, idx) => {
        const baseM = c.meanings[targetLang] || c.meanings.en;
        const conjM = getVerbConjugatedMeaning(c.id, targetLang) || baseM;
        const meaningLabel = conjM !== baseM ? `${baseM} → ${conjM}` : baseM;
        return `${idx + 1}. **${c.baseWord} → ${c.conjugatedWord}** (${meaningLabel})`;
      })
      .join('\n');

    const firstExample = cards[0] ? `"${cards[0].baseWord} → ${cards[0].conjugatedWord}"` : '';
    const unitIntroText = `이번 ${uMeta.num}단원에서는 용언 활용 가운데 **${uMeta.grammar}** 표현을 함께 다뤄 보려고 해요.\n교실에서 아이들이 기본형(${cards[0]?.baseWord || '먹다'})은 알아도 막상 말할 때 ${firstExample}처럼 바꾸는 걸 많이 어려워하더라고요. 그래서 현장에서 자주 쓰이는 ${cards.length}개 표현을 골라 학습지로 정리해 보았어요.`;

    const coreRuleHeading = `${uMeta.grammar} 변화 원리 함께 살펴보기`;
    const coreRuleText = `${guide.tipRule}\n대표 변화: **${guide.tipExamples}**\n${guide.tipNote}`;

    const examplesText = cards
      .map((c) => {
        const conjM = getVerbConjugatedMeaning(c.id, targetLang) || c.meanings[targetLang] || c.meanings.en;
        return `• **${c.baseWord}** → "${c.sampleSentence}" (${conjM})`;
      })
      .join('\n');

    const detectiveText = guide.detectiveLines.map((line) => `• ${line}`).join('\n');

    const relatedPostHint = prevUnit
      ? `용언 활용 ${prevUnit.num}단원 (${prevUnit.label}) 무료 학습지 PDF`
      : nextUnit
      ? `용언 활용 ${nextUnit.num}단원 (${nextUnit.label}) 무료 학습지 PDF`
      : '한글 받침 글자 무료 학습지 PDF';

    const grammarTag = uMeta.grammar.replace(/[^가-힣]/g, '');
    const hashtagsText = [
      '#해볼한국어',
      '#용언활용',
      '#한국어문법',
      '#초등한국어',
      '#다문화한국어',
      '#한국어학습지',
      grammarTag ? `#${grammarTag}` : '',
      '#무료학습지',
      '#한국어수업',
    ]
      .filter(Boolean)
      .join(' ');

    return {
      seriesName,
      seriesCategoryLabel,
      unitNumberLabel: `${uMeta.num}단원`,
      unitTitle: cleanLabel,
      targetLangLabel,
      unitIntroText,
      vocabCountLabel: `핵심 표현 ${cards.length}개`,
      vocabListText,
      coreRuleHeading,
      coreRuleText,
      examplesText,
      detectiveText,
      worksheetSummary: `해볼쌤 팁 · 탐정 찬스 · ${uMeta.grammar} 따라쓰기 학습지`,
      appMenuName: '용언 활용',
      relatedPostHint,
      hashtagsText,
      learnerDifficulty: `기본형 '${cards[0]?.baseWord || '동사'}'에서 '다'를 떼고 ${uMeta.grammar}을 붙일 때, 모음·받침 조건이나 불규칙 변화를 헷갈려 어색하게 말하는 경우가 종종 보이는 것 같아요.`,
      classroomKeyQuestion: `${guide.detectiveLines.join(' ')} (${guide.tipExamples})`,
    };
  }

  // particle
  const pUnitId = (typeof unitKey === 'string' && unitKey.startsWith('unit') ? unitKey : 'unit1') as ParticleUnitId;
  const pIndex = Math.max(0, PARTICLE_UNIT_META.findIndex((u) => u.id === pUnitId));
  const pMeta = PARTICLE_UNIT_META[pIndex] || PARTICLE_UNIT_META[0];
  const guide = PARTICLE_UNIT_TEXT_GUIDES[pMeta.id];
  const prevP = pIndex > 0 ? PARTICLE_UNIT_META[pIndex - 1] : null;
  const nextP = pIndex + 1 < PARTICLE_UNIT_META.length ? PARTICLE_UNIT_META[pIndex + 1] : null;

  let vocabListText = '';
  let examplesText = '';
  let itemCount = 5;
  let firstSample = '';

  if (pMeta.layoutType === 'cols5') {
    const items = PARTICLE_COLS_BY_UNIT[pMeta.id] || [];
    itemCount = items.length;
    firstSample = items[0] ? `${items[0].baseNoun} → ${items[0].combinedWord}` : '';
    vocabListText = items
      .map((item, idx) => {
        const baseM = getParticleBaseMeaning(item, targetLang);
        const combM = getParticleCombinedMeaning(item, targetLang);
        const meaningLabel = combM !== baseM ? `${baseM} → ${combM}` : baseM;
        return `${idx + 1}. **${item.baseNoun} → ${item.combinedWord}** (${meaningLabel})`;
      })
      .join('\n');
    examplesText = items
      .map((item) => {
        const combM = getParticleCombinedMeaning(item, targetLang);
        return `• "${item.sentencePrefix}**${item.sentenceHighlight}**${item.sentenceSuffix}" (${combM})`;
      })
      .join('\n');
  } else {
    const rows = PARTICLE_ROWS_BY_UNIT[pMeta.id] || [];
    itemCount = rows.length;
    firstSample = rows[0]?.fullSentence || '';
    vocabListText = rows
      .map((r, idx) => {
        const meaning = r.meanings[targetLang] || r.meanings.en;
        return `${idx + 1}. **${getParticleRowSummary(r)}** → ${r.fullSentence} (${meaning})`;
      })
      .join('\n');
    examplesText = rows
      .map((r) => `• "${r.fullSentence}" (${r.meanings[targetLang] || r.meanings.en})`)
      .join('\n');
  }

  const unitIntroText = `한국어 문장에서 뜻을 자연스럽게 이어 주는 **${pMeta.grammar}** 조사 단원을 정리해 보았어요.\n교실에서 아이들이 받침 유무나 조사 쓰임을 헷갈려 하는 모습이 자주 보여서, 일상 단어(${firstSample || pMeta.title})를 중심으로 한 장에 가볍게 담아 보았어요.`;

  const coreRuleHeading = `${pMeta.grammar} 조사 결합 원리 함께 살펴보기`;
  const coreRuleText = guide
    ? `${guide.tipRule}\n대표 예시: **${guide.tipExamples}**\n${guide.tipNote}`
    : `앞 단원에서 배운 조사를 한 문장으로 자연스럽게 이어 써 보는 **문장 조립 단원**이에요.\n명사 끝 받침과 문장 앞뒤 흐름을 같이 살피며 소리 내어 읽어 볼 수 있도록 구성해 보았어요.`;

  const detectiveText = guide
    ? guide.detectiveLines.map((line) => `• ${line}`).join('\n')
    : '• 문장의 앞뒤 호응과 받침 유무를 천천히 살피며 알맞은 조사를 골라 읽어 보면 좋을 것 같아요.';

  const relatedPostHint = prevP
    ? `조사 결합 ${pIndex}단원 (${prevP.title} · ${prevP.grammar}) 무료 학습지 PDF`
    : nextP
    ? `조사 결합 ${pIndex + 2}단원 (${nextP.title} · ${nextP.grammar}) 무료 학습지 PDF`
    : '용언 활용 1단원 (-아요) 무료 학습지 PDF';

  const grammarTag = pMeta.grammar.replace(/[^가-힣]/g, '');
  const hashtagsText = [
    '#해볼한국어',
    '#한국어조사',
    '#조사결합',
    '#한국어문법',
    '#초등한국어',
    '#다문화한국어',
    '#한국어학습지',
    grammarTag ? `#${grammarTag}` : '',
    '#무료학습지',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    seriesName: '조사 결합',
    seriesCategoryLabel: pMeta.layoutType === 'rows5' ? '조사 문장 조립' : '조사 결합 마스터',
    unitNumberLabel: `${pIndex + 1}단원`,
    unitTitle: `${pMeta.circled} ${pMeta.title}`,
    targetLangLabel,
    unitIntroText,
    vocabCountLabel: pMeta.layoutType === 'rows5' ? `문장 조립 ${itemCount}문장` : `핵심 조사 단어 ${itemCount}개`,
    vocabListText,
    coreRuleHeading,
    coreRuleText,
    examplesText,
    detectiveText,
    worksheetSummary: `해볼쌤 팁 · 탐정 찬스 · ${pMeta.grammar} 연습 학습지`,
    appMenuName: '조사 결합',
    relatedPostHint,
    hashtagsText,
    learnerDifficulty: guide
      ? `명사 끝 받침 유무나 비슷한 조사 쓰임(${pMeta.grammar})이 헷갈려서 조사를 빠뜨리거나 어색하게 붙여 쓰는 경우가 자주 보이는 편이에요.`
      : `여러 조사를 한 문장에 같이 넣을 때 어순이나 받침 규칙을 놓쳐 조사를 바꾸어 쓰는 혼동이 종종 생기는 것 같아요.`,
    classroomKeyQuestion: guide
      ? `${guide.detectiveLines.join(' ')} (${guide.tipExamples})`
      : '명사 끝 글자를 손가락으로 짚어 받침이 있는지 먼저 확인한 뒤, 문장 전체를 소리 내어 읽어 자연스러운지 함께 살펴보시면 좋아요.',
  };
}

export function assembleBlogPost(
  template: BlogTemplateConfig,
  ctx: AssembledBlogContext
): { title: string; body: string } {
  const replaceAll = (input: string) =>
    input
      .replace(/\{\{시리즈명\}\}/g, ctx.seriesName)
      .replace(/\{\{단원번호\}\}/g, ctx.unitNumberLabel)
      .replace(/\{\{단원명\}\}/g, ctx.unitTitle)
      .replace(/\{\{대상언어\}\}/g, ctx.targetLangLabel)
      .replace(/\{\{단원소개\}\}/g, ctx.unitIntroText)
      .replace(/\{\{어휘수\}\}/g, ctx.vocabCountLabel)
      .replace(/\{\{어휘목록\}\}/g, ctx.vocabListText)
      .replace(/\{\{핵심원리제목\}\}/g, ctx.coreRuleHeading)
      .replace(/\{\{핵심규칙\}\}/g, ctx.coreRuleText)
      .replace(/\{\{예문\}\}/g, ctx.examplesText)
      .replace(/\{\{탐정찬스\}\}/g, ctx.detectiveText)
      .replace(/\{\{학습지구성요약\}\}/g, ctx.worksheetSummary)
      .replace(/\{\{앱메뉴명\}\}/g, ctx.appMenuName)
      .replace(/\{\{관련글추천\}\}/g, ctx.relatedPostHint)
      .replace(/\{\{추천태그\}\}/g, ctx.hashtagsText);

  return {
    title: replaceAll(template.titleTemplate),
    body: replaceAll(template.bodyTemplate),
  };
}
