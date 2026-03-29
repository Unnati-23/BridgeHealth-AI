'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

type AnalysisStep = { icon: string; title: string; sub: string }

const ANALYZING_TEXT: Record<string, string> = {
  en: 'MedGemma is analyzing...',
  hi: 'MedGemma विश्लेषण कर रहा है...',
  tl: 'Sinusuri ng MedGemma...',
  id: 'MedGemma sedang menganalisis...',
}
const COMPLETE_TEXT: Record<string, string> = {
  en: 'Assessment complete!',
  hi: 'मूल्यांकन पूर्ण!',
  tl: 'Natapos na ang assessment!',
  id: 'Penilaian selesai!',
}
const STEPS_TEXT: Record<string, AnalysisStep[]> = {
  en: [
    { icon: 'smart_toy',      title: 'BridgeHealth Agent activated',   sub: 'Saving record, checking history, sending alerts.' },
    { icon: 'clinical_notes', title: 'Reading your symptom report',     sub: 'Parsing voice transcript with clinical NLP.' },
    { icon: 'psychology',     title: 'MedGemma pattern recognition',    sub: 'Matching symptoms against 40k+ clinical papers.' },
    { icon: 'verified',       title: 'Generating your assessment',      sub: 'Personalising severity level and care recommendations.' },
  ],
  hi: [
    { icon: 'smart_toy',      title: 'BridgeHealth एजेंट सक्रिय',       sub: 'रिकॉर्ड सहेजना, इतिहास जांचना, अलर्ट भेजना।' },
    { icon: 'clinical_notes', title: 'लक्षण रिपोर्ट पढ़ी जा रही है',    sub: 'क्लिनिकल NLP से वॉयस ट्रांसक्रिप्ट का विश्लेषण।' },
    { icon: 'psychology',     title: 'MedGemma पैटर्न पहचान',           sub: '40,000+ क्लिनिकल पेपर से लक्षणों का मिलान।' },
    { icon: 'verified',       title: 'आपका मूल्यांकन तैयार हो रहा है',   sub: 'गंभीरता स्तर और देखभाल सिफारिशें व्यक्तिगत बनाना।' },
  ],
  tl: [
    { icon: 'smart_toy',      title: 'Na-activate ang BridgeHealth Agent', sub: 'Nagse-save ng rekord, sinusuri ang kasaysayan, nagpapadala ng alerto.' },
    { icon: 'clinical_notes', title: 'Binabasa ang iyong ulat ng sintomas', sub: 'Pina-parse ang voice transcript gamit ang clinical NLP.' },
    { icon: 'psychology',     title: 'MedGemma pattern recognition',        sub: 'Inihahambing ang mga sintomas sa 40k+ na clinical papers.' },
    { icon: 'verified',       title: 'Ginagawa ang iyong assessment',       sub: 'Pino-personalize ang antas ng kalubhaan at rekomendasyon.' },
  ],
  id: [
    { icon: 'smart_toy',      title: 'BridgeHealth Agent diaktifkan',    sub: 'Menyimpan rekaman, memeriksa riwayat, mengirim peringatan.' },
    { icon: 'clinical_notes', title: 'Membaca laporan gejala Anda',      sub: 'Menganalisis transkrip suara dengan NLP klinis.' },
    { icon: 'psychology',     title: 'Pengenalan pola MedGemma',         sub: 'Mencocokkan gejala dengan 40k+ jurnal klinis.' },
    { icon: 'verified',       title: 'Membuat penilaian Anda',           sub: 'Mempersonalisasi tingkat keparahan dan rekomendasi perawatan.' },
  ],
}

