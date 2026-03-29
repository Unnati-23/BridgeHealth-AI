import { useLanguage } from '@/contexts/LanguageContext'
import type { TranslationKey } from '@/lib/translations'

// TTS language codes for Web Speech API
export const langCodes: Record<string, string> = {
  en: 'en-US',
  hi: 'hi-IN',
  tl: 'fil-PH',
  id: 'id-ID',
}

// Re-export useLanguage as useTranslation for forward compatibility
export function useTranslation() {
  return useLanguage()
}

export type { TranslationKey }
