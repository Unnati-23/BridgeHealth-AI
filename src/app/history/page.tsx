'use client'

import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useLanguage } from '@/contexts/LanguageContext'

export default function HistoryPage() {
  const { t } = useLanguage()

  const records = [
    {
      date: 'Today, 10:42 AM',
      title: 'Voice Check-in — Chest Pain',
      summary: 'Severe chest pain radiating to left arm, shortness of breath, sweating. Classified as EMERGENCY. Directed to nearest cardiac centre.',
      icon: 'emergency',
      iconColor: 'text-error',
      iconBg: 'bg-error-container',
      status: 'EMERGENCY',
      statusClass: 'text-error bg-error-container',
      href: '/treatment',
    },
    {
      date: 'Today, 10:44 AM',
      title: 'MedGemma Assessment',
      summary: 'Possible acute myocardial infarction (heart attack). Aspirin 325mg advised immediately. Caregiver WhatsApp alert sent. Fortis Heart Institute — 3.4 km identified.',
      icon: 'psychology',
      iconColor: 'text-tertiary',
      iconBg: 'bg-tertiary-fixed',
      status: 'Reviewed',
      statusClass: 'text-emerald-700 bg-emerald-50',
      href: '/treatment',
    },
    {
      date: '18 Mar, 3:15 PM',
      title: 'Voice Check-in — Palpitations',
      summary: 'Rapid heartbeat and dizziness for 15 minutes. Classified as SEE_DOCTOR. ECG recommended within 24 hours.',
      icon: 'mic_none',
      iconColor: 'text-primary',
      iconBg: 'bg-primary-fixed',
      status: 'See Doctor',
      statusClass: 'text-amber-700 bg-amber-50',
      href: '/treatment',
    },
    {
      date: '10 Mar, 9:00 AM',
      title: 'Voice Check-in — Chest Tightness',
      summary: 'Pressure-like chest tightness on exertion, mild fatigue. Classified as SEE_DOCTOR. Cardiac evaluation and Holter monitor advised.',
      icon: 'mic_none',
      iconColor: 'text-primary',
      iconBg: 'bg-primary-fixed',
      status: 'See Doctor',
      statusClass: 'text-amber-700 bg-amber-50',
      href: '/treatment',
    },
    {
      date: '2 Mar, 7:30 PM',
      title: 'MedGemma Assessment',
      summary: 'Recurrent chest tightness pattern detected. Atorvastatin and Metoprolol dosage review recommended. Follow-up scheduled for 48 hrs.',
      icon: 'psychology',
      iconColor: 'text-tertiary',
      iconBg: 'bg-tertiary-fixed',
      status: 'Reviewed',
      statusClass: 'text-emerald-700 bg-emerald-50',
      href: '/treatment',
    },
  ]

  return (
    <div className="min-h-screen bg-background pb-32">
      <TopBar title={t('healthTimeline')} showMenu />

      <main className="pt-24 px-6 max-w-2xl mx-auto">

        {/* Summary stats */}
        <section className="grid grid-cols-3 gap-3 mb-7">
          {[
            { label: t('recordsLabel'),   value: '31', icon: 'folder_open' },
            { label: t('thisWeekLabel'),  value: '5',  icon: 'today'       },
            { label: t('aiReviewsLabel'), value: '24', icon: 'psychology'  },
          ].map((s) => (
            <div key={s.label} className="bg-surface-container-lowest p-4 rounded-DEFAULT shadow-sm text-center">
              <span className="material-symbols-outlined text-primary text-xl block mb-1">{s.icon}</span>
              <p className="font-headline font-extrabold text-xl text-on-surface">{s.value}</p>
              <p className="text-[10px] text-on-surface-variant font-semibold uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Timeline */}
        <section className="space-y-3">
          <h3 className="font-headline font-bold text-base text-on-surface mb-1">{t('recentActivity')}</h3>
          {records.map((r) => (
            <Link key={r.title + r.date} href={r.href}>
              <div className="bg-surface-container-lowest p-5 rounded-DEFAULT shadow-sm flex gap-4 items-start active:scale-[0.98] transition-all cursor-pointer border border-outline-variant/10">
                <div className={`w-11 h-11 rounded-full ${r.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <span className={`material-symbols-outlined ${r.iconColor}`}>{r.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="font-bold text-on-surface text-sm">{r.title}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0 ${r.statusClass}`}>
                      {r.status}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{r.summary}</p>
                  <p className="text-[10px] text-outline mt-1.5 font-medium">{r.date}</p>
                </div>
                <span className="material-symbols-outlined text-outline-variant text-xl self-center">chevron_right</span>
              </div>
            </Link>
          ))}
        </section>

        {/* Start new check-in CTA */}
        <div className="mt-6">
          <Link href="/voice">
            <button className="w-full py-4 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all">
              <span className="material-symbols-outlined">mic_none</span>
              {t('recordNewSymptoms')}
            </button>
          </Link>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
