'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import ProfileAvatar from '@/components/ProfileAvatar'
import { useLanguage } from '@/contexts/LanguageContext'

type Alternative = {
  name: string
  manufacturer: string
  estimated_savings_percent: number
  note: string
}

type Medicine = {
  brand_name: string
  generic_name: string
  dosage: string
  frequency: string
  duration: string | null
  is_already_generic: boolean
  alternatives: Alternative[]
}

type PrescriptionResult = {
  doctor_name: string | null
  patient_name: string | null
  date: string | null
  clinic: string | null
  medicines: Medicine[]
  total_medicines: number
  safety_note: string
}

export default function PrescriptionPage() {
  const { t } = useLanguage()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const [preview, setPreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<PrescriptionResult | null>(null)
  const [error, setError] = useState('')
  const [expandedMed, setExpandedMed] = useState<number | null>(null)

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setResult(null)
    setError('')
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function handleScan() {
    if (!selectedFile) return
    setScanning(true)
    setError('')

    const formData = new FormData()
    formData.append('image', selectedFile)

    try {
      const res = await fetch('/api/scan-prescription', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
        setScanning(false)
        return
      }
      setResult(data)
      setExpandedMed(0)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setScanning(false)
    }
  }

  function clearAll() {
    setPreview(null)
    setSelectedFile(null)
    setResult(null)
    setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm shadow-blue-900/5">
        <Link href="/home" className="text-primary p-2 rounded-full hover:bg-primary/5 active:scale-95 transition-all">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="ml-3">
          <h1 className="font-headline font-bold text-lg tracking-tight text-on-surface leading-none">{t('prescriptionTitle')}</h1>
          <p className="text-xs text-on-surface-variant">{t('findCheaperMed')}</p>
        </div>
        <div className="ml-auto">
          <ProfileAvatar />
        </div>
      </header>

      <main className="flex-1 mt-16 pb-32 px-5 max-w-2xl mx-auto w-full space-y-5 pt-6">

        {/* Hidden inputs */}
        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileSelected} />
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelected} />

        {/* Upload screen */}
        {!preview && !result && (
          <>
            <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
              <h2 className="font-headline font-bold text-base text-on-surface mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>prescriptions</span>
                {t('howItWorks')}
              </h2>
              <ol className="space-y-2">
                {[t('prescriptionStep1'), t('prescriptionStep2'), t('prescriptionStep3')].map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-on-surface-variant">
                    <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="bg-gradient-to-br from-primary to-primary-container text-white rounded-DEFAULT p-6 flex flex-col items-center gap-3 shadow-lg shadow-primary/20 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>photo_camera</span>
                <span className="font-headline font-bold text-sm">{t('takePhoto')}</span>
                <span className="text-xs opacity-80">{t('useYourCamera')}</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-surface-container-lowest text-on-surface rounded-DEFAULT p-6 flex flex-col items-center gap-3 shadow-sm border border-outline-variant/20 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>upload_file</span>
                <span className="font-headline font-bold text-sm">{t('uploadImage')}</span>
                <span className="text-xs text-on-surface-variant">{t('fromGallery')}</span>
              </button>
            </div>

            <p className="text-center text-xs text-on-surface-variant px-4">
              {t('prescriptionWorks')}
            </p>
          </>
        )}

        {/* Preview + scan button */}
        {preview && !scanning && !result && (
          <div className="space-y-4">
            <div className="bg-surface-container-lowest rounded-DEFAULT overflow-hidden shadow-sm border border-outline-variant/10">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Prescription" className="w-full max-h-80 object-contain bg-black/5" />
                <button
                  onClick={clearAll}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white active:scale-90 transition-all"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-error-container rounded-DEFAULT p-4 flex items-start gap-3">
                <span className="material-symbols-outlined text-error text-lg flex-shrink-0">error</span>
                <p className="text-sm text-error">{error}</p>
              </div>
            )}

            <button
              onClick={handleScan}
              className="w-full py-5 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>prescriptions</span>
              {t('scanForCheaper')}
            </button>

            <button onClick={clearAll} className="w-full py-3 text-sm text-on-surface-variant text-center font-medium hover:text-primary transition-colors">
              {t('chooseDifferent')}
            </button>
          </div>
        )}

        {/* Scanning state */}
        {scanning && (
          <div className="flex flex-col items-center justify-center py-16 gap-6">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview!} alt="Scanning" className="w-32 h-32 object-cover rounded-2xl shadow-lg opacity-80" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center animate-pulse-soft shadow-xl">
                  <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>prescriptions</span>
                </div>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h2 className="font-headline font-bold text-xl text-on-surface">{t('readingPrescription')}</h2>
              <p className="text-sm text-on-surface-variant">{t('findingAlternatives')}</p>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce-dot [animation-delay:-0.32s]" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce-dot [animation-delay:-0.16s]" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce-dot" />
            </div>
            <div className="w-full max-w-sm space-y-2">
              {[t('readingMedicines'), t('findingGenerics'), t('calculatingSavings')].map((step, i) => (
                <div key={i} className="flex items-center gap-3 bg-surface-container-lowest rounded-DEFAULT px-4 py-3">
                  <span className="material-symbols-outlined text-primary text-sm animate-pulse" style={{ animationDelay: `${i * 0.4}s` }}>
                    {i === 0 ? 'image_search' : i === 1 ? 'medication' : 'savings'}
                  </span>
                  <p className="text-xs text-on-surface-variant">{step}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {result && !scanning && (
          <div className="space-y-4">
            <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>prescriptions</span>
                    {result.total_medicines} {result.total_medicines !== 1 ? t('medicinesFoundPlural') : t('medicinesFound')}
                  </h2>
                  <div className="mt-2 space-y-0.5">
                    {result.doctor_name && <p className="text-xs text-on-surface-variant">Doctor: <span className="font-semibold text-on-surface">{result.doctor_name}</span></p>}
                    {result.patient_name && <p className="text-xs text-on-surface-variant">Patient: <span className="font-semibold text-on-surface">{result.patient_name}</span></p>}
                    {result.date && <p className="text-xs text-on-surface-variant">Date: <span className="font-semibold text-on-surface">{result.date}</span></p>}
                    {result.clinic && <p className="text-xs text-on-surface-variant">Clinic: <span className="font-semibold text-on-surface">{result.clinic}</span></p>}
                  </div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview!} alt="Prescription thumbnail" className="w-16 h-16 object-cover rounded-xl border border-outline-variant/20 flex-shrink-0" />
              </div>
            </div>

            {result.medicines.map((med, idx) => (
              <div key={idx} className="bg-surface-container-lowest rounded-DEFAULT shadow-sm border border-outline-variant/10 overflow-hidden">
                <button
                  className="w-full p-5 text-left flex items-start gap-3"
                  onClick={() => setExpandedMed(expandedMed === idx ? null : idx)}
                >
                  <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>medication</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-headline font-bold text-on-surface text-sm">{med.brand_name}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {med.generic_name} · {med.dosage}
                    </p>
                    {med.frequency && <p className="text-xs text-on-surface-variant">{med.frequency}{med.duration ? ` · ${med.duration}` : ''}</p>}
                    {med.is_already_generic ? (
                      <span className="inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">{t('alreadyGeneric')}</span>
                    ) : (
                      <span className="inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                        {t('savingUpTo')} {Math.max(...med.alternatives.map(a => a.estimated_savings_percent))}%
                      </span>
                    )}
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-sm mt-1 flex-shrink-0 transition-transform" style={{ transform: expandedMed === idx ? 'rotate(180deg)' : '' }}>
                    expand_more
                  </span>
                </button>

                {expandedMed === idx && (
                  <div className="border-t border-outline-variant/10 px-5 pb-5 pt-4 space-y-3">
                    {med.is_already_generic ? (
                      <p className="text-xs text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        {t('alreadyGenericMsg')}
                      </p>
                    ) : (
                      <>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{t('cheaperAlternatives')}</p>
                        {med.alternatives.map((alt, ai) => (
                          <div key={ai} className="flex items-start gap-3 bg-surface-container rounded-xl p-4">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                              <span className="material-symbols-outlined text-emerald-600 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>savings</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-sm font-bold text-on-surface">{alt.name}</p>
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                  Save ~{alt.estimated_savings_percent}%
                                </span>
                              </div>
                              <p className="text-xs text-on-surface-variant mt-0.5">{alt.manufacturer}</p>
                              {alt.note && <p className="text-xs text-on-surface-variant/80 mt-1">{alt.note}</p>}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}

            <div className="flex items-start gap-3 p-4 rounded-DEFAULT bg-amber-50 border border-amber-200">
              <span className="material-symbols-outlined text-amber-600 text-lg flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
              <p className="text-xs text-amber-700 leading-relaxed">{result.safety_note}</p>
            </div>

            <button
              onClick={clearAll}
              className="w-full py-4 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>prescriptions</span>
              {t('scanAnother')}
            </button>
          </div>
        )}

        {/* Privacy note */}
        {!scanning && !result && (
          <div className="flex items-start gap-3 p-4 rounded-DEFAULT bg-surface-container-lowest border border-outline-variant/10">
            <span className="material-symbols-outlined text-tertiary text-lg flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>shield_person</span>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {t('prescriptionPrivacy')}
            </p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
