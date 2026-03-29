'use client'

import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'

export default function ProfilePage() {
  const { t } = useLanguage()

  const menuItems = [
    { icon: 'person',              label: t('personalInformation'), desc: t('personalInfoDescShort'), href: '/personal-info' },
    { icon: 'medical_information', label: t('medicalHistory'),      desc: t('medicalHistoryDesc'),    href: '/history' },
    { icon: 'family_restroom',     label: t('familyHealthAlerts'),  desc: t('familyAlertsDesc'),      href: '/family-alert' },
    { icon: 'language',            label: t('language'),            desc: t('languageDesc'),           href: '/' },
    { icon: 'checklist',           label: t('dailyCheckin'),        desc: t('dailyCheckinDesc'),       href: '/check-in' },
    { icon: 'notifications',       label: t('notifications'),       desc: t('notificationsDesc'),      href: '/notifications' },
    { icon: 'privacy_tip',         label: t('privacySecurity'),     desc: t('privacySecurityDesc'),    href: '/privacy' },
    { icon: 'help',                label: t('helpSupport'),         desc: t('helpSupportDesc'),        href: '/help' },
  ]

  return (
    <div className="min-h-screen bg-background pb-32">
      <TopBar title={t('profileTitle')} showMenu />

      <main className="pt-24 px-6 max-w-2xl mx-auto">

        {/* Avatar */}
        <section className="flex flex-col items-center text-center mb-8">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary-container flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white text-5xl">person</span>
          </div>
          <h2 className="font-headline font-extrabold text-2xl text-on-surface">Julian Garcia</h2>
          <p className="text-on-surface-variant text-sm mt-1">{t('patientId')}: #BH-2024-1182</p>
          <div className="flex gap-2 mt-3">
            <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">{t('activeLabel')}</span>
            <span className="bg-primary-fixed text-on-primary-fixed text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">{t('premiumLabel')}</span>
          </div>
        </section>

        {/* Menu */}
        <section className="space-y-2">
          {menuItems.map((item) => {
            const row = (
              <div className="bg-surface-container-lowest p-5 rounded-DEFAULT shadow-sm flex items-center gap-4 active:scale-[0.98] transition-all cursor-pointer border border-outline-variant/10">
                <div className="w-11 h-11 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-primary">{item.icon}</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-on-surface text-sm">{item.label}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{item.desc}</p>
                </div>
                <span className="material-symbols-outlined text-outline-variant">chevron_right</span>
              </div>
            )
            return item.href
              ? <Link key={item.label} href={item.href}>{row}</Link>
              : <div key={item.label}>{row}</div>
          })}
        </section>

        {/* Sign out */}
        <div className="mt-6">
          <Link href="/">
            <button className="w-full py-4 rounded-DEFAULT border border-error/20 text-error font-headline font-bold text-sm flex items-center justify-center gap-2 hover:bg-error-container/20 transition-colors">
              <span className="material-symbols-outlined">logout</span>
              {t('signOut')}
            </button>
          </Link>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
