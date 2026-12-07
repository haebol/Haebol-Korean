import { SupportedLanguage } from '../types';
import { LocalizedTipLines } from '../utils/renderColoredTipText';
import { ParticleUnitId } from './particleWorksheetData';
import { PARTICLE_TEACHER_TIP_TRANSLATIONS_PART1 } from './particleTeacherTipTranslationsPart1';
import { PARTICLE_TEACHER_TIP_TRANSLATIONS_PART2 } from './particleTeacherTipTranslationsPart2';

export const PARTICLE_TEACHER_TIP_TRANSLATIONS: Partial<
  Record<ParticleUnitId, Record<SupportedLanguage, LocalizedTipLines>>
> = {
  ...PARTICLE_TEACHER_TIP_TRANSLATIONS_PART1,
  ...PARTICLE_TEACHER_TIP_TRANSLATIONS_PART2,
};
