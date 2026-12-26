/** Languages of the README, in the order of its selector. Each translation lives in docs/<code>/README.md. */
export const LANGUAGES: { code: string; name: string; rtl?: boolean }[] = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'العربية', rtl: true },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'ja-JP', name: '日本語' },
  { code: 'ko-KR', name: '한국어' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'ru', name: 'Русский' },
  { code: 'vi-VN', name: 'Tiếng Việt' },
  { code: 'th', name: 'ไทย' },
  { code: 'de-DE', name: 'Deutsch' },
  { code: 'es', name: 'Español' },
  { code: 'uk-UA', name: 'Українська' },
  { code: 'pl', name: 'Polski' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'it-IT', name: 'Italiano' },
  { code: 'fr-FR', name: 'Français' },
]
export const TRANSLATIONS = LANGUAGES.filter(({ code }) => code !== 'en')
