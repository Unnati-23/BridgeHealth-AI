'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { LangCode, TranslationKey } from '@/lib/translations'
import en from '@/i18n/en.json'
import hi from '@/i18n/hi.json'
import tl from '@/i18n/tl.json'
import id from '@/i18n/id.json'

const translations = { en, hi, tl, id } as Record<LangCode, Record<string, string>>

type LanguageContextType = {
  lang: LangCode
  setLang: (l: LangCode) => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: (key) => translations.en[key],
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>('en')

  useEffect(() => {
    const saved = localStorage.getItem('bh_language') as LangCode | null
    if (saved && translations[saved]) setLangState(saved)
  }, [])

  function setLang(l: LangCode) {
    setLangState(l)
    localStorage.setItem('bh_language', l)
  }

  function t(key: TranslationKey): string {
    return translations[lang]?.[key] ?? translations.en[key]
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
