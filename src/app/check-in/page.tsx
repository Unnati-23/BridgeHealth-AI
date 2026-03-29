'use client'

import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useLanguage } from '@/contexts/LanguageContext'

export default function CheckInPage() {
  const { t } = useLanguage()

  const trendDays = [
    { day: t('dayMon'), color: 'bg-error',         pos: 'mb-2'  },
    { day: t('dayTue'), color: 'bg-error',         pos: 'mb-4'  },
    { day: t('dayWed'), color: 'bg-amber-500',     pos: 'mb-1'  },
    { day: t('dayThu'), color: 'bg-amber-500',     pos: 'mb-8'  },
    { day: t('dayFri'), color: 'bg-tertiary-fixed', pos: 'mb-12' },
    { day: t('daySat'), color: 'bg-tertiary-fixed', pos: 'mb-14' },
  ]

  return (
    <div className="min-h-screen bg-background pb-32">
      <TopBar showMenu showLogo />

      <main className="pt-24 px-6 max-w-2xl mx-auto space-y-6">

        {/* Greeting */}
        <section className="flex justify-between items-center">
          <div>
            <h2 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface">{t('goodMorning')}</h2>
            <p className="text-on-surface-variant font-medium mt-0.5">{t('readyForCheckin')}</p>
          </div>
          <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center">
            <span className="material-symbols-outlined text-amber-500 text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>light_mode</span>
          </div>
        </section>

        {/* Improving status pill */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full shadow-md bg-emerald-600">
            <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1, 'wght' 700" }}>check_circle</span>
            <span className="text-white font-headline font-bold text-sm tracking-wide uppercase">{t('youAreImproving')}</span>
          </div>
        </div>

        {/* Voice check-in card */}
        <section className="bg-surface-container-lowest rounded-xl p-7 shadow-[0_20px_50px_rgba(0,71,141,0.08)] border border-white/40">
          <h3 className="font-headline text-xl font-bold text-primary mb-5">{t('howFeeling')}</h3>
          <div className="flex flex-col items-center space-y-4">
            <Link href="/voice">
              <button className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-300">
                <span className="material-symbols-outlined text-white text-3xl">mic_none</span>
              </button>
            </Link>
            <p className="text-on-surface-variant text-xs font-semibold tracking-wide uppercase">{t('tapToSpeak')}</p>
          </div>

          {/* Yesterday comparison */}
          <div className="mt-8 p-4 bg-surface-container-low rounded-DEFAULT border border-outline-variant/10">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-secondary flex-shrink-0">history</span>
              <div>
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">{t('yesterdayYouSaid')}</p>
                <p className="text-on-surface text-sm leading-relaxed">
                  &ldquo;{t('yesterdayQuote')}&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Recovery Trend chart */}
        <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
          <h4 className="font-headline font-bold text-on-surface mb-5">{t('recoveryTrend')}</h4>
          <div className="relative h-32 flex items-end justify-between px-2">
            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="trend" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%"   stopColor="#ba1a1a" />
                  <stop offset="50%"  stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <path d="M 10 90 L 70 80 L 130 100 L 200 60 L 265 40 L 340 28"
                fill="none" stroke="url(#trend)" strokeLinecap="round" strokeWidth="3" />
            </svg>
            {trendDays.map(({ day, color, pos }) => (
              <div key={day} className="relative flex flex-col items-center z-10">
                <div className={`w-3 h-3 rounded-full ${color} ${pos} border-2 border-white shadow-sm`} />
                <span className="text-[10px] font-bold text-on-surface-variant">{day}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-between items-center px-1">
            <span className="text-xs font-semibold text-error">{t('struggling')}</span>
            <div className="h-1 flex-1 mx-3 bg-surface-container-high rounded-full overflow-hidden">
              <div className="h-full w-4/5 bg-gradient-to-r from-error via-amber-500 to-tertiary-fixed" />
            </div>
            <span className="text-xs font-semibold text-tertiary">{t('optimal')}</span>
          </div>
        </section>

        {/* Health Fact */}
        <section className="bg-primary/5 rounded-xl p-5 border border-primary/10 flex gap-4">
          <div className="shrink-0 w-12 h-12 rounded-DEFAULT bg-primary-fixed flex items-center justify-center">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
          </div>
          <div>
            <h5 className="font-bold text-primary mb-1 text-sm">{t('didYouKnow')}</h5>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {t('sleepFact')}
            </p>
          </div>
        </section>

        {/* Navigation shortcuts */}
        <div className="grid grid-cols-2 gap-3 pb-2">
          <Link href="/history">
            <div className="bg-surface-container-lowest p-4 rounded-DEFAULT shadow-sm flex items-center gap-3 active:scale-95 transition-all cursor-pointer border border-outline-variant/10">
              <span className="material-symbols-outlined text-secondary">history</span>
              <span className="font-bold text-sm text-on-surface">{t('viewHistory')}</span>
            </div>
          </Link>
          <Link href="/treatment">
            <div className="bg-surface-container-lowest p-4 rounded-DEFAULT shadow-sm flex items-center gap-3 active:scale-95 transition-all cursor-pointer border border-outline-variant/10">
              <span className="material-symbols-outlined text-primary">medical_services</span>
              <span className="font-bold text-sm text-on-surface">{t('myTreatment')}</span>
            </div>
          </Link>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
