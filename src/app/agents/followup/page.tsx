'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'

type FollowUp = {
  id: string
  recordId: string
  dueAt: string
  sent: boolean
  createdAt: string
  record: { id: string; severity: string; summary: string; createdAt: string } | null
}

const DATE_LOCALE: Record<string, string> = { en: 'en-US', hi: 'hi-IN', tl: 'fil-PH', id: 'id-ID' }

export default function FollowUpAgentPage() {
  const [followups, setFollowups] = useState<FollowUp[]>([])
  const { t, lang } = useLanguage()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const DEMO: FollowUp[] = [
      {
        id: 'demo-1', recordId: 'rec-1',
        dueAt: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString(),
        sent: false, createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        record: { id: 'rec-1', severity: 'EMERGENCY', summary: 'Chest pain radiating to left arm — possible cardiac event. Sent to emergency room.', createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
      },
      {
        id: 'demo-2', recordId: 'rec-2',
        dueAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        sent: true, createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        record: { id: 'rec-2', severity: 'SEE_DOCTOR', summary: 'Chest tightness and palpitations — advised cardiac evaluation within 24 hours.', createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
      },
      {
        id: 'demo-3', recordId: 'rec-3',
        dueAt: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000).toISOString(),
        sent: true, createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
        record: { id: 'rec-3', severity: 'SEE_DOCTOR', summary: 'Fatigue, dizziness, and mild chest tightness — referred for ECG.', createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString() },
      },
    ]
    fetch('/api/records/followups')
      .then(r => r.json())
      .then((data: FollowUp[]) => { setFollowups(data.length > 0 ? data : DEMO); setLoading(false) })
      .catch(() => { setFollowups(DEMO); setLoading(false) })
  }, [])

  const pending = followups.filter(f => !f.sent)
  const completed = followups.filter(f => f.sent)

  function sevStyle(sev: string) {
    if (sev === 'EMERGENCY') return { label: t('emergencyLabel'), cls: 'text-error bg-error-container', icon: 'emergency' }
    if (sev === 'SEE_DOCTOR') return { label: t('seeDoctorLabel'), cls: 'text-amber-700 bg-amber-50', icon: 'stethoscope' }
    return { label: t('homeCareShort'), cls: 'text-green-700 bg-green-50', icon: 'home_health' }
  }

  return (
    <div className="min-h-screen bg-surface pb-32">
      <TopBar title={t('agentFollowupTitle')} />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-4">

        {/* Header card */}
        <div className="bg-gradient-to-br from-tertiary/10 to-tertiary/5 border border-tertiary/20 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-on-tertiary-fixed text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>schedule_send</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-base text-on-surface">{t('agentFollowupTitle')}</h2>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{t('agentFollowupDesc')}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="material-symbols-outlined text-primary text-4xl animate-spin">progress_activity</span>
          </div>
        ) : followups.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-outline-variant/10">
            <span className="material-symbols-outlined text-on-surface-variant text-4xl block mb-3">schedule_send</span>
            <p className="font-bold text-on-surface text-sm mb-1">{t('noFollowupsYet')}</p>
            <p className="text-xs text-on-surface-variant">{t('followupsDesc')}</p>
            <Link href="/voice">
              <button className="mt-4 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-full active:scale-95 transition-all">
                {t('startVoiceCheckin')}
              </button>
            </Link>
          </div>
        ) : (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-center">
                <p className="text-2xl font-extrabold text-amber-700">{pending.length}</p>
                <p className="text-xs text-amber-700 font-semibold mt-0.5">{t('pending')}</p>
              </div>
              <div className="bg-green-50 border border-green-100 rounded-2xl p-4 text-center">
                <p className="text-2xl font-extrabold text-green-700">{completed.length}</p>
                <p className="text-xs text-green-700 font-semibold mt-0.5">{t('sent')}</p>
              </div>
            </div>

            {/* Pending follow-ups */}
            {pending.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-headline font-bold text-sm text-on-surface px-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  {t('pendingFollowups')}
                </h3>
                {pending.map(f => {
                  const sev = sevStyle(f.record?.severity || '')
                  const due = new Date(f.dueAt)
                  const now = new Date()
                  const isOverdue = due < now
                  return (
                    <div key={f.id} className="bg-surface-container-lowest rounded-2xl p-4 border border-amber-200 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sev.cls}`}>{sev.label}</span>
                        <span className={`text-[10px] font-semibold ${isOverdue ? 'text-error' : 'text-on-surface-variant'}`}>
                          {isOverdue ? `${t('overdue')} — ` : `${t('dueDateLabel')}: `}
                          {due.toLocaleDateString(DATE_LOCALE[lang] || 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface font-medium">{f.record?.summary || t('healthCheckin')}</p>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Completed follow-ups */}
            {completed.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-headline font-bold text-sm text-on-surface px-1 flex items-center gap-2">
                  <span className="material-symbols-outlined text-green-600 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  {t('completedFollowups')}
                </h3>
                {completed.map(f => {
                  const sev = sevStyle(f.record?.severity || '')
                  const sent = new Date(f.dueAt).toLocaleDateString(DATE_LOCALE[lang] || 'en-US', { month: 'short', day: 'numeric' })
                  return (
                    <div key={f.id} className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/10 shadow-sm opacity-70">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sev.cls}`}>{sev.label}</span>
                        <span className="text-[10px] text-green-600 font-semibold">{t('sent')} {sent}</span>
                      </div>
                      <p className="text-xs text-on-surface">{f.record?.summary || t('healthCheckin')}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
