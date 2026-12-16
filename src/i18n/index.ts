import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locals/en.json'
import ar from './locals/ar.json'

const savedLanguage = localStorage.getItem(
  'kloudspot_language'
)

const initialLanguage =
  savedLanguage === 'ar' ? 'ar' : 'en'

function applyLanguage(language: string) {
  const lang = language === 'ar' ? 'ar' : 'en'

  document.documentElement.lang = lang

  document.documentElement.dir =
    lang === 'ar' ? 'rtl' : 'ltr'

  localStorage.setItem(
    'kloudspot_language',
    lang
  )
}

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: en,
    },
    ar: {
      translation: ar,
    },
  },

  lng: initialLanguage,

  fallbackLng: 'en',

  supportedLngs: ['en', 'ar'],

  interpolation: {
    escapeValue: false,
  },
})

applyLanguage(initialLanguage)

i18n.on('languageChanged', applyLanguage)

export default i18n