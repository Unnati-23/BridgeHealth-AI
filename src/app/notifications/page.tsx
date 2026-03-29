'use client'

import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import { useState } from 'react'

type Notif = {
  id: string
  icon: string
  iconColor: string
  iconBg: string
  title: string
  body: string
  time: string
  unread: boolean
}

const NOTIFICATIONS: Notif[] = [
  {
    id: '1', icon: 'emergency', iconColor: 'text-error', iconBg: 'bg-error-container',
    title: 'Emergency Alert Sent',
    body: 'Your caregiver Sunita Verma was notified of your chest pain emergency via WhatsApp.',
    time: 'Today, 10:44 AM', unread: true,
  },
  {
    id: '2', icon: 'schedule_send', iconColor: 'text-amber-700', iconBg: 'bg-amber-50',
    title: '24-Hour Follow-Up Due',
    body: 'How are you feeling? Your chest pain check-in from yesterday needs a follow-up. Tap to record symptoms.',
    time: 'Today, 9:00 AM', unread: true,
  },
  {
    id: '3', icon: 'medication', iconColor: 'text-primary', iconBg: 'bg-primary-fixed',
    title: 'Medication Reminder',
    body: 'Time to take Amlodipine 5mg. Do not skip — blood pressure must stay controlled.',
    time: 'Today, 8:00 AM', unread: true,
  },
  {
    id: '4', icon: 'local_hospital', iconColor: 'text-error', iconBg: 'bg-error-container',
    title: 'Appointment Reminder',
    body: 'Cardiology follow-up at Fortis Heart Institute is scheduled for tomorrow at 10:00 AM.',
    time: 'Yesterday, 6:00 PM', unread: false,
  },
  {
    id: '5', icon: 'insights', iconColor: 'text-tertiary', iconBg: 'bg-tertiary-fixed',
    title: 'Weekly Health Trend Report',
    body: 'Your symptom trend analysis is ready. Cardiac risk pattern detected across 3 check-ins in March.',
    time: '25 Mar, 9:00 AM', unread: false,
  },
  {
    id: '6', icon: 'mail', iconColor: 'text-primary', iconBg: 'bg-primary-fixed',
    title: 'Health Report Emailed',
    body: 'Your full health report was sent to unnatitripathi2399@gmail.com and your caregiver.',
    time: '27 Mar, 10:45 AM', unread: false,
  },
  {
    id: '7', icon: 'savings', iconColor: 'text-green-700', iconBg: 'bg-green-50',
    title: 'Prescription Savings Found',
    body: 'You could save ₹805/month by switching to generic alternatives for Atorvastatin and Amlodipine.',
    time: '20 Mar, 2:30 PM', unread: false,
  },
  {
    id: '8', icon: 'check_circle', iconColor: 'text-green-700', iconBg: 'bg-green-50',
    title: 'Follow-Up Completed',
    body: 'Your 24-hour follow-up for the palpitations check-in on 18 Mar was marked as sent.',
    time: '19 Mar, 9:00 AM', unread: false,
  },
]

const SETTINGS = [
  { key: 'emergency', label: 'Emergency Alerts', desc: 'WhatsApp + email when EMERGENCY detected', on: true },
  { key: 'followup', label: 'Follow-Up Reminders', desc: '24-hour check-in reminders after each assessment', on: true },
  { key: 'medication', label: 'Medication Reminders', desc: 'Daily reminders for prescribed medications', on: true },
  { key: 'appointment', label: 'Appointment Reminders', desc: 'Alerts 24 hours before scheduled appointments', on: true },
  { key: 'weekly', label: 'Weekly Health Report', desc: 'Summary of your symptom trends every Monday', on: false },
  { key: 'tips', label: 'Daily Health Tips', desc: 'Hydration, nutrition and wellness tips each morning', on: false },
]

export default function NotificationsPage() {
  const [readIds, setReadIds] = useState<Set<string>>(new Set())
  const [settings, setSettings] = useState(() => Object.fromEntries(SETTINGS.map(s => [s.key, s.on])))

  function markRead(id: string) {
    setReadIds(prev => new Set([...prev, id]))
  }

  function markAllRead() {
    setReadIds(new Set(NOTIFICATIONS.map(n => n.id)))
  }

  const unreadCount = NOTIFICATIONS.filter(n => n.unread && !readIds.has(n.id)).length

  return (
    <div className="min-h-screen bg-background pb-32">
      <TopBar title="Notifications" />
      <main className="pt-24 px-5 max-w-2xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline font-bold text-base text-on-surface">Activity & Alerts</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-on-surface-variant mt-0.5">{unreadCount} unread notifications</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs text-primary font-semibold"
            >
              Mark all read
            </button>
          )}
        </div>

        {/* Notification list */}
        <div className="space-y-2">
          {NOTIFICATIONS.map(n => {
            const isUnread = n.unread && !readIds.has(n.id)
            return (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`rounded-2xl p-4 flex gap-3 border cursor-pointer active:scale-[0.98] transition-all ${isUnread ? 'bg-primary/5 border-primary/20' : 'bg-surface-container-lowest border-outline-variant/10'}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${n.iconBg}`}>
                  <span className={`material-symbols-outlined text-lg ${n.iconColor}`} style={{ fontVariationSettings: "'FILL' 1" }}>{n.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-on-surface">{n.title}</p>
                    {isUnread && <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">{n.body}</p>
                  <p className="text-[10px] text-outline mt-1.5 font-medium">{n.time}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Notification settings */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant/10">
            <h3 className="font-headline font-bold text-sm text-on-surface">Notification Settings</h3>
            <p className="text-xs text-on-surface-variant mt-0.5">Choose what alerts you receive</p>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {SETTINGS.map(s => (
              <div key={s.key} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-on-surface">{s.label}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{s.desc}</p>
                </div>
                <button
                  onClick={() => setSettings(prev => ({ ...prev, [s.key]: !prev[s.key] }))}
                  className={`w-11 h-6 rounded-full transition-colors flex-shrink-0 ${settings[s.key] ? 'bg-primary' : 'bg-outline-variant'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform mx-0.5 ${settings[s.key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

      </main>
      <BottomNav />
    </div>
  )
}
