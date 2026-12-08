import { UiLanguage } from '../i18n/uiTranslations';
import { VerbTipUnitId } from './verbTeacherTipTranslations';
import { ParticleUnitId } from './particleWorksheetData';
import {
  VerbExampleTagKey,
  ParticleExampleLabelKey,
} from '../utils/renderColoredTipText';

export interface VerbTipExampleItem {
  speakText: string;
  /** Inline color-tokenized Korean example text ({k:...}, {r:...}, {p:...}, {g:...}, {o:...}) */
  display: string;
  tagKey?: VerbExampleTagKey;
}

export interface ParticleTipExampleItem {
  speakText: string;
  /** Optional localized orange condition label shown before "→" */
  labelKey?: ParticleExampleLabelKey;
  /** Inline color-tokenized Korean example text */
  display: string;
  /** Optional localized suffix label (e.g. (=every day)) */
  suffixLabelKey?: ParticleExampleLabelKey;
}

export const TIP_MODAL_UI_LABELS: Record<
  UiLanguage,
  { close: string; clickToListen: string }
> = {
  ko: { close: '닫기', clickToListen: '클릭하여 발음 듣기' },
  en: { close: 'Close', clickToListen: 'Click to hear pronunciation' },
  vi: { close: 'Đóng', clickToListen: 'Nhấn để nghe phát âm' },
  bn: { close: 'বন্ধ করুন', clickToListen: 'উচ্চারণ শুনতে ক্লিক করুন' },
  zh: { close: '关闭', clickToListen: '点击听发音' },
  ru: { close: 'Закрыть', clickToListen: 'Нажмите, чтобы прослушать' },
  ja: { close: '閉じる', clickToListen: 'クリックして発音を聞く' },
  mn: { close: 'Хаах', clickToListen: 'Дарж дуудлага сонсох' },
};

export const VERB_FLASHCARD_TIP_EXAMPLES: Record<
  VerbTipUnitId,
  VerbTipExampleItem[]
