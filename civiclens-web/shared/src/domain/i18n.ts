/** Ported from lib/core/services/localization_service.dart. */
import translations from '../data/translations.json'

export type LanguageCode = keyof typeof translations
export type TranslationKey = keyof (typeof translations)['en']['strings']
export const LANGUAGE_CODES = Object.keys(translations) as LanguageCode[]
export const LANGUAGES = LANGUAGE_CODES.map((code) => ({
  code,
  name: translations[code].name,
  nativeName: translations[code].nativeName,
}))

export function translate(
  language: LanguageCode,
  key: TranslationKey,
  params: Record<string, string> = {},
): string {
  const strings: Partial<Record<TranslationKey, string>> = translations[language].strings
  const text = strings[key] ?? translations.en.strings[key] ?? key
  return Object.entries(params).reduce((out, [name, value]) => out.replaceAll(`{${name}}`, value), text)
}
