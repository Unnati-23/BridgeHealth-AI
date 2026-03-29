'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'

type Clinic = { name: string; type: string; note: string; action: string }
type ClinicRecord = {
  id: string
  severity: string
  summary: string
  nearbyClinics: string | null
  createdAt: string
}

const DATE_LOCALE: Record<string, string> = { en: 'en-US', hi: 'hi-IN', tl: 'fil-PH', id: 'id-ID' }

export default function ClinicsAgentPage() {
  const [records, setRecords] = useState<ClinicRecord[]>([])
  const { t, lang } = useLanguage()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const DEMO: ClinicRecord[] = [
      {
        id: 'demo-1', severity: 'EMERGENCY',
        summary: 'Chest pain radiating to left arm — possible cardiac event',
        nearbyClinics: JSON.stringify([
          { name: 'AIIMS Emergency, New Delhi', type: 'Emergency Room', note: '2.1 km · Open 24/7 · Cardiac unit available', action: 'https://maps.google.com/?q=AIIMS+Emergency+New+Delhi' },
          { name: 'Fortis Heart Institute', type: 'Clinic', note: '3.4 km · Cardiology specialist · Open now', action: 'https://maps.google.com/?q=Fortis+Heart+Institute' },
          { name: 'Apollo Hospitals, Sarita Vihar', type: 'Emergency Room', note: '4.8 km · 24/7 Cardiac ICU', action: 'https://maps.google.com/?q=Apollo+Hospitals+Sarita+Vihar' },
          { name: 'Practo Cardiology Consult', type: 'Telehealth', note: 'Online · Cardiologist in 20 min · ₹499', action: 'https://practo.com' },
        ]),
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'demo-2', severity: 'SEE_DOCTOR',
        summary: 'Chest tightness and palpitations — cardiac evaluation advised',
        nearbyClinics: JSON.stringify([
          { name: 'Max Super Speciality Hospital', type: 'Clinic', note: '1.9 km · Cardiology OPD · Open 9AM–5PM', action: 'https://maps.google.com/?q=Max+Super+Speciality+Hospital' },
          { name: 'PHC Sector 12 (Govt)', type: 'Clinic', note: '2.6 km · Free ECG · Open 8AM–2PM', action: 'https://maps.google.com/?q=PHC+Sector+12' },
        ]),
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ]
    fetch('/api/records')
      .then(r => r.json())
      .then((data: ClinicRecord[]) => {
        const filtered = data.filter(r => r.nearbyClinics)
        setRecords(filtered.length > 0 ? filtered : DEMO)
        setLoading(false)
      })
      .catch(() => { setRecords(DEMO); setLoading(false) })
  }, [])

  const latest = records[0]
  let latestClinics: Clinic[] = []
  try { if (latest?.nearbyClinics) latestClinics = JSON.parse(latest.nearbyClinics) } catch { /* ignore */ }

  function clinicIcon(type: string) {
    if (type === 'Emergency Room') return 'emergency'
    if (type === 'Telehealth') return 'video_call'
    return 'medical_services'
  }

  return (
    <div className="min-h-screen bg-surface pb-32">
      <TopBar title={t('agentClinicTitle')} />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-4">

        {/* Header card */}
        <div className="bg-gradient-to-br from-error/10 to-error/5 border border-error/20 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-error text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-base text-on-surface">{t('agentClinicTitle')}</h2>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{t('agentClinicDesc')}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="material-symbols-outlined text-primary text-4xl animate-spin">progress_activity</span>
          </div>
        ) : records.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-outline-variant/10">
            <span className="material-symbols-outlined text-on-surface-variant text-4xl block mb-3">local_hospital</span>
            <p className="font-bold text-on-surface text-sm mb-1">{t('noClinicsYet')}</p>
            <p className="text-xs text-on-surface-variant mb-4">{t('noClinicsDesc')}</p>
            <Link href="/voice">
              <button className="mt-2 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-full active:scale-95 transition-all">
                {t('startVoiceCheckin')}
              </button>
            </Link>
          </div>
        ) : (
          <>
            {/* Latest clinics */}
            {latestClinics.length > 0 && (
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10 shadow-sm">
                <h3 className="font-headline font-bold text-sm text-on-surface mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                  {t('latestCareOptions')}
                  <span className="text-[10px] text-on-surface-variant ml-auto">
                    {new Date(latest.createdAt).toLocaleDateString(DATE_LOCALE[lang] || 'en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </h3>
                <div className="space-y-2.5">
                  {latestClinics.map((clinic, i) => (
                    <a key={i} href={clinic.action} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 bg-surface-container rounded-2xl px-4 py-3.5 active:scale-95 transition-all border border-outline-variant/10">
                      <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-error text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>{clinicIcon(clinic.type)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-on-surface truncate">{clinic.name}</p>
                        <p className="text-xs text-on-surface-variant">{clinic.type} · {clinic.note}</p>
                      </div>
                      <span className="material-symbols-outlined text-primary text-lg flex-shrink-0">open_in_new</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* All check-ins with clinics */}
            {records.length > 1 && (
              <div className="space-y-3">
                <h3 className="font-headline font-bold text-sm text-on-surface px-1">{t('previousSearches')}</h3>
                {records.slice(1).map(r => {
                  let clinics: Clinic[] = []
                  try { if (r.nearbyClinics) clinics = JSON.parse(r.nearbyClinics) } catch { /* ignore */ }
                  const date = new Date(r.createdAt).toLocaleDateString(DATE_LOCALE[lang] || 'en-US', { month: 'short', day: 'numeric' })
                  return (
                    <div key={r.id} className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/10 opacity-70">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-on-surface">{r.summary}</span>
                        <span className="text-[10px] text-on-surface-variant ml-2 flex-shrink-0">{date}</span>
                      </div>
                      <p className="text-[11px] text-on-surface-variant">{clinics.length} {t('clinicsFoundCount')}</p>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Tip */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-blue-500 text-lg flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
              <p className="text-xs text-blue-800 leading-relaxed">{t('tipZipCode')}</p>
            </div>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
