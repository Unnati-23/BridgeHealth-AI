'use client'

import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useState } from 'react'

const FAQS = [
  {
    q: 'How do I record my symptoms?',
    a: 'Tap "Speak Your Symptoms" on the home screen. The app will ask you follow-up questions about your symptoms, allergies, medications, and medical history. Speak naturally — the AI understands Hindi, Tagalog, Bahasa Indonesia, and English.',
  },
  {
    q: 'What does EMERGENCY / SEE DOCTOR / HOME CARE mean?',
    a: 'EMERGENCY means your symptoms need immediate hospital care — call 112 now. SEE DOCTOR means you should visit a clinic within 24 hours. HOME CARE means your condition is stable and you can manage at home with the provided care tips.',
  },
  {
    q: 'Will the app call someone if I have an emergency?',
    a: 'Yes. If EMERGENCY severity is detected, BridgeHealth automatically sends a WhatsApp alert to your saved caregiver within 2 seconds — no tap needed. Make sure to save your caregiver\'s number in Family Health Alerts.',
  },
  {
    q: 'How do I add my caregiver\'s number?',
    a: 'Go to Profile → Family Health Alerts. Enter your caregiver\'s name and WhatsApp number. Once saved, they will automatically receive alerts when you have an emergency assessment.',
  },
  {
    q: 'Can I use the app without internet?',
    a: 'The entire UI, all translations, voice responses, and the medicine price database work offline. The AI triage analysis and nearby clinic finder do require an internet connection.',
  },
  {
    q: 'How does the prescription scanner work?',
    a: 'Take a clear photo of your prescription. The AI reads the doctor\'s handwriting and lists all medicines with their dosages. It then suggests cheaper generic alternatives — often 40–90% less expensive — that have the same medical effect.',
  },
  {
    q: 'Why does the app keep asking follow-up questions?',
    a: 'BridgeHealth uses the SAMPLE framework — the same method paramedics use worldwide. The questions help the AI give you a more accurate assessment. More detail = better triage.',
  },
  {
    q: 'I spoke in Hindi but the analysis came back in English. Why?',
    a: 'Make sure Hindi (हिन्दी) is selected in your language settings (Profile → Language). The AI will then respond entirely in Hindi, including the care plan and WhatsApp message.',
  },
  {
    q: 'How do I download my doctor visit preparation?',
    a: 'Go to Agents → Pre-Appointment Prep. Find the assessment you want to prepare for, expand it, and tap "Download TXT". You can print this or show it directly to your doctor.',
  },
  {
    q: 'Is my health data safe?',
    a: 'Yes. All data is encrypted with AES-256 at rest and TLS 1.3 in transit. Your voice is never recorded — only the text transcript is saved. Your biometric data (Face ID / fingerprint) never leaves your device.',
  },
]

const GUIDES = [
  { icon: 'mic', title: 'Recording Your First Symptom', desc: 'Step-by-step guide to using voice check-in', steps: ['Tap "Speak Your Symptoms" on the home screen', 'Allow microphone permission when prompted', 'Speak naturally: "I have chest pain since this morning"', 'Answer the AI\'s follow-up questions clearly', 'Wait on the Analysing screen — do not close the app', 'Review your assessment and care plan'] },
  { icon: 'emergency', title: 'What To Do In An Emergency', desc: 'If the app shows EMERGENCY severity', steps: ['Stay calm — the app has already alerted your caregiver', 'Listen to the spoken emergency instructions', 'Call the emergency number shown on screen (112 in India)', 'Do not drive yourself to the hospital', 'Show the hospital staff your BridgeHealth assessment screen', 'Follow up with your doctor after discharge'] },
  { icon: 'family_restroom', title: 'Setting Up Caregiver Alerts', desc: 'How to ensure your family gets notified', steps: ['Go to Profile → Family Health Alerts', 'Enter your caregiver\'s full name', 'Enter their WhatsApp number with country code (e.g. +91)', 'Tap Save', 'Test: go to Treatment page and tap "Send to Caregiver"', 'Confirm they received the message'] },
]

const CONTACT = [
  { icon: 'chat', label: 'Chat Support', desc: 'Average reply time: 2 hours', action: 'Start Chat' },
  { icon: 'mail', label: 'Email Support', desc: 'support@bridgehealth.ai', action: 'Send Email' },
  { icon: 'language', label: 'Help Centre', desc: 'Articles in EN, HI, TL, ID', action: 'Open Articles' },
]

export default function HelpPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [openGuide, setOpenGuide] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-background pb-32">
      <TopBar title="Help & Support" />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-5">

        {/* Search bar (decorative) */}
        <div className="flex items-center gap-3 bg-surface-container-lowest border border-outline-variant/20 rounded-2xl px-4 py-3.5">
          <span className="material-symbols-outlined text-outline text-xl">search</span>
          <span className="text-sm text-outline">Search help articles...</span>
        </div>

        {/* Quick guides */}
        <div>
          <h3 className="font-headline font-bold text-sm text-on-surface mb-3">Quick Guides</h3>
          <div className="space-y-2">
            {GUIDES.map(g => (
              <div key={g.title} className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden">
                <button
                  onClick={() => setOpenGuide(openGuide === g.title ? null : g.title)}
                  className="w-full flex items-center gap-3 px-4 py-4 text-left active:bg-surface-container transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>{g.icon}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-on-surface">{g.title}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{g.desc}</p>
                  </div>
                  <span className="material-symbols-outlined text-outline-variant text-base">
                    {openGuide === g.title ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {openGuide === g.title && (
                  <div className="px-4 pb-4">
                    <ol className="space-y-2">
                      {g.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                          <span className="text-xs text-on-surface-variant leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div>
          <h3 className="font-headline font-bold text-sm text-on-surface mb-3">Frequently Asked Questions</h3>
          <div className="space-y-2">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center gap-3 px-4 py-4 text-left active:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-base flex-shrink-0">help_outline</span>
                  <p className="flex-1 text-sm font-semibold text-on-surface">{faq.q}</p>
                  <span className="material-symbols-outlined text-outline-variant text-base flex-shrink-0">
                    {openFaq === i ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4">
                    <p className="text-xs text-on-surface-variant leading-relaxed bg-surface-container rounded-xl p-3">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact support */}
        <div>
          <h3 className="font-headline font-bold text-sm text-on-surface mb-3">Contact Support</h3>
          <div className="space-y-2">
            {CONTACT.map(c => (
              <div key={c.label} className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 p-4 flex items-center gap-4 active:scale-[0.98] transition-all cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-primary text-lg">{c.icon}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-on-surface">{c.label}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{c.desc}</p>
                </div>
                <span className="text-xs text-primary font-semibold">{c.action}</span>
              </div>
            ))}
          </div>
        </div>

        {/* App info */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 p-5 text-center space-y-1">
          <p className="font-headline font-bold text-base text-on-surface">BridgeHealth AI</p>
          <p className="text-xs text-on-surface-variant">Version 1.0.0 · Built for rural healthcare access</p>
          <p className="text-xs text-on-surface-variant">Patient ID: #BH-2024-1182</p>
          <p className="text-[10px] text-outline mt-2">Made with ❤️ for India · Philippines · Indonesia</p>
        </div>

      </main>
      <BottomNav />
    </div>
  )
}
