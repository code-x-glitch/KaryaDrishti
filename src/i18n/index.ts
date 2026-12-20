import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import kn from './locales/kn.json';
import hi from './locales/hi.json';

const STORAGE_KEY = 'kd-lang';
const supported = ['en', 'kn', 'hi'] as const;
type Lang = (typeof supported)[number];

function initialLang(): Lang {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && supported.includes(stored as Lang)) return stored as Lang;
  return 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    kn: { translation: kn },
    hi: { translation: hi },
  },
  lng: initialLang(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

document.documentElement.lang = i18n.language;

export function setLanguage(lang: Lang) {
  i18n.changeLanguage(lang);
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
}

export default i18n;
