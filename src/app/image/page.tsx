'use client'

import { useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import ProfileAvatar from '@/components/ProfileAvatar'
import { useLanguage } from '@/contexts/LanguageContext'

const SCAN_TYPES_EN = [
  { icon: 'cut',                   label: 'Wound / Cut'       },
  { icon: 'local_fire_department', label: 'Burn'              },
  { icon: 'healing',               label: 'Stitches / Post-op'},
  { icon: 'visibility',            label: 'Eye Condition'     },
  { icon: 'dermatology',           label: 'Skin / Rash'       },
  { icon: 'radiology',             label: 'X-Ray'             },
  { icon: 'graphic_eq',            label: 'Ultrasound'        },
  { icon: 'ecg',                   label: 'ECG / EKG'         },
  { icon: 'broken_image',          label: 'Fracture'          },
  { icon: 'sentiment_very_dissatisfied', label: 'Acne / Pores'},
  { icon: 'coronavirus',           label: 'Infection'         },
  { icon: 'photo_camera',          label: 'Other'             },
]

const SCAN_TYPES: Record<string, typeof SCAN_TYPES_EN> = {
  en: SCAN_TYPES_EN,
  hi: [
    { icon: 'cut',                   label: 'घाव / कट'        },
    { icon: 'local_fire_department', label: 'जलन'             },
    { icon: 'healing',               label: 'टांके / पोस्ट-ऑप'},
    { icon: 'visibility',            label: 'आंख की स्थिति'   },
    { icon: 'dermatology',           label: 'त्वचा / चकत्ते'  },
    { icon: 'radiology',             label: 'एक्स-रे'          },
    { icon: 'graphic_eq',            label: 'अल्ट्रासाउंड'    },
    { icon: 'ecg',                   label: 'ECG / EKG'       },
    { icon: 'broken_image',          label: 'फ्रैक्चर'         },
    { icon: 'sentiment_very_dissatisfied', label: 'मुंहासे'   },
    { icon: 'coronavirus',           label: 'संक्रमण'          },
    { icon: 'photo_camera',          label: 'अन्य'            },
  ],
  tl: [
    { icon: 'cut',                   label: 'Sugat / Hiwa'     },
    { icon: 'local_fire_department', label: 'Paso'             },
    { icon: 'healing',               label: 'Tahi / Post-op'  },
    { icon: 'visibility',            label: 'Kondisyon ng Mata'},
    { icon: 'dermatology',           label: 'Balat / Pantal'  },
    { icon: 'radiology',             label: 'X-Ray'            },
    { icon: 'graphic_eq',            label: 'Ultrasound'       },
    { icon: 'ecg',                   label: 'ECG / EKG'        },
    { icon: 'broken_image',          label: 'Bali'             },
    { icon: 'sentiment_very_dissatisfied', label: 'Pimple'    },
    { icon: 'coronavirus',           label: 'Impeksyon'        },
    { icon: 'photo_camera',          label: 'Iba pa'           },
  ],
  id: [
    { icon: 'cut',                   label: 'Luka / Goresan'  },
    { icon: 'local_fire_department', label: 'Luka Bakar'      },
    { icon: 'healing',               label: 'Jahitan / Pasca-op'},
    { icon: 'visibility',            label: 'Kondisi Mata'    },
    { icon: 'dermatology',           label: 'Kulit / Ruam'    },
    { icon: 'radiology',             label: 'X-Ray'           },
    { icon: 'graphic_eq',            label: 'Ultrasonografi'  },
    { icon: 'ecg',                   label: 'ECG / EKG'       },
    { icon: 'broken_image',          label: 'Patah Tulang'    },
    { icon: 'sentiment_very_dissatisfied', label: 'Jerawat'   },
    { icon: 'coronavirus',           label: 'Infeksi'         },
    { icon: 'photo_camera',          label: 'Lainnya'         },
  ],
}

export default function ImageAnalysisPage() {
  const router = useRouter()
  const { t, lang } = useLanguage()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const [preview, setPreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [description, setDescription] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)

  const scanTypes = SCAN_TYPES[lang] || SCAN_TYPES.en

  const toggleVoice = useCallback(() => {
    if (isRecording) {
      recognitionRef.current?.stop()
      setIsRecording(false)
      return
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR: any = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    if (!SR) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec: any = new SR()
    rec.continuous = false
    rec.interimResults = false
    rec.lang = localStorage.getItem('bh_language') || 'en'
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (e: any) => {
      const spoken: string = e.results[0]?.[0]?.transcript || ''
      if (spoken) setDescription((prev) => prev ? prev + ' ' + spoken : spoken)
    }
    rec.onend = () => setIsRecording(false)
    rec.onerror = () => setIsRecording(false)
    recognitionRef.current = rec
    rec.start()
    setIsRecording(true)
  }, [isRecording])

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setError('')
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function handleAnalyze() {
    if (!selectedFile) return
    setAnalyzing(true)
    setError('')

    const formData = new FormData()
    formData.append('image', selectedFile)
    formData.append('description', description)
    formData.append('language', localStorage.getItem('bh_language') || 'en')

    try {
      const res = await fetch('/api/analyze-image', { method: 'POST', body: formData })
      const data = await res.json()

      if (data.error) {
        setError(data.error)
        setAnalyzing(false)
        return
      }

      const analysis = {
        ...data,
        summary: `${data.what_i_see ? data.what_i_see + '. ' : ''}${data.summary}`,
      }

      sessionStorage.setItem('bh_analysis', JSON.stringify(analysis))

      if (data.severity === 'EMERGENCY') {
        router.push('/emergency')
      } else {
        router.push('/treatment')
      }
    } catch {
      setError('Something went wrong. Please try again.')
      setAnalyzing(false)
    }
  }

  function clearImage() {
    setPreview(null)
    setSelectedFile(null)
    setDescription('')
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
          <h1 className="font-headline font-bold text-lg tracking-tight text-on-surface leading-none">{t('imageAnalysisTitle')}</h1>
          <p className="text-xs text-on-surface-variant">{t('aiVisualDiagnosis')}</p>
        </div>
        <div className="ml-auto">
          <ProfileAvatar />
        </div>
      </header>

      <main className="flex-1 mt-16 pb-32 px-5 max-w-2xl mx-auto w-full space-y-5 pt-6">

        {/* What can be analyzed */}
        {!preview && (
          <>
            <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
              <h2 className="font-headline font-bold text-base text-on-surface mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
                {t('whatAiCanAnalyze')}
              </h2>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {scanTypes.map((type) => (
                  <div key={type.icon} className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-surface-container text-center overflow-hidden w-full">
                    <span className="material-symbols-outlined text-primary text-xl flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>{type.icon}</span>
                    <span className="text-[9px] font-semibold text-on-surface-variant leading-tight w-full break-words hyphens-auto">{type.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upload options */}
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
                <span className="text-xs text-on-surface-variant">{t('xrayPhotoScan')}</span>
              </button>
            </div>

            <p className="text-center text-xs text-on-surface-variant px-4">
              {t('imageSupports')}
            </p>
          </>
        )}

        {/* Hidden file inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileSelected}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelected}
        />

        {/* Image preview */}
        {preview && !analyzing && (
          <div className="space-y-4">
            <div className="bg-surface-container-lowest rounded-DEFAULT overflow-hidden shadow-sm border border-outline-variant/10">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Selected medical image" className="w-full max-h-80 object-contain bg-black/5" />
                <button
                  onClick={clearImage}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white active:scale-90 transition-all"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    {t('describeOptional')}
                  </p>
                  <button
                    type="button"
                    onClick={toggleVoice}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 ${
                      isRecording
                        ? 'bg-error text-white animate-pulse'
                        : 'bg-primary/10 text-primary hover:bg-primary/20'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {isRecording ? 'stop_circle' : 'mic'}
                    </span>
                    {isRecording ? t('listeningLabel') : t('speakLabel')}
                  </button>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('describePlaceholder')}
                  rows={3}
                  className="w-full text-sm text-on-surface bg-surface-container rounded-xl px-4 py-3 resize-none border border-outline-variant/20 focus:outline-none focus:border-primary/40 placeholder:text-on-surface-variant/50"
                />
              </div>
            </div>

            {error && (
              <div className="bg-error-container rounded-DEFAULT p-4 flex items-start gap-3">
                <span className="material-symbols-outlined text-error text-lg flex-shrink-0">error</span>
                <p className="text-sm text-error">{error}</p>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              className="w-full py-5 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
              {t('analyzeWithAi')}
            </button>

            <button onClick={clearImage} className="w-full py-3 text-sm text-on-surface-variant text-center font-medium hover:text-primary transition-colors">
              {t('chooseDifferent')}
            </button>
          </div>
        )}

        {/* Analyzing state */}
        {analyzing && (
          <div className="flex flex-col items-center justify-center py-16 gap-6">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview!} alt="Analyzing" className="w-32 h-32 object-cover rounded-2xl shadow-lg opacity-80" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center animate-pulse-soft shadow-xl">
                  <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
                </div>
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="font-headline font-bold text-xl text-on-surface">{t('analyzingImage')}</h2>
              <p className="text-sm text-on-surface-variant">{t('geminiExamining')}</p>
            </div>

            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce-dot [animation-delay:-0.32s]" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce-dot [animation-delay:-0.16s]" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce-dot" />
            </div>
          </div>
        )}

        {/* Privacy note */}
        {!analyzing && (
          <div className="flex items-start gap-3 p-4 rounded-DEFAULT bg-surface-container-lowest border border-outline-variant/10">
            <span className="material-symbols-outlined text-tertiary text-lg flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>shield_person</span>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {t('privacyNote2')}
            </p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
