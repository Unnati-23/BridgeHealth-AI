'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import { useLanguage } from '@/contexts/LanguageContext'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecognition = any

type Message = { role: 'ai' | 'user'; text: string }
type Stage = 'idle' | 'greeting' | 'listening' | 'thinking' | 'speaking' | 'done'

const LANG_CODE: Record<string, string> = {
  en: 'en-US',
  hi: 'hi-IN',
  tl: 'fil-PH',
  id: 'id-ID',
}

const TTS_LANG: Record<string, string> = {
  en: 'en',
  hi: 'hi',
  tl: 'fil',
  id: 'id',
}

/* ── Per-language SAMPLE question strings ───────────────────── */
const SQ: Record<string, Record<string, string>> = {
  en: {
    chest_arm:       'Does the pain spread to your arm, shoulder, or jaw?',
    chest_breath:    'Any shortness of breath or sweating with it?',
    head_side:       'Is the pain on one side or both sides of your head?',
    head_light:      'Does light or noise make it worse, or any vision changes?',
    stomach_type:    'Is the pain sharp and stabbing, or more of a dull cramp?',
    stomach_nausea:  'Any nausea or vomiting along with it?',
    fever_temp:      'Do you know your temperature reading right now?',
    fever_aches:     'Any body aches or chills along with the fever?',
    cough_type:      'Is it a dry cough or are you coughing up mucus?',
    cough_duration:  'How long have you had the cough?',
    dizzy_type:      'Does the room spin around you, or do you feel like you might faint?',
    breath_type:     'Is it constant or does it come and go in episodes?',
    back_leg:        'Does the pain shoot down your leg at all?',
    throat_swallow:  'Is it painful to swallow?',
    rash_itch:       'Is the rash itchy, and is it spreading?',
    severity:        'On a scale of 1 to 10, how severe would you rate it?',
    allergies:       'Do you have any known allergies — food, drug, or environmental?',
    medications:     'Are you currently taking any medications or supplements?',
    history:         'Any previous medical conditions or past hospitalisations I should know about?',
    last_meal:       'When did you last eat or drink, and what was it?',
    events:          'What were you doing when the symptoms first started?',
    wrap_up:         'Thank you, I have everything I need. Let me analyse your symptoms now.',
  },
  hi: {
    chest_arm:       'क्या दर्द आपके हाथ, कंधे या जबड़े तक फैलता है?',
    chest_breath:    'क्या इसके साथ सांस लेने में तकलीफ या पसीना आ रहा है?',
    head_side:       'क्या दर्द सिर के एक तरफ है या दोनों तरफ?',
    head_light:      'क्या रोशनी या शोर से दर्द बढ़ता है, या नजर में कोई बदलाव है?',
    stomach_type:    'क्या दर्द तेज चुभने वाला है या हल्की ऐंठन जैसा?',
    stomach_nausea:  'क्या इसके साथ जी मिचलाना या उल्टी भी है?',
    fever_temp:      'क्या आप अभी अपना तापमान बता सकते हैं?',
    fever_aches:     'क्या बुखार के साथ बदन दर्द या ठंड लग रही है?',
    cough_type:      'क्या यह सूखी खांसी है या बलगम आ रहा है?',
    cough_duration:  'खांसी कितने समय से है?',
    dizzy_type:      'क्या कमरा घूमता महसूस होता है या बेहोश होने जैसा लगता है?',
    breath_type:     'क्या यह लगातार है या रुक-रुककर आता है?',
    back_leg:        'क्या दर्द पैर तक जाता है?',
    throat_swallow:  'क्या निगलने में दर्द होता है?',
    rash_itch:       'क्या दाने में खुजली है और क्या यह फैल रहा है?',
    severity:        '1 से 10 के पैमाने पर, आप इसे कितना गंभीर मानते हैं?',
    allergies:       'क्या आपको कोई एलर्जी है — खाने, दवाई या वातावरण से?',
    medications:     'क्या आप अभी कोई दवाई या सप्लीमेंट ले रहे हैं?',
    history:         'क्या कोई पुरानी बीमारी या अस्पताल में भर्ती होने का इतिहास है?',
    last_meal:       'आपने आखिरी बार कब और क्या खाया-पीया था?',
    events:          'जब लक्षण शुरू हुए तब आप क्या कर रहे थे?',
    wrap_up:         'धन्यवाद, मुझे जो जानकारी चाहिए थी वो मिल गई। अब मैं आपके लक्षणों का विश्लेषण करती हूं।',
  },
  tl: {
    chest_arm:       'Kumakalat ba ang sakit sa iyong braso, balikat, o panga?',
    chest_breath:    'May kasamang hirap sa paghinga o pagpapawis?',
    head_side:       'Nasa isang bahagi lang ba ng ulo ang sakit o magkabilaan?',
    head_light:      'Nagiging mas masahol ba sa liwanag o ingay, o may pagbabago sa paningin?',
    stomach_type:    'Matalim at tumutusok ba ang sakit o parang pag-ikot ng tiyan?',
    stomach_nausea:  'May kasamang pagduduwal o pagsusuka?',
    fever_temp:      'Alam mo ba ang iyong temperatura ngayon?',
    fever_aches:     'May kasamang pananakit ng katawan o panginginig?',
    cough_type:      'Tuyong ubo ba ito o may plema?',
    cough_duration:  'Gaano na katagal ang ubo?',
    dizzy_type:      'Nag-iikot ba ang paligid o parang hihimatay ka?',
    breath_type:     'Tuluy-tuloy ba ito o paminsan-minsan lang?',
    back_leg:        'Bumababa ba ang sakit hanggang sa binti?',
    throat_swallow:  'Masakit ba lumunok?',
    rash_itch:       'Makati ba ang pantal at kumakalat na ba ito?',
    severity:        'Sa sukat na 1 hanggang 10, gaano kaseryoso ang pakiramdam mo?',
    allergies:       'Mayroon ka bang kilalang allergy — pagkain, gamot, o kapaligiran?',
    medications:     'Umiinom ka ba ng anumang gamot o supplement ngayon?',
    history:         'Mayroon bang nakaraang kondisyong medikal o hospitalisasyon?',
    last_meal:       'Kailan ka huling kumain o uminom at ano iyon?',
    events:          'Ano ang ginagawa mo nang magsimula ang mga sintomas?',
    wrap_up:         'Salamat, mayroon na akong lahat ng kailangan ko. Susuriin ko na ang iyong mga sintomas ngayon.',
  },
  id: {
    chest_arm:       'Apakah nyeri menyebar ke lengan, bahu, atau rahang Anda?',
    chest_breath:    'Ada sesak napas atau keringat bersamaan dengan itu?',
    head_side:       'Apakah nyeri hanya di satu sisi kepala atau kedua sisi?',
    head_light:      'Apakah cahaya atau suara memperburuknya, atau ada perubahan penglihatan?',
    stomach_type:    'Apakah nyerinya tajam menusuk atau seperti kram?',
    stomach_nausea:  'Ada mual atau muntah bersamaan?',
    fever_temp:      'Apakah Anda tahu suhu badan Anda sekarang?',
    fever_aches:     'Ada nyeri badan atau menggigil bersamaan dengan demam?',
    cough_type:      'Apakah batuk kering atau ada dahak?',
    cough_duration:  'Sudah berapa lama batuknya?',
    dizzy_type:      'Apakah ruangan terasa berputar atau Anda merasa akan pingsan?',
    breath_type:     'Apakah terus-menerus atau datang dan pergi?',
    back_leg:        'Apakah nyeri menjalar ke bawah kaki?',
    throat_swallow:  'Apakah sakit saat menelan?',
    rash_itch:       'Apakah ruamnya gatal, dan apakah sedang menyebar?',
    severity:        'Dalam skala 1 sampai 10, seberapa parah menurut Anda?',
    allergies:       'Apakah Anda memiliki alergi yang diketahui — makanan, obat, atau lingkungan?',
    medications:     'Apakah Anda sedang mengonsumsi obat atau suplemen apapun?',
    history:         'Ada kondisi medis sebelumnya atau riwayat rawat inap?',
    last_meal:       'Kapan terakhir Anda makan atau minum, dan apa itu?',
    events:          'Apa yang sedang Anda lakukan ketika gejala pertama kali muncul?',
    wrap_up:         'Terima kasih, saya sudah mendapatkan semua informasi yang dibutuhkan. Biarkan saya menganalisis gejala Anda sekarang.',
  },
}

