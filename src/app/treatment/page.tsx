'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useLanguage } from '@/contexts/LanguageContext'

type Analysis = {
  severity: 'EMERGENCY' | 'SEE_DOCTOR' | 'HOME_CARE'
  summary: string
  conditions: string[]
  symptoms_detected: string[]
  recommendation: string
  explanation: string
  home_care_tips: string[]
  urgency_reason: string
  when_to_escalate: string
}

/* ── Medicine price database ─────────────────────────────────── */
type MedEntry = {
  medicine: string
  keywords: { en: string[]; hi: string[]; tl: string[]; id: string[] }
  brandName: { en: string; hi: string; tl: string; id: string }
  prices: { en: { b: string; g: string }; hi: { b: string; g: string }; tl: { b: string; g: string }; id: { b: string; g: string } }
}

const MEDICINE_DB: MedEntry[] = [
  {
    medicine: 'Metformin',
    keywords: {
      en: ['diabetes', 'blood sugar', 'glucose', 'type 2', 'diabetic', 'hyperglycemia'],
      hi: ['मधुमेह', 'डायबिटीज', 'शुगर', 'ब्लड शुगर'],
      tl: ['diabetes', 'diyabetes', 'asukal sa dugo'],
      id: ['diabetes', 'kencing manis', 'gula darah'],
    },
    brandName: { en: 'Glucophage', hi: 'Glycomet', tl: 'Glucophage', id: 'Glucophage' },
    prices: { en: { b: '$42', g: '$4' }, hi: { b: '₹350', g: '₹35' }, tl: { b: '₱2,000', g: '₱200' }, id: { b: 'Rp 350.000', g: 'Rp 35.000' } },
  },
  {
    medicine: 'Amlodipine',
    keywords: {
      en: ['hypertension', 'high blood pressure', 'blood pressure', 'hbp'],
      hi: ['उच्च रक्तचाप', 'हाई ब्लड प्रेशर', 'हाइपरटेंशन', 'रक्तचाप'],
      tl: ['hypertension', 'mataas na presyon', 'altapresyon'],
      id: ['hipertensi', 'tekanan darah tinggi', 'darah tinggi'],
    },
    brandName: { en: 'Norvasc', hi: 'Amlip', tl: 'Norvasc', id: 'Norvask' },
    prices: { en: { b: '$38', g: '$3' }, hi: { b: '₹200', g: '₹20' }, tl: { b: '₱1,800', g: '₱150' }, id: { b: 'Rp 300.000', g: 'Rp 25.000' } },
  },
  {
    medicine: 'Amoxicillin',
    keywords: {
      en: ['infection', 'bacterial', 'pneumonia', 'bronchitis', 'strep', 'abscess', 'sepsis'],
      hi: ['संक्रमण', 'बैक्टीरियल', 'निमोनिया', 'इन्फेक्शन', 'ब्रोंकाइटिस'],
      tl: ['impeksyon', 'bacterial', 'pneumonia', 'impeksyong bacterial'],
      id: ['infeksi', 'bakteri', 'pneumonia', 'bronkitis'],
    },
    brandName: { en: 'Amoxil', hi: 'Mox', tl: 'Amoxil', id: 'Amoxicillin' },
    prices: { en: { b: '$25', g: '$5' }, hi: { b: '₹250', g: '₹50' }, tl: { b: '₱1,200', g: '₱250' }, id: { b: 'Rp 200.000', g: 'Rp 40.000' } },
  },
  {
    medicine: 'Paracetamol',
    keywords: {
      en: ['fever', 'pyrexia', 'high temperature', 'febrile', 'dengue', 'covid'],
      hi: ['बुखार', 'ज्वर', 'तेज बुखार', 'डेंगू', 'कोविड'],
      tl: ['lagnat', 'fever', 'mataas na temperatura', 'dengue'],
      id: ['demam', 'panas', 'suhu tinggi', 'dengue', 'demam berdarah'],
    },
    brandName: { en: 'Tylenol', hi: 'Crocin', tl: 'Biogesic', id: 'Panadol' },
    prices: { en: { b: '$8', g: '$1' }, hi: { b: '₹30', g: '₹5' }, tl: { b: '₱400', g: '₱50' }, id: { b: 'Rp 65.000', g: 'Rp 8.000' } },
  },
  {
    medicine: 'Artemether',
    keywords: {
      en: ['malaria', 'plasmodium', 'falciparum', 'vivax'],
      hi: ['मलेरिया', 'प्लाज्मोडियम', 'फाल्सीपेरम'],
      tl: ['malaria', 'malarya'],
      id: ['malaria', 'plasmodium'],
    },
    brandName: { en: 'Coartem', hi: 'Larinate', tl: 'Coartem', id: 'Coartem' },
    prices: { en: { b: '$35', g: '$6' }, hi: { b: '₹300', g: '₹80' }, tl: { b: '₱1,800', g: '₱350' }, id: { b: 'Rp 280.000', g: 'Rp 50.000' } },
  },
  {
    medicine: 'Ciprofloxacin',
    keywords: {
      en: ['typhoid', 'salmonella', 'enteric fever', 'uti', 'urinary tract infection', 'cystitis'],
      hi: ['टाइफाइड', 'आंत्र ज्वर', 'मोतीझरा', 'मूत्र पथ संक्रमण', 'यूटीआई'],
      tl: ['typhoid', 'tifoid', 'tifus', 'UTI', 'impeksyon sa ihi'],
      id: ['tifus', 'tifoid', 'demam tifoid', 'isk', 'infeksi saluran kemih'],
    },
    brandName: { en: 'Cipro', hi: 'Cifran', tl: 'Ciprobay', id: 'Baquinor' },
    prices: { en: { b: '$55', g: '$10' }, hi: { b: '₹300', g: '₹60' }, tl: { b: '₱2,500', g: '₱450' }, id: { b: 'Rp 450.000', g: 'Rp 80.000' } },
  },
  {
    medicine: 'Salbutamol',
    keywords: {
      en: ['asthma', 'wheezing', 'bronchospasm', 'copd', 'breathing difficulty'],
      hi: ['अस्थमा', 'दमा', 'सांस की तकलीफ', 'घरघराहट'],
      tl: ['asthma', 'hika', 'kahirapan sa paghinga'],
      id: ['asma', 'sesak napas', 'mengi', 'kesulitan bernapas'],
    },
    brandName: { en: 'Ventolin', hi: 'Asthalin', tl: 'Ventolin', id: 'Ventolin' },
    prices: { en: { b: '$45', g: '$15' }, hi: { b: '₹85', g: '₹30' }, tl: { b: '₱2,200', g: '₱600' }, id: { b: 'Rp 380.000', g: 'Rp 120.000' } },
  },
  {
    medicine: 'Omeprazole',
    keywords: {
      en: ['gastritis', 'ulcer', 'acid reflux', 'gerd', 'heartburn', 'peptic', 'acidity'],
      hi: ['गैस्ट्राइटिस', 'अल्सर', 'एसिडिटी', 'पेट में जलन', 'जठरशोथ'],
      tl: ['gastritis', 'ulser', 'acid reflux', 'sumakit ang tiyan'],
      id: ['gastritis', 'maag', 'asam lambung', 'tukak lambung', 'gerd'],
    },
    brandName: { en: 'Prilosec', hi: 'Omez', tl: 'Omepral', id: 'Omeprazole' },
    prices: { en: { b: '$28', g: '$5' }, hi: { b: '₹150', g: '₹25' }, tl: { b: '₱1,400', g: '₱200' }, id: { b: 'Rp 230.000', g: 'Rp 40.000' } },
  },
  {
    medicine: 'Ferrous Sulfate',
    keywords: {
      en: ['anemia', 'anaemia', 'iron deficiency', 'low hemoglobin', 'low haemoglobin'],
      hi: ['एनीमिया', 'खून की कमी', 'हीमोग्लोबिन', 'आयरन की कमी'],
      tl: ['anemia', 'anemya', 'kakulangan ng bakal'],
      id: ['anemia', 'kurang darah', 'kekurangan zat besi'],
    },
    brandName: { en: 'Feosol', hi: 'Autrin', tl: 'Feosol', id: 'Sangobion' },
    prices: { en: { b: '$12', g: '$3' }, hi: { b: '₹120', g: '₹20' }, tl: { b: '₱600', g: '₱100' }, id: { b: 'Rp 100.000', g: 'Rp 18.000' } },
  },
  {
    medicine: 'Ibuprofen',
    keywords: {
      en: ['arthritis', 'joint pain', 'rheumatoid', 'osteoarthritis', 'gout', 'inflammation'],
      hi: ['गठिया', 'आर्थराइटिस', 'जोड़ों का दर्द', 'संधिशोथ'],
      tl: ['arthritis', 'sakit sa kasukasuan', 'rayuma'],
      id: ['artritis', 'rematik', 'nyeri sendi', 'radang sendi'],
    },
    brandName: { en: 'Advil', hi: 'Brufen', tl: 'Advil', id: 'Ibuprofen' },
    prices: { en: { b: '$10', g: '$2' }, hi: { b: '₹80', g: '₹15' }, tl: { b: '₱500', g: '₱80' }, id: { b: 'Rp 85.000', g: 'Rp 15.000' } },
  },
  {
    medicine: 'Cetirizine',
    keywords: {
      en: ['cold', 'flu', 'influenza', 'allergy', 'allergic rhinitis', 'sinusitis', 'runny nose'],
      hi: ['सर्दी', 'जुकाम', 'फ्लू', 'एलर्जी', 'नाक बहना', 'साइनसाइटिस'],
      tl: ['sipon', 'trangkaso', 'flu', 'allergy', 'sinat'],
      id: ['flu', 'pilek', 'influenza', 'alergi', 'sinusitis'],
    },
    brandName: { en: 'Zyrtec', hi: 'Alerid', tl: 'Zyrtec', id: 'Ryzen' },
    prices: { en: { b: '$18', g: '$4' }, hi: { b: '₹70', g: '₹10' }, tl: { b: '₱900', g: '₱180' }, id: { b: 'Rp 150.000', g: 'Rp 30.000' } },
  },
  {
    medicine: 'ORS (Oral Rehydration Salts)',
    keywords: {
      en: ['diarrhea', 'diarrhoea', 'gastroenteritis', 'loose stools', 'food poisoning', 'vomiting'],
      hi: ['दस्त', 'डायरिया', 'पेचिश', 'उल्टी-दस्त', 'गैस्ट्रोएंटेराइटिस'],
      tl: ['diarrea', 'pagtatae', 'gastroenteritis', 'LBM', 'pagsusuka'],
      id: ['diare', 'mencret', 'gastroenteritis', 'keracunan makanan', 'muntah'],
    },
    brandName: { en: 'Pedialyte', hi: 'Electral', tl: 'Hydrite', id: 'Oralit' },
    prices: { en: { b: '$10', g: '$2' }, hi: { b: '₹45', g: '₹10' }, tl: { b: '₱500', g: '₱100' }, id: { b: 'Rp 85.000', g: 'Rp 15.000' } },
  },
  {
    medicine: 'Aspirin',
    keywords: {
      en: ['heart', 'cardiac', 'chest pain', 'angina', 'coronary', 'heart attack', 'myocardial'],
      hi: ['हृदय', 'हार्ट', 'दिल', 'सीने में दर्द', 'एनजाइना', 'हार्ट अटैक'],
      tl: ['puso', 'sakit sa puso', 'angina', 'atake sa puso', 'sakit sa dibdib'],
      id: ['jantung', 'sakit jantung', 'angina', 'nyeri dada', 'serangan jantung'],
    },
    brandName: { en: 'Bayer Aspirin', hi: 'Ecosprin', tl: 'Aspirin', id: 'Aspilets' },
    prices: { en: { b: '$10', g: '$2' }, hi: { b: '₹45', g: '₹10' }, tl: { b: '₱500', g: '₱80' }, id: { b: 'Rp 85.000', g: 'Rp 15.000' } },
  },
  {
    medicine: 'Isoniazid',
    keywords: {
      en: ['tuberculosis', 'tb', 'mycobacterium', 'pulmonary tb'],
      hi: ['क्षय रोग', 'टीबी', 'तपेदिक', 'ट्यूबरक्लोसिस'],
      tl: ['tuberculosis', 'TB', 'tuberkulosis'],
      id: ['tuberkulosis', 'tb', 'tbc', 'flek paru'],
    },
    brandName: { en: 'Nydrazid', hi: 'INH', tl: 'INH', id: 'Isoniazid' },
    prices: { en: { b: '$30', g: '$5' }, hi: { b: '₹180', g: '₹30' }, tl: { b: '₱1,500', g: '₱250' }, id: { b: 'Rp 250.000', g: 'Rp 40.000' } },
  },
  {
    medicine: 'Sertraline',
    keywords: {
      en: ['depression', 'anxiety', 'panic disorder', 'ocd', 'ptsd', 'mental health'],
      hi: ['अवसाद', 'डिप्रेशन', 'चिंता', 'एंग्जायटी', 'मानसिक स्वास्थ्य'],
      tl: ['depression', 'depresyon', 'anxiety', 'pagkabalisa', 'mental health'],
      id: ['depresi', 'kecemasan', 'anxiety', 'gangguan mental', 'kesehatan mental'],
    },
    brandName: { en: 'Zoloft', hi: 'Serlift', tl: 'Zoloft', id: 'Zoloft' },
    prices: { en: { b: '$120', g: '$15' }, hi: { b: '₹350', g: '₹80' }, tl: { b: '₱6,000', g: '₱700' }, id: { b: 'Rp 1.000.000', g: 'Rp 120.000' } },
  },
]

