import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import locales
import uzCommon from './locales/uz/common.json';
import uzClinic from './locales/uz/clinic.json';
import uzEducation from './locales/uz/education.json';

import ruCommon from './locales/ru/common.json';
import ruClinic from './locales/ru/clinic.json';
import ruEducation from './locales/ru/education.json';

import enCommon from './locales/en/common.json';
import enClinic from './locales/en/clinic.json';
import enEducation from './locales/en/education.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      uz: { common: uzCommon, clinic: uzClinic, education: uzEducation },
      ru: { common: ruCommon, clinic: ruClinic, education: ruEducation },
      en: { common: enCommon, clinic: enClinic, education: enEducation },
    },
    fallbackLng: 'uz',
    ns: ['common', 'clinic', 'education'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
