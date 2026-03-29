'use client'

import { useState } from 'react'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import ProfileAvatar from '@/components/ProfileAvatar'
import { useLanguage } from '@/contexts/LanguageContext'

export default function PersonalInfoPage() {
  const { t } = useLanguage()
  const [editing, setEditing] = useState(false)

  const fields = {
    personal: [
      { label: t('fullName'),    value: 'Julian Garcia',         icon: 'person'         },
      { label: t('dateOfBirth'), value: 'March 14, 1990',        icon: 'cake'           },
      { label: t('age'),         value: `35 ${t('yearsSuffix')}`, icon: 'accessibility'  },
      { label: t('gender'),      value: t('maleLabel'),          icon: 'wc'             },
      { label: t('bloodType'),   value: 'O+',                    icon: 'water_drop'     },
      { label: t('height'),      value: '5\'11" (180 cm)',        icon: 'height'         },
      { label: t('weight'),      value: '172 lbs (78 kg)',        icon: 'monitor_weight' },
      { label: 'BMI',            value: `23.9 (${t('bmiNormal')})`, icon: 'bar_chart'   },
    ],
    contact: [
      { label: t('email'),   value: 'julian.garcia@email.com',          icon: 'mail'         },
      { label: t('phone'),   value: '+1 (555) 012-3456',                icon: 'phone'        },
      { label: t('address'), value: '142 Maple Street, Austin, TX 78701', icon: 'home'       },
      { label: t('city'),    value: 'Austin, Texas',                    icon: 'location_city'},
      { label: t('country'), value: 'United States',                    icon: 'public'       },
      { label: t('zipCode'), value: '78701',                            icon: 'pin'          },
    ],
    emergency: [
      { label: t('emergencyContact'), value: 'Maria Garcia (Wife)',    icon: 'favorite'      },
      { label: t('contactPhone'),     value: '+1 (555) 987-6543',      icon: 'phone_in_talk' },
      { label: t('relationship'),     value: 'Spouse',                 icon: 'people'        },
      { label: t('altContact'),       value: 'Carlos Garcia (Brother)',icon: 'person'        },
      { label: t('altPhone'),         value: '+1 (555) 246-8101',      icon: 'phone_in_talk' },
    ],
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm shadow-blue-900/5">
        <Link href="/home" className="text-primary p-2 rounded-full hover:bg-primary/5 active:scale-95 transition-all">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="ml-3 flex-1">
          <h1 className="font-headline font-bold text-lg tracking-tight text-on-surface leading-none">{t('personalInformation')}</h1>
          <p className="text-xs text-on-surface-variant">{t('yourProfileDetails')}</p>
        </div>
        <ProfileAvatar />
      </header>

      <main className="flex-1 mt-16 pb-32 px-5 max-w-2xl mx-auto w-full space-y-5 pt-6">

        {/* Avatar + name hero */}
        <div className="bg-gradient-to-br from-primary to-primary-container rounded-DEFAULT p-6 flex items-center gap-5 shadow-lg shadow-primary/20">
          <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/50 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-extrabold text-3xl">JG</span>
          </div>
          <div>
            <p className="font-headline font-extrabold text-white text-xl">Julian Garcia</p>
            <p className="text-white/75 text-sm mt-0.5">{t('patientId')}: #BH-2024-1182</p>
            <div className="flex gap-2 mt-2">
              <span className="bg-white/20 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">{t('activeLabel')}</span>
              <span className="bg-white/20 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">{t('premiumLabel')}</span>
            </div>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="ml-auto bg-white/20 hover:bg-white/30 text-white p-2.5 rounded-full transition-colors flex-shrink-0"
          >
            <span className="material-symbols-outlined text-lg">{editing ? 'check' : 'edit'}</span>
          </button>
        </div>

        {/* Personal details */}
        <Section title={t('personalDetails')} icon="person">
          {fields.personal.map((f) => <Row key={f.label} {...f} editing={editing} />)}
        </Section>

        {/* Contact information */}
        <Section title={t('contactInformation')} icon="contact_phone">
          {fields.contact.map((f) => <Row key={f.label} {...f} editing={editing} />)}
        </Section>

        {/* Emergency contacts */}
        <Section title={t('emergencyContacts')} icon="emergency">
          {fields.emergency.map((f) => <Row key={f.label} {...f} editing={editing} />)}
        </Section>

        {/* Privacy note */}
        <div className="flex items-start gap-3 p-4 rounded-DEFAULT bg-surface-container-lowest border border-outline-variant/10">
          <span className="material-symbols-outlined text-tertiary text-lg flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>shield_person</span>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            {t('personalPrivacyNote')}
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface-container-lowest rounded-DEFAULT shadow-sm border border-outline-variant/10 overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-outline-variant/10 bg-surface-container/50">
        <span className="material-symbols-outlined text-primary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
        <h2 className="font-headline font-bold text-sm text-on-surface">{title}</h2>
      </div>
      <div className="divide-y divide-outline-variant/10">{children}</div>
    </div>
  )
}

function Row({ label, value, icon, editing }: { label: string; value: string; icon: string; editing: boolean }) {
  const [val, setVal] = useState(value)
  return (
    <div className="flex items-center gap-4 px-5 py-3.5">
      <span className="material-symbols-outlined text-on-surface-variant text-base flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{label}</p>
        {editing ? (
          <input
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="w-full text-sm text-on-surface bg-surface-container rounded-lg px-2 py-1 mt-0.5 border border-primary/30 focus:outline-none"
          />
        ) : (
          <p className="text-sm text-on-surface font-medium mt-0.5 truncate">{val}</p>
        )}
      </div>
    </div>
  )
}
