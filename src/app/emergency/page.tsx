'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import { useLanguage } from '@/contexts/LanguageContext'

type Analysis = {
  summary: string
  conditions: string[]
  symptoms_detected: string[]
  explanation: string
  recommendation: string
  when_to_escalate?: string
}

type Hospital = {
  name: string
  lat: number
  lng: number
  distanceKm?: number
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const LANG_CODE: Record<string, string> = {
  en: 'en-US', hi: 'hi-IN', tl: 'fil-PH', id: 'id-ID',
}

const EMERGENCY_SCRIPT_SUFFIX: Record<string, string> = {
  en: 'Call 9-1-1 immediately. Do not drive yourself. Stay calm and wait for help.',
  hi: 'तुरंत 1-1-2 पर कॉल करें। खुद गाड़ी न चलाएं। शांत रहें और सहायता का इंतजार करें।',
  tl: 'Tumawag ng 9-1-1 agad. Huwag magmaneho. Manatiling kalmado at hintayin ang tulong.',
  id: 'Hubungi 1-1-9 segera. Jangan mengemudi sendiri. Tetap tenang dan tunggu pertolongan.',
}

export default function EmergencyPage() {
  const { t } = useLanguage()
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceDismissed, setVoiceDismissed] = useState(false)
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [locationLoading, setLocationLoading] = useState(false)
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [caregiverPhone, setCaregiverPhone] = useState('')
  const [caregiverInput, setCaregiverInput] = useState('')
  const [whatsappSent, setWhatsappSent] = useState(false)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const hasSpokenRef = useRef(false)

  useEffect(() => {
    synthRef.current = window.speechSynthesis
    const raw = sessionStorage.getItem('bh_analysis')
    let parsed: Analysis | null = null
    if (raw) {
      try { parsed = JSON.parse(raw) } catch { /* ignore */ }
    }
    if (parsed) setAnalysis(parsed)
    setTimeout(() => speakEmergency(parsed), 800)

    // Load caregiver phone from database
    fetch('/api/profile')
      .then((r) => r.json())
      .then((profile) => {
        if (profile.caregiverPhone) {
          setCaregiverPhone(profile.caregiverPhone)
          setTimeout(() => autoSendWhatsApp(profile.caregiverPhone, parsed), 1500)
        }
      })
      .catch(() => { /* offline */ })

    findHospitals()

    return () => { synthRef.current?.cancel() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function buildWhatsAppMsg(a: Analysis | null) {
    const summary = a?.summary || 'Life-threatening emergency detected.'
    const symptoms = a?.symptoms_detected?.join(', ') || 'critical symptoms'
    return `🚨 EMERGENCY ALERT — BridgeHealth AI\n\nYour patient needs immediate medical help.\n\nCondition: ${summary}\nSymptoms: ${symptoms}\n\nPlease call 911 or reach them immediately.\n\n— Sent via BridgeHealth AI`
  }

  function autoSendWhatsApp(phone: string, a: Analysis | null) {
    const msg = buildWhatsAppMsg(a)
    // Use a hidden anchor click — fires silently on mobile (opens WhatsApp directly)
    // without navigating away from the emergency page
    const link = document.createElement('a')
    link.href = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(msg)}`
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    setTimeout(() => document.body.removeChild(link), 500)
    setWhatsappSent(true)
  }

  function speakEmergency(a: Analysis | null, isReplay = false) {
    // Auto-play only once; replays must be explicit
    if (!isReplay && hasSpokenRef.current) return
    hasSpokenRef.current = true

    const synth = window.speechSynthesis
    synthRef.current = synth
    synth.cancel()

    const currentLang = localStorage.getItem('bh_language') || 'en'
    const summary = a?.summary ?? 'Life-threatening emergency detected.'
    const suffix = EMERGENCY_SCRIPT_SUFFIX[currentLang] || EMERGENCY_SCRIPT_SUFFIX.en
    const script = `${summary}. ${suffix}`

    const utter = new SpeechSynthesisUtterance(script)
    utter.rate = 1.05
    utter.pitch = 1.0
    utter.lang = LANG_CODE[currentLang] || 'en-US'

    const voices = synth.getVoices()
    const langVoice = voices.find((v) => v.lang.startsWith(currentLang === 'tl' ? 'fil' : currentLang))
    const enVoice =
      voices.find((v) => v.lang.startsWith('en') && (
        v.name.includes('Samantha') || v.name.includes('Google US') ||
        v.name.includes('Karen') || v.name.includes('Moira')
      )) || voices.find((v) => v.lang.startsWith('en'))
    if (langVoice) utter.voice = langVoice
    else if (enVoice) utter.voice = enVoice

    utter.onstart = () => setIsSpeaking(true)
    utter.onend = () => { setIsSpeaking(false); setVoiceDismissed(true) }
    utter.onerror = () => { setIsSpeaking(false); setVoiceDismissed(true) }
    synth.speak(utter)
  }

  async function findHospitals() {
    setLocationLoading(true)
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 })
      )
      const { latitude: lat, longitude: lng } = pos.coords
      setUserCoords({ lat, lng })

      const query = `[out:json];(node["amenity"="hospital"](around:8000,${lat},${lng});way["amenity"="hospital"](around:8000,${lat},${lng}););out center 5;`
      const res = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`)
      const data = await res.json()

      const results: Hospital[] = (data.elements as Array<{
        tags?: Record<string, string>
        lat?: number
        lon?: number
        center?: { lat: number; lon: number }
      }>)
        .map((el) => ({
          name: el.tags?.name || el.tags?.['name:en'] || 'Hospital',
          lat: el.lat ?? el.center?.lat ?? 0,
          lng: el.lon ?? el.center?.lon ?? 0,
        }))
        .filter((h) => h.lat && h.lng)
        .map((h) => ({ ...h, distanceKm: haversineKm(lat, lng, h.lat, h.lng) }))
        .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
        .slice(0, 3)

      setHospitals(results)
    } catch {
      // user denied location or no network — silently fail
    } finally {
      setLocationLoading(false)
    }
  }

  function cancelVoice() {
    synthRef.current?.cancel()
    setIsSpeaking(false)
    setVoiceDismissed(true)
  }

  function replayVoice() {
    setVoiceDismissed(false)
    speakEmergency(analysis, true)
  }

  function sendWhatsApp(phone?: string) {
    const p = phone || caregiverPhone
    if (!p) return
    autoSendWhatsApp(p, analysis)
  }

  function saveCaregiverAndSend() {
    const phone = caregiverInput.replace(/\D/g, '')
    if (!phone) return
    fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caregiverPhone: phone }),
    }).catch(() => { /* ignore */ })
    setCaregiverPhone(phone)
    autoSendWhatsApp(phone, analysis)
  }

  const symptoms = analysis?.symptoms_detected?.length
    ? analysis.symptoms_detected
    : ['Severe chest pain', 'Difficulty breathing']

  const explanation = analysis?.explanation ??
    'Your symptoms suggest a potentially life-threatening condition requiring immediate emergency care.'

  return (
    <div className="min-h-screen font-body text-on-surface antialiased relative" style={{ backgroundColor: '#FFF1F2' }}>

      {/* Voice banner */}
      {(isSpeaking || !voiceDismissed) && (
        <div className="fixed top-0 left-0 w-full z-50 px-4 pt-3">
          <div
            className={`max-w-md mx-auto rounded-DEFAULT px-5 py-3 flex items-center gap-3 shadow-lg transition-all ${
              isSpeaking ? 'text-white' : 'bg-white/90 border border-red-200 text-on-surface'
            }`}
            style={isSpeaking ? { background: 'linear-gradient(135deg, #e11d48 0%, #ba1a1a 100%)' } : {}}
          >
            <span
              className={`material-symbols-outlined text-xl flex-shrink-0 ${isSpeaking ? 'animate-pulse' : 'text-error'}`}
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {isSpeaking ? 'volume_up' : 'volume_off'}
            </span>
            <div className="flex-1 min-w-0">
              {isSpeaking ? (
                <>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-80">{t('aiReadingAlert')}</p>
                  <div className="flex gap-1 mt-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-1 bg-white/70 rounded-full animate-bounce"
                        style={{ height: `${6 + (i % 3) * 3}px`, animationDelay: `${i * 0.1}s` }}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-on-surface-variant">{t('tapReplayAlert')}</p>
              )}
            </div>
            {isSpeaking ? (
              <button
                onClick={cancelVoice}
                className="flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white text-xs font-bold px-3 py-1.5 rounded-full transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-sm">stop_circle</span>
                {t('cancelVoice')}
              </button>
            ) : (
              <button
                onClick={replayVoice}
                className="flex items-center gap-1 text-error text-xs font-bold px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-sm">replay</span>
                {t('replay')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Back button */}
      <div className="absolute top-20 left-4 z-10">
        <Link href="/home" className="p-2 rounded-full bg-white/60 backdrop-blur-sm text-on-surface-variant hover:bg-white/80 transition-all flex items-center">
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </Link>
      </div>

      <main className="flex flex-col items-center px-6 pt-36 pb-36">

        {/* Emergency icon + title */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-28 h-28 rounded-full bg-white flex items-center justify-center mb-5" style={{ boxShadow: '0 0 40px rgba(186,26,26,0.2)' }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #e11d48 0%, #ba1a1a 100%)' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" fill="white" />
              </svg>
            </div>
          </div>
          <h1 className="font-headline font-extrabold text-4xl tracking-widest uppercase" style={{ color: '#ba1a1a' }}>
            {t('emergencyTitle')}
          </h1>
          <p className="font-headline font-semibold text-on-surface-variant mt-1">{t('criticalAlert')}</p>
        </div>

        {/* AI summary */}
        {analysis?.summary && (
          <div className="w-full max-w-md bg-white rounded-xl p-5 mb-4" style={{ boxShadow: '0 20px 40px rgba(186,26,26,0.05)' }}>
            <p className="font-headline font-bold text-base text-on-surface">{analysis.summary}</p>
            {analysis.conditions?.[0] && (
              <p className="text-sm text-on-surface-variant mt-1">
                {t('mostLikely')}: <span className="font-semibold text-error">{analysis.conditions[0]}</span>
              </p>
            )}
          </div>
        )}

        {/* Call 911 */}
        <div className="w-full max-w-md mb-4">
          <a
            href="tel:911"
            className="w-full py-5 rounded-DEFAULT text-white font-headline font-extrabold text-xl flex items-center justify-center gap-3 active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #e11d48 0%, #ba1a1a 100%)', boxShadow: '0 20px 40px rgba(186,26,26,0.25)' }}
          >
            <span className="material-symbols-outlined text-white text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>call</span>
            {t('call911Now')}
          </a>
          <p className="text-center text-xs text-on-surface-variant mt-2">
            {t('emergencyFree')}
          </p>
        </div>

        {/* Nearest hospitals */}
        <div className="w-full max-w-md bg-white rounded-xl p-5 mb-4" style={{ boxShadow: '0 20px 40px rgba(186,26,26,0.05)' }}>
          <h2 className="font-headline font-bold text-base mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-error" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
            {t('nearestHospitals')}
          </h2>

          {locationLoading && (
            <div className="flex items-center gap-2 text-sm text-on-surface-variant py-2">
              <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
              {t('findingHospitals')}
            </div>
          )}

          {!locationLoading && hospitals.length === 0 && (
            <div className="space-y-2">
              <p className="text-xs text-on-surface-variant mb-2">{t('allowLocationAccess')}</p>
              <button
                onClick={findHospitals}
                className="w-full py-3 rounded-xl border border-error/30 text-error text-sm font-bold flex items-center justify-center gap-2 hover:bg-red-50 transition-colors"
              >
                <span className="material-symbols-outlined text-sm">my_location</span>
                {t('useMyLocation')}
              </button>
            </div>
          )}

          {hospitals.length > 0 && (
            <div className="space-y-2">
              {hospitals.map((h, i) => (
                <a
                  key={i}
                  href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}&travelmode=driving`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-error text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-on-surface truncate">{h.name}</p>
                    {h.distanceKm !== undefined && (
                      <p className="text-xs text-on-surface-variant">
                        {h.distanceKm < 1
                          ? `${Math.round(h.distanceKm * 1000)} ${t('mAway')}`
                          : `${h.distanceKm.toFixed(1)} ${t('kmAway')}`}
                      </p>
                    )}
                  </div>
                  <span className="material-symbols-outlined text-primary text-sm">directions</span>
                </a>
              ))}
              {userCoords && (
                <a
                  href={`https://www.google.com/maps/search/hospitals+near+me/@${userCoords.lat},${userCoords.lng},14z`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1 text-xs text-primary font-semibold mt-1 py-1"
                >
                  <span className="material-symbols-outlined text-sm">open_in_new</span>
                  {t('seeMoreMaps')}
                </a>
              )}
            </div>
          )}
        </div>

        {/* WhatsApp caregiver alert */}
        <div className="w-full max-w-md bg-white rounded-xl p-5 mb-4" style={{ boxShadow: '0 20px 40px rgba(186,26,26,0.05)' }}>
          <h2 className="font-headline font-bold text-base mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined" style={{ color: '#25D366', fontVariationSettings: "'FILL' 1" }}>chat</span>
            {t('alertCaregiverWhatsApp')}
          </h2>

          {whatsappSent && (
            <div className="flex items-center gap-2 bg-green-50 rounded-xl px-4 py-3 mb-3">
              <span className="material-symbols-outlined text-green-600 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <p className="text-xs text-green-700 font-semibold">{t('autoAlertSent')}</p>
            </div>
          )}

          {caregiverPhone ? (
            <div className="space-y-2">
              <p className="text-xs text-on-surface-variant">
                {t('caregiverLabel')}: <span className="font-semibold text-on-surface">+{caregiverPhone}</span>
              </p>
              <button
                onClick={() => sendWhatsApp()}
                className="w-full py-3 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 active:scale-95 transition-all"
                style={{ background: '#25D366' }}
              >
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                {t('sendEmergencyAlert')}
              </button>
              <button
                onClick={() => {
                  setCaregiverPhone('')
                  fetch('/api/profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ caregiverPhone: null }),
                  }).catch(() => { /* ignore */ })
                }}
                className="w-full text-xs text-on-surface-variant text-center py-1 hover:text-error transition-colors"
              >
                {t('changeNumber')}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-on-surface-variant mb-2">
                {t('enterCaregiverMsg')}
              </p>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={caregiverInput}
                  onChange={(e) => setCaregiverInput(e.target.value)}
                  placeholder="+1 234 567 8900"
                  className="flex-1 text-sm bg-surface-container rounded-xl px-4 py-3 border border-outline-variant/20 focus:outline-none focus:border-primary/40"
                />
                <button
                  onClick={saveCaregiverAndSend}
                  disabled={!caregiverInput}
                  className="px-4 py-3 rounded-xl font-bold text-white text-sm flex items-center gap-1 disabled:opacity-40 active:scale-95 transition-all"
                  style={{ background: '#25D366' }}
                >
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                  {t('sendBtn')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Detected symptoms */}
        <div className="w-full max-w-md bg-white rounded-xl p-5 mb-4" style={{ boxShadow: '0 20px 40px rgba(186,26,26,0.05)' }}>
          <h2 className="font-headline font-bold text-base mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-error" style={{ fontVariationSettings: "'FILL' 1" }}>report</span>
            {t('detectedSymptoms')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {symptoms.map((s) => (
              <span key={s} className="bg-error-container text-error text-xs font-semibold px-3 py-1.5 rounded-full">
                {s}
              </span>
            ))}
          </div>
          <p className="text-xs text-on-surface-variant mt-4 italic leading-relaxed">{explanation}</p>
        </div>

        {/* Other actions */}
        <div className="w-full max-w-md space-y-3">
          <button className="w-full py-4 rounded-DEFAULT bg-transparent border border-outline-variant/30 text-on-surface-variant font-headline font-semibold text-sm hover:bg-white/50 transition-colors">
            {t('showScreenNearby')}
          </button>
          <Link href="/home">
            <button className="w-full py-3 text-sm text-on-surface-variant hover:text-primary transition-colors text-center font-medium">
              {t('falseAlarm')}
            </button>
          </Link>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
