'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { LangCode } from '@/lib/translations'

const languages: { code: LangCode; name: string; native: string; flag: string }[] = [
  { code: 'en', name: 'English', native: 'Default Language', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi',   native: 'हिन्दी',           flag: '🇮🇳' },
  { code: 'tl', name: 'Tagalog', native: 'Filipino',         flag: '🇵🇭' },
  { code: 'id', name: 'Bahasa',  native: 'Indonesia',        flag: '🇮🇩' },
]

export default function LanguageSelectionPage() {
  const { lang, setLang, t } = useLanguage()
  const router = useRouter()

  // Clear session every time language screen opens so the full flow always runs
  useEffect(() => {
    localStorage.removeItem('bh_logged_in')
    localStorage.removeItem('bh_biometric_registered')
    localStorage.removeItem('bh_credential_id')
    localStorage.removeItem('bh_location')
    localStorage.removeItem('bh_user_name')
    localStorage.removeItem('bh_user_identifier')
  }, [])

  function handleSelect(code: LangCode) {
    setLang(code)
  }

  function handleContinue() {
    router.push('/login')
  }

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-6 py-12 max-w-4xl mx-auto overflow-hidden">
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-fixed-dim/20 rounded-full blur-[120px] -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-tertiary-fixed/20 rounded-full blur-[120px] -z-10" />

      {/* Logo + Brand */}
      <header className="text-center mb-14 space-y-5">
        <div className="inline-flex items-center justify-center p-8 bg-white/70 backdrop-blur-xl rounded-xl shadow-xl shadow-primary/5 border border-white/40">
          <span className="material-symbols-outlined text-6xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
            monitor_heart
          </span>
        </div>
        <div className="space-y-1">
          <h1 className="font-headline font-extrabold text-4xl tracking-tight bg-gradient-to-br from-primary to-primary-container bg-clip-text text-transparent pb-1">
            {t('appName')}
          </h1>
          <p className="font-headline text-secondary text-lg font-medium tracking-wide">
            {t('appTagline')}
          </p>
        </div>
      </header>

      {/* Language grid */}
      <section className="w-full max-w-2xl">
        <h2 className="font-headline font-bold text-xl text-center mb-7 text-on-surface-variant">
          {t('chooseLanguage')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {languages.map((language) => {
            const isSelected = lang === language.code
            return (
              <button
                key={language.code}
                onClick={() => handleSelect(language.code)}
                className={`flex items-center p-6 rounded-DEFAULT bg-surface-container-lowest hover:bg-surface-container-low transition-all border active:scale-95 cursor-pointer w-full text-left ${
                  isSelected ? 'border-primary/30 ring-2 ring-primary/20' : 'border-outline-variant/10'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center mr-4 text-2xl flex-shrink-0">
                  {language.flag}
                </div>
                <div className="flex-grow">
                  <span className="block font-headline font-bold text-on-surface">{language.name}</span>
                  <span className="text-xs text-on-surface-variant">{language.native}</span>
                </div>
                {isSelected && (
                  <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                    check_circle
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <footer className="mt-14 w-full max-w-2xl">
        <button
          onClick={handleContinue}
          className="block w-full py-4 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-bold text-lg text-center shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-95 cursor-pointer"
        >
          {t('continueBtn')}
        </button>
        <p className="text-center text-on-surface-variant text-sm mt-5 px-8">
          {t('privacyNote')}{' '}
          <span className="text-primary font-semibold cursor-pointer hover:underline">{t('privacyPolicy')}</span>
          {' '}{lang === 'en' ? 'and' : lang === 'hi' ? 'और' : lang === 'tl' ? 'at' : 'dan'}{' '}
          <span className="text-primary font-semibold cursor-pointer hover:underline">{t('termsOfService')}</span>.
        </p>
      </footer>
    </main>
  )
}