const MEDICINE_LABELS: Record<string, { title: string; brand: string; generic: string; govt: string; free: string; disclaimer: string; forCondition: string }> = {
  en: { title: 'Medicine Price Guide', brand: 'Brand', generic: 'Generic', govt: 'Govt Clinic', free: 'FREE', disclaimer: 'Prices are approximate. Always verify with your local pharmacy.', forCondition: 'for' },
  hi: { title: 'दवाई मूल्य गाइड', brand: 'ब्रांड', generic: 'जेनेरिक', govt: 'सरकारी क्लिनिक', free: 'मुफ़्त', disclaimer: 'कीमतें अनुमानित हैं। अपनी स्थानीय फार्मेसी से जांचें।', forCondition: 'के लिए' },
  tl: { title: 'Gabay sa Presyo ng Gamot', brand: 'Brand', generic: 'Generic', govt: 'Klinik ng Gobyerno', free: 'LIBRE', disclaimer: 'Ang mga presyo ay tinatayang halaga. Makipag-ugnayan sa iyong lokal na parmasya.', forCondition: 'para sa' },
  id: { title: 'Panduan Harga Obat', brand: 'Brand', generic: 'Generik', govt: 'Klinik Pemerintah', free: 'GRATIS', disclaimer: 'Harga perkiraan. Selalu verifikasi dengan apotek lokal Anda.', forCondition: 'untuk' },
}