/* ── SAMPLE question generator (client-side, zero API latency) ── */
function buildSAMPLEQueue(transcript: string, lang: string): string[] {
  const t = transcript.toLowerCase()
  const q: string[] = []
  const L = SQ[lang] || SQ.en

  // S — Symptom-specific depth question
  if (/chest|heart pain|heart attack|सीने|dada|dibdib/.test(t) && !/radiat|arm|jaw|हाथ|braso|lengan/.test(t))
    q.push(L.chest_arm)
  else if (/chest|heart pain|सीने|dada|dibdib/.test(t) && !/breath|सांस|hinga|napas/.test(t))
    q.push(L.chest_breath)
  else if (/headache|migraine|head pain|सिरदर्द|sakit sa ulo|sakit kepala/.test(t) && !/side|एक तरफ|bahagi|sisi/.test(t))
    q.push(L.head_side)
  else if (/headache|migraine|सिरदर्द|sakit sa ulo|sakit kepala/.test(t) && !/light|noise|vision|रोशनी|liwanag|cahaya/.test(t))
    q.push(L.head_light)
  else if (/stomach|abdomen|belly|पेट|tiyan|perut/.test(t) && !/sharp|cramp|dull|तेज|matalim|tajam/.test(t))
    q.push(L.stomach_type)
  else if (/stomach|abdomen|belly|पेट|tiyan|perut/.test(t) && !/nausea|vomit|मिचलाना|pagduduwal|mual/.test(t))
    q.push(L.stomach_nausea)
  else if (/fever|temperature|chills|बुखार|lagnat|demam/.test(t) && !/degree|celsius|\d+/.test(t))
    q.push(L.fever_temp)
  else if (/fever|बुखार|lagnat|demam/.test(t) && !/ache|body|बदन|katawan|badan/.test(t))
    q.push(L.fever_aches)
  else if (/cough|खांसी|ubo|batuk/.test(t) && !/dry|mucus|सूखी|tuyong|kering/.test(t))
    q.push(L.cough_type)
  else if (/cough|खांसी|ubo|batuk/.test(t) && !/days|weeks|दिन|araw|hari/.test(t))
    q.push(L.cough_duration)
  else if (/dizzy|lightheaded|चक्कर|nahihilo|pusing/.test(t) && !/spin|faint|घूमता|nag-iikot|berputar/.test(t))
    q.push(L.dizzy_type)
  else if (/breath|breathing|shortness|सांस|paghinga|napas/.test(t) && !/constant|episode/.test(t))
    q.push(L.breath_type)
  else if (/back pain|backache|पीठ|sakit sa likod|sakit punggung/.test(t) && !/leg|पैर|binti|kaki/.test(t))
    q.push(L.back_leg)
  else if (/throat|sore throat|गला|lalamunan|tenggorokan/.test(t) && !/swallow|निगलना|lunok|menelan/.test(t))
    q.push(L.throat_swallow)
  else if (/rash|skin|दाने|pantal|ruam/.test(t) && !/itch|spread|खुजली|makati|gatal/.test(t))
    q.push(L.rash_itch)
  else if (!/severe|scale|1 to 10|गंभीर|seryoso|parah/.test(t))
    q.push(L.severity)

  // A — Allergies
  if (!/allerg|एलर्जी/.test(t)) q.push(L.allergies)
  // M — Medications
  if (!/medication|medicine|pill|दवाई|gamot|obat/.test(t)) q.push(L.medications)
  // P — History
  if (!/condition|history|surgery|hospital|बीमारी|kondisyon|kondisi/.test(t)) q.push(L.history)
  // L — Last meal
  if (!/eat|ate|meal|food|drink|खाया|kumain|makan/.test(t)) q.push(L.last_meal)
  // E — Events
  if (!/doing|happened|started|suddenly|कर रहे|ginagawa|lakukan/.test(t)) q.push(L.events)

  return q
}

