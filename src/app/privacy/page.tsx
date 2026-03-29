'use client'

import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useState } from 'react'

const DATA_ITEMS = [
  { icon: 'mic', label: 'Voice Recordings', desc: 'Symptom conversations are processed in real-time and never stored as audio files. Only the text transcript is saved.', stored: 'Transcript only' },
  { icon: 'location_on', label: 'Location Data', desc: 'Your ZIP/PIN code is used to find nearby clinics. Precise GPS is only used during emergencies and is never stored.', stored: 'ZIP code only' },
  { icon: 'medical_information', label: 'Health Records', desc: 'Symptom assessments, severity levels, and care plans are stored securely in your encrypted patient profile.', stored: 'Encrypted · Local DB' },
  { icon: 'contacts', label: 'Caregiver Contact', desc: 'Your caregiver\'s WhatsApp number is stored locally on your device and used only to send emergency alerts.', stored: 'Device only' },
  { icon: 'photo_camera', label: 'Photos & Images', desc: 'Images uploaded for visual diagnosis are sent directly to Google Gemini for analysis and are not stored by BridgeHealth.', stored: 'Not stored' },
]

const SECURITY_ITEMS = [
  { icon: 'fingerprint', label: 'Biometric Login', desc: 'Face ID or fingerprint via WebAuthn FIDO2 — your biometric data never leaves your device.', status: 'Active', statusCls: 'text-green-700 bg-green-50' },
  { icon: 'lock', label: 'End-to-End Encryption', desc: 'All health data is encrypted in transit using TLS 1.3 and at rest using AES-256.', status: 'Enabled', statusCls: 'text-green-700 bg-green-50' },
  { icon: 'verified_user', label: 'Patient ID Verification', desc: 'Your Patient ID #BH-2024-1182 is unique and cannot be shared or transferred.', status: 'Verified', statusCls: 'text-primary bg-primary-fixed' },
  { icon: 'no_accounts', label: 'No Third-Party Ads', desc: 'BridgeHealth never sells your health data to advertisers or insurance companies.', status: 'Guaranteed', statusCls: 'text-green-700 bg-green-50' },
]

const PRIVACY_TOGGLES = [
  { key: 'analytics', label: 'Anonymous Usage Analytics', desc: 'Help improve BridgeHealth by sharing anonymous app usage data (no health data included)', on: true },
  { key: 'research', label: 'Medical Research Contribution', desc: 'Contribute anonymised symptom patterns to improve AI medical triage accuracy', on: false },
  { key: 'caregiver_share', label: 'Auto-Share with Caregiver', desc: 'Automatically share all assessments with your saved caregiver (not just emergencies)', on: false },
]

export default function PrivacyPage() {
  const [toggles, setToggles] = useState(() => Object.fromEntries(PRIVACY_TOGGLES.map(t => [t.key, t.on])))
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-background pb-32">
      <TopBar title="Privacy & Security" />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-5">

        {/* Trust banner */}
        <div className="bg-gradient-to-br from-green-50 to-green-50/50 border border-green-200 rounded-2xl p-5 flex gap-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-green-700 text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>health_and_safety</span>
          </div>
          <div>
            <p className="font-bold text-green-900 text-sm">Your health data is private</p>
            <p className="text-xs text-green-800 mt-1 leading-relaxed">BridgeHealth AI is HIPAA-aligned. We never sell your data. You own everything — and can delete it at any time.</p>
          </div>
        </div>

        {/* Data we store */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant/10">
            <h3 className="font-headline font-bold text-sm text-on-surface">What Data We Store</h3>
            <p className="text-xs text-on-surface-variant mt-0.5">Tap each item to learn more</p>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {DATA_ITEMS.map(item => (
              <div key={item.label}>
                <button
                  onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                  className="w-full flex items-center gap-3 px-5 py-4 text-left active:bg-surface-container transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-primary text-base">{item.icon}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-on-surface">{item.label}</p>
                    <p className="text-[10px] text-primary font-semibold mt-0.5">{item.stored}</p>
                  </div>
                  <span className="material-symbols-outlined text-outline-variant text-base">
                    {expanded === item.label ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {expanded === item.label && (
                  <div className="px-5 pb-4">
                    <p className="text-xs text-on-surface-variant leading-relaxed bg-surface-container rounded-xl p-3">{item.desc}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Security status */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant/10">
            <h3 className="font-headline font-bold text-sm text-on-surface">Security Status</h3>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {SECURITY_ITEMS.map(item => (
              <div key={item.label} className="flex items-start gap-3 px-5 py-4">
                <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-green-700 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-on-surface">{item.label}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.statusCls}`}>{item.status}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy controls */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant/10">
            <h3 className="font-headline font-bold text-sm text-on-surface">Privacy Controls</h3>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {PRIVACY_TOGGLES.map(t => (
              <div key={t.key} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-on-surface">{t.label}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{t.desc}</p>
                </div>
                <button
                  onClick={() => setToggles(prev => ({ ...prev, [t.key]: !prev[t.key] }))}
                  className={`w-11 h-6 rounded-full transition-colors flex-shrink-0 ${toggles[t.key] ? 'bg-primary' : 'bg-outline-variant'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform mx-0.5 ${toggles[t.key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Delete data */}
        <div className="bg-error-container/20 border border-error/20 rounded-2xl p-5">
          <p className="font-bold text-error text-sm mb-1">Delete My Data</p>
          <p className="text-xs text-on-surface-variant leading-relaxed mb-3">Permanently delete all your health records, assessments, and personal information from BridgeHealth. This cannot be undone.</p>
          <button className="px-5 py-2.5 border border-error text-error text-xs font-bold rounded-full active:scale-95 transition-all">
            Request Data Deletion
          </button>
        </div>

        {/* Version */}
        <p className="text-center text-[10px] text-outline pb-2">BridgeHealth AI · v1.0.0 · Privacy Policy · Terms of Service</p>

      </main>
      <BottomNav />
    </div>
  )
}