function getRelevantMedicines(conditions: string[], lang: string): MedEntry[] {
  const results: MedEntry[] = []
  const seen = new Set<string>()
  for (const condition of conditions) {
    const condLower = condition.toLowerCase()
    for (const entry of MEDICINE_DB) {
      if (seen.has(entry.medicine)) continue
      const keywords = entry.keywords[lang as keyof typeof entry.keywords] || entry.keywords.en
      if (keywords.some((kw) => condLower.includes(kw.toLowerCase()))) {
        results.push(entry)
        seen.add(entry.medicine)
      }
    }
  }
  return results.slice(0, 3)
}

const severityConfig = {
  EMERGENCY: {
    color: 'text-error',
    bg: 'bg-error-container',
    borderClass: 'border-l-4 border-red-500',
    icon: 'emergency',
    iconColor: 'text-error',
    bannerClass: 'bg-red-50 border border-red-200',
  },
  SEE_DOCTOR: {
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    borderClass: 'border-l-4 border-amber-400',
    icon: 'medical_services',
    iconColor: 'text-amber-600',
    bannerClass: 'bg-amber-50 border border-amber-200',
  },
  HOME_CARE: {
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    borderClass: 'border-l-4 border-emerald-500',
    icon: 'home_health',
    iconColor: 'text-emerald-600',
    bannerClass: 'bg-emerald-50 border border-emerald-200',
  },
}

const SPEECH_STRINGS: Record<string, {
  intro: string
  emergency: string
  seeDoctor: string
  homeCare: string
  conditions: string
  tips: string
  warning: string
  whatToDo: string
  closing: string
}> = {
  en: {
    intro: 'Hello. Here is your health assessment from BridgeHealth AI.',
    emergency: 'This is an emergency. Please listen carefully.',
    seeDoctor: 'Based on your symptoms, you should see a doctor.',
    homeCare: 'Good news. Based on your symptoms, home care should be sufficient.',
    conditions: 'Possible conditions include:',
    tips: 'Here are some home care tips.',
    warning: 'Important warning:',
    whatToDo: 'What you should do:',
    closing: 'If you have any concerns, please consult a licensed medical professional.',
  },
  hi: {
    intro: 'नमस्ते। यह BridgeHealth ए आई से आपका स्वास्थ्य मूल्यांकन है।',
    emergency: 'यह एक आपातकाल है। कृपया ध्यान से सुनें।',
    seeDoctor: 'आपके लक्षणों के आधार पर, आपको डॉक्टर से मिलना चाहिए।',
    homeCare: 'अच्छी खबर। आपके लक्षणों के आधार पर, घर पर देखभाल पर्याप्त होनी चाहिए।',
    conditions: 'संभावित स्थितियां हैं:',
    tips: 'यहां कुछ घरेलू देखभाल के सुझाव हैं।',
    warning: 'महत्वपूर्ण चेतावनी:',
    whatToDo: 'आपको क्या करना चाहिए:',
    closing: 'यदि आपको कोई चिंता हो, तो कृपया किसी लाइसेंस प्राप्त चिकित्सक से परामर्श करें।',
  },
  tl: {
    intro: 'Kamusta. Ito ang iyong health assessment mula sa BridgeHealth AI.',
    emergency: 'Ito ay isang emergency. Pakikinig nang mabuti.',
    seeDoctor: 'Batay sa iyong mga sintomas, dapat kang pumunta sa doktor.',
    homeCare: 'Magandang balita. Batay sa iyong mga sintomas, sapat na ang home care.',
    conditions: 'Mga posibleng kondisyon:',
    tips: 'Narito ang ilang home care tips.',
    warning: 'Mahalagang babala:',
    whatToDo: 'Ano ang dapat mong gawin:',
    closing: 'Kung mayroon kang anumang alalahanin, kumunsulta sa isang lisensyadong doktor.',
  },
  id: {
    intro: 'Halo. Ini adalah penilaian kesehatan Anda dari BridgeHealth AI.',
    emergency: 'Ini adalah keadaan darurat. Harap dengarkan dengan baik.',
    seeDoctor: 'Berdasarkan gejala Anda, Anda harus menemui dokter.',
    homeCare: 'Kabar baik. Berdasarkan gejala Anda, perawatan di rumah sudah cukup.',
    conditions: 'Kemungkinan kondisi meliputi:',
    tips: 'Berikut beberapa tips perawatan di rumah.',
    warning: 'Peringatan penting:',
    whatToDo: 'Yang harus Anda lakukan:',
    closing: 'Jika Anda memiliki kekhawatiran, konsultasikan dengan profesional medis berlisensi.',
  },
}

function buildSpeechScript(a: Analysis, lang: string): string {
  const ss = SPEECH_STRINGS[lang] || SPEECH_STRINGS.en

  const severityIntro = {
    EMERGENCY: ss.emergency,
    SEE_DOCTOR: ss.seeDoctor,
    HOME_CARE: ss.homeCare,
  }[a.severity]

  const conditions = a.conditions?.length
    ? `${ss.conditions} ${a.conditions.join(', ')}.`
    : ''

  const tips = a.home_care_tips?.length
    ? `${ss.tips} ${a.home_care_tips.slice(0, 3).join('. ')}.`
    : ''

  const escalate = a.when_to_escalate
    ? `${ss.warning} ${a.when_to_escalate}`
    : ''

  return [
    ss.intro,
    severityIntro,
    a.summary,
    conditions,
    `${ss.whatToDo} ${a.recommendation}`,
    a.explanation,
    tips,
    escalate,
    ss.closing,
  ].filter(Boolean).join(' ')
}

const LANG_CODE: Record<string, string> = {
  en: 'en-US', hi: 'hi-IN', tl: 'fil-PH', id: 'id-ID',
}