> = {
  unit1: [
    { speakText: '받다, 받아요', display: '받다 → {k:받}{r:아요}' },
    { speakText: '찾다, 찾아요', display: '찾다 → {k:찾}{r:아요}' },
    { speakText: '놀다, 놀아요', display: '놀다 → {k:놀}{r:아요}' },
  ],
  unit2: [
    { speakText: '먹다, 먹어요', display: '먹다 → {k:먹}{r:어요}' },
    { speakText: '씻다, 씻어요', display: '씻다 → {k:씻}{r:어요}' },
    { speakText: '열다, 열어요', display: '열다 → {k:열}{r:어요}' },
  ],
  unit3: [
    { speakText: '공부하다, 공부해요', display: '공부하다 → {k:공부}{r:해요}' },
    { speakText: '청소하다, 청소해요', display: '청소하다 → {k:청소}{r:해요}' },
    { speakText: '숙제하다, 숙제해요', display: '숙제하다 → {k:숙제}{r:해요}' },
  ],
  unit4: [
    { speakText: '오다, 와요', display: '오다 → {p:와}{r:요}', tagKey: 'vowelContraction' },
    { speakText: '가다, 가요', display: '가다 → {k:가}{r:요}', tagKey: 'aDrop' },
    { speakText: '아프다, 아파요', display: '아프다 → {k:아}{p:파}{r:요}', tagKey: 'euDrop' },
    { speakText: '돕다, 도와요', display: '돕다 → {k:도}{p:와}{r:요}', tagKey: 'bieupIrreg' },
  ],
  unit5: [
    { speakText: '주다, 줘요', display: '주다 → {p:줘}{r:요}', tagKey: 'vowelContraction' },
    { speakText: '쓰다, 써요', display: '쓰다 → {p:써}{r:요}', tagKey: 'euDrop' },
    { speakText: '듣다, 들어요', display: '듣다 → {p:들}{r:어요}', tagKey: 'digeutIrreg' },
    { speakText: '부르다, 불러요', display: '부르다 → {p:불러}{r:요}', tagKey: 'reuIrreg' },
  ],
  unit6: [
    { speakText: '닦다, 닦았어요', display: '닦다 → {k:닦}{r:았어요}' },
    { speakText: '앉다, 앉았어요', display: '앉다 → {k:앉}{r:았어요}' },
    { speakText: '좋다, 좋았어요', display: '좋다 → {k:좋}{r:았어요}' },
  ],
  unit7: [
    { speakText: '신다, 신었어요', display: '신다 → {k:신}{r:었어요}' },
    { speakText: '웃다, 웃었어요', display: '웃다 → {k:웃}{r:었어요}' },
    { speakText: '만들다, 만들었어요', display: '만들다 → {k:만들}{r:었어요}' },
  ],
  unit8: [
    { speakText: '시작하다, 시작했어요', display: '시작하다 → {k:시작}{r:했어요}' },
    { speakText: '대답하다, 대답했어요', display: '대답하다 → {k:대답}{r:했어요}' },
    { speakText: '양보하다, 양보했어요', display: '양보하다 → {k:양보}{r:했어요}' },
  ],
  unit9: [
    { speakText: '타다, 탔어요', display: '타다 → {p:탔}{r:어요}', tagKey: 'aDrop' },
    { speakText: '모르다, 몰랐어요', display: '모르다 → {p:몰랐}{r:어요}', tagKey: 'reuIrreg' },
    { speakText: '낫다, 나았어요', display: '낫다 → {k:나}{p:았}{r:어요}', tagKey: 'siotDrop' },
  ],
  unit10: [
    { speakText: '그리다, 그렸어요', display: '그리다 → {k:그}{p:렸}{r:어요}', tagKey: 'vowelContraction' },
    { speakText: '까맣다, 까맸어요', display: '까맣다 → {k:까}{p:맸}{r:어요}', tagKey: 'hieutIrreg' },
    { speakText: '춥다, 추웠어요', display: '춥다 → {k:추}{p:웠}{r:어요}', tagKey: 'bieupIrreg' },
  ],
  unit11: [
    { speakText: '남기다, 안 남겨요', display: '남기다 → {g:안} {k:남}{p:겨}{r:요}', tagKey: 'will' },
    { speakText: '던지다, 못 던져요', display: '던지다 → {g:못} {k:던}{p:져}{r:요}', tagKey: 'ability' },
    { speakText: '참다, 못 참아요', display: '참다 → {g:못} {k:참}{r:아요}', tagKey: 'situation' },
  ],
  unit12: [
    { speakText: '게임하다, 게임 안 해요', display: '게임하다 → {k:게임} {g:안} {r:해요}', tagKey: 'will' },
    { speakText: '줄넘기하다, 줄넘기 못 해요', display: '줄넘기하다 → {k:줄넘기} {g:못} {r:해요}', tagKey: 'ability' },
    { speakText: '운전하다, 운전 못 해요', display: '운전하다 → {k:운전} {g:못} {r:해요}', tagKey: 'situation' },
  ],
  unit13: [
    { speakText: '배우다, 배우고 싶어요', display: '배우다 → {k:배우}{r:고 싶어요}' },
    { speakText: '만나다, 만나고 싶어요', display: '만나다 → {k:만나}{r:고 싶어요}' },
    { speakText: '잘하다, 잘하고 싶어요', display: '잘하다 → {k:잘}{r:하고 싶어요}' },
  ],
  unit14: [
    { speakText: '일하다, 일하고 있어요', display: '일하다 → {k:일}{r:하고 있어요}' },
    { speakText: '짓다, 짓고 있어요', display: '짓다 → {k:짓}{r:고 있어요}' },
    { speakText: '물어보다, 물어보고 있어요', display: '물어보다 → {k:물어보}{r:고 있어요}' },
  ],
  unit15: [
    { speakText: '서다, 서세요', display: '서다 → {k:서}{r:세요}' },
    { speakText: '걷다, 걸으세요', display: '걷다 → {p:걸}{r:으세요}', tagKey: 'digeutIrreg' },
    { speakText: '풀다, 푸세요', display: '풀다 → {p:푸}{r:세요}', tagKey: 'rieulDrop' },
  ],
  unit16: [
    { speakText: '뛰다, 뛰지 마세요', display: '뛰다 → {k:뛰}{r:지 마세요}' },
    { speakText: '떠들다, 떠들지 마세요', display: '떠들다 → {k:떠들}{r:지 마세요}' },
    { speakText: '버리다, 버리지 마세요', display: '버리다 → {k:버리}{r:지 마세요}' },
  ],
  unit17: [
    { speakText: '가져오다, 가져올 거예요', display: '가져오다 → {k:가져}{p:올} {r:거예요}' },
    { speakText: '살다, 살 거예요', display: '살다 → {k:살} {r:거예요}', tagKey: 'rieulKeep' },
    { speakText: '놓다, 놓을 거예요', display: '놓다 → {k:놓}{r:을 거예요}' },
  ],
  unit18: [
    { speakText: '기다리다, 기다려 주세요', display: '기다리다 → {k:기다}{p:려} {r:주세요}', tagKey: 'vowelContraction' },
    { speakText: '깎다, 깎아 주세요', display: '깎다 → {k:깎}{r:아 주세요}' },
    { speakText: '끄다, 꺼 주세요', display: '끄다 → {p:꺼} {r:주세요}', tagKey: 'euDrop' },
  ],
  unit19: [
    { speakText: '들어가다, 들어가도 돼요?', display: '들어가다 → {k:들어가}{r:도 돼요?}' },
    { speakText: '빌리다, 빌려도 돼요?', display: '빌리다 → {k:빌}{p:려}{r:도 돼요?}', tagKey: 'vowelContraction' },
    { speakText: '움직이다, 움직여도 돼요?', display: '움직이다 → {k:움직}{p:여}{r:도 돼요?}', tagKey: 'vowelContraction' },
  ],
  unit20: [
    { speakText: '조심하다, 조심해야 돼요', display: '조심하다 → {k:조심}{r:해야 돼요}' },
    { speakText: '지키다, 지켜야 돼요', display: '지키다 → {k:지}{p:켜}{r:야 돼요}', tagKey: 'vowelContraction' },
    { speakText: '바르다, 발라야 돼요', display: '바르다 → {p:발라}{r:야 돼요}', tagKey: 'reuIrreg' },
  ],
  unit21: [
    { speakText: '건너다, 건널 수 있어요', display: '건너다 → {k:건}{p:널} {r:수 있어요}' },
    { speakText: '날다, 날 수 있어요', display: '날다 → {k:날} {r:수 있어요}', tagKey: 'rieulKeep' },
    { speakText: '밟다, 밟을 수 없어요', display: '밟다 → {k:밟}{r:을 수 없어요}' },
  ],
  unit22: [
    { speakText: '나누다, 나눌까요?', display: '나누다 → {k:나}{p:눌}{r:까요?}' },
    { speakText: '더하다, 더할까요?', display: '더하다 → {k:더}{r:할까요?}' },
    { speakText: '빼다, 뺄까요?', display: '빼다 → {p:뺄}{r:까요?}' },
  ],
  unit23: [
    { speakText: '세수하다, 세수하고', display: '세수하다 → {k:세수}{r:하고}' },
    { speakText: '펴다, 펴고', display: '펴다 → {k:펴}{r:고}' },
    { speakText: '챙기다, 챙기고', display: '챙기다 → {k:챙기}{r:고}' },
  ],
  unit24: [
    { speakText: '어렵다, 어렵지만', display: '어렵다 → {k:어렵}{r:지만}' },
    { speakText: '무겁다, 무겁지만', display: '무겁다 → {k:무겁}{r:지만}' },
    { speakText: '멀다, 멀지만', display: '멀다 → {k:멀}{r:지만}', tagKey: 'noChange' },
  ],
  unit25: [
    { speakText: '배고프다, 배고파서', display: '배고프다 → {k:배고}{p:파}{r:서}', tagKey: 'euDrop' },
    { speakText: '덥다, 더워서', display: '덥다 → {k:더}{p:워}{r:서}', tagKey: 'bieupIrreg' },
    { speakText: '빠르다, 빨라서', display: '빠르다 → {p:빨라}{r:서}', tagKey: 'reuIrreg' },
  ],
  unit26: [
    { speakText: '그렇다, 그러면', display: '그렇다 → {k:그}{p:러}{r:면}', tagKey: 'hieutIrreg' },
    { speakText: '힘들다, 힘들면', display: '힘들다 → {k:힘들}{r:면}', tagKey: 'rieulKeep' },
    { speakText: '작다, 작으면', display: '작다 → {k:작}{r:으면}' },
  ],
  unit27: [
    { speakText: '발표하다, 발표할 때', display: '발표하다 → {k:발표}{r:할 때}' },
    { speakText: '졸리다, 졸릴 때', display: '졸리다 → {k:졸}{p:릴} {r:때}' },
    { speakText: '벗다, 벗을 때', display: '벗다 → {k:벗}{r:을 때}' },
  ],
  unit28: [
    { speakText: '구경하다, 구경하러 가요', display: '구경하다 → {k:구경}{r:하러 가요}' },
    { speakText: '반납하다, 반납하러 와요', display: '반납하다 → {k:반납}{r:하러 와요}' },
    { speakText: '심다, 심으러 가요', display: '심다 → {k:심}{r:으러 가요}' },
  ],
  unit29: [
    { speakText: '양치하다, 양치하기 전에', display: '양치하다 → {k:양치}{r:하기 전에}' },
    { speakText: '모으다, 모은 후에', display: '모으다 → {k:모}{p:은} {r:후에}', tagKey: 'noBatchimN' },
    { speakText: '섞다, 섞은 후에', display: '섞다 → {k:섞}{r:은 후에}' },
  ],
  unit30: [
    { speakText: '안다, 안아 봤어요', display: '안다 → {k:안}{r:아 봤어요}' },
    { speakText: '춤추다, 춤춰 봤어요', display: '춤추다 → {k:춤}{p:춰} {r:봤어요}', tagKey: 'vowelContraction' },
    { speakText: '묻다, 물어봤어요', display: '묻다 → {p:물}{r:어봤어요}', tagKey: 'digeutSingleWord' },
  ],
};