const GREETING: Record<string, string> = {
  en: "Hello! I'm your BridgeHealth AI health assistant. Please tell me — what symptoms are you experiencing today?",
  hi: 'नमस्ते! मैं आपकी ब्रिजहेल्थ ए.आई. स्वास्थ्य सहायिका हूं। कृपया मुझे बताएं — आज आप कौन से लक्षण महसूस कर रहे हैं?',
  tl: 'Kamusta! Ako ang iyong BridgeHealth AI health assistant. Pakisabi sa akin — anong mga sintomas ang nararamdaman mo ngayon?',
  id: 'Halo! Saya adalah asisten kesehatan BridgeHealth AI Anda. Tolong ceritakan — gejala apa yang Anda alami hari ini?',
}

export default function VoicePage() {
  const router = useRouter()
  const { lang, t } = useLanguage()

  const synthRef = useRef<SpeechSynthesis | null>(null)
  const recognitionRef = useRef<AnyRecognition>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const allUserTextRef = useRef<string>('')
  const langRef = useRef(lang)
  const activeRef = useRef(true)
  const startedRef = useRef(false)

  // Full conversation history sent to the doctor AI each turn
  const conversationHistoryRef = useRef<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const questionQueueRef = useRef<string[]>([])
  const turnCountRef = useRef(0)


  // Session ID: each startListening() increments this. Old callbacks bail if they don't match.
  const sessionIdRef = useRef(0)
  const interruptedRef = useRef(false)
  const processingRef = useRef(false)
  const noSpeechCountRef = useRef(0)

  const [stage, setStage] = useState<Stage>('idle')
  const [messages, setMessages] = useState<Message[]>([])
  const [interimText, setInterimText] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [permissionDenied, setPermissionDenied] = useState(false)

  useEffect(() => { langRef.current = lang }, [lang])

  useEffect(() => {
    activeRef.current = true
    synthRef.current = window.speechSynthesis
    return () => {
      activeRef.current = false
      sessionIdRef.current++
      recognitionRef.current?.abort()
      synthRef.current?.cancel()
      if (mediaRecorderRef.current?.state !== 'inactive') {
        mediaRecorderRef.current?.stop()
        mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  /* ── speak() ─────────────────────────────────────────────────── */
  function speak(text: string, onDone?: () => void) {
    if (!activeRef.current) return
    const synth = synthRef.current
    if (!synth) { onDone?.(); return }
    synth.cancel()

    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = 1.0
    utter.pitch = 1.05

    const currentLang = langRef.current
    const ttsPrefix = TTS_LANG[currentLang] || 'en'
    utter.lang = LANG_CODE[currentLang] || 'en-US'

    const voices = synth.getVoices()
    const langVoice = voices.find((v) => v.lang.startsWith(ttsPrefix))
    const enVoice = voices.find(
      (v) => v.lang.startsWith('en') && (
        v.name.includes('Samantha') || v.name.includes('Google US') ||
        v.name.includes('Karen') || v.name.includes('Moira') ||
        v.name.includes('Zira') || v.name.includes('Female')
      )
    ) || voices.find((v) => v.lang.startsWith('en'))

    if (langVoice) utter.voice = langVoice
    else if (enVoice) utter.voice = enVoice

    let doneCalled = false
    const callDone = () => {
      if (doneCalled || !activeRef.current) return
      doneCalled = true
      setIsSpeaking(false)
      if (!interruptedRef.current) onDone?.()
    }

    const timeoutMs = Math.min(12000, Math.max(2000, text.length * 50))
    const timer = setTimeout(callDone, timeoutMs)

    utter.onstart = () => setIsSpeaking(true)
    utter.onend = () => { clearTimeout(timer); callDone() }
    utter.onerror = () => { clearTimeout(timer); callDone() }
    synth.speak(utter)
    setMessages((prev) => [...prev, { role: 'ai', text }])
  }

  /* ── Doctor turn — instant, zero API latency ────────────────── */
  function runDoctorTurn(spoken: string) {
    if (!activeRef.current) return
    turnCountRef.current++

    // First turn: build full SAMPLE question queue from the user's symptom description
    if (turnCountRef.current === 1) {
      questionQueueRef.current = buildSAMPLEQueue(spoken, langRef.current)
    }

    const nextQuestion = questionQueueRef.current.shift()

    if (nextQuestion) {
      setStage('speaking')
      speak(nextQuestion, () => {
        if (!activeRef.current) return
        processingRef.current = false
        setStage('listening')
        setTimeout(() => startListening(), 250)
      })
    } else {
      const wrapUp = (SQ[langRef.current] || SQ.en).wrap_up
      setStage('done')
      const transcript = allUserTextRef.current.trim()
      sessionStorage.setItem('bh_transcript', transcript)

      speak(wrapUp, () => setTimeout(() => router.push('/analyzing'), 600))
    }
  }

  /* ── FonadaLabs ASR for Hindi ───────────────────────────────── */
  async function transcribeWithFonada(audioBlob: Blob, language: string): Promise<string | null> {
    try {
      const form = new FormData()
      form.append('audio', audioBlob, 'audio.wav')
      form.append('language', language)
      const res = await fetch('/api/fonada-asr', { method: 'POST', body: form })
      if (!res.ok) return null
      const data = await res.json()
      return data.transcript || null
    } catch {
      return null
    }
  }

  function startMediaRecorder() {
    audioChunksRef.current = []
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      const mr = new MediaRecorder(stream)
      mr.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data) }
      mr.start(100)
      mediaRecorderRef.current = mr
    }).catch(() => { /* mic denied — fallback to Web Speech only */ })
  }

  function stopMediaRecorder(): Promise<Blob | null> {
    return new Promise((resolve) => {
      const mr = mediaRecorderRef.current
      if (!mr || mr.state === 'inactive') { resolve(null); return }
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        audioChunksRef.current = []
        // Stop all tracks to release mic
        mr.stream.getTracks().forEach((t) => t.stop())
        resolve(blob.size > 1000 ? blob : null)
      }
      mr.stop()
    })
  }

  /* ── startListening() ────────────────────────────────────────── */
  function startListening() {
    if (!activeRef.current) return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!SR) return

    const mySession = ++sessionIdRef.current
    processingRef.current = false
    recognitionRef.current?.abort()

    const rec = new SR()
    rec.continuous = true        // browser won't auto-stop after silence
    rec.interimResults = true
    rec.lang = LANG_CODE[langRef.current] || 'en-US'

    let finalText = ''
    let lastInterim = ''
    let hasSpeech = false
    let silenceTimer: ReturnType<typeof setTimeout> | null = null

    const scheduleSilenceCommit = () => {
      if (silenceTimer) clearTimeout(silenceTimer)
      silenceTimer = setTimeout(() => {
        try { rec.stop() } catch { /* ignore */ }
      }, 800)
    }

    rec.onstart = () => {
      if (mySession !== sessionIdRef.current) return
      noSpeechCountRef.current = 0
      setIsListening(true)
      setStage('listening')
      // Start parallel audio recording for Hindi → FonadaLabs
      if (langRef.current === 'hi') startMediaRecorder()
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (e: any) => {
      if (mySession !== sessionIdRef.current) return
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) { finalText += e.results[i][0].transcript + ' '; hasSpeech = true }
        else { interim += e.results[i][0].transcript; hasSpeech = true }
      }
      if (interim) lastInterim = interim
      setInterimText(interim || finalText.trim())

      scheduleSilenceCommit()
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onerror = (e: any) => {
      if (mySession !== sessionIdRef.current) return
      if (silenceTimer) clearTimeout(silenceTimer)
      if (e.error === 'not-allowed') { setPermissionDenied(true); return }
      // Silently restart — keep isListening true, no flicker
      noSpeechCountRef.current++
      if (noSpeechCountRef.current <= 8 && activeRef.current) {
        setTimeout(() => {
          if (mySession === sessionIdRef.current && activeRef.current) startListening()
        }, 150)
      } else {
        setIsListening(false)
      }
    }

    rec.onend = () => {
      if (mySession !== sessionIdRef.current) return
      if (silenceTimer) clearTimeout(silenceTimer)
      setInterimText('')
      if (!activeRef.current) return
      if (processingRef.current) return

      const spokenFallback = (finalText || lastInterim).trim()

      if (!spokenFallback || !hasSpeech) {
        // Nothing heard — silently restart without UI flicker
        noSpeechCountRef.current++
        if (noSpeechCountRef.current <= 8 && activeRef.current) {
          setTimeout(() => {
            if (mySession === sessionIdRef.current && activeRef.current) startListening()
          }, 150)
        } else {
          setIsListening(false)
        }
        return
      }

      // Real speech captured
      processingRef.current = true
      noSpeechCountRef.current = 0
      setIsListening(false)
      setStage('thinking')

      // For Hindi: try FonadaLabs for better accuracy, fall back to Web Speech result
      if (langRef.current === 'hi') {
        stopMediaRecorder().then((audioBlob) => {
          if (!activeRef.current || mySession !== sessionIdRef.current) return
          if (!audioBlob) {
            // No audio recorded — use Web Speech fallback
            setMessages((prev) => [...prev, { role: 'user', text: spokenFallback }])
            allUserTextRef.current += ' ' + spokenFallback
            runDoctorTurn(spokenFallback)
            return
          }
          transcribeWithFonada(audioBlob, 'hi').then((fonadaText) => {
            if (!activeRef.current || mySession !== sessionIdRef.current) return
            const spoken = (fonadaText && fonadaText.trim()) ? fonadaText.trim() : spokenFallback
            setMessages((prev) => [...prev, { role: 'user', text: spoken }])
            allUserTextRef.current += ' ' + spoken
            runDoctorTurn(spoken)
          })
        })
      } else {
        // Other languages: use Web Speech API as-is
        setMessages((prev) => [...prev, { role: 'user', text: spokenFallback }])
        allUserTextRef.current += ' ' + spokenFallback
        runDoctorTurn(spokenFallback)
      }
    }

    recognitionRef.current = rec
    try { rec.start() } catch { /* ignore */ }
  }

  /* ── Button: interrupt AI / submit early ─────────────────────── */
  function handleMicPress() {
    if (stage === 'thinking') return
    if (isListening) {
      try { recognitionRef.current?.stop() } catch { /* ignore */ }
      return
    }
    interruptedRef.current = true
    synthRef.current?.cancel()
    processingRef.current = false
    setTimeout(() => {
      interruptedRef.current = false
      if (activeRef.current) startListening()
    }, 80)
  }

  /* ── Initial start ───────────────────────────────────────────── */
  async function handleStart() {
    if (startedRef.current) return
    startedRef.current = true

    try {
      await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      })
    } catch {
      setPermissionDenied(true)
      startedRef.current = false
      return
    }

    setStage('greeting')
    const greeting = GREETING[langRef.current] || GREETING.en
    // Do NOT push greeting into history — Anthropic requires first message to be 'user'
    // The system prompt gives Claude all the context it needs

    const doGreet = () => speak(greeting, () => {
      setTimeout(() => startListening(), 250)
    })

    const voices = window.speechSynthesis.getVoices()
    if (voices.length > 0) doGreet()
    else {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null
        doGreet()
      }
    }
  }

  const lastAiMsg = [...messages].reverse().find((m) => m.role === 'ai')?.text ?? ''
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.text ?? ''

  /* ── Idle / permission screen ────────────────────────────────── */
  if (stage === 'idle') {
    return (
      <div className="min-h-screen bg-surface flex flex-col">
        <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm">
          <Link href="/home" className="text-primary p-2 rounded-full hover:bg-primary/5 active:scale-95 transition-all">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <h1 className="font-headline font-bold text-lg tracking-tight text-on-surface ml-3">{t('voiceCheckin')}</h1>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-8 gap-8 mt-16">
          <div className="w-32 h-32 rounded-full bg-primary-fixed flex items-center justify-center shadow-xl shadow-primary/20">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 72, fontVariationSettings: "'FILL' 1" }}>mic</span>
          </div>

          <div className="text-center space-y-3">
            <h2 className="font-headline font-bold text-2xl text-on-surface">{t('micPermissionTitle')}</h2>
            <p className="text-on-surface-variant text-sm leading-relaxed max-w-xs">{t('micPermissionDesc')}</p>
          </div>

          {permissionDenied ? (
            <div className="w-full max-w-sm space-y-4">
              <div className="bg-error-container rounded-DEFAULT p-5 text-center">
                <span className="material-symbols-outlined text-error text-4xl block mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>mic_off</span>
                <p className="font-bold text-error text-base">{t('accessDenied')}</p>
              </div>
              <button onClick={() => window.location.reload()}
                className="w-full py-4 rounded-DEFAULT bg-primary text-white font-headline font-bold text-base flex items-center justify-center gap-2 active:scale-95 transition-all">
                <span className="material-symbols-outlined">refresh</span>
                {t('replay')}
              </button>
            </div>
          ) : (
            <button onClick={handleStart}
              className="w-full max-w-sm py-5 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20 active:scale-95 transition-all">
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>mic</span>
              {t('allowMicBtn')}
            </button>
          )}

          <p className="text-xs text-on-surface-variant text-center max-w-xs">{t('privacyNote2')}</p>
        </main>
        <BottomNav />
      </div>
    )
  }

  /* ── Conversation UI ─────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex justify-between items-center px-6 py-4 shadow-sm shadow-blue-900/5">
        <div className="flex items-center gap-3">
          <Link href="/home"
            className="text-primary p-2 rounded-full hover:bg-primary/5 active:scale-95 transition-all"
            onClick={() => { sessionIdRef.current++; recognitionRef.current?.abort(); synthRef.current?.cancel() }}>
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <h1 className="font-headline font-bold text-lg tracking-tight text-on-surface">{t('voiceCheckin')}</h1>
        </div>
        {/* Turn dots — shows progress through the SAMPLE questions */}
        {turnCountRef.current > 0 && stage !== 'done' && (
          <div className="flex gap-1.5 items-center">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-all ${
                i < turnCountRef.current ? 'bg-primary scale-110' : 'bg-outline-variant/40'
              }`} />
            ))}
          </div>
        )}
      </header>

      <main className="flex-1 mt-16 pb-32 px-6 flex flex-col items-center justify-center gap-6">

        {/* Status orb */}
        <div className="w-full max-w-md bg-surface-container-lowest rounded-xl p-8 flex flex-col items-center text-center shadow-[0_12px_40px_rgba(44,47,49,0.04)]">
          <div className="mb-5 relative flex items-center justify-center">
            {isSpeaking && (
              <>
                <div className="absolute w-32 h-32 rounded-full bg-tertiary/10 animate-ping" />
                <div className="absolute w-40 h-40 rounded-full border border-tertiary/20 animate-ping" style={{ animationDelay: '0.4s' }} />
              </>
            )}
            {isListening && (
              <>
                <div className="absolute w-32 h-32 rounded-full border-2 border-primary/30 animate-ping" />
                <div className="absolute w-40 h-40 rounded-full border border-primary/15 animate-ping" style={{ animationDelay: '0.6s' }} />
                <div className="absolute w-48 h-48 rounded-full border border-primary/10 animate-ping" style={{ animationDelay: '1.2s' }} />
              </>
            )}
            <div className={`w-28 h-28 rounded-full flex items-center justify-center relative transition-all duration-300 ${
              isSpeaking
                ? 'bg-gradient-to-br from-tertiary to-secondary shadow-2xl shadow-tertiary/20'
                : isListening
                  ? 'bg-gradient-to-br from-primary to-primary-container shadow-2xl shadow-primary/30 scale-110'
                  : stage === 'thinking'
                    ? 'bg-primary-fixed/50'
                    : 'bg-gradient-to-br from-primary to-primary-container shadow-xl shadow-primary/20'
            }`}>
              <span className="material-symbols-outlined text-white text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                {isSpeaking ? 'volume_up' : stage === 'thinking' ? 'hourglass_top' : 'mic'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
              isSpeaking ? 'bg-tertiary animate-pulse' :
              isListening ? 'bg-primary animate-pulse' :
              stage === 'thinking' ? 'bg-amber-400 animate-pulse' : 'bg-outline-variant'
            }`} />
            <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
              {isSpeaking ? t('voiceSpeaking') :
               isListening ? t('voiceListening') :
               stage === 'thinking' ? t('voiceThinking') :
               stage === 'done' ? t('voiceAnalysisComplete') :
               t('voiceStarting')}
            </span>
          </div>

          <h2 className="font-headline font-bold text-xl text-on-surface">
            {isSpeaking ? t('appName') :
             isListening ? t('voiceYourTurn') :
             stage === 'done' ? t('voiceAllDone') :
             stage === 'thinking' ? t('appName') : t('voiceCheckin')}
          </h2>

          {isListening && (
            <div className="flex items-end gap-1 mt-3 h-6">
              {[3, 6, 10, 7, 4, 8, 5, 9, 6, 3].map((h, i) => (
                <div key={i} className="w-1.5 bg-primary rounded-full animate-bounce"
                  style={{ height: `${h * (interimText ? 1.4 : 0.9)}px`, animationDelay: `${i * 0.08}s`, animationDuration: '0.6s' }} />
              ))}
            </div>
          )}
        </div>

        {/* AI message bubble */}
        {lastAiMsg && (
          <div className="w-full max-w-md">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-container flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                <span className="material-symbols-outlined text-white text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>health_and_safety</span>
              </div>
              <div className="bg-white rounded-2xl rounded-tl-none px-5 py-4 shadow-sm border border-outline-variant/10 flex-1">
                <p className="text-sm text-on-surface leading-relaxed">{lastAiMsg}</p>
                {isSpeaking && (
                  <div className="flex gap-1 mt-2">
                    {[0,1,2,3].map((i) => (
                      <div key={i} className="w-1 bg-primary rounded-full animate-bounce"
                        style={{ height: `${8 + (i % 3) * 4}px`, animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* User message bubble */}
        {(lastUserMsg || interimText) && (
          <div className="w-full max-w-md">
            <div className="flex items-start gap-3 justify-end">
              <div className="bg-primary/10 border-l-4 border-primary rounded-2xl rounded-tr-none px-5 py-4 flex-1 max-w-[85%]">
                <p className="text-sm text-primary leading-relaxed italic">
                  &ldquo;{interimText || lastUserMsg}&rdquo;
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center flex-shrink-0 mt-1">
                <span className="material-symbols-outlined text-secondary text-sm">person</span>
              </div>
            </div>
          </div>
        )}

        {/* Action button */}
        {stage !== 'done' && (
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={handleMicPress}
              disabled={stage === 'thinking'}
              className={`relative w-[72px] h-[72px] rounded-full flex items-center justify-center shadow-xl transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-90 bg-gradient-to-br from-primary to-primary-container ${
                isListening ? 'scale-110 shadow-primary/40' : ''
              }`}
            >
              <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                {isListening ? 'check' : isSpeaking ? 'record_voice_over' : 'mic'}
              </span>
            </button>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              {isListening ? t('voiceTapFinish') : isSpeaking ? t('voiceTapInterrupt') : stage === 'thinking' ? t('voiceProcessing') : t('voiceTapSpeak')}
            </p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