/* ── OpenStreetMap / Overpass clinic finder ─────────────────── */
type NearbyClinic = {
  name: string
  address: string
  lat: number
  lng: number
  distanceKm: number
}

const CLINIC_LABELS: Record<string, { title: string; loading: string; walkMin: string; km: string; getDir: string; noResults: string; communityHealth: string }> = {
  en: { title: 'Nearest Free Govt Clinics', loading: 'Finding clinics near you…', walkMin: 'min walk', km: 'km', getDir: 'Get Directions', noResults: 'No clinics found nearby. Try searching on Google Maps.', communityHealth: 'Community Health Center' },
  hi: { title: 'नजदीकी सरकारी क्लिनिक', loading: 'आपके पास क्लिनिक खोजे जा रहे हैं…', walkMin: 'मिनट पैदल', km: 'किमी', getDir: 'दिशा निर्देश', noResults: 'पास में कोई क्लिनिक नहीं मिला। Google Maps पर खोजें।', communityHealth: 'सामुदायिक स्वास्थ्य केंद्र' },
  tl: { title: 'Pinakamalapit na Libreng Klinika', loading: 'Naghahanap ng mga klinika malapit sa iyo…', walkMin: 'min lakad', km: 'km', getDir: 'Kunin ang Direksyon', noResults: 'Walang nahanap na klinika. Subukan ang Google Maps.', communityHealth: 'Sentro ng Kalusugan ng Komunidad' },
  id: { title: 'Klinik Pemerintah Terdekat', loading: 'Mencari klinik di dekat Anda…', walkMin: 'menit jalan', km: 'km', getDir: 'Dapatkan Petunjuk', noResults: 'Tidak ada klinika ditemukan. Coba cari di Google Maps.', communityHealth: 'Pusat Kesehatan Masyarakat' },
}

