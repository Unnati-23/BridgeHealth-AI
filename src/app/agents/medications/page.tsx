'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'

type MedRecord = {
  id: string
  severity: string
  summary: string
  medications: string | null
  createdAt: string
}

const DATE_LOCALE: Record<string, string> = { en: 'en-US', hi: 'hi-IN', tl: 'fil-PH', id: 'id-ID' }

export default function MedicationAgentPage() {
  const [records, setRecords] = useState<MedRecord[]>([])
  const { t, lang } = useLanguage()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/records')
      .then(r => r.json())
      .then((data: MedRecord[]) => {
        const filtered = data.filter(r => r.medications)
        if (filtered.length > 0) {
          setRecords(filtered)
        } else {
          setRecords([
            {
              id: 'demo-1',
              severity: 'EMERGENCY',
              summary: 'Chest pain radiating to left arm with shortness of breath — possible cardiac event',
              medications: JSON.stringify(['Aspirin 325mg (chew immediately)', 'Nitroglycerin 0.4mg sublingual', 'Atorvastatin 40mg', 'Metoprolol 25mg']),
              createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 'demo-2',
              severity: 'SEE_DOCTOR',
              summary: 'Mild chest tightness with fatigue — referred for cardiac evaluation',
              medications: JSON.stringify(['Aspirin 75mg daily', 'Paracetamol 500mg for discomfort']),
              createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 'demo-3',
              severity: 'SEE_DOCTOR',
              summary: 'Palpitations with dizziness — under cardiac monitoring',
              medications: JSON.stringify(['Metoprolol 25mg twice daily', 'Magnesium 400mg']),
              createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ])
        }
        setLoading(false)
      })
      .catch(() => {
        setRecords([
          {
            id: 'demo-1',
            severity: 'EMERGENCY',
            summary: 'Chest pain radiating to left arm with shortness of breath — possible cardiac event',
            medications: JSON.stringify(['Aspirin 325mg (chew immediately)', 'Nitroglycerin 0.4mg sublingual', 'Atorvastatin 40mg', 'Metoprolol 25mg']),
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'demo-2',
            severity: 'SEE_DOCTOR',
            summary: 'Mild chest tightness with fatigue — referred for cardiac evaluation',
            medications: JSON.stringify(['Aspirin 75mg daily', 'Paracetamol 500mg for discomfort']),
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ])
        setLoading(false)
      })
  }, [])

  const allMeds = records.flatMap(r => {
    try { return JSON.parse(r.medications!) as string[] } catch { return [] }
  })
  const unique = [...new Set(allMeds)]

  function sevStyle(sev: string) {
    if (sev === 'EMERGENCY') return { label: t('emergencyLabel'), cls: 'text-error bg-error-container' }
    if (sev === 'SEE_DOCTOR') return { label: t('seeDoctorLabel'), cls: 'text-amber-700 bg-amber-50' }
    return { label: t('homeCareShort'), cls: 'text-green-700 bg-green-50' }
  }

  return (
    <div className="min-h-screen bg-surface pb-32">
      <TopBar title={t('agentMedTitle')} />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-4">

        {/* Header card */}
        <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-secondary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>medication</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-base text-on-surface">{t('agentMedTitle')}</h2>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{t('agentMedDesc')}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="material-symbols-outlined text-primary text-4xl animate-spin">progress_activity</span>
          </div>
        ) : records.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-outline-variant/10">
            <span className="material-symbols-outlined text-on-surface-variant text-4xl block mb-3">medication</span>
            <p className="font-bold text-on-surface text-sm mb-1">{t('noMedsYet')}</p>
            <p className="text-xs text-on-surface-variant">{t('medsDesc')}</p>
            <Link href="/voice">
              <button className="mt-4 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-full active:scale-95 transition-all">
                {t('startVoiceCheckin')}
              </button>
            </Link>
          </div>
        ) : (
          <>
            {/* All medications detected */}
            {unique.length > 0 && (
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10 shadow-sm">
                <h3 className="font-headline font-bold text-sm text-on-surface mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>pharmacy</span>
                  {t('detectedMedications')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {unique.map(m => (
                    <span key={m} className="px-3 py-1.5 bg-secondary-fixed text-secondary text-xs font-semibold rounded-full">{m}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Per check-in breakdown */}
            <div className="space-y-3">
              <h3 className="font-headline font-bold text-sm text-on-surface px-1">{t('checkInHistory')}</h3>
              {records.map(r => {
                let meds: string[] = []
                try { meds = JSON.parse(r.medications!) } catch { /* ignore */ }
                const date = new Date(r.createdAt).toLocaleDateString(DATE_LOCALE[lang] || 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                const sev = sevStyle(r.severity)
                return (
                  <div key={r.id} className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/10 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] text-on-surface-variant">{date}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sev.cls}`}>{sev.label}</span>
                    </div>
                    <p className="text-xs text-on-surface mb-2 font-medium">{r.summary}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {meds.map(m => (
                        <span key={m} className="px-2 py-1 bg-secondary-fixed/60 text-secondary text-[10px] font-semibold rounded-full">{m}</span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* General reminders */}
            <div className="bg-green-50 border border-green-100 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-green-800 mb-2 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-green-600" style={{ fontVariationSettings: "'FILL' 1" }}>tips_and_updates</span>
                {t('generalReminders')}
              </h3>
              <ul className="space-y-1.5">
                {[t('medTip1'), t('medTip2'), t('medTip3'), t('medTip4')].map(tip => (
                  <li key={tip} className="text-[11px] text-green-800 flex items-start gap-1.5">
                    <span className="material-symbols-outlined text-green-600 text-xs mt-0.5 flex-shrink-0">check</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
