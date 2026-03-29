'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

export default function SideDrawer() {
  const [open, setOpen] = useState(false)
  const [userName, setUserName] = useState('Julian')
  const [userIdentifier, setUserIdentifier] = useState('')
  const drawerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLanguage()

  const navSections = [
    {
      title: t('mainSection'),
      items: [
        { icon: 'home',            label: t('home'),              href: '/home'           },
        { icon: 'mic_none',        label: t('voiceCheckin'),      href: '/voice'          },
        { icon: 'photo_camera',    label: t('imageAnalysis'),     href: '/image'          },
        { icon: 'prescriptions',   label: t('scanPrescription'),  href: '/prescription'   },
      ],
    },
    {
      title: t('healthSection'),
      items: [
        { icon: 'history',         label: t('healthTimeline'),    href: '/history'        },
        { icon: 'checklist',       label: t('dailyCheckin'),      href: '/check-in'       },
        { icon: 'family_restroom', label: t('familyHealthAlerts'),href: '/family-alert'   },
        { icon: 'emergency_home',  label: t('emergency'),         href: '/emergency'      },
      ],
    },
    {
      title: t('accountSection'),
      items: [
        { icon: 'person',          label: t('personalInformation'),href: '/personal-info' },
        { icon: 'badge',           label: t('patientRecords'),    href: '/patient-records'},
        { icon: 'notifications',   label: t('notifications'),     href: '/notifications'  },
        { icon: 'language',        label: t('language'),          href: '/'               },
        { icon: 'privacy_tip',     label: t('privacySecurity'),   href: '/privacy'        },
        { icon: 'help',            label: t('helpSupport'),       href: '/help'           },
      ],
    },
  ]

  useEffect(() => {
    const name = localStorage.getItem('bh_user_name') || 'Julian'
    const id = localStorage.getItem('bh_user_identifier') || ''
    setUserName(name)
    setUserIdentifier(id)
  }, [])

  // Close on route change
  useEffect(() => { setOpen(false) }, [pathname])

  // Close on outside click
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [open])

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  function handleSignOut() {
    localStorage.removeItem('bh_logged_in')
    localStorage.removeItem('bh_biometric_registered')
    localStorage.removeItem('bh_credential_id')
    setOpen(false)
    router.push('/login')
  }

  const initials = userName ? userName.slice(0, 2).toUpperCase() : 'BH'

  return (
    <>
      {/* Hamburger button */}
      <button
        onClick={() => setOpen(true)}
        className="p-2 rounded-full hover:bg-primary/5 active:scale-95 transition-all text-primary"
        aria-label="Open menu"
      >
        <span className="material-symbols-outlined">menu</span>
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed top-0 left-0 h-full w-[300px] bg-white z-[100] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-primary to-primary-container px-6 pt-12 pb-6">
          <div className="flex items-center justify-between mb-5">
            <h1 className="font-headline font-extrabold text-white text-lg tracking-tight">BridgeHealth AI</h1>
            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white active:scale-90 transition-all"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          {/* User card */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-extrabold text-base">{initials}</span>
            </div>
            <div className="min-w-0">
              <p className="font-headline font-bold text-white text-sm capitalize truncate">
                {userName.length > 3 ? userName : 'Julian Garcia'}
              </p>
              <p className="text-white/70 text-xs truncate">{userIdentifier || 'bridgehealth@user.com'}</p>
              <span className="inline-block mt-1 bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                {t('premiumMember')}
              </span>
            </div>
          </div>
        </div>

        {/* Nav sections */}
        <div className="flex-1 overflow-y-auto py-3">
          {navSections.map((section) => (
            <div key={section.title} className="mb-2">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface-variant px-6 py-2">
                {section.title}
              </p>
              {section.items.map((item) => {
                const isActive = pathname === item.href
                const row = (
                  <div
                    className={`flex items-center gap-4 px-6 py-3 transition-colors ${
                      isActive
                        ? 'bg-primary-fixed/40 text-primary'
                        : 'hover:bg-surface-container-low text-on-surface'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isActive ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant'
                    }`}>
                      <span
                        className="material-symbols-outlined text-base"
                        style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      >
                        {item.icon}
                      </span>
                    </div>
                    <span className={`text-sm font-semibold ${isActive ? 'text-primary' : ''}`}>{item.label}</span>
                    {isActive && <span className="ml-auto w-1.5 h-5 rounded-full bg-primary" />}
                  </div>
                )

                return item.href ? (
                  <Link key={item.label} href={item.href}>{row}</Link>
                ) : (
                  <div key={item.label}>{row}</div>
                )
              })}
              <div className="h-px bg-outline-variant/10 mx-6 mt-2" />
            </div>
          ))}
        </div>

        {/* Footer — sign out */}
        <div className="p-4 border-t border-outline-variant/10">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-error-container/40 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-error text-base">logout</span>
            </div>
            <span className="text-sm font-bold text-error">{t('signOut')}</span>
          </button>
          <p className="text-center text-[10px] text-on-surface-variant mt-3">
            BridgeHealth AI · v1.0 · HIPAA Compliant
          </p>
        </div>
      </div>
    </>
  )
}
