import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { prisma } from '@/lib/prisma'

const resend = new Resend(process.env.RESEND_API_KEY)

// This endpoint should be called by a cron job every hour (e.g. Vercel Cron)
// It sends 24h follow-up messages to patients who haven't checked in after SEE_DOCTOR/EMERGENCY
export async function GET() {
  try {
    const now = new Date()

    // Find all pending follow-ups that are due
    const dueFollowUps = await prisma.followUp.findMany({
      where: { sent: false, dueAt: { lte: now } },
      take: 50,
    })

    if (dueFollowUps.length === 0) {
      return NextResponse.json({ message: 'No follow-ups due', processed: 0 })
    }

    const profile = await prisma.userProfile.findUnique({ where: { id: 'default' } })
    const patientEmail = profile?.userEmail
    const caregiverEmail = profile?.caregiverEmail

    const results: string[] = []

    for (const followUp of dueFollowUps) {
      try {
        const record = await prisma.healthRecord.findUnique({ where: { id: followUp.recordId } })
        if (!record) continue

        const severityLabel = record.severity === 'EMERGENCY' ? '🚨 Emergency' : '⚠️ Doctor Visit Needed'

        // Email patient
        if (patientEmail) {
          await resend.emails.send({
            from: 'BridgeHealth AI <onboarding@resend.dev>',
            to: patientEmail,
            subject: `⏰ 24h Follow-up: How are you feeling? — BridgeHealth AI`,
            html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f0f9ff;border-radius:12px">
              <h1 style="color:#1a73e8">⏰ 24-Hour Follow-up Check</h1>
              <p style="color:#333">It has been 24 hours since your last health check-in. We wanted to follow up on your health status.</p>
              <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px;border-left:4px solid #1a73e8">
                <h3 style="margin:0 0 8px">Previous Assessment: ${severityLabel}</h3>
                <p style="margin:0;color:#555">${record.summary}</p>
              </div>
              <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px">
                <h3 style="margin:0 0 12px;font-size:14px;color:#333">Reminder</h3>
                <ul style="margin:0;padding-left:20px;color:#555">
                  ${record.severity === 'SEE_DOCTOR' ? '<li>Please make sure you have seen or booked an appointment with a doctor</li>' : '<li>We hope you received emergency care and are recovering</li>'}
                  <li>If your symptoms have worsened, seek medical care immediately</li>
                  <li>Open BridgeHealth to do a new check-in and update your status</li>
                </ul>
              </div>
              <p style="text-align:center;color:#999;font-size:12px;margin-top:24px">Sent by BridgeHealth Follow-up Agent · Reply not monitored</p>
            </div>`,
          })
          results.push(`Follow-up sent to ${patientEmail} for record ${followUp.recordId}`)
        }

        // Alert caregiver if still EMERGENCY
        if (caregiverEmail && record.severity === 'EMERGENCY') {
          await resend.emails.send({
            from: 'BridgeHealth AI <onboarding@resend.dev>',
            to: caregiverEmail,
            subject: `🚨 24h Follow-up: Patient Status Unknown — BridgeHealth AI`,
            html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#fff1f2;border-radius:12px">
              <h1 style="color:#e11d48">🚨 Emergency Follow-up Alert</h1>
              <p style="color:#333">This is a 24-hour follow-up for a patient who had an emergency health alert. Please check on them.</p>
              <div style="background:white;border-radius:8px;padding:20px;border-left:4px solid #e11d48">
                <h3 style="color:#e11d48;margin:0 0 8px">Original Emergency Assessment</h3>
                <p style="margin:0;color:#555">${record.summary}</p>
              </div>
              <p style="text-align:center;color:#999;font-size:12px;margin-top:24px">Sent by BridgeHealth Follow-up Agent</p>
            </div>`,
          })
          results.push(`Emergency follow-up sent to caregiver ${caregiverEmail}`)
        }

        // Mark as sent
        await prisma.followUp.update({ where: { id: followUp.id }, data: { sent: true } })
        await prisma.healthRecord.update({ where: { id: followUp.recordId }, data: { followupSent: true } })

      } catch (err) {
        results.push(`Failed for record ${followUp.recordId}: ${err}`)
      }
    }

    return NextResponse.json({ message: 'Follow-ups processed', processed: results.length, results })
  } catch (err) {
    console.error('Follow-up agent error:', err)
    return NextResponse.json({ error: 'Follow-up agent failed' }, { status: 500 })
  }
}
