'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

type Step = 'credentials' | 'biometric-register' | 'location'

function base64urlToBuffer(base64url: string): ArrayBuffer {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

export default function LoginPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [step, setStep] = useState<Step>('credentials')
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [biometricLoading, setBiometricLoading] = useState(false)
  const [error, setError] = useState('')
  const [locationLoading, setLocationLoading] = useState(false)


  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!identifier.trim() || !password.trim()) {
      setError(t('fillAllFields'))
      return
    }
    setLoading(true)
    setError('')

    // Simulate authentication (replace with real API call in production)
    await new Promise((r) => setTimeout(r, 900))

    const name = identifier.includes('@')
      ? identifier.split('@')[0]
      : identifier.replace(/\D/g, '').slice(-4)

    localStorage.setItem('bh_logged_in', 'true')
    localStorage.setItem('bh_user_identifier', identifier)
    localStorage.setItem('bh_user_name', name)
    setLoading(false)

    // Always go to biometric step — if not supported, biometric page has a skip button
    setStep('biometric-register')
  }

  async function registerBiometric() {
    setBiometricLoading(true)
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32))
      const userIdBytes = new TextEncoder().encode(identifier || 'bh-user')

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'BridgeHealth AI', id: window.location.hostname },
          user: {
            id: userIdBytes,
            name: identifier,
            displayName: 'BridgeHealth User',
          },
          pubKeyCredParams: [
            { alg: -7, type: 'public-key' },   // ES256
            { alg: -257, type: 'public-key' },  // RS256
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform', // device biometric only (Face ID / Touch ID / fingerprint)
            userVerification: 'required',
          },
          timeout: 60000,
        },
      })) as PublicKeyCredential | null

      if (credential) {
        localStorage.setItem('bh_biometric_registered', 'true')
        localStorage.setItem('bh_credential_id', credential.id)
      }
    } catch {
      // User declined or device doesn't support it — continue without
    } finally {
      setBiometricLoading(false)
      setStep('location')
    }
  }

  async function requestLocation() {
    setLocationLoading(true)
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
      )
      const { latitude: lat, longitude: lng } = pos.coords

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
        )
        const data = await res.json()
        const city =
          data.address?.city ||
          data.address?.town ||
          data.address?.village ||
          data.address?.county ||
          'your area'
        localStorage.setItem('bh_location', JSON.stringify({ lat, lng, city }))
      } catch {
        localStorage.setItem('bh_location', JSON.stringify({ lat, lng, city: 'your area' }))
      }
    } catch {
      localStorage.setItem('bh_location', 'denied')
    } finally {
      setLocationLoading(false)
      router.push('/home')
    }
  }

  // ─── Biometric registration screen ──────────────────────────────────────
  if (step === 'biometric-register') {
    return (
      <main className="relative min-h-screen flex flex-col items-center justify-center px-6 py-12 overflow-hidden">
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-fixed-dim/20 rounded-full blur-[120px] -z-10" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-tertiary-fixed/20 rounded-full blur-[120px] -z-10" />

        <div className="flex flex-col items-center gap-6 w-full max-w-sm">
          <div className="w-20 h-20 bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/40 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>monitor_heart</span>
          </div>

          <div className="text-center space-y-1">
            <h2 className="font-headline font-extrabold text-2xl text-on-surface">{t('enableQuickUnlock')}</h2>
            <p className="text-sm text-on-surface-variant">{t('quickUnlockDesc')}</p>
          </div>

          <div className="w-full bg-surface-container-lowest rounded-DEFAULT p-6 shadow-sm border border-outline-variant/10 flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>fingerprint</span>
            </div>
            <div className="text-center">
              <p className="font-bold text-on-surface text-sm">{t('biometricAuth')}</p>
              <p className="text-xs text-on-surface-variant mt-1">{t('biometricDesc')}</p>
            </div>

            <button
              onClick={registerBiometric}
              disabled={biometricLoading}
              className="w-full py-4 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all disabled:opacity-60"
            >
              {biometricLoading ? (
                <>
                  <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                  {t('settingUp')}
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>fingerprint</span>
                  {t('setupBiometric')}
                </>
              )}
            </button>
          </div>

          <button
            onClick={() => setStep('location')}
            className="text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            {t('skipForNow')}
          </button>
        </div>
      </main>
    )
  }

  // ─── Location permission screen ──────────────────────────────────────────
  if (step === 'location') {
    return (
      <main className="relative min-h-screen flex flex-col items-center justify-center px-6 py-12 overflow-hidden">
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-fixed-dim/20 rounded-full blur-[120px] -z-10" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-tertiary-fixed/20 rounded-full blur-[120px] -z-10" />

        <div className="flex flex-col items-center gap-6 w-full max-w-sm">
          <div className="w-20 h-20 bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/40 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>monitor_heart</span>
          </div>

          <div className="text-center space-y-1">
            <h2 className="font-headline font-extrabold text-2xl text-on-surface">{t('allowLocation')}</h2>
            <p className="text-sm text-on-surface-variant">{t('locationDesc')}</p>
          </div>

          <div className="w-full bg-surface-container-lowest rounded-DEFAULT p-6 shadow-sm border border-outline-variant/10 space-y-4">
            {[
              { icon: 'local_hospital', text: t('findNearestHospitals') },
              { icon: 'emergency', text: t('emergencyServicesNear') },
              { icon: 'shield_person', text: t('locationPrivacy') },
            ].map((item) => (
              <div key={item.icon} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                </div>
                <p className="text-sm text-on-surface">{item.text}</p>
              </div>
            ))}
          </div>

          <button
            onClick={requestLocation}
            disabled={locationLoading}
            className="w-full py-4 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all disabled:opacity-60"
          >
            {locationLoading ? (
              <>
                <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                {t('detectingLocation')}
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>my_location</span>
                {t('allowLocationBtn')}
              </>
            )}
          </button>

          <button
            onClick={() => { localStorage.setItem('bh_location', 'denied'); router.push('/home') }}
            className="text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            {t('skipForNow')}
          </button>
        </div>
      </main>
    )
  }

  // ─── Credentials login form ───────────────────────────────────────────────
  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-6 py-12 overflow-hidden">
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-fixed-dim/20 rounded-full blur-[120px] -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-tertiary-fixed/20 rounded-full blur-[120px] -z-10" />

      <div className="w-full max-w-sm space-y-8">
        {/* Logo + title */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/40 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>monitor_heart</span>
          </div>
          <div className="text-center">
            <h1 className="font-headline font-extrabold text-3xl bg-gradient-to-br from-primary to-primary-container bg-clip-text text-transparent pb-1">
              {t('appName')}
            </h1>
            <p className="text-on-surface-variant text-sm mt-1">{t('signInContinue')}</p>
          </div>
        </div>

        {/* Login form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email / Phone toggle */}
          <div className="flex rounded-full bg-surface-container p-1 gap-1">
            <button
              type="button"
              onClick={() => { setLoginMethod('email'); setIdentifier(''); setError('') }}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${
                loginMethod === 'email'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-on-surface-variant'
              }`}
            >
              {t('email')}
            </button>
            <button
              type="button"
              onClick={() => { setLoginMethod('phone'); setIdentifier(''); setError('') }}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${
                loginMethod === 'phone'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-on-surface-variant'
              }`}
            >
              {t('phoneNumber')}
            </button>
          </div>

          {/* Identifier input */}
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-lg">
              {loginMethod === 'email' ? 'mail' : 'phone'}
            </span>
            <input
              type={loginMethod === 'email' ? 'email' : 'tel'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={loginMethod === 'email' ? 'you@example.com' : '+1 234 567 8900'}
              className="w-full pl-12 pr-4 py-4 rounded-DEFAULT bg-surface-container-lowest border border-outline-variant/20 text-sm text-on-surface focus:outline-none focus:border-primary/50 placeholder:text-on-surface-variant/50"
              aria-label={loginMethod === 'email' ? t('email') : t('phoneNumber')}
            />
          </div>

          {/* Password input */}
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-lg">lock</span>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('password')}
              className="w-full pl-12 pr-12 py-4 rounded-DEFAULT bg-surface-container-lowest border border-outline-variant/20 text-sm text-on-surface focus:outline-none focus:border-primary/50 placeholder:text-on-surface-variant/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-lg">{showPassword ? 'visibility_off' : 'visibility'}</span>
            </button>
          </div>

          {error && (
            <div className="bg-error-container rounded-DEFAULT px-4 py-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-error text-sm">error</span>
              <p className="text-sm text-error">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-DEFAULT bg-gradient-to-br from-primary to-primary-container text-white font-headline font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                {t('signingIn')}
              </>
            ) : (
              t('signIn')
            )}
          </button>
        </form>

        <p className="text-center text-on-surface-variant text-xs px-4">
          {t('privacyNote')}{' '}
          <span className="text-primary font-semibold cursor-pointer hover:underline">{t('privacyPolicy')}</span>
          {' '}{t('orDivider')}{' '}
          <span className="text-primary font-semibold cursor-pointer hover:underline">{t('termsOfService')}</span>.
        </p>
      </div>
    </main>
  )
}
