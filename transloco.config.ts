import { TranslocoGlobalConfig } from '@jsverse/transloco-utils';

export const ALL_LANGUAGES = [
  { key: 'en', icon: 'assets/images/en.png', locale: 'en-GB' },
  { key: 'de', icon: 'assets/images/de.png', locale: 'de-DE' },
  { key: 'vi', icon: 'assets/images/vi.png', locale: 'vi-VN' },
];
const config: TranslocoGlobalConfig = {
  rootTranslationsPath: 'public/i18n/',
  langs: ALL_LANGUAGES.map((e) => e.key),
  keysManager: {},
};

export default config;
