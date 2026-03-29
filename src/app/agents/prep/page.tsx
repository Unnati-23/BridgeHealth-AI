'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'

type PrepRecord = {
  id: string
  severity: string
  summary: string
  appointmentPrep: string | null
  createdAt: string
}

const DATE_LOCALE: Record<string, string> = { en: 'en-US', hi: 'hi-IN', tl: 'fil-PH', id: 'id-ID' }

export default function PrepAgentPage() {
  const [records, setRecords] = useState<PrepRecord[]>([])
  const { t, lang } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    const DEMO: PrepRecord[] = [
      {
        id: 'demo-1', severity: 'EMERGENCY',
        summary: 'Chest pain radiating to left arm — possible cardiac event',
        appointmentPrep: `📋 DOCTOR VISIT PREPARATION — CARDIAC EMERGENCY
Patient: Rahul Verma | Date: 27 March 2026

CURRENT SYMPTOMS:
• Severe chest pain (8/10 intensity) radiating to left arm and jaw
• Shortness of breath — difficulty completing full sentences
• Profuse sweating, pale skin
• Dizziness and nausea
• Onset: approximately 2 hours ago, sudden

SYMPTOM TIMELINE:
• 2 hrs ago: Sudden crushing chest pain while resting
• 90 min ago: Pain spread to left arm, began sweating heavily
• 1 hr ago: Called BridgeHealth — advised to go to ER immediately
• Now: At hospital, awaiting ECG results

MEDICATIONS TAKEN:
• Aspirin 325mg — chewed immediately on symptom onset
• Nitroglycerin 0.4mg sublingual — given by family member
• No other medications taken

QUESTIONS TO ASK CARDIOLOGIST:
1. Do I need an ECG and troponin blood test immediately?
2. Is this a STEMI or NSTEMI heart attack?
3. Do I need a coronary angiography or angioplasty?
4. What medications will I be on long-term?
5. What lifestyle changes must I make after discharge?
6. When can I return to normal activities?

MEDICAL HISTORY:
• No prior heart attack or angina
• Hypertension — on Amlodipine 5mg (sometimes skips doses)
• Smoker — 10 cigarettes/day for 15 years
• Father had heart attack at age 52
• No known drug allergies

EMERGENCY CONTACTS:
• Caregiver: Sunita Verma (wife) +91 98765 43210
• Family Doctor: Dr. Mehta +91 91234 56789`,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'demo-2', severity: 'SEE_DOCTOR',
        summary: 'Chest tightness and palpitations — cardiac evaluation advised',
        appointmentPrep: `📋 DOCTOR VISIT PREPARATION — CARDIAC EVALUATION
Patient: Rahul Verma | Date: 17 March 2026

CURRENT SYMPTOMS:
• Chest tightness (pressure-like, 5/10 intensity)
• Irregular heartbeat / palpitations — lasting 10–15 minutes
• Mild shortness of breath on exertion
• Fatigue — worsening over past 2 weeks

MEDICATIONS TAKEN:
• Amlodipine 5mg daily (BP medication)
• No cardiac medications

QUESTIONS TO ASK DOCTOR:
1. Do I need an ECG and 24-hour Holter monitor?
2. Should I have an echocardiogram?
3. Are my palpitations dangerous?
4. Do I need to stop smoking immediately?
5. Should my Amlodipine dose be adjusted?

MEDICAL HISTORY:
• Hypertension diagnosed 3 years ago
• Family history of heart disease
• Smoker`,
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ]
    fetch('/api/records')
      .then(r => r.json())
      .then((data: PrepRecord[]) => {
        const withPrep = data.filter(r => r.appointmentPrep)
        if (withPrep.length > 0) {
          setRecords(withPrep)
          setExpanded(withPrep[0].id)
        } else {
          setRecords(DEMO)
          setExpanded('demo-1')
        }
        setLoading(false)
      })
      .catch(() => { setRecords(DEMO); setExpanded('demo-1'); setLoading(false) })
  }, [])

  function download(prep: string, date: string) {
    const blob = new Blob([prep], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `appointment-prep-${date}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  function sevStyle(sev: string) {
    if (sev === 'EMERGENCY') return { label: t('emergencyLabel'), cls: 'text-error bg-error-container' }
    if (sev === 'SEE_DOCTOR') return { label: t('seeDoctorLabel'), cls: 'text-amber-700 bg-amber-50' }
    return { label: t('homeCareShort'), cls: 'text-green-700 bg-green-50' }
  }

  return (
    <div className="min-h-screen bg-surface pb-32">
      <TopBar title={t('agentPrepTitle')} />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-4">

        {/* Header card */}
        <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-secondary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-base text-on-surface">{t('agentPrepTitle')}</h2>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{t('agentPrepDesc')}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="material-symbols-outlined text-primary text-4xl animate-spin">progress_activity</span>
          </div>
        ) : records.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-outline-variant/10">
            <span className="material-symbols-outlined text-on-surface-variant text-4xl block mb-3">assignment</span>
            <p className="font-bold text-on-surface text-sm mb-1">{t('noPrepYet')}</p>
            <p className="text-xs text-on-surface-variant">{t('noPrepDesc')}</p>
            <Link href="/voice">
              <button className="mt-4 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-full active:scale-95 transition-all">
                {t('startVoiceCheckin')}
              </button>
            </Link>
          </div>
        ) : (
          <>
            <p className="text-xs text-on-surface-variant px-1">
              {records.length} {records.length !== 1 ? t('prepDocCountPlural') : t('prepDocCount')}
            </p>

            {records.map(r => {
              const date = new Date(r.createdAt).toLocaleDateString(DATE_LOCALE[lang] || 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              const shortDate = new Date(r.createdAt).toISOString().split('T')[0]
              const isOpen = expanded === r.id
              const sev = sevStyle(r.severity)

              return (
                <div key={r.id} className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm overflow-hidden">
                  {/* Header row */}
                  <button
                    onClick={() => setExpanded(isOpen ? null : r.id)}
                    className="w-full flex items-center gap-3 p-4 text-left active:bg-surface-container transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-secondary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-on-surface truncate">{r.summary}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-on-surface-variant">{date}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${sev.cls}`}>{sev.label}</span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant text-lg flex-shrink-0">
                      {isOpen ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>

                  {/* Expanded content */}
                  {isOpen && (
                    <div className="px-4 pb-4 space-y-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => download(r.appointmentPrep!, shortDate)}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary text-white text-xs font-bold rounded-xl active:scale-95 transition-all"
                        >
                          <span className="material-symbols-outlined text-sm">download</span>
                          {t('downloadTxt')}
                        </button>
                        <button
                          onClick={() => navigator.clipboard?.writeText(r.appointmentPrep!)}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-surface-container text-on-surface text-xs font-bold rounded-xl active:scale-95 transition-all border border-outline-variant/20"
                        >
                          <span className="material-symbols-outlined text-sm">content_copy</span>
                          {t('copyLabel')}
                        </button>
                      </div>
                      <div className="bg-surface-container rounded-xl p-4 max-h-64 overflow-y-auto">
                        <pre className="text-[11px] text-on-surface leading-relaxed whitespace-pre-wrap font-sans">{r.appointmentPrep}</pre>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
