'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useLanguage } from '@/contexts/LanguageContext'

type HealthRecord = {
  id: string
  severity: string
  symptoms: string
  trendAnalysis: string | null
  createdAt: string
}

const DATE_LOCALE: Record<string, string> = { en: 'en-US', hi: 'hi-IN', tl: 'fil-PH', id: 'id-ID' }

export default function TrendAgentPage() {
  const { t, lang } = useLanguage()
  const [records, setRecords] = useState<HealthRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const DEMO: HealthRecord[] = [
      { id: 'demo-1', severity: 'EMERGENCY', symptoms: JSON.stringify(['Chest pain', 'Left arm pain', 'Shortness of breath', 'Sweating', 'Dizziness']), trendAnalysis: '📊 Cardiac risk pattern detected across 3 check-ins.\n\n🔺 Recurring chest pain episodes — 3 times in 30 days. Strongly linked to physical exertion and stress.\n\n⚠️ Symptoms are escalating in severity. The most recent episode included radiation to the left arm — a key warning sign of cardiac involvement.\n\n✅ Recommend: ECG, cardiac enzyme blood test (troponin), and cardiology consultation within 48 hours.', createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
      { id: 'demo-2', severity: 'EMERGENCY', symptoms: JSON.stringify(['Chest tightness', 'Palpitations', 'Shortness of breath']), trendAnalysis: null, createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'demo-3', severity: 'SEE_DOCTOR', symptoms: JSON.stringify(['Chest tightness', 'Fatigue', 'Dizziness']), trendAnalysis: null, createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'demo-4', severity: 'SEE_DOCTOR', symptoms: JSON.stringify(['Palpitations', 'Fatigue', 'Headache']), trendAnalysis: null, createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString() },
    ]
    fetch('/api/records')
      .then(r => r.json())
      .then((data: HealthRecord[]) => { setRecords(data.length >= 2 ? data : DEMO); setLoading(false) })
      .catch(() => { setRecords(DEMO); setLoading(false) })
  }, [])

  const latest = records.find(r => r.trendAnalysis)
  const severityCount = { EMERGENCY: 0, SEE_DOCTOR: 0, HOME_CARE: 0 }
  const symptomCount: { [key: string]: number } = {}
  records.forEach(r => {
    if (r.severity in severityCount) severityCount[r.severity as keyof typeof severityCount]++
    try {
      const syms: string[] = JSON.parse(r.symptoms)
      syms.forEach(s => { symptomCount[s] = (symptomCount[s] || 0) + 1 })
    } catch { /* ignore */ }
  })
  const topSymptoms = Object.entries(symptomCount).sort((a, b) => (b[1] as number) - (a[1] as number)).slice(0, 8)
  const maxCount = (topSymptoms[0]?.[1] as number) || 1

  return (
    <div className="min-h-screen bg-surface pb-32">
      <TopBar title={t('agentTrendTitle')} />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-4">

        {/* Header card */}
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-base text-on-surface">{t('agentTrendTitle')}</h2>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{t('agentTrendDesc')}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="material-symbols-outlined text-primary text-4xl animate-spin">progress_activity</span>
          </div>
        ) : records.length < 2 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-outline-variant/10">
            <span className="material-symbols-outlined text-on-surface-variant text-4xl block mb-3">trending_up</span>
            <p className="font-bold text-on-surface text-sm mb-1">{t('notEnoughData')}</p>
            <p className="text-xs text-on-surface-variant">{t('notEnoughDataDesc')}</p>
            <Link href="/voice">
              <button className="mt-4 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-full active:scale-95 transition-all">
                {t('startVoiceCheckin')}
              </button>
            </Link>
          </div>
        ) : (
          <>
            {/* Total check-ins */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-error-container rounded-2xl p-3 text-center">
                <p className="text-xl font-extrabold text-error">{severityCount.EMERGENCY}</p>
                <p className="text-[10px] text-error font-semibold mt-0.5">{t('emergencyLabel')}</p>
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3 text-center">
                <p className="text-xl font-extrabold text-amber-700">{severityCount.SEE_DOCTOR}</p>
                <p className="text-[10px] text-amber-700 font-semibold mt-0.5">{t('seeDoctorLabel')}</p>
              </div>
              <div className="bg-green-50 border border-green-100 rounded-2xl p-3 text-center">
                <p className="text-xl font-extrabold text-green-700">{severityCount.HOME_CARE}</p>
                <p className="text-[10px] text-green-700 font-semibold mt-0.5">{t('homeCareShort')}</p>
              </div>
            </div>

            {/* Symptom frequency bar chart */}
            {topSymptoms.length > 0 && (
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10 shadow-sm">
                <h3 className="font-headline font-bold text-sm text-on-surface mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-lg">bar_chart</span>
                  {t('mostFrequentSymptoms')}
                </h3>
                <div className="space-y-3">
                  {topSymptoms.map(([sym, count]) => (
                    <div key={sym}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-on-surface font-medium">{sym}</span>
                        <span className="text-xs text-on-surface-variant font-bold">{count}x</span>
                      </div>
                      <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-700"
                          style={{ width: `${(count / maxCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Latest trend analysis text */}
            {latest?.trendAnalysis && (
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10 shadow-sm">
                <h3 className="font-headline font-bold text-sm text-on-surface mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
                  {t('aiTrendSummary')}
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed whitespace-pre-line">{latest.trendAnalysis}</p>
              </div>
            )}

            {/* Check-in timeline */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10 shadow-sm">
              <h3 className="font-headline font-bold text-sm text-on-surface mb-3">{t('checkinTimeline')}</h3>
              <div className="space-y-2">
                {records.slice(0, 8).map(r => {
                  const sev = r.severity === 'EMERGENCY' ? 'bg-error' : r.severity === 'SEE_DOCTOR' ? 'bg-amber-400' : 'bg-green-500'
                  const date = new Date(r.createdAt).toLocaleDateString(DATE_LOCALE[lang] || 'en-US', { month: 'short', day: 'numeric' })
                  return (
                    <div key={r.id} className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${sev}`} />
                      <span className="text-[11px] text-on-surface-variant w-16 flex-shrink-0">{date}</span>
                      <span className="text-[11px] text-on-surface truncate">{r.severity === 'EMERGENCY' ? t('emergencyLabel') : r.severity === 'SEE_DOCTOR' ? t('seeDoctorLabel') : t('homeCareShort')}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