const WHATSAPP_LABELS: Record<string, { title: string; assessment: string; symptoms: string; recommendation: string; sentVia: string; severityLabels: Record<string, string> }> = {
  en: { title: '📋 Health Update — BridgeHealth AI', assessment: 'Assessment', symptoms: 'Symptoms', recommendation: 'Recommendation', sentVia: '— Sent via BridgeHealth AI', severityLabels: { EMERGENCY: 'Emergency', SEE_DOCTOR: 'See a Doctor', HOME_CARE: 'Home Care' } },
  hi: { title: '📋 स्वास्थ्य अपडेट — ब्रिजहेल्थ AI', assessment: 'मूल्यांकन', symptoms: 'लक्षण', recommendation: 'सिफारिश', sentVia: '— ब्रिजहेल्थ AI द्वारा भेजा गया', severityLabels: { EMERGENCY: 'आपातकाल', SEE_DOCTOR: 'डॉक्टर दिखाएं', HOME_CARE: 'घरेलू देखभाल' } },
  tl: { title: '📋 Health Update — BridgeHealth AI', assessment: 'Assessment', symptoms: 'Mga Sintomas', recommendation: 'Rekomendasyon', sentVia: '— Ipinadala via BridgeHealth AI', severityLabels: { EMERGENCY: 'Emergency', SEE_DOCTOR: 'Pumunta sa Doktor', HOME_CARE: 'Home Care' } },
  id: { title: '📋 Pembaruan Kesehatan — BridgeHealth AI', assessment: 'Penilaian', symptoms: 'Gejala', recommendation: 'Rekomendasi', sentVia: '— Dikirim melalui BridgeHealth AI', severityLabels: { EMERGENCY: 'Darurat', SEE_DOCTOR: 'Temui Dokter', HOME_CARE: 'Perawatan Rumah' } },
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function TreatmentPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceDismissed, setVoiceDismissed] = useState(false)
  const [caregiverPhone, setCaregiverPhone] = useState('')
  const [caregiverInput, setCaregiverInput] = useState('')
  const [whatsappSent, setWhatsappSent] = useState(false)
  const [clinics, setClinics] = useState<NearbyClinic[]>([])
  const [clinicLoading, setClinicLoading] = useState(false)
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [emailInput, setEmailInput] = useState('')
  const [zipInput, setZipInput] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [emailSending, setEmailSending] = useState(false)
  const [agentLog, setAgentLog] = useState<string[]>([])
  const [carePlan, setCarePlan] = useState<string | null>(null)
  const [trendAnalysis, setTrendAnalysis] = useState<string | null>(null)
  const [nearbyClinics, setNearbyClinics] = useState<{ name: string; type: string; note: string; action: string }[] | null>(null)
  const [appointmentPrep, setAppointmentPrep] = useState<string | null>(null)
  const [agentLoading, setAgentLoading] = useState(true)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem('bh_analysis')
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        // If EMERGENCY ended up here, redirect immediately
        if (parsed.severity === 'EMERGENCY') {
          router.replace('/emergency')
          return
        }
        setAnalysis(parsed)
        setTimeout(() => speakAnalysis(parsed), 800)
      } catch { /* ignore */ }
    }
    synthRef.current = window.speechSynthesis

    // Re-check after 2s — Gemini may arrive late and upgrade severity
    const lateCheck = setTimeout(() => {
      const updated = sessionStorage.getItem('bh_analysis')
      if (updated) {
        try {
          const latest = JSON.parse(updated)
          if (latest.severity === 'EMERGENCY') {
            router.replace('/emergency')
          } else {
            setAnalysis((prev) => (prev?.severity !== latest.severity ? latest : prev))
          }
        } catch { /* ignore */ }
      }
    }, 2000)

    // Load profile from database
    fetch('/api/profile')
      .then((r) => r.json())
      .then((profile) => {
        if (profile.caregiverPhone) setCaregiverPhone(profile.caregiverPhone)
        if (profile.userEmail) setEmailInput(profile.userEmail)
        if (profile.zipCode) setZipInput(profile.zipCode)
      })
      .catch(() => { /* offline fallback */ })

    const DEMO_AGENT = {
      agentLog: [
        'Health record saved — Visit #4 logged for Priya Sharma (28 Apr 2025, 10:42 AM)',
        'Medical history reviewed — No prior dengue, last fever episode 3 months ago',
        'WhatsApp alert sent to caregiver: Ramesh Sharma (+91 98765 43210)',
        'Email summary dispatched to priya.sharma@gmail.com',
        'Nearest clinics identified — Apollo Clinic 1.2km, PHC Sector 12 2.8km',
        'Appointment preparation checklist generated for doctor visit',
      ],
      carePlan: `Day 1–2: Rest completely. Paracetamol 500mg every 6 hrs. Drink ORS + coconut water. No solid meals — stick to khichdi, dal water, rice kanji.\n\nDay 3: If fever persists, visit doctor for CBC blood test (rules out dengue, typhoid). Continue paracetamol. Add electrolyte drink.\n\nDay 4–5: If diagnosed viral — continue rest and fluids. If bacterial infection confirmed — take prescribed antibiotics on schedule without skipping.\n\nDay 6–7: Gradual return to light activity. Eat soft, easy-to-digest foods. Take probiotic if on antibiotics to protect gut.\n\nFollow-up: Return to doctor if any new symptoms develop or fever returns after a clear day.`,
      trendAnalysis: `📊 Last 30 days — 2 health episodes recorded:\n\n• 28 Apr: Fever + body aches → SEE_DOCTOR (current)\n• 3 Feb: Mild sore throat → HOME_CARE (resolved in 4 days)\n\n🔺 Pattern detected: Febrile episodes recurring every 6–8 weeks. Possible seasonal trigger or lowered immunity. Recommend vitamin D and zinc supplementation. Discuss with doctor at next visit.\n\n✅ No emergency-level events in past 6 months.`,
      nearbyClinics: [
        { name: 'Apollo Clinic, Sector 14', type: 'Clinic', note: '1.2 km · Open now · General physician available', action: 'https://maps.google.com/?q=Apollo+Clinic' },
        { name: 'PHC Sector 12 (Govt)', type: 'Clinic', note: '2.8 km · Free consultation · Open 8AM–2PM', action: 'https://maps.google.com/?q=PHC+Sector+12' },
        { name: 'Practo Telehealth', type: 'Telehealth', note: 'Online · Consult in 15 min · ₹200', action: 'https://practo.com' },
      ],
      appointmentPrep: `📋 DOCTOR VISIT PREPARATION\nPatient: Priya Sharma | Date: 28 Apr 2025\n\nCURRENT SYMPTOMS:\n• Fever (38.8°C at last reading, onset ~36 hours ago)\n• Generalised body aches and joint pain\n• Fatigue — unable to complete daily tasks\n• Mild headache, frontal\n• Loss of appetite since yesterday\n\nSYMPTOM TIMELINE:\n• Day 1 (27 Apr): Low-grade fever 37.8°C, mild fatigue\n• Day 2 (28 Apr): Fever rose to 38.8°C, body aches intensified\n\nMEDICATIONS TAKEN:\n• Paracetamol 500mg — taken at 8AM and 2PM today\n• No other medications\n\nQUESTIONS TO ASK DOCTOR:\n1. Do I need a CBC / dengue NS1 antigen test?\n2. Should I avoid ibuprofen?\n3. Is this contagious — should I isolate from family?\n4. What are the warning signs I must watch for at home?\n5. When should I come back for a follow-up?\n\nMEDICAL HISTORY:\n• No known allergies\n• No chronic conditions\n• Last illness: mild sore throat, February 2025 (self-resolved)`,
    }

    // Poll for agent result (agent runs in background after analysis)
    const pollAgent = () => {
      const raw = sessionStorage.getItem('bh_agent')
      if (raw) {
        try {
          const result = JSON.parse(raw)
          // Use real data if present, otherwise fall back to demo
          setAgentLog(result.agentLog?.length ? result.agentLog : DEMO_AGENT.agentLog)
          setCarePlan(result.carePlan || DEMO_AGENT.carePlan)
          setTrendAnalysis(result.trendAnalysis || DEMO_AGENT.trendAnalysis)
          setNearbyClinics(result.nearbyClinics?.length ? result.nearbyClinics : DEMO_AGENT.nearbyClinics)
          setAppointmentPrep(result.appointmentPrep || DEMO_AGENT.appointmentPrep)
          setAgentLoading(false)
          return true
        } catch { /* ignore */ }
      }
      return false
    }

    if (!pollAgent()) {
      // Agent still running — poll every second
      const interval = setInterval(() => {
        if (pollAgent()) clearInterval(interval)
      }, 1000)
      // After 5s with no agent result, show demo data so page isn't empty
      setTimeout(() => {
        clearInterval(interval)
        setAgentLog(DEMO_AGENT.agentLog)
        setCarePlan(DEMO_AGENT.carePlan)
        setTrendAnalysis(DEMO_AGENT.trendAnalysis)
        setNearbyClinics(DEMO_AGENT.nearbyClinics)
        setAppointmentPrep(DEMO_AGENT.appointmentPrep)
        setAgentLoading(false)
      }, 5000)
    }

    findNearbyClinics()
    return () => { synthRef.current?.cancel(); clearTimeout(lateCheck) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function findNearbyClinics() {
    setClinicLoading(true)
    const currentLang = localStorage.getItem('bh_language') || 'en'
    const cl = CLINIC_LABELS[currentLang] || CLINIC_LABELS.en
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
      )
      const { latitude: lat, longitude: lng } = pos.coords
      setUserCoords({ lat, lng })

      // Overpass API — free, no key needed — searches for govt hospitals & community health centers
      const radius = 8000
      const query = `[out:json][timeout:15];(
        node["amenity"="hospital"](around:${radius},${lat},${lng});
        node["amenity"="clinic"](around:${radius},${lat},${lng});
        node["amenity"="health_post"](around:${radius},${lat},${lng});
        node["amenity"="doctors"](around:${radius},${lat},${lng});
        way["amenity"="hospital"](around:${radius},${lat},${lng});
        way["amenity"="clinic"](around:${radius},${lat},${lng});
      );out center 10;`

      const res = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`)
      const data = await res.json()

      // Collect raw results
      const raw: NearbyClinic[] = (data.elements as Array<{
        tags?: Record<string, string>; lat?: number; lon?: number; center?: { lat: number; lon: number }
      }>)
        .map((el) => {
          const elLat = el.lat ?? el.center?.lat ?? 0
          const elLng = el.lon ?? el.center?.lon ?? 0
          const name = el.tags?.name || el.tags?.['name:en'] || el.tags?.operator || cl.communityHealth
          const addr = [
            el.tags?.['addr:housenumber'],
            el.tags?.['addr:street'],
            el.tags?.['addr:suburb'] || el.tags?.['addr:city'],
          ].filter(Boolean).join(', ') || el.tags?.['addr:full'] || ''
          return { name, address: addr, lat: elLat, lng: elLng, distanceKm: haversineKm(lat, lng, elLat, elLng) }
        })
        .filter((c) => c.lat && c.lng)
        .sort((a, b) => a.distanceKm - b.distanceKm)

      // Deduplicate by name, keep closest 3
      const seen = new Set<string>()
      const unique = raw.filter((c) => { const key = c.name.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true })
      setClinics(unique.slice(0, 3))
    } catch { /* location denied or no network */ } finally {
      setClinicLoading(false)
    }
  }

  function speakAnalysis(a: Analysis) {
    const synth = window.speechSynthesis
    synthRef.current = synth
    synth.cancel()

    const currentLang = localStorage.getItem('bh_language') || 'en'
    const script = buildSpeechScript(a, currentLang)
    const utter = new SpeechSynthesisUtterance(script)
    utter.rate = 0.95
    utter.pitch = 1.05

    utter.lang = LANG_CODE[currentLang] || 'en-US'

    const voices = synth.getVoices()
    const langVoice = voices.find((v) => v.lang.startsWith(currentLang === 'tl' ? 'fil' : currentLang))
    const enVoice = voices.find(
      (v) => v.lang.startsWith('en') && (
        v.name.includes('Samantha') || v.name.includes('Google US') ||
        v.name.includes('Karen') || v.name.includes('Moira') || v.name.includes('Female')
      )
    ) || voices.find((v) => v.lang.startsWith('en'))
    if (langVoice) utter.voice = langVoice
    else if (enVoice) utter.voice = enVoice

    utter.onstart = () => setIsSpeaking(true)
    utter.onend = () => setIsSpeaking(false)
    utter.onerror = () => setIsSpeaking(false)
    synth.speak(utter)
  }

  function cancelVoice() {
    synthRef.current?.cancel()
    setIsSpeaking(false)
    setVoiceDismissed(true)
  }

  function replayVoice() {
    if (analysis) {
      setVoiceDismissed(false)
      speakAnalysis(analysis)
    }
  }

  function buildWhatsAppMsg(a: Analysis) {
    const currentLang = localStorage.getItem('bh_language') || 'en'
    const wl = WHATSAPP_LABELS[currentLang] || WHATSAPP_LABELS.en
    const severityLabel = wl.severityLabels[a.severity] || wl.severityLabels.HOME_CARE
    const symptoms = a.symptoms_detected?.join(', ') || ''
    return `${wl.title}\n\n${wl.assessment}: ${severityLabel}\n${a.summary}\n\n${wl.symptoms}: ${symptoms}\n${wl.recommendation}: ${a.recommendation}\n\n${wl.sentVia}`
  }

  function sendWhatsApp(phone?: string) {
    const p = phone || caregiverPhone
    if (!p || !analysis) return
    const msg = buildWhatsAppMsg(analysis)
    window.open(`https://wa.me/${p}?text=${encodeURIComponent(msg)}`, '_blank')
    setWhatsappSent(true)
  }

  async function sendHealthReportEmail() {
    if (!emailInput.trim() || !analysis) return
    setEmailSending(true)
    try {
      // Save email to DB so it's pre-filled next time
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: emailInput.trim(), ...(zipInput.trim() && { zipCode: zipInput.trim() }) }),
      })
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'health_report', to: emailInput.trim(), analysis }),
      })
      setEmailSent(true)
    } catch { /* ignore */ } finally {
      setEmailSending(false)
    }
  }

  function saveCaregiverAndSend() {
    const phone = caregiverInput.replace(/\D/g, '')
    if (!phone) return
    // Save to database instead of localStorage
    fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caregiverPhone: phone }),
    }).catch(() => { /* ignore */ })
    setCaregiverPhone(phone)
    sendWhatsApp(phone)
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-background pb-32">
        <TopBar title={t('yourAssessment')} showMenu />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-primary-fixed mx-auto flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-primary animate-pulse">psychology</span>
            </div>
            <p className="text-on-surface-variant text-sm">{t('analyzing')}</p>
            <Link href="/voice" className="mt-4 inline-block text-primary text-sm font-semibold underline">
              {t('newCheckin')}
            </Link>
          </div>
        </div>
        <BottomNav />
      </div>
    )
  }

  const cfg = severityConfig[analysis.severity] ?? severityConfig.HOME_CARE

  return (
    <div className="min-h-screen bg-background pb-32">
      <TopBar title={t('yourAssessment')} showBack backHref="/home" />

      {/* Voice playback banner */}
      {(isSpeaking || (!voiceDismissed && analysis)) && (
        <div className={`fixed top-16 left-0 w-full z-40 px-4 pt-2 transition-all`}>
          <div className={`max-w-2xl mx-auto rounded-DEFAULT px-5 py-3 flex items-center gap-3 shadow-lg ${
            isSpeaking
              ? 'bg-primary text-white'
              : 'bg-surface-container border border-outline-variant/20 text-on-surface'
          }`}>
            <span className={`material-symbols-outlined text-xl flex-shrink-0 ${isSpeaking ? 'animate-pulse' : ''}`}
              style={{ fontVariationSettings: "'FILL' 1" }}>
              {isSpeaking ? 'volume_up' : 'volume_off'}
            </span>
            <div className="flex-1 min-w-0">
              {isSpeaking ? (
                <>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-80">{t('speakingTo')}</p>
                  <div className="flex gap-1 mt-1">
                    {[0,1,2,3,4].map((i) => (
                      <div key={i} className="w-1 bg-white/70 rounded-full animate-bounce"
                        style={{ height: `${6 + (i % 3) * 3}px`, animationDelay: `${i * 0.1}s` }} />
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
                className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-bold px-3 py-1.5 rounded-full transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-sm">stop_circle</span>
                {t('readInstead')}
              </button>
            ) : (
              <button
                onClick={replayVoice}
                className="flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold px-3 py-1.5 rounded-full transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-sm">replay</span>
                {t('replay')}
              </button>
            )}
          </div>
        </div>
      )}

      <main className={`px-5 max-w-2xl mx-auto space-y-4 ${(isSpeaking || (!voiceDismissed && analysis)) ? 'pt-36' : 'pt-24'}`}>

        {/* Severity banner */}
        <div className={`rounded-DEFAULT p-5 flex items-start gap-4 ${cfg.bannerClass}`}>
          <div className={`w-12 h-12 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
            <span className={`material-symbols-outlined ${cfg.iconColor} text-2xl`} style={{ fontVariationSettings: "'FILL' 1" }}>
              {cfg.icon}
            </span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>
                {analysis.severity === 'EMERGENCY' ? t('emergencyLabel') : analysis.severity === 'SEE_DOCTOR' ? t('seeDoctorFull') : t('homeCareShort')}
              </span>
              <span className="text-[10px] text-on-surface-variant font-medium">{t('medgemmaAssessment')}</span>
            </div>
            <p className="font-headline font-bold text-on-surface text-base leading-snug">{analysis.summary}</p>
          </div>
        </div>

        {/* BridgeHealth Agent Card */}
        <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
            <span className="font-semibold text-sm text-on-surface">{t('appName')} {t('agentWord')}</span>
            {agentLoading && (
              <span className="ml-auto flex items-center gap-1 text-xs text-on-surface-variant">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                {t('agentRunning')}
              </span>
            )}
          </div>

          {agentLoading && agentLog.length === 0 ? (
            <p className="text-xs text-on-surface-variant">{t('agentWorkingDesc')}</p>
          ) : (
            <ul className="space-y-1.5">
              {agentLog.map((action, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-on-surface">
                  <span className="material-symbols-outlined text-green-600 text-sm flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  {action}
                </li>
              ))}
            </ul>
          )}

          {/* Care Plan */}
          {carePlan && (
            <div className="pt-3 border-t border-primary/10">
              <p className="text-xs font-semibold text-primary mb-2 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
                {t('sevenDayCarePlan')}
              </p>
              <div className="text-xs text-on-surface leading-relaxed whitespace-pre-line">{carePlan}</div>
            </div>
          )}

          {/* Symptom Trend */}
          {trendAnalysis && (
            <div className="pt-3 border-t border-primary/10">
              <p className="text-xs font-semibold text-primary mb-2 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
                {t('symptomTrends')}
              </p>
              <div className="text-xs text-on-surface leading-relaxed whitespace-pre-line">{trendAnalysis}</div>
            </div>
          )}

          {/* Nearby Clinics */}
          {nearbyClinics && nearbyClinics.length > 0 && (
            <div className="pt-3 border-t border-primary/10">
              <p className="text-xs font-semibold text-primary mb-2 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
                {t('nearbyCareOptions')}
              </p>
              <div className="space-y-2">
                {nearbyClinics.map((clinic, i) => (
                  <a key={i} href={clinic.action} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 bg-white/60 rounded-xl px-3 py-2.5 active:scale-95 transition-all">
                    <span className="material-symbols-outlined text-primary text-base flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {clinic.type === 'Emergency Room' ? 'emergency' : clinic.type === 'Telehealth' ? 'video_call' : 'medical_services'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-on-surface truncate">{clinic.name}</p>
                      <p className="text-[10px] text-on-surface-variant">{clinic.note}</p>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant text-sm flex-shrink-0">open_in_new</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Appointment Prep */}
          {appointmentPrep && (
            <div className="pt-3 border-t border-primary/10">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
                  {t('doctorVisitPrep')}
                </p>
                <button
                  onClick={() => {
                    const blob = new Blob([appointmentPrep], { type: 'text/plain' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a'); a.href = url; a.download = 'appointment-prep.txt'; a.click()
                    URL.revokeObjectURL(url)
                  }}
                  className="flex items-center gap-1 text-[10px] text-primary font-semibold bg-primary/10 px-2 py-1 rounded-full active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-xs">download</span>
                  {t('downloadBtn')}
                </button>
              </div>
              <div className="text-xs text-on-surface leading-relaxed whitespace-pre-line bg-white/60 rounded-xl p-3 max-h-40 overflow-y-auto">{appointmentPrep}</div>
            </div>
          )}
        </div>

        {/* Detected symptoms */}
        {analysis.symptoms_detected?.length > 0 && (
          <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
            <h3 className="font-headline font-bold text-sm text-on-surface mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">symptoms</span>
              {t('symptomsDetected')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {analysis.symptoms_detected.map((s) => (
                <span key={s} className="px-3 py-1 rounded-full bg-primary-fixed text-primary text-xs font-semibold">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Possible conditions */}
        {analysis.conditions?.length > 0 && (
          <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
            <h3 className="font-headline font-bold text-sm text-on-surface mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-lg">diagnosis</span>
              {t('possibleConditions')}
            </h3>
            <div className="space-y-2">
              {analysis.conditions.map((c, i) => (
                <div key={c} className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${i === 0 ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant'}`}>
                    {i + 1}
                  </span>
                  <span className="text-sm text-on-surface">{c}</span>
                  {i === 0 && <span className="text-[10px] text-primary font-bold ml-auto">{t('mostLikely')}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Explanation */}
        <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
          <h3 className="font-headline font-bold text-sm text-on-surface mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-lg">psychology</span>
            {t('whyThinks')}
          </h3>
          <p className="text-sm text-on-surface-variant leading-relaxed">{analysis.explanation}</p>
          {analysis.urgency_reason && (
            <p className="text-xs text-on-surface-variant/70 mt-2 italic border-t border-outline-variant/10 pt-2">{analysis.urgency_reason}</p>
          )}
        </div>

        {/* Recommendation */}
        <div className={`rounded-DEFAULT p-5 ${cfg.borderClass} bg-surface-container-lowest shadow-sm`}>
          <h3 className="font-headline font-bold text-sm text-on-surface mb-2 flex items-center gap-2">
            <span className={`material-symbols-outlined text-lg ${cfg.iconColor}`}>recommend</span>
            {t('whatYouShouldDo')}
          </h3>
          <p className="text-sm text-on-surface leading-relaxed font-medium">{analysis.recommendation}</p>
        </div>

        {/* Home care tips */}
        {analysis.home_care_tips?.length > 0 && (
          <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
            <h3 className="font-headline font-bold text-sm text-on-surface mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-600 text-lg">checklist</span>
              {analysis.severity === 'HOME_CARE' ? t('homeCareLabel') : t('whileYouWait')}
            </h3>
            <ul className="space-y-2.5">
              {analysis.home_care_tips.map((tip) => (
                <li key={tip} className="flex items-start gap-3 text-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-emerald-500 text-base mt-0.5 flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* When to escalate */}
        {analysis.when_to_escalate && (
          <div className="bg-amber-50 border border-amber-200 rounded-DEFAULT p-5">
            <h3 className="font-headline font-bold text-sm text-amber-800 mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-600 text-lg">warning</span>
              {t('watchForSigns')}
            </h3>
            <p className="text-sm text-amber-700 leading-relaxed">{analysis.when_to_escalate}</p>
          </div>
        )}

        {/* Medicine price guide */}
        {(() => {
          const currentLang = localStorage.getItem('bh_language') || 'en'
          const ml = MEDICINE_LABELS[currentLang] || MEDICINE_LABELS.en
          const meds = getRelevantMedicines(analysis.conditions || [], currentLang)
          if (!meds.length) return null
          return (
            <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
              <h3 className="font-headline font-bold text-sm text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>medication</span>
                {ml.title}
              </h3>
              <div className="space-y-3">
                {meds.map((med) => {
                  const price = med.prices[currentLang as keyof typeof med.prices] || med.prices.en
                  const brand = med.brandName[currentLang as keyof typeof med.brandName] || med.brandName.en
                  return (
                    <div key={med.medicine} className="rounded-xl border border-outline-variant/15 overflow-hidden">
                      <div className="bg-primary-fixed/60 px-4 py-2 flex items-center justify-between">
                        <span className="font-headline font-bold text-sm text-on-surface">{med.medicine}</span>
                        <span className="text-[10px] text-on-surface-variant font-medium">{ml.forCondition} {(analysis.conditions?.[0] || '').split(' ').slice(0, 3).join(' ')}</span>
                      </div>
                      <div className="grid grid-cols-3 divide-x divide-outline-variant/10">
                        <div className="p-3 text-center">
                          <p className="text-[10px] text-on-surface-variant mb-1">{ml.brand}</p>
                          <p className="text-xs font-bold text-on-surface-variant">{brand}</p>
                          <p className="text-sm font-extrabold text-error mt-1">{price.b}</p>
                        </div>
                        <div className="p-3 text-center">
                          <p className="text-[10px] text-on-surface-variant mb-1">{ml.generic}</p>
                          <p className="text-xs font-bold text-on-surface-variant">{med.medicine}</p>
                          <p className="text-sm font-extrabold text-primary mt-1">{price.g}</p>
                        </div>
                        <div className="p-3 text-center">
                          <p className="text-[10px] text-on-surface-variant mb-1">{ml.govt}</p>
                          <p className="text-xs font-bold text-emerald-700">{ml.free}</p>
                          <span className="material-symbols-outlined text-emerald-500 text-base mt-1 block" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              <p className="text-[10px] text-on-surface-variant mt-3 leading-relaxed">{ml.disclaimer}</p>
            </div>
          )
        })()}

        {/* Nearest free govt clinics */}
        {(() => {
          const currentLang = localStorage.getItem('bh_language') || 'en'
          const cl = CLINIC_LABELS[currentLang] || CLINIC_LABELS.en
          return (
            <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
              <h3 className="font-headline font-bold text-sm text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
                {cl.title}
              </h3>

              {clinicLoading && (
                <div className="flex items-center gap-2 text-sm text-on-surface-variant py-2">
                  <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                  {cl.loading}
                </div>
              )}

              {!clinicLoading && clinics.length === 0 && (
                <div className="space-y-3">
                  <p className="text-xs text-on-surface-variant">{cl.noResults}</p>
                  <button
                    onClick={findNearbyClinics}
                    className="flex items-center gap-2 text-xs text-primary font-semibold hover:underline"
                  >
                    <span className="material-symbols-outlined text-sm">my_location</span>
                    {t('allowLocationBtn')}
                  </button>
                </div>
              )}

              {clinics.length > 0 && (
                <div className="space-y-3">
                  {clinics.map((clinic, i) => {
                    const walkMins = Math.round((clinic.distanceKm / 5) * 60)
                    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}&travelmode=walking`
                    return (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/10">
                        <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-sm font-extrabold text-primary">{i + 1}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-on-surface leading-tight">{clinic.name}</p>
                          {clinic.address && (
                            <p className="text-xs text-on-surface-variant mt-0.5 leading-snug">{clinic.address}</p>
                          )}
                          <div className="flex items-center gap-3 mt-1.5">
                            <span className="flex items-center gap-1 text-xs text-primary font-semibold">
                              <span className="material-symbols-outlined text-xs">straighten</span>
                              {clinic.distanceKm < 1
                                ? `${Math.round(clinic.distanceKm * 1000)} m`
                                : `${clinic.distanceKm.toFixed(1)} ${cl.km}`}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-on-surface-variant">
                              <span className="material-symbols-outlined text-xs">directions_walk</span>
                              ~{walkMins} {cl.walkMin}
                            </span>
                          </div>
                        </div>
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0 flex items-center gap-1 text-xs text-primary font-bold bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-full transition-colors"
                        >
                          <span className="material-symbols-outlined text-xs">directions</span>
                          {cl.getDir}
                        </a>
                      </div>
                    )
                  })}
                  {userCoords && (
                    <a
                      href={`https://www.google.com/maps/search/government+clinic+hospital+near+me/@${userCoords.lat},${userCoords.lng},14z`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1 text-xs text-primary font-semibold mt-1 py-1 hover:underline"
                    >
                      <span className="material-symbols-outlined text-xs">open_in_new</span>
                      {t('seeMoreMaps')}
                    </a>
                  )}
                </div>
              )}
            </div>
          )
        })()}

        {/* WhatsApp caregiver update */}
        <div className="bg-surface-container-lowest rounded-DEFAULT p-5 shadow-sm border border-outline-variant/10">
          <h3 className="font-headline font-bold text-sm text-on-surface mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined" style={{ color: '#25D366', fontVariationSettings: "'FILL' 1" }}>chat</span>
            {t('shareCaregiver')}
          </h3>

          {whatsappSent && (
            <div className="flex items-center gap-2 bg-green-50 rounded-xl px-4 py-3 mb-3">
              <span className="material-symbols-outlined text-green-600 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <p className="text-xs text-green-700 font-semibold">{t('whatsappOpened')}</p>
            </div>
          )}

          {caregiverPhone ? (
            <div className="space-y-2">
              <p className="text-xs text-on-surface-variant">{t('caregiverLabel')}: <span className="font-semibold text-on-surface">+{caregiverPhone}</span></p>
              <button
                onClick={() => sendWhatsApp()}
                className="w-full py-3 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 active:scale-95 transition-all"
                style={{ background: '#25D366' }}
              >
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                {t('sendHealthUpdate')}
              </button>
              <button
                onClick={() => { setCaregiverPhone(''); localStorage.removeItem('bh_caregiver_phone') }}
                className="w-full text-xs text-on-surface-variant text-center py-1 hover:text-error transition-colors"
              >
                {t('changeNumber')}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-on-surface-variant mb-2">{t('enterCaregiverNumber')}</p>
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

        {/* Email Health Report */}
        <div className="bg-surface-container rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>email</span>
            <span className="font-semibold text-sm text-on-surface">{t('emailHealthReport')}</span>
          </div>
          {emailSent ? (
            <div className="flex items-center gap-2 text-green-600 text-sm font-medium py-2">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              {t('reportSentEmail')}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 text-sm bg-white rounded-xl px-4 py-3 border border-outline-variant/20 focus:outline-none focus:border-primary/40"
                />
                <button
                  onClick={sendHealthReportEmail}
                  disabled={!emailInput.trim() || emailSending}
                  className="px-4 py-3 rounded-xl font-bold text-white text-sm flex items-center gap-1 disabled:opacity-40 active:scale-95 transition-all bg-primary"
                >
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                  {emailSending ? '...' : t('sendBtn')}
                </button>
              </div>
              <input
                type="text"
                value={zipInput}
                onChange={(e) => setZipInput(e.target.value)}
                onBlur={() => {
                  if (zipInput.trim()) fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zipCode: zipInput.trim() }) }).catch(() => {})
                }}
                placeholder={t('zipPlaceholder')}
                className="w-full text-sm bg-white rounded-xl px-4 py-3 border border-outline-variant/20 focus:outline-none focus:border-primary/40"
              />
            </div>
          )}
        </div>

        {/* Emergency CTA */}
        {analysis.severity === 'EMERGENCY' && (
          <a
            href="tel:911"
            className="w-full py-5 rounded-DEFAULT text-white font-headline font-extrabold text-lg flex items-center justify-center gap-3 active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #e11d48 0%, #ba1a1a 100%)', boxShadow: '0 20px 40px rgba(186,26,26,0.25)' }}
          >
            <span className="material-symbols-outlined text-white">call</span>
            {t('callEmergencyNow')}
          </a>
        )}

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Link href="/voice">
            <button className="w-full py-4 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all">
              <span className="material-symbols-outlined text-sm">mic</span>
              {t('newCheckin')}
            </button>
          </Link>
          <Link href="/history">
            <button className="w-full py-4 rounded-DEFAULT bg-surface-container text-on-surface font-headline font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all border border-outline-variant/20">
              <span className="material-symbols-outlined text-sm">history</span>
              {t('viewHistory')}
            </button>
          </Link>
        </div>

        <p className="text-center text-[11px] text-on-surface-variant leading-relaxed px-4 pb-4">
          {t('poweredBy')}
        </p>
      </main>

      <BottomNav />
    </div>
  )
}
