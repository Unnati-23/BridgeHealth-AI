'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'

export default function FamilyAlertPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => router.push('/home'), 1500)
  }

  return (
    <div className="min-h-screen font-body text-on-surface flex flex-col items-center" style={{ backgroundColor: '#F0F4F8' }}>

      {/* Blue gradient header */}
      <header className="fixed top-0 w-full z-50 flex items-center justify-between px-6 pt-10 pb-12 rounded-b-[40px] shadow-xl shadow-blue-900/10"
        style={{ background: 'linear-gradient(135deg, #00478d 0%, #005eb8 100%)' }}>
        <div className="flex items-center gap-3">
          <Link href="/home" className="p-2 -ml-2 text-white active:scale-95 transition hover:bg-white/10 rounded-full">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <h1 className="text-white font-headline font-extrabold text-xl tracking-tight">{t('familyAlertTitle')}</h1>
        </div>
        <div className="w-10 h-10 rounded-full border-2 border-white/30 overflow-hidden bg-white/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-white">person</span>
        </div>
      </header>

      <main className="w-full max-w-md pt-40 pb-12 px-5 flex flex-col gap-5">

        {/* Info card */}
        <section className="bg-white rounded-DEFAULT p-5 shadow-sm flex gap-4 items-start border border-outline-variant/15">
          <div className="w-12 h-12 shrink-0 bg-tertiary-fixed/20 rounded-xl flex items-center justify-center">
            <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-on-surface text-base leading-tight mb-1">{t('keepFamilyInformed')}</h2>
            <p className="text-on-surface-variant text-sm leading-relaxed">
              {t('familyAlertInfoDesc')}
            </p>
          </div>
        </section>

        {/* Form card */}
        <section className="bg-white rounded-DEFAULT p-6 shadow-sm flex flex-col gap-5 border border-outline-variant/15">
          <span className="text-[10px] font-bold tracking-[0.08em] text-outline uppercase">{t('familyMemberDetails')}</span>

          {/* Name */}
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-4 text-outline">person</span>
            <input
              type="text"
              placeholder={t('theirNamePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-14 pl-12 pr-4 bg-surface-container-highest rounded-DEFAULT focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white transition-all placeholder:text-outline/60 text-on-surface font-medium text-sm"
            />
          </div>

          {/* Phone */}
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-4 text-outline">call</span>
            <div className="absolute left-12 flex items-center gap-1 bg-secondary-container px-2 py-0.5 rounded-full text-on-secondary-container text-xs font-bold border border-outline-variant/20">
              +1
            </div>
            <input
              type="tel"
              placeholder={t('theirWhatsAppPlaceholder')}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-14 pl-24 pr-4 bg-surface-container-highest rounded-DEFAULT focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white transition-all placeholder:text-outline/60 text-on-surface font-medium text-sm"
            />
          </div>

          <p className="text-xs text-on-surface-variant/80 italic leading-relaxed">
            {t('theyOnlyReceive')}
          </p>
        </section>

        {/* Preview card */}
        <section className="bg-white rounded-DEFAULT p-6 shadow-sm border-l-4 border-tertiary-container/40 relative overflow-hidden">
          <span className="text-[10px] font-bold tracking-[0.08em] text-outline uppercase block mb-3">{t('theyWillReceiveLabel')}</span>
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-headline font-bold text-tertiary">
              BridgeHealth AI:{' '}
              <span className="font-medium text-on-surface-variant">
                {name ? `${name} is improving today ✓` : 'Julian is improving today ✓'}
              </span>
            </p>
            <p className="text-sm italic text-on-surface-variant/70">
              {t('medicineTakenMsg')}
            </p>
          </div>
          <div className="absolute top-0 right-0 w-16 h-16 opacity-[0.03] translate-x-4 -translate-y-4 pointer-events-none">
            <span className="material-symbols-outlined text-[64px]">chat_bubble</span>
          </div>
        </section>

        {/* WhatsApp preview bubble */}
        <section className="bg-[#e5ddd5] rounded-xl p-4 overflow-hidden">
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800">BridgeHealth AI</p>
              <p className="text-[10px] text-gray-500">online</p>
            </div>
          </div>
          <div className="relative self-start max-w-[85%]">
            <div className="bg-white rounded-2xl rounded-tl-none p-3 shadow-sm">
              <p className="text-xs leading-relaxed text-gray-800">
                <span className="font-bold text-primary block mb-0.5">
                  BridgeHealth AI: {name ? `${name} is improving today ✓` : 'Julian is improving today ✓'}
                </span>
                {t('medicineTakenMsg')}
              </p>
              <p className="text-[10px] text-gray-400 text-right mt-1">09:41 AM ✓✓</p>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col gap-3 mt-2">
          {saved ? (
            <div className="w-full h-14 rounded-[20px] flex items-center justify-center gap-2 bg-emerald-600 shadow-lg">
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <span className="text-white font-headline font-extrabold text-base">{t('alertsActivated')}</span>
            </div>
          ) : (
            <button
              onClick={handleSave}
              className="w-full h-14 rounded-[20px] flex items-center justify-center gap-3 shadow-lg active:scale-[0.98] transition-all hover:brightness-110"
              style={{ background: 'linear-gradient(to right, #00523d, #006d51)' }}
            >
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <span className="text-white font-headline font-extrabold text-base">{t('saveActivateAlerts')}</span>
            </button>
          )}
          <Link href="/home">
            <button className="w-full py-3 text-on-surface-variant font-medium text-sm hover:text-primary transition-colors text-center">
              {t('skipForNow')}
            </button>
          </Link>
        </div>
      </main>
    </div>
  )
}