export const PARTICLE_FLASHCARD_TIP_EXAMPLES: Partial<
  Record<ParticleUnitId, ParticleTipExampleItem[]>
> = {
  unit1: [
    { speakText: '동생, 동생은', labelKey: 'batchimO', display: '동생{r:은}' },
    { speakText: '나, 나는', labelKey: 'batchimX', display: '나{r:는}' },
  ],
  unit2: [
    { speakText: '학생이에요, 연필이에요', labelKey: 'batchimO', display: '학생{r:이에요}, 연필{r:이에요}' },
    { speakText: '의자예요, 지우개예요', labelKey: 'batchimX', display: '의자{r:예요}, 지우개{r:예요} (의자예요 ○ / 의자에요 ×)' },
  ],
  unit4: [
    { speakText: '물이, 책이, 약이', labelKey: 'batchimO', display: '물{r:이}, 책{r:이}, 약{r:이}' },
    { speakText: '배가, 비누가', labelKey: 'batchimX', display: '배{r:가}, 비누{r:가}' },
  ],
  unit5: [
    { speakText: '나, 내가', display: '나+가 → {p:내}{r:가}' },
    { speakText: '너, 네가', display: '너+가 → {p:네}{r:가}' },
    { speakText: '저, 제가', display: '저+가 → {p:제}{r:가}' },
    { speakText: '누구, 누가', display: '누구+가 → {p:누}{r:가}' },
    { speakText: '이것, 이게', display: '이것+이 → 이{p:게}' },
  ],
  unit6: [
    { speakText: '밥을, 손을, 무엇을', labelKey: 'batchimO', display: '밥{r:을}, 손{r:을}, 무엇{r:을}' },
    { speakText: '우유를, 사과를', labelKey: 'batchimX', display: '우유{r:를}, 사과{r:를}' },
  ],
  unit8: [
    { speakText: '여기에, 집에, 어디에', labelKey: 'placeQuestion', display: '여기{r:에}, 집{r:에}, 어디{r:에}' },
    { speakText: '아침에, 점심에', labelKey: 'time', display: '아침{r:에}, 점심{r:에}' },
  ],
  unit9: [
    { speakText: '교실에서 공부해요.', display: '교실{r:에서} 공부해요' },
    { speakText: '운동장에서 놀아요.', display: '운동장{r:에서} 놀아요' },
    { speakText: '어느 나라에서 왔어요?', display: '어느 나라{r:에서} 왔어요?' },
  ],
  unit10: [
    { speakText: '친구도 같이 가요.', display: '친구{r:도} 같이 가요' },
    { speakText: '물도 주세요.', display: '물{r:도} 주세요' },
    { speakText: '우산도 있어요.', display: '우산{r:도} 있어요 (친구는도 × → 친구{r:도} ○)' },
  ],
  unit12: [
    { speakText: '책과, 연필이랑', labelKey: 'batchimO', display: '책{r:과}, 연필{r:이랑}' },
    { speakText: '우유와, 친구랑', labelKey: 'batchimX', display: '우유{r:와}, 친구{r:랑}' },
    { speakText: '엄마하고', labelKey: 'batchimAny', display: '엄마{r:하고}' },
  ],
  unit13: [
    { speakText: '운동장으로, 숟가락으로', labelKey: 'batchimO', display: '운동장{r:으로}, 숟가락{r:으로}' },
    { speakText: '학교로, 버스로, 연필로', labelKey: 'batchimXOrRieul', display: '학교{r:로}, 버스{r:로}, 연필{r:로}' },
  ],
  unit14: [
    { speakText: '짝꿍에게, 친구에게', labelKey: 'writingSpeaking', display: '짝꿍{r:에게}, 친구{r:에게}' },
    { speakText: '동생한테, 우리한테, 누구한테', labelKey: 'speaking', display: '동생{r:한테}, 우리{r:한테}, 누구{r:한테}' },
  ],
  unit16: [
    { speakText: '아침부터, 언제부터', labelKey: 'start', display: '아침{r:부터}, 언제{r:부터}' },
    { speakText: '저녁까지, 몇 시까지, 몇 쪽까지', labelKey: 'endRange', display: '저녁{r:까지}, 몇 시{r:까지}, 몇 쪽{r:까지}' },
  ],
  unit17: [
    { speakText: '빵이나, 물이나, 책이나', labelKey: 'batchimO', display: '빵{r:이나}, 물{r:이나}, 책{r:이나}' },
    { speakText: '사과나, 버스나', labelKey: 'batchimX', display: '사과{r:나}, 버스{r:나}' },
  ],
  unit18: [
    { speakText: '날마다, 아침마다, 사람마다', labelKey: 'particleMada', display: '날{r:마다}, 아침{r:마다}, 사람{r:마다}', suffixLabelKey: 'everydayEq' },
    { speakText: '하나씩, 두 개씩, 하루씩, 조금씩', labelKey: 'suffixSsik', display: '하나{r:씩}, 두 개{r:씩}, 하루{r:씩}, 조금{r:씩}' },
  ],
  unit20: [
    { speakText: '물만 마셔요.', display: '물{r:만} 마셔요' },
    { speakText: '나만 알아요.', display: '나{r:만} 알아요' },
    { speakText: '사탕을 하나만 먹어요.', display: '사탕을 하나{r:만} 먹어요' },
  ],
  unit21: [
    { speakText: '하나밖에 없어요.', display: '하나{r:밖에} {p:없어요} ○' },
    { speakText: '빵밖에 안 먹어요.', display: '빵{r:밖에} {p:안 먹어요} ○' },
    { speakText: '주스만 있어요.', display: '(주스밖에 있어요 × → 주스{r:만} 있어요 ○)' },
  ],
  unit22: [
    { speakText: '동생이 형보다 빨라요.', display: '동생이 형{r:보다} 빨라요' },
    { speakText: '오늘이 어제보다 따뜻해요.', display: '오늘이 어제{r:보다} 따뜻해요' },
    { speakText: '누구보다 빨라요.', display: '누구{r:보다} 빨라요' },
  ],
  unit24: [
    { speakText: '토끼같이 껑충 뛰어요.', display: '토끼{r:같이} 껑충 뛰어요' },
    { speakText: '구름같이 하얘요.', display: '구름{r:같이} 하얘요' },
    { speakText: '별처럼 반짝여요.', display: '별{r:처럼} 반짝여요' },
  ],
  unit25: [
    { speakText: '친구의 가방', display: '친구{r:의} 가방' },
    { speakText: '나의, 내', display: '나+의 → {p:내}' },
    { speakText: '너의, 네', display: '너+의 → {p:네}' },
    { speakText: '저의, 제', display: '저+의 → {p:제}' },
  ],
  unit26: [
    { speakText: '친구끼리 놀아요.', display: '친구{r:끼리} 놀아요' },
    { speakText: '우리끼리 이야기해요.', display: '우리{r:끼리} 이야기해요' },
    { speakText: '남자끼리, 여자끼리, 학생끼리', display: '남자{r:끼리} · 여자{r:끼리} · 학생{r:끼리}' },
  ],
  unit28: [
    { speakText: '할머니께서 웃으세요.', labelKey: 'elderSubject', display: '할머니{r:께서} 웃으세요' },
    { speakText: '부모님께 인사해요.', labelKey: 'elderRecipient', display: '부모님{r:께} 인사해요' },
  ],
  unit29: [
    { speakText: '수진아, 동생아', labelKey: 'batchimO', display: '수진{r:아}, 동생{r:아}' },
    { speakText: '민수야, 강아지야, 친구야', labelKey: 'batchimX', display: '민수{r:야}, 강아지{r:야}, 친구{r:야}' },
  ],
};
