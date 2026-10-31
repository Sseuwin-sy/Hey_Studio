import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ko from './locales/ko.json'
import zh from './locales/zh.json'

const savedLanguage = localStorage.getItem('recall-language')
const initialLanguage = savedLanguage === 'en' || savedLanguage === 'zh' ? savedLanguage : 'ko'

i18n.use(initReactI18next).init({
  resources: { ko: { translation: ko }, en: { translation: en }, zh: { translation: zh } },
  lng: initialLanguage,
  fallbackLng: 'ko',
  interpolation: { escapeValue: false },
})

export default i18n
