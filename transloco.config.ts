import { TranslocoGlobalConfig } from '@jsverse/transloco-utils';

export const ALL_LANGUAGES = [
  { key: 'en', icon: 'assets/images/en.png' },
  { key: 'de', icon: 'assets/images/de.png' },
  { key: 'vi', icon: 'assets/images/vi.png' },
];
const config: TranslocoGlobalConfig = {
  rootTranslationsPath: 'public/i18n/',
  langs: ALL_LANGUAGES.map((e) => e.key),
  keysManager: {},
};

export default config;
