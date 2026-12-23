import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './fr';
import en from './en';

const saved = localStorage.getItem('fitquest_lang');
const wanted = saved ?? (navigator.language?.startsWith('fr') ? 'fr' : 'en');

const mark = language => { document.documentElement.lang = language; };
i18n.on('languageChanged', mark);

i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: wanted === 'en' ? 'en' : 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
});

export default i18n;
