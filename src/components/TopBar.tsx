'use client'

import Link from 'next/link'
import ProfileAvatar from '@/components/ProfileAvatar'
import SideDrawer from '@/components/SideDrawer'

interface TopBarProps {
  title?: string
  showBack?: boolean
  backHref?: string
  showMenu?: boolean
  showLogo?: boolean
}

export default function TopBar({
  title,
  showBack = false,
  backHref = '/',
  showMenu = false,
  showLogo = false,
}: TopBarProps) {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl flex justify-between items-center px-6 py-4 shadow-sm shadow-blue-900/5">
      <div className="flex items-center gap-3">
        {showMenu && <SideDrawer />}
        {showBack && (
          <Link
            href={backHref}
            className="text-primary p-2 rounded-full hover:bg-primary/5 active:scale-95 transition-all duration-200"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
        )}
        {showLogo ? (
          <h1 className="text-xl font-extrabold bg-gradient-to-br from-blue-800 to-blue-500 bg-clip-text text-transparent font-headline tracking-tight">
            BridgeHealth AI
          </h1>
        ) : title ? (
          <h1 className="font-headline font-bold text-lg tracking-tight text-on-surface">{title}</h1>
        ) : null}
      </div>

      <ProfileAvatar />
    </header>
  )
}
