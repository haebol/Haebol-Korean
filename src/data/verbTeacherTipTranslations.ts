import { SupportedLanguage } from '../types';
import { LocalizedTipLines } from '../utils/renderColoredTipText';
import {
  VERB_TEACHER_TIP_TRANSLATIONS_PART1,
  VerbTipUnitPart1,
} from './verbTeacherTipTranslationsPart1';
import {
  VERB_TEACHER_TIP_TRANSLATIONS_PART2,
  VerbTipUnitPart2,
} from './verbTeacherTipTranslationsPart2';

export type VerbTipUnitId = VerbTipUnitPart1 | VerbTipUnitPart2;

export const VERB_TEACHER_TIP_TRANSLATIONS: Record<
  VerbTipUnitId,
  Record<SupportedLanguage, LocalizedTipLines>
> = {
  ...VERB_TEACHER_TIP_TRANSLATIONS_PART1,
  ...VERB_TEACHER_TIP_TRANSLATIONS_PART2,
};
