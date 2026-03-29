'use client'

import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useLanguage } from '@/contexts/LanguageContext'

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-surface pb-32">
      <TopBar showMenu showLogo />

      <main className="mt-24 px-6 max-w-lg mx-auto">
        {/* Greeting */}
        <section className="mb-8">
          <h2 className="text-3xl font-headline font-extrabold text-on-background leading-tight mb-1">
            {t('greeting')}, Julian
          </h2>
          <p className="text-on-surface-variant font-medium">{t('howFeeling')}</p>
        </section>

        {/* PRIMARY CTA → Voice */}
        <section className="mb-4">
          <Link href="/voice">
            <div className="relative overflow-hidden bg-gradient-to-br from-primary to-primary-container rounded-DEFAULT p-7 shadow-[0_20px_50px_rgba(0,71,141,0.2)] active:scale-95 transition-all duration-300 cursor-pointer">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
              <div className="flex items-center gap-5 relative z-10">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-white/30 animate-pulse flex-shrink-0">
                  <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>mic_none</span>
                </div>
                <div>
                  <h3 className="text-xl font-headline font-bold text-white mb-0.5">{t('speakSymptoms')}</h3>
                  <p className="text-on-primary-container/80 text-sm leading-relaxed">{t('voiceAiDesc')}</p>
                </div>
              </div>
            </div>
          </Link>
        </section>

        {/* SECONDARY CTA → Image Analysis */}
        <section className="mb-6">
          <Link href="/image">
            <div className="relative overflow-hidden bg-gradient-to-br from-tertiary to-secondary rounded-DEFAULT p-7 shadow-[0_20px_50px_rgba(0,0,0,0.08)] active:scale-95 transition-all duration-300 cursor-pointer">
              <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
              <div className="flex items-center gap-5 relative z-10">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-white/30 flex-shrink-0">
                  <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>photo_camera</span>
                </div>
                <div>
                  <h3 className="text-xl font-headline font-bold text-white mb-0.5">{t('analyzeImage')}</h3>
                  <p className="text-white/80 text-sm leading-relaxed">{t('imageAiDesc')}</p>
                </div>
              </div>
            </div>
          </Link>
        </section>

        {/* Bento Grid — Prescription + History */}
        <section className="grid mb-6" style={{ gridTemplateColumns: '1.2fr 0.8fr', gap: '1rem' }}>
          <Link href="/prescription">
            <div className="bg-surface-container-lowest p-5 rounded-DEFAULT flex flex-col justify-between shadow-sm border border-outline-variant/10 active:scale-95 transition-all cursor-pointer h-full min-h-[130px]">
              <div className="w-10 h-10 bg-secondary-fixed text-on-secondary-fixed-variant rounded-full flex items-center justify-center mb-3">
                <span className="material-symbols-outlined">prescriptions</span>
              </div>
              <div>
                <h4 className="font-headline font-bold text-base text-on-surface">{t('scanPrescriptionShort')}</h4>
                <p className="text-xs text-on-surface-variant mt-0.5">{t('findCheaperAlt')}</p>
              </div>
            </div>
          </Link>
          <Link href="/history">
            <div className="bg-surface-container-low p-5 rounded-DEFAULT flex flex-col justify-between active:scale-95 transition-all cursor-pointer h-full min-h-[130px]">
              <div className="w-10 h-10 bg-primary-fixed-dim text-on-primary-fixed-variant rounded-full flex items-center justify-center mb-3">
                <span className="material-symbols-outlined">history</span>
              </div>
              <div>
                <h4 className="font-headline font-bold text-base text-on-surface">{t('historyLabel')}</h4>
                <p className="text-xs text-on-surface-variant mt-0.5">{t('pastReports')}</p>
              </div>
            </div>
          </Link>
        </section>

        {/* AI Agents Section */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-headline font-bold text-base text-on-surface">{t('aiAgentsTitle')}</h3>
              <p className="text-[11px] text-on-surface-variant mt-0.5">{t('aiAgentsSubtitle')}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { icon: 'monitoring',     title: t('agentHealthTitle'),   desc: t('agentHealthDesc'),   color: 'text-primary',   bg: 'bg-primary-fixed',    href: '/history' },
              { icon: 'medication',     title: t('agentMedTitle'),      desc: t('agentMedDesc'),      color: 'text-secondary', bg: 'bg-secondary-fixed',  href: '/agents/medications' },
              { icon: 'schedule_send',  title: t('agentFollowupTitle'), desc: t('agentFollowupDesc'), color: 'text-tertiary',  bg: 'bg-tertiary-fixed',   href: '/agents/followup' },
              { icon: 'trending_up',    title: t('agentTrendTitle'),    desc: t('agentTrendDesc'),    color: 'text-primary',   bg: 'bg-primary-fixed',    href: '/agents/trends' },
              { icon: 'local_hospital', title: t('agentClinicTitle'),   desc: t('agentClinicDesc'),   color: 'text-error',     bg: 'bg-error-container',  href: '/agents/clinics' },
              { icon: 'assignment',     title: t('agentPrepTitle'),     desc: t('agentPrepDesc'),     color: 'text-secondary', bg: 'bg-secondary-fixed',  href: '/agents/prep' },
            ].map((agent) => (
              <Link key={agent.icon} href={agent.href}>
                <div className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/10 shadow-sm flex flex-col gap-2 active:scale-95 transition-all cursor-pointer h-full">
                  <div className="flex items-center justify-between">
                    <div className={`w-9 h-9 rounded-full ${agent.bg} flex items-center justify-center flex-shrink-0`}>
                      <span className={`material-symbols-outlined ${agent.color} text-lg`} style={{ fontVariationSettings: "'FILL' 1" }}>{agent.icon}</span>
                    </div>
                    <span className="material-symbols-outlined text-outline-variant text-sm">chevron_right</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-on-surface leading-tight">{agent.title}</p>
                    <p className="text-[10px] text-on-surface-variant mt-1 leading-relaxed">{agent.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Daily Insight */}
        <section className="mb-6">
          <div className="bg-surface-container-lowest p-5 rounded-DEFAULT border-l-4 border-yellow-400 shadow-sm flex gap-4 items-start">
            <div className="p-2 bg-yellow-50 rounded-lg flex-shrink-0">
              <span className="material-symbols-outlined text-yellow-600" style={{ fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase mb-1 block">{t('dailyInsight')}</span>
              <h4 className="font-bold text-on-surface text-sm mb-0.5">{t('hydrationTitle')}</h4>
              <p className="text-xs text-on-surface-variant leading-snug">{t('hydrationDesc')}</p>
            </div>
          </div>
        </section>

        {/* Care Status */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-headline font-bold text-base">{t('careStatus')}</h3>
            <Link href="/treatment">
              <span className="text-primary text-sm font-semibold cursor-pointer">{t('viewAll')}</span>
            </Link>
          </div>
          <Link href="/treatment">
            <div className="bg-surface-container-low rounded-DEFAULT p-4 flex items-center gap-4 cursor-pointer active:scale-95 transition-all">
              <div className="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-on-tertiary-fixed">medical_services</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-on-surface">{t('cardiologyFollowup')}</p>
                <p className="text-xs text-on-surface-variant">{t('scheduledTomorrow')}</p>
              </div>
              <span className="material-symbols-outlined text-outline-variant">chevron_right</span>
            </div>
          </Link>
        </section>

        {/* Quick Actions Row */}
        <section className="grid grid-cols-3 gap-3">
          <Link href="/check-in">
            <div className="bg-surface-container-lowest p-4 rounded-DEFAULT text-center shadow-sm active:scale-95 transition-all cursor-pointer">
              <span className="material-symbols-outlined text-primary text-2xl block mb-1">checklist</span>
              <span className="text-[11px] font-bold text-on-surface-variant">{t('checkIn')}</span>
            </div>
          </Link>
          <Link href="/emergency">
            <div className="bg-surface-container-lowest p-4 rounded-DEFAULT text-center shadow-sm active:scale-95 transition-all cursor-pointer">
              <span className="material-symbols-outlined text-error text-2xl block mb-1">emergency_home</span>
              <span className="text-[11px] font-bold text-on-surface-variant">{t('emergency')}</span>
            </div>
          </Link>
          <Link href="/family-alert">
            <div className="bg-surface-container-lowest p-4 rounded-DEFAULT text-center shadow-sm active:scale-95 transition-all cursor-pointer">
              <span className="material-symbols-outlined text-tertiary text-2xl block mb-1">family_restroom</span>
              <span className="text-[11px] font-bold text-on-surface-variant">{t('family')}</span>
            </div>
          </Link>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
