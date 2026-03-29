'use client'

import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import ProfileAvatar from '@/components/ProfileAvatar'
import { useLanguage } from '@/contexts/LanguageContext'

export default function PatientRecordsPage() {
  const { t } = useLanguage()

  const conditions = [
    { name: t('condDiabetes'),     since: 'Jan 2018',  status: t('statusManaged'), icon: 'glucose',     color: 'text-amber-600', bg: 'bg-amber-50' },
    { name: t('condHypertension'), since: 'Mar 2019',  status: t('statusManaged'), icon: 'cardiology',  color: 'text-red-600',   bg: 'bg-red-50'   },
    { name: t('condAsthma'),       since: 'Childhood', status: t('statusStable'),  icon: 'pulmonology', color: 'text-blue-600',  bg: 'bg-blue-50'  },
  ]

  const medications = [
    { name: 'Metformin 500mg',    frequency: t('medFreqTwiceDaily'),  refill: t('refillDue12') },
    { name: 'Lisinopril 10mg',    frequency: t('medFreqOnceMorning'), refill: t('refillDue20') },
    { name: 'Salbutamol Inhaler', frequency: t('medFreqAsNeeded'),    refill: t('refillDue45') },
    { name: 'Aspirin 81mg',       frequency: t('medFreqOnce'),        refill: t('refillDue30') },
  ]

  const allergies = [
    { name: 'Penicillin',  reaction: 'Hives, Anaphylaxis', severity: t('severitySevere')   },
    { name: 'Sulfa drugs', reaction: 'Rash, Itching',      severity: t('severityModerate') },
    { name: 'Shellfish',   reaction: 'GI Distress',        severity: t('severityMild')     },
  ]

  const vaccinations = [
    { name: 'COVID-19 (Moderna)', date: 'Sep 2023', status: t('upToDate')    },
    { name: 'Influenza',          date: 'Oct 2024', status: t('upToDate')    },
    { name: 'Tetanus (Tdap)',     date: 'Jun 2020', status: t('upToDate')    },
    { name: 'Hepatitis B',        date: 'Mar 2015', status: t('vaccComplete') },
    { name: 'Pneumococcal',       date: 'Jan 2022', status: t('upToDate')    },
  ]

  const visits = [
    { type: 'Cardiology Follow-up', date: 'Feb 28, 2025', doctor: 'Dr. Nguyen', outcome: 'BP controlled, continue meds' },
    { type: 'General Check-up',     date: 'Jan 10, 2025', doctor: 'Dr. Patel',  outcome: 'All vitals normal, HbA1c 6.8' },
    { type: 'Endocrinology',        date: 'Dec 5, 2024',  doctor: 'Dr. Kim',    outcome: 'Metformin dose maintained'    },
    { type: 'Pulmonology Review',   date: 'Nov 18, 2024', doctor: 'Dr. Torres', outcome: 'Asthma stable, no changes'   },
  ]

  const insurance = [
    { labelKey: 'insuranceProvider', value: 'BlueCross BlueShield'        },
    { labelKey: 'insurancePlan',     value: 'PPO Gold — Premium'          },
    { labelKey: 'memberId',          value: 'BCB-7842-1920-JG'            },
    { labelKey: 'groupNumber',       value: 'GRP-4412-TX'                 },
    { labelKey: 'copay',             value: '$20 Primary / $50 Specialist' },
    { labelKey: 'deductible',        value: '$500 / year (Met: $320)'     },
    { labelKey: 'validThrough',      value: 'December 31, 2025'           },
  ]

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex items-center px-6 py-4 shadow-sm shadow-blue-900/5">
        <Link href="/home" className="text-primary p-2 rounded-full hover:bg-primary/5 active:scale-95 transition-all">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="ml-3 flex-1">
          <h1 className="font-headline font-bold text-lg tracking-tight text-on-surface leading-none">{t('patientRecords')}</h1>
          <p className="text-xs text-on-surface-variant">{t('yourMedicalRecord')}</p>
        </div>
        <ProfileAvatar />
      </header>

      <main className="flex-1 mt-16 pb-32 px-5 max-w-2xl mx-auto w-full space-y-5 pt-6">

        {/* Patient ID card */}
        <div className="bg-gradient-to-br from-primary to-primary-container rounded-DEFAULT p-6 shadow-lg shadow-primary/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest mb-1">BridgeHealth AI</p>
              <p className="font-headline font-extrabold text-white text-2xl">Julian Garcia</p>
              <p className="text-white/75 text-sm mt-1">D.O.B: March 14, 1990 · {t('maleLabel')} · O+</p>
            </div>
            <div className="w-14 h-14 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center">
              <span className="text-white font-extrabold text-xl">JG</span>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-white/20 grid grid-cols-2 gap-3">
            <div>
              <p className="text-white/60 text-[10px] uppercase tracking-wide">{t('patientId')}</p>
              <p className="text-white font-bold text-sm">#BH-2024-1182</p>
            </div>
            <div>
              <p className="text-white/60 text-[10px] uppercase tracking-wide">{t('memberSince')}</p>
              <p className="text-white font-bold text-sm">January 2024</p>
            </div>
            <div>
              <p className="text-white/60 text-[10px] uppercase tracking-wide">{t('planLabel')}</p>
              <p className="text-white font-bold text-sm">{t('premiumLabel')}</p>
            </div>
            <div>
              <p className="text-white/60 text-[10px] uppercase tracking-wide">{t('primaryDoctor')}</p>
              <p className="text-white font-bold text-sm">Dr. Patel</p>
            </div>
          </div>
        </div>

        {/* Active conditions */}
        <Section title={t('activeConditions')} icon="medical_information">
          <div className="p-4 space-y-3">
            {conditions.map((c) => (
              <div key={c.name} className={`flex items-center gap-4 p-4 rounded-xl ${c.bg}`}>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className={`material-symbols-outlined text-base ${c.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{c.icon}</span>
                </div>
                <div className="flex-1">
                  <p className={`font-bold text-sm ${c.color}`}>{c.name}</p>
                  <p className="text-xs text-on-surface-variant">{t('sinceLabel')} {c.since}</p>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white text-emerald-700">{c.status}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Current medications */}
        <Section title={t('currentMedicationsList')} icon="medication">
          <div className="divide-y divide-outline-variant/10">
            {medications.map((m) => (
              <div key={m.name} className="flex items-start gap-4 px-5 py-4">
                <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>pill</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-on-surface">{m.name}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{m.frequency}</p>
                  <p className="text-[10px] text-amber-600 font-semibold mt-1">{m.refill}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Allergies */}
        <Section title={t('allergiesReactions')} icon="warning">
          <div className="divide-y divide-outline-variant/10">
            {allergies.map((a) => (
              <div key={a.name} className="flex items-center gap-4 px-5 py-4">
                <div className="w-9 h-9 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-error text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-on-surface">{a.name}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{a.reaction}</p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  a.severity === t('severitySevere') ? 'bg-red-100 text-red-700' :
                  a.severity === t('severityModerate') ? 'bg-amber-100 text-amber-700' :
                  'bg-green-100 text-green-700'
                }`}>{a.severity}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Vaccinations */}
        <Section title={t('vaccinationRecords')} icon="vaccines">
          <div className="divide-y divide-outline-variant/10">
            {vaccinations.map((v) => (
              <div key={v.name} className="flex items-center gap-4 px-5 py-4">
                <span className="material-symbols-outlined text-emerald-600 text-xl flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <div className="flex-1">
                  <p className="font-bold text-sm text-on-surface">{v.name}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{v.date}</p>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">{v.status}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Recent visits */}
        <Section title={t('recentVisits')} icon="calendar_today">
          <div className="divide-y divide-outline-variant/10">
            {visits.map((v) => (
              <div key={v.date} className="px-5 py-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-sm text-on-surface">{v.type}</p>
                  <p className="text-[10px] text-on-surface-variant flex-shrink-0">{v.date}</p>
                </div>
                <p className="text-xs text-primary font-medium mt-0.5">{v.doctor}</p>
                <p className="text-xs text-on-surface-variant mt-1">{v.outcome}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Insurance */}
        <Section title={t('insuranceInformation')} icon="health_and_safety">
          <div className="divide-y divide-outline-variant/10">
            {insurance.map((i) => (
              <div key={i.labelKey} className="flex items-center justify-between px-5 py-3.5 gap-4">
                <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">{i.value.split(' — ')[0]}</p>
                <p className="text-sm text-on-surface font-medium text-right">{i.value}</p>
              </div>
            ))}
          </div>
        </Section>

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
      {children}
    </div>
  )
}
