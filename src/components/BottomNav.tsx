'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

export default function BottomNav() {
  const pathname = usePathname()
  const { t } = useLanguage()

  const navItems = [
    { href: '/home',  icon: 'home',         label: t('home')  },
    { href: '/voice', icon: 'mic_none',     label: t('voice') },
    { href: '/image', icon: 'photo_camera', label: t('scan')  },
  ]

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 bg-white/90 backdrop-blur-2xl rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] border-t border-blue-100/20">
      <div className="flex justify-around items-center px-4 pb-6 pt-2">
        {navItems.map(({ href, icon, label }) => {
          const isActive = pathname === href
          return (
            <Link key={href} href={href} className="flex flex-col items-center justify-center">
              <div
                className={`flex flex-col items-center justify-center p-2 transition-all duration-300 ${
                  isActive
                    ? 'text-blue-700 bg-blue-50 rounded-full px-3 py-3 -translate-y-2 shadow-lg shadow-blue-500/10'
                    : 'text-slate-400 hover:text-blue-600'
                }`}
              >
                <span
                  className="material-symbols-outlined text-2xl"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {icon}
                </span>
                <span className="font-label text-[10px] font-semibold tracking-wide mt-1">{label}</span>
              </div>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
