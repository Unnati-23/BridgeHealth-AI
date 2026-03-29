'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'

const menuItems = [
  { icon: 'person',              label: 'Personal Information',  href: '/personal-info',     divider: false },
  { icon: 'badge',               label: 'Patient ID & Records',  href: '/patient-records',   divider: false },
  { icon: 'history',             label: 'Health Timeline',        href: '/history',           divider: false },
  { icon: 'family_restroom',     label: 'Family Health Alerts',  href: '/family-alert', divider: false },
  { icon: 'prescriptions',       label: 'Scan Prescription',     href: '/prescription', divider: true  },
  { icon: 'checklist',           label: 'Daily Check-in',        href: '/check-in',     divider: false },
  { icon: 'notifications',       label: 'Notifications',         href: null,            divider: false },
  { icon: 'language',            label: 'Language',              href: '/',             divider: false },
  { icon: 'privacy_tip',         label: 'Privacy & Security',    href: null,            divider: true  },
  { icon: 'help',                label: 'Help & Support',        href: null,            divider: false },
]

export default function ProfileAvatar() {
  const [open, setOpen] = useState(false)
  const [userName, setUserName] = useState('Julian')
  const [userIdentifier, setUserIdentifier] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()

  // Close dropdown on route change (prevents backdrop from blocking new page)
  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    const name = localStorage.getItem('bh_user_name') || 'Julian'
    const identifier = localStorage.getItem('bh_user_identifier') || ''
    setUserName(name)
    setUserIdentifier(identifier)
  }, [])

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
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
    <div ref={containerRef} className="relative flex-shrink-0">
      {/* Avatar button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={`w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-container flex items-center justify-center border-2 shadow-md active:scale-95 transition-all ${
          open ? 'border-primary ring-2 ring-primary/20' : 'border-white'
        }`}
      >
        <span className="text-white font-extrabold text-sm leading-none">{initials}</span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <>
          {/* Backdrop for mobile tap-outside */}
          <div className="fixed inset-0 z-[90]" onClick={() => setOpen(false)} />

          <div className="absolute right-0 top-[calc(100%+10px)] w-[300px] bg-white rounded-2xl shadow-2xl shadow-black/15 border border-outline-variant/10 overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-150">

            {/* Profile header */}
            <div className="bg-gradient-to-br from-primary to-primary-container px-5 py-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border-2 border-white/50 flex-shrink-0">
                <span className="text-white font-extrabold text-xl leading-none">{initials}</span>
              </div>
              <div className="min-w-0">
                <p className="font-headline font-extrabold text-white text-base capitalize leading-tight truncate">
                  {userName.length > 3 ? userName : 'Julian Garcia'}
                </p>
                <p className="text-white/75 text-xs mt-0.5 truncate">
                  {userIdentifier || 'bridgehealth@user.com'}
                </p>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Active</span>
                  <span className="bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Premium</span>
                </div>
              </div>
            </div>

            {/* Patient ID bar */}
            <div className="bg-primary-fixed/30 px-5 py-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>badge</span>
              <span className="text-xs text-primary font-bold">Patient ID: #BH-2024-1182</span>
            </div>

            {/* Menu */}
            <div className="py-1.5 max-h-[340px] overflow-y-auto">
              {menuItems.map((item) => {
                const row = (
                  <button
                    key={item.label}
                    onClick={() => { if (!item.href) setOpen(false) }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-container-low transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary-fixed/40 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-primary text-sm">{item.icon}</span>
                    </div>
                    <span className="text-sm text-on-surface font-medium flex-1">{item.label}</span>
                    <span className="material-symbols-outlined text-outline-variant text-base">chevron_right</span>
                  </button>
                )

                return (
                  <div key={item.label}>
                    {item.href ? (
                      <Link href={item.href} onClick={() => setOpen(false)}>
                        {row}
                      </Link>
                    ) : row}
                    {item.divider && <div className="h-px bg-outline-variant/10 mx-4 my-1" />}
                  </div>
                )
              })}
            </div>

            {/* Sign out */}
            <div className="border-t border-outline-variant/10 p-3">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-error-container/40 transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-error text-sm">logout</span>
                </div>
                <span className="text-sm font-bold text-error flex-1 text-left">Sign Out</span>
              </button>
            </div>

          </div>
        </>
      )}
    </div>
  )
}