export default function AnalyzingPage() {
  const router = useRouter()
  const { lang, t } = useLanguage()
  const [step, setStep] = useState(0)
  const [statusText, setStatusText] = useState(ANALYZING_TEXT.en)
  const [isDone, setIsDone] = useState(false)
  const [agentDone, setAgentDone] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const steps = STEPS_TEXT[lang] || STEPS_TEXT.en

  // Sync initial status text once lang loads from localStorage
  useEffect(() => {
    if (!isDone) {
      setStatusText(ANALYZING_TEXT[lang] || ANALYZING_TEXT.en)
    }
  }, [lang, isDone])

  useEffect(() => {
    const transcript = sessionStorage.getItem('bh_transcript') ?? ''

    // Reveal step cards while API call runs in parallel
    const t1 = setTimeout(() => setStep(1), 800)
    const t2 = setTimeout(() => setStep(2), 1600)
    const t3 = setTimeout(() => setStep(3), 2400)
    setTimeout(() => setStep(4), 3200)

    async function analyze() {
      try {
        const language = localStorage.getItem('bh_language') || 'en'

        if (!transcript) {
          setErrorMsg('No transcript found. Please speak your symptoms again.')
          return
        }

        // Enforce minimum 3s so animations play fully, then wait for Gemini
        const [res] = await Promise.all([
          fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcript, language }),
          }),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ])

        setTimeout(() => { setStatusText(COMPLETE_TEXT[language] || COMPLETE_TEXT.en); setIsDone(true) }, 0)

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}))
          const msg = errBody?.detail || errBody?.error || `Server error ${res.status}`
          setErrorMsg(`Analysis failed: ${msg}`)
          return
        }

        const finalData = await res.json()
        sessionStorage.setItem('bh_analysis', JSON.stringify(finalData))

        // Fire agent in background
        fetch('/api/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ analysis: finalData, language }),
        }).then((r) => r.json()).then((agentResult) => {
          sessionStorage.setItem('bh_agent', JSON.stringify(agentResult))
          setAgentDone(true)
        }).catch(() => { setAgentDone(true) })

        if (finalData.severity === 'EMERGENCY') {
          router.push('/emergency')
        } else {
          router.push('/treatment')
        }
      } catch (err) {
        setErrorMsg(`Unexpected error: ${String(err)}`)
      }
    }

    // Fire immediately — no delay, animations run in parallel
    const apiTimer = setTimeout(analyze, 0)

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(apiTimer)
    }
  }, [router])

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Minimal header */}
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm shadow-blue-900/5">
        <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center mr-3">
          <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>health_and_safety</span>
        </div>
        <h1 className="font-headline font-bold text-lg text-primary tracking-tight">{t('medgemmaAnalysis')}</h1>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center px-8 pt-20 pb-32 relative overflow-hidden">
        {/* Ripple rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="animate-ripple absolute w-40 h-40 rounded-full border-2 border-primary-fixed-dim/30" />
          <div className="animate-ripple absolute w-40 h-40 rounded-full border-2 border-primary-fixed-dim/20" style={{ animationDelay: '1s' }} />
          <div className="animate-ripple absolute w-40 h-40 rounded-full border-2 border-primary-fixed-dim/10" style={{ animationDelay: '2s' }} />
        </div>

        {/* Pulsing icon */}
        <div className="relative z-10 mb-10">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-2xl shadow-primary/20 animate-pulse-soft">
            <span className="material-symbols-outlined text-white text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              pulse_alert
            </span>
          </div>
        </div>

        {/* Error state */}
        {errorMsg && (
          <div className="w-full max-w-md bg-red-50 border border-red-200 rounded-DEFAULT p-4 mb-4 z-10 text-center">
            <p className="text-sm font-semibold text-red-700 mb-1">Something went wrong</p>
            <p className="text-xs text-red-600">{errorMsg}</p>
            <button
              onClick={() => router.push('/voice')}
              className="mt-3 text-xs font-bold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Status */}
        <h2 className="font-headline text-2xl text-primary font-bold tracking-tight mb-4 z-10">
          {statusText}
        </h2>
        {!isDone && (
          <div className="flex justify-center gap-1.5 mb-12 z-10">
            <div className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-bounce-dot [animation-delay:-0.32s]" />
            <div className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-bounce-dot [animation-delay:-0.16s]" />
            <div className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-bounce-dot" />
          </div>
        )}
        {isDone && <div className="mb-12" />}

        {/* Animated step cards */}
        <div className="w-full max-w-md space-y-3 z-10">
          {steps.map((s, i) => (
            <div
              key={s.icon}
              className={`bg-surface-container-lowest/80 backdrop-blur-md rounded-DEFAULT p-5 flex items-start gap-4 shadow-sm border border-white/40 transition-all duration-500 ${
                i < step ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div className="p-2 rounded-full bg-secondary-fixed/30 flex-shrink-0">
                <span className="material-symbols-outlined text-secondary">{s.icon}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-on-surface">{s.title}</p>
                <p className="text-xs text-on-surface-variant mt-1">{s.sub}</p>
              </div>
              {i === 0 ? (
                agentDone
                  ? <span className="material-symbols-outlined text-tertiary ml-auto flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  : i < step && <span className="material-symbols-outlined text-primary ml-auto flex-shrink-0 animate-spin" style={{ fontSize: '20px' }}>progress_activity</span>
              ) : (
                i < step - 1 && (
                  <span className="material-symbols-outlined text-tertiary ml-auto flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                )
              )}
            </div>
          ))}
        </div>

        {/* Privacy card */}
        <div className="fixed bottom-8 left-0 w-full px-6 z-20">
          <div className="max-w-md mx-auto bg-white/90 backdrop-blur-lg rounded-DEFAULT p-5 shadow-xl shadow-blue-900/5 flex items-center gap-4 border border-blue-50">
            <div className="w-11 h-11 rounded-full bg-tertiary-fixed/30 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>shield_person</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-on-surface">{t('poweredByMedgemma')}</h3>
              <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                {t('medgemmaDesc')}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
